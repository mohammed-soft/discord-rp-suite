/**
 * ============================================================
 * [Quick Configuration]
 * - Replace every "YOUR_DISCORD_ID" with your server's Channel, Role, or Category ID.
 * - You can also bind IDs automatically via /setup or the Web Dashboard.
 * ============================================================
 */
/**
 * ══════════════════════════════════════════════════════════════════════════
 * 🛡️ Discord RP Suite - Anti-Nuke System Configuration
 * ══════════════════════════════════════════════════════════════════════════
 * نظام الحماية من الهجمات والتخريب
 * ══════════════════════════════════════════════════════════════════════════
 */

const ANTINUKE_CONFIG = {
  // ═══════════════════════════════
  // 🔧 الإعدادات الأساسية
  // ═══════════════════════════════

  // تفعيل/إيقاف نظام الحماية
  ENABLED: true,

  // روم اللوق (سيتم إنشاؤه تلقائياً إذا لم يكن محدد)
  LOG_CHANNEL_ID: null,

  // اسم روم اللوق الافتراضي (إذا لم يكن محدد)
  DEFAULT_LOG_CHANNEL_NAME: "🛡️-anti-nuke-logs",

  // رتبة الإدارة العليا للإشعارات
  ADMIN_ROLE_ID: null, // سيتم تحديده من الأمر

  // ═══════════════════════════════
  // 👥 القائمة البيضاء (Whitelist)
  // ═══════════════════════════════
  // الأشخاص المسموح لهم بحذف الرومات بدون استرجاع
  WHITELIST: [
    "YOUR_DISCORD_ID", // Role: Staff | Owner ↫
    "YOUR_DISCORD_ID", // Role: Staff | Founder ↫
    "YOUR_DISCORD_ID", // Staff | Management Protected User/Role
    "YOUR_DISCORD_ID", // Staff | Executive Role / High Protected
    "YOUR_DISCORD_ID", // Role: Staff | High Management
  ],

  // ═══════════════════════════════
  // 🎨 إعدادات الإمبد
  // ═══════════════════════════════
  EMBED: {
    COLOR: "#5C623C", // أحمر غامق
    TITLE: "🛡️ نظام الحماية (Anti-Nuke) | استرجاع روم",
    THUMBNAIL: null, // يمكنك إضافة رابط صورة
    FOOTER: {
      text: "Discord RP Suite • نظام الحماية التلقائي",
      iconURL: null,
    },
  },

  // ═══════════════════════════════
  // 🔨 حماية الكيك والباند (Anti Mass Kick/Ban)
  // ═══════════════════════════════
  ANTI_KICK_BAN: {
    // تفعيل/إيقاف الحماية
    ENABLED: true,

    // الحد الأقصى المسموح: كم باند/كيك قبل التدخل
    LIMIT: 3,

    // النافذة الزمنية بالميلي ثانية (60000 = دقيقة)
    TIME_FRAME: 60000,

    // العقوبة عند التجاوز: 'strip_roles' أو 'ban'
    PUNISHMENT: "strip_roles",
  },

  // ═══════════════════════════════
  // 📌 حماية تحريك الرومات (Anti-Channel Move)
  // ═══════════════════════════════
  ANTI_CHANNEL_MOVE: {
    // تفعيل/إيقاف الحماية
    ENABLED: true,

    // ✅ الرتب المسموح لها بتحريك الرومات (حط أيدي الرتبة)
    ALLOWED_ROLES: [
      // "YOUR_DISCORD_ID",
    ],

    // ✅ الأشخاص المسموح لهم بتحريك الرومات (حط كوبي أيدي الشخص)
    ALLOWED_USERS: [
      // "YOUR_DISCORD_ID",
    ],
  },

  // ═══════════════════════════════
  // ⚙️ إعدادات الاسترجاع
  // ═══════════════════════════════
  RESTORE: {
    // استرجاع الصلاحيات
    RESTORE_PERMISSIONS: true,

    // استرجاع الموقع والترتيب
    RESTORE_POSITION: true,

    // استرجاع الكاتيجوري
    RESTORE_PARENT: true,

    // استرجاع الإعدادات الأخرى
    RESTORE_SETTINGS: true,
  },
};

module.exports = ANTINUKE_CONFIG;
