const { z } = require("zod");

const createLeadSchema = z.object({
  name: z.string().trim().min(1).max(150),

  phone: z.string().trim().min(1),

  email: z.string().email().optional(),

  source: z.enum([
    "website",
    "instagram",
    "facebook",
    "phone",
    "referral",
  ]),

  budget: z.number().nonnegative().optional(),

  looking_for: z.string().optional(),
});

module.exports = { createLeadSchema };