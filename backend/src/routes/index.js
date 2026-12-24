const express = require("express");

const { authUserRoute } = require("./auth.route");
const { hospitalRoute } = require("./hospital.route");
const { superAdminRoute } = require("./superAdmin.route");
const { structureRoute } = require("./structure.route");
const { moduleRoute } = require("./module.route");
const { employeeRoute } = require("./employee.route");
const positionRoute = require("./position.route");
const { accessManagementRoute } = require("./accessManagement.route");
const { leaveRoute } = require("./leave.route");
const { attendanceRoute } = require("./attendance.route");
const rosterRoute = require("./roster.route");
const rosterTemplateRoute = require("./rosterTemplate.route");
const rosterMatrixTemplateRoute = require("./rosterMatrixTemplate.route");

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
