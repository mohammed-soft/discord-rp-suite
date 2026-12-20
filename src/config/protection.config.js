/**
 * ============================================================
 * [إعدادات قابلة للتعديل السريع | Quick Configuration]
 * - استبدل كل "YOUR_DISCORD_ID" بمعرّف القناة أو الرتبة أو الفئة في سيرفرك.
 * - يمكنك أيضاً ضبط المعرّفات تلقائياً عبر أمر /setup أو لوحة التحكم الويب.
 * ============================================================
 */
/**
 * 🛡️ Protection & Security Config
 * Updated automatically via Web Dashboard
 */

module.exports = {
  SECURITY: {
    HOPPER_DETECTION_DAYS: 2,
    NEW_ACCOUNT_DAYS: 30,
  },
  ANTI_NUKE: {
    ENABLED: true,
    BAN_KICK: {
      count: 1,
      timeMs: 900000,
    },
    CHANNEL_DELETE: {
      count: 3,
      timeMs: 600000,
    },
    ROLE_DELETE: {
      count: 2,
      timeMs: 600000,
    },
  },
  PROTECTION_SYSTEM: {
    ENABLED: true,
    EMBED_COLOR: "#5C623C",
    WHITELIST_USER_IDS: [],
    WHITELIST_ROLE_IDS: [
      "YOUR_DISCORD_ID", // Role: Staff | Owner ↫
      "YOUR_DISCORD_ID", // Role: Staff | Founder ↫
      "YOUR_DISCORD_ID", // Role: Staff | 𝐒𝐭𝐚𝐟𝐟 𝐌ａｎａ𝐠𝐞𝐫
      "YOUR_DISCORD_ID", // Role: Staff | 𝐀𝐬ｓｉｓｔａｎｔ 𝐒𝐭ａ𝐟𝐟 𝐌ａｎａｇ𝐞𝐫
    ],
    WHITELIST_ROLE_ID: null,
    ROLE_LOG_CHANNEL_ID: "YOUR_DISCORD_ID, ",
    CHANNEL_LOG_CHANNEL_ID: "YOUR_DISCORD_ID", // ضع هنا معرّف القناة المطابقة في سيرفرك (Channel ID)
  },
  ANTI_SPAM: {
    THRESHOLD: 5,
    INTERVAL: 5000,
    MUTE_DURATION: 300000,
  },
  PROTECTION: {
    ENABLED: true,
    DEBUG: true,
    MUTE_ROLE_ID: "YOUR_DISCORD_ID", // Role: Mute Role
    MUTE_DURATION_MINUTES: 15,
    PROTECTION_LOG_CHANNEL_ID: "YOUR_DISCORD_ID", // ضع هنا معرّف القناة المطابقة في سيرفرك (Channel ID)
    MUTE_LOG_CHANNEL_ID: "YOUR_DISCORD_ID", // ضع هنا معرّف القناة المطابقة في سيرفرك (Channel ID)
    MESSAGES: {
      DOT_SPAM_DM:
        "⚠️ **تنبيه من سيرفر {SERVER_NAME}:**\nيُمنع التنقيط أو إرسال رموز فارغة في الشات العام للحفاظ على نظافة المحادثات. نرجو التزامك بالقوانين.",
      MUTE_DM_TITLE: "⚠️ تم إسكاتك مؤقتاً في سيرفر {SERVER_NAME}",
      MUTE_DM_DESCRIPTION:
        "نظام الحماية رصد استخدامك لكلمة ممنوعة في الشات العام.\n\n**الكلمة المرصودة:** ||{WORD}||\n**مدة العقوبة:** {DURATION} دقيقة (سيتم فك الإسكات تلقائياً)\n**رقم المخالفة:** {VIOLATION_COUNT}\n\n⚠️ **تحذير:** تكرار المخالفة يضاعف المدة كل مرة.",
      UNMUTE_DM_TITLE: "✅ تم فك [الإسكات]",
      UNMUTE_DM_DESCRIPTION:
        "تم فك الإسكات عنك تلقائياً في سيرفر **{SERVER_NAME}**.\n\n⚠️ **تحذير:** الرجاء الالتزام بقوانين السيرفر وعدم استخدام الكلمات الممنوعة.",
      LOG_TITLE: "🔴 ميوت تلقائي - كلمة ممنوعة",
      LOG_DESCRIPTION:
        "**حالة المخالفة:** تم إعطاء ميوت تلقائي ({DURATION} دقيقة) - المخالفة #{VIOLATION_COUNT}\n\n**👤 اللاعب المخالف:** {USER} ({USER_TAG})\n**🆔 ID:** {USER_ID}\n\n**📝 الرسالة الأصلية المحذوفة:**\n```{MESSAGE}```\n\n**🛑 الكلمة الممنوعة:** ||{WORD}||\n**📍 الروم:** {CHANNEL} ({CHANNEL_NAME})\n**⏰ الوقت:** <t:{TIMESTAMP}:F>",
    },
    ANTI_SPAM: {
      ENABLED: true,
    },
    ANTI_LINKS: {
      ENABLED: true,
    },
    ANTI_INVITES: {
      ENABLED: true,
    },
  },
  PROTECTED_ROLES: {
    ROLES: [],
  },
  WHITELIST: {
    USERS: [],
    ROLES: [],
  },
};
