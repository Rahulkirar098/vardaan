const mongoose = require("mongoose");
const MatrixTemplate = require("./rosterMatrixTemplate.model");
const RosterTemplate = require("./rosterTemplate.model");
const Employee = require("../employee/employee.model");

const fail = (message, code = "VALIDATION_ERROR") => {
    const error = new Error(message);
    error.code = code;
    throw error;
};
const validId = (id) => mongoose.Types.ObjectId.isValid(id);
const getLayoutAndAssignments = async ({ hospitalId, rosterTemplateId, assignments = [] }) => {
    if (!validId(rosterTemplateId)) fail("Select a valid roster layout template.");
    const layout = await RosterTemplate.findOne({ _id: rosterTemplateId, hospitalId, isActive: true }).lean();
    if (!layout) fail("Roster layout template not found or inactive.", "NOT_FOUND");

    if (!Array.isArray(assignments) || assignments.length === 0) fail("Add at least one assigned duty to the matrix template.");
    const empIds = Array.from(
        new Set(assignments.map((item) => item.employeeId).filter((id) => validId(id)).map(String)),
    );
    const employees = empIds.length > 0
        ? await Employee.find({ _id: { $in: empIds }, hospitalId }).populate("positionId", "rosterEligible").lean()
        : [];
    const employeeMap = new Map(employees.map((emp) => [String(emp._id), emp]));

    const normalized = [];
    const assignmentKeys = new Set();
    for (const item of assignments) {
        const column = layout.columns.find((entry) => entry.id === item.columnId);
        const area = layout.dutyAreas.find((entry) => entry.id === item.dutyAreaId);
        if (!column || !area) fail("An assigned shift or duty area does not match the selected roster layout.");
        if (!validId(item.employeeId)) fail("Select a valid employee for every assigned duty.");
        const employee = employeeMap.get(String(item.employeeId));
        if (!employee || employee.employmentStatus === "INACTIVE" || !employee.positionId?.rosterEligible) {
            fail("Matrix templates can only include active, roster-eligible employees.");
        }
        const key = `${employee._id}:${column.id}`;
        if (assignmentKeys.has(key)) fail("An employee can only appear once in each shift cell of a matrix template.");
        assignmentKeys.add(key);
        normalized.push({ employeeId: employee._id, columnId: column.id, dutyAreaId: area.id, notes: item.notes || "" });
    }
    return { layout, assignments: normalized };
};

const list = async ({ hospitalId, includeInactive = true }) => {
    const query = { hospitalId };
    if (!includeInactive) query.isActive = true;
    return MatrixTemplate.find(query).populate("assignments.employeeId", "employeeId firstName lastName").sort({ createdAt: -1 }).lean();
};

const create = async ({ hospitalId, userId, name, description, rosterTemplateId, assignments }) => {
    if (!name || !String(name).trim()) fail("Matrix template name is required.");
    const { layout, assignments: normalized } = await getLayoutAndAssignments({ hospitalId, rosterTemplateId, assignments });
    return MatrixTemplate.create({
        hospitalId, name: String(name).trim(), description: description || "",
        rosterTemplateId: layout._id, rosterTemplateName: layout.name,
        columns: layout.columns, dutyAreas: layout.dutyAreas, assignments: normalized, createdBy: userId,
    });
};

const update = async ({ id, hospitalId, userId, ...data }) => {
    if (!validId(id)) fail("Invalid matrix template ID.");
    const template = await MatrixTemplate.findOne({ _id: id, hospitalId });
    if (!template) fail("Matrix template not found.", "NOT_FOUND");
    if (!data.name || !String(data.name).trim()) fail("Matrix template name is required.");
    const { layout, assignments } = await getLayoutAndAssignments({ hospitalId, ...data });
    Object.assign(template, {
        name: String(data.name).trim(), description: data.description || "",
        rosterTemplateId: layout._id, rosterTemplateName: layout.name,
        columns: layout.columns, dutyAreas: layout.dutyAreas, assignments,
        isActive: data.isActive !== false, updatedBy: userId,
    });
    await template.save();
    return template;
};

const remove = async ({ id, hospitalId }) => {
    if (!validId(id)) fail("Invalid matrix template ID.");
    const template = await MatrixTemplate.findOneAndDelete({ _id: id, hospitalId });
    if (!template) fail("Matrix template not found.", "NOT_FOUND");
    return template;
};

module.exports = { list, create, update, remove };
