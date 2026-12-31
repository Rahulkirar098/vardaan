const rosterService = require("./roster.service");
const { resolveAdminHospitalId } = require("../../services/context.service");
const { hasPermission } = require("../../config/rolePermissions");
const { PERMISSIONS } = require("../../config/permissions");

const getHospitalIdFromContext = resolveAdminHospitalId;

// ─── ROSTERS ─────────────────────────────────────────────────────────────────

const listRosters = async (req, res) => {
    try {
        const hospitalId = await getHospitalIdFromContext(req.user);
        if (!hospitalId) {
            return res.status(404).json({ success: false, message: "Hospital not found" });
        }

        const { status } = req.query;
        const isManager = hasPermission(req.user, PERMISSIONS.ROSTER_MANAGE);
        const userId = req.user.id || req.user._id;

        const rosters = await rosterService.listRosters({
            hospitalId,
            status,
            userId,
            isManager,
        });

        return res.status(200).json({
            success: true,
            message: "Rosters retrieved successfully",
            data: rosters,
        });
    } catch (error) {
        console.error("List Rosters Error:", error);
        return res.status(500).json({ success: false, message: "Internal Server Error" });
    }
};

const getRosterById = async (req, res) => {
    try {
        const hospitalId = await getHospitalIdFromContext(req.user);
        if (!hospitalId) {
            return res.status(404).json({ success: false, message: "Hospital not found" });
        }

        const isManager = hasPermission(req.user, PERMISSIONS.ROSTER_MANAGE);
        const userId = req.user.id || req.user._id;

        const roster = await rosterService.getRosterById({
            rosterId: req.params.id,
            hospitalId,
            userId,
            isManager,
        });

        if (!roster) {
            return res.status(404).json({ success: false, message: "Roster not found" });
        }

        return res.status(200).json({
            success: true,
            message: "Roster retrieved successfully",
            data: roster,
        });
    } catch (error) {
        if (error.code === "FORBIDDEN") {
            return res.status(403).json({ success: false, message: error.message });
        }
        console.error("Get Roster Error:", error);
        return res.status(500).json({ success: false, message: "Internal Server Error" });
    }
};

const createRoster = async (req, res) => {
    try {
        const hospitalId = await getHospitalIdFromContext(req.user);
        if (!hospitalId) {
            return res.status(404).json({ success: false, message: "Hospital not found" });
        }

        const { title, startDate, endDate, columns, dutyAreas, templateId, matrixTemplateId } = req.body;
        const roster = await rosterService.createRoster({
            hospitalId,
            userId: req.user.id || req.user._id,
            title,
            startDate,
            endDate,
            columns,
            dutyAreas,
            templateId,
            matrixTemplateId,
        });

        return res.status(201).json({
            success: true,
            message: "Draft roster created successfully",
            data: roster,
        });
    } catch (error) {
        if (error.code === "VALIDATION_ERROR") {
            return res.status(400).json({ success: false, message: error.message });
        }
        if (error.code === "NOT_FOUND") {
            return res.status(404).json({ success: false, message: error.message });
        }
        if (error.code === "EMPLOYMENT_ENDED") {
            return res.status(409).json({ success: false, code: "EMPLOYMENT_ENDED", message: error.message });
        }
        if (error.code === "DUPLICATE_ASSIGNMENT" || error.code === "SHIFT_OVERLAP" || error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: error.message || "The selected matrix has conflicting duty assignments.",
                code: error.code === 11000 ? "DUPLICATE_ASSIGNMENT" : error.code,
            });
        }
        console.error("Create Roster Error:", error);
        return res.status(500).json({ success: false, message: "Internal Server Error" });
    }
};

const duplicateRoster = async (req, res) => {
    try {
        const hospitalId = await getHospitalIdFromContext(req.user);
        if (!hospitalId) {
            return res.status(404).json({ success: false, message: "Hospital not found" });
        }

        const { title, startDate, endDate, includeAssignments } = req.body;
        const cloned = await rosterService.duplicateRoster({
            rosterId: req.params.id,
            hospitalId,
            userId: req.user.id || req.user._id,
            title,
            startDate,
            endDate,
            includeAssignments: Boolean(includeAssignments),
        });

        return res.status(201).json({
            success: true,
            message: "Roster cloned to draft successfully",
            data: cloned,
        });
    } catch (error) {
        if (error.code === "VALIDATION_ERROR") {
            return res.status(400).json({ success: false, message: error.message });
        }
        if (error.code === "NOT_FOUND") {
            return res.status(404).json({ success: false, message: error.message });
        }
        if (error.code === "EMPLOYMENT_ENDED") {
            return res.status(409).json({ success: false, code: "EMPLOYMENT_ENDED", message: error.message });
        }
        console.error("Duplicate Roster Error:", error);
        return res.status(500).json({ success: false, message: "Internal Server Error" });
    }
};

