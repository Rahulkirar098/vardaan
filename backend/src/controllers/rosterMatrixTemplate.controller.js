const service = require("../services/rosterMatrixTemplate.service");
const Hospital = require("../models/hospital.model");

const hospitalFor = async (user) => {
    if (user.hospitalId) return user.hospitalId;
    const userId = user.id || user._id;
    const hospital = await Hospital.findOne({ $or: [{ createdBy: userId }, { adminId: userId }] }).select("_id").lean();
    return hospital?._id || null;
};

const respondError = (res, error, label) => {
    if (error.code === "VALIDATION_ERROR") return res.status(400).json({ success: false, message: error.message });
    if (error.code === "NOT_FOUND") return res.status(404).json({ success: false, message: error.message });
    console.error(`${label}:`, error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
};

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
