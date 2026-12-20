/**
 * ============================================================
 * [إعدادات قابلة للتعديل السريع | Quick Configuration]
 * - استبدل كل "YOUR_DISCORD_ID" بمعرّف القناة أو الرتبة أو الفئة في سيرفرك.
 * - يمكنك أيضاً ضبط المعرّفات تلقائياً عبر أمر /setup أو لوحة التحكم الويب.
 * ============================================================
 */
/**
 * ══════════════════════════════════════════════════════════════════════════
 * 👥 Discord RP Suite - إدارة الطاقم والصلاحيات (Staff Management Config)
 * ══════════════════════════════════════════════════════════════════════════
 */

const {
  ALL_STAFF_ROLES,
  HR_RESPONSIBILITY_ROLE_IDS,
  MANAGE_ADMIN_ALLOWED_ROLE_IDS,
} = require("./constants");

module.exports = {
  // ══════════════════════════════════════════════════════════════════════════
  // 🏖️ نظام طلبات الإجازات والاستقالات (Staff Requests System)
  // ══════════════════════════════════════════════════════════════════════════
  STAFF_REQUESTS: {
    APPROVER_ROLE_ID: [
      "YOUR_DISCORD_ID", // Role: Staff | 𝐒𝐭𝐚𝐟𝐟 𝐌ａｎａｇ𝐞ｒ
      "YOUR_DISCORD_ID", // Role: Staff | 𝐀𝐬ｓｉｓｔａｎｔ 𝐒𝐭ａｆ𝐟 𝐌ａｎａｇ𝐞ｒ
    ],
    AUTO_HR_NOTIFY: true,
  },

  // ══════════════════════════════════════════════════════════════════════════
  // 📝 نظام التوظيف الإداري (Staff Application System)
  // ══════════════════════════════════════════════════════════════════════════
  STAFF_APPLICATION: {
    ENABLED: true,
    APPLICATION_POINTS: 3,
    MODAL_TITLE: "📋 طلب انضمام للطاقم الإداري",

    PANEL: {
      TITLE: "📝 نموذج التقديم للطاقم الإداري",
      DESCRIPTION: "انقر الزر أدناه لتقديم طلبك للانضمام لفريق الإدارة!",
      COLOR: "#5C623C",
      FOOTER: "Discord RP Suite • 8/31/2026 8:52 AM",
      BUTTON: {
        CUSTOM_ID: "apply_staff",
        LABEL: "تقديم للإدارة",
        EMOJI: "📝",
        STYLE: "Primary",
      },
    },

    APPLICATIONS_CHANNEL_ID: "YOUR_DISCORD_ID", // ضع هنا معرّف القناة المطابقة في سيرفرك (Channel ID)
    HIGH_STAFF_REVIEW_CHANNEL: "YOUR_DISCORD_ID", // ضع هنا معرّف القناة المطابقة في سيرفرك (Channel ID)
    APPLICATION_LOG_CHANNEL: "YOUR_DISCORD_ID", // ضع هنا معرّف القناة المطابقة في سيرفرك (Channel ID)

    WRITTEN_APPLICATION_LOG: {
      ACCEPT_TITLE: "قبول طلب تقديم إدارة ✅",
      REJECT_TITLE: "رفض طلب تقديم إدارة ❌",
      REJECT_COLOR: "#E74C3C",
    },

    APPLICATION_LOG_CHANNELS: {
      MASTER: "YOUR_DISCORD_ID", // ضع هنا معرّف القناة المطابقة في سيرفرك (Channel ID)
      NEW_APPLICATION: "YOUR_DISCORD_ID", // ضع هنا معرّف القناة المطابقة في سيرفرك (Channel ID)
      WRITTEN_DECISION: "YOUR_DISCORD_ID", // ضع هنا معرّف القناة المطابقة في سيرفرك (Channel ID)
      COOLDOWN_CLEAR: "YOUR_DISCORD_ID", // ضع هنا معرّف القناة المطابقة في سيرفرك (Channel ID)
      VOICE_INTERVIEW: "YOUR_DISCORD_ID", // ضع هنا معرّف القناة المطابقة في سيرفرك (Channel ID)
      COMMUNITY_STAFF_INTERVIEW: "YOUR_DISCORD_ID", // ضع هنا معرّف القناة المطابقة في سيرفرك (Channel ID)
    },

    WHITELIST_COUNTS_AS_MEMBER_ONLY: true,

    INTERVIEW_WAITING_VC_ID: "YOUR_DISCORD_ID", // ضع هنا معرّف القناة المطابقة في سيرفرك (Channel ID)
    INTERVIEW_ROOMS: [
      "YOUR_DISCORD_ID", // ضع هنا معرّف القناة المطابقة في سيرفرك (Channel ID)
      "YOUR_DISCORD_ID", // ضع هنا معرّف القناة المطابقة في سيرفرك (Channel ID)
      "YOUR_DISCORD_ID", // ضع هنا معرّف القناة المطابقة في سيرفرك (Channel ID)
    ].filter((id) => id !== ""),

    INTERVIEW_WAITING_ROLE: "YOUR_DISCORD_ID", // Role: مقبول مبدئيًا بالإدارة
    TRIAL_STAFF_ROLE: "YOUR_DISCORD_ID", // Role: Staff | Management

    TRIAL_STAFF_NICKNAME: {
      ENABLED: true,
      PREFIX: "LC",
      SEPARATOR: " | ",
      UPPERCASE_USERNAME: false,
      MAX_LENGTH: 32,
    },

    REJECTED_APPLICANT_ROLE_ID: "YOUR_DISCORD_ID", // Role: غير مقبول في الإدارة
    REJECTED_ROLE_DURATION_DAYS: 5,
    APPLICATION_COOLDOWN_DAYS: 5,
    REJECTED_ROLE_CHECK_INTERVAL: "1h",

    APPLICATION_REVIEW_ROLES: [
      "YOUR_DISCORD_ID", // Role: Staff | 𝐒𝐭𝐚𝐟𝐟 𝐌ａｎａ𝐠𝐞𝐫
      "YOUR_DISCORD_ID", // Role: Staff | 𝐀𝐬ｓｉｓｔａｎｔ 𝐒𝐭ａ𝐟𝐟 𝐌ａｎａｇ𝐞𝐫
      "YOUR_DISCORD_ID", // Role: Staff | High Management
      "YOUR_DISCORD_ID", // Role: Staff | Interview Manager
      "YOUR_DISCORD_ID", // Role: Staff | Assist Interview Manager
      "YOUR_DISCORD_ID", // Role: Staff | Interview
    ].filter((id) => id !== ""),

    INTERVIEW_ADMIN_ROLES: [
      "YOUR_DISCORD_ID", // Role: Staff | 𝐒𝐭𝐚𝐟𝐟 𝐌ａｎａ𝐠𝐞𝐫
      "YOUR_DISCORD_ID", // Role: Staff | 𝐀𝐬ｓｉｓｔａｎｔ 𝐒𝐭ａ𝐟𝐟 𝐌ａｎａｇ𝐞𝐫
      "YOUR_DISCORD_ID", // Role: Staff | High Management
      "YOUR_DISCORD_ID", // Role: Staff | Interview Manager
      "YOUR_DISCORD_ID", // Role: Staff | Assist Interview Manager
      "YOUR_DISCORD_ID", // Role: Staff | Interview
    ].filter((id) => id !== ""),

    INTERVIEW_VOICE: {
      ENABLED: true,
      INTERVIEW_ROOMS: [
        "YOUR_DISCORD_ID", // ضع هنا معرّف القناة المطابقة في سيرفرك (Channel ID)
        "YOUR_DISCORD_ID", // ضع هنا معرّف القناة المطابقة في سيرفرك (Channel ID)
        "YOUR_DISCORD_ID", // ضع هنا معرّف القناة المطابقة في سيرفرك (Channel ID)
      ],
      REVIEWER_ROLES: [
        "YOUR_DISCORD_ID", // Role: Staff | 𝐒𝐭𝐚𝐟𝐟 𝐌ａｎａ𝐠𝐞𝐫
        "YOUR_DISCORD_ID", // Role: Staff | 𝐀𝐬ｓｉｓｔａｎｔ 𝐒𝐭ａ𝐟𝐟 𝐌ａｎａｇ𝐞𝐫
        "YOUR_DISCORD_ID", // Role: Staff | High Management
        "YOUR_DISCORD_ID", // Role: Staff | Interview Manager
        "YOUR_DISCORD_ID", // Role: Staff | Assist Interview Manager
        "YOUR_DISCORD_ID", // Role: Staff | Interview
      ].filter((id) => id !== ""),
      FALLBACK_TEXT_CHANNEL_ID: "",
      LOG_CHANNEL_ID: "YOUR_DISCORD_ID", // ضع هنا معرّف القناة المطابقة في سيرفرك (Channel ID)

      TRIAL_ROLE_ID: "YOUR_DISCORD_ID", // Role: Staff | Management
      ACTIVE_ROLE_ID: "YOUR_DISCORD_ID", // Role: Staff | Active

      ACCEPT_POINTS: 5,
      REJECT_POINTS: 1,
      PING_ADMIN: true,
      ACCEPT_COLOR: 0x2ecc71,
      REJECT_COLOR: 0xe74c3c,
      PANEL_TITLE: "📝 لوحة التحكم — مقابلة التوظيف",
      ACCEPT_LABEL: "✅ قبول كإداري",
      REJECT_LABEL: "❌ رفض المتقدم",
      ACCEPT_MODAL_TITLE: "✅ قبول المتقدم كإداري",
      REJECT_MODAL_TITLE: "❌ رفض المتقدم",
      ACCEPT_DM_TITLE: " مبروك! تم قبولك في الطاقم الإداري",
      FOOTER: "Discord RP Suite — نظام التوظيف",
    },

    MESSAGES: {
      APPLICATION_SUBMITTED:
        "✅ **تم استلام طلبك بنجاح!**\n\n" +
        "سيتم مراجعة طلبك من قبل الإدارة العليا.\n" +
        "في حال القبول، ستحصل على رتبة مؤهل للمقابلة وسيتم التواصل معك.",
      APPLICATION_ACCEPTED:
        " **تهانينا! تم قبول طلبك**\n\n" +
        "تم منحك رتبة مؤهل للمقابلة.\n" +
        " يرجى مراجعة روم التعميمات لتحديد وقت المقابلة .",
      APPLICATION_REJECTED:
        "❌ **نأسف، لم يتم قبول طلبك**\n\n" +
        "السبب: {REASON}\n\n" +
        "يمكنك إعادة التقديم بعد تحسين مهاراتك.",
    },
  },

  // ══════════════════════════════════════════════════════════════════════════
  // 👮 نظام إدارة الطاقم (Staff Management)
  // ══════════════════════════════════════════════════════════════════════════
  STAFF_MANAGEMENT: {
    PROMOTION_REQUESTS_CHANNEL: "YOUR_DISCORD_ID", // Promotion Requests Channel (قناة طلبات الترقية)

    IGNORED_ROLES: [
      "YOUR_DISCORD_ID", // Role: Staff | Founder ↫
      "YOUR_DISCORD_ID", // Role: Staff | Owner ↫
      "YOUR_DISCORD_ID", // Role: Staff | Executive ↫
    ].filter((id) => id !== ""),

    RANKS_HIERARCHY: [
      {
        name: "Staff | Owner ↫",
        roleId: "YOUR_DISCORD_ID", // Role: Staff | Owner ↫
        requiredPoints: 999999999999999,
        weeklyTarget: 0,
        emoji: "",
      },
      {
        name: "Staff | Founder ↫",
        roleId: "YOUR_DISCORD_ID", // Role: Staff | Founder ↫
        requiredPoints: 1000000000,
        weeklyTarget: 0,
        emoji: "",
      },
      {
        name: "Staff | Executive ↫",
        roleId: "YOUR_DISCORD_ID", // Role: Staff | Executive ↫
        requiredPoints: 1000000000,
        weeklyTarget: 0,
        emoji: "",
      },
      {
        name: "Staff | Controller",
        roleId: "YOUR_DISCORD_ID", // Role: Staff | Controller
        requiredPoints: 1000000000,
        weeklyTarget: 0,
        emoji: "",
      },
      {
        name: "Staff | Director",
        roleId: "YOUR_DISCORD_ID", // Role: Staff | Director
        requiredPoints: 1000000000,
        weeklyTarget: 0,
        emoji: "",
      },
      {
        name: "Staff | Console",
        roleId: "YOUR_DISCORD_ID", // Role: Staff | Console
        requiredPoints: 1000000000,
        weeklyTarget: 0,
        emoji: "",
      },
      {
        name: "Staff | Head Admin",
        roleId: "YOUR_DISCORD_ID", // Role: Staff | Head Admin
        requiredPoints: 9999999,
        weeklyTarget: 0,
        emoji: "",
      },
      {
        name: "Staff | Super Admin",
        roleId: "YOUR_DISCORD_ID", // Role: Staff | Super Admin
        requiredPoints: 999999,
        weeklyTarget: 0,
        emoji: "",
      },
      {
        name: "Staff | Admin",
        roleId: "YOUR_DISCORD_ID", // Role: Staff | Admin
        requiredPoints: 35000,
        weeklyTarget: 0,
        emoji: "",
      },
      {
        name: "Staff | Operator",
        roleId: "YOUR_DISCORD_ID", // Role: Staff | Operator
        requiredPoints: 30000,
        weeklyTarget: 60,
        emoji: "",
      },
      {
        name: "Staff | SuperVisor",
        roleId: "YOUR_DISCORD_ID", // Role: Staff | SuperVisor
        requiredPoints: 20000,
        weeklyTarget: 55,
        emoji: "",
      },
      {
        name: "Staff | Expert",
        roleId: "YOUR_DISCORD_ID", // Role: Staff | Expert
        requiredPoints: 16000,
        weeklyTarget: 50,
        emoji: "",
      },
      {
        name: "Staff | Organizer",
        roleId: "YOUR_DISCORD_ID", // Role: Staff | Organizer
        requiredPoints: 12000,
        weeklyTarget: 45,
        emoji: "",
      },
      {
        name: "Staff | Skillfull",
        roleId: "YOUR_DISCORD_ID", // Role: Staff | Skillfull
        requiredPoints: 8000,
        weeklyTarget: 40,
        emoji: "",
      },
      {
        name: "Staff | Skilled",
        roleId: "YOUR_DISCORD_ID", // Role: Staff | Skilled
        requiredPoints: 6000,
        weeklyTarget: 35,
        emoji: "",
      },
      {
        name: "Staff | Trusted",
        roleId: "YOUR_DISCORD_ID", // Role: Staff | Trusted
        requiredPoints: 4000,
        weeklyTarget: 30,
        emoji: "",
      },
      {
        name: "Staff | Senior Trial",
        roleId: "YOUR_DISCORD_ID", // Role: Staff | Senior Trial
        requiredPoints: 3000,
        weeklyTarget: 25,
        emoji: "",
      },
      {
        name: "Staff | Trial",
        roleId: "YOUR_DISCORD_ID", // Role: Staff | Trial
        requiredPoints: 2000,
        weeklyTarget: 20,
        emoji: "",
      },
      {
        name: "Staff | Senior Mod",
        roleId: "YOUR_DISCORD_ID", // Role: Staff | Senior Mod
        requiredPoints: 1250,
        weeklyTarget: 15,
        emoji: "",
      },
      {
        name: "Staff | Mod",
        roleId: "YOUR_DISCORD_ID", // Role: Staff | Mod
        requiredPoints: 750,
        weeklyTarget: 10,
        emoji: "",
      },
      {
        name: "Staff | Trial Mod",
        roleId: "YOUR_DISCORD_ID", // Role: Staff | Trial Mod
        requiredPoints: 300,
        weeklyTarget: 5,
        emoji: "",
      },
      {
        name: "Staff | Support",
        roleId: "YOUR_DISCORD_ID", // Role: Staff | Support
        requiredPoints: 100,
        weeklyTarget: 0,
        emoji: "",
      },
      {
        name: "Staff | Active",
        roleId: "YOUR_DISCORD_ID", // Role: Staff | Active
        requiredPoints: 0,
        weeklyTarget: 0,
        emoji: "",
      },
    ].filter((rank) => rank.roleId !== ""),

    RESPONSIBILITY_ROLE_IDS: HR_RESPONSIBILITY_ROLE_IDS,

    ALL_STAFF_ROLES: [
      "YOUR_DISCORD_ID", // Role: Staff | Dev Director
      "YOUR_DISCORD_ID", // Role: Staff | Automotive Development
      "YOUR_DISCORD_ID", // Role: Staff | Vehicle Dev Director
      "YOUR_DISCORD_ID", // Role: Staff | Car Developer
      "YOUR_DISCORD_ID", // Role: Staff | Development Department
      "YOUR_DISCORD_ID", // Role: Staff | Discord Developer
      "YOUR_DISCORD_ID", // Role: Staff | Designer
      "YOUR_DISCORD_ID", // Role: Staff | Senior Trial
      "YOUR_DISCORD_ID", // Role: Staff | Trial
      "YOUR_DISCORD_ID", // Role: Staff | Senior Mod
      "YOUR_DISCORD_ID", // Role: Staff | Mod
      "YOUR_DISCORD_ID", // Role: Staff | Trial Mod
      "YOUR_DISCORD_ID", // Role: Staff | Support
      "YOUR_DISCORD_ID", // Role: Staff | Active
      "YOUR_DISCORD_ID", // Role: Staff | Management
      "YOUR_DISCORD_ID", // Role: Out of Service
      ...HR_RESPONSIBILITY_ROLE_IDS,
    ].filter((id) => id !== ""),

    POINT_MANAGEMENT_ROLES: MANAGE_ADMIN_ALLOWED_ROLE_IDS,

    STATUS_EMOJIS: {
      DESERVES_RANK: "🟡",
      NEEDS_DEMOTION: "🔴",
      DESERVES_PROMOTION: "🟢",
    },

    REPORT_SETTINGS: {
      MAX_MESSAGE_LENGTH: 1900,
      USE_FILE_IF_TOO_LONG: true,
      FILE_NAME: "staff_report.txt",
    },
  },

  // ══════════════════════════════════════════════════════════════════════════
  // ⚖️ نظام العفو الإداري (Pardon Permissions)
  // ══════════════════════════════════════════════════════════════════════════
  PARDON_PERMISSIONS: {
    UNBAN_ROLES: ["YOUR_DISCORD_ID"], // Role: Staff | High Management
    UNWARN_ROLES: [
      "YOUR_DISCORD_ID", // Role: Staff | Owner ↫
      "YOUR_DISCORD_ID", // Role: Staff | Founder ↫
      "YOUR_DISCORD_ID", // Role: Staff | High Management
      "YOUR_DISCORD_ID", // Role: Staff | 𝐒𝐭𝐚𝐟𝐟 𝐌ａｎａ𝐠𝐞𝐫
    ].filter((id) => id !== ""),
    REACTIVATE_ROLES: [
      "YOUR_DISCORD_ID", // Role: Staff | Activation Manager
      "YOUR_DISCORD_ID", // Role: Staff | Assist Activation Manager
      "YOUR_DISCORD_ID", // Role: Staff | High Management
    ].filter((id) => id !== ""),
  },

  // ══════════════════════════════════════════════════════════════════════════
  // ⚡ الردود السريعة — الرتب المسموح لها
  // ══════════════════════════════════════════════════════════════════════════
  QUICK_REPLIES_COMMAND_ROLE_IDS: [
    ...ALL_STAFF_ROLES,
    // 🚑 إسعاف (EMS)
    "YOUR_DISCORD_ID", // Role: EMS | Management
    "YOUR_DISCORD_ID", // Role: EMS | Staff
    "YOUR_DISCORD_ID", // Role: EMS | Team
    // ⚔️ عسكرية
    "YOUR_DISCORD_ID", // Role: Military | Complaints Manager
    "YOUR_DISCORD_ID", // Role: Military | Management
    "YOUR_DISCORD_ID", // Role: Military | Staff
  ],

  // ══════════════════════════════════════════════════════════════════════════
  // 🔐 صلاحيات الأوامر (Command Permissions)
  // ══════════════════════════════════════════════════════════════════════════
  COMMAND_PERMISSIONS: {
    manage_admin: { enabled: true, roles: MANAGE_ADMIN_ALLOWED_ROLE_IDS },
    callup: { enabled: true, roles: ALL_STAFF_ROLES },
    "setup-callup": { enabled: true, roles: ALL_STAFF_ROLES },
    warn: { enabled: true, roles: ALL_STAFF_ROLES },
    clear_warns: { enabled: true, roles: ALL_STAFF_ROLES },
    ban: { enabled: true, roles: ALL_STAFF_ROLES },
    bantime: { enabled: true, roles: ALL_STAFF_ROLES },
    setup_bantimes: { enabled: true, roles: ALL_STAFF_ROLES },
    unban_user: { enabled: true, roles: ALL_STAFF_ROLES },
    hire: { enabled: true, roles: ALL_STAFF_ROLES },
    staff: { enabled: true, roles: ALL_STAFF_ROLES },
    staffmgmt: { enabled: true, roles: ALL_STAFF_ROLES },
    "adjust-points": { enabled: true, roles: ALL_STAFF_ROLES },
    audit: { enabled: true, roles: ALL_STAFF_ROLES },
    activate: { enabled: true, roles: ALL_STAFF_ROLES },
    reactivate: { enabled: true, roles: ALL_STAFF_ROLES },
    "restore-roles": { enabled: true, roles: ALL_STAFF_ROLES },
    note: { enabled: true, roles: ALL_STAFF_ROLES },
    open: { enabled: true, roles: ALL_STAFF_ROLES },
    say: { enabled: true, roles: ALL_STAFF_ROLES },
    setup: { enabled: true, roles: ALL_STAFF_ROLES },
    setup_application: { enabled: true, roles: ALL_STAFF_ROLES },
    setup_feedback: { enabled: true, roles: ALL_STAFF_ROLES },
    "setup-rules": { enabled: true, roles: ALL_STAFF_ROLES },
    setup_tickets: { enabled: true, roles: ALL_STAFF_ROLES },
    setup_suggestions: { enabled: true, roles: ALL_STAFF_ROLES },
    "setup-hr": { enabled: true, roles: ALL_STAFF_ROLES },
    "request-leave": { enabled: true, roles: ALL_STAFF_ROLES },
    "end-leave": { enabled: true, roles: ALL_STAFF_ROLES },
    resign: { enabled: true, roles: ALL_STAFF_ROLES },
    quickreplies: { enabled: true, roles: ALL_STAFF_ROLES },
    points: { enabled: true, roles: ALL_STAFF_ROLES },
  },
};
