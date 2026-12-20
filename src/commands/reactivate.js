const {
  SlashCommandBuilder,
  EmbedBuilder,
  PermissionFlagsBits,
  MessageFlags
} = require("discord.js");
const CONFIG = require("../config/config");
module.exports = {
  data: new SlashCommandBuilder().setName("reactivate").setDescription("🔄 Demote a player to reactivation as an admin penalty").setDefaultMemberPermissions(PermissionFlagsBits.ManageRoles).addUserOption(v_1 => v_1.setName("user").setDescription("The violating player").setRequired(true)).addStringOption(v_2 => v_2.setName("reason").setDescription("Reason for the penalty and reactivation").setRequired(true)),
  async execute(v_3) {
    try {
      const v_4 = {
        flags: [MessageFlags.Ephemeral]
      };
      await v_3.deferReply(v_4);
      const v_5 = v_3.options.getUser("user");
      const v_6 = v_3.options.getString("reason");
      const v_7 = await v_3.guild.members.fetch(v_5.id).catch(() => null);
      if (!v_7) {
        return await v_3.editReply({
          content: "❌ العضو غير موجود في السيرفر!"
        });
      }
      if (!CONFIG.ROLES.REACTIVATION_ROLE_ID) {
        return await v_3.editReply({
          content: "❌ رتبة إعادة التفعيل غير محددة في الإعدادات! (REACTIVATION_ROLE_ID)"
        });
      }
      const v_8 = v_3.guild.roles.cache.get(CONFIG.ROLES.REACTIVATION_ROLE_ID);
      if (!v_8) {
        return await v_3.editReply({
          content: "❌ رتبة إعادة التفعيل غير موجودة في السيرفر!"
        });
      }
      if (!v_8.editable) {
        return await v_3.editReply({
          content: "❌ رتبة البوت أقل من رتبة إعادة التفعيل! يرجى رفع رتبة البوت."
        });
      }
      const v_9 = v_7.roles.cache.filter(v_10 => v_10.id !== v_3.guild.id).map(v_11 => v_11.name).join(", ") || "لا توجد رتب";
      const v_12 = [];
      if (CONFIG.ROLES.CITIZEN_ROLE_ID && v_7.roles.cache.has(CONFIG.ROLES.CITIZEN_ROLE_ID)) {
        v_12.push(CONFIG.ROLES.CITIZEN_ROLE_ID);
      }
      if (CONFIG.ROLES.VISITOR_ROLE_ID && v_7.roles.cache.has(CONFIG.ROLES.VISITOR_ROLE_ID)) {
        v_12.push(CONFIG.ROLES.VISITOR_ROLE_ID);
      }
      if (CONFIG.ROLES.REJECT_ROLE_ID && v_7.roles.cache.has(CONFIG.ROLES.REJECT_ROLE_ID)) {
        v_12.push(CONFIG.ROLES.REJECT_ROLE_ID);
      }
      if (v_12.length > 0) {
        await v_7.roles.remove(v_12).catch(v_13 => {
          console.error("❌ Error removing roles:", v_13);
        });
      }
      await v_7.roles.add(CONFIG.ROLES.REACTIVATION_ROLE_ID).catch(v_14 => {
        console.error("❌ Error adding reactivation role:", v_14);
      });
      try {
        const v_15 = new EmbedBuilder().setColor(CONFIG.COLORS?.DM_EMBED || "#FF8C00").setTitle("🛑 عقوبة إدارية - إعادة التفعيل").setDescription("**تم سحب رتبتك وإحالتك إلى (إعادة التفعيل) بسبب مخالفتك للقوانين.**\n\n" + ("**السبب:** " + v_6 + "\n\n") + "⚠️ **توجه لغرف الانتظار لاختبارك من جديد.**\nيرجى مراجعة القوانين والالتزام بها في المرة القادمة.").setTimestamp().setFooter({
          text: (CONFIG.SERVER_NAME || CONFIG.VALUES_EXTENDED?.SERVER_NAME) + " - نظام إعادة التفعيل"
        });
        const v_16 = {
          embeds: [v_15]
        };
        await v_7.user.send(v_16);
        console.log("✅ Sent reactivation DM to " + v_7.user.tag);
      } catch (v_17) {
        console.log("⚠️ Could not send reactivation DM to " + v_7.user.tag + " (DMs closed)");
      }
      if (CONFIG.LOG_CHANNELS?.ERRORS) {
        const v_18 = await v_3.guild.channels.fetch(CONFIG.LOG_CHANNELS.ERRORS).catch(() => null);
        if (v_18) {
          const v_19 = new EmbedBuilder().setColor(16737792).setTitle("🔄 عقوبة إعادة التفعيل").setDescription("**تم إنزال لاعب إلى رتبة إعادة التفعيل**\n\n" + ("**👤 اللاعب:** <@" + v_7.user.id + "> (" + v_7.user.tag + ")\n") + ("**🆔 ID:** " + v_7.user.id + "\n\n") + ("**👮 الإداري:** <@" + v_3.user.id + "> (" + v_3.user.tag + ")\n\n") + ("**📝 السبب:** " + v_6 + "\n\n") + ("**🎭 الرتب السابقة:** " + v_9 + "\n") + ("**🔄 الرتبة الجديدة:** " + v_8.name)).setThumbnail(v_7.user.displayAvatarURL({
            dynamic: true
          })).setTimestamp();
          const v_20 = {
            embeds: [v_19]
          };
          await v_18.send(v_20);
        }
      }
      await v_3.editReply({
        content: "✅ تم إنزال <@" + v_7.user.id + "> إلى رتبة إعادة التفعيل بنجاح!\n\n" + ("**السبب:** " + v_6 + "\n") + ("**الرتب المسحوبة:** " + v_12.length + "\n") + ("**الرتبة الجديدة:** " + v_8.name)
      });
      console.log("🔄 " + v_3.user.tag + " reactivated " + v_7.user.tag + " - Reason: " + v_6);
    } catch (v_21) {
      console.error("❌ Error in /reactivate command:", v_21);
      await v_3.editReply({
        content: "❌ حدث خطأ أثناء تنفيذ الأمر!"
      }).catch(() => {});
    }
  }
};