const getRosterHistory = async (req, res) => {
    try {
        const hospitalId = await getHospitalIdFromContext(req.user);
        if (!hospitalId) {
            return res.status(404).json({ success: false, message: "Hospital not found" });
        }

        const isManager = hasPermission(req.user, PERMISSIONS.ROSTER_MANAGE);
        const userId = req.user.id || req.user._id;

        const rosters = await rosterService.getRosterHistory({
            hospitalId,
            userId,
            isManager,
        });

        return res.status(200).json({
            success: true,
            message: "Historical rosters retrieved successfully",
            data: rosters,
        });
    } catch (error) {
        console.error("Get Roster History Error:", error);
        return res.status(500).json({ success: false, message: "Internal Server Error" });
    }
};

const updateRosterDraft = async (req, res) => {
    try {
        const hospitalId = await getHospitalIdFromContext(req.user);
        if (!hospitalId) {
            return res.status(404).json({ success: false, message: "Hospital not found" });
        }

        const { title, startDate, endDate, columns, dutyAreas } = req.body;
        const roster = await rosterService.updateRosterDraft({
            rosterId: req.params.id,
            hospitalId,
            userId: req.user.id || req.user._id,
            title,
            startDate,
            endDate,
            columns,
            dutyAreas,
        });

        return res.status(200).json({
            success: true,
            message: "Roster details updated successfully",
            data: roster,
        });
    } catch (error) {
        if (error.code === "VALIDATION_ERROR") {
            return res.status(400).json({ success: false, message: error.message });
        }
        if (error.code === "NOT_FOUND") {
            return res.status(404).json({ success: false, message: error.message });
        }
        if (error.code === "BUSINESS_CONFLICT") {
            return res.status(409).json({ success: false, message: error.message });
        }
        console.error("Update Roster Error:", error);
        return res.status(500).json({ success: false, message: "Internal Server Error" });
    }
};

const deleteRosterDraft = async (req, res) => {
    try {
        const hospitalId = await getHospitalIdFromContext(req.user);
        if (!hospitalId) {
            return res.status(404).json({ success: false, message: "Hospital not found" });
        }

        const result = await rosterService.deleteRosterDraft({
            rosterId: req.params.id,
            hospitalId,
            userRole: req.user.role,
        });

        return res.status(200).json({
            success: true,
            message:
                result?.status === "PUBLISHED"
                    ? "Published roster deleted successfully"
                    : "Draft roster deleted successfully",
        });
    } catch (error) {
        if (error.code === "FORBIDDEN") {
            return res.status(403).json({ success: false, message: error.message });
        }
        if (error.code === "VALIDATION_ERROR") {
            return res.status(400).json({ success: false, message: error.message });
        }
        if (error.code === "NOT_FOUND") {
            return res.status(404).json({ success: false, message: error.message });
        }
        if (error.code === "BUSINESS_CONFLICT") {
            return res.status(409).json({ success: false, message: error.message });
        }
        console.error("Delete Roster Error:", error);
        return res.status(500).json({ success: false, message: "Internal Server Error" });
    }
};

const publishRoster = async (req, res) => {
    try {
        const hospitalId = await getHospitalIdFromContext(req.user);
        if (!hospitalId) {
            return res.status(404).json({ success: false, message: "Hospital not found" });
        }

        const roster = await rosterService.publishRoster({
            rosterId: req.params.id,
            hospitalId,
            userId: req.user.id || req.user._id,
        });

        return res.status(200).json({
            success: true,
            message: "Roster published successfully",
            data: roster,
        });
    } catch (error) {
        if (error.code === "VALIDATION_ERROR") {
            return res.status(400).json({ success: false, message: error.message });
        }
        if (error.code === "NOT_FOUND") {
            return res.status(404).json({ success: false, message: error.message });
        }
        if (error.code === "BUSINESS_CONFLICT") {
            return res.status(409).json({ success: false, message: error.message });
        }
        console.error("Publish Roster Error:", error);
        return res.status(500).json({ success: false, message: "Internal Server Error" });
    }
};

