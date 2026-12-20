const {
  SlashCommandBuilder,
  PermissionFlagsBits,
  EmbedBuilder,
  AttachmentBuilder,
  MessageFlags
} = require("discord.js");
const {
  getPool
} = require("../database/initDatabase");
const STAFF_CONFIG = require("../config/staff.config");
const CONFIG = require("../config/config");
const fs = require("fs");
const path = require("path");
module.exports = {
  data: new SlashCommandBuilder().setName("owner").setDescription("👑 Comprehensive staff audit report").setDefaultMemberPermissions(PermissionFlagsBits.Administrator),
  async execute(v_1) {
    const v_2 = Array.isArray(CONFIG.WHITELIST_ROLE_ID) ? CONFIG.WHITELIST_ROLE_ID.filter(Boolean) : (CONFIG.WHITELIST_ROLE_ID || "").split(",").filter(Boolean);
    if (!v_1.member.roles.cache.some(v_3 => v_2.includes(v_3.id))) {
      const v_4 = {
        content: "You do not have permission to use this command.",
        flags: MessageFlags.Ephemeral
      };
      return v_1.reply(v_4);
    }
    const v_5 = getPool();
    const v_6 = {
      content: "❌ DB غير متاح",
      flags: MessageFlags.Ephemeral
    };
    if (!v_5) {
      return v_1.reply(v_6);
    }
    await v_1.deferReply();
    try {
      const v_7 = await generateStaffReport(v_1.guild, v_5);
      if (v_7.length > STAFF_CONFIG.REPORT_SETTINGS.MAX_MESSAGE_LENGTH && STAFF_CONFIG.REPORT_SETTINGS.USE_FILE_IF_TOO_LONG) {
        const v_8 = Buffer.from(v_7, "utf-8");
        const v_9 = {
          name: STAFF_CONFIG.REPORT_SETTINGS.FILE_NAME
        };
        const v_10 = new AttachmentBuilder(v_8, v_9);
        const v_11 = {
          content: "📊 **تقرير التدقيق الشامل للطاقم**\n\n⚠️ التقرير طويل جداً، تم إرساله كملف نصي.",
          files: [v_10]
        };
        await v_1.editReply(v_11);
      } else {
        const v_12 = {
          content: "📊 **تقرير التدقيق الشامل للطاقم**\n\n" + v_7
        };
        await v_1.editReply(v_12);
      }
    } catch (v_13) {
      console.error("❌ Error in owner command:", v_13);
      const v_14 = {
        content: "❌ حدث خطأ: " + v_13.message
      };
      await v_1.editReply(v_14).catch(() => {});
    }
  }
};
async function generateStaffReport(v_15, v_16) {
  try {
    const [v_17] = await v_16.query("SELECT * FROM staff_profiles WHERE status = \"active\" ORDER BY total_points DESC");
    if (v_17.length === 0) {
      return "❌ لا يوجد إداريين مسجلين في النظام!";
    }
    const v_18 = {};
    for (const v_19 of v_17) {
      try {
        const v_20 = await v_15.members.fetch(v_19.user_id).catch(() => null);
        if (!v_20) {
          continue;
        }
        const v_21 = getHighestStaffRank(v_20);
        if (!v_21) {
          continue;
        }
        const v_22 = determineStatus(v_19.total_points, v_21);
        if (!v_18[v_21.name]) {
          v_18[v_21.name] = [];
        }
        const v_23 = {
          userId: v_19.user_id,
          username: v_19.username,
          points: v_19.total_points,
          status: v_22
        };
        v_18[v_21.name].push(v_23);
      } catch (v_24) {
        console.error("Error processing staff " + v_19.username + ":", v_24);
      }
    }
    let v_25 = "";
    for (const v_26 of STAFF_CONFIG.RANKS_HIERARCHY) {
      if (v_18[v_26.name] && v_18[v_26.name].length > 0) {
        v_25 += "\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n";
        v_25 += v_26.emoji + " **" + v_26.name + "**\n";
        v_25 += "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n";
        v_18[v_26.name].sort((v_27, v_28) => v_28.points - v_27.points);
        for (const v_29 of v_18[v_26.name]) {
          v_25 += v_29.points + " " + v_29.status + " <@" + v_29.userId + ">\n";
        }
      }
    }
    if (v_25 === "") {
      return "❌ لا يوجد إداريين نشطين في النظام!";
    }
    return v_25;
  } catch (v_30) {
    console.error("❌ Error generating staff report:", v_30);
    return "❌ حدث خطأ أثناء إنشاء التقرير: " + v_30.message;
  }
}
function getHighestStaffRank(v_31) {
  for (const v_32 of STAFF_CONFIG.RANKS_HIERARCHY) {
    if (v_31.roles.cache.has(v_32.roleId)) {
      return v_32;
    }
  }
  return null;
}
function determineStatus(v_33, v_34) {
  const v_35 = STAFF_CONFIG.RANKS_HIERARCHY.findIndex(v_36 => v_36.name === v_34.name);
  const v_37 = v_35 > 0 ? STAFF_CONFIG.RANKS_HIERARCHY[v_35 - 1] : null;
  if (v_37 && v_33 >= v_37.requiredPoints) {
    return STAFF_CONFIG.STATUS_EMOJIS.DESERVES_PROMOTION + " يستحق ترقية";
  }
  if (v_33 < v_34.requiredPoints) {
    return STAFF_CONFIG.STATUS_EMOJIS.NEEDS_DEMOTION + " يستحق تنزيل";
  }
  return STAFF_CONFIG.STATUS_EMOJIS.DESERVES_RANK + " يستحق رتبته";
}