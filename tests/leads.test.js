process.env.LEADS_API_KEY = "test-api-key";

jest.mock("../src/services/leadService", () => ({
  createLead: jest.fn(),
  getLeads: jest.fn(),
  getLeadById: jest.fn(),
  updateLead: jest.fn(),
}));

const request = require("supertest");
const app = require("../api/index");
const leadService = require("../src/services/leadService");

const testLead = {
  id: "1b39f8ae-8465-4e9d-8052-1f8e2dbb29f1",
  name: "John Smith",
  phone: "+14165550123",
  normalized_phone: "+14165550123",
  email: "john@example.com",
  source: "website",
  budget: 500000,
  looking_for: "2-bedroom apartment",
  status: "new",
};

describe("Leads API", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("POST /api/leads creates a lead", async () => {
    leadService.createLead.mockResolvedValue(testLead);

    const response = await request(app)
      .post("/api/leads")
      .set("x-api-key", "test-api-key")
      .send({
        name: "John Smith",
        phone: "+14165550123",
        email: "john@example.com",
        source: "website",
        budget: 500000,
        looking_for: "2-bedroom apartment",
      });

    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.data.id).toBe(testLead.id);
  });

  test("GET /api/leads retrieves leads", async () => {
    leadService.getLeads.mockResolvedValue({
      leads: [testLead],
      total: 1,
      page: 1,
      limit: 10,
      totalPages: 1,
    });

    const response = await request(app)
      .get("/api/leads")
      .set("x-api-key", "test-api-key");

    expect(response.status).toBe(200);
    expect(response.body.data).toHaveLength(1);
    expect(response.body.pagination.total).toBe(1);
  });

  test("GET /api/leads/:id retrieves one lead", async () => {
    leadService.getLeadById.mockResolvedValue(testLead);

    const response = await request(app)
      .get(`/api/leads/${testLead.id}`)
      .set("x-api-key", "test-api-key");

    expect(response.status).toBe(200);
    expect(response.body.data.id).toBe(testLead.id);
  });

  test("PATCH /api/leads/:id updates lead status", async () => {
    leadService.getLeadById.mockResolvedValue(testLead);

    leadService.updateLead.mockResolvedValue({
      ...testLead,
      status: "contacted",
    });

    const response = await request(app)
      .patch(`/api/leads/${testLead.id}`)
      .set("x-api-key", "test-api-key")
      .send({
        status: "contacted",
      });

    expect(response.status).toBe(200);
    expect(response.body.data.status).toBe("contacted");
  });

  test("Rejects requests without an API key", async () => {
    const response = await request(app).get("/api/leads");

    expect(response.status).toBe(401);
    expect(response.body.message).toBe("API key is required");
  });
});