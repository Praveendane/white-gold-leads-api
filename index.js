require("dotenv").config();

const express = require("express");

const apiKeyAuth = require("./src/middleware/apiKeyAuth");
const leadRoutes = require("./src/routes/leadRoutes");

const app = express();

app.use(express.json());

// API authentication
app.use(apiKeyAuth);

// Lead API routes
app.use("/api/leads", leadRoutes);

// Health check
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "White & Gold Leads API is running",
  });
});

module.exports = app;