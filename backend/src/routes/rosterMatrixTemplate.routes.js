const express = require("express");
const router = express.Router();
const controller = require("../controllers/rosterMatrixTemplate.controller");
const { authMiddleware } = require("../middleware/auth.middleware");
const { requireModule } = require("../middleware/module.middleware");
const { authorizePermission, authorizeAnyPermission } = require("../middleware/permission.middleware");
const { PERMISSIONS } = require("../config/permissions");

router.use(authMiddleware, requireModule("hrms"));
router.get("/", authorizeAnyPermission(PERMISSIONS.ROSTER_VIEW, PERMISSIONS.ROSTER_MANAGE), controller.list);
router.post("/", authorizePermission(PERMISSIONS.ROSTER_MANAGE), controller.create);
router.put("/:id", authorizePermission(PERMISSIONS.ROSTER_MANAGE), controller.update);
router.delete("/:id", authorizePermission(PERMISSIONS.ROSTER_MANAGE), controller.remove);

module.exports = router;
