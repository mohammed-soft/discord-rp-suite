/**
 * ============================================================
 * [إعدادات قابلة للتعديل السريع | Quick Configuration]
 * - استبدل كل "YOUR_DISCORD_ID" بمعرّف القناة أو الرتبة أو الفئة في سيرفرك.
 * - يمكنك أيضاً ضبط المعرّفات تلقائياً عبر أمر /setup أو لوحة التحكم الويب.
 * ============================================================
 */
/**
 * ══════════════════════════════════════════════════════════════════════════
 * 🔐 Remove Admin Permission Command Configuration
 * ══════════════════════════════════════════════════════════════════════════
 * إعدادات أمر /remove_admin_perm - إزالة صلاحية Administrator من الرتب
 */

module.exports = {
  /**
   * 🔑 WHITELIST CONFIGURATION
   * من يحق له تنفيذ الأمر (User IDs و Role IDs)
   */
  WHITELIST: {
    // Discord User IDs المخولين بتنفيذ الأمر
    USER_IDS: [
      // 'YOUR_DISCORD_ID', // Owner
      "YOUR_DISCORD_ID", // Staff | Owner M O A T H (Admin User)
      "YOUR_DISCORD_ID", // Staff | M7MD (Admin User)
    ],
    // Discord Role IDs المخولة بتنفيذ الأمر
    ROLE_IDS: [
      // 'YOUR_DISCORD_ID', // Owner Role
    ],
  },

  /**
   * 📊 EMBED COLORS
   */
  COLORS: {
    SUCCESS: "#2ecc71",
    ERROR: "#e74c3c",
    WARNING: "#f39c12",
    INFO: "#3498db",
    REPORT: "#9b59b6",
  },

  /**
   * 💬 MESSAGES
   */
  MESSAGES: {
    PERMISSION_DENIED: "❌ ليس لديك الصلاحية لاستخدام هذا الأمر.",
    NO_ADMIN_ROLES_FOUND:
      "✅ لا توجد رتب تمتلك صلاحية **Administrator** في هذا السيرفر.",
    PROCESSING: "⏳ جارٍ البحث عن الرتب ومعالجتها...",
    SUCCESS: "✅ تمت العملية بنجاح.",
    PARTIAL_SUCCESS: "⚠️ تمت العملية جزئياً.",
    FAILED: "❌ فشلت العملية.",
  },

  /**
   * ⚙️ SETTINGS
   */
  SETTINGS: {
    // إذا true: يشترط أن يكون منفذ الأمر لديه Administrator (إضافة لفحص الـ Whitelist)
    REQUIRE_EXECUTOR_ADMIN: true,
    // تجاهل الرتب المُدارة (managed roles مثل رتب البوتات)
    SKIP_MANAGED_ROLES: true,
    // تجاهل الرتب الأعلى من رتبة البوت
    SKIP_HIGHER_ROLES: true,
  },
};
