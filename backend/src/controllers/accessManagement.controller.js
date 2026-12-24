const accessManagementService = require("../services/accessManagement.service");
const { sendControllerError } = require("../middleware/error.middleware");

const listWorkforceAccess = async (req, res) => {
    try {
        const data = await accessManagementService.listWorkforceAccess(req.user);
        return res.status(200).json({
            success: true,
            message: "Workforce access list retrieved successfully",
            data,
        });
    } catch (error) {
        return sendControllerError(res, error, "Internal Server Error", "List Workforce Access Error");
    }
};

const getUserAccess = async (req, res) => {
    try {
        const data = await accessManagementService.getUserAccess(req.user, req.params.userId);
        return res.status(200).json({
            success: true,
            message: "User access retrieved successfully",
            data,
        });
    } catch (error) {
        return sendControllerError(res, error, "Internal Server Error", "Get User Access Error");
    }
};

const updateUserAccess = async (req, res) => {
    try {
        const data = await accessManagementService.updateUserAccess(
            req.user,
            req.params.userId,
            req.body || {}
        );
        return res.status(200).json({
            success: true,
            message: "User access updated successfully",
            data,
        });
    } catch (error) {
        return sendControllerError(res, error, "Internal Server Error", "Update User Access Error");
    }
};

module.exports = {
    listWorkforceAccess,
    getUserAccess,
    updateUserAccess,
};
