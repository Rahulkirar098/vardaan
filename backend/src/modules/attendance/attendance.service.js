const { getTodayDateStr } = require("./services/attendanceShared.service");
const {
  processAutomaticAbsence,
  checkIn,
  checkOut,
} = require("./services/attendanceClock.service");
const {
  getTodayAttendance,
  getMyAttendance,
  getHospitalAttendance,
  getAttendanceStats,
} = require("./services/attendanceQueries.service");
const {
  createRegularization,
  getMyRegularizationRequests,
  cancelRegularizationRequest,
  getHospitalRegularizations,
  approveRegularizationRequest,
  rejectRegularizationRequest,
} = require("./services/attendanceRegularization.service");

module.exports = {
  getTodayDateStr,
  processAutomaticAbsence,
  checkIn,
  checkOut,
  getTodayAttendance,
  getMyAttendance,
  getHospitalAttendance,
  getAttendanceStats,
  createRegularization,
  getMyRegularizationRequests,
  cancelRegularizationRequest,
  getHospitalRegularizations,
  approveRegularizationRequest,
  rejectRegularizationRequest,
};
