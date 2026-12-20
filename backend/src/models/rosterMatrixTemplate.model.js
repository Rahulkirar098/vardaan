const mongoose = require("mongoose");

const assignmentSchema = new mongoose.Schema({
    employeeId: { type: mongoose.Schema.Types.ObjectId, ref: "Employee", required: true },
    columnId: { type: String, required: true },
    dutyAreaId: { type: String, required: true },
    notes: { type: String, default: "", trim: true },
}, { _id: false });

const rosterMatrixTemplateSchema = new mongoose.Schema({
    hospitalId: { type: mongoose.Schema.Types.ObjectId, ref: "Hospital", required: true, index: true },
    name: { type: String, required: true, trim: true },
    description: { type: String, default: "", trim: true },
    rosterTemplateId: { type: mongoose.Schema.Types.ObjectId, ref: "RosterTemplate", required: true },
    rosterTemplateName: { type: String, required: true },
    columns: { type: [mongoose.Schema.Types.Mixed], default: [] },
    dutyAreas: { type: [mongoose.Schema.Types.Mixed], default: [] },
    assignments: { type: [assignmentSchema], default: [] },
    isActive: { type: Boolean, default: true, index: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
}, { timestamps: true });

rosterMatrixTemplateSchema.index({ hospitalId: 1, name: 1 });

module.exports = mongoose.model("RosterMatrixTemplate", rosterMatrixTemplateSchema);
