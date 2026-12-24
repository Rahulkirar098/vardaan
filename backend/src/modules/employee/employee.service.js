const {
    EMAIL_REGEX,
    generateEmployeeId,
    getHospitalForUser,
} = require("./services/employeeShared.service");
const {
    listEmployees,
    getEmployeeById,
    getEmployeeStats,
} = require("./services/employeeDirectory.service");
const {
    createEmployee,
    updateEmployee,
    updateEmployeeStatus,
} = require("./services/employeeLifecycle.service");
const {
    inviteEmployee,
    getInvitationByToken,
    acceptInvitation,
    listInvitations,
    cancelInvitation,
    resendInvitation,
} = require("./services/employeeOnboarding.service");

module.exports = {
    EMAIL_REGEX,
    generateEmployeeId,
    getHospitalForUser,
    listEmployees,
    getEmployeeById,
    createEmployee,
    inviteEmployee,
    getInvitationByToken,
    acceptInvitation,
    updateEmployee,
    updateEmployeeStatus,
    listInvitations,
    cancelInvitation,
    resendInvitation,
    getEmployeeStats,
};
