const express = require("express");

const { createLeadController } = require("../controllers/leadController");

const router = express.Router();

router.post("/", createLeadController);

module.exports = router;