// ─── REVIEW SHARING & FEEDBACK ───────────────────────────────────────────────

const shareRosterForReview = async (req, res) => {
    try {
        const hospitalId = await getHospitalIdFromContext(req.user);
        if (!hospitalId) {
            return res.status(404).json({ success: false, message: "Hospital not found" });
        }

        const userIds = req.body.userIds || req.body.sharedWith || [];
        const roster = await rosterService.shareRosterForReview({
            rosterId: req.params.id,
            hospitalId,
            userIds,
            userId: req.user.id || req.user._id,
        });

        return res.status(200).json({
            success: true,
            message: "Roster shared for review successfully",
            data: roster,
        });
    } catch (error) {
        if (error.code === "VALIDATION_ERROR") {
            return res.status(400).json({ success: false, message: error.message });
        }
        if (error.code === "NOT_FOUND") {
            return res.status(404).json({ success: false, message: error.message });
        }
        console.error("Share Roster Error:", error);
        return res.status(500).json({ success: false, message: "Internal Server Error" });
    }
};

const addReviewComment = async (req, res) => {
    try {
        const hospitalId = await getHospitalIdFromContext(req.user);
        if (!hospitalId) {
            return res.status(404).json({ success: false, message: "Hospital not found" });
        }

        const { comment } = req.body;
        const isManager = hasPermission(req.user, PERMISSIONS.ROSTER_MANAGE);
        const roster = await rosterService.addReviewComment({
            rosterId: req.params.id,
            hospitalId,
            userId: req.user.id || req.user._id,
            comment,
            isManager,
        });

        return res.status(200).json({
            success: true,
            message: "Review comment added successfully",
            data: roster,
        });
    } catch (error) {
        if (error.code === "VALIDATION_ERROR") {
            return res.status(400).json({ success: false, message: error.message });
        }
        if (error.code === "NOT_FOUND") {
            return res.status(404).json({ success: false, message: error.message });
        }
        if (error.code === "FORBIDDEN") {
            return res.status(403).json({ success: false, message: error.message });
        }
        console.error("Add Review Comment Error:", error);
        return res.status(500).json({ success: false, message: "Internal Server Error" });
    }
};

const resolveReviewComment = async (req, res) => {
    try {
        const hospitalId = await getHospitalIdFromContext(req.user);
        if (!hospitalId) {
            return res.status(404).json({ success: false, message: "Hospital not found" });
        }

        const roster = await rosterService.resolveReviewComment({
            rosterId: req.params.id,
            commentId: req.params.commentId,
            hospitalId,
            userId: req.user.id || req.user._id,
        });

        return res.status(200).json({
            success: true,
            message: "Review comment resolved successfully",
            data: roster,
        });
    } catch (error) {
        if (error.code === "VALIDATION_ERROR") {
            return res.status(400).json({ success: false, message: error.message });
        }
        if (error.code === "NOT_FOUND") {
            return res.status(404).json({ success: false, message: error.message });
        }
        console.error("Resolve Review Comment Error:", error);
        return res.status(500).json({ success: false, message: "Internal Server Error" });
    }
};

// ─── ASSIGNMENTS ─────────────────────────────────────────────────────────────

