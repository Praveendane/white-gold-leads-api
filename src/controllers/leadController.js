const { createLeadSchema } = require("../validators/leadValidator");
const { normalizeCanadianPhone } = require("../utils/phone");
const { createLead } = require("../services/leadService");

async function createLeadController(req, res) {
  try {
    // 1. Validate the request body
    const validation = createLeadSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: validation.error.issues.map((issue) => ({
          field: issue.path.join("."),
          message: issue.message,
        })),
      });
    }

    // 2. Normalize the Canadian phone number
    const normalizedPhone = normalizeCanadianPhone(
      validation.data.phone
    );

    if (!normalizedPhone) {
      return res.status(400).json({
        success: false,
        message: "Invalid Canadian phone number",
      });
    }

    // 3. Prepare the data for database insertion
    const leadData = {
      ...validation.data,
      phone: validation.data.phone,
      normalized_phone: normalizedPhone,
    };

    // 4. Save the lead
    const lead = await createLead(leadData);

    // 5. Return the created lead
    return res.status(201).json({
      success: true,
      message: "Lead created successfully",
      data: lead,
    });
  } catch (error) {
    console.error("Create lead error:", error.message);

    return res.status(error.statusCode || 500).json({
      success: false,
      message:
        error.statusCode === 409
          ? error.message
          : "Failed to create lead",
    });
  }
}

module.exports = { createLeadController };