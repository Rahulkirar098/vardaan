const mongoose = require("mongoose");
const Attendance = require("../models/attendance.model");
const AttendanceRegularization = require("../models/attendanceRegularization.model");
const Employee = require("../models/employee.model");
const Hospital = require("../models/hospital.model");
const Position = require("../models/position.model");
const {
  ATTENDANCE_STATUSES,
  REGULARIZATION_STATUSES,
  VALID_REGULARIZATION_STATUSES,
  VALID_REQUESTED_ATTENDANCE_STATUSES,
} = require("../constants/attendance.constants");
const {
  getHospitalTodayDateStr,
  parseHospitalTimeToDate,
} = require("../utils/timezone.utils");
const { isEmployeeEmployedOnDate } = require("../utils/employment.utils");
const { parsePagination, buildPaginationMeta } = require("../utils/pagination.util");

const getHospitalTimezone = async (hospitalId) => {
  if (!hospitalId || !mongoose.Types.ObjectId.isValid(hospitalId)) {
    return "Asia/Kolkata";
  }
  const hospital = await Hospital.findById(hospitalId).select("timezone").lean();
  return hospital?.timezone || "Asia/Kolkata";
};

const shiftDateStrByDays = (dateStr, deltaDays) => {
  const [y, m, d] = String(dateStr).split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + deltaDays));
  return dt.toISOString().split("T")[0];
};

/**
 * Format Date to YYYY-MM-DD in hospital timezone (defaults to Asia/Kolkata)
 */
const getTodayDateStr = (dateObj, timezone = "Asia/Kolkata") => {
  return getHospitalTodayDateStr(dateObj || new Date(), timezone);
};

/**
 * Parse attendance date string or Date object
 */
const parseAttendanceDate = (inputDate) => {
  if (!inputDate) return null;
  if (typeof inputDate === "string") {
    const match = inputDate.trim().match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (match) {
      const dateStr = `${match[1]}-${match[2]}-${match[3]}`;
      const d = new Date(`${dateStr}T00:00:00.000Z`);
      if (!isNaN(d.getTime())) {
        return { dateStr, date: d };
      }
    }
    const d = new Date(inputDate);
    if (!isNaN(d.getTime())) {
      const year = d.getUTCFullYear();
      const month = String(d.getUTCMonth() + 1).padStart(2, "0");
      const day = String(d.getUTCDate()).padStart(2, "0");
      const dateStr = `${year}-${month}-${day}`;
      return { dateStr, date: new Date(`${dateStr}T00:00:00.000Z`) };
    }
  } else if (inputDate instanceof Date && !isNaN(inputDate.getTime())) {
    const year = inputDate.getUTCFullYear();
    const month = String(inputDate.getUTCMonth() + 1).padStart(2, "0");
    const day = String(inputDate.getUTCDate()).padStart(2, "0");
    const dateStr = `${year}-${month}-${day}`;
    return { dateStr, date: new Date(`${dateStr}T00:00:00.000Z`) };
  }
  return null;
};

/**
 * Parse time string to Date object on baseDateStr in hospital timezone
 */
const parseTimeToDate = (timeInput, baseDateStr, timezone = "Asia/Kolkata") => {
  return parseHospitalTimeToDate(timeInput, baseDateStr, timezone);
};

/**
 * Normalize requested attendance status
 */
const normalizeRequestedStatus = (status) => {
  if (!status || typeof status !== "string") return null;
  const upper = status.trim().toUpperCase().replace(/\s+/g, "_");
  if (VALID_REQUESTED_ATTENDANCE_STATUSES.includes(upper)) {
    return upper;
  }
  return null;
};


/**
 * Retained as a no-op for callers of the former scheduler API. Attendance is
 * recorded only from explicit punch/check-in operations.
 */
const processAutomaticAbsence = async () => [];

/**
 * Check In employee for a date
 */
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

  // Verify employee exists and belongs to hospital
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

  // Check if attendance already exists for today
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
    const record = await Attendance.create({
      hospitalId,
      employeeId,
      userId: userId || employee.userId || null,
      dateStr: effectiveDateStr,
      date: dateObj,
      status: ATTENDANCE_STATUSES.PRESENT,
      checkIn: checkInTime,
      notes: notes ? String(notes).trim() : null,
    });

    return record;
  } catch (err) {
    if (err && err.code === 11000) {
      const dupErr = new Error("Already checked in for today.");
      dupErr.code = "DUPLICATE_CHECK_IN";
      throw dupErr;
    }
    throw err;
  }
};

