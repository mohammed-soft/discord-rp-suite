/**
 * ============================================================
 * [إعدادات قابلة للتعديل السريع | Quick Configuration]
 * - استبدل كل "YOUR_DISCORD_ID" بمعرّف القناة أو الرتبة أو الفئة في سيرفرك.
 * - يمكنك أيضاً ضبط المعرّفات تلقائياً عبر أمر /setup أو لوحة التحكم الويب.
 * ============================================================
 */
/**
 * 🎧 Voice & Callup Config
 * Updated automatically via Web Dashboard
 */

module.exports = {
  PRESENCE_SYSTEM: {
    ENABLED: true,
    MINUTES_REQUIRED: 15,
    POINTS_PER_TICK: 1,
    REQUIRE_UNMUTED: false,
  },
  VOICE_QUEUE: {
    ENABLED: true,
    WAITING_VC_ID: "YOUR_DISCORD_ID", // ضع هنا معرّف القناة المطابقة في سيرفرك (Channel ID)
    READY_VC_ID: "YOUR_DISCORD_ID", // ضع هنا معرّف القناة المطابقة في سيرفرك (Channel ID)
    DONE_VC_ID: "YOUR_DISCORD_ID", // ضع هنا معرّف القناة المطابقة في سيرفرك (Channel ID)
    SUPPORT_ROOMS: [
      "YOUR_DISCORD_ID", // ضع هنا معرّف القناة المطابقة في سيرفرك (Channel ID)
      "YOUR_DISCORD_ID", // ضع هنا معرّف القناة المطابقة في سيرفرك (Channel ID)
      "YOUR_DISCORD_ID", // ضع هنا معرّف القناة المطابقة في سيرفرك (Channel ID)
      "YOUR_DISCORD_ID", // ضع هنا معرّف القناة المطابقة في سيرفرك (Channel ID)
      "YOUR_DISCORD_ID", // ضع هنا معرّف القناة المطابقة في سيرفرك (Channel ID)
      "YOUR_DISCORD_ID", // ضع هنا معرّف القناة المطابقة في سيرفرك (Channel ID)
      "YOUR_DISCORD_ID", // ضع هنا معرّف القناة المطابقة في سيرفرك (Channel ID)
      "YOUR_DISCORD_ID", // ضع هنا معرّف القناة المطابقة في سيرفرك (Channel ID)
      "YOUR_DISCORD_ID", // ضع هنا معرّف القناة المطابقة في سيرفرك (Channel ID)
      "YOUR_DISCORD_ID", // ضع هنا معرّف القناة المطابقة في سيرفرك (Channel ID)
    ],
    WAITING_TEXT_CHANNEL_ID: "YOUR_DISCORD_ID", // ضع هنا معرّف القناة المطابقة في سيرفرك (Channel ID)
    SUPPORT_ALERTS_CHANNEL_ID: "YOUR_DISCORD_ID", // ضع هنا معرّف القناة المطابقة في سيرفرك (Channel ID)
    RATING_LOG_CHANNEL_ID: "YOUR_DISCORD_ID", // ضع هنا معرّف القناة المطابقة في سيرفرك (Channel ID)
    SUPPORT_ADMIN_ROLES: [
      "YOUR_DISCORD_ID", // Role: Staff | Management
    ],
    SUPPORT_MANAGER_ROLE_ID: [
      "YOUR_DISCORD_ID", // Role: Staff | Support Manager
      "YOUR_DISCORD_ID", // Role: Staff | Assist Support Manager
      "YOUR_DISCORD_ID", // Role: Staff | Management
    ],
    OVERTIME_MINUTES: 5,
    READY_ROOM_DURATION_SECONDS: 3,
    WAITING_ALERT: {
      ENABLED: true,
      WAIT_MINUTES: 5,
      ALERT_CHANNEL_ID: "YOUR_DISCORD_ID", // ضع هنا معرّف القناة المطابقة في سيرفرك (Channel ID)
      ALERT_ROLES: [
        "YOUR_DISCORD_ID", // Role: Staff | Support Manager
        "YOUR_DISCORD_ID", // Role: Staff | Assist Support Manager
      ],
      REPEAT_ALERT: true,
    },
    DM_MESSAGES: {
      READY_TITLE: "⏳ | استعد لجلسة الدعم",
      READY_DESCRIPTION:
        "> سيتم نقلك إلى روم الدعم **({ROOM})** بعد لحظات.\n\n> 👨‍💼 **الإداري المسؤول:**\n> {ADMIN}\n\n> 📝 جهّز ملاحظاتك وأسئلتك قبل بدء الجلسة.",
      MOVED_TITLE: "✅ | في الدعم",
      MOVED_DESCRIPTION:
        "> تم نقلك الآن إلى روم الدعم **({ROOM})**.\n\n> 👨‍💼 **الإداري في هذا الروم:**\n> {ADMIN}",
      ADMIN_NEW_PLAYER_TITLE: "👤 | لاعب جديد في الدعم",
      ADMIN_NEW_PLAYER_DESCRIPTION:
        '> تم سحب لاعب جديد إلى روم الدعم الخاص بك.\n\n>  **اللاعب:** {PLAYER}\n>  **روم الدعم:** {ROOM}\n\n> ⏱️ عند انتهاء الحالة، اضغط على زر "إنهـاء الجلسة" بالأسفل لتسجيل نقاطك.',
      ADMIN_END_BUTTON_LABEL: "إنهـاء ",
    },
  },
  CALLUP_SYSTEM: {
    ENABLED: true,
    CALLUP_ROLE_ID: "YOUR_DISCORD_ID", // Role: Callup Role
    CALLUP_ROOMS: [
      "YOUR_DISCORD_ID", // ضع هنا معرّف القناة المطابقة في سيرفرك (Channel ID)
      "YOUR_DISCORD_ID", // ضع هنا معرّف القناة المطابقة في سيرفرك (Channel ID)
      "YOUR_DISCORD_ID", // ضع هنا معرّف القناة المطابقة في سيرفرك (Channel ID)
    ],
    CALLUP_WAITING_VC_ID: "YOUR_DISCORD_ID", // ضع هنا معرّف القناة المطابقة في سيرفرك (Channel ID)
    CALLUP_PANEL_CHANNEL_ID: "YOUR_DISCORD_ID", // ضع هنا معرّف القناة المطابقة في سيرفرك (Channel ID)
    CALLUP_LOG_CHANNEL_ID: "YOUR_DISCORD_ID", // ضع هنا معرّف القناة المطابقة في سيرفرك (Channel ID)
    EMBED_COLOR: "#5C623C",
    STAFF_SUMMON_CHANNEL_ID: "YOUR_DISCORD_ID", // ضع هنا معرّف القناة المطابقة في سيرفرك (Channel ID)
  },
};
