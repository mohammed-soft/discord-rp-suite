const {
  SlashCommandBuilder,
  EmbedBuilder,
  ChannelType,
  MessageFlags,
  PermissionFlagsBits
} = require("discord.js");
const {
  getPool
} = require("../database/initDatabase");
const CONFIG = require("../config/config");
const E = CONFIG.EMOJIS || {};
const ES = E.STAFF || {};
function isValidTime(v_1) {
  const v_2 = v_1.trim().match(/^(\d{1,2}):(\d{2})$/);
  if (!v_2) {
    return false;
  }
  const v_3 = parseInt(v_2[1]);
  const v_4 = parseInt(v_2[2]);
  return v_3 >= 0 && v_3 <= 23 && v_4 >= 0 && v_4 <= 59;
}
function parseRestartTimes(v_5) {
  if (!v_5 || typeof v_5 !== "string") {
    return [];
  }
  const v_6 = v_5.split(",").map(v_7 => v_7.trim()).filter(Boolean);
  const v_8 = v_6.filter(isValidTime);
  return v_8.sort((v_9, v_10) => {
    const [v_11, v_12] = v_9.split(":").map(Number);
    const [v_13, v_14] = v_10.split(":").map(Number);
    return v_11 * 60 + v_12 - (v_13 * 60 + v_14);
  });
}
const restartAdminCommand = {
  data: new SlashCommandBuilder().setName("restart_admin").setDescription("🔄 إعداد جدولة إعادة تشغيل البوت والرسائل").setDefaultMemberPermissions(PermissionFlagsBits.Administrator).addSubcommand(v_15 => v_15.setName("set").setDescription("📝 تعيين أوقات إعادة التشغيل والرسالة والقناة").addStringOption(v_16 => v_16.setName("times").setDescription("أوقات التشغيل الجديد (HH:mm, HH:mm) مثال: 04:00, 12:00, 20:00").setRequired(true)).addStringOption(v_17 => v_17.setName("message").setDescription("رسالة الإشعار (سيتم حذف العلامات إن وُجدت)").setRequired(true)).addChannelOption(v_18 => v_18.setName("channel").setDescription("القناة لإرسال الإشعار").addChannelTypes(ChannelType.GuildText).setRequired(true))).addSubcommand(v_19 => v_19.setName("view").setDescription("👁️ عرض إعدادات إعادة التشغيل الحالية")).addSubcommand(v_20 => v_20.setName("clear").setDescription("🗑️ حذف جميع إعدادات إعادة التشغيل")),
  async execute(v_21) {
    const v_22 = Array.isArray(CONFIG.WHITELIST_ROLE_ID) ? CONFIG.WHITELIST_ROLE_ID.filter(Boolean) : (CONFIG.WHITELIST_ROLE_ID || "").split(",").filter(Boolean);
    if (!v_21.member.roles.cache.some(v_23 => v_22.includes(v_23.id))) {
      const v_24 = {
        content: "You do not have permission to use this command.",
        flags: [MessageFlags.Ephemeral]
      };
      return v_21.reply(v_24);
    }
    const v_25 = getPool();
    if (!v_25) {
      const v_26 = {
        content: "❌ قاعدة البيانات غير متصلة",
        flags: [MessageFlags.Ephemeral]
      };
      return v_21.reply(v_26);
    }
    const v_27 = v_21.options.getSubcommand();
    if (v_27 === "set") {
      const v_28 = {
        flags: [MessageFlags.Ephemeral]
      };
      await v_21.deferReply(v_28);
      try {
        const v_29 = v_21.options.getString("times");
        const v_30 = v_21.options.getString("message");
        const v_31 = v_21.options.getChannel("channel");
        const v_32 = parseRestartTimes(v_29);
        if (v_32.length === 0) {
          const v_33 = {
            content: "❌ **خطأ في تنسيق الأوقات**\n\nالصيغة الصحيحة: `HH:mm, HH:mm`\nمثال: `04:00, 12:00, 20:00`\n\nالأوقات المدخلة: " + v_29
          };
          return v_21.editReply(v_33);
        }
        await v_25.query("INSERT INTO restart_settings (restart_times, announcement_message, channel_id)\n           VALUES (?, ?, ?)\n           ON DUPLICATE KEY UPDATE\n           restart_times = VALUES(restart_times),\n           announcement_message = VALUES(announcement_message),\n           channel_id = VALUES(channel_id),\n           updated_at = CURRENT_TIMESTAMP", [v_32.join(", "), v_30, v_31.id]);
        const v_34 = new EmbedBuilder().setColor(CONFIG.COLORS.PRIMARY || 3447003).setTitle("✅ تم حفظ إعدادات إعادة التشغيل").setAuthor({
          name: CONFIG.VALUES_EXTENDED.SERVER_NAME,
          iconURL: v_21.guild.iconURL({
            dynamic: true
          })
        }).addFields({
          name: "⏰ الأوقات المجدولة",
          value: "`" + v_32.join("` • `") + "`"
        }, {
          name: "📢 القناة",
          value: "<#" + v_31.id + ">"
        }, {
          name: "💬 الرسالة",
          value: v_30.slice(0, 200) + (v_30.length > 200 ? "..." : "")
        }).setFooter({
          text: "تم التحديث بواسطة: " + v_21.user.tag
        }).setTimestamp();
        const v_35 = {
          embeds: [v_34]
        };
        await v_21.editReply(v_35);
        console.log("✅ [RESTART] إعدادات إعادة التشغيل تم تحديثها: " + v_32.join(", "));
      } catch (v_36) {
        console.error("❌ Error in restart_admin SET:", v_36);
        const v_37 = {
          content: "❌ حدث خطأ أثناء حفظ الإعدادات: " + v_36.message
        };
        return v_21.editReply(v_37);
      }
    } else if (v_27 === "view") {
      const v_38 = {
        flags: [MessageFlags.Ephemeral]
      };
      await v_21.deferReply(v_38);
      try {
        const [v_39] = await v_25.query("SELECT restart_times, announcement_message, channel_id, updated_at FROM restart_settings LIMIT 1");
        if (!v_39.length || !v_39[0].restart_times) {
          return v_21.editReply({
            content: "⚠️ لا توجد إعدادات إعادة تشغيل مجدولة حالياً.\n\nاستخدم `/restart_admin set` لإضافة إعدادات جديدة."
          });
        }
        const v_40 = v_39[0];
        const v_41 = v_21.guild.channels.cache.get(v_40.channel_id);
        const v_42 = new EmbedBuilder().setColor(CONFIG.COLORS.INFO || 3447003).setTitle("📋 إعدادات إعادة التشغيل الحالية").setAuthor({
          name: CONFIG.VALUES_EXTENDED.SERVER_NAME,
          iconURL: v_21.guild.iconURL({
            dynamic: true
          })
        }).addFields({
          name: "⏰ أوقات التشغيل المجدولة",
          value: "`" + v_40.restart_times + "`"
        }, {
          name: "📢 القناة المستهدفة",
          value: v_41 ? "<#" + v_41.id + ">" : "❌ القناة غير موجودة (ID: `" + v_40.channel_id + "`)"
        }, {
          name: "💬 رسالة الإشعار",
          value: v_40.announcement_message.slice(0, 300) + (v_40.announcement_message.length > 300 ? "..." : "")
        }, {
          name: "🕐 آخر تحديث",
          value: "<t:" + Math.floor(new Date(v_40.updated_at).getTime() / 1000) + ":R>"
        }).setFooter({
          text: "البوت سيبدأ الإشعار قبل إعادة التشغيل بـ 5 دقائق"
        }).setTimestamp();
        const v_43 = {
          embeds: [v_42]
        };
        await v_21.editReply(v_43);
      } catch (v_44) {
        console.error("❌ Error in restart_admin VIEW:", v_44);
        const v_45 = {
          content: "❌ حدث خطأ أثناء جلب الإعدادات: " + v_44.message
        };
        return v_21.editReply(v_45);
      }
    } else if (v_27 === "clear") {
      const v_46 = {
        flags: [MessageFlags.Ephemeral]
      };
      await v_21.deferReply(v_46);
      try {
        await v_25.query("DELETE FROM restart_settings");
        const v_47 = {
          text: "تم التنفيذ بواسطة: " + v_21.user.tag
        };
        const v_48 = new EmbedBuilder().setColor(CONFIG.COLORS.WARNING || 16737792).setTitle("🗑️ تم حذف جميع الإعدادات").setDescription("تم حذف جميع إعدادات إعادة التشغيل بنجاح.\nلن يوجد إشعارات أو إعادة تشغيل مجدولة.").setFooter(v_47).setTimestamp();
        const v_49 = {
          embeds: [v_48]
        };
        await v_21.editReply(v_49);
        console.log("✅ [RESTART] تم حذف جميع إعدادات إعادة التشغيل بواسطة " + v_21.user.tag);
      } catch (v_50) {
        console.error("❌ Error in restart_admin CLEAR:", v_50);
        const v_51 = {
          content: "❌ حدث خطأ أثناء حذف الإعدادات: " + v_50.message
        };
        return v_21.editReply(v_51);
      }
    }
  }
};
module.exports = restartAdminCommand;