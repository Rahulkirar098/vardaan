const {
    EMAIL_REGEX,
    generateEmployeeId,
    getHospitalForUser,
} = require("./employee/employeeShared.service");
const {
    listEmployees,
    getEmployeeById,
    getEmployeeStats,
} = require("./employee/employeeDirectory.service");
const {
    createEmployee,
    updateEmployee,
    updateEmployeeStatus,
} = require("./employee/employeeLifecycle.service");
const {
    inviteEmployee,
    getInvitationByToken,
    acceptInvitation,
    listInvitations,
    cancelInvitation,
    resendInvitation,
} = require("./employee/employeeOnboarding.service");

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