/**
 * Check Out employee for a date (supports overnight check-in from yesterday)
 */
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

  // Fallback for overnight shift: checked in yesterday in hospital TZ and checking out after midnight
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

  // Calculate working minutes (handles cross-midnight / night shifts via Date timestamps)
  const diffMs = checkOutTime.getTime() - new Date(record.checkIn).getTime();
  record.workingMinutes = Math.max(0, Math.round(diffMs / (1000 * 60)));

  if (notes) {
    record.notes = record.notes ? `${record.notes} | ${String(notes).trim()}` : String(notes).trim();
  }

  await record.save();
  return record;
};

/**
 * Get Today's attendance for employee
 */
const getTodayAttendance = async ({ hospitalId, employeeId, dateStr }) => {
  const tz = await getHospitalTimezone(hospitalId);
  const effectiveDateStr =
    dateStr && /^\d{4}-\d{2}-\d{2}$/.test(dateStr)
      ? dateStr
      : getTodayDateStr(new Date(), tz);

  const record = await Attendance.findOne({
    hospitalId,
    employeeId,
    dateStr: effectiveDateStr,
  });
  if (record) {
    return record;
  }

  return null;
};

/**
 * Apply dateStr / startDate-endDate / month-year filter on dateStr fields safely.
 */
const applyDateStrFilter = (query, { dateStr, startDate, endDate, month, year } = {}) => {
  if (dateStr && /^\d{4}-\d{2}-\d{2}$/.test(String(dateStr).trim())) {
    query.dateStr = String(dateStr).trim();
  } else if (
    startDate &&
    endDate &&
    /^\d{4}-\d{2}-\d{2}$/.test(String(startDate).trim()) &&
    /^\d{4}-\d{2}-\d{2}$/.test(String(endDate).trim())
  ) {
    query.dateStr = { $gte: String(startDate).trim(), $lte: String(endDate).trim() };
  } else if (month && year) {
    const mNum = Number(month);
    const yNum = Number(year);
    if (Number.isInteger(mNum) && mNum >= 1 && mNum <= 12 && Number.isInteger(yNum) && yNum >= 1900 && yNum <= 2999) {
      const mm = String(mNum).padStart(2, "0");
      query.dateStr = { $regex: `^${yNum}-${mm}` };
    }
  } else if (year) {
    const yNum = Number(year);
    if (Number.isInteger(yNum) && yNum >= 1900 && yNum <= 2999) {
      query.dateStr = { $regex: `^${yNum}` };
    }
  }
};

/**
 * Resolve matching employee ObjectIds for workforce search by name, ID, email, or position.
 */
const resolveMatchedEmployeeIds = async ({ hospitalId, search }) => {
  if (!search || !String(search).trim()) {
    return null;
  }
  const escaped = String(search)
    .trim()
    .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const regex = new RegExp(escaped, "i");

  const matchingPositions = await Position.find({
    hospitalId,
    name: regex,
  })
    .select("_id")
    .lean();
  const posIds = matchingPositions.map((p) => p._id);

  const empOrConditions = [
    { firstName: regex },
    { lastName: regex },
    { employeeId: regex },
    { email: regex },
    {
      $expr: {
        $regexMatch: {
          input: {
            $concat: [
              { $ifNull: ["$firstName", ""] },
              " ",
              { $ifNull: ["$lastName", ""] },
            ],
          },
          regex: escaped,
          options: "i",
        },
      },
    },
  ];
  if (posIds.length > 0) {
    empOrConditions.push({ positionId: { $in: posIds } });
  }

  const matchedEmployees = await Employee.find({
    hospitalId,
    $or: empOrConditions,
  })
    .select("_id")
    .lean();

  return matchedEmployees.map((e) => e._id);
};

/**
 * Get My Attendance history
 */