const addAssignment = async (req, res) => {
    try {
        const hospitalId = await getHospitalIdFromContext(req.user);
        if (!hospitalId) {
            return res.status(404).json({ success: false, message: "Hospital not found" });
        }

        const { employeeId, date, columnId, shiftTitle, startTime, endTime, dutyArea, notes, overwriteConflicts } = req.body;
        const result = await rosterService.addAssignment({
            hospitalId,
            userId: req.user.id || req.user._id,
            rosterId: req.params.id,
            employeeId,
            date,
            columnId,
            shiftTitle,
            startTime,
            endTime,
            dutyArea,
            notes,
            overwriteConflicts: Boolean(overwriteConflicts),
        });

        return res.status(201).json({
            success: true,
            message: "Assignment added to roster successfully",
            data: result.assignment,
        });
    } catch (error) {
        if (error.code === 11000 || error.code === "DUPLICATE_ASSIGNMENT" || error.code === "SHIFT_OVERLAP") {
            return res.status(409).json({
                success: false,
                code: error.code === 11000 ? "DUPLICATE_ASSIGNMENT" : error.code,
                message: error.code === 11000 ? "This employee is already assigned to this shift on this date." : error.message,
                details: error.details || error.existingAssignment,
                conflicts: error.details?.conflicts || (error.existingAssignment ? [{
                    date: error.existingAssignment.date,
                    conflictingShiftTitle: error.existingAssignment.existingShift,
                    dutyArea: error.existingAssignment.existingDutyArea,
                    rosterTitle: error.existingAssignment.existingRosterTitle,
                    conflictingTimes: error.existingAssignment.conflictingTimes,
                }] : []),
            });
        }
        if (error.code === "EMPLOYMENT_ENDED") {
            return res.status(409).json({ success: false, code: "EMPLOYMENT_ENDED", message: error.message });
        }
        if (error.code === "BUSINESS_CONFLICT") {
            return res.status(409).json({ success: false, message: error.message });
        }
        if (error.code === "VALIDATION_ERROR") {
            return res.status(400).json({ success: false, message: error.message });
        }
        if (error.code === "NOT_FOUND") {
            return res.status(404).json({ success: false, message: error.message });
        }
        console.error("Add Assignment Error:", error);
        return res.status(500).json({ success: false, message: "Internal Server Error" });
    }
};

const updateAssignment = async (req, res) => {
    try {
        const hospitalId = await getHospitalIdFromContext(req.user);
        if (!hospitalId) {
            return res.status(404).json({ success: false, message: "Hospital not found" });
        }

        const { columnId, shiftTitle, startTime, endTime, dutyArea, notes, date, employeeId, overwriteConflicts } = req.body;
        const assignment = await rosterService.updateAssignment({
            assignmentId: req.params.assignmentId,
            hospitalId,
            userId: req.user.id || req.user._id,
            columnId,
            shiftTitle,
            startTime,
            endTime,
            dutyArea,
            notes,
            date,
            employeeId,
            overwriteConflicts: Boolean(overwriteConflicts),
        });

        return res.status(200).json({
            success: true,
            message: "Assignment updated successfully",
            data: assignment,
        });
    } catch (error) {
        if (error.code === 11000 || error.code === "DUPLICATE_ASSIGNMENT" || error.code === "SHIFT_OVERLAP") {
            return res.status(409).json({
                success: false,
                code: error.code === 11000 ? "DUPLICATE_ASSIGNMENT" : error.code,
                message: error.code === 11000 ? "This employee is already assigned to this shift on this date." : error.message,
                details: error.details || error.existingAssignment,
                conflicts: error.details?.conflicts || (error.existingAssignment ? [{
                    date: error.existingAssignment.date,
                    conflictingShiftTitle: error.existingAssignment.existingShift,
                    dutyArea: error.existingAssignment.existingDutyArea,
                    rosterTitle: error.existingAssignment.existingRosterTitle,
                    conflictingTimes: error.existingAssignment.conflictingTimes,
                }] : []),
            });
        }
        if (error.code === "EMPLOYMENT_ENDED") {
            return res.status(409).json({ success: false, code: "EMPLOYMENT_ENDED", message: error.message });
        }
        if (error.code === "BUSINESS_CONFLICT") {
            return res.status(409).json({ success: false, message: error.message });
        }
        if (error.code === "VALIDATION_ERROR") {
            return res.status(400).json({ success: false, message: error.message });
        }
        if (error.code === "NOT_FOUND") {
            return res.status(404).json({ success: false, message: error.message });
        }
        console.error("Update Assignment Error:", error);
        return res.status(500).json({ success: false, message: "Internal Server Error" });
    }
};

