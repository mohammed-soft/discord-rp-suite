const {
  SlashCommandBuilder,
  PermissionFlagsBits,
  EmbedBuilder,
  MessageFlags
} = require("discord.js");
const {
  getPool
} = require("../database/initDatabase");
const CONFIG = require("../config/config");
const {
  primaryEmbedColor
} = require("../utils/embedHelpers");
function parseDuration(v_1) {
  if (!v_1 || typeof v_1 !== "string") {
    return null;
  }
  const v_2 = v_1.trim().toLowerCase();
  let v_3 = 0;
  const v_4 = [...v_2.matchAll(/(\d+)\s*(m|h|d)/gi)];
  if (v_4.length > 0) {
    for (const v_5 of v_4) {
      const v_6 = parseInt(v_5[1]) || 0;
      const v_7 = v_5[2].toLowerCase();
      if (v_7 === "m") {
        v_3 += v_6;
      } else if (v_7 === "h") {
        v_3 += v_6 * 60;
      } else if (v_7 === "d") {
        v_3 += v_6 * 60 * 24;
      }
    }
  } else if (/^\d+$/.test(v_2)) {
    v_3 = parseInt(v_2) || 0;
  }
  if (v_3 < 1 || v_3 > 525600) {
    return null;
  }
  const v_8 = new Date(Date.now() + v_3 * 60 * 1000);
  let v_9 = "";
  if (v_3 < 60) {
    v_9 = v_3 + " Minute" + (v_3 > 1 ? "s" : "");
  } else if (v_3 < 1440) {
    v_9 = Math.round(v_3 / 60) + " Hour" + (Math.round(v_3 / 60) > 1 ? "s" : "");
  } else {
    v_9 = Math.round(v_3 / 60 / 24) + " Day" + (Math.round(v_3 / 60 / 24) > 1 ? "s" : "");
  }
  const v_10 = {
    totalMinutes: v_3,
    expiryDate: v_8,
    displayText: v_9
  };
  return v_10;
}
const cleanVar_100 = {
  name: "⏰ Temp - حظر مؤقت (30m / 2h / 5d)",
  value: "Temp"
};
const cleanVar_101 = {
  name: "📋 Reviewable - بانيد دائم يُراجع كل شهر",
  value: "Reviewable"
};
const cleanVar_102 = {
  name: "🔒 Strict - بلاك لست (ما يقدر يراجع)",
  value: "Strict"
};
module.exports = {
  data: new SlashCommandBuilder().setName("ban").setDescription("🚫 Ban a member (Temp / Reviewable / Blacklist)").addUserOption(v_11 => v_11.setName("user").setDescription("The member to ban").setRequired(true)).addStringOption(v_12 => v_12.setName("type").setDescription("نوع الحظر").setRequired(true).addChoices(cleanVar_100, cleanVar_101, cleanVar_102)).addStringOption(v_13 => v_13.setName("reason").setDescription("Reason for the ban").setRequired(true)).addStringOption(v_14 => v_14.setName("duration").setDescription("مدة الحظر (لنوع Temp فقط) - مثال: 30m أو 2h أو 5d").setRequired(false)),
  async execute(v_15) {
    const v_16 = {
      flags: [MessageFlags.Ephemeral]
    };
    await v_15.deferReply(v_16);
    if (!CONFIG.BAN_SYSTEM?.ENABLED) {
      return await v_15.editReply({
        content: "❌ نظام الحظر معطل في الإعدادات!"
      });
    }
    try {
      const v_17 = v_15.options.getUser("user");
      const v_18 = v_15.options.getString("type");
      const v_19 = v_15.options.getString("reason");
      const v_20 = v_15.options.getString("duration");
      const v_21 = await v_15.guild.members.fetch(v_17.id).catch(() => null);
      if (!v_21) {
        return await v_15.editReply({
          content: "❌ العضو غير موجود في السيرفر!"
        });
      }
      if (v_21.user.bot) {
        return await v_15.editReply({
          content: "❌ لا يمكن حظر البوتات!"
        });
      }
      if (v_17.id === v_15.user.id) {
        return await v_15.editReply({
          content: "⛔ **لا يمكنك حظر نفسك!**"
        });
      }
      const v_22 = await v_15.guild.members.fetchMe().catch(() => null);
      if (v_22 && v_21.roles.highest.position >= v_22.roles.highest.position) {
        return await v_15.editReply({
          content: "❌ لا يمكن حظر هذا العضو — رتبته أعلى من البوت أو مساوية له!"
        });
      }
      if (v_21.roles.highest.position >= v_15.member.roles.highest.position) {
        return await v_15.editReply({
          content: "❌ لا يمكنك حظر عضو رتبته أعلى منك أو مساوية لك!"
        });
      }
      const v_23 = getPool();
      const [v_24] = await v_23.query("SELECT * FROM active_bans WHERE user_id = ? AND guild_id = ?", [v_17.id, v_15.guild.id]);
      if (v_24.length > 0) {
        const v_25 = {
          content: "⚠️ هذا العضو محظور بالفعل!\n**النوع:** " + v_24[0].ban_type + "\n**السبب:** " + v_24[0].reason
        };
        return await v_15.editReply(v_25);
      }
      if (v_18 === "Temp") {
        const v_26 = parseDuration(v_20);
        if (!v_26) {
          return await v_15.editReply({
            content: "❌ لنوع الحظر المؤقت، أدخل المدة في خيار **duration**\n\n**أمثلة:**\n• `30m` = 30 دقيقة\n• `2h` = ساعتين\n• `5d` = 5 أيام"
          });
        }
        await applyTempBan(v_15, v_21, v_17, v_19, v_26, v_23);
        return;
      }
      if (v_18 === "Reviewable") {
        await applyReviewableBan(v_15, v_21, v_17, v_19, v_23);
      } else if (v_18 === "Strict") {
        await applyStrictBan(v_15, v_21, v_17, v_19, v_23);
      }
    } catch (v_27) {
      console.error("❌ Error in /ban command:", v_27);
      let v_28 = "❌ حدث خطأ أثناء تنفيذ الأمر.\n\n";
      if (v_27.code === "ECONNREFUSED" || v_27.code === "ER_ACCESS_DENIED_ERROR") {
        v_28 += "⚠️ **يرجى التأكد من تشغيل MySQL**";
      } else {
        v_28 += "**التفاصيل:** " + v_27.message;
      }
      const v_29 = {
        content: v_28
      };
      await v_15.editReply(v_29).catch(() => {});
    }
  }
};
function formatBanDate(v_30) {
  if (!v_30) {
    return "غير محدد";
  }
  const v_31 = v_30.getFullYear();
  const v_32 = String(v_30.getMonth() + 1).padStart(2, "0");
  const v_33 = String(v_30.getDate()).padStart(2, "0");
  let v_34 = v_30.getHours();
  const v_35 = String(v_30.getMinutes()).padStart(2, "0");
  const v_36 = v_34 >= 12 ? "PM" : "AM";
  v_34 = v_34 % 12 || 12;
  return v_31 + "/" + v_32 + "/" + v_33 + " - " + String(v_34).padStart(2, "0") + ":" + v_35 + " " + v_36;
}
function formatReviewDate(v_37) {
  if (!v_37) {
    return "غير محدد";
  }
  const v_38 = v_37.getFullYear();
  const v_39 = String(v_37.getMonth() + 1).padStart(2, "0");
  const v_40 = String(v_37.getDate()).padStart(2, "0");
  return v_38 + "/" + v_39 + "/" + v_40;
}
async function removeAllRolesAndAddBanRole(v_41, v_42, v_43) {
  const v_44 = [CONFIG.BAN_SYSTEM?.BAN_ROLE_ID, CONFIG.BAN_SYSTEM?.PERMANENT_BAN_ROLE_ID, CONFIG.BAN_SYSTEM?.TEMP_BAN_ROLE_ID, CONFIG.BAN_SYSTEM?.REVIEWABLE_BAN_ROLE_ID, CONFIG.BAN_SYSTEM?.STRICT_BAN_ROLE_ID].filter(Boolean);
  const v_45 = v_41.roles.cache.filter(v_46 => v_46.id !== v_43.id && v_46.editable && !v_44.includes(v_46.id)).map(v_47 => v_47.id);
  for (const v_48 of v_45) {
    await v_41.roles.remove(v_48).catch(() => {});
  }
  if (v_42) {
    await v_41.roles.add(v_42).catch(() => {});
  }
  return v_45.length;
}
async function applyTempBan(v_49, v_50, v_51, v_52, v_53, v_54) {
  const {
    expiryDate: v_55,
    displayText: v_56
  } = v_53;
  const v_57 = v_53.totalMinutes >= 1440 ? Math.round(v_53.totalMinutes / 60 / 24) : null;
  const v_58 = CONFIG.BAN_SYSTEM?.TEMP_BAN_ROLE_ID || CONFIG.BAN_SYSTEM?.BAN_ROLE_ID;
  const v_59 = await removeAllRolesAndAddBanRole(v_50, v_58, v_49.guild);
  await v_54.query("INSERT INTO active_bans (guild_id, user_id, admin_id, reason, ban_type, duration_days, expiry_date, created_at)\n     VALUES (?, ?, ?, ?, 'Temp', ?, ?, NOW())", [v_49.guild.id, v_51.id, v_49.user.id, v_52, v_57, v_55]);
  await sendTempBanDM(v_51, v_52, v_56, v_55);
  await logTempBan(v_49, v_51, v_52, v_56, v_55);
  await v_49.editReply({
    content: "✅ **تم تطبيق حظر مؤقت**\n\n" + ("👤 **العضو:** " + v_51.tag + "\n📋 **السبب:** " + v_52 + "\n") + ("⏰ **المدة:** " + v_56 + "\n🎭 **الرتب المسحوبة:** " + v_59 + " رتبة\n") + ("📅 **تاريخ فك الحظر:** " + v_55.toLocaleDateString("ar-EG") + "\n\n") + "⚙️ سيتم فك الحظر تلقائياً عند انتهاء المدة"
  });
}
async function sendTempBanDM(v_60, v_61, v_62, v_63) {
  try {
    const v_64 = new EmbedBuilder().setColor(CONFIG.COLORS?.DM_EMBED || "#FF8C00").setDescription("🚫 **إشعار حظر رسمي - " + CONFIG.SERVER_NAME + "**\n\n" + ("**السبب:** " + v_61 + "\n**النوع:** مؤقت\n**المدة:** " + v_62 + "\n") + ("**تاريخ فك الحظر:** " + v_63.toLocaleDateString("ar-EG") + "\n\n") + "✅ سيتم فك الحظر تلقائياً بعد انتهاء المدة").setTimestamp().setFooter({
      text: CONFIG.SERVER_NAME
    });
    const v_65 = {
      embeds: [v_64]
    };
    await v_60.send(v_65);
  } catch {
    console.log("⚠️ Could not send temp ban DM to " + v_60.tag);
  }
}
async function logTempBan(v_66, v_67, v_68, v_69, v_70) {
  const v_71 = CONFIG.BAN_SYSTEM?.BAN_LOG_CHANNEL_ID || CONFIG.BAN_SYSTEM?.LOG_CHANNEL_ID;
  if (!v_71) {
    return;
  }
  const v_72 = await v_66.guild.channels.fetch(v_71).catch(() => null);
  if (!v_72) {
    return;
  }
  const v_73 = v_66.guild.members.cache.get(v_67.id);
  const v_74 = v_73?.displayName || v_67.globalName || v_67.username;
  const v_75 = v_66.member?.displayName || v_66.user.globalName || v_66.user.username;
  const v_76 = new EmbedBuilder().setColor(16753920).setTitle("⏰ Timeout Ban | حظر مؤقت").setDescription("👤 **User |** : " + v_74 + " (" + v_67.username + ")\n" + ("🆔 **User ID |** : " + v_67.id + "\n") + ("👮 **Moderator |** : " + v_75 + " (" + v_66.user.username + ")\n") + ("⏳ **Duration |** : " + v_69 + "\n") + ("📝 **Reason |** : " + v_68 + "\n") + ("📅 **Expires At |** : " + formatBanDate(v_70))).setThumbnail(v_67.displayAvatarURL({
    dynamic: true
  })).setTimestamp();
  const v_77 = {
    embeds: [v_76]
  };
  await v_72.send(v_77);
}
async function applyReviewableBan(v_78, v_79, v_80, v_81, v_82) {
  const v_83 = new Date();
  v_83.setDate(v_83.getDate() + 30);
  const v_84 = CONFIG.BAN_SYSTEM?.REVIEWABLE_BAN_ROLE_ID || CONFIG.BAN_SYSTEM?.BAN_ROLE_ID;
  const v_85 = await removeAllRolesAndAddBanRole(v_79, v_84, v_78.guild);
  await v_82.query("INSERT INTO active_bans (guild_id, user_id, admin_id, reason, ban_type, review_available_date, created_at)\n     VALUES (?, ?, ?, ?, 'Reviewable', ?, NOW())", [v_78.guild.id, v_80.id, v_78.user.id, v_81, v_83]);
  await sendBanDM(v_80, "Reviewable", v_81, null, v_83);
  await logBanAction(v_78, v_80, "Reviewable", v_81, null, v_83);
  await v_78.editReply({
    content: "✅ **تم تطبيق حظر دائم قابل للمراجعة**\n\n" + ("👤 **العضو:** " + v_80.tag + "\n📋 **السبب:** " + v_81 + "\n") + ("🎭 **الرتب المسحوبة:** " + v_85 + " رتبة\n") + ("📅 **يمكن المراجعة بعد:** " + v_83.toLocaleDateString("ar-EG"))
  });
}
async function applyStrictBan(v_86, v_87, v_88, v_89, v_90) {
  const v_91 = CONFIG.BAN_SYSTEM?.STRICT_BAN_ROLE_ID || CONFIG.BAN_SYSTEM?.BAN_ROLE_ID;
  const v_92 = await removeAllRolesAndAddBanRole(v_87, v_91, v_86.guild);
  await v_90.query("INSERT INTO active_bans (guild_id, user_id, admin_id, reason, ban_type, created_at)\n     VALUES (?, ?, ?, ?, 'Strict', NOW())", [v_86.guild.id, v_88.id, v_86.user.id, v_89]);
  await v_90.query("INSERT INTO blacklisted_users (guild_id, user_id, admin_id, reason, created_at)\n     VALUES (?, ?, ?, ?, NOW())\n     ON DUPLICATE KEY UPDATE reason = VALUES(reason), admin_id = VALUES(admin_id)", [v_86.guild.id, v_88.id, v_86.user.id, v_89]);
  await sendBanDM(v_88, "Strict", v_89, null, null);
  await logBanAction(v_86, v_88, "Strict", v_89, null, null);
  await v_86.editReply({
    content: "🔒 **تم تطبيق حظر نهائي (بلاك لست)**\n\n" + ("👤 **العضو:** " + v_88.tag + "\n📋 **السبب:** " + v_89 + "\n") + ("🎭 **الرتب المسحوبة:** " + v_92 + " رتبة\n⛔ **تمت إضافته للقائمة السوداء**")
  });
}
async function sendBanDM(v_93, v_94, v_95, v_96, v_97) {
  try {
    let v_98 = "";
    if (v_94 === "Reviewable") {
      v_98 = "🚫 **إشعار حظر رسمي - " + CONFIG.SERVER_NAME + "**\n\n" + ("**السبب:** " + v_95 + "\n**النوع:** دائم قابل للمراجعة\n") + ("**يمكن المراجعة بعد:** " + v_97.toLocaleDateString("ar-EG") + "\n\n") + "📩 بعد هذا التاريخ يمكنك التواصل مع الإدارة للمراجعة.";
    } else if (v_94 === "Strict") {
      v_98 = "🚫 **إشعار حظر نهائي - " + CONFIG.SERVER_NAME + "**\n\n" + ("**السبب:** " + v_95 + "\n**النوع:** بلاك لست (نهائي)\n\n") + "🔒 تمت إضافتك للقائمة السوداء — لا يمكن رفعه.";
    }
    const v_99 = new EmbedBuilder().setColor(CONFIG.COLORS?.DM_EMBED || "#FF8C00").setDescription(v_98).setTimestamp().setFooter({
      text: CONFIG.SERVER_NAME
    });
    const v_100 = {
      embeds: [v_99]
    };
    await v_93.send(v_100);
  } catch {
    console.log("⚠️ Could not send ban DM to " + v_93.tag);
  }
}
async function logBanAction(v_101, v_102, v_103, v_104, v_105, v_106) {
  const v_107 = CONFIG.BAN_SYSTEM?.BAN_LOG_CHANNEL_ID || CONFIG.BAN_SYSTEM?.LOG_CHANNEL_ID;
  if (!v_107) {
    return;
  }
  const v_108 = await v_101.guild.channels.fetch(v_107).catch(() => null);
  if (!v_108) {
    return;
  }
  const v_109 = v_101.guild.members.cache.get(v_102.id);
  const v_110 = v_109?.displayName || v_102.globalName || v_102.username;
  const v_111 = v_101.member?.displayName || v_101.user.globalName || v_101.user.username;
  if (v_103 === "Reviewable") {
    const v_112 = new EmbedBuilder().setColor(primaryEmbedColor()).setTitle("🚫 Ban | حظر جديد").setDescription("👤 **User |** : " + v_110 + " (" + v_102.username + ")\n" + ("🆔 **User ID |** : " + v_102.id + "\n") + ("👮 **Moderator |** : " + v_111 + " (" + v_101.user.username + ")\n") + "⚖️ **Type |** : Permanent Ban (Monthly Review)\n" + ("📝 **Reason |** : " + v_104 + "\n") + ("📅 **Review Date After |** : " + formatReviewDate(v_106))).setThumbnail(v_102.displayAvatarURL({
      dynamic: true
    })).setTimestamp();
    const v_113 = {
      embeds: [v_112]
    };
    return v_108.send(v_113);
  }
  const v_114 = new EmbedBuilder().setColor(primaryEmbedColor()).setTitle("🚫 Blacklist").setDescription("👤 **User:** " + v_110 + " (" + v_102.username + ")\n" + ("🆔 **ID:** " + v_102.id + "\n") + ("👮 **Moderator:** " + v_111 + " (" + v_101.user.username + ")\n") + "🔒 **Type:** Blacklist (Permanent)\n" + ("📝 **Reason:** " + v_104)).setThumbnail(v_102.displayAvatarURL({
    dynamic: true
  })).setTimestamp();
  const v_115 = {
    embeds: [v_114]
  };
  await v_108.send(v_115);
}