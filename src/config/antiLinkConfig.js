/**
 * ============================================================
 * [إعدادات قابلة للتعديل السريع | Quick Configuration]
 * - استبدل كل "YOUR_DISCORD_ID" بمعرّف القناة أو الرتبة أو الفئة في سيرفرك.
 * - يمكنك أيضاً ضبط المعرّفات تلقائياً عبر أمر /setup أو لوحة التحكم الويب.
 * ============================================================
 */
/**
 * ══════════════════════════════════════════════════════════════════════════
 * 🔗 Anti-Link Protection Configuration
 * ══════════════════════════════════════════════════════════════════════════
 * Centralized configuration for anti-link protection system
 * Manages whitelisted channels and allowed domains
 */

module.exports = {
  /**
   * 🔕 WHITELISTED CHANNELS
   * ════════════════════════════════════════════════════════════
   * Channel IDs where anti-link protection is completely DISABLED
   * Users can send ANY link in these channels without restrictions
   *
   * Add channel IDs to this array to allow links freely
   * Example: ['YOUR_DISCORD_ID', 'YOUR_DISCORD_ID']
   */
  WHITELISTED_CHANNELS: [
    // 'YOUR_DISCORD_ID',  // Resources Channel
    // 'YOUR_DISCORD_ID',  // General Chat
    // Add more channel IDs here
  ],

  /**
   * ✅ ALLOWED DOMAINS
   * ════════════════════════════════════════════════════════════
   * Domains that are ALWAYS allowed in ALL channels
   * These links will be permitted even in non-whitelisted channels
   *
   * Examples of allowed domains:
   * - twitch.tv (Twitch streams)
   * - youtube.com (YouTube videos)
   * - youtu.be (YouTube shortened links)
   * - kick.com (Kick streams)
   * - gofile.io (File sharing)
   * - imgur.com (Image hosting)
   * - tenor.com (GIF sharing)
   * - giphy.com (GIF sharing)
   * - spotify.com (Music)
   * - discord.com (Discord official)
   * - github.com (Code repositories)
   * - wikipedia.org (Knowledge base)
   * - reddit.com (Discussion)
   */
  ALLOWED_DOMAINS: [
    "twitch.tv", // Twitch streams
    "youtube.com", // YouTube videos
    "youtu.be", // YouTube shortened
    "kick.com", // Kick streams
    "kickstream.live", // Kick live (alternative domain)
    "gofile.io", // File sharing (safe)
    "imgur.com", // Image hosting
    "tenor.com", // GIF sharing
    "giphy.com", // GIF sharing
    "spotify.com", // Music streaming
    "discord.com", // Discord official
    "discordapp.com", // Discord (COMMUNITY domain)
    "github.com", // Code repositories
    "wikipedia.org", // Knowledge base
    "reddit.com", // Discussion forums
    // Add more allowed domains here
  ],

  /**
   * 🎯 WARNING MESSAGES
   * ════════════════════════════════════════════════════════════
   * Customizable warning messages sent to users
   */
  MESSAGES: {
    // DM warning when user posts unauthorized link
    DM_WARNING_TITLE: "🔗 تنبيه - رابط محظور",
    DM_WARNING_DESCRIPTION:
      `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n` +
      `تم حذف رسالتك لاحتوائها على رابط غير مسموح.\n\n` +
      `✅ **روابط مسموحة:**\n` +
      `• Twitch\n` +
      `• YouTube (بما فيها youtu.be)\n` +
      `• Kick\n` +
      `• GoFile.io\n` +
      `• Imgur\n` +
      `• وروابط أخرى مسموحة\n\n` +
      `❌ **باقي الروابط (ومنها دعوات Discord) غير مسموحة** إلا بإذن من الإدارة.\n\n` +
      `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n` +
      `⚠️ تكرار المخالفة قد يؤدي لعقوبات أشد.`,

    DM_WARNING_FOOTER: "نظام الحماية - Anti-Link Protection",

    // Log channel messages
    LOG_TITLE: "🔗 كشف رابط محظور",
    LOG_DESCRIPTION: "**تم حذف رسالة فيها رابط غير مسموح**",
    LOG_FORBIDDEN_LINKS: "❌ روابط محظورة",
    LOG_ALLOWED_LINKS: "✅ روابط مسموحة (نفس الرسالة)",
    LOG_MESSAGE_CONTENT: "📝 المحتوى",

    // Console messages
    ALLOWED_URLS_ONLY: "✅ [Anti-Link] {author} — روابط مسموحة فقط",
    MESSAGE_DELETED: "🔗 [Anti-Link] حُذفت رسالة من {author} في #{channel}",
    DELETE_FAILED:
      "⚠️ [Anti-Link] تعذّر حذف الرسالة (صلاحيات أو محذوفة مسبقاً)",
    DM_SENT: "✅ [Anti-Link] أُرسل تنبيه خاص لـ {author}",
    DM_FAILED: "⚠️ [Anti-Link] تعذّر إرسال خاص لـ {author}",
  },

  /**
   * 🎨 COLORS
   * ════════════════════════════════════════════════════════════
   * Embed colors for different message types
   */
  COLORS: {
    DM_WARNING: "#FF8C00", // Orange - DM warning
    LOG_FORBIDDEN: "#ff6600", // Orange - Log forbidden links
    LOG_ERROR: "#ff0000", // Red - Errors
  },

  /**
   * ⚙️ FEATURES
   * ════════════════════════════════════════════════════════════
   * Enable/disable specific features
   */
  FEATURES: {
    // Send DM warning to user when link is deleted
    SEND_DM_WARNING: true,

    // Log deleted links to log channel
    LOG_TO_CHANNEL: true,

    // Automatically delete messages with forbidden links
    AUTO_DELETE: true,

    // Console logging for debugging
    CONSOLE_LOG: true,
  },

  /**
   * 👤 EXEMPTIONS
   * ════════════════════════════════════════════════════════════
   * Users/roles that bypass anti-link checks
   * Note: Administrators are always exempt
   */
  EXEMPTIONS: {
    // Role IDs that are always allowed to post links
    ROLE_IDS: [
      // 'YOUR_DISCORD_ID',  // Trusted Role
      // 'YOUR_DISCORD_ID',  // Moderator Role
    ],

    // User IDs that are always allowed to post links
    USER_IDS: [
      // 'YOUR_DISCORD_ID',  // Trusted User
    ],
  },

  /**
   * 📊 STATS & LOGGING
   * ════════════════════════════════════════════════════════════
   * Configuration for statistics and detailed logging
   */
  STATS: {
    // Track anti-link violations
    TRACK_VIOLATIONS: true,

    // Include up to N forbidden links in log message
    MAX_LINKS_IN_LOG: 5,

    // Maximum characters of message content to show in log
    MAX_MESSAGE_LENGTH: 500,
  },
};
