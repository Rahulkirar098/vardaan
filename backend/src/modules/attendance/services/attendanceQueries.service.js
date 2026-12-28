const mongoose = require("mongoose");
const Attendance = require("../attendance.model");
const Employee = require("../../employee/employee.model");
const Leave = require("../../leave/leave.model");
const { ATTENDANCE_STATUSES } = require("../attendance.constants");
const { isEmployeeEmployedOnDate } = require("../../../utils/employment.utils");
const { parsePagination, buildPaginationMeta } = require("../../../utils/pagination.util");
const {
  getHospitalTimezone,
  getTodayDateStr,
  applyDateStrFilter,
  resolveMatchedEmployeeIds,
} = require("./attendanceShared.service");

const dateMatchesQueryFilters = (targetDateStr, { dateStr, startDate, endDate, month, year } = {}) => {
  if (!targetDateStr) return false;
  if (dateStr && String(dateStr).trim()) {
    return targetDateStr === String(dateStr).trim();
  }
  if (startDate && endDate) {
    return targetDateStr >= String(startDate).trim() && targetDateStr <= String(endDate).trim();
  }
  if (month && year) {
    const mm = String(Number(month)).padStart(2, "0");
    return targetDateStr.startsWith(`${Number(year)}-${mm}`);
  }
  if (year) {
    return targetDateStr.startsWith(`${Number(year)}-`);
  }
  return true;
};

/**
 * Computes read-only ABSENT / ON_LEAVE entries for active employed staff who have no stored Attendance row on targetDateStr.
 * Never writes documents to the Attendance collection.
 */
const computeUnrecordedDateAttendance = async ({
  hospitalId,
  targetDateStr,
  tz,
  employeeId,
  matchedIds,
}) => {
  if (!hospitalId || !targetDateStr) return [];
  const hospitalTodayStr = getTodayDateStr(new Date(), tz);
  if (targetDateStr > hospitalTodayStr) {
    return [];
  }

  const empQuery = {
    hospitalId,
    isDeleted: { $ne: true },
    employmentStatus: "ACTIVE",
    status: { $ne: "inactive" },
  };
  if (employeeId && mongoose.Types.ObjectId.isValid(employeeId)) {
    empQuery._id = employeeId;
  } else if (Array.isArray(matchedIds)) {
    if (matchedIds.length === 0) return [];
    empQuery._id = { $in: matchedIds };
  }

  const dayStartUtc = new Date(`${targetDateStr}T00:00:00.000Z`);
  const dayEndUtc = new Date(`${targetDateStr}T23:59:59.999Z`);

  const [candidates, recordedForDate] = await Promise.all([
    Employee.find(empQuery)
      .select("firstName lastName employeeId email positionId department employmentStatus status dateOfJoining lastWorkingDay")
      .populate({ path: "positionId", select: "name code" })
      .sort({ firstName: 1, lastName: 1 })
      .lean(),
    Attendance.find({ hospitalId, dateStr: targetDateStr })
      .select("employeeId")
      .lean(),
  ]);

  const recordedEmpSet = new Set(recordedForDate.map((r) => String(r.employeeId)));
  const missingEmployees = candidates.filter(
    (emp) => !recordedEmpSet.has(String(emp._id)) && isEmployeeEmployedOnDate(emp, targetDateStr, tz),
  );

  if (missingEmployees.length === 0) {
    return [];
  }

  const missingIds = missingEmployees.map((emp) => emp._id);
  const approvedLeaves = await Leave.find({
    hospitalId,
    employeeId: { $in: missingIds },
    status: { $in: ["approved", "APPROVED"] },
    startDate: { $lte: dayEndUtc },
    endDate: { $gte: dayStartUtc },
  })
    .select("employeeId")
    .lean();

  const onLeaveEmpSet = new Set(approvedLeaves.map((l) => String(l.employeeId)));

  return missingEmployees.map((emp) => {
    const isOnLeave = onLeaveEmpSet.has(String(emp._id));
    return {
      _id: `computed-${emp._id}-${targetDateStr}`,
      hospitalId,
      employeeId: emp,
      dateStr: targetDateStr,
      date: dayStartUtc,
      status: isOnLeave ? ATTENDANCE_STATUSES.ON_LEAVE : ATTENDANCE_STATUSES.ABSENT,
      checkIn: null,
      checkOut: null,
      workingMinutes: 0,
      notes: isOnLeave ? "On approved leave" : "Not checked in",
      isComputed: true,
    };
  });
};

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

  return record || null;
};

