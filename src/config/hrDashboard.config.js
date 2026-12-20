/**
 * ============================================================
 * [إعدادات قابلة للتعديل السريع | Quick Configuration]
 * - استبدل كل "YOUR_DISCORD_ID" بمعرّف القناة أو الرتبة أو الفئة في سيرفرك.
 * - يمكنك أيضاً ضبط المعرّفات تلقائياً عبر أمر /setup أو لوحة التحكم الويب.
 * ============================================================
 */
/**
 * ══════════════════════════════════════════════════════════════════════════
 * 💼 إعدادات لوحة الموارد البشرية (HR Dashboard Configuration)
 * ══════════════════════════════════════════════════════════════════════════
 */

module.exports = {
  HR_DASHBOARD: {
    ENABLED: true,

    // الرسالة الأساسية
    TITLE: "💼 لوحة الموارد البشرية",
    MESSAGE_AR:
      "مرحباً بك في لوحة الطلبات الرسمية\n\nاستخدم الأزرار أدناه للقيام بطلبات الموارد البشرية الخاصة بك",
    MESSAGE_EN:
      "Welcome to the official HR request board\n\nUse the buttons below to submit your HR requests",

    // الأزرار
    BUTTONS: {
      REQUEST_LEAVE: {
        LABEL: "إجازة رسمية",
        EMOJI: "🏖️",
        STYLE: "Primary",
        CUSTOM_ID: "btn_request_leave",
      },
      END_LEAVE: {
        LABEL: "إنهاء إجازتي",
        EMOJI: "🚪",
        STYLE: "Secondary",
        CUSTOM_ID: "btn_end_leave",
      },
      RESIGN: {
        LABEL: "استقالة رسمية",
        EMOJI: "📋",
        STYLE: "Danger",
        CUSTOM_ID: "btn_resign",
      },
    },

    // الألوان
    COLOR: "#5C623C", // Purple
    SUCCESS_COLOR: "#5C623C",
    ERROR_COLOR: "#5C623C",
    STAFF_COLOR: "#5C623C",

    // قناة إرسال الاشعارات
    LOG_CHANNEL_ID: "YOUR_DISCORD_ID", // ضع هنا معرّف القناة المطابقة في سيرفرك (Channel ID)

    // إعدادات الإجازات
    LEAVE_SETTINGS: {
      MAX_DURATION_DAYS: 365,
      MIN_DURATION_DAYS: 1,
      REQUIRE_APPROVAL: true, // إذا كان true، يتطلب موافقة المدير قبل إعطاء الرتبة
      AUTO_END_AFTER_DURATION: true, // إنهاء الإجازة تلقائياً بعد انتهاء المدة
      LEAVE_ROLE_ID: "YOUR_DISCORD_ID", // Role: Out of Service
      // الرتب المسموح لها بالموافقة/الرفض
      APPROVAL_ROLES: [
        "YOUR_DISCORD_ID", // Role: Staff | Owner ↫
        "YOUR_DISCORD_ID", // Role: Staff | Founder ↫
        "YOUR_DISCORD_ID", // Role: Staff | High Management
        "YOUR_DISCORD_ID", // Role: Staff | 𝐀𝐬ｓｉｓｔａｎｔ 𝐒𝐭ａ𝐟𝐟 𝐌ａｎａｇ𝐞𝐫
      ],
      // منشن الأونر في طلبات الاستقالة
      OWNER_MENTION: "<@YOUR_DISCORD_ID>",
    },

    // رسائل النظام
    MESSAGES: {
      LEAVE_REQUESTED: "✅ تم تسجيل طلب إجازتك بنجاح",
      LEAVE_ENDED: "✅ تم إنهاء إجازتك",
      ALREADY_ON_LEAVE: "❌ لديك إجازة نشطة بالفعل",
      NO_ACTIVE_LEAVE: "❌ لا توجد إجازة نشطة",
      RESIGNATION_SUBMITTED: "📋 تم تقديم استقالتك",
    },

    // القوالب النصية
    ACTIVE_LEAVES_TEMPLATE: `
━━━━━━━━━━━━━━━━━━━━━━
الإداريون في إجازة حالياً:
{LEAVES_LIST}
━━━━━━━━━━━━━━━━━━━━━━
    `,
    NO_LEAVES_TEMPLATE: `
━━━━━━━━━━━━━━━━━━━━━━
الإداريون في إجازة حالياً:
جميع الإداريين متواجدون.
لا توجد إجازات نشطة.
━━━━━━━━━━━━━━━━━━━━━━
    `,
  },
};