const getMyAttendance = async ({ hospitalId, employeeId, dateStr, startDate, endDate, month, year, status }) => {
  if (!hospitalId || !employeeId) {
    return [];
  }
  const query = { hospitalId, employeeId };

  applyDateStrFilter(query, { dateStr, startDate, endDate, month, year });

  if (status && Object.values(ATTENDANCE_STATUSES).includes(String(status).toUpperCase())) {
    query.status = String(status).toUpperCase();
  }

  const records = await Attendance.find(query)
    .sort({ dateStr: -1, createdAt: -1 })
    .lean();

  return records;
};

/**
 * Get Hospital Workforce Attendance (Admin / authorized management)
 */
const getHospitalAttendance = async ({
  hospitalId,
  dateStr,
  startDate,
  endDate,
  month,
  year,
  search,
  employeeId,
  status,
  page = 1,
  limit = 50,
}) => {
  if (!hospitalId) {
    const error = new Error("Hospital ID is required.");
    error.code = "VALIDATION_ERROR";
    throw error;
  }

  const query = { hospitalId };

  if (employeeId && mongoose.Types.ObjectId.isValid(employeeId)) {
    query.employeeId = employeeId;
  } else if (search && String(search).trim()) {
    const matchedIds = await resolveMatchedEmployeeIds({ hospitalId, search });
    if (matchedIds.length === 0) {
      const { page: emptyPage, limit: emptyLimit } = parsePagination(
        { page, limit },
        { defaultLimit: 20, maxLimit: 500 },
      );
      const meta = buildPaginationMeta(0, emptyPage, emptyLimit);
      return {
        records: [],
        data: [],
        ...meta,
        pagination: meta,
      };
    }
    query.employeeId = { $in: matchedIds };
  }

  applyDateStrFilter(query, { dateStr, startDate, endDate, month, year });

  if (status && Object.values(ATTENDANCE_STATUSES).includes(String(status).toUpperCase())) {
    query.status = String(status).toUpperCase();
  }

  const { page: currPage, limit: take, skip } = parsePagination(
    { page, limit },
    { defaultLimit: 20, maxLimit: 500 },
  );

  const [records, total] = await Promise.all([
    Attendance.find(query)
      .populate({
        path: "employeeId",
        select: "firstName lastName employeeId email positionId department employmentStatus status",
        populate: { path: "positionId", select: "name code" },
      })
      .sort({ dateStr: -1, createdAt: -1 })
      .skip(skip)
      .limit(take)
      .lean(),
    Attendance.countDocuments(query),
  ]);

  const meta = buildPaginationMeta(total, currPage, take);

  return {
    records,
    data: records,
    ...meta,
    pagination: meta,
  };
};

/**
 * Get attendance statistics
 */
const getAttendanceStats = async ({ hospitalId, employeeId, month, year }) => {
  if (!hospitalId) {
    const error = new Error("Hospital ID is required.");
    error.code = "VALIDATION_ERROR";
    throw error;
  }

  const query = { hospitalId };
  if (employeeId) {
    query.employeeId = employeeId;
  }

  applyDateStrFilter(query, { month, year });

  const records = await Attendance.find(query).lean();

  let present = 0;
  let halfDay = 0;
  let absent = 0;
  let onLeave = 0;
  let totalWorkingMinutes = 0;

  records.forEach((r) => {
    if (r.status === ATTENDANCE_STATUSES.PRESENT) present += 1;
    else if (r.status === ATTENDANCE_STATUSES.HALF_DAY) halfDay += 1;
    else if (r.status === ATTENDANCE_STATUSES.ABSENT) absent += 1;
    else if (r.status === ATTENDANCE_STATUSES.ON_LEAVE) onLeave += 1;

    if (r.workingMinutes) {
      totalWorkingMinutes += r.workingMinutes;
    }
  });

  const workingDays = present + halfDay;

  return {
    present,
    halfDay,
    absent,
    onLeave,
    workingDays,
    totalRecords: records.length,
    totalWorkingMinutes,
    averageWorkingHoursPerDay: workingDays > 0 ? (totalWorkingMinutes / workingDays / 60).toFixed(1) : "0.0",
  };
};

/**
 * Create a Regularization Request for authenticated employee
 */
