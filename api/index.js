require("dotenv").config();

const express = require("express");
const apiKeyAuth = require("../src/middleware/apiKeyAuth");

const app = express();

app.use(express.json());

// Apply authentication to all routes
app.use(apiKeyAuth);

// Health endpoint
app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "White & Gold Leads API is running"
    });
});

module.exports = app;