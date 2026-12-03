const supabase = require("../config/supabase");

async function createLead(leadData) {
  const { data, error } = await supabase
    .from("leads")
    .insert([leadData])
    .select()
    .single();

  if (error) {
    if (error.code === "23505") {
      const duplicateError = new Error("A lead with this phone number already exists");
      duplicateError.statusCode = 409;
      throw duplicateError;
    }

    throw error;
  }

  return data;
}

async function getLeads({ status, source, page, limit }) {
  const offset = (page - 1) * limit;

  let query = supabase
    .from("leads")
    .select("*", { count: "exact" });

  // Apply status filter if provided
  if (status) {
    query = query.eq("status", status);
  }

  // Apply source filter if provided
  if (source) {
    query = query.eq("source", source);
  }

  // Apply sorting and pagination
  const { data, error, count } = await query
    .order("created_at", { ascending: false })
    .range(offset, offset + limit - 1);

  if (error) {
    throw error;
  }

  return {
    leads: data,
    total: count,
    page,
    limit,
    totalPages: Math.ceil(count / limit),
  };
}
async function getLeadById(id) {
  const { data, error } = await supabase
    .from("leads")
    .select(`
      *,
      lead_notes (
        id,
        note,
        created_at
      )
    `)
    .eq("id", id)
    .maybeSingle();

  if (error) {
    throw error;
  }

  return data;
}

async function updateLead(id, updates) {
  // Check whether the lead exists
  const { data: existingLead, error: findError } = await supabase
    .from("leads")
    .select("id, status")
    .eq("id", id)
    .maybeSingle();

  if (findError) throw findError;
  if (!existingLead) return null;

  let updatedLead = existingLead;

  // Update lead status if supplied
  if (updates.status) {
    const { data, error } = await supabase
      .from("leads")
      .update({ status: updates.status })
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;
    updatedLead = data;
  }

  // Add a note if supplied
  if (updates.note) {
    const { error } = await supabase
      .from("lead_notes")
      .insert([
        {
          lead_id: id,
          note: updates.note,
        },
      ]);

    if (error) throw error;
  }

  // Return the updated lead with its notes
  const { data, error } = await supabase
    .from("leads")
    .select(`
      *,
      lead_notes (
        id,
        note,
        created_at
      )
    `)
    .eq("id", id)
    .single();

  if (error) throw error;

  return data;
}

module.exports = { createLead, getLeads, getLeadById, updateLead, };