const superAdminService = require("../services/superAdmin.service");
const { sendControllerError } = require("../middleware/error.middleware");

const getAllHospitalsForSuperAdmin = async (req, res) => {
    try {
        const result = await superAdminService.getAllHospitalsForSuperAdmin(req.query);

        if (result.isPaginated) {
            return res.status(200).json({
                success: true,
                message: "Hospitals retrieved successfully",
                data: result.data,
                ...result.meta,
                pagination: result.meta,
            });
        }

        return res.status(200).json({
            success: true,
            message: "Hospitals retrieved successfully",
            data: result.data,
        });
    } catch (error) {
        return sendControllerError(
            res,
            error,
            "Internal Server Error",
            "Get All Hospitals For Super Admin Error"
        );
    }
};

const getHospitalByIdForSuperAdmin = async (req, res) => {
    try {
        const data = await superAdminService.getHospitalByIdForSuperAdmin(req.params.hospitalId);
        return res.status(200).json({
            success: true,
            message: "Hospital retrieved successfully",
            data,
        });
    } catch (error) {
        return sendControllerError(
            res,
            error,
            "Internal Server Error",
            "Get Hospital By Id For Super Admin Error"
        );
    }
};

module.exports = {
    getAllHospitalsForSuperAdmin,
    getHospitalByIdForSuperAdmin,
};
