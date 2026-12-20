/**
 * ============================================================
 * [إعدادات قابلة للتعديل السريع | Quick Configuration]
 * - استبدل كل "YOUR_DISCORD_ID" بمعرّف القناة أو الرتبة أو الفئة في سيرفرك.
 * - يمكنك أيضاً ضبط المعرّفات تلقائياً عبر أمر /setup أو لوحة التحكم الويب.
 * ============================================================
 */
/**
 * ══════════════════════════════════════════════════════════════════════════
 * 👑 RP COMMUNITY - ملف الإعدادات المركزي
 * ══════════════════════════════════════════════════════════════════════════
 * جميع الإعدادات موزعة على ملفات منفصلة ويتم تجميعها هنا
 * ══════════════════════════════════════════════════════════════════════════
 */

const { ENV, DATABASE } = require("./env");
const QUICK_REPLIES_TEMPLATES = require("./quickReplies.templates");
const {
  ALL_STAFF_ROLES,
  MANAGE_ADMIN_ALLOWED_ROLE_IDS,
} = require("./constants");

// ─── استيراد ملفات الإعدادات المنفصلة ────────────────────────────────────
const channelsConfig = require("./channels.config");
const pointsConfig = require("./points.config");
const protectionConfig = require("./protection.config");
const welcomeConfig = require("./welcome.config");
const warningsConfig = require("./warnings.config");
const auditConfig = require("./audit.config");
const voiceConfig = require("./voice.config");
const activationConfig = require("./activation.config");
const banConfig = require("./ban.config");
const emojisConfig = require("./emojis.config");
const ticketsConfig = require("./tickets.config");
const staffMgmtConfig = require("./staffManagement.config");
const colorsConfig = require("./colors.config");
const valuesConfig = require("./values.config");
const announcementsConfig = require("./announcements.config");
const hrDashboardConfig = require("./hrDashboard.config");

