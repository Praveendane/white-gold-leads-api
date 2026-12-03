const express = require("express");
require("dotenv").config();

const app = express();

const apiKeyAuth = require("../src/middleware/apiKeyAuth");
const leadRoutes = require("../src/routes/leadRoutes");

app.use(express.json());

// Apply authentication before registering API routes
app.use(apiKeyAuth);

// Register lead routes
app.use("/api/leads", leadRoutes);

app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "White & Gold Leads API is running",
  });
});

module.exports = app;
module.exports = require("../index");