const { parsePhoneNumberFromString } = require("libphonenumber-js");

function normalizeCanadianPhone(phone) {
  const parsedPhone = parsePhoneNumberFromString(phone, "CA");

  if (!parsedPhone || !parsedPhone.isValid() || parsedPhone.country !== "CA") {
    return null;
  }

  return parsedPhone.number;
}

module.exports = { normalizeCanadianPhone };