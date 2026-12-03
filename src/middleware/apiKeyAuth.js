
const crypto = require("crypto");

const apiKey = process.env.LEADS_API_KEY;

if (!apiKey) {
    throw new Error("LEADS_API_KEY is missing from environment variables");
}

function apiKeyAuth(req, res, next) {
    const providedKey = req.get("x-api-key");

    // Check whether API key is provided
    if (!providedKey) {
        return res.status(401).json({
            success: false,
            message: "API key is required"
        });
    }

    // Compare API keys securely
    const providedBuffer = Buffer.from(providedKey);
    const expectedBuffer = Buffer.from(apiKey);

    if (
        providedBuffer.length !== expectedBuffer.length ||
        !crypto.timingSafeEqual(providedBuffer, expectedBuffer)
    ) {
        return res.status(401).json({
            success: false,
            message: "Invalid API key"
        });
    }

    // Allow request to continue
    next();
}

module.exports = apiKeyAuth;
