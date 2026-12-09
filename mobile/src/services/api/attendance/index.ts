export {
  attendanceService,
  checkIn,
  checkOut,
  getAttendanceStats,
  getTodayAttendance,
} from './attendance.service';
export type {
  AttendanceRecord,
  AttendanceStatsData,
  AttendanceStatsParams,
  AttendanceStatsResponse,
  AttendanceStatus,
  CheckInOutRequest,
  CheckInOutResponse,
  TodayAttendanceResponse,
} from './attendance.types';
