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
  primaryEmbedColor,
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
  try {
    await v_2.members.fetch({
      withPresences: false
    });
  } catch (v_8) {
    console.warn("⚠️ [admin_dashboard] guild.members.fetch فشل — تأكد من تفعيل Server Members Intent في بوابة المطور:", v_8?.message);
  }
  let v_9 = {};
  try {
    const [v_10] = await v_3.query("SELECT user_id, total_points, last_activity, joined_staff_at FROM staff_profiles");
    for (const v_11 of v_10) {
      v_9[v_11.user_id] = v_11;
    }
  } catch (v_12) {
    console.error("❌ [admin_dashboard] DB error:", v_12.message);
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
    const v_18 = v_2.members.cache.filter(v_19 => !v_19.user.bot && !v_14.has(v_19.id) && v_19.roles.cache.has(v_16.roleId));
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
    const v_33 = "> 👥 **العدد:** " + v_18.size + " عضو  |  📌 **النقاط المطلوبة:** " + (v_16.requiredPoints?.toLocaleString() ?? 0) + "\n> ━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n";
    const v_34 = v_22.length > 0 ? v_22.join("\n\n") : "> *لا يوجد إداريين في هذه الرتبة*";
    const v_35 = 4096;
    let v_36 = v_33 + v_34;
    if (v_36.length > v_35) {
      v_36 = (v_33 + v_34).slice(0, v_35 - 20) + "\n`… (تم الاختصار)`";
    }
    const v_37 = {
      text: (CONFIG.VALUES_EXTENDED?.SERVER_NAME || CONFIG.SERVER_NAME || "Server") + " • آخر تحديث"
    };
    const v_38 = new EmbedBuilder().setColor(v_17.color || 16747520).setDescription(v_36).setFooter(v_37).setTimestamp();
    applyRankEmojiToEmbed(v_38, v_16.emoji, v_17.name);
    const v_39 = {
      rankIndex: v_15,
      embed: v_38
    };
    v_13.push(v_39);
  }
  return v_13;
}
async function refreshDashboard(v_40) {
  try {
    const v_41 = getPool();
    const [v_42] = await v_41.query("SELECT DISTINCT guild_id, channel_id FROM admin_dashboard_messages");
    for (const v_43 of v_42) {
      const v_44 = v_40.guilds.cache.get(v_43.guild_id);
      if (!v_44) {
        continue;
      }
      const v_45 = await v_40.channels.fetch(v_43.channel_id).catch(() => null);
      if (!v_45) {
        continue;
      }
      const v_46 = await buildRankEmbeds(v_44);
      for (const {
        rankIndex: v_47,
        embed: v_48
      } of v_46) {
        const [v_49] = await v_41.query("SELECT message_id FROM admin_dashboard_messages WHERE guild_id = ? AND rank_index = ?", [v_44.id, v_47]);
        if (v_49.length === 0) {
          continue;
        }
        const v_50 = await v_45.messages.fetch(v_49[0].message_id).catch(() => null);
        if (!v_50) {
          continue;
        }
        const v_51 = {
          embeds: [v_48]
        };
        await v_50.edit(v_51).catch(v_52 => console.error("❌ [admin_dashboard] Failed to edit message:", v_52.message));
        await new Promise(v_53 => setTimeout(v_53, 1500));
      }
      console.log("🔄 [admin_dashboard] Refreshed dashboard for " + v_44.name);
    }
  } catch (v_54) {
    console.error("❌ [admin_dashboard] refreshDashboard error:", v_54.message);
  }
}
function startDashboardCron(v_55) {
  let v_56 = false;
  cron.schedule("0 */3 * * *", async () => {
    if (v_56) {
      return;
    }
    v_56 = true;
    try {
      console.log("🔄 [admin_dashboard] Refreshing dashboard...");
      await refreshDashboard(v_55);
    } catch (v_57) {
      console.error("[admin_dashboard] Cron error:", v_57);
    } finally {
      v_56 = false;
    }
  });
  console.log("✅ [admin_dashboard] Dashboard cron started (every 3 hours)");
}
module.exports = {
  startDashboardCron: startDashboardCron,
  data: new SlashCommandBuilder().setName("admin_dashboard").setDescription("👨‍💼 لوحة الرتب الإدارية").addSubcommand(v_58 => v_58.setName("create").setDescription("📝 إنشاء لوحة الرتب الإدارية")).addSubcommand(v_59 => v_59.setName("refresh").setDescription("🔄 تحديث لوحة الرتب الإدارية")).addSubcommand(v_60 => v_60.setName("stats").setDescription("📊 إحصائيات الرتب الإدارية")).setDefaultMemberPermissions(PermissionFlagsBits.Administrator),
  async execute(v_61) {
    const v_62 = Array.isArray(CONFIG.WHITELIST_ROLE_ID) ? CONFIG.WHITELIST_ROLE_ID.filter(Boolean) : (CONFIG.WHITELIST_ROLE_ID || "").split(",").filter(Boolean);
    if (!v_61.member.roles.cache.some(v_63 => v_62.includes(v_63.id))) {
      const v_64 = {
        content: "You do not have permission to use this command.",
        flags: [MessageFlags.Ephemeral]
      };
      return await v_61.reply(v_64);
    }
    try {
      const v_65 = {
        flags: [MessageFlags.Ephemeral]
      };
      await v_61.deferReply(v_65);
      const v_66 = getPool();
      const v_67 = v_61.guild;
      const v_68 = v_61.channel;
      const v_69 = v_61.options.getSubcommand();
      console.log("👨‍💼 Admin dashboard command: " + v_69 + " by " + v_61.user.tag);
      if (v_69 === "create") {
        await ensureDashboardTable(v_66);
        const [v_70] = await v_66.query("SELECT message_id FROM admin_dashboard_messages WHERE guild_id = ? AND channel_id = ?", [v_67.id, v_68.id]);
        for (const v_71 of v_70) {
          const v_72 = await v_68.messages.fetch(v_71.message_id).catch(() => null);
          if (v_72) {
            await v_72.delete().catch(() => {});
          }
        }
        await v_66.query("DELETE FROM admin_dashboard_messages WHERE guild_id = ?", [v_67.id]);
        const v_73 = await buildRankEmbeds(v_67);
        if (v_73.length === 0) {
          return await v_61.editReply({
            content: "❌ لا توجد رتب أو إداريين!"
          });
        }
        for (const {
          rankIndex: v_74,
          embed: v_75
        } of v_73) {
          const v_76 = {
            embeds: [v_75]
          };
          const v_77 = await v_68.send(v_76);
          await v_66.query("INSERT INTO admin_dashboard_messages (guild_id, channel_id, message_id, rank_index)\n             VALUES (?, ?, ?, ?)\n             ON DUPLICATE KEY UPDATE message_id = VALUES(message_id), channel_id = VALUES(channel_id)", [v_67.id, v_68.id, v_77.id, v_74]);
        }
        const v_78 = {
          content: "✅ تم إنشاء لوحة الرتب (" + v_73.length + " رتبة) وستتحدث تلقائياً كل ساعة!"
        };
        await v_61.editReply(v_78);
        console.log("📊 [admin_dashboard] Dashboard created in #" + v_68.name);
      } else if (v_69 === "refresh") {
        await refreshDashboard(v_61.client);
        await v_61.editReply({
          content: "✅ تم تحديث لوحة الرتب الإدارية!"
        });
      } else if (v_69 === "stats") {
        const v_79 = getPool();
        const [v_80] = await v_79.query("SELECT COUNT(*) as total_admins FROM staff_profiles WHERE total_points >= 100");
        const [v_81] = await v_79.query("SELECT COUNT(*) as total_staff FROM staff_profiles");
        const v_82 = Number(v_80[0].total_admins) || 0;
        const v_83 = Number(v_81[0].total_staff) || 0;
        const v_84 = v_82 + v_83;
        const v_85 = v_83 > 0 ? (v_82 / v_83 * 100).toFixed(1) : "0.0";
        const v_86 = new EmbedBuilder().setColor(primaryEmbedColor()).setTitle("📊 إحصائيات الرتب الإدارية").addFields({
          name: "👥 إجمالي الإداريين",
          value: String(v_84),
          inline: true
        }, {
          name: "📈 نسبة الإداريين",
          value: v_85 + "%",
          inline: true
        }).setTimestamp();
        const v_87 = {
          embeds: [v_86]
        };
        await v_61.editReply(v_87);
      } else {
        await v_61.editReply({
          content: "❌ يجب اختيار أمر فرعي صحيح!"
        });
      }
    } catch (v_88) {
      console.error("❌ [admin_dashboard] execute error:", v_88);
      await v_61.editReply({
        content: "❌ حدث خطأ أثناء إنشاء اللوحة."
      }).catch(() => {});
    }
  }
};