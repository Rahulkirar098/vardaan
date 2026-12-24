const Attendance = require("../../models/attendance.model");
const Employee = require("../../models/employee.model");
const { ATTENDANCE_STATUSES } = require("../../constants/attendance.constants");
const { isEmployeeEmployedOnDate } = require("../../utils/employment.utils");
const {
  getHospitalTimezone,
  shiftDateStrByDays,
  getTodayDateStr,
} = require("./attendanceShared.service");

/**
 * Retained as a no-op for callers of the former scheduler API.
 */
const processAutomaticAbsence = async () => [];

const checkIn = async ({ hospitalId, employeeId, userId, dateStr, notes }) => {
  if (!hospitalId || !employeeId) {
    const error = new Error("Hospital ID and Employee ID are required.");
    error.code = "VALIDATION_ERROR";
    throw error;
  }

  const tz = await getHospitalTimezone(hospitalId);
  const hospitalTodayStr = getTodayDateStr(new Date(), tz);
  if (dateStr && /^\d{4}-\d{2}-\d{2}$/.test(dateStr) && dateStr !== hospitalTodayStr) {
    const error = new Error("Self check-in is only allowed for today's date.");
    error.code = "VALIDATION_ERROR";
    throw error;
  }

  const effectiveDateStr = hospitalTodayStr;
  const dateObj = new Date(`${effectiveDateStr}T00:00:00.000Z`);

  const employee = await Employee.findOne({ _id: employeeId, hospitalId }).lean();
  if (!employee) {
    const error = new Error("Employee record not found in this hospital.");
    error.code = "NOT_FOUND";
    throw error;
  }

  if (employee.employmentStatus === "INACTIVE" || employee.status === "inactive" || employee.isDeleted) {
    const error = new Error("Inactive employee cannot mark attendance.");
    error.code = "FORBIDDEN";
    throw error;
  }

  if (!isEmployeeEmployedOnDate(employee, new Date(`${effectiveDateStr}T12:00:00.000Z`), tz)) {
    const error = new Error("Employee is no longer employed as of today.");
    error.code = "FORBIDDEN";
    throw error;
  }

  const existing = await Attendance.findOne({
    hospitalId,
    employeeId,
    dateStr: effectiveDateStr,
  });

  if (existing) {
    if (existing.status === ATTENDANCE_STATUSES.ABSENT) {
      const error = new Error("Cannot check in because an absence record already exists. Please request regularization or manager correction.");
      error.code = "FORBIDDEN";
      throw error;
    }
    if (existing.status === ATTENDANCE_STATUSES.ON_LEAVE) {
      const error = new Error("Cannot check in because today is recorded as On Leave. Please request regularization if you worked.");
      error.code = "ON_LEAVE";
      throw error;
    }
    const error = new Error("Already checked in for today.");
    error.code = "DUPLICATE_CHECK_IN";
    throw error;
  }

  const checkInTime = new Date();

  try {
    return await Attendance.create({
      hospitalId,
      employeeId,
      userId: userId || employee.userId || null,
      dateStr: effectiveDateStr,
      date: dateObj,
      status: ATTENDANCE_STATUSES.PRESENT,
      checkIn: checkInTime,
      notes: notes ? String(notes).trim() : null,
    });
  } catch (err) {
    if (err && err.code === 11000) {
      const dupErr = new Error("Already checked in for today.");
      dupErr.code = "DUPLICATE_CHECK_IN";
      throw dupErr;
    }
    throw err;
  }
};

const checkOut = async ({ hospitalId, employeeId, dateStr, notes }) => {
  if (!hospitalId || !employeeId) {
    const error = new Error("Hospital ID and Employee ID are required.");
    error.code = "VALIDATION_ERROR";
    throw error;
  }

  const tz = await getHospitalTimezone(hospitalId);
  const hospitalTodayStr = getTodayDateStr(new Date(), tz);
  const hospitalYesterdayStr = shiftDateStrByDays(hospitalTodayStr, -1);

  if (
    dateStr &&
    /^\d{4}-\d{2}-\d{2}$/.test(dateStr) &&
    dateStr !== hospitalTodayStr &&
    dateStr !== hospitalYesterdayStr
  ) {
    const error = new Error("Self check-out is only allowed for the active shift.");
    error.code = "VALIDATION_ERROR";
    throw error;
  }

  const targetDateStr =
    dateStr && /^\d{4}-\d{2}-\d{2}$/.test(dateStr) ? dateStr : hospitalTodayStr;

  let record = await Attendance.findOne({
    hospitalId,
    employeeId,
    dateStr: targetDateStr,
  });

  if ((!record || !record.checkIn) && targetDateStr === hospitalTodayStr) {
    const openYesterdayRecord = await Attendance.findOne({
      hospitalId,
      employeeId,
      dateStr: hospitalYesterdayStr,
      checkIn: { $ne: null },
      checkOut: null,
      status: { $ne: ATTENDANCE_STATUSES.ABSENT },
    });
    if (openYesterdayRecord) {
      record = openYesterdayRecord;
    }
  }

  if (!record || !record.checkIn) {
    const error = new Error("No check-in record found for today. Please check in first.");
    error.code = "NOT_FOUND";
    throw error;
  }

  if (record.checkOut) {
    const error = new Error("Already checked out for today.");
    error.code = "ALREADY_CHECKED_OUT";
    throw error;
  }

  if (record.status === ATTENDANCE_STATUSES.ABSENT) {
    const error = new Error("Cannot check out. Attendance status is ABSENT.");
    error.code = "FORBIDDEN";
    throw error;
  }

  const checkOutTime = new Date();
  record.checkOut = checkOutTime;

  const diffMs = checkOutTime.getTime() - new Date(record.checkIn).getTime();
  record.workingMinutes = Math.max(0, Math.round(diffMs / (1000 * 60)));

  if (notes) {
    record.notes = record.notes ? `${record.notes} | ${String(notes).trim()}` : String(notes).trim();
  }

  await record.save();
  return record;
};

module.exports = {
  processAutomaticAbsence,
  checkIn,
  checkOut,
};
