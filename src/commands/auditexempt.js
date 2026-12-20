const {
  SlashCommandBuilder,
  EmbedBuilder,
  PermissionFlagsBits,
  MessageFlags
} = require("discord.js");
const {
  addExemptRole,
  removeExemptRole,
  getExemptRoles,
  addExemptUser,
  removeExemptUser,
  getExemptUsers
} = require("../systems/weeklyAuditSystem");
const CONFIG = require("../config/config");
const E = CONFIG.EMOJIS || {};
const EX = E.EXEMPT || {};
module.exports = {
  data: new SlashCommandBuilder().setName("auditexempt").setDescription("🚫 إدارة استثناءات المحاسبة الأسبوعية").setDefaultMemberPermissions(PermissionFlagsBits.Administrator).addSubcommand(v_1 => v_1.setName("add").setDescription("إضافة رتبة أو مستخدم للاستثناء من المحاسبة").addRoleOption(v_2 => v_2.setName("role").setDescription("اختر الرتبة (اختياري)").setRequired(false)).addUserOption(v_3 => v_3.setName("user").setDescription("اختر المستخدم (اختياري)").setRequired(false))).addSubcommand(v_4 => v_4.setName("remove").setDescription("إزالة رتبة أو مستخدم من الاستثناء").addRoleOption(v_5 => v_5.setName("role").setDescription("اختر الرتبة (اختياري)").setRequired(false)).addUserOption(v_6 => v_6.setName("user").setDescription("اختر المستخدم (اختياري)").setRequired(false))).addSubcommand(v_7 => v_7.setName("list").setDescription("عرض الرتب والمستخدمين المستثنين من المحاسبة")),
  async execute(v_8) {
    const v_9 = {
      flags: MessageFlags.Ephemeral
    };
    await v_8.deferReply(v_9);
    const v_10 = v_8.options.getSubcommand();
    if (v_10 === "add") {
      await handleAdd(v_8);
    } else if (v_10 === "remove") {
      await handleRemove(v_8);
    } else if (v_10 === "list") {
      await handleList(v_8);
    }
  }
};
async function handleAdd(v_11) {
  try {
    const v_12 = v_11.options.getRole("role");
    const v_13 = v_11.options.getUser("user");
    if (!v_12 && !v_13) {
      return await v_11.editReply({
        content: "❌ يجب تحديد **رتبة** أو **مستخدم** على الأقل!"
      });
    }
    const v_14 = [];
    if (v_12) {
      const v_15 = await addExemptRole(v_12.id, v_12.name, v_11.user.id);
      const v_16 = {
        type: "role",
        id: v_12.id,
        name: v_12.name,
        ...v_15
      };
      v_14.push(v_16);
    }
    if (v_13) {
      const v_17 = v_13.tag || v_13.username;
      const v_18 = await addExemptUser(v_13.id, v_17, v_11.user.id);
      const v_19 = {
        type: "user",
        id: v_13.id,
        name: v_17,
        ...v_18
      };
      v_14.push(v_19);
    }
    const v_20 = new EmbedBuilder().setColor(3066993).setTitle("🚫 نتيجة إضافة الاستثناء").setTimestamp();
    const v_21 = v_14.map(v_22 => {
      const v_23 = v_22.type === "role" ? "<@&" + v_22.id + ">" : "<@" + v_22.id + ">";
      const v_24 = v_22.success ? "✅" : "❌";
      return v_24 + " " + v_23 + " — " + v_22.message;
    });
    v_20.setDescription(v_21.join("\n"));
    const v_25 = {
      name: "👤 أُضيف بواسطة",
      value: "<@" + v_11.user.id + ">",
      inline: true
    };
    v_20.addFields(v_25);
    const v_26 = {
      embeds: [v_20]
    };
    await v_11.editReply(v_26);
  } catch (v_27) {
    console.error("❌ Error in auditexempt add:", v_27);
    await v_11.editReply({
      content: "❌ حدث خطأ!"
    }).catch(() => {});
  }
}
async function handleRemove(v_28) {
  try {
    const v_29 = v_28.options.getRole("role");
    const v_30 = v_28.options.getUser("user");
    if (!v_29 && !v_30) {
      return await v_28.editReply({
        content: "❌ يجب تحديد **رتبة** أو **مستخدم** على الأقل!"
      });
    }
    const v_31 = [];
    if (v_29) {
      const v_32 = await removeExemptRole(v_29.id);
      const v_33 = {
        type: "role",
        id: v_29.id,
        ...v_32
      };
      v_31.push(v_33);
    }
    if (v_30) {
      const v_34 = await removeExemptUser(v_30.id);
      const v_35 = {
        type: "user",
        id: v_30.id,
        ...v_34
      };
      v_31.push(v_35);
    }
    const v_36 = new EmbedBuilder().setColor(15158332).setTitle("🚫 نتيجة إزالة الاستثناء").setTimestamp();
    const v_37 = v_31.map(v_38 => {
      const v_39 = v_38.type === "role" ? "<@&" + v_38.id + ">" : "<@" + v_38.id + ">";
      const v_40 = v_38.success ? "✅" : "❌";
      return v_40 + " " + v_39 + " — " + v_38.message;
    });
    v_36.setDescription(v_37.join("\n"));
    const v_41 = {
      name: "👤 أُزيل بواسطة",
      value: "<@" + v_28.user.id + ">",
      inline: true
    };
    v_36.addFields(v_41);
    const v_42 = {
      embeds: [v_36]
    };
    await v_28.editReply(v_42);
  } catch (v_43) {
    console.error("❌ Error in auditexempt remove:", v_43);
    await v_28.editReply({
      content: "❌ حدث خطأ!"
    }).catch(() => {});
  }
}
async function handleList(v_44) {
  try {
    const [v_45, v_46] = await Promise.all([getExemptRoles(), getExemptUsers()]);
    if (v_45.length === 0 && v_46.length === 0) {
      return await v_44.editReply({
        content: "📋 **لا توجد استثناءات من المحاسبة حالياً**"
      });
    }
    const v_47 = new EmbedBuilder().setColor(3447003).setTitle("🚫 الاستثناءات من المحاسبة الأسبوعية").setTimestamp();
    if (v_45.length > 0) {
      let v_48 = "";
      v_45.forEach((v_49, v_50) => {
        const v_51 = v_49.isConfigRole ? "⚙️ Config" : "🗄️ DB";
        v_48 += "**" + (v_50 + 1) + ".** <@&" + v_49.role_id + "> " + v_51 + "\n";
        if (v_49.added_by && !v_49.isConfigRole) {
          v_48 += "   ↳ أضافها: <@" + v_49.added_by + ">\n";
        }
      });
      if (v_48.length > 1024) {
        v_48 = v_48.substring(0, 1020) + "...";
      }
      const v_52 = {
        name: "🎭 الرتب المستثناة (" + v_45.length + ")",
        value: v_48,
        inline: false
      };
      v_47.addFields(v_52);
    }
    if (v_46.length > 0) {
      let v_53 = "";
      v_46.forEach((v_54, v_55) => {
        v_53 += "**" + (v_55 + 1) + ".** <@" + v_54.user_id + ">";
        if (v_54.user_name) {
          v_53 += " (" + v_54.user_name + ")";
        }
        v_53 += "\n";
        if (v_54.added_by) {
          v_53 += "   ↳ أضافه: <@" + v_54.added_by + ">\n";
        }
      });
      if (v_53.length > 1024) {
        v_53 = v_53.substring(0, 1020) + "...";
      }
      const v_56 = {
        name: "👤 المستخدمون المستثنون (" + v_46.length + ")",
        value: v_53,
        inline: false
      };
      v_47.addFields(v_56);
    }
    const v_57 = {
      text: "إجمالي الاستثناءات: " + v_45.length + " رتبة + " + v_46.length + " مستخدم"
    };
    v_47.setFooter(v_57);
    const v_58 = {
      embeds: [v_47]
    };
    await v_44.editReply(v_58);
  } catch (v_59) {
    console.error("❌ Error in auditexempt list:", v_59);
    await v_44.editReply({
      content: "❌ حدث خطأ!"
    }).catch(() => {});
  }
}