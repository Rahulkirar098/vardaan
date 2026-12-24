const Hospital = require("./hospital.model");
const User = require("../auth/user.model");
const Invitation = require("../auth/invitation.model");
const Employee = require("../employee/employee.model");
const Leave = require("../leave/leave.model");
const Attendance = require("../attendance/attendance.model");
const RosterAssignment = require("../roster/rosterAssignment.model");
const AttendanceRegularization = require("../attendance/attendanceRegularization.model");
const { getHospitalTodayDateStr, isValidTimezone } = require("../../utils/timezone.utils");
const { createServiceError } = require("../../utils/appError.util");
const { resolveHospitalIdForUser } = require("../../services/context.service");

const getMyHospital = async (userId) => {
    const hospital = await Hospital.findOne({ createdBy: userId })
        .populate("createdBy", "name email role")
        .sort({ createdAt: -1 });

    if (!hospital) {
        throw createServiceError("Hospital not found", "NOT_FOUND");
    }

    return hospital;
};

const getMyHospitalForUser = async (user) => {
    if (!user || (user.role !== "admin" && user.role !== "employee")) {
        throw createServiceError("Only admins or employees can access their hospital", "FORBIDDEN");
    }

    if (user.role === "admin") {
        return getMyHospital(user.id);
    }

    const hospitalId = await resolveHospitalIdForUser(user);
    if (!hospitalId) {
        throw createServiceError("No hospital is assigned to this employee.", "NOT_FOUND");
    }

    const hospital = await Hospital.findById(hospitalId).populate("createdBy", "name email role");
    if (!hospital) {
        throw createServiceError("Hospital not found", "NOT_FOUND");
    }

    return hospital;
};

const createHospital = async (user, hospitalData) => {
    const { name, code, registrationNumber, contact, address, logo, status, timezone } = hospitalData;

    const normalizedName = String(name).trim();
    const normalizedCode = String(code).trim().toUpperCase();

    const selectedTz = timezone ? String(timezone).trim() : "Asia/Kolkata";
    if (!isValidTimezone(selectedTz)) {
        const err = new Error("Invalid IANA timezone identifier");
        err.code = "VALIDATION_ERROR";
        throw err;
    }

    const existingHospitalByAdmin = await Hospital.findOne({
        createdBy: user.id,
    });

    if (existingHospitalByAdmin) {
        const err = new Error("You can create only one hospital");
        err.code = "LIMIT_REACHED";
        throw err;
    }

    const existingHospital = await Hospital.findOne({ code: normalizedCode });

    if (existingHospital) {
        const err = new Error("Hospital code already exists");
        err.code = "DUPLICATE_CODE";
        throw err;
    }

    const hospital = await Hospital.create({
        name: normalizedName,
        code: normalizedCode,
        registrationNumber: registrationNumber ? String(registrationNumber).trim() : null,
        timezone: selectedTz,
        contact: contact || {},
        address: address || {},
        logo: logo || null,
        status: status || "active",
        createdBy: user.id,
    });

    await User.findByIdAndUpdate(
        user.id,
        { hospitalId: hospital._id },
        { new: true }
    );

    return hospital;
};

const getHospitals = async (userId) => {
    return await Hospital.find({ createdBy: userId })
        .populate("createdBy", "name email role")
        .sort({ createdAt: -1 });
};

