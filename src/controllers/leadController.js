const { createLeadSchema } = require("../validators/leadValidator");
const { normalizeCanadianPhone } = require("../utils/phone");
const { createLead } = require("../services/leadService");
const { getLeadById } = require("../services/leadService");
const { updateLead } = require("../services/leadService");
const { isValidStatusTransition,} = require("../utils/statusTransitions");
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

const { getLeads } = require("../services/leadService");

async function getLeadsController(req, res) {
  try {
    const { status, source } = req.query;

    const page = Number(req.query.page || 1);
    const limit = Number(req.query.limit || 10);

    // Validate pagination
    if (
      !Number.isInteger(page) ||
      !Number.isInteger(limit) ||
      page < 1 ||
      limit < 1 ||
      limit > 100
    ) {
      return res.status(400).json({
        success: false,
        message: "Page must be positive and limit must be between 1 and 100",
      });
    }

    // Validate status
    const validStatuses = [
      "new",
      "contacted",
      "qualified",
      "closed_won",
      "closed_lost",
    ];

    if (status && !validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid lead status",
      });
    }

    // Validate source
    const validSources = [
      "website",
      "instagram",
      "facebook",
      "phone",
      "referral",
    ];

    if (source && !validSources.includes(source)) {
      return res.status(400).json({
        success: false,
        message: "Invalid lead source",
      });
    }

    const result = await getLeads({
      status,
      source,
      page,
      limit,
    });

    return res.status(200).json({
      success: true,
      message: "Leads retrieved successfully",
      data: result.leads,
      pagination: {
        total: result.total,
        page: result.page,
        limit: result.limit,
        totalPages: result.totalPages,
      },
    });
  } catch (error) {
    console.error("Get leads error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve leads",
    });
  }
}

async function getLeadByIdController(req, res) {
  try {
    const { id } = req.params;

    // Validate UUID format
    const uuidRegex =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

    if (!uuidRegex.test(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid lead ID format",
      });
    }

    const lead = await getLeadById(id);

    if (!lead) {
      return res.status(404).json({
        success: false,
        message: "Lead not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Lead retrieved successfully",
      data: lead,
    });
  } catch (error) {
    console.error("Get lead by ID error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve lead",
    });
  }
}

async function updateLeadController(req, res) {
  try {
    const { id } = req.params;
    const { status, note } = req.body;

    // Validate UUID
    const uuidRegex =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

    if (!uuidRegex.test(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid lead ID format",
      });
    }

    // Validate request body
    if (
      !req.body ||
      Object.keys(req.body).length === 0 ||
      Object.keys(req.body).some((key) => !["status", "note"].includes(key))
    ) {
      return res.status(400).json({
        success: false,
        message: "Provide a valid status or note",
      });
    }

    if (
      status !== undefined &&
      !["contacted", "qualified", "closed_won", "closed_lost"].includes(status)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid lead status",
      });
    }

    if (
      note !== undefined &&
      (typeof note !== "string" || !note.trim())
    ) {
      return res.status(400).json({
        success: false,
        message: "Note must be a non-empty string",
      });
    }

    // Retrieve existing lead
    const existingLead = await getLeadById(id);

    if (!existingLead) {
      return res.status(404).json({
        success: false,
        message: "Lead not found",
      });
    }

    // Check status transition
    if (
      status &&
      !isValidStatusTransition(existingLead.status, status)
    ) {
      return res.status(422).json({
        success: false,
        message: `Cannot change status from ${existingLead.status} to ${status}`,
      });
    }

    const updatedLead = await updateLead(id, {
      status,
      note: note?.trim(),
    });

    return res.status(200).json({
      success: true,
      message: "Lead updated successfully",
      data: updatedLead,
    });
  } catch (error) {
    console.error("Update lead error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update lead",
    });
  }
}
module.exports = {
  createLeadController,
  getLeadsController,
  getLeadByIdController,
  updateLeadController,
};