const createRegularization = async ({
  hospitalId,
  employeeId,
  userId,
  date,
  dateStr,
  requestedStatus,
  requestedCheckIn,
  requestedCheckOut,
  isOvernightShift = false,
  reason,
}) => {
  if (!hospitalId || !employeeId) {
    const error = new Error("Hospital ID and Employee ID are required.");
    error.code = "VALIDATION_ERROR";
    throw error;
  }

  // 1. Verify employee exists and belongs to hospital
  const employee = await Employee.findOne({ _id: employeeId, hospitalId }).lean();
  if (!employee) {
    const error = new Error("Employee record not found in this hospital.");
    error.code = "NOT_FOUND";
    throw error;
  }

  if (employee.employmentStatus === "INACTIVE" || employee.status === "inactive" || employee.isDeleted) {
    const error = new Error("Inactive employee cannot submit regularization request.");
    error.code = "FORBIDDEN";
    throw error;
  }

  const tz = await getHospitalTimezone(hospitalId);

  // 2. Validate date
  const parsedDateObj = parseAttendanceDate(dateStr || date);
  if (!parsedDateObj) {
    const error = new Error("Invalid attendance date.");
    error.code = "VALIDATION_ERROR";
    throw error;
  }
  const effectiveDateStr = parsedDateObj.dateStr;
  const effectiveDate = parsedDateObj.date;

  // 3a. Reject future dates — cannot regularize attendance that hasn't happened yet
  const todayStr = getTodayDateStr(new Date(), tz);
  if (effectiveDateStr > todayStr) {
    const error = new Error("Regularization cannot be requested for a future date.");
    error.code = "VALIDATION_ERROR";
    throw error;
  }

  // 3b. Validate employment end boundary (last working day)
  if (employee.lastWorkingDay) {
    const lwdStr = getTodayDateStr(employee.lastWorkingDay, tz);
    if (lwdStr && effectiveDateStr > lwdStr) {
      const error = new Error("Employee is no longer employed on the selected date.");
      error.code = "FORBIDDEN";
      throw error;
    }
  }

  // 3. Validate requested status
  const normalizedStatus = normalizeRequestedStatus(requestedStatus);
  if (!normalizedStatus) {
    const error = new Error("Invalid requested attendance status. Allowed values: Present, Half Day.");
    error.code = "VALIDATION_ERROR";
    throw error;
  }

  // 4. Validate reason
  if (!reason || !String(reason).trim()) {
    const error = new Error("Reason is required.");
    error.code = "VALIDATION_ERROR";
    throw error;
  }

  // 5. Validate check-in / check-out times in hospital timezone
  let checkInTime = null;
  let checkOutTime = null;

  if (requestedCheckIn) {
    checkInTime = parseTimeToDate(requestedCheckIn, effectiveDateStr, tz);
  }

  if (requestedCheckOut) {
    checkOutTime = parseTimeToDate(requestedCheckOut, effectiveDateStr, tz);
    if (
      Boolean(isOvernightShift) &&
      checkInTime &&
      checkOutTime &&
      checkOutTime.getTime() <= checkInTime.getTime() &&
      !/T|Z/i.test(String(requestedCheckOut))
    ) {
      const nextDateStr = shiftDateStrByDays(effectiveDateStr, 1);
      checkOutTime = parseTimeToDate(requestedCheckOut, nextDateStr, tz);
    }
  }

  if (checkInTime && checkOutTime) {
    if (checkOutTime.getTime() <= checkInTime.getTime()) {
      const error = new Error("Check-out time cannot be before check-in time.");
      error.code = "VALIDATION_ERROR";
      throw error;
    }
  }

  // 6. Duplicate / Pending protection
  const existingPending = await AttendanceRegularization.findOne({
    hospitalId,
    employeeId,
    dateStr: effectiveDateStr,
    status: REGULARIZATION_STATUSES.PENDING,
  });

  if (existingPending) {
    const error = new Error("A pending regularization request already exists for this date.");
    error.code = "DUPLICATE_REGULARIZATION";
    throw error;
  }

  // 7. Check if Attendance record already exists for this date
  const existingAttendance = await Attendance.findOne({
    hospitalId,
    employeeId,
    dateStr: effectiveDateStr,
  }).lean();

  const attendanceId = existingAttendance ? existingAttendance._id : null;

  // 8. Create Regularization record
  try {
    const record = await AttendanceRegularization.create({
      hospitalId,
      employeeId,
      attendanceId,
      date: effectiveDate,
      dateStr: effectiveDateStr,
      requestedStatus: normalizedStatus,
      requestedCheckIn: checkInTime,
      requestedCheckOut: checkOutTime,
      reason: String(reason).trim(),
      status: REGULARIZATION_STATUSES.PENDING,
      submittedAt: new Date(),
    });

    return record;
  } catch (err) {
    if (err && err.code === 11000) {
      const dupErr = new Error("A pending regularization request already exists for this date.");
      dupErr.code = "DUPLICATE_REGULARIZATION";
      throw dupErr;
    }
    throw err;
  }
};

