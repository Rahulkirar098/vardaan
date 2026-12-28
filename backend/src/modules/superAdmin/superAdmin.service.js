const Hospital = require("../hospital/hospital.model");
const { createServiceError } = require("../../utils/appError.util");
const { isValidObjectId } = require("../../utils/validate");
const { parsePagination, buildPaginationMeta } = require("../../utils/pagination.util");

const mapHospital = (hospital) => ({
    id: hospital._id,
    name: hospital.name,
    code: hospital.code,
    registrationNumber: hospital.registrationNumber,
    status: hospital.status,
    createdBy: hospital.createdBy
        ? {
            id: hospital.createdBy._id,
            name: hospital.createdBy.name,
            email: hospital.createdBy.email,
            phone: hospital.createdBy.phone,
            role: hospital.createdBy.role,
            status: hospital.createdBy.status,
        }
        : null,
    contact: hospital.contact,
    address: hospital.address,
    createdAt: hospital.createdAt,
    updatedAt: hospital.updatedAt,
});

const getAllHospitalsForSuperAdmin = async (query = {}) => {
    const isPaginated = Boolean(query.page || query.limit);

    if (isPaginated) {
        const { page, limit, skip } = parsePagination(query, { defaultLimit: 100 });
        const [hospitals, total] = await Promise.all([
            Hospital.find({})
                .populate("createdBy", "name email phone role status")
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit),
            Hospital.countDocuments({}),
        ]);

        const meta = buildPaginationMeta(total, page, limit);
        return {
            isPaginated: true,
            data: hospitals.map(mapHospital),
            meta,
        };
    }

    const hospitals = await Hospital.find({})
        .populate("createdBy", "name email phone role status")
        .sort({ createdAt: -1 });

    return {
        isPaginated: false,
        data: hospitals.map(mapHospital),
    };
};

const getHospitalByIdForSuperAdmin = async (hospitalId) => {
    if (!isValidObjectId(hospitalId)) {
        throw createServiceError("Invalid hospital id", "BAD_REQUEST");
    }

    const hospital = await Hospital.findById(hospitalId).populate(
        "createdBy",
        "name email phone role status"
    );

    if (!hospital) {
        throw createServiceError("Hospital not found", "NOT_FOUND");
    }

    return mapHospital(hospital);
};

module.exports = {
    getAllHospitalsForSuperAdmin,
    getHospitalByIdForSuperAdmin,
};
