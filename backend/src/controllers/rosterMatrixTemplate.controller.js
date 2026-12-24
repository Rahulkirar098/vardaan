const service = require("../services/rosterMatrixTemplate.service");
const { resolveAdminHospitalId } = require("../services/context.service");
const { sendControllerError } = require("../middleware/error.middleware");

const hospitalFor = resolveAdminHospitalId;

const respondError = (res, error, label) =>
    sendControllerError(res, error, "Internal Server Error", label);

const list = async (req, res) => {
    try {
        const hospitalId = await hospitalFor(req.user);
        if (!hospitalId) return res.status(404).json({ success: false, message: "Hospital not found" });
        const data = await service.list({ hospitalId, includeInactive: req.query.includeInactive !== "false" });
        return res.status(200).json({ success: true, data });
    } catch (error) { return respondError(res, error, "List Matrix Templates Error"); }
};

const create = async (req, res) => {
    try {
        const hospitalId = await hospitalFor(req.user);
        if (!hospitalId) return res.status(404).json({ success: false, message: "Hospital not found" });
        const data = await service.create({ ...req.body, hospitalId, userId: req.user.id || req.user._id });
        return res.status(201).json({ success: true, message: "Matrix template created successfully", data });
    } catch (error) { return respondError(res, error, "Create Matrix Template Error"); }
};

const update = async (req, res) => {
    try {
        const hospitalId = await hospitalFor(req.user);
        if (!hospitalId) return res.status(404).json({ success: false, message: "Hospital not found" });
        const data = await service.update({ ...req.body, id: req.params.id, hospitalId, userId: req.user.id || req.user._id });
        return res.status(200).json({ success: true, message: "Matrix template updated successfully", data });
    } catch (error) { return respondError(res, error, "Update Matrix Template Error"); }
};

const remove = async (req, res) => {
    try {
        const hospitalId = await hospitalFor(req.user);
        if (!hospitalId) return res.status(404).json({ success: false, message: "Hospital not found" });
        const data = await service.remove({ id: req.params.id, hospitalId });
        return res.status(200).json({ success: true, message: "Matrix template deleted successfully", data });
    } catch (error) { return respondError(res, error, "Delete Matrix Template Error"); }
};

module.exports = { list, create, update, remove };