/**
 * Get My Regularization Requests
 */
const getMyRegularizationRequests = async ({
  hospitalId,
  employeeId,
  status,
  startDate,
  endDate,
  month,
  year,
}) => {
  if (!hospitalId || !employeeId) {
    const error = new Error("Hospital ID and Employee ID are required.");
    error.code = "VALIDATION_ERROR";
    throw error;
  }

  const query = { hospitalId, employeeId };

  if (status && VALID_REGULARIZATION_STATUSES.includes(String(status).toUpperCase())) {
    query.status = String(status).toUpperCase();
  }

  applyDateStrFilter(query, { startDate, endDate, month, year });

  let records = await AttendanceRegularization.find(query)
    .populate("attendanceId", "status checkIn checkOut workingMinutes")
    .sort({ dateStr: -1, createdAt: -1 })
    .lean();

  // Normalize status values to uppercase for legacy records
  records = records.map((r) => {
    if (r.status && typeof r.status === "string") {
      r.status = r.status.toUpperCase();
    }
    return r;
  });

  return records;
};

/**
 * Cancel Pending Regularization Request
 */
const cancelRegularizationRequest = async ({
  hospitalId,
  employeeId,
  regularizationId,
}) => {
  if (!hospitalId || !employeeId || !regularizationId) {
    const error = new Error("Hospital ID, Employee ID, and Regularization ID are required.");
    error.code = "VALIDATION_ERROR";
    throw error;
  }

  if (!mongoose.Types.ObjectId.isValid(regularizationId)) {
    const error = new Error("Invalid regularization ID.");
    error.code = "VALIDATION_ERROR";
    throw error;
  }

  const record = await AttendanceRegularization.findOne({
    _id: regularizationId,
    hospitalId,
  });

  if (!record) {
    const error = new Error("Regularization request not found.");
    error.code = "NOT_FOUND";
    throw error;
  }

  if (record.employeeId.toString() !== employeeId.toString()) {
    const error = new Error("You are not authorized to cancel this request.");
    error.code = "FORBIDDEN";
    throw error;
  }

  if (String(record.status).toUpperCase() !== REGULARIZATION_STATUSES.PENDING) {
    const error = new Error("Only pending regularization requests can be cancelled.");
    error.code = "VALIDATION_ERROR";
    throw error;
  }

  record.status = REGULARIZATION_STATUSES.CANCELLED;
  record.cancelledAt = new Date();
  await record.save();

  return record;
};

/**
 * Get Hospital Workforce Regularization Requests (for Management)
 */
