const { isHistoricalRoster } = require("./roster/rosterShared.service");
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
} = require("./roster/rosterCore.service");
const {
    addAssignment,
    updateAssignment,
    deleteAssignment,
} = require("./roster/rosterAssignment.service");
const { addBulkRangeAssignments } = require("./roster/rosterBulk.service");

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
