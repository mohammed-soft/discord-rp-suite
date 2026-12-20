/**
 * ============================================================
 * [إعدادات قابلة للتعديل السريع | Quick Configuration]
 * - استبدل كل "YOUR_DISCORD_ID" بمعرّف القناة أو الرتبة أو الفئة في سيرفرك.
 * - يمكنك أيضاً ضبط المعرّفات تلقائياً عبر أمر /setup أو لوحة التحكم الويب.
 * ============================================================
 */
/**
 * ══════════════════════════════════════════════════════════════════════════
 * 📊 RP COMMUNITY - نظام التدقيق الأسبوعي (Audit Config)
 * ══════════════════════════════════════════════════════════════════════════
 */

module.exports = {
  // ══════════════════════════════════════════════════════════════════════════
  // 📊 نظام المدقق الإداري الأسبوعي (Weekly Staff Auditor)
  // ══════════════════════════════════════════════════════════════════════════
  WEEKLY_AUDIT: {
    ENABLED: true,
    WEEKLY_TARGET: 30,

    LEAVE_ROLE_ID: "YOUR_DISCORD_ID", // Role: Out of Service

    EXEMPT_ROLES: [
      "YOUR_DISCORD_ID", // Role: Out of Service
      "YOUR_DISCORD_ID", // Role: Staff | Owner ↫
      "YOUR_DISCORD_ID", // Role: Staff | Founder ↫
    ],

    PENALTY_DEDUCTION: 10,
    LEAVE_TAX: 1,
    MINIMUM_TOTAL_POINTS: 0,

    CRON_SCHEDULE: "59 23 * * 5",

    DASHBOARD_APPROVAL_ROLE_ID: [
      "YOUR_DISCORD_ID", // Role: Staff | 𝐒𝐭𝐚𝐟𝐟 𝐌𝐚ｎａｇｅｒ
      "YOUR_DISCORD_ID", // Role: Staff | 𝐀𝐬ｓｉｓｔａｎｔ 𝐒𝐭𝐚𝐟𝐟 𝐌ａｎａｇｅｒ
      "YOUR_DISCORD_ID", // Role: Staff | Owner ↫
      "YOUR_DISCORD_ID", // Staff | Management Protected User/Role
      "YOUR_DISCORD_ID", // Role: Staff | Founder ↫
    ],

    MIDWEEK_REMINDER_CRON: "0 12 * * 3",
    FINAL_REMINDER_CRON: "0 20 * * 4",

    WEEKLY_RESET_CRON: "58 23 * * 5",

    MESSAGES: {
      PENALTY_DM:
        "⚠️ **تنبيه من إدارة Discord RP Suite**\n\n" +
        "للأسف، لم تصل للتارجت الأسبوعي المطلوب ({target} نقطة).\n" +
        "نقاطك هذا الأسبوع: **{weekly_points}**\n\n" +
        "تم خصم **{penalty}** نقطة من رصيدك الكلي.\n" +
        "رصيدك الحالي: **{total_points}** نقطة\n" +
        "⚠️ **تم إضافة إنذار** (الإجمالي: {strikes})\n\n" +
        "💪 نتمنى منك بذل المزيد من الجهد الأسبوع القادم!",

      PROMOTION_DM:
        "**مبروك من إدارة Discord RP Suite!**\n\n" +
        "تم ترقيتك إلى رتبة جديدة بناءً على أدائك المميز!\n" +
        "الرتبة الجديدة: **{role_name}**\n\n" +
        "رصيدك الكلي: **{total_points}** نقطة\n\n" +
        "🌟 استمر في التميز!",

      LEAVE_TAX_NOTICE:
        "📋 **إشعار من إدارة Discord RP Suite**\n\n" +
        "نظراً لوجودك في إجازة رسمية، تم تطبيق ضريبة الإجازة.\n" +
        "تم خصم **{tax}** نقاط من رصيدك.\n\n" +
        "رصيدك الحالي: **{total_points}** نقطة\n\n" +
        "نتمنى لك إجازة سعيدة! 🌴",
    },

    REMINDER_MESSAGES: {
      MIDWEEK_DM:
        "📢 **تنبيه من إدارة Discord RP Suite**\n\n" +
        "لقد أكملت نصف الأسبوع ولم تصل للتارجت المطلوب بعد.\n" +
        "نقاطك الحالية: **{weekly_points}** / **{target}** نقطة\n" +
        "الباقي: **{remaining}** نقطة\n\n" +
        "موعد المحاسبة الأسبوعية: **{audit_date}**\n\n" +
        "💪 لا تزال أمامك وقت كافٍ — حظاً موفقاً!",

      FINAL_DM:
        "📋 **إشعار من إدارة Discord RP Suite**\n\n" +
        "⚠️ تبقى يوم واحد فقط على موعد المحاسبة الأسبوعية!\n" +
        "نقاطك الحالية: **{weekly_points}** / **{target}** نقطة\n" +
        "الباقي: **{remaining}** نقطة\n\n" +
        "موعد المحاسبة: **{audit_date}**\n\n" +
        "⏰ آخر فرصة لإكمال التارجت قبل تطبيق العقوبة!",
    },
  },

  // ══════════════════════════════════════════════════════════════════════════
  // 🚫 الرتب المستثناة من المحاسبة (Audit Exemption)
  // ══════════════════════════════════════════════════════════════════════════
  AUDIT_EXEMPTION: {
    EXEMPT_ROLES: [
      "YOUR_DISCORD_ID", // Role: Out of Service
      "YOUR_DISCORD_ID", // Role: Staff | High Management
      "YOUR_DISCORD_ID", // Role: Staff | Owner ↫
    ],
    TABLE_NAME: "audit_exemptions",
  },
};
