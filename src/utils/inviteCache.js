const CONFIG = require("../config/config");
const inviteCache = new Map();
async function loadInvites(v_1) {
  try {
    const v_2 = await v_1.invites.fetch();
    const v_3 = new Map();
    v_2.forEach(v_4 => v_3.set(v_4.code, v_4.uses));
    inviteCache.set(v_1.id, v_3);
  } catch (v_5) {
    console.warn("[InviteCache] Could not load invites for guild " + v_1?.id + ": " + (v_5.code || v_5.message));
  }
}
async function getInviter(v_6) {
  try {
    const v_7 = v_6.guild;
    const v_8 = inviteCache.get(v_7.id) || new Map();
    const v_9 = await v_7.invites.fetch();
    const v_10 = new Map();
    v_9.forEach(v_11 => v_10.set(v_11.code, v_11.uses));
    inviteCache.set(v_7.id, v_10);
    for (const [v_12, v_13] of v_10) {
      const v_14 = v_8.get(v_12) || 0;
      if (v_13 > v_14) {
        const v_15 = v_9.get(v_12);
        return v_15?.inviter?.id || null;
      }
    }
    return null;
  } catch {
    return null;
  }
}
const cleanVar_100 = {
  loadInvites: loadInvites,
  getInviter: getInviter
};
module.exports = cleanVar_100;