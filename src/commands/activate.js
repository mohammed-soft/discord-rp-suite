const {
  SlashCommandBuilder,
  PermissionFlagsBits,
  MessageFlags
} = require("discord.js");
const {
  createInterviewPanel,
  activeSessions
} = require("../systems/activationSystem");
const {
  getPool
} = require("../database/initDatabase");
module.exports = {
  data: new SlashCommandBuilder().setName("activate").setDescription("🎓 Start an activation interview for a new member").setDefaultMemberPermissions(PermissionFlagsBits.ManageRoles).addUserOption(v_1 => v_1.setName("user").setDescription("The member to interview").setRequired(true)),
  async execute(v_2) {
    try {
      await v_2.deferReply();
      const v_3 = v_2.options.getUser("user");
      const v_4 = await v_2.guild.members.fetch(v_3.id).catch(() => null);
      if (!v_4) {
        return await v_2.editReply({
          content: "❌ العضو غير موجود في السيرفر!"
        });
      }
      try {
        const v_5 = getPool();
        const [v_6] = await v_5.query("SELECT * FROM blacklisted_users WHERE user_id = ? AND guild_id = ?", [v_3.id, v_2.guild.id]);
        if (v_6.length > 0) {
          return await v_2.editReply({
            content: "🔒 **هذا العضو في القائمة السوداء ولا يمكن تفعيله!**\n\n" + ("**السبب:** " + v_6[0].reason + "\n") + ("**تاريخ الحظر:** " + new Date(v_6[0].created_at).toLocaleDateString("ar-EG") + "\n\n") + "⛔ **حظر نهائي قطعي - لا يمكن رفعه**"
          });
        }
        const [v_7] = await v_5.query("SELECT * FROM active_bans WHERE user_id = ? AND guild_id = ?", [v_3.id, v_2.guild.id]);
        if (v_7.length > 0) {
          const v_8 = v_7[0];
          if (v_8.ban_type === "Temp") {
            const v_9 = Math.ceil((new Date(v_8.expiry_date) - new Date()) / 86400000);
            return await v_2.editReply({
              content: "⏰ **هذا العضو محظور مؤقتاً!**\n\n" + ("**السبب:** " + v_8.reason + "\n") + ("**المدة المتبقية:** " + v_9 + " يوم\n") + ("**تاريخ فك الحظر:** " + new Date(v_8.expiry_date).toLocaleDateString("ar-EG") + "\n\n") + "⚙️ **سيتم فك الحظر تلقائياً عند انتهاء المدة**"
            });
          }
          if (v_8.ban_type === "Reviewable") {
            const v_10 = new Date(v_8.review_available_date);
            const v_11 = new Date();
            if (v_11 < v_10) {
              const v_12 = Math.ceil((v_10 - v_11) / 86400000);
              return await v_2.editReply({
                content: "📋 **هذا العضو محظور ولا يمكن مراجعته بعد!**\n\n" + ("**السبب:** " + v_8.reason + "\n") + ("**يمكن المراجعة بعد:** " + v_10.toLocaleDateString("ar-EG") + "\n") + ("**الأيام المتبقية:** " + v_12 + " يوم\n\n") + ("⚠️ **يجب الانتظار حتى " + v_10.toLocaleDateString("ar-EG") + " للمراجعة**")
              });
            }
            await v_2.followUp({
              content: "⚠️ **تنبيه:** هذا العضو كان محظوراً سابقاً (Reviewable Ban)\n" + ("**السبب السابق:** " + v_8.reason + "\n") + ("**تاريخ الحظر:** " + new Date(v_8.created_at).toLocaleDateString("ar-EG") + "\n\n") + "✅ **وصل تاريخ المراجعة - يمكنك المتابعة بحذر**",
              flags: [MessageFlags.Ephemeral]
            });
          }
          if (v_8.ban_type === "Strict") {
            return await v_2.editReply({
              content: "🔒 **هذا العضو محظور نهائياً!**\n\n" + ("**السبب:** " + v_8.reason + "\n") + ("**تاريخ الحظر:** " + new Date(v_8.created_at).toLocaleDateString("ar-EG") + "\n\n") + "⛔ **حظر نهائي قطعي - لا يمكن رفعه**"
            });
          }
        }
      } catch (v_13) {
        console.error("⚠️ Error checking ban status:", v_13);
      }
      const v_14 = v_2.member.voice.channel;
      const v_15 = v_4.voice.channel;
      if (!v_14) {
        return await v_2.editReply({
          content: "❌ يجب أن تكون في روم صوتي لبدء المقابلة!"
        });
      }
      if (!v_15 || v_15.id !== v_14.id) {
        return await v_2.editReply({
          content: "❌ العضو يجب أن يكون في نفس الروم الصوتي معك!"
        });
      }
      const {
        embed: v_16,
        buttons: v_17
      } = createInterviewPanel(v_3, v_2.user);
      const v_18 = {
        embeds: [v_16],
        components: [v_17]
      };
      const v_19 = await v_2.editReply(v_18);
      const v_20 = {
        userId: v_3.id,
        adminId: v_2.user.id,
        channelId: v_14.id
      };
      activeSessions.set(v_19.id, v_20);
      console.log("🎓 " + v_2.user.tag + " started activation for " + v_3.tag);
    } catch (v_21) {
      console.error("❌ Error in /activate command:", v_21);
      await v_2.editReply({
        content: "❌ حدث خطأ أثناء بدء المقابلة!"
      }).catch(() => {});
    }
  }
};