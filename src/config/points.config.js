/**
 * ============================================================
 * [إعدادات قابلة للتعديل السريع | Quick Configuration]
 * - استبدل كل "YOUR_DISCORD_ID" بمعرّف القناة أو الرتبة أو الفئة في سيرفرك.
 * - يمكنك أيضاً ضبط المعرّفات تلقائياً عبر أمر /setup أو لوحة التحكم الويب.
 * ============================================================
 */
/**
 * ══════════════════════════════════════════════════════════════════════════
 * 🌟 RP COMMUNITY - نظام النقاط والإنذارات (Points & Strikes Config)
 * ══════════════════════════════════════════════════════════════════════════
 */

module.exports = {
  // ─────────────────────────────────────────────────────────
  // 🌟 نظام النقاط الموحد (Unified Points System)
  // ─────────────────────────────────────────────────────────
  POINTS_SYSTEM: {
    GOOD_RATING_POINTS: 1,

    DASHBOARD: {
      BAN: 5,
      TEMP_BAN: 3,
      BLACKLIST: 10,
      UNBLACKLIST: 2,
      WARN: 2,
      UNBAN: 1,
      UNWARN: 1,
    },

    VOICE_DONE: 1,
    MINUTES_PER_POINT: 15,

    APP_ACCEPT: 2,
    APP_REJECT: 1,

    TICKET_CLAIM: 2,
    ADMIN_TICKET_POINTS: 10,
    TICKET_CLOSE: 3,
    QUICK_REPLY: 1,

    VOICE_PULL: 3,

    ACTIVATION_ACCEPT: 2,
    ACTIVATION_REJECT: 2,
    ACTIVATION_FAIL: 1,
    ACTIVATION_PASS: 3,

    USER_WARNING: 3,
    USER_BAN: 7,
    USER_NOTE: 1,

    SUGGESTION_REVIEW: 0,
    FEEDBACK_REPLY: 0,
    FEEDBACK_RATING: 0,

    CALLUP_PLAYER: 2,
    CALLUP_ARRIVED: 0,
    CALLUP_END: 3,

    WEEKLY_TARGET: 30,

    POINTS_COMMAND_USE_STAFF_ROLES: true,

    RATING_POINTS: {
      1: -1,
      2: 0,
      3: 1,
      4: 1,
      5: 2,
    },

    HR: {
      PER_ACTION: 3,
      VACATION_AUTO_END: 3,
    },
  },

  // ══════════════════════════════════════════════════════════════════════════
  // ⚠️ نظام الإنذارات (Strikes System)
  // ══════════════════════════════════════════════════════════════════════════
  STRIKES_SYSTEM: {
    MAX_STRIKES: 3,
    AUTO_REMOVE_THRESHOLD: 60,
    FREEZE_EMOJI: "🚫",
    STRIKE_EMOJI: "⚠️",
  },
};
