const mongoose = require("mongoose");
const Attendance = require("../attendance.model");
const Employee = require("../../employee/employee.model");
const Hospital = require("../../hospital/hospital.model");
const Leave = require("../../leave/leave.model");
const { ATTENDANCE_STATUSES } = require("../attendance.constants");
const { isEmployeeEmployedOnDate } = require("../../../utils/employment.utils");
const { parsePagination, buildPaginationMeta } = require("../../../utils/pagination.util");
const {
  getHospitalTimezone,
  shiftDateStrByDays,
  getTodayDateStr,
  applyDateStrFilter,
  resolveMatchedEmployeeIds,
} = require("./attendanceShared.service");

const isTruthyFlag = (val) => val === true || val === "true" || val === "1";

const buildDateStrListDesc = (startStr, endStr, maxDays = 35) => {
  if (!startStr || !endStr || startStr > endStr) return [];
  const dates = [];
  let cursor = endStr;
  while (cursor >= startStr && dates.length < maxDays) {
    dates.push(cursor);
    cursor = shiftDateStrByDays(cursor, -1);
  }
  return dates;
};

/**
 * Resolves the descending list of YYYY-MM-DD dates (<= hospitalTodayStr) for unrecorded absent derivation.
 */
const resolveAttendanceDateRange = async ({
  hospitalId,
  tz,
  dateStr,
  startDate,
  endDate,
  month,
  year,
}) => {
  const hospitalTodayStr = getTodayDateStr(new Date(), tz);

  if (dateStr && /^\d{4}-\d{2}-\d{2}$/.test(String(dateStr).trim())) {
    const clean = String(dateStr).trim();
    return clean <= hospitalTodayStr ? [clean] : [];
  }

  if (
    startDate &&
    endDate &&
    /^\d{4}-\d{2}-\d{2}$/.test(String(startDate).trim()) &&
    /^\d{4}-\d{2}-\d{2}$/.test(String(endDate).trim())
  ) {
    const s = String(startDate).trim();
    const e = String(endDate).trim();
    const effectiveEnd = e < hospitalTodayStr ? e : hospitalTodayStr;
    return buildDateStrListDesc(s, effectiveEnd, 62);
  }

  const [hospitalDoc, earliestAttendance] = await Promise.all([
    Hospital.findById(hospitalId).select("createdAt").lean(),
    Attendance.findOne({ hospitalId, dateStr: { $regex: /^\d{4}-\d{2}-\d{2}$/ } })
      .sort({ dateStr: 1 })
      .select("dateStr")
      .lean(),
  ]);

  const createdStr = hospitalDoc?.createdAt
    ? getTodayDateStr(hospitalDoc.createdAt, tz)
    : hospitalTodayStr;
  const earliestStoredStr = earliestAttendance?.dateStr || null;
  const hospitalLowerBound =
    earliestStoredStr && earliestStoredStr < createdStr
      ? earliestStoredStr
      : createdStr;

  if (month && year) {
    const y = Number(year);
    const m = Number(month);
    const mm = String(m).padStart(2, "0");
    const lastDay = String(new Date(Date.UTC(y, m, 0)).getUTCDate()).padStart(2, "0");
    const monthStart = `${y}-${mm}-01`;
    const monthEnd = `${y}-${mm}-${lastDay}`;
    if (monthStart > hospitalTodayStr) return [];
    const effectiveEnd = monthEnd < hospitalTodayStr ? monthEnd : hospitalTodayStr;
    const effectiveStart =
      hospitalLowerBound > monthStart ? hospitalLowerBound : monthStart;
    return buildDateStrListDesc(effectiveStart, effectiveEnd, 31);
  }

  let rangeEnd = hospitalTodayStr;
  let rangeFloor = hospitalLowerBound;

  if (year) {
    const y = Number(year);
    const yearStart = `${y}-01-01`;
    const yearEnd = `${y}-12-31`;
    if (yearStart > hospitalTodayStr) return [];
    rangeEnd = yearEnd < hospitalTodayStr ? yearEnd : hospitalTodayStr;
    if (yearStart > rangeFloor) rangeFloor = yearStart;
  }

  // Cap un-scoped multi-day lookback at 31 days ending at rangeEnd so pagination stays fast.
  const rollingFloor = shiftDateStrByDays(rangeEnd, -30);
  const effectiveStart = rollingFloor > rangeFloor ? rollingFloor : rangeFloor;
  return buildDateStrListDesc(effectiveStart, rangeEnd, 31);
};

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
 * Computes read-only ABSENT / ON_LEAVE entries for active employed staff who have no stored Attendance row across targetDates.
 * Never writes documents to the Attendance collection.
 */
