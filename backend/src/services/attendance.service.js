const { getTodayDateStr } = require("./attendance/attendanceShared.service");
const {
  processAutomaticAbsence,
  checkIn,
  checkOut,
} = require("./attendance/attendanceClock.service");
const {
  getTodayAttendance,
  getMyAttendance,
  getHospitalAttendance,
  getAttendanceStats,
} = require("./attendance/attendanceQueries.service");
const {
  createRegularization,
  getMyRegularizationRequests,
  cancelRegularizationRequest,
  getHospitalRegularizations,
  approveRegularizationRequest,
  rejectRegularizationRequest,
} = require("./attendance/attendanceRegularization.service");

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