const deleteAssignment = async (req, res) => {
    try {
        const hospitalId = await getHospitalIdFromContext(req.user);
        if (!hospitalId) {
            return res.status(404).json({ success: false, message: "Hospital not found" });
        }

        const scope = req.query.scope || req.body?.scope || "THIS_DATE";

        await rosterService.deleteAssignment({
            assignmentId: req.params.assignmentId,
            hospitalId,
            userId: req.user.id || req.user._id,
            scope,
        });

        return res.status(200).json({
            success: true,
            message: "Assignment deleted successfully",
        });
    } catch (error) {
        if (error.code === "BUSINESS_CONFLICT") {
            return res.status(409).json({ success: false, message: error.message });
        }
        if (error.code === "VALIDATION_ERROR") {
            return res.status(400).json({ success: false, message: error.message });
        }
        if (error.code === "NOT_FOUND") {
            return res.status(404).json({ success: false, message: error.message });
        }
        console.error("Delete Assignment Error:", error);
        return res.status(500).json({ success: false, message: "Internal Server Error" });
    }
};

const addBulkRangeAssignments = async (req, res) => {
    try {
        const hospitalId = await getHospitalIdFromContext(req.user);
        if (!hospitalId) {
            return res.status(404).json({ success: false, message: "Hospital not found" });
        }

        const {
            employeeId,
            startDate,
            endDate,
            dates,
            shiftColumnIds,
            shifts,
            columnId,
            shiftTitle,
            startTime,
            endTime,
            dutyArea,
            notes,
            overwriteConflicts,
            allOrNothing,
        } = req.body;

        const result = await rosterService.addBulkRangeAssignments({
            hospitalId,
            userId: req.user.id || req.user._id,
            rosterId: req.params.id,
            employeeId,
            startDate,
            endDate,
            dates,
            shiftColumnIds,
            shifts,
            columnId,
            shiftTitle,
            startTime,
            endTime,
            dutyArea,
            notes,
            overwriteConflicts: !!overwriteConflicts,
            allOrNothing: !!allOrNothing,
        });

        return res.status(201).json({
            success: true,
            message: `${result.createdCount} assignments applied successfully`,
            data: result.createdAssignments,
            conflicts: result.conflicts,
        });
    } catch (error) {
        if (
            error.code === 11000 ||
            error.code === "DUPLICATE_ASSIGNMENT" ||
            error.code === "SHIFT_OVERLAP" ||
            error.code === "BUSINESS_CONFLICT" ||
            error.code === "EMPLOYMENT_ENDED"
        ) {
            return res.status(409).json({
                success: false,
                code: error.code === 11000 ? "DUPLICATE_ASSIGNMENT" : error.code,
                message:
                    error.code === 11000
                        ? "This employee is already assigned to this shift on one of the requested dates."
                        : error.message,
                details: error.details || error.existingAssignment,
                conflicts: error.details?.conflicts || error.existingAssignment?.conflicts || [],
            });
        }
        if (error.code === "VALIDATION_ERROR") {
            return res.status(400).json({ success: false, message: error.message });
        }
        if (error.code === "NOT_FOUND") {
            return res.status(404).json({ success: false, message: error.message });
        }
        console.error("Add Bulk Range Assignments Error:", error);
        return res.status(500).json({ success: false, message: "Internal Server Error" });
    }
};

// ─── MY ROSTER ───────────────────────────────────────────────────────────────

const getMyRoster = async (req, res) => {
    try {
        const hospitalId = await getHospitalIdFromContext(req.user);
        if (!hospitalId) {
            return res.status(404).json({ success: false, message: "Hospital not found" });
        }

        const { tab } = req.query;
        const myShifts = await rosterService.getMyRoster({
            userId: req.user.id || req.user._id,
            hospitalId,
            employeeId: req.user.employeeId,
            tab,
        });

        return res.status(200).json({
            success: true,
            message: "My published roster retrieved successfully",
            data: myShifts,
        });
    } catch (error) {
        console.error("Get My Roster Error:", error);
        return res.status(500).json({ success: false, message: "Internal Server Error" });
    }
};

module.exports = {
    // Rosters
    listRosters,
    getRosterById,
    getRosterHistory,
    createRoster,
    duplicateRoster,
    updateRosterDraft,
    deleteRosterDraft,
    publishRoster,
    // Review Sharing & Feedback
    shareRosterForReview,
    addReviewComment,
    resolveReviewComment,
    // Assignments
    addAssignment,
    addBulkRangeAssignments,
    updateAssignment,
    deleteAssignment,
    // My Roster
    getMyRoster,
};


