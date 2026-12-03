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

module.exports = { createLead };