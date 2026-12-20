/**
 * ============================================================
 * [إعدادات قابلة للتعديل السريع | Quick Configuration]
 * - استبدل كل "YOUR_DISCORD_ID" بمعرّف القناة أو الرتبة أو الفئة في سيرفرك.
 * - يمكنك أيضاً ضبط المعرّفات تلقائياً عبر أمر /setup أو لوحة التحكم الويب.
 * ============================================================
 */
/**
 * ══════════════════════════════════════════════════════════════════════════
 * 🎭 RP COMMUNITY - نظام إدارة الرتب
 * ══════════════════════════════════════════════════════════════════════════
 * وظائف حفظ واسترجاع الرتب
 * ══════════════════════════════════════════════════════════════════════════
 */

const CONFIG = require("./config");
const { EmbedBuilder } = require("discord.js");

/**
 * حفظ رتب العضو عند المغادرة
 * @param {Object} member - عضو Discord
 * @returns {String} - الرتب المحفوظة كنص
 */
function saveRoles(member) {
  const allRoles = member.roles.cache.filter((r) => r.id !== member.guild.id);

  let rolesToSave = "";
  if (CONFIG.ROLES.SAVE_ALL_ROLES) {
    // حفظ جميع الرتب
    rolesToSave = allRoles.map((r) => r.id).join(",");
  } else {
    // حفظ الرتب المحددة فقط
    rolesToSave = allRoles
      .map((r) => r.id)
      .filter((id) => CONFIG.ROLES.RESTORE_ROLES.includes(id))
      .join(",");
  }

  console.log(
    `💾 Saving roles for ${member.user.tag}: ${rolesToSave || "None"}`,
  );
  return rolesToSave;
}

/**
 * استرجاع رتب العضو عند الدخول
 * @param {Object} member - عضو Discord
 * @param {String} savedRoles - الرتب المحفوظة
 * @returns {String} - الرتب المسترجعة للعرض
 */
async function restoreRoles(member, savedRoles) {
  if (!CONFIG.ROLES.AUTO_RESTORE || !savedRoles) {
    return "";
  }

  const rolesArray = (
    typeof savedRoles === "string" ? savedRoles : String(savedRoles || "")
  )
    .split(",")
    .filter((id) => id);
  let restoredStr = "";

  try {
    await member.roles.add(rolesArray);
    restoredStr = rolesArray.map((id) => `<@&${id}>`).join(" | ");
    console.log(`✅ Restored roles for ${member.user.tag}: ${restoredStr}`);

    // إرسال إشعار للعضو إذا كان مفعل
    if (CONFIG.ROLES.NOTIFY_ON_RESTORE && rolesArray.length > 0) {
      try {
        const restoreDmEmbed = new EmbedBuilder()
          .setTitle("✅ استرجاع الرتب السابقة")
          .setDescription(
            CONFIG.ROLES.RESTORE_MESSAGE || "تم استرجاع رتبك السابقة بنجاح!",
          )
          .setColor("#2ECC71")
          .setFooter({
            text: member.guild?.name || "Discord RP Suite",
            iconURL: member.guild?.iconURL({ dynamic: true }) ?? undefined,
          })
          .setTimestamp();
        await member.send({ embeds: [restoreDmEmbed] });
      } catch (e) {
        console.log(
          `ℹ️ Could not send restore notification to ${member.user.tag}`,
        );
      }
    }
  } catch (e) {
    console.log(`❌ Role restoration error for ${member.user.tag}`);
  }

  return restoredStr;
}

module.exports = {
  saveRoles,
  restoreRoles,
};
