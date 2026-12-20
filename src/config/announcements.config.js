/**
 * ============================================================
 * [إعدادات قابلة للتعديل السريع | Quick Configuration]
 * - استبدل كل "YOUR_DISCORD_ID" بمعرّف القناة أو الرتبة أو الفئة في سيرفرك.
 * - يمكنك أيضاً ضبط المعرّفات تلقائياً عبر أمر /setup أو لوحة التحكم الويب.
 * ============================================================
 */
/**
 * 📢 Announcements & Maintenance Config
 * Updated automatically via Web Dashboard
 */

module.exports = {
  ANNOUNCEMENTS: {
    ENABLED: false,
    DEFAULT_OPEN_ANNOUNCEMENT: {
      TITLE: "The Server is Now Live!",
      MESSAGE_AR:
        "**مرحباً بك في سيرفر Discord RP Suite انضم إلى مجتمع مثير مليء بالمغامرات والتجارب الممتعة. اضغط على الزر أدناه للانضمام الآن!**",
      MESSAGE_EN:
        "**To join, simply click the button below and be part of an exciting community filled with great adventures and fun moments !**",
      MENTION: "@everyone",
      COLOR: "#5C623C",
    },
    DEFAULT_CLOSE_ANNOUNCEMENT: {
      TITLE: "The Server is Now Closed!",
      MESSAGE_AR: "**تم إغلاق سيرفر Discord RP Suite حالياً.**",
      MENTION: "@everyone",
      COLOR: "#8B0000",
    },
    AUTO_SEND: {
      ENABLED: false,
      TIMES: ["15:00", "21:00"],
      DELETE_PREVIOUS: true,
    },
    DEFAULT_CHANNEL_ID: "YOUR_DISCORD_ID", // ضع هنا معرّف القناة المطابقة في سيرفرك (Channel ID)
    LAST_MESSAGE_ID: null,
    COLOR: "#5C623C",
    SUCCESS_COLOR: "#5C623C",
    ERROR_COLOR: "#D32F2F",
  },
  MAINTENANCE: {
    ENABLED: true,
  },
  SERVER_OPEN: {},
  SERVER_OPEN_CHANNEL_ID: "123",
};
