const { calculateTotalDays } = require("./leave/leaveHelpers.service");
const {
    getMyLeaves,
    getLeaveCalendar,
    getHospitalLeaves,
    getLeaveStats,
    getLeaveById,
} = require("./leave/leaveQueries.service");
const {
    applyLeave,
    approveLeave,
    rejectLeave,
    cancelLeave,
} = require("./leave/leaveMutations.service");

module.exports = {
    applyLeave,
    getMyLeaves,
    getLeaveCalendar,
    getHospitalLeaves,
    getLeaveStats,
    getLeaveById,
    approveLeave,
    rejectLeave,
    cancelLeave,
    calculateTotalDays,
};
