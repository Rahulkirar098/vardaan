const express = require("express");

const { authUserRoute } = require("../modules/auth/auth.route");
const { hospitalRoute } = require("../modules/hospital/hospital.route");
const { superAdminRoute } = require("../modules/superAdmin/superAdmin.route");
const { structureRoute } = require("../modules/structure/structure.route");
const { moduleRoute } = require("../modules/module/module.route");
const { employeeRoute } = require("../modules/employee/employee.route");
const positionRoute = require("../modules/position/position.route");
const { accessManagementRoute } = require("../modules/accessManagement/accessManagement.route");
const { leaveRoute } = require("../modules/leave/leave.route");
const { attendanceRoute } = require("../modules/attendance/attendance.route");
const rosterRoute = require("../modules/roster/roster.route");
const rosterTemplateRoute = require("../modules/roster/rosterTemplate.route");
const rosterMatrixTemplateRoute = require("../modules/roster/rosterMatrixTemplate.route");

const apiRouter = express.Router();

apiRouter.use("/auth", authUserRoute);
apiRouter.use("/hospitals", hospitalRoute);
apiRouter.use("/hospitals/:hospitalId", structureRoute);
apiRouter.use("/super-admin", superAdminRoute);
apiRouter.use("/modules", moduleRoute);
apiRouter.use("/hrms/leaves", leaveRoute);
apiRouter.use("/hrms/attendance", attendanceRoute);
apiRouter.use("/hrms/rosters", rosterRoute);
apiRouter.use("/hrms/roster-templates", rosterTemplateRoute);
apiRouter.use("/hrms/roster-matrix-templates", rosterMatrixTemplateRoute);
apiRouter.use("/hrms", employeeRoute);
apiRouter.use("/positions", positionRoute);
apiRouter.use("/access-management", accessManagementRoute);

module.exports = apiRouter;