const computeUnrecordedRangeAttendance = async ({
  hospitalId,
  targetDates,
  tz,
  employeeId,
  matchedIds,
}) => {
  const hospitalTodayStr = getTodayDateStr(new Date(), tz);
  const validDates = (Array.isArray(targetDates) ? targetDates : []).filter(
    (d) => Boolean(d) && d <= hospitalTodayStr,
  );
  if (!hospitalId || validDates.length === 0) return [];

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

  const minDateStr = validDates[validDates.length - 1];
  const maxDateStr = validDates[0];
  const rangeStartUtc = new Date(`${minDateStr}T00:00:00.000Z`);
  const rangeEndUtc = new Date(`${maxDateStr}T23:59:59.999Z`);

  const [candidates, recordedRows] = await Promise.all([
    Employee.find(empQuery)
      .select("firstName lastName employeeId email positionId department employmentStatus status dateOfJoining lastWorkingDay")
      .populate({ path: "positionId", select: "name code" })
      .sort({ firstName: 1, lastName: 1 })
      .lean(),
    Attendance.find({
      hospitalId,
      dateStr: { $in: validDates },
      ...(empQuery._id ? { employeeId: empQuery._id } : {}),
    })
      .select("employeeId dateStr")
      .lean(),
  ]);

  if (candidates.length === 0) {
    return [];
  }

  const recordedByDate = new Map();
  recordedRows.forEach((row) => {
    const key = row.dateStr;
    if (!recordedByDate.has(key)) recordedByDate.set(key, new Set());
    recordedByDate.get(key).add(String(row.employeeId));
  });

  const candidateIds = candidates.map((emp) => emp._id);
  const approvedLeaves = await Leave.find({
    hospitalId,
    employeeId: { $in: candidateIds },
    status: { $in: ["approved", "APPROVED"] },
    startDate: { $lte: rangeEndUtc },
    endDate: { $gte: rangeStartUtc },
  })
    .select("employeeId startDate endDate")
    .lean();

  const leaveRangesByEmp = new Map();
  approvedLeaves.forEach((lv) => {
    const empKey = String(lv.employeeId);
    if (!leaveRangesByEmp.has(empKey)) leaveRangesByEmp.set(empKey, []);
    leaveRangesByEmp.get(empKey).push({
      startMs: new Date(lv.startDate).getTime(),
      endMs: new Date(lv.endDate).getTime(),
    });
  });

  const computedEntries = [];

  for (const d of validDates) {
    const dayStartUtc = new Date(`${d}T00:00:00.000Z`);
    const dayEndUtc = new Date(`${d}T23:59:59.999Z`);
    const dayStartMs = dayStartUtc.getTime();
    const dayEndMs = dayEndUtc.getTime();
    const recordedSet = recordedByDate.get(d);

    for (const emp of candidates) {
      const empIdStr = String(emp._id);
      if (recordedSet && recordedSet.has(empIdStr)) continue;
      if (!isEmployeeEmployedOnDate(emp, d, tz)) continue;

      const empLeaves = leaveRangesByEmp.get(empIdStr);
      const isOnLeave = Boolean(
        empLeaves &&
          empLeaves.some((r) => r.startMs <= dayEndMs && r.endMs >= dayStartMs),
      );

      computedEntries.push({
        _id: `computed-${emp._id}-${d}`,
        hospitalId,
        employeeId: emp,
        dateStr: d,
        date: dayStartUtc,
        status: isOnLeave ? ATTENDANCE_STATUSES.ON_LEAVE : ATTENDANCE_STATUSES.ABSENT,
        checkIn: null,
        checkOut: null,
        workingMinutes: 0,
        notes: isOnLeave ? "On approved leave" : "Not checked in",
        isComputed: true,
      });
    }
  }

  return computedEntries;
};

