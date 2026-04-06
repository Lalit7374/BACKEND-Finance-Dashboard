const router = require("express").Router();
const path   = require("path");

// serves the static API docs page
router.get("/", (_req, res) => {
  res.sendFile(path.join(__dirname, "../../public/api-docs.html"));
});

module.exports = router;
