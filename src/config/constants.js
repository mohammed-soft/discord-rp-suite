/**
 * ============================================================
 * [إعدادات قابلة للتعديل السريع | Quick Configuration]
 * - استبدل كل "YOUR_DISCORD_ID" بمعرّف القناة أو الرتبة أو الفئة في سيرفرك.
 * - يمكنك أيضاً ضبط المعرّفات تلقائياً عبر أمر /setup أو لوحة التحكم الويب.
 * ============================================================
 */
/**
 * ══════════════════════════════════════════════════════════════════════════
 * 🔗 RP COMMUNITY - الثوابت المشتركة (Shared Constants)
 * ══════════════════════════════════════════════════════════════════════════
 * آيديات الرتب المشتركة بين أكثر من ملف إعدادات
 * ══════════════════════════════════════════════════════════════════════════
 */

// ─── آيدي رتب الإدارة (تُستخدم في COMMAND_PERMISSIONS) ───────────────────
const ALL_STAFF_ROLES = [
  "YOUR_DISCORD_ID", // Role: Staff | Owner ↫
  "YOUR_DISCORD_ID", // Role: Staff | Founder ↫
  "YOUR_DISCORD_ID", // Role: Staff | Executive ↫
  "YOUR_DISCORD_ID", // Role: Staff | Controller
  "YOUR_DISCORD_ID", // Role: Staff | Director
  "YOUR_DISCORD_ID", // Role: Staff | Console
  "YOUR_DISCORD_ID", // Role: Staff | Head Admin
  "YOUR_DISCORD_ID", // Role: Staff | Super Admin
  "YOUR_DISCORD_ID", // Role: Staff | Admin
  "YOUR_DISCORD_ID", // Role: Staff | Operator
  "YOUR_DISCORD_ID", // Role: Staff | SuperVisor
  "YOUR_DISCORD_ID", // Role: Staff | Expert
  "YOUR_DISCORD_ID", // Role: Staff | Organizer
  "YOUR_DISCORD_ID", // Role: Staff | Skillfull
  "YOUR_DISCORD_ID", // Role: Staff | Skilled
  "YOUR_DISCORD_ID", // Role: Staff | Trusted
  "YOUR_DISCORD_ID", // Role: Staff | Senior Trial
  "YOUR_DISCORD_ID", // Role: Staff | Trial
  "YOUR_DISCORD_ID", // Role: Staff | Senior Mod
  "YOUR_DISCORD_ID", // Role: Staff | Mod
  "YOUR_DISCORD_ID", // Role: Staff | Trial Mod
  "YOUR_DISCORD_ID", // Role: Staff | Support
  "YOUR_DISCORD_ID", // Role: Staff | Active
];

/**
 * رتب المسؤوليات/الأقسام — تُسحب عند قبول الاستقالة
 */
