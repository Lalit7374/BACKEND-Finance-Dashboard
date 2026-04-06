const router = require("express").Router();
const { authenticate, anyRole, analystOrAbove, adminOnly } = require("../middleware/auth");
const { validate } = require("../middleware/validate");
const ctrl = require("../controllers/recordController");

// all record routes need a valid token
router.use(authenticate);

// viewers and above can read
router.get("/", anyRole, ctrl.listRecords);
router.get("/:id", anyRole, ctrl.getRecord);

// analysts and admins can create/edit
router.post("/", analystOrAbove, validate("record"), ctrl.createRecord);
router.patch("/:id", analystOrAbove, validate("record", false), ctrl.updateRecord);

// only admins can delete
router.delete("/:id", adminOnly, ctrl.deleteRecord);

module.exports = router;
