const CONFIG = require("../config/config");
function getWhitelistRoleIds() {
  const v_1 = CONFIG.WHITELIST_ROLE_ID;
  if (v_1 == null || v_1 === "") {
    return [];
  }
  if (Array.isArray(v_1)) {
    return v_1.map(v_2 => String(v_2).trim()).filter(Boolean);
  }
  if (typeof v_1 === "string") {
    return v_1.split(",").map(v_3 => v_3.trim()).filter(Boolean);
  }
  return [String(v_1).trim()].filter(Boolean);
}
const cleanVar_100 = {
  getWhitelistRoleIds: getWhitelistRoleIds
};
module.exports = cleanVar_100;