const getHospitalOverview = async (userId, query = {}) => {
    let hospital = await Hospital.findOne({ createdBy: userId });
    if (!hospital) {
        hospital = await Hospital.findOne({ adminId: userId });
    }
    if (!hospital) {
        const user = await User.findById(userId);
        if (user && user.hospitalId) {
            hospital = await Hospital.findById(user.hospitalId);
        }
    }

    const tz = hospital?.timezone || "Asia/Kolkata";
    const todayStr = getHospitalTodayDateStr(new Date(), tz);
    const todayYear = Number(todayStr.slice(0, 4));
    const todayMonth = Number(todayStr.slice(5, 7));

    const hasMonth = query.month !== undefined && query.month !== "";
    const hasYear = query.year !== undefined && query.year !== "";
    const targetMonth = hasMonth ? Number(query.month) : todayMonth;
    const targetYear = hasYear ? Number(query.year) : todayYear;

    if (
        !Number.isInteger(targetMonth) ||
        targetMonth < 1 ||
        targetMonth > 12 ||
        !Number.isInteger(targetYear) ||
        targetYear < 1970 ||
        targetYear > 2100
    ) {
        const err = new Error("Valid month (1-12) and year parameters are required");
        err.code = "BAD_REQUEST";
        throw err;
    }

    if (!hospital) {
        return {
            hospital: null,
            period: { month: targetMonth, year: targetYear },
            stats: {
                totalEmployees: 0,
                activeEmployees: 0,
                pendingLeaves: 0,
                onLeaveTodayCount: 0,
                todayAttendance: 0,
                todayRosterAssigned: 0,
                pendingRegularizations: 0,
                hrCount: 0,
                pendingInvitationCount: 0,
                monthlyAttendance: 0,
                monthlyRosterAssigned: 0,
                monthlyPendingLeaves: 0,
                monthlyPendingRegularizations: 0,
            },
            workforceByPosition: [],
            queues: {
                pendingLeaveRequests: [],
                pendingRegularizationRequests: [],
                onLeaveToday: [],
                todayRosterShifts: [],
            },
        };
    }

    const todayStart = new Date(`${todayStr}T00:00:00.000Z`);
    const todayEnd = new Date(`${todayStr}T23:59:59.999Z`);
    const mm = String(targetMonth).padStart(2, "0");
    const lastDay = String(new Date(Date.UTC(targetYear, targetMonth, 0)).getUTCDate()).padStart(2, "0");
    const monthStart = new Date(`${targetYear}-${mm}-01T00:00:00.000Z`);
    const monthEnd = new Date(`${targetYear}-${mm}-${lastDay}T23:59:59.999Z`);

    const employeePopulate = {
        path: "employeeId",
        select: "firstName lastName employeeId positionId email",
        populate: { path: "positionId", select: "name" },
    };

    const [
        totalEmployees,
        activeEmployees,
        pendingLeaves,
        onLeaveTodayCount,
        todayAttendance,
        todayRosterAssigned,
        pendingRegularizations,
        hrCount,
        pendingInvitationCount,
        monthlyAttendance,
        monthlyRosterAssigned,
        monthlyPendingLeaves,
        monthlyPendingRegularizations,
        workforceAgg,
        pendingLeaveRequests,
        pendingRegularizationRequests,
        onLeaveToday,
        todayRosterShifts,
    ] = await Promise.all([
        Employee.countDocuments({ hospitalId: hospital._id }),
        Employee.countDocuments({ hospitalId: hospital._id, employmentStatus: "ACTIVE" }),
        Leave.countDocuments({ hospitalId: hospital._id, status: { $in: ["PENDING", "pending"] } }),
        Leave.countDocuments({
            hospitalId: hospital._id,
            status: { $in: ["APPROVED", "approved"] },
            startDate: { $lte: todayEnd },
            endDate: { $gte: todayStart },
        }),
        Attendance.countDocuments({
            hospitalId: hospital._id,
            $or: [{ dateStr: todayStr }, { date: { $gte: todayStart, $lte: todayEnd } }],
        }),
        RosterAssignment.countDocuments({ hospitalId: hospital._id, date: { $gte: todayStart, $lte: todayEnd } }),
        AttendanceRegularization.countDocuments({ hospitalId: hospital._id, status: "PENDING" }),
        User.countDocuments({ hospitalId: hospital._id, role: "employee" }),
        Invitation.countDocuments({ hospitalId: hospital._id, status: "pending" }),
        Attendance.countDocuments({ hospitalId: hospital._id, dateStr: { $regex: `^${targetYear}-${mm}` } }),
        RosterAssignment.countDocuments({ hospitalId: hospital._id, date: { $gte: monthStart, $lte: monthEnd } }),
        Leave.countDocuments({
            hospitalId: hospital._id,
            status: { $in: ["PENDING", "pending"] },
            startDate: { $lte: monthEnd },
            endDate: { $gte: monthStart },
        }),
        AttendanceRegularization.countDocuments({
            hospitalId: hospital._id,
            status: "PENDING",
            dateStr: { $regex: `^${targetYear}-${mm}` },
        }),
        Employee.aggregate([
            { $match: { hospitalId: hospital._id, employmentStatus: "ACTIVE" } },
            {
                $lookup: {
                    from: "positions",
                    localField: "positionId",
                    foreignField: "_id",
                    as: "posDoc",
                },
            },
            {
                $project: {
                    positionName: {
                        $ifNull: [{ $arrayElemAt: ["$posDoc.name", 0] }, "Staff"],
                    },
                },
            },
            { $group: { _id: "$positionName", count: { $sum: 1 } } },
            { $sort: { count: -1, _id: 1 } },
            { $project: { _id: 0, position: "$_id", count: 1 } },
        ]),
        Leave.find({ hospitalId: hospital._id, status: { $in: ["PENDING", "pending"] } })
            .populate(employeePopulate)
            .sort({ createdAt: -1 })
            .limit(5)
            .lean(),
        AttendanceRegularization.find({ hospitalId: hospital._id, status: "PENDING" })
            .populate(employeePopulate)
            .sort({ createdAt: -1 })
            .limit(5)
            .lean(),
        Leave.find({
            hospitalId: hospital._id,
            status: { $in: ["APPROVED", "approved"] },
            startDate: { $lte: todayEnd },
            endDate: { $gte: todayStart },
        })
            .populate(employeePopulate)
            .sort({ startDate: 1 })
            .limit(5)
            .lean(),
        RosterAssignment.find({
            hospitalId: hospital._id,
            date: { $gte: todayStart, $lte: todayEnd },
        })
            .populate(employeePopulate)
            .sort({ startTime: 1 })
            .limit(5)
            .lean(),
    ]);

    return {
        hospital,
        period: { month: targetMonth, year: targetYear },
        stats: {
            totalEmployees,
            activeEmployees,
            pendingLeaves,
            onLeaveTodayCount,
            todayAttendance,
            todayRosterAssigned,
            pendingRegularizations,
            hrCount,
            pendingInvitationCount,
            monthlyAttendance,
            monthlyRosterAssigned,
            monthlyPendingLeaves,
            monthlyPendingRegularizations,
        },
        workforceByPosition: workforceAgg,
        queues: {
            pendingLeaveRequests,
            pendingRegularizationRequests,
            onLeaveToday,
            todayRosterShifts,
        },
    };
};