const getHospitalRegularizations = async ({
  hospitalId,
  status,
  startDate,
  endDate,
  month,
  year,
  search,
  employeeId,
  page = 1,
  limit = 50,
}) => {
  if (!hospitalId) {
    const error = new Error("Hospital ID is required.");
    error.code = "VALIDATION_ERROR";
    throw error;
  }

  const query = { hospitalId };

  if (status && VALID_REGULARIZATION_STATUSES.includes(String(status).toUpperCase())) {
    query.status = String(status).toUpperCase();
  }

  if (employeeId && mongoose.Types.ObjectId.isValid(employeeId)) {
    query.employeeId = employeeId;
  } else if (search && String(search).trim()) {
    const matchedIds = await resolveMatchedEmployeeIds({ hospitalId, search });
    if (matchedIds.length === 0) {
      const { page: emptyPage, limit: emptyLimit } = parsePagination(
        { page, limit },
        { defaultLimit: 20, maxLimit: 500 },
      );
      const meta = buildPaginationMeta(0, emptyPage, emptyLimit);
      return {
        records: [],
        data: [],
        ...meta,
        pagination: meta,
      };
    }
    query.employeeId = { $in: matchedIds };
  }

  applyDateStrFilter(query, { startDate, endDate, month, year });

  const { page: currPage, limit: take, skip } = parsePagination(
    { page, limit },
    { defaultLimit: 20, maxLimit: 500 },
  );

  const [records, total] = await Promise.all([
    AttendanceRegularization.find(query)
      .populate({
        path: "employeeId",
        select: "firstName lastName employeeId positionId email status",
        populate: { path: "positionId", select: "name code" },
      })
      .populate("attendanceId", "status checkIn checkOut workingMinutes")
      .populate("reviewedBy", "name email role")
      .sort({ dateStr: -1, createdAt: -1 })
      .skip(skip)
      .limit(take)
      .lean(),
    AttendanceRegularization.countDocuments(query),
  ]);

  const meta = buildPaginationMeta(total, currPage, take);

  return {
    records,
    data: records,
    ...meta,
    pagination: meta,
  };
};

/**
 * Approve Regularization Request (Management)
 */
const approveRegularizationRequest = async ({
  hospitalId,
  regularizationId,
  reviewerId,
  _onBeforeCommit,
}) => {
  if (!hospitalId || !regularizationId) {
    const error = new Error("Hospital ID and Regularization ID are required.");
    error.code = "VALIDATION_ERROR";
    throw error;
  }

  if (!mongoose.Types.ObjectId.isValid(regularizationId)) {
    const error = new Error("Invalid regularization ID.");
    error.code = "VALIDATION_ERROR";
    throw error;
  }

  const session = await mongoose.startSession();

  try {
    let resultRecord = null;

    await session.withTransaction(async () => {
      const record = await AttendanceRegularization.findOne({
        _id: regularizationId,
        hospitalId,
      }).session(session);

      if (!record) {
        const error = new Error("Regularization request not found.");
        error.code = "NOT_FOUND";
        throw error;
      }

      const ownerEmp = await Employee.findOne({
        _id: record.employeeId,
        hospitalId,
      })
        .select("userId")
        .session(session)
        .lean();

      if (ownerEmp?.userId && reviewerId && String(ownerEmp.userId) === String(reviewerId)) {
        const error = new Error("You cannot approve your own regularization request.");
        error.code = "FORBIDDEN";
        throw error;
      }

      if (String(record.status).toUpperCase() !== REGULARIZATION_STATUSES.PENDING) {
        const error = new Error(`Only pending regularization requests can be approved. Current status: ${record.status}`);
        error.code = "VALIDATION_ERROR";
        throw error;
      }

      let attendanceRecord = null;

      if (record.attendanceId) {
        // Case A: Existing Attendance record -> verify ownership & date consistency before updating
        const candidateAtt = await Attendance.findOne({
          _id: record.attendanceId,
          hospitalId,
        }).session(session);

        if (
          candidateAtt &&
          candidateAtt.employeeId.toString() === record.employeeId.toString() &&
          candidateAtt.dateStr === record.dateStr
        ) {
          attendanceRecord = candidateAtt;
          attendanceRecord.status = record.requestedStatus;
          if (record.requestedCheckIn) attendanceRecord.checkIn = record.requestedCheckIn;
          if (record.requestedCheckOut) attendanceRecord.checkOut = record.requestedCheckOut;
          if (attendanceRecord.checkIn && attendanceRecord.checkOut) {
            const diffMs =
              new Date(attendanceRecord.checkOut).getTime() -
              new Date(attendanceRecord.checkIn).getTime();
            if (diffMs > 0) {
              attendanceRecord.workingMinutes = Math.round(diffMs / (1000 * 60));
            }
          }
          attendanceRecord.notes = attendanceRecord.notes
            ? `${attendanceRecord.notes} | Regularized`
            : "Regularized attendance";
          await attendanceRecord.save({ session });
        }
      }

      if (!attendanceRecord) {
        // Case B: Attendance record does not exist -> check by employee+date or create
        const existingDateAtt = await Attendance.findOne({
          hospitalId,
          employeeId: record.employeeId,
          dateStr: record.dateStr,
        }).session(session);

        if (existingDateAtt) {
          attendanceRecord = existingDateAtt;
          attendanceRecord.status = record.requestedStatus;
          if (record.requestedCheckIn) attendanceRecord.checkIn = record.requestedCheckIn;
          if (record.requestedCheckOut) attendanceRecord.checkOut = record.requestedCheckOut;
          if (attendanceRecord.checkIn && attendanceRecord.checkOut) {
            const diffMs =
              new Date(attendanceRecord.checkOut).getTime() -
              new Date(attendanceRecord.checkIn).getTime();
            if (diffMs > 0) {
              attendanceRecord.workingMinutes = Math.round(diffMs / (1000 * 60));
            }
          }
          attendanceRecord.notes = attendanceRecord.notes
            ? `${attendanceRecord.notes} | Regularized`
            : "Regularized attendance";
          await attendanceRecord.save({ session });
        } else {
          let initialMinutes = 0;
          if (record.requestedCheckIn && record.requestedCheckOut) {
            const diffMs =
              new Date(record.requestedCheckOut).getTime() -
              new Date(record.requestedCheckIn).getTime();
            if (diffMs > 0) {
              initialMinutes = Math.round(diffMs / (1000 * 60));
            }
          }
          const createdRecords = await Attendance.create(
            [
              {
                hospitalId,
                employeeId: record.employeeId,
                userId: ownerEmp?.userId || null,
                dateStr: record.dateStr,
                date: record.date,
                status: record.requestedStatus,
                checkIn: record.requestedCheckIn,
                checkOut: record.requestedCheckOut,
                workingMinutes: initialMinutes,
                notes: "Regularized attendance",
              },
            ],
            { session }
          );
          attendanceRecord = createdRecords[0];
        }

        record.attendanceId = attendanceRecord._id;
      }

      record.status = REGULARIZATION_STATUSES.APPROVED;
      record.reviewedBy = reviewerId || null;
      record.reviewedAt = new Date();

      if (typeof _onBeforeCommit === "function") {
        await _onBeforeCommit({ record, attendanceRecord });
      }

      await record.save({ session });

      resultRecord = record;
    });

    return resultRecord;
  } finally {
    await session.endSession();
  }
};

