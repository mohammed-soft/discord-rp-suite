/**
 * ============================================================
 * [Quick Configuration]
 * - Replace every "YOUR_DISCORD_ID" with your server's Channel, Role, or Category ID.
 * - You can also bind IDs automatically via /setup or the Web Dashboard.
 * ============================================================
 */
/**
 * ══════════════════════════════════════════════════════════════════════════
 * 📋 RP COMMUNITY - قيم متقدمة (Extended Values Config)
 * URLs, Image Resources, and Other Hardcoded Values
 * ══════════════════════════════════════════════════════════════════════════
 */

module.exports = {
  // ──────────────────────────────────────────────────────────────────────────
  // اسم الخادم (Server Identity)
  // ──────────────────────────────────────────────────────────────────────────

  SERVER_NAME: "Discord RP Suite",
  SERVER_ABBREVIATION: "0LC",

  // ──────────────────────────────────────────────────────────────────────────
  // روابط الخادم (Server Links)
  // ──────────────────────────────────────────────────────────────────────────

  SERVER_LINKS: {
    DISCORD: "",
    WEBSITE: "",
    QUEUE: "",
    CFX: "",
  },
  // ──────────────────────────────────────────────────────────────────────────
  // أوقات الفتح التلقائية (Automatic Open Times)
  // ──────────────────────────────────────────────────────────────────────────

  OPEN_TIMES: ["06:00", "15:00", "21:00"], // 6:00 صباحًا، 3:00 مساءً، 9:00 مساءً
  // ──────────────────────────────────────────────────────────────────────────
  // صور و رموز (Images & Icons)
  // ──────────────────────────────────────────────────────────────────────────

  IMAGES: {
    WELCOME_BANNER: "",
    QUIZ_THUMBNAIL: "",
    TICKET_ICON: "",
    DRIVE_ICON: "",
  },

  // ──────────────────────────────────────────────────────────────────────────
  // مثيلات / معرفات محجوزة (Reserved IDs - Usually not used in production)
  // ──────────────────────────────────────────────────────────────────────────

  // NOTE: Developer/owner IDs should be in environment variables, not config
  // Example: Use process.env.OWNER_ID instead of hardcoding
  RESERVED: {
    EXAMPLE_USER_ID: "YOUR_DISCORD_ID", // For examples/docs only
  },

  // ──────────────────────────────────────────────────────────────────────────
  // غيرها (Other Hardcoded Values)
  // ──────────────────────────────────────────────────────────────────────────

  PLACEHOLDER: {
    USER_ID_PATTERN: "YOUR_DISCORD_ID", // For form placeholders
  },
};
