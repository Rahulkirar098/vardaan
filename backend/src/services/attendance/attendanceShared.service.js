const mongoose = require("mongoose");
const Employee = require("../../models/employee.model");
const Hospital = require("../../models/hospital.model");
const Position = require("../../models/position.model");
const { VALID_REQUESTED_ATTENDANCE_STATUSES } = require("../../constants/attendance.constants");
const {
  getHospitalTodayDateStr,
  parseHospitalTimeToDate,
} = require("../../utils/timezone.utils");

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

const getTodayDateStr = (dateObj, timezone = "Asia/Kolkata") =>
  getHospitalTodayDateStr(dateObj || new Date(), timezone);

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

const parseTimeToDate = (timeInput, baseDateStr, timezone = "Asia/Kolkata") =>
  parseHospitalTimeToDate(timeInput, baseDateStr, timezone);

const normalizeRequestedStatus = (status) => {
  if (!status || typeof status !== "string") return null;
  const upper = status.trim().toUpperCase().replace(/\s+/g, "_");
  if (VALID_REQUESTED_ATTENDANCE_STATUSES.includes(upper)) {
    return upper;
  }
  return null;
};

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

module.exports = {
  getHospitalTimezone,
  shiftDateStrByDays,
  getTodayDateStr,
  parseAttendanceDate,
  parseTimeToDate,
  normalizeRequestedStatus,
  applyDateStrFilter,
  resolveMatchedEmployeeIds,
};
