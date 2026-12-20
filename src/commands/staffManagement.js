const {
  SlashCommandBuilder,
  EmbedBuilder,
  PermissionFlagsBits,
  MessageFlags
} = require("discord.js");
const {
  getPool
} = require("../database/initDatabase");
const CONFIG = require("../config/config");
module.exports = {
  data: new SlashCommandBuilder().setName("staffmgmt").setDescription("👮 Staff management commands (deduct points)").setDefaultMemberPermissions(PermissionFlagsBits.Administrator).addSubcommand(v_1 => v_1.setName("deduct").setDescription("Deduct points from a staff member").addUserOption(v_2 => v_2.setName("user").setDescription("The staff member to deduct points from").setRequired(true)).addIntegerOption(v_3 => v_3.setName("points").setDescription("Number of points to deduct").setRequired(true).setMinValue(1)).addStringOption(v_4 => v_4.setName("reason").setDescription("Reason for deduction").setRequired(true))),
  async execute(v_5) {
    const v_6 = v_5.options.getSubcommand();
    if (v_6 === "deduct") {
      await handleDeduct(v_5);
    }
  }
};
async function handleDeduct(v_7) {
  try {
    const v_8 = {
      flags: [MessageFlags.Ephemeral]
    };
    await v_7.deferReply(v_8);
    const v_9 = v_7.options.getUser("user");
    const v_10 = v_7.options.getInteger("points");
    const v_11 = v_7.options.getString("reason");
    const v_12 = getPool();
    const v_13 = await v_7.guild.members.fetch(v_9.id).catch(() => null);
    if (!v_13) {
      return await v_7.editReply({
        content: "❌ العضو غير موجود في السيرفر!"
      });
    }
    const [v_14] = await v_12.query("SELECT * FROM staff_profiles WHERE user_id = ?", [v_9.id]);
    if (v_14.length === 0) {
      return await v_7.editReply({
        content: "❌ هذا العضو ليس في قاعدة بيانات الطاقم الإداري!"
      });
    }
    const v_15 = v_14[0].weekly_points;
    const v_16 = Math.max(0, v_15 - v_10);
    await v_12.query("UPDATE staff_profiles SET weekly_points = ? WHERE user_id = ?", [v_16, v_9.id]);
    try {
      const v_17 = new EmbedBuilder().setColor(CONFIG.COLORS?.DM_EMBED || "#FF8C00").setTitle("⚠️ إشعار خصم نقاط").setDescription("**تم خصم نقاط من رصيدك الإداري**\n\n" + ("📉 **النقاط المخصومة:** " + v_10 + "\n") + ("📊 **النقاط السابقة:** " + v_15 + "\n") + ("📈 **النقاط الحالية:** " + v_16 + "\n\n") + ("📝 **السبب:** " + v_11 + "\n\n") + "⚠️ **يرجى الانتباه والالتزام بالمعايير الإدارية.**").setTimestamp().setFooter({
        text: (CONFIG.SERVER_NAME || CONFIG.VALUES_EXTENDED?.SERVER_NAME) + " - نظام الإدارة"
      });
      const v_18 = {
        embeds: [v_17]
      };
      await v_13.user.send(v_18);
      console.log("✅ Sent deduction DM to " + v_13.user.tag);
    } catch (v_19) {
      console.log("⚠️ Could not send deduction DM to " + v_13.user.tag);
    }
    if (CONFIG.PROTECTION.MOD_LOG_CHANNEL_ID) {
      const v_20 = await v_7.guild.channels.fetch(CONFIG.PROTECTION.MOD_LOG_CHANNEL_ID).catch(() => null);
      if (v_20) {
        const v_21 = new EmbedBuilder().setColor(16737792).setTitle("📉 خصم نقاط إداري").setDescription("**تم خصم نقاط من إداري**\n\n" + ("**👤 الإداري:** <@" + v_13.user.id + "> (" + v_13.user.tag + ")\n") + ("**🆔 ID:** " + v_13.user.id + "\n\n") + ("**👮 تم الخصم بواسطة:** <@" + v_7.user.id + "> (" + v_7.user.tag + ")\n\n") + ("**📉 النقاط المخصومة:** " + v_10 + "\n") + ("**📊 النقاط السابقة:** " + v_15 + "\n") + ("**📈 النقاط الحالية:** " + v_16 + "\n\n") + ("**📝 السبب:** " + v_11)).setThumbnail(v_13.user.displayAvatarURL({
          dynamic: true
        })).setTimestamp();
        const v_22 = {
          embeds: [v_21]
        };
        await v_20.send(v_22);
      }
    }
    if (CONFIG.LOG_CHANNELS?.STAFF) {
      const v_23 = await v_7.guild.channels.fetch(CONFIG.LOG_CHANNELS.STAFF).catch(() => null);
      if (v_23) {
        const v_24 = {
          text: "Points System • " + (CONFIG.SERVER_NAME || CONFIG.VALUES_EXTENDED?.SERVER_NAME)
        };
        const v_25 = new EmbedBuilder().setColor(16729156).setAuthor({
          name: v_13.user.username,
          iconURL: v_13.user.displayAvatarURL({
            dynamic: true
          })
        }).setDescription("> 👤 **Admin:** <@" + v_13.user.id + ">\n" + ("> 👮 **By:** <@" + v_7.user.id + ">\n") + ("> 📋 **Reason:** " + v_11 + "\n") + ("> ➖ **Deducted:** `-" + v_10 + "` Points\n") + ("> 📊 **Before:** `" + v_15 + "` | **After:** `" + v_16 + "` Points")).setFooter(v_24).setTimestamp();
        const v_26 = {
          embeds: [v_25]
        };
        await v_23.send(v_26);
      }
    }
    await v_7.editReply({
      content: "✅ **تم خصم " + v_10 + " نقطة من <@" + v_13.user.id + "> بنجاح!**\n\n" + ("📊 **النقاط السابقة:** " + v_15 + "\n") + ("📈 **النقاط الحالية:** " + v_16 + "\n") + ("📝 **السبب:** " + v_11 + "\n\n") + "📬 **تم إرسال إشعار للإداري في الخاص.**"
    });
    console.log("📉 " + v_7.user.tag + " deducted " + v_10 + " points from " + v_13.user.tag + " - Reason: " + v_11);
  } catch (v_27) {
    console.error("❌ Error in staff deduct:", v_27);
    await v_7.editReply({
      content: "❌ حدث خطأ أثناء خصم النقاط!"
    }).catch(() => {});
  }
}