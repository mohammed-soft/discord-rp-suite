/**
 * ============================================================
 * [إعدادات قابلة للتعديل السريع | Quick Configuration]
 * - استبدل كل "YOUR_DISCORD_ID" بمعرّف القناة أو الرتبة أو الفئة في سيرفرك.
 * - يمكنك أيضاً ضبط المعرّفات تلقائياً عبر أمر /setup أو لوحة التحكم الويب.
 * ============================================================
 */
/**
 * 💬 Welcome Config
 * Updated automatically via Web Dashboard
 */

module.exports = {
  WELCOME_IMAGE: {
    width: 1024,
    height: 410,
    avatarX: 656,
    avatarY: 204,
    avatarRadius: 57,
    usernameColor: "#5C623C",
    backgroundPath: "LCRP-WELCOME.png",
  },
  WELCOME_MESSAGES: {
    FIRST_JOIN: {
      message:
        "## Welcome to Discord RP Suite\n> **We're thrilled to have you here! Stay connected, explore our community\n> and never miss any updates or announcements.✨**\n\n> **يسعدنا انضمامكم إلينا! ابقوا على تواصل، واستكشفوا مجتمعنا**\n>  **ولا تفوتوا أي تحديثات أو إعلانات.✨**",
    },
    SECOND_JOIN: {
      message:
        "## Welcome to Discord RP Suite\n> **We're thrilled to have you here! Stay connected, explore our community\n> and never miss any updates or announcements.✨**\n\n> **يسعدنا انضمامكم إلينا! ابقوا على تواصل، واستكشفوا مجتمعنا**\n>  **ولا تفوتوا أي تحديثات أو إعلانات.✨**",
    },
    MULTIPLE_JOINS: {
      message:
        "## Welcome to Discord RP Suite\n> **We're thrilled to have you here! Stay connected, explore our community\n> and never miss any updates or announcements.✨**\n\n> **يسعدنا انضمامكم إلينا! ابقوا على تواصل، واستكشفوا مجتمعنا**\n>  **ولا تفوتوا أي تحديثات أو إعلانات.✨**",
    },
  },
  ENABLED: true,
  CHANNEL_ID: "",
  MESSAGE: "مرحباً {user} في سيرفر {server}!",
  TITLE: "👋 مرحباً بك في السيرفر الرسمي",
  COLOR: "#5C623C",
  FOOTER: "Discord RP Suite",
  AUTO_ROLE_ID: "YOUR_DISCORD_ID", // Role: Citizen / Auto-Role
  ENABLE_IMAGE: false,
  IMAGE_BACKGROUND: "",
  IMAGE_TEXT: "Welcome {username}",
  MENTION: "",
  ENABLED_LEAVE: true,
  LEAVE_CHANNEL_ID: "YOUR_DISCORD_ID", // ضع هنا معرّف القناة المطابقة في سيرفرك (Channel ID)
  LEAVE_MESSAGE: "👋 {user} غادر السيرفر",
  LEAVE_TITLE: "👋 مغادرة عضو",
  LEAVE_COLOR: "#b9eff0",
  LEAVE_FOOTER: "لوق المغادرة",
  BOT_AUTO_ROLE_ID: "",
  message: "أهلاً بك في سيرفرنا {user}!",
};