const updateHospital = async (userId, hospitalId, updatesData) => {
    const hospital = await Hospital.findOne({
        _id: hospitalId,
        createdBy: userId,
    });

    if (!hospital) {
        const err = new Error("Hospital not found");
        err.code = "NOT_FOUND";
        throw err;
    }

    const { name, code, registrationNumber, contact, address, logo, status } = updatesData;
    const updates = {};

    if (name !== undefined) {
        updates.name = String(name).trim();
    }

    if (code !== undefined) {
        const normalizedCode = String(code).trim().toUpperCase();
        const existingHospital = await Hospital.findOne({
            code: normalizedCode,
            _id: { $ne: hospital._id },
        });

        if (existingHospital) {
            const err = new Error("Hospital code already exists");
            err.code = "DUPLICATE_CODE";
            throw err;
        }

        updates.code = normalizedCode;
    }

    if (registrationNumber !== undefined) {
        updates.registrationNumber = registrationNumber ? String(registrationNumber).trim() : null;
    }

    if (contact !== undefined) {
        const contactUpdates = {};
        if (contact.phone !== undefined) contactUpdates.phone = String(contact.phone).trim();
        if (contact.email !== undefined) contactUpdates.email = String(contact.email).trim();
        if (contact.website !== undefined) contactUpdates.website = contact.website ? String(contact.website).trim() : null;

        if (Object.keys(contactUpdates).length > 0) {
            updates.contact = { ...hospital.contact.toObject(), ...contactUpdates };
        }
    }

    if (address !== undefined) {
        const addressUpdates = {};
        if (address.addressLine1 !== undefined) addressUpdates.addressLine1 = String(address.addressLine1).trim();
        if (address.addressLine2 !== undefined) addressUpdates.addressLine2 = address.addressLine2 ? String(address.addressLine2).trim() : null;
        if (address.city !== undefined) addressUpdates.city = String(address.city).trim();
        if (address.state !== undefined) addressUpdates.state = String(address.state).trim();
        if (address.country !== undefined) addressUpdates.country = String(address.country).trim() || "India";
        if (address.pincode !== undefined) addressUpdates.pincode = String(address.pincode).trim();

        if (Object.keys(addressUpdates).length > 0) {
            updates.address = { ...hospital.address.toObject(), ...addressUpdates };
        }
    }

    if (logo !== undefined) {
        updates.logo = logo || null;
    }

    if (updatesData.timezone !== undefined) {
        const tz = String(updatesData.timezone).trim();
        if (!isValidTimezone(tz)) {
            const err = new Error("Invalid IANA timezone identifier");
            err.code = "VALIDATION_ERROR";
            throw err;
        }
        updates.timezone = tz;
    }

    if (status !== undefined) {
        updates.status = status;
    }

    Object.assign(hospital, updates);
    await hospital.save();

    return hospital;
};

module.exports = {
    getMyHospital,
    getMyHospitalForUser,
    createHospital,
    getHospitals,
    getHospitalOverview,
    updateHospital,
};