const CONFIG = {
  // ══════════════════════════════════════════════════════════════════════════
  // 🎨 نظام الألوان الموحد (Unified Color System)
  // ══════════════════════════════════════════════════════════════════════════
  COLORS: {
    PRIMARY: "#5C623C",
    SECONDARY: "#5C623C",
    SUCCESS: "#5C623C", // كان أخضر
    ERROR: "#5C623C", // كان أحمر
    WARNING: "#5C623C", // كان برتقالي
    INFO: "#5C623C", // كان أزرق
    TICKET: "#5C623C",
    STAFF: "#5C623C", // كان بنفسجي
    MODERATION: "#5C623C", // كان أحمر
    ACTIVATION: "#5C623C", // كان أزرق غامق
    FEEDBACK: "#5C623C",
    SUGGESTION: "#5C623C",
    ACCEPT: "#5C623C",
    REJECT: "#5C623C",
    PENDING: "#5C623C",
    NEUTRAL: "#5C623C", // (اختياري) تركته رمادي، إذا تبيه يتغير استبدله بـ #5C623C
    ANTI_LINK: "#5C623C",
    ANTI_SPAM: "#5C623C",
    AUTO_MUTE: "#5C623C",
    BAN: "#5C623C",
    TEMP_BAN: "#5C623C",
    UNBAN: "#5C623C",
    WARN: "#5C623C",
    BLACKLIST: "#5C623C",
    WELCOME: "#5C623C",
    LEAVE: "#5C623C",
    CALLUP: "#5C623C",
    DM_FIRST_JOIN: "#5C623C",
    DM_SECOND_JOIN: "#5C623C",
    DM_MULTIPLE_JOINS: "#5C623C",
    DM_EMBED: "#5C623C",
  },

  // Extended colors (convenience aliases for complex scenarios)
  COLOR_EXTENDED: colorsConfig,

  // ══════════════════════════════════════════════════════════════════════════
  // 🔑 إعدادات البوت الأساسية
  // ══════════════════════════════════════════════════════════════════════════
  TOKEN: ENV.TOKEN,
  OWNER_ID: ENV.OWNER_ID || ["YOUR_DISCORD_ID", "YOUR_DISCORD_ID"], // Role: Staff | Owner ↫ | Role: Staff | Founder ↫
  CLIENT_ID: ENV.CLIENT_ID,
  SERVER_NAME: ENV.SERVER_NAME,

  // ─── القنوات والسجلات ────────────────────────────────────────────────────
  ...channelsConfig,

  // ══════════════════════════════════════════════════════════════════════════
  // 📝 نظام الملاحظات
  // ══════════════════════════════════════════════════════════════════════════
  NOTE_SYSTEM: {
    ENABLED: true,
    LOG_CHANNEL_ID: channelsConfig.CHANNELS.NOTES_LOG || "YOUR_DISCORD_ID", // ضع هنا معرّف القناة المطابقة في سيرفرك (Channel ID)
  },

  // ══════════════════════════════════════════════════════════════════════════
  // 🗑️ أمر /clear
  // ══════════════════════════════════════════════════════════════════════════
  CLEAR_COMMAND: {
    ENABLED: true,
    LOG_CHANNEL_ID: channelsConfig.CHANNELS.CLEAR_LOG || "YOUR_DISCORD_ID", // ضع هنا معرّف القناة المطابقة في سيرفرك (Channel ID)
  },

  // ══════════════════════════════════════════════════════════════════════════
  // 👔 أمر /hire
  // ══════════════════════════════════════════════════════════════════════════
  HIRE_COMMAND: {
    ENABLED: true,
    LOG_CHANNEL_ID: channelsConfig.CHANNELS.HIRE_LOG || "YOUR_DISCORD_ID", // ضع هنا معرّف القناة المطابقة في سيرفرك (Channel ID)
  },

  // ══════════════════════════════════════════════════════════════════════════
  // 👨‍💼 /manage_admin
  // ══════════════════════════════════════════════════════════════════════════
  MANAGE_ADMIN: {
    ENABLED: true,
    LOG_CHANNEL_ID:
      channelsConfig.CHANNELS.MANAGE_ADMIN_LOG || "YOUR_DISCORD_ID", // ضع هنا معرّف القناة المطابقة في سيرفرك (Channel ID)
    ALLOWED_ROLE_IDS: MANAGE_ADMIN_ALLOWED_ROLE_IDS,
  },

  // ─── نظام النقاط والإنذارات ──────────────────────────────────────────────
  ...pointsConfig,

  // ══════════════════════════════════════════════════════════════════════════
  // 👑 رتبة الأونر
  // ══════════════════════════════════════════════════════════════════════════
  OWNER_ROLE_ID: ["YOUR_DISCORD_ID", "YOUR_DISCORD_ID"], // Role: Staff | Founder ↫ | Role: Staff | Owner ↫
  MANAGEMENT_ROLE_ID: [
    "YOUR_DISCORD_ID", // Role: Staff | Management
    "YOUR_DISCORD_ID", // Role: Out of Service
    "YOUR_DISCORD_ID", // Role: Staff | High Management
    "YOUR_DISCORD_ID", // Role: Staff | 𝐀𝐬ｓｉｓｔａｎｔ 𝐒𝐭ａ𝐟𝐟 𝐌ａｎａｇ𝐞𝐫
    "YOUR_DISCORD_ID", // Role: Staff | High Management
  ],

  ADMIN_DASHBOARD: {
    ENABLED: true,
    CHANNEL_ID:
      channelsConfig.CHANNELS.ADMIN_DASHBOARD_CHANNEL || "YOUR_DISCORD_ID", // ضع هنا معرّف القناة المطابقة في سيرفرك (Channel ID)
    MESSAGE_ID: "",
    BUTTON_PERMISSIONS: {
      BAN: [],
      TEMP_BAN: [],
      BLACKLIST: [],
      WARN: [],
      UNBAN: [],
      UNBLACKLIST: [],
      UNWARN: [],
    },
  },

  WHITELIST_ROLE_ID: [
    "YOUR_DISCORD_ID", // Role: Staff | Owner ↫
    "YOUR_DISCORD_ID", // Role: Staff | Founder ↫
    "YOUR_DISCORD_ID", // Role: Staff | 𝐒𝐭𝐚𝐟𝐟 𝐌ａｎａ𝐠𝐞𝐫
  ],
  note: { enabled: true, roles: ALL_STAFF_ROLES },

  // ─── نظام التفعيل والاختبار ───────────────────────────────────────────────
  ...activationConfig,

  // ══════════════════════════════════════════════════════════════════════════
  // 👻 نظام المنشن الوهمي
  // ══════════════════════════════════════════════════════════════════════════
  Community_PING_SYSTEM: {
    PUNISHMENT_ROLE_ID: "YOUR_DISCORD_ID", // Role: Mute Role
  },

  // ─── طلبات الطاقم ────────────────────────────────────────────────────────
  STAFF_REQUESTS: staffMgmtConfig.STAFF_REQUESTS,

  // ══════════════════════════════════════════════════════════════════════════
  // 🎭 نظام الرتب والاسترجاع
  // ══════════════════════════════════════════════════════════════════════════
  ROLES: {
    RESTORE_ROLES: [
      "YOUR_DISCORD_ID", // Reactivation Role (رتبة إعادة التفعيل)
      "YOUR_DISCORD_ID", // Visitor Role (رتبة الزائر)
      "YOUR_DISCORD_ID", // Rejected Role (رتبة المرفوض)
      "YOUR_DISCORD_ID", // Strict Ban / Blacklist Role (رتبة البلاك ليست / باند مشدد)
      "YOUR_DISCORD_ID", // Warn 1 (إنذار 1 لاعبين)
      "YOUR_DISCORD_ID", // Warn 2 (إنذار 2 لاعبين)
      "YOUR_DISCORD_ID", // Warn 3 (إنذار 3 لاعبين)
      "YOUR_DISCORD_ID", // Temp Ban Role (رتبة الباند المؤقت)
      "YOUR_DISCORD_ID", // Reviewable Ban Role (رتبة باند قابلة للمراجعة)
      "YOUR_DISCORD_ID", // Permanent Ban Role (رتبة الباند النهائي)
      "YOUR_DISCORD_ID", // Role: Callup Role
      "YOUR_DISCORD_ID", // Role: Mute Role
      "YOUR_DISCORD_ID", // Role: Citizen / Auto-Role
    ].filter((id) => id !== ""),
    VISITOR_ROLE_ID: "YOUR_DISCORD_ID", // Visitor Role (رتبة الزائر)
    CITIZEN_ROLE_ID: "YOUR_DISCORD_ID", // Role: Citizen / Auto-Role
    REJECT_ROLE_ID: "YOUR_DISCORD_ID", // Rejected Role (رتبة المرفوض)
    REACTIVATION_ROLE_ID: "YOUR_DISCORD_ID", // Reactivation Role (رتبة إعادة التفعيل)
    AUTOROLE_ID: "YOUR_DISCORD_ID", // Role: Citizen / Auto-Role
    SAVE_ALL_ROLES: false,
    AUTO_RESTORE: true,
    NOTIFY_ON_RESTORE: true,
    RESTORE_MESSAGE: "✅ تم استرجاع رتبك السابقة بنجاح!",
  },

  // ─── الحماية والأمان ──────────────────────────────────────────────────────
  ...protectionConfig,

  // ══════════════════════════════════════════════════════════════════════════
  // 🗄️ قاعدة البيانات
  // ══════════════════════════════════════════════════════════════════════════
  DB: DATABASE,

  // ─── الترحيب ─────────────────────────────────────────────────────────────
  ...welcomeConfig,

  // ══════════════════════════════════════════════════════════════════════════
  // 🎮 حالة البوت
  // ══════════════════════════════════════════════════════════════════════════
  BOT_ACTIVITY: {
    text: "Discord RP Suite",
    type: "COMMUNITY Bot © All Rights Reserved",
  },

  // ─── نظام التذاكر ────────────────────────────────────────────────────────
  ...ticketsConfig,

  // ══════════════════════════════════════════════════════════════════════════
  // 💡 نظام الاقتراحات
  // ══════════════════════════════════════════════════════════════════════════
  SUGGESTIONS: {
    ENABLED: true,
    MESSAGES: {
      PANEL_TITLE: "💡 نظام الاقتراحات",
      PANEL_DESCRIPTION:
        "**هل لديك فكرة لتطوير السيرفر؟**\n\n" +
        "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n" +
        "📝 اضغط على الزر أدناه لتقديم اقتراحك\n" +
        "👥 سيتم مراجعته من قبل الإدارة\n" +
        "💬 يمكنك مناقشته في الثريد\n\n" +
        "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━",
      BUTTON_LABEL: "📝 تقديم اقتراح",
      MODAL_TITLE: "تقديم اقتراح",
      MODAL_LABEL: "اكتب اقتراحك هنا",
      MODAL_PLACEHOLDER: "اشرح اقتراحك بالتفصيل...",
      SUCCESS: "✅ **تم إرسال اقتراحك بنجاح!**\nيمكنك متابعة النقاش في الثريد.",
      THREAD_NAME: "💬 نقاش اقتراح | {username}",
    },
  },

  // ─── التدقيق الأسبوعي ────────────────────────────────────────────────────
  ...auditConfig,

  // ─── الصوت والاستدعاء ────────────────────────────────────────────────────
  ...voiceConfig,

  // ══════════════════════════════════════════════════════════════════════════
  // ⚡ الردود السريعة
  // ══════════════════════════════════════════════════════════════════════════
  QUICK_REPLIES: QUICK_REPLIES_TEMPLATES,
  QUICK_REPLIES_COMMAND_ROLE_IDS:
    staffMgmtConfig.QUICK_REPLIES_COMMAND_ROLE_IDS,

  // ══════════════════════════════════════════════════════════════════════════
  // 🔄 فتح السيرفر التلقائي
  // ══════════════════════════════════════════════════════════════════════════
  AUTO_SERVER_OPEN: {
    ENABLED: true, // تفعيل/تعطيل النظام
    MESSAGE: `"**The Server is Now Live!**
    للانضمام، انقر على الزر أعلاه وانضم إلى مجتمعٍ شيّق مليءٍ بالمغامرات الرائعة واللحظات الممتعة!
    To join, simply click the button below and be part of an exciting community filled with great adventures and fun moments!"`,
    INTERVAL_HOURS: 6, // كل كم ساعة يرسل الرسالة
    SEND_AT_HOURS: [6, 15, 21, 0], // الساعات المحددة للإرسال (24 ساعة)
    COLOR: "#5C623C",
    USE_SPECIFIC_TIMES: true, // استخدام أوقات محددة بدلاً من الفترة
    CHANNEL_ID: "YOUR_DISCORD_ID", // ضع هنا معرّف القناة المطابقة في سيرفرك (Channel ID)
    USE_EMBED: true,
  },

  // ─── الحظر ───────────────────────────────────────────────────────────────
  ...banConfig,

  // ─── التحذيرات ───────────────────────────────────────────────────────────
  ...warningsConfig,

  // ─── إدارة الطاقم ────────────────────────────────────────────────────────
  STAFF_APPLICATION: staffMgmtConfig.STAFF_APPLICATION,
  STAFF_MANAGEMENT: staffMgmtConfig.STAFF_MANAGEMENT,
  PARDON_PERMISSIONS: staffMgmtConfig.PARDON_PERMISSIONS,
  COMMAND_PERMISSIONS: staffMgmtConfig.COMMAND_PERMISSIONS,

  // ══════════════════════════════════════════════════════════════════════════
  // 📡 نظام ستاتس السيرفر
  // ══════════════════════════════════════════════════════════════════════════
  SERVER_STATUS_EMBED: {
    ENABLED: false,
    CHANNEL_ID: "YOUR_DISCORD_ID", // ضع هنا معرّف القناة المطابقة في سيرفرك (Channel ID)
    MENTION: "@everyone", // من تنشر له الرسالة (اتركه فارغ للعدم)
    TITLE: "The Server is Now Live!", // عنوان الإمبد

    DESCRIPTION_AR:
      "**مرحباً بك في سيرفر Discord RP Suite انضم إلى مجتمع مثير مليء بالمغامرات والتجارب الممتعة. اضغط على الزر أعلاه للانضمام الآن!**",
    DESCRIPTION_EN:
      "**To join, simply click the button below and be part of an exciting community filled with great adventures and fun moments !**",
    FOOTER: "Discord RP Suite © All Rights Reserved",
    COLOR: "#5C623C", // نفس لون السيرفر
    // ⚠️ IMPORTANT: جميع الروابط يجب أن تبدأ بـ https:// أو http://
    // ⚠️ جميع الروابط مطلوبة ولا يمكن أن تكون فارغة
    // ⚠️ إذا كنت لا تملك رابطاً، اترك الزر بأكمله أو أضف رابطاً صالحاً
    BUTTONS: [
      {
        label: "Join Server",
        emoji: "✨",
        url: "https://cfx.re/join/YOUR_SERVER_CODE", // ← ضع رابط الإنفايت هنا
        style: "Link",
      },
      {
        label: "Website",
        emoji: "✨",
        url: "https://example.com/store", // ← ضع رابط الموقع هنا
        style: "Link",
      },
      {
        label: "Queue",
        emoji: "✨",
        url: "https://cfx.re/join/YOUR_SERVER_CODE", // ← ضع رابط الطابور هنا
        style: "Link",
      },
    ],
  },

  // ─── الإيموجيات ──────────────────────────────────────────────────────────
  ...emojisConfig,

  // ─── نظام الإعلانات ──────────────────────────────────────────────────────
  ...announcementsConfig,

  // ─── لوحة الموارد البشرية ────────────────────────────────────────────────
  ...hrDashboardConfig,

  // ─── نظام الكويز ───────────────────────────────────────────────────────────
  QUIZ: {
    ENABLED: true,
    CHANNEL_ID: channelsConfig.CHANNELS?.QUIZ_CHANNEL || "",
    QUESTIONS: [
      {
        question: "ما هو اسم السيرفر؟",
        options: ["Discord RP Suite", "RP Community", "FiveM", "GTA"],
        correct: 0,
        points: 5,
      },
      {
        question: "كم عدد الرتب الأساسية؟",
        options: ["3", "5", "7", "10"],
        correct: 1,
        points: 10,
      },
    ],
    TIME_LIMIT: 30,
    WINNER_ROLE_ID: "",
    REWARD_POINTS: 10,
  },

  // ─── نظام الاستدعاء ───────────────────────────────────────────────────────
  SUMMON: {
    ENABLED: true,
    CATEGORY_ID: channelsConfig.CHANNELS?.SUMMON_CATEGORY || "",
    SUPPORT_ROLE_ID: channelsConfig.CHANNELS?.SUPPORT_ROLE || "",
    BUTTON_LABEL: "📞 استدعاء المسؤول",
    BUTTON_EMOJI: "📞",
    EMBED_TITLE: "📞 نظام الاستدعاء",
    EMBED_DESCRIPTION: "اضغط على الزر أدناه لاستدعاء مسؤول لمساعدتك",
    EMBED_COLOR: "#5C623C",
    COOLDOWN: 300,
    LOG_CHANNEL_ID: channelsConfig.CHANNELS?.SUMMON_LOG || "",
  },

  // ─── إدارة الطاقم الإداري (Manage Admin) ──────────────────────────────────
  MANAGE_ADMIN: {
    LOG_CHANNEL_ID:
      channelsConfig.CHANNELS?.MANAGE_ADMIN_LOG || "YOUR_DISCORD_ID", // ضع هنا معرّف القناة المطابقة في سيرفرك (Channel ID)
  },

  // ─── نظام الصوت المتقدم ───────────────────────────────────────────────────
  VOICE_ENHANCED: {
    ENABLED: true,
    AUTO_ROOMS: {
      ENABLED: true,
      CATEGORY_ID: channelsConfig.CHANNELS?.AUTO_ROOMS_CATEGORY || "",
      CHANNEL_ID: channelsConfig.CHANNELS?.AUTO_ROOMS_CHANNEL || "",
      CHANNEL_NAME: "🔊 {user}'s Room",
      USER_LIMIT: 10,
    },
    VOICE_LOGS: {
      ENABLED: true,
      CHANNEL_ID: channelsConfig.CHANNELS?.VOICE_LOG_CHANNEL || "",
      JOIN_MESSAGE: "📥 {user} دخل روم {channel}",
      LEAVE_MESSAGE: "📤 {user} خرج من روم {channel}",
      MOVE_MESSAGE: "🔄 {user} انتقل من {old} إلى {new}",
    },
    VOICE_ACTIVATION: {
      ENABLED: true,
      WAITING_VC_ID: channelsConfig.CHANNELS?.VOICE_WAITING_VC || "",
      ACTIVATION_VC_ID: channelsConfig.CHANNELS?.VOICE_ACTIVATION_VC || "",
      SUPPORT_ROLE_ID: channelsConfig.CHANNELS?.VOICE_SUPPORT_ROLE || "",
    },
  },

  // ─── نظام التحذيرات المتقدم ──────────────────────────────────────────────
  WARNINGS_ENHANCED: {
    ENABLED: true,
    MAX_WARNINGS: 3,
    WARN_ACTION: "MUTE",
    MUTE_ROLE_ID: channelsConfig.CHANNELS?.MUTE_ROLE || "",
    MUTE_DURATION: 3600000,
    LOG_CHANNEL_ID: channelsConfig.CHANNELS?.WARNINGS_LOG || "",
    WARN_REASON_REQUIRED: true,
    AUTO_WARN_EXPIRY: 2592000000,
    DM_WARNING: true,
    DM_MESSAGE:
      "⚠️ لقد تلقيت تحذيراً في السيرفر.\n\nالسبب: {reason}\nعدد التحذيرات: {count}/{max}",
  },

  // ─── ألوان متقدمة وقيم ───────────────────────────────────────────────────
  COLOR_EXTENDED: colorsConfig,
  VALUES_EXTENDED: valuesConfig,
};

module.exports = CONFIG;
