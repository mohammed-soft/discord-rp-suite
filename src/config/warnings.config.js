/**
 * ============================================================
 * [Quick Configuration]
 * - Replace every "YOUR_DISCORD_ID" with your server's Channel, Role, or Category ID.
 * - You can also bind IDs automatically via /setup or the Web Dashboard.
 * ============================================================
 */
/**
 * ══════════════════════════════════════════════════════════════════════════
 * ⚠️ RP COMMUNITY - نظام التحذيرات (Warnings Config)
 * ══════════════════════════════════════════════════════════════════════════
 */

module.exports = {
  WARNING_SYSTEM: {
    ENABLED: true,

    // 👤 رتب تحذيرات الأعضاء واللاعبين (Player Warning Roles)
    WARNING_ROLES: {
      1: "YOUR_DISCORD_ID", // Warn 1 (إنذار 1 لاعبين)
      2: "YOUR_DISCORD_ID", // Warn 2 (إنذار 2 لاعبين)
      3: "YOUR_DISCORD_ID", // Warn 3 (إنذار 3 لاعبين)
    },

    // 👮 رتب تحذيرات الإدارة (Staff Warning Roles)
    STAFF_WARNING_ROLES: {
      1: "YOUR_DISCORD_ID", // Warn Staff 1 (إنذار 1 إداريين)
      2: "YOUR_DISCORD_ID", // Warn Staff 2 (إنذار 2 إداريين)
      3: "YOUR_DISCORD_ID", // Warn Staff 3 (إنذار 3 إداريين)
    },

    EXPIRY: {
      1: "7d",
      2: "14d",
      3: "21d",
      4: "30d",
      5: "60d",
    },

    MAX_WARNINGS: 3,
    PUNISHMENT_ROLE_ID: "YOUR_DISCORD_ID", // Reactivation Role (رتبة إعادة التفعيل)

    CHECK_INTERVAL: "1m",

    LOG_CHANNEL_ID: "YOUR_DISCORD_ID", // Replace with your Discord Channel ID
  },
};
