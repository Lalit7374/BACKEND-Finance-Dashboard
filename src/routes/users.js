const router = require("express").Router();
const { authenticate, adminOnly } = require("../middleware/auth");
const { validate } = require("../middleware/validate");
const ctrl = require("../controllers/userController");

// all user management is admin only
router.use(authenticate, adminOnly);

router.get("/", ctrl.listUsers);
router.get("/:id", ctrl.getUser);
router.post("/", validate("user"), ctrl.createUser);
router.patch("/:id", ctrl.updateUser);
router.delete("/:id", ctrl.deleteUser);

module.exports = router;