const computeUnrecordedDateAttendance = async ({
  hospitalId,
  targetDateStr,
  tz,
  employeeId,
  matchedIds,
}) => {
  if (!hospitalId || !targetDateStr) return [];
  return computeUnrecordedRangeAttendance({
    hospitalId,
    targetDates: [targetDateStr],
    tz,
    employeeId,
    matchedIds,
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
  includeAbsent,
  page = 1,
  limit = 100,
}) => {
  if (!hospitalId) {
    const error = new Error("Hospital ID is required.");
    error.code = "VALIDATION_ERROR";
    throw error;
  }

  const query = { hospitalId };
  let matchedIds = null;

  if (employeeId && mongoose.Types.ObjectId.isValid(employeeId)) {
    query.employeeId = employeeId;
  } else if (search && String(search).trim()) {
    matchedIds = await resolveMatchedEmployeeIds({ hospitalId, search });
    if (matchedIds.length === 0) {
      const { page: emptyPage, limit: emptyLimit } = parsePagination(
        { page, limit },
        { defaultLimit: 100, maxLimit: 500 },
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
  const deriveAllDates = isTruthyFlag(includeAbsent);
  const shouldDeriveTodayForStatus =
    !normalizedDateStr &&
    !deriveAllDates &&
    (normalizedStatus === ATTENDANCE_STATUSES.ABSENT ||
      normalizedStatus === ATTENDANCE_STATUSES.ON_LEAVE);

  if (deriveAllDates || normalizedDateStr || shouldDeriveTodayForStatus) {
    const tz = await getHospitalTimezone(hospitalId);
    const hospitalTodayStr = getTodayDateStr(new Date(), tz);

    const targetDates = shouldDeriveTodayForStatus
      ? dateMatchesQueryFilters(hospitalTodayStr, {
          dateStr: normalizedDateStr,
          startDate,
          endDate,
          month,
          year,
        })
        ? [hospitalTodayStr]
        : []
      : await resolveAttendanceDateRange({
          hospitalId,
          tz,
          dateStr: normalizedDateStr,
          startDate,
          endDate,
          month,
          year,
        });

    const [storedRecords, unrecordedRecords] = await Promise.all([
      Attendance.find(query)
        .populate({
          path: "employeeId",
          select: "firstName lastName employeeId email positionId department employmentStatus status",
          populate: { path: "positionId", select: "name code" },
        })
        .sort({ dateStr: -1, createdAt: -1 })
        .lean(),
      computeUnrecordedRangeAttendance({
        hospitalId,
        targetDates,
        tz,
        employeeId,
        matchedIds,
      }),
    ]);

    const filteredComputed = normalizedStatus
      ? unrecordedRecords.filter((rec) => rec.status === normalizedStatus)
      : unrecordedRecords;

    const merged = [...storedRecords, ...filteredComputed].sort((a, b) => {
      const dateCmp = String(b.dateStr || "").localeCompare(String(a.dateStr || ""));
      if (dateCmp !== 0) return dateCmp;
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

const getAttendanceStats = async ({ hospitalId, employeeId, month, year, dateStr, search, includeAbsent }) => {
  if (!hospitalId) {
    const error = new Error("Hospital ID is required.");
    error.code = "VALIDATION_ERROR";
    throw error;
  }

  const normalizedDateStr =
    dateStr && /^\d{4}-\d{2}-\d{2}$/.test(String(dateStr).trim())
      ? String(dateStr).trim()
      : null;

  const query = { hospitalId };
  let matchedIds = null;

  if (employeeId) {
    query.employeeId = employeeId;
  } else if (search && String(search).trim()) {
    matchedIds = await resolveMatchedEmployeeIds({ hospitalId, search });
    if (matchedIds.length === 0) {
      return {
        present: 0,
        halfDay: 0,
        absent: 0,
        onLeave: 0,
        workingDays: 0,
        activeStaff: 0,
        attendanceRate: 0,
        totalRecords: 0,
        totalWorkingMinutes: 0,
        averageWorkingHoursPerDay: "0.0",
      };
    }
    query.employeeId = { $in: matchedIds };
  }

  applyDateStrFilter(query, {
    dateStr: normalizedDateStr,
    ...(normalizedDateStr ? {} : { month, year }),
  });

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
  let activeStaff = 0;

  if (!employeeId) {
    const tz = await getHospitalTimezone(hospitalId);
    const hospitalTodayStr = getTodayDateStr(new Date(), tz);
    const targetDates =
      normalizedDateStr || isTruthyFlag(includeAbsent)
        ? await resolveAttendanceDateRange({
            hospitalId,
            tz,
            dateStr: normalizedDateStr,
            month,
            year,
          })
        : dateMatchesQueryFilters(hospitalTodayStr, { month, year })
          ? [hospitalTodayStr]
          : [];

    const activeEmpQuery = {
      hospitalId,
      isDeleted: { $ne: true },
      employmentStatus: "ACTIVE",
      status: { $ne: "inactive" },
      ...(Array.isArray(matchedIds) ? { _id: { $in: matchedIds } } : {}),
    };

    const [unrecordedEntries, activeEmployeesCount] = await Promise.all([
      targetDates.length > 0
        ? computeUnrecordedRangeAttendance({
            hospitalId,
            targetDates,
            tz,
            matchedIds,
          })
        : Promise.resolve([]),
      Employee.countDocuments(activeEmpQuery),
    ]);

    activeStaff = activeEmployeesCount;

    unrecordedEntries.forEach((rec) => {
      if (rec.status === ATTENDANCE_STATUSES.ABSENT) absent += 1;
      else if (rec.status === ATTENDANCE_STATUSES.ON_LEAVE) onLeave += 1;
    });
  }

  const totalAccounted = present + halfDay + absent + onLeave;
  const attendanceRate =
    totalAccounted > 0
      ? Math.round(((present + halfDay) / totalAccounted) * 100)
      : 0;

  return {
    present,
    halfDay,
    absent,
    onLeave,
    workingDays,
    activeStaff,
    attendanceRate,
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
