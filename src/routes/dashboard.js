const router = require("express").Router();
const { authenticate, anyRole, analystOrAbove } = require("../middleware/auth");
const ctrl = require("../controllers/dashboardController");

router.use(authenticate);

// all roles can see summary and recent activity
router.get("/summary",       anyRole,        ctrl.summary);
router.get("/recent",        anyRole,        ctrl.recent);

// analyst and admin only for deeper breakdowns
router.get("/by-category",   analystOrAbove, ctrl.byCategory);
router.get("/monthly-trend", analystOrAbove, ctrl.monthlyTrend);

module.exports = router;