/**
 * Reject Regularization Request (Management)
 */
const rejectRegularizationRequest = async ({
  hospitalId,
  regularizationId,
  reviewerId,
  reviewReason,
}) => {
  if (!hospitalId || !regularizationId) {
    const error = new Error("Hospital ID and Regularization ID are required.");
    error.code = "VALIDATION_ERROR";
    throw error;
  }

  if (!mongoose.Types.ObjectId.isValid(regularizationId)) {
    const error = new Error("Invalid regularization ID.");
    error.code = "VALIDATION_ERROR";
    throw error;
  }

  const record = await AttendanceRegularization.findOne({
    _id: regularizationId,
    hospitalId,
  });

  if (!record) {
    const error = new Error("Regularization request not found.");
    error.code = "NOT_FOUND";
    throw error;
  }

  const ownerEmp = await Employee.findOne({
    _id: record.employeeId,
    hospitalId,
  })
    .select("userId")
    .lean();

  if (ownerEmp?.userId && reviewerId && String(ownerEmp.userId) === String(reviewerId)) {
    const error = new Error("You cannot reject your own regularization request.");
    error.code = "FORBIDDEN";
    throw error;
  }

  if (String(record.status).toUpperCase() !== REGULARIZATION_STATUSES.PENDING) {
    const error = new Error(`Only pending regularization requests can be rejected. Current status: ${record.status}`);
    error.code = "VALIDATION_ERROR";
    throw error;
  }

  record.status = REGULARIZATION_STATUSES.REJECTED;
  record.reviewedBy = reviewerId || null;
  record.reviewedAt = new Date();
  record.reviewReason = reviewReason ? String(reviewReason).trim() : null;
  await record.save();

  return record;
};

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

