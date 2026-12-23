const { getHospitalTodayDateStr } = require('./timezone.utils');

/**
 * Resolves a stored employment boundary (dateOfJoining / lastWorkingDay) or target date into YYYY-MM-DD.
 * Date-only values stored at exact UTC midnight preserve their calendar date across negative UTC offsets.
 */
const resolveEmploymentBoundaryDateStr = (dateInput, timezone = 'Asia/Kolkata') => {
  if (!dateInput) return null;
  if (typeof dateInput === 'string') {
    const trimmed = dateInput.trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
      return trimmed;
    }
  }
  const dateObj = dateInput instanceof Date ? dateInput : new Date(dateInput);
  if (isNaN(dateObj.getTime())) return null;
  if (
    dateObj.getUTCHours() === 0 &&
    dateObj.getUTCMinutes() === 0 &&
    dateObj.getUTCSeconds() === 0 &&
    dateObj.getUTCMilliseconds() === 0
  ) {
    return dateObj.toISOString().slice(0, 10);
  }
  return getHospitalTodayDateStr(dateObj, timezone);
};

/**
 * Authoritative system rule for checking if an employee is employed on a given date in hospital timezone.
 *
 * @param {Object} employee - Employee object or document (containing dateOfJoining, lastWorkingDay, employmentStatus)
 * @param {Date|string|number} dateInput - Target date (Date, YYYY-MM-DD string, or timestamp)
 * @param {string} [timezone="Asia/Kolkata"] - IANA hospital timezone
 * @returns {boolean}
 */
const isEmployeeEmployedOnDate = (employee, dateInput, timezone = 'Asia/Kolkata') => {
  if (!employee) return false;

  if (employee.employmentStatus && String(employee.employmentStatus).toUpperCase() === 'INACTIVE') {
    return false;
  }

  const targetDateStr =
    typeof dateInput === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(dateInput.trim())
      ? dateInput.trim()
      : getHospitalTodayDateStr(dateInput, timezone);

  if (!targetDateStr) return false;

  // Check Date of Joining
  if (employee.dateOfJoining) {
    const dojStr = resolveEmploymentBoundaryDateStr(employee.dateOfJoining, timezone);
    if (dojStr && targetDateStr < dojStr) {
      return false;
    }
  }

  // Check Last Working Day (inclusive)
  if (employee.lastWorkingDay) {
    const lwdStr = resolveEmploymentBoundaryDateStr(employee.lastWorkingDay, timezone);
    if (lwdStr && targetDateStr > lwdStr) {
      return false;
    }
  }

  return true;
};

module.exports = {
  isEmployeeEmployedOnDate,
  resolveEmploymentBoundaryDateStr,
};
