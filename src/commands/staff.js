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
module.exports = {
  data: new SlashCommandBuilder().setName("staff").setDescription("⚠️ Staff management - strikes and statistics").setDefaultMemberPermissions(PermissionFlagsBits.Administrator).addSubcommand(v_1 => v_1.setName("warn").setDescription("⚠️ Add a strike to a staff member").addUserOption(v_2 => v_2.setName("user").setDescription("The staff member").setRequired(true)).addStringOption(v_3 => v_3.setName("reason").setDescription("Reason for the strike").setRequired(true))).addSubcommand(v_4 => v_4.setName("remove-strike").setDescription("✅ Remove a strike from a staff member").addUserOption(v_5 => v_5.setName("user").setDescription("The staff member").setRequired(true))).addSubcommand(v_6 => v_6.setName("view-strikes").setDescription("📋 View strikes for a staff member").addUserOption(v_7 => v_7.setName("user").setDescription("The staff member").setRequired(true))),
  async execute(v_8) {
    const v_9 = {
      flags: [MessageFlags.Ephemeral]
    };
    await v_8.deferReply(v_9);
    const v_10 = getPool();
    const v_11 = v_8.options.getSubcommand();
    const v_12 = v_8.options.getUser("user");
    try {
      if (v_11 === "warn") {
        const v_13 = v_8.options.getString("reason");
        const [v_14] = await v_10.query("SELECT * FROM staff_profiles WHERE user_id = ?", [v_12.id]);
        if (v_14.length === 0) {
          return await v_8.editReply({
            content: "❌ هذا الإداري غير مسجل في النظام!"
          });
        }
        const v_15 = v_14[0].strikes_count || 0;
        const v_16 = v_15 + 1;
        let v_17 = [];
        try {
          v_17 = v_14[0].strike_reasons ? JSON.parse(v_14[0].strike_reasons) : [];
        } catch (v_18) {
          v_17 = [];
        }
        v_17.push({
          reason: v_13,
          date: new Date().toISOString(),
          by: v_8.user.id
        });
        await v_10.query("UPDATE staff_profiles SET strikes_count = ?, strike_reasons = ? WHERE user_id = ?", [v_16, JSON.stringify(v_17), v_12.id]);
        const v_19 = {
          text: "تم بواسطة " + v_8.user.tag
        };
        const v_20 = new EmbedBuilder().setColor(16711680).setTitle("⚠️ تم إضافة إنذار").setDescription("**الإداري:** <@" + v_12.id + ">\n" + ("**السبب:** " + v_13 + "\n") + ("**عدد الإنذارات:** " + v_16 + "/" + CONFIG.STRIKES_SYSTEM.MAX_STRIKES + "\n\n") + (v_16 >= CONFIG.STRIKES_SYSTEM.MAX_STRIKES ? CONFIG.STRIKES_SYSTEM.FREEZE_EMOJI + " **تم تجميد الترقية!**\nلن يتم ترقيته حتى لو وصل للنقاط المطلوبة." : "⚠️ **تحذير:** " + (CONFIG.STRIKES_SYSTEM.MAX_STRIKES - v_16) + " إنذارات متبقية قبل التجميد.")).setTimestamp().setFooter(v_19);
        const v_21 = {
          embeds: [v_20]
        };
        await v_8.editReply(v_21);
        try {
          const v_22 = new EmbedBuilder().setColor(CONFIG.COLORS?.DM_EMBED || "#FF8C00").setTitle("⚠️ إنذار من إدارة " + (CONFIG.SERVER_NAME || CONFIG.VALUES_EXTENDED?.SERVER_NAME)).setDescription("تم إضافة إنذار لك من قبل الإدارة العليا.\n\n" + ("**السبب:** " + v_13 + "\n") + ("**عدد الإنذارات:** " + v_16 + "/" + CONFIG.STRIKES_SYSTEM.MAX_STRIKES + "\n\n") + (v_16 >= CONFIG.STRIKES_SYSTEM.MAX_STRIKES ? CONFIG.STRIKES_SYSTEM.FREEZE_EMOJI + " **تم تجميد ترقيتك!**\nلن يتم ترقيتك حتى لو وصلت للنقاط المطلوبة.\n\n💡 **لإزالة إنذار:** حقق 200% من الهدف الأسبوعي (" + CONFIG.POINTS_SYSTEM.WEEKLY_TARGET * 2 + " نقطة)." : "⚠️ **تحذير:** " + (CONFIG.STRIKES_SYSTEM.MAX_STRIKES - v_16) + " إنذارات متبقية قبل التجميد.\n\n💡 **لإزالة إنذار:** حقق 200% من الهدف الأسبوعي (" + CONFIG.POINTS_SYSTEM.WEEKLY_TARGET * 2 + " نقطة).")).setTimestamp();
          const v_23 = {
            embeds: [v_22]
          };
          await v_12.send(v_23);
        } catch (v_24) {
          console.log("⚠️ Could not send DM to " + v_12.tag);
        }
      } else if (v_11 === "remove-strike") {
        const [v_25] = await v_10.query("SELECT * FROM staff_profiles WHERE user_id = ?", [v_12.id]);
        if (v_25.length === 0) {
          return await v_8.editReply({
            content: "❌ هذا الإداري غير مسجل في النظام!"
          });
        }
        const v_26 = v_25[0].strikes_count || 0;
        if (v_26 === 0) {
          return await v_8.editReply({
            content: "✅ هذا الإداري ليس لديه أي إنذارات!"
          });
        }
        const v_27 = Math.max(0, v_26 - 1);
        await v_10.query("UPDATE staff_profiles SET strikes_count = ? WHERE user_id = ?", [v_27, v_12.id]);
        const v_28 = new EmbedBuilder().setColor(65280).setTitle("✅ تم إزالة إنذار").setDescription("**الإداري:** <@" + v_12.id + ">\n" + ("**عدد الإنذارات:** " + v_27 + "/" + CONFIG.STRIKES_SYSTEM.MAX_STRIKES + "\n\n") + (v_27 < CONFIG.STRIKES_SYSTEM.MAX_STRIKES ? "✅ **تم رفع التجميد!** يمكنه الحصول على ترقية الآن." : "⚠️ لا يزال مجمداً (" + v_27 + " إنذارات).")).setTimestamp();
        const v_29 = {
          embeds: [v_28]
        };
        await v_8.editReply(v_29);
      } else if (v_11 === "view-strikes") {
        const [v_30] = await v_10.query("SELECT * FROM staff_profiles WHERE user_id = ?", [v_12.id]);
        if (v_30.length === 0) {
          return await v_8.editReply({
            content: "❌ هذا الإداري غير مسجل في النظام!"
          });
        }
        const v_31 = v_30[0].strikes_count || 0;
        let v_32 = [];
        try {
          v_32 = v_30[0].strike_reasons ? JSON.parse(v_30[0].strike_reasons) : [];
        } catch (v_33) {
          v_32 = [];
        }
        const v_34 = new EmbedBuilder().setColor(v_31 >= CONFIG.STRIKES_SYSTEM.MAX_STRIKES ? 16711680 : 16776960).setTitle("⚠️ إنذارات " + v_12.username).setDescription("**عدد الإنذارات:** " + v_31 + "/" + CONFIG.STRIKES_SYSTEM.MAX_STRIKES + "\n" + ("**الحالة:** " + (v_31 >= CONFIG.STRIKES_SYSTEM.MAX_STRIKES ? CONFIG.STRIKES_SYSTEM.FREEZE_EMOJI + " مجمد" : "✅ نشط") + "\n\n") + (v_32.length > 0 ? "**تاريخ الإنذارات:**\n" + v_32.map((v_35, v_36) => v_36 + 1 + ". " + v_35.reason + " - <t:" + Math.floor(new Date(v_35.date).getTime() / 1000) + ":R>").join("\n") : "لا توجد إنذارات.")).setTimestamp();
        const v_37 = {
          embeds: [v_34]
        };
        await v_8.editReply(v_37);
      }
    } catch (v_38) {
      console.error("❌ Error in staff command:", v_38);
      const v_39 = {
        content: "❌ حدث خطأ: " + v_38.message
      };
      await v_8.editReply(v_39).catch(() => {});
    }
  }
};