const getMyAttendance = async ({ hospitalId, employeeId, dateStr, startDate, endDate, month, year, status }) => {
  if (!hospitalId || !employeeId) {
    return [];
  }
  const query = { hospitalId, employeeId };

  applyDateStrFilter(query, { dateStr, startDate, endDate, month, year });

  if (status && Object.values(ATTENDANCE_STATUSES).includes(String(status).toUpperCase())) {
    query.status = String(status).toUpperCase();
  }

  return Attendance.find(query)
    .sort({ dateStr: -1, createdAt: -1 })
    .lean();
};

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

  const normalizedStatus =
    status && Object.values(ATTENDANCE_STATUSES).includes(String(status).toUpperCase())
      ? String(status).toUpperCase()
      : null;

  if (normalizedStatus) {
    query.status = normalizedStatus;
  }

  const { page: currPage, limit: take, skip } = parsePagination(
    { page, limit },
    { defaultLimit: 20, maxLimit: 500 },
  );

  const normalizedDateStr =
    dateStr && /^\d{4}-\d{2}-\d{2}$/.test(String(dateStr).trim())
      ? String(dateStr).trim()
      : null;
  const shouldDeriveTodayForStatus =
    !normalizedDateStr &&
    (normalizedStatus === ATTENDANCE_STATUSES.ABSENT ||
      normalizedStatus === ATTENDANCE_STATUSES.ON_LEAVE);

  if (normalizedDateStr || shouldDeriveTodayForStatus) {
    const tz = await getHospitalTimezone(hospitalId);
    const hospitalTodayStr = getTodayDateStr(new Date(), tz);
    const targetDateStr = normalizedDateStr || hospitalTodayStr;

    const matchedIds =
      !employeeId && search && String(search).trim()
        ? await resolveMatchedEmployeeIds({ hospitalId, search })
        : null;

    const [storedRecords, unrecordedRecords] = await Promise.all([
      Attendance.find(query)
        .populate({
          path: "employeeId",
          select: "firstName lastName employeeId email positionId department employmentStatus status",
          populate: { path: "positionId", select: "name code" },
        })
        .sort({ dateStr: -1, createdAt: -1 })
        .lean(),
      dateMatchesQueryFilters(targetDateStr, { dateStr: normalizedDateStr, startDate, endDate, month, year })
        ? computeUnrecordedDateAttendance({
            hospitalId,
            targetDateStr,
            tz,
            employeeId,
            matchedIds,
          })
        : Promise.resolve([]),
    ]);

    const filteredComputed = normalizedStatus
      ? unrecordedRecords.filter((rec) => rec.status === normalizedStatus)
      : unrecordedRecords;

    const merged = [...storedRecords, ...filteredComputed].sort((a, b) => {
      const dateCmp = String(b.dateStr || "").localeCompare(String(a.dateStr || ""));
      if (dateCmp !== 0) return dateCmp;
      if (Boolean(a.isComputed) !== Boolean(b.isComputed)) {
        return a.isComputed ? 1 : -1;
      }
      const nameA = `${a.employeeId?.firstName || ""} ${a.employeeId?.lastName || ""}`.trim();
      const nameB = `${b.employeeId?.firstName || ""} ${b.employeeId?.lastName || ""}`.trim();
      return nameA.localeCompare(nameB);
    });

    const total = merged.length;
    const paged = merged.slice(skip, skip + take);
    const meta = buildPaginationMeta(total, currPage, take);

    return {
      records: paged,
      data: paged,
      ...meta,
      pagination: meta,
    };
  }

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

  if (!employeeId) {
    const tz = await getHospitalTimezone(hospitalId);
    const hospitalTodayStr = getTodayDateStr(new Date(), tz);
    if (dateMatchesQueryFilters(hospitalTodayStr, { month, year })) {
      const todayUnrecorded = await computeUnrecordedDateAttendance({
        hospitalId,
        targetDateStr: hospitalTodayStr,
        tz,
      });
      todayUnrecorded.forEach((rec) => {
        if (rec.status === ATTENDANCE_STATUSES.ABSENT) absent += 1;
        else if (rec.status === ATTENDANCE_STATUSES.ON_LEAVE) onLeave += 1;
      });
    }
  }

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

module.exports = {
  getTodayAttendance,
  getMyAttendance,
  getHospitalAttendance,
  getAttendanceStats,
};
