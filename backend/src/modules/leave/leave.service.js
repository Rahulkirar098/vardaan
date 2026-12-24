const { calculateTotalDays } = require("./services/leaveHelpers.service");
const {
    getMyLeaves,
    getLeaveCalendar,
    getHospitalLeaves,
    getLeaveStats,
    getLeaveById,
} = require("./services/leaveQueries.service");
const {
    applyLeave,
    approveLeave,
    rejectLeave,
    cancelLeave,
} = require("./services/leaveMutations.service");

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
