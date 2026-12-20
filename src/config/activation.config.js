/**
 * ============================================================
 * [إعدادات قابلة للتعديل السريع | Quick Configuration]
 * - استبدل كل "YOUR_DISCORD_ID" بمعرّف القناة أو الرتبة أو الفئة في سيرفرك.
 * - يمكنك أيضاً ضبط المعرّفات تلقائياً عبر أمر /setup أو لوحة التحكم الويب.
 * ============================================================
 */
/**
 * 📋 Activation & Quiz Configuration
 * Voice Activation 2.0 & Live Activation Board
 */

module.exports = {
  QUIZ_SYSTEM: {
    PASS_ROLE_ID: "YOUR_DISCORD_ID", // Role: 𝐖𝐡𝐢𝐭𝐞𝐥𝐢𝐬𝐭𝐞𝐝 (رتبة المواطن / التفعيل)
    OLD_ROLE_ID: "YOUR_DISCORD_ID", // Role: Visitor (رتبة الزائر)
    FAIL_ROLE_ID: "YOUR_DISCORD_ID", // Role: مرفوض (رتبة المرفوض المؤقت)
    PASS_SCORE: 12,
    GOLDEN_SCORE: 10,
    COOLDOWN_MS: 900000,
    FAIL_COOLDOWN_MS: 86400000, // 24 Hours
    GRACE_CATEGORY_ID: "",
  },
  ACTIVATION_SYSTEM: {
    ENABLED: true,
    
    // 🎭 Role Hierarchy & IDs
    PASS_ROLE_ID: "YOUR_DISCORD_ID", // Role: 𝐖𝐡𝐢𝐭𝐞𝐥𝐢𝐬𝐭𝐞𝐝 (رتبة التفعيل والمواطنة)
    VISITOR_ROLE_ID: "YOUR_DISCORD_ID", // Role: Visitor (رتبة الزائر)
    READY_ROLE_ID: "YOUR_DISCORD_ID", // Role: جاهز للمقابلة
    FAIL_ROLE_ID: "YOUR_DISCORD_ID", // Role: مرفوض (رتبة المرفوض المؤقت)
    REACTIVATE_ELIGIBLE_ROLE_ID: "YOUR_DISCORD_ID", // Role: مستحق لإعادة المقابلة
    REACTIVATE_WAITING_ROLE_ID: "YOUR_DISCORD_ID", // Role: انتظاار اعادة المقابلة
    ACTIVATION_BLACKLIST_ROLE_ID: "YOUR_DISCORD_ID", // Role: بلاك ليست التفعيل (𝖡𝗅𝖺𝖼𝗄𝗅𝗂𝗌𝗍 𝖠𝖼𝗍𝗂𝗏𝖺𝗍𝗂𝗈𝗇)

    // 🎙️ Evaluation Constants (6 Questions Rule)
    TOTAL_QUESTIONS: 6,
    MAX_ALLOWED_MISTAKES: 3, // 4 mistakes or more = Auto Reject
    FAIL_COOLDOWN_HOURS: 24, // 24 hours retry cooldown

    // 📡 Channels
    ACTIVATION_WAITING_VC_ID: "YOUR_DISCORD_ID", // ضع هنا معرّف القناة المطابقة في سيرفرك (Channel ID)
    REACTIVATION_WAITING_VC_ID: "YOUR_DISCORD_ID", // ضع هنا معرّف القناة المطابقة في سيرفرك (Channel ID)
    APPLY_PANEL_CHANNEL_ID: "YOUR_DISCORD_ID", // ضع هنا معرّف القناة المطابقة في سيرفرك (Channel ID)
    QUEUE_PANEL_CHANNEL_ID: "YOUR_DISCORD_ID", // ضع هنا معرّف القناة المطابقة في سيرفرك (Channel ID)
    ACTIVATION_LOG_CHANNEL_ID: "YOUR_DISCORD_ID", // ضع هنا معرّف القناة المطابقة في سيرفرك (Channel ID)
    WELCOME_CHANNEL_ID: "YOUR_DISCORD_ID", // ضع هنا معرّف القناة المطابقة في سيرفرك (Channel ID)

    ACTIVATION_ROOMS: [
      "YOUR_DISCORD_ID", // ضع هنا معرّف القناة المطابقة في سيرفرك (Channel ID)
      "YOUR_DISCORD_ID", // ضع هنا معرّف القناة المطابقة في سيرفرك (Channel ID)
      "YOUR_DISCORD_ID", // ضع هنا معرّف القناة المطابقة في سيرفرك (Channel ID)
      "YOUR_DISCORD_ID", // ضع هنا معرّف القناة المطابقة في سيرفرك (Channel ID)
      "YOUR_DISCORD_ID", // ضع هنا معرّف القناة المطابقة في سيرفرك (Channel ID)
    ],

    WAITING_ALERT: {
      ENABLED: true,
      WAIT_MINUTES: 5,
      ALERT_CHANNEL_ID: "YOUR_DISCORD_ID", // ضع هنا معرّف القناة المطابقة في سيرفرك (Channel ID)
      ALERT_ROLES: [
        "YOUR_DISCORD_ID", // Role: Staff | Activation Manager
        "YOUR_DISCORD_ID", // Role: Staff | Assist Activation Manager
        "YOUR_DISCORD_ID", // Role: Staff | Activation
      ],
      REPEAT_ALERT: true,
    },

    ACTIVATION_ADMIN_ROLES: [
      "YOUR_DISCORD_ID", // Role: Staff | Activation Manager
      "YOUR_DISCORD_ID", // Role: Staff | Assist Activation Manager
      "YOUR_DISCORD_ID", // Role: Staff | Activation
      "YOUR_DISCORD_ID", // Role: Staff | 𝐒𝐭ａ𝐟𝐟 𝐌ａｎａｇｅｒ (مسؤول الإدارة)
      "YOUR_DISCORD_ID", // Role: Staff | 𝐀𝐬ｓｉｓ𝐭ａｎｔ 𝐒𝐭ａ𝐟𝐟 𝐌ａｎａｇｅｒ (نائب مسؤول الإدارة)
      "YOUR_DISCORD_ID", // Role: Staff | High Management (الإدارة العليا)
    ],

    MESSAGES: {
      ACTIVATION_ACCEPTED: "⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀✅ | تم قبولك في السيرفر",
      ACTIVATION_ACCEPTED_DESC:
        '⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀**"مرحباً بك في {SERVER_NAME}!**\n⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀**تم قبولك بنجاح بعد اجتياز مقابلة التفعيل."**\n\n⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀📊 **النتيجة:** {MISTAKES} أخطاء من أصل 6 أسئلة\n⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀**نتمنى لك تجربة ممتعة داخل المدينة!**',
      ACTIVATION_REJECTED: "⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀❌ | لم تجتز مقابلة التفعيل",
      ACTIVATION_REJECTED_DESC:
        '⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀**"نأسف لإبلاغك بأنه لم يتم قبولك في المقابلة لتجاوزك الحد المسموح للأخطاء.**\n⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀**يمكنك إعادة التقديم بعد انتهاء مدة الانتظار."**\n\n⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀📊 **النتيجة:** {MISTAKES} أخطاء من 6 أسئلة\n⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀📋 **ملاحظات المقابلة:** {REASON}\n⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⏳ **مهلة إعادة التقديم:** 24 ساعة',
      ACTIVATION_BLACKLISTED: "⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀🚫 | حظر من التفعيل",
      ACTIVATION_BLACKLISTED_DESC:
        '⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀**"تم حظرك نهائياً من التفعيل بسبب مخالفة الشروط والأنظمة.**\n\n⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀📋 **السبب:** {REASON}',
    },
  },
};
