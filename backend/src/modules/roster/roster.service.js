const { isHistoricalRoster } = require("./services/rosterShared.service");
const {
    listRosters,
    getRosterById,
    getRosterHistory,
    createRoster,
    duplicateRoster,
    updateRosterDraft,
    deleteRosterDraft,
    publishRoster,
    shareRosterForReview,
    addReviewComment,
    resolveReviewComment,
    getMyRoster,
} = require("./services/rosterCore.service");
const {
    addAssignment,
    updateAssignment,
    deleteAssignment,
} = require("./services/rosterAssignment.service");
const { addBulkRangeAssignments } = require("./services/rosterBulk.service");

module.exports = {
    listRosters,
    getRosterById,
    getRosterHistory,
    createRoster,
    duplicateRoster,
    updateRosterDraft,
    deleteRosterDraft,
    publishRoster,
    isHistoricalRoster,
    shareRosterForReview,
    addReviewComment,
    resolveReviewComment,
    addAssignment,
    addBulkRangeAssignments,
    updateAssignment,
    deleteAssignment,
    getMyRoster,
};
