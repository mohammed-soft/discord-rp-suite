function safeString(v_1) {
  if (v_1 === null || v_1 === undefined) {
    return "N/A";
  }
  if (v_1.username && v_1.id && v_1.discriminator !== undefined) {
    if (v_1.toString) {
      return v_1.toString();
    } else {
      return "<@" + v_1.id + ">";
    }
  }
  if (v_1.user?.username && v_1.user?.id) {
    if (v_1.user.toString) {
      return v_1.user.toString();
    } else {
      return "<@" + v_1.user.id + ">";
    }
  }
  if (v_1.name && v_1.id && (v_1.isTextBased || v_1.isVoiceBased)) {
    return "<#" + v_1.id + ">";
  }
  if (v_1.name && v_1.id && v_1.color !== undefined) {
    return "<@&" + v_1.id + ">";
  }
  if (typeof v_1 === "string" || typeof v_1 === "number" || typeof v_1 === "boolean") {
    return String(v_1);
  }
  if (typeof v_1.toString === "function") {
    const v_2 = v_1.toString();
    if (!v_2.includes("[object Object]")) {
      return v_2;
    }
  }
  return "[Object]";
}
function formatUser(v_3) {
  if (!v_3) {
    return "Unknown User";
  }
  if (v_3.user) {
    if (v_3.user.toString) {
      return v_3.user.toString();
    } else {
      return "<@" + v_3.user.id + ">";
    }
  }
  if (v_3.toString) {
    return v_3.toString();
  } else {
    return "<@" + v_3.id + ">";
  }
}
function formatChannel(v_4) {
  if (!v_4) {
    return "Unknown Channel";
  }
  if (v_4.toString) {
    return v_4.toString();
  } else {
    return "<#" + v_4.id + ">";
  }
}
function formatRole(v_5) {
  if (!v_5) {
    return "Unknown Role";
  }
  if (v_5.toString) {
    return v_5.toString();
  } else {
    return "<@&" + v_5.id + ">";
  }
}
const cleanVar_100 = {
  safeString: safeString,
  formatUser: formatUser,
  formatChannel: formatChannel,
  formatRole: formatRole
};
module.exports = cleanVar_100;