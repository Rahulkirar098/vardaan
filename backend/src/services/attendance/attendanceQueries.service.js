const mongoose = require("mongoose");
const Attendance = require("../../models/attendance.model");
const { ATTENDANCE_STATUSES } = require("../../constants/attendance.constants");
const { parsePagination, buildPaginationMeta } = require("../../utils/pagination.util");
const {
  getHospitalTimezone,
  getTodayDateStr,
  applyDateStrFilter,
  resolveMatchedEmployeeIds,
} = require("./attendanceShared.service");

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

module.exports = {
  getTodayAttendance,
  getMyAttendance,
  getHospitalAttendance,
  getAttendanceStats,
};
