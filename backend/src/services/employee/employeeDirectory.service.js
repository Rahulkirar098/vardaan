const Employee = require("../../models/employee.model");
const Invitation = require("../../models/invitation.model");
const Position = require("../../models/position.model");
const User = require("../../models/user.model");
const { parsePagination, buildPaginationMeta } = require("../../utils/pagination.util");
const { isValidObjectId } = require("../../utils/validate");

const USER_POPULATE_FIELDS =
    "role status permissions modules phone aadharNumber registrationNumber address";

const listEmployees = async ({
    hospitalId,
    search,
    status,
    role,
    positionId,
    rosterEligible,
    page = 1,
    limit = 20,
}) => {
    const andConditions = [{ hospitalId }];

    if (role) {
        const usersWithRole = await User.find({ role }).select("_id").lean();
        const userIds = usersWithRole.map((u) => u._id);
        andConditions.push({ userId: { $in: userIds } });
    }

    if (positionId && isValidObjectId(positionId)) {
        andConditions.push({ positionId });
    }

    if (status && ["ACTIVE", "INACTIVE"].includes(String(status).toUpperCase())) {
        andConditions.push({ employmentStatus: String(status).toUpperCase() });
    }

    if (rosterEligible !== undefined && rosterEligible !== null && rosterEligible !== "") {
        const isEligible = String(rosterEligible) === "true" || rosterEligible === true;
        const positions = await Position.find({
            hospitalId,
            rosterEligible: isEligible,
        }).select("_id").lean();
        const posIds = positions.map((p) => p._id);
        andConditions.push({ positionId: { $in: posIds } });
    }

    if (search && String(search).trim()) {
        const q = String(search).trim();
        const matchingPositions = await Position.find({
            hospitalId,
            name: { $regex: q, $options: "i" },
        }).select("_id").lean();
        const matchedPosIds = matchingPositions.map((p) => p._id);

        const searchOr = [
            { firstName: { $regex: q, $options: "i" } },
            { lastName: { $regex: q, $options: "i" } },
            { email: { $regex: q, $options: "i" } },
            { employeeId: { $regex: q, $options: "i" } },
            { phone: { $regex: q, $options: "i" } },
        ];
        if (matchedPosIds.length > 0) {
            searchOr.push({ positionId: { $in: matchedPosIds } });
        }
        andConditions.push({ $or: searchOr });
    }

    const filter = andConditions.length === 1 ? andConditions[0] : { $and: andConditions };
    const { page: currPage, limit: take, skip } = parsePagination({ page, limit }, { defaultLimit: 20 });
    const sort = rosterEligible ? { firstName: 1, lastName: 1, _id: 1 } : { createdAt: -1 };

    const [employees, total] = await Promise.all([
        Employee.find(filter)
            .select("-__v")
            .sort(sort)
            .skip(skip)
            .limit(take)
            .populate("userId", USER_POPULATE_FIELDS)
            .populate("positionId", "name rosterEligible status")
            .populate("createdBy", "name email role")
            .lean(),
        Employee.countDocuments(filter),
    ]);

    const meta = buildPaginationMeta(total, currPage, take);

    return {
        employees,
        data: employees,
        ...meta,
        pagination: meta,
    };
};

const getEmployeeById = async ({ employeeMongoId, hospitalId }) => {
    const employee = await Employee.findOne({
        _id: employeeMongoId,
        hospitalId,
    })
        .select("-__v")
        .populate("userId", USER_POPULATE_FIELDS)
        .populate("positionId", "name rosterEligible status")
        .populate("createdBy", "name email role")
        .lean();

    return employee || null;
};

const getEmployeeStats = async (hospitalId) => {
    const [total, active, inactive, pendingInvitations] = await Promise.all([
        Employee.countDocuments({ hospitalId }),
        Employee.countDocuments({ hospitalId, employmentStatus: "ACTIVE" }),
        Employee.countDocuments({ hospitalId, employmentStatus: "INACTIVE" }),
        Invitation.countDocuments({ hospitalId, status: "pending" }),
    ]);

    return { total, active, inactive, pendingInvitations };
};

module.exports = {
    listEmployees,
    getEmployeeById,
    getEmployeeStats,
};
