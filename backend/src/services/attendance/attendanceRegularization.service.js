const mongoose = require("mongoose");
const Attendance = require("../../models/attendance.model");
const AttendanceRegularization = require("../../models/attendanceRegularization.model");
const Employee = require("../../models/employee.model");
const {
  REGULARIZATION_STATUSES,
  VALID_REGULARIZATION_STATUSES,
} = require("../../constants/attendance.constants");
const { parsePagination, buildPaginationMeta } = require("../../utils/pagination.util");
const {
  getHospitalTimezone,
  shiftDateStrByDays,
  getTodayDateStr,
  parseAttendanceDate,
  parseTimeToDate,
  normalizeRequestedStatus,
  applyDateStrFilter,
  resolveMatchedEmployeeIds,
} = require("./attendanceShared.service");

const updateAttendanceFromRegularization = async (attendanceRecord, regRecord, session) => {
  attendanceRecord.status = regRecord.requestedStatus;
  if (regRecord.requestedCheckIn) attendanceRecord.checkIn = regRecord.requestedCheckIn;
  if (regRecord.requestedCheckOut) attendanceRecord.checkOut = regRecord.requestedCheckOut;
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
  return attendanceRecord;
};

const createRegularization = async ({
  hospitalId,
  employeeId,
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

  const parsedDateObj = parseAttendanceDate(dateStr || date);
  if (!parsedDateObj) {
    const error = new Error("Invalid attendance date.");
    error.code = "VALIDATION_ERROR";
    throw error;
  }
  const effectiveDateStr = parsedDateObj.dateStr;
  const effectiveDate = parsedDateObj.date;

  const todayStr = getTodayDateStr(new Date(), tz);
  if (effectiveDateStr > todayStr) {
    const error = new Error("Regularization cannot be requested for a future date.");
    error.code = "VALIDATION_ERROR";
    throw error;
  }

  if (employee.lastWorkingDay) {
    const lwdStr = getTodayDateStr(employee.lastWorkingDay, tz);
    if (lwdStr && effectiveDateStr > lwdStr) {
      const error = new Error("Employee is no longer employed on the selected date.");
      error.code = "FORBIDDEN";
      throw error;
    }
  }

  const normalizedStatus = normalizeRequestedStatus(requestedStatus);
  if (!normalizedStatus) {
    const error = new Error("Invalid requested attendance status. Allowed values: Present, Half Day.");
    error.code = "VALIDATION_ERROR";
    throw error;
  }

  if (!reason || !String(reason).trim()) {
    const error = new Error("Reason is required.");
    error.code = "VALIDATION_ERROR";
    throw error;
  }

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

  const existingAttendance = await Attendance.findOne({
    hospitalId,
    employeeId,
    dateStr: effectiveDateStr,
  }).lean();

  const attendanceId = existingAttendance ? existingAttendance._id : null;

  try {
    return await AttendanceRegularization.create({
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
  } catch (err) {
    if (err && err.code === 11000) {
      const dupErr = new Error("A pending regularization request already exists for this date.");
      dupErr.code = "DUPLICATE_REGULARIZATION";
      throw dupErr;
    }
    throw err;
  }
};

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

  const records = await AttendanceRegularization.find(query)
    .populate("attendanceId", "status checkIn checkOut workingMinutes")
    .sort({ dateStr: -1, createdAt: -1 })
    .lean();

  return records.map((r) => {
    if (r.status && typeof r.status === "string") {
      r.status = r.status.toUpperCase();
    }
    return r;
  });
};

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
        const candidateAtt = await Attendance.findOne({
          _id: record.attendanceId,
          hospitalId,
        }).session(session);

        if (
          candidateAtt &&
          candidateAtt.employeeId.toString() === record.employeeId.toString() &&
          candidateAtt.dateStr === record.dateStr
        ) {
          attendanceRecord = await updateAttendanceFromRegularization(candidateAtt, record, session);
        }
      }

      if (!attendanceRecord) {
        const existingDateAtt = await Attendance.findOne({
          hospitalId,
          employeeId: record.employeeId,
          dateStr: record.dateStr,
        }).session(session);

        if (existingDateAtt) {
          attendanceRecord = await updateAttendanceFromRegularization(existingDateAtt, record, session);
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
  createRegularization,
  getMyRegularizationRequests,
  cancelRegularizationRequest,
  getHospitalRegularizations,
  approveRegularizationRequest,
  rejectRegularizationRequest,
};
