const express = require("express");

const { createLeadController, getLeadsController, getLeadByIdController, updateLeadController } = require("../controllers/leadController");

const router = express.Router();

router.post("/", createLeadController);
router.get("/", getLeadsController)
router.get("/:id", getLeadByIdController);
router.patch("/:id", updateLeadController);

module.exports = router;