const HR_RESPONSIBILITY_ROLE_IDS = [
  "YOUR_DISCORD_ID", // Role: Staff | Log Manager
  "YOUR_DISCORD_ID", // Role: Staff | Assist Log Manager
  "YOUR_DISCORD_ID", // Role: LC Log Team
  "YOUR_DISCORD_ID", // Role: Staff | Support Manager
  "YOUR_DISCORD_ID", // Role: Staff | Assist Support Manager
  "YOUR_DISCORD_ID", // Role: Staff | Ticketer Admin
  "YOUR_DISCORD_ID", // Role: Staff | Complaints Manager
  "YOUR_DISCORD_ID", // Role: Staff | Assist Complaints Manager
  "YOUR_DISCORD_ID", // Role: Staff | Complaints Ticket
  "YOUR_DISCORD_ID", // Role: Priority
  "YOUR_DISCORD_ID", // Role: Staff | Banned Manager
  "YOUR_DISCORD_ID", // Role: Staff | Assist Ban Manager
  "YOUR_DISCORD_ID", // Role: Staff | Banned Ticket
  "YOUR_DISCORD_ID", // Role: Staff | Media Center Manager
  "YOUR_DISCORD_ID", // Role: Staff | Assist Media Center Manager
  "YOUR_DISCORD_ID", // Role: Staff | Media Center
  "YOUR_DISCORD_ID", // Role: Staff | Activation Manager
  "YOUR_DISCORD_ID", // Role: Staff | Assist Activation Manager
  "YOUR_DISCORD_ID", // Role: Staff | Activation
  "YOUR_DISCORD_ID", // Role: Staff | Payment Member
  "YOUR_DISCORD_ID", // Role: Staff | Compensation Manager
  "YOUR_DISCORD_ID", // Role: Staff | Assist Compensation Manager
  "YOUR_DISCORD_ID", // Role: Staff | Compensation official
  "YOUR_DISCORD_ID", // Role: Staff | Interview Manager
  "YOUR_DISCORD_ID", // Role: Staff | Assist Interview Manager
  "YOUR_DISCORD_ID", // Role: Staff | Interview
  "YOUR_DISCORD_ID", // Role: Staff | Events Manager
  "YOUR_DISCORD_ID", // Role: Staff | Assist Events Manager
  "YOUR_DISCORD_ID", // Role: Staff | Event Team
  "YOUR_DISCORD_ID", // Role: Staff | Environment Control Manager
  "YOUR_DISCORD_ID", // Role: Staff | Assist Environment Control Manager
  "YOUR_DISCORD_ID", // Role: Staff | Inventory Manager
  "YOUR_DISCORD_ID", // Role: Staff | Assist Inventory Manager
  "YOUR_DISCORD_ID", // Role: Staff | 𝐒𝐭𝐚𝐟𝐟 𝐌𝐚ｎａｇ𝐞ｒ
  "YOUR_DISCORD_ID", // Role: Staff | 𝐀𝐬ｓｉｓ𝐭ａｎｔ 𝐒𝐭𝐚𝐟𝐟 𝐌ａｎａｇ𝐞ｒ
  "YOUR_DISCORD_ID", // Role: Staff | Reports Manager
  "YOUR_DISCORD_ID", // Role: Staff | Assist Reports Manager
  "YOUR_DISCORD_ID", // Role: Staff | Ticket Manager
  "YOUR_DISCORD_ID", // Role: Staff | Assist Ticket Manager
  "YOUR_DISCORD_ID", // Role: Staff | Content Creator Manager
  "YOUR_DISCORD_ID", // Role: Staff | Creator Assist Manager
  "YOUR_DISCORD_ID", // Role: Staff | Content Creator Team
].filter((id) => id !== "");

/**
 * رتب Discord المسموح لها بـ /manage_admin
 */
const MANAGE_ADMIN_ALLOWED_ROLE_IDS = [
  "YOUR_DISCORD_ID", // Role: Staff | Owner ↫
  "YOUR_DISCORD_ID", // Role: Staff | Founder ↫
  "YOUR_DISCORD_ID", // Role: Staff | Executive ↫
  "YOUR_DISCORD_ID", // Role: Staff | Controller
  "YOUR_DISCORD_ID", // Role: Staff | Director
  "YOUR_DISCORD_ID", // Role: Staff | Console
  "YOUR_DISCORD_ID", // Role: Staff | Head Admin
  "YOUR_DISCORD_ID", // Role: Staff | Super Admin
  "YOUR_DISCORD_ID", // Role: Staff | Admin
  "YOUR_DISCORD_ID", // Role: Staff | Operator
  "YOUR_DISCORD_ID", // Role: Staff | SuperVisor
  "YOUR_DISCORD_ID", // Role: Staff | Expert
  "YOUR_DISCORD_ID", // Role: Staff | 𝐒𝐭𝐚𝐟𝐟 𝐌ａｎａｇ𝐞ｒ
  "YOUR_DISCORD_ID", // Role: Staff | 𝐀𝐬ｓｉｓ𝐭ａｎｔ 𝐒𝐭𝐚𝐟𝐟 𝐌ａｎａｇ𝐞ｒ
  "YOUR_DISCORD_ID", // Role: Staff | Inventory Manager
  "YOUR_DISCORD_ID", // Role: Staff | Assist Inventory Manager
].filter((id) => id !== "");

module.exports = {
  ALL_STAFF_ROLES,
  HR_RESPONSIBILITY_ROLE_IDS,
  MANAGE_ADMIN_ALLOWED_ROLE_IDS,
};
