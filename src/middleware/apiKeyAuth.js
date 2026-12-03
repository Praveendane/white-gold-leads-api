function apiKeyAuth(req, res, next) {
  const providedKey = req.get("x-api-key");

  if (!providedKey) {
    return res.status(401).json({
      success: false,
      message: "API key is required",
    });
  }

  if (providedKey !== process.env.LEADS_API_KEY) {
    return res.status(401).json({
      success: false,
      message: "Invalid API key",
    });
  }

  next();
}
module.exports = apiKeyAuth;
