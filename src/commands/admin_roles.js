const {
  SlashCommandBuilder,
  EmbedBuilder,
  PermissionFlagsBits,
  MessageFlags
} = require("discord.js");
const cron = require("node-cron");
const {
  getPool
} = require("../database/initDatabase");
const CONFIG = require("../config/config");
const {
  applyRankEmojiToEmbed
} = require("../utils/embedHelpers");
async function ensureDashboardTable(v_1) {
  await v_1.query("\n    CREATE TABLE IF NOT EXISTS admin_dashboard_messages (\n      id         INT AUTO_INCREMENT PRIMARY KEY,\n      guild_id   VARCHAR(30) NOT NULL,\n      channel_id VARCHAR(30) NOT NULL,\n      message_id VARCHAR(30) NOT NULL,\n      rank_index INT NOT NULL,\n      UNIQUE KEY uniq_rank (guild_id, rank_index)\n    )\n  ").catch(() => {});
  await v_1.query("\n    ALTER TABLE staff_profiles\n    ADD COLUMN IF NOT EXISTS joined_staff_at DATETIME NULL\n  ").catch(() => {});
}
async function buildRankEmbeds(v_2) {
  const v_3 = getPool();
  const v_4 = CONFIG.STAFF_MANAGEMENT?.RANKS_HIERARCHY || [];
  const v_5 = [...v_4].sort((v_6, v_7) => (v_7.requiredPoints || 0) - (v_6.requiredPoints || 0));
  await v_2.members.fetch().catch(v_8 => console.warn("⚠️ [admin_roles] members.fetch failed:", v_8.message));
  let v_9 = {};
  try {
    const [v_10] = await v_3.query("SELECT user_id, total_points, last_activity, joined_staff_at FROM staff_profiles");
    for (const v_11 of v_10) {
      v_9[v_11.user_id] = v_11;
    }
  } catch (v_12) {
    console.error("❌ [admin_roles] DB error:", v_12.message);
  }
  const v_13 = [];
  const v_14 = new Set();
  for (let v_15 = 0; v_15 < v_5.length; v_15++) {
    const v_16 = v_5[v_15];
    if (!v_16.roleId) {
      continue;
    }
    const v_17 = await v_2.roles.fetch(v_16.roleId).catch(() => null);
    if (!v_17) {
      continue;
    }
    const v_18 = v_17.members.filter(v_19 => !v_19.user.bot && !v_14.has(v_19.id));
    for (const v_20 of v_18.values()) {
      v_14.add(v_20.id);
    }
    const v_21 = v_5[v_15 - 1];
    const v_22 = [];
    for (const v_23 of v_18.values()) {
      const v_24 = v_9[v_23.id] || {};
      const v_25 = Number(v_24.total_points ?? 0);
      const v_26 = v_21?.requiredPoints ?? null;
      const v_27 = v_26 !== null ? Math.max(0, v_26 - v_25) : null;
      let v_28 = "`لا يوجد`";
      if (v_24.last_activity) {
        const v_29 = Math.floor(new Date(v_24.last_activity).getTime() / 1000);
        v_28 = "<t:" + v_29 + ":R>";
      }
      let v_30 = "`غير محدد`";
      if (v_24.joined_staff_at) {
        const v_31 = Math.floor((Date.now() - new Date(v_24.joined_staff_at).getTime()) / 86400000);
        v_30 = "`" + v_31 + " يوم`";
      }
      const v_32 = v_27 === null ? "`👑 أعلى رتبة`" : v_27 === 0 ? "`✅ مؤهل`" : "`" + v_27.toLocaleString() + " نقطة`";
      v_22.push("<@" + v_23.id + ">\n" + ("┣ ⭐ **النقاط:** `" + v_25.toLocaleString() + "`\n") + ("┣ 📈 **للترقية:** " + v_32 + "\n") + ("┣ 🕐 **آخر تفاعل:** " + v_28 + "\n") + ("┗ 📅 **في الإدارة:** " + v_30));
    }
    const v_33 = "> 👥 **العدد:** " + v_18.size + " عضو  |  📌 **النقاط المطلوبة:** " + (v_16.requiredPoints?.toLocaleString() ?? 0) + "\n> ━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n" + (v_22.length > 0 ? v_22.join("\n\n") : "> *لا يوجد إداريين في هذه الرتبة*");
    const v_34 = new EmbedBuilder().setColor(v_17.color || CONFIG.COLORS.WARNING).setDescription(v_33).setFooter({
      text: CONFIG.VALUES_EXTENDED.SERVER_NAME + " • آخر تحديث"
    }).setTimestamp();
    applyRankEmojiToEmbed(v_34, v_16.emoji, v_17.name);
    const v_35 = {
      rankIndex: v_15,
      embed: v_34
    };
    v_13.push(v_35);
  }
  return v_13;
}
async function refreshDashboard(v_36) {
  try {
    const v_37 = getPool();
    const [v_38] = await v_37.query("SELECT DISTINCT guild_id, channel_id FROM admin_dashboard_messages");
    for (const v_39 of v_38) {
      const v_40 = v_36.guilds.cache.get(v_39.guild_id);
      if (!v_40) {
        continue;
      }
      const v_41 = await v_36.channels.fetch(v_39.channel_id).catch(() => null);
      if (!v_41) {
        continue;
      }
      const v_42 = await buildRankEmbeds(v_40);
      for (const {
        rankIndex: v_43,
        embed: v_44
      } of v_42) {
        const [v_45] = await v_37.query("SELECT message_id FROM admin_dashboard_messages WHERE guild_id = ? AND rank_index = ?", [v_40.id, v_43]);
        if (v_45.length === 0) {
          continue;
        }
        const v_46 = await v_41.messages.fetch(v_45[0].message_id).catch(() => null);
        if (!v_46) {
          continue;
        }
        const v_47 = {
          embeds: [v_44]
        };
        await v_46.edit(v_47).catch(v_48 => console.error("❌ [admin_roles] Failed to edit message:", v_48.message));
      }
      console.log("🔄 [admin_roles] Refreshed dashboard for " + v_40.name);
    }
  } catch (v_49) {
    console.error("❌ [admin_roles] refreshDashboard error:", v_49.message);
  }
}
function startDashboardCron(v_50) {
  let v_51 = false;
  cron.schedule("0 * * * *", async () => {
    if (v_51) {
      return;
    }
    v_51 = true;
    try {
      console.log("🔄 [admin_roles] Hourly refresh...");
      await refreshDashboard(v_50);
    } catch (v_52) {
      console.error("[admin_roles] Cron error:", v_52);
    } finally {
      v_51 = false;
    }
  });
  console.log("✅ [admin_roles] Dashboard cron started");
}
module.exports = {
  startDashboardCron: startDashboardCron,
  data: new SlashCommandBuilder().setName("admin_roles").setDescription("👨‍💼 إنشاء لوحة الرتب الإدارية وتتحدث تلقائياً كل ساعة").setDefaultMemberPermissions(PermissionFlagsBits.Administrator),
  async execute(v_53) {
    const v_54 = Array.isArray(CONFIG.WHITELIST_ROLE_ID) ? CONFIG.WHITELIST_ROLE_ID.filter(Boolean) : (CONFIG.WHITELIST_ROLE_ID || "").split(",").filter(Boolean);
    if (!v_53.member.roles.cache.some(v_55 => v_54.includes(v_55.id))) {
      const v_56 = {
        content: "You do not have permission to use this command.",
        flags: [MessageFlags.Ephemeral]
      };
      return await v_53.reply(v_56);
    }
    try {
      const v_57 = {
        flags: MessageFlags.Ephemeral
      };
      await v_53.deferReply(v_57);
      const v_58 = getPool();
      const v_59 = v_53.guild;
      const v_60 = v_53.channel;
      await ensureDashboardTable(v_58);
      const [v_61] = await v_58.query("SELECT message_id FROM admin_dashboard_messages WHERE guild_id = ? AND channel_id = ?", [v_59.id, v_60.id]);
      for (const v_62 of v_61) {
        const v_63 = await v_60.messages.fetch(v_62.message_id).catch(() => null);
        if (v_63) {
          await v_63.delete().catch(() => {});
        }
      }
      await v_58.query("DELETE FROM admin_dashboard_messages WHERE guild_id = ?", [v_59.id]);
      const v_64 = await buildRankEmbeds(v_59);
      if (v_64.length === 0) {
        return await v_53.editReply({
          content: "❌ لا توجد رتب أو إداريين!"
        });
      }
      for (const {
        rankIndex: v_65,
        embed: v_66
      } of v_64) {
        const v_67 = {
          embeds: [v_66]
        };
        const v_68 = await v_60.send(v_67);
        await v_58.query("INSERT INTO admin_dashboard_messages (guild_id, channel_id, message_id, rank_index)\n           VALUES (?, ?, ?, ?)\n           ON DUPLICATE KEY UPDATE message_id = VALUES(message_id), channel_id = VALUES(channel_id)", [v_59.id, v_60.id, v_68.id, v_65]);
      }
      const v_69 = {
        content: "✅ تم إنشاء لوحة الرتب (" + v_64.length + " رتبة) وستتحدث تلقائياً كل ساعة!"
      };
      await v_53.editReply(v_69);
      console.log("📊 [admin_roles] Dashboard created in #" + v_60.name);
    } catch (v_70) {
      console.error("❌ [admin_roles] execute error:", v_70);
      await v_53.editReply({
        content: "❌ حدث خطأ أثناء إنشاء اللوحة."
      }).catch(() => {});
    }
  }
};