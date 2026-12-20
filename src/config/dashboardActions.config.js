/**
 * ============================================================
 * [إعدادات قابلة للتعديل السريع | Quick Configuration]
 * - استبدل كل "YOUR_DISCORD_ID" بمعرّف القناة أو الرتبة أو الفئة في سيرفرك.
 * - يمكنك أيضاً ضبط المعرّفات تلقائياً عبر أمر /setup أو لوحة التحكم الويب.
 * ============================================================
 */
/**
 * ══════════════════════════════════════════════════════════════════════════
 * 🛡️ Admin Dashboard Actions Configuration
 * ══════════════════════════════════════════════════════════════════════════
 * This file holds all configurable settings for the administrative dashboard
 * including buttons, permissions, embeds, channels, and modal fields.
 * ══════════════════════════════════════════════════════════════════════════
 */

const DASHBOARD_ACTIONS = {
  // ══════════════════════════════════════════════════════════════════════════
  // 🎨 EMBED SETTINGS
  // ══════════════════════════════════════════════════════════════════════════
  EMBED: {
    TITLE: "🛡️ لوحة الإجراءات الإدارية",
    COLOR: "#b9eff0",
    THUMBNAIL: null, // Set to URL if needed, e.g., 'https://example.com/image.png'
    IMAGE: null, // Set to URL if needed
    FOOTER_TEXT: "لوحة الإجراءات الإدارية",
    DESCRIPTION: {
      HEADER:
        "> يرجى اختيار الإجراء الإداري المناسب للعضو من الأزرار أدناه.\n> `سيُطلب منك توفير آيدي اللاعب والسبب لكل إجراء.`\n> `يجب إدخال معلومات الشخص في اللعبة (discord / fivem / license …) في مودالات: Ban، Temp Ban، Blacklist، Warn.`\n\n**دليل الإجراءات (الرموز):**\n\n",
      ACTIONS: {
        BAN: "🔴 **Ban** ⸻ حظر دائم",
        TEMP_BAN: "🟠 **Temp Ban** ⸻ حظر مؤقت",
        BLACKLIST: "🔴 **Blacklist** ⸻ قائمة سوداء",
        WARN: "⚠️ **Warn** ⸻ تحذير رسمي",
        UNBAN: "✅ **Unban** ⸻ فك الحظر",
        UNBLACKLIST: "🛡️ **Unblacklist** ⸻ إزالة من القائمة السوداء",
        UNWARN: "🗑️ **Unwarn** ⸻ حذف تحذير",
      },
    },
  },

  // ══════════════════════════════════════════════════════════════════════════
  // 🔘 BUTTON CONFIGURATIONS
  // ══════════════════════════════════════════════════════════════════════════
  BUTTONS: {
    BAN: {
      CUSTOM_ID: "dash_ban",
      LABEL: "Ban",
      EMOJI: "🔴",
      STYLE: "Danger", // 'Primary', 'Secondary', 'Success', 'Danger'
      ALLOWED_ROLES: [
        "YOUR_DISCORD_ID", // Role: Staff | High Management
        "YOUR_DISCORD_ID", // Role: Staff | Banned Manager
        "YOUR_DISCORD_ID", // Role: Staff | Assist Ban Manager
        "YOUR_DISCORD_ID", // Role: Staff | Banned Team
        // Add more role IDs that can use this button
      ],
    },
    TEMP_BAN: {
      CUSTOM_ID: "dash_tempban",
      LABEL: "Temp Ban",
      EMOJI: "🟠",
      STYLE: "Danger",
      ALLOWED_ROLES: [
        "YOUR_DISCORD_ID", // Role: Staff | High Management
        "YOUR_DISCORD_ID", // Role: Staff | Banned Manager
        "YOUR_DISCORD_ID", // Role: Staff | Assist Ban Manager
        "YOUR_DISCORD_ID", // Role: Staff | Banned Team
      ],
    },
    BLACKLIST: {
      CUSTOM_ID: "dash_blacklist",
      LABEL: "Blacklist",
      EMOJI: "🔴",
      STYLE: "Danger",
      ALLOWED_ROLES: [
        "YOUR_DISCORD_ID", // Role: Staff | High Management
        "YOUR_DISCORD_ID", // Role: Staff | Banned Manager
        "YOUR_DISCORD_ID", // Role: Staff | Assist Ban Manager
        "YOUR_DISCORD_ID", // Role: Staff | Banned Team
      ],
    },
    WARN: {
      CUSTOM_ID: "dash_warn",
      LABEL: "Warn",
      EMOJI: "⚠️",
      STYLE: "Secondary",
      ALLOWED_ROLES: [
        "YOUR_DISCORD_ID", // Role: Staff | High Management
        "YOUR_DISCORD_ID", // Role: Staff | Banned Manager
        "YOUR_DISCORD_ID", // Role: Staff | Assist Ban Manager
        "YOUR_DISCORD_ID", // Role: Staff | Management
        "YOUR_DISCORD_ID", // Role: Staff | Banned Team
      ],
    },
    UNBAN: {
      CUSTOM_ID: "dash_unban",
      LABEL: "Unban",
      EMOJI: "✅",
      STYLE: "Success",
      ALLOWED_ROLES: [
        "YOUR_DISCORD_ID", // Role: Staff | High Management
        "YOUR_DISCORD_ID", // Role: Staff | Banned Manager
        "YOUR_DISCORD_ID", // Role: Staff | Assist Ban Manager
        "YOUR_DISCORD_ID", // Role: Staff | Banned Team
      ],
    },
    UNBLACKLIST: {
      CUSTOM_ID: "dash_unblacklist",
      LABEL: "Unblacklist",
      EMOJI: "🛡️",
      STYLE: "Success",
      ALLOWED_ROLES: [
        "YOUR_DISCORD_ID", // Role: Staff | High Management
        "YOUR_DISCORD_ID", // Role: Staff | Banned Manager
        "YOUR_DISCORD_ID", // Role: Staff | Assist Ban Manager
        "YOUR_DISCORD_ID", // Role: Staff | Banned Team
      ],
    },
    UNWARN: {
      CUSTOM_ID: "dash_unwarn",
      LABEL: "Unwarn",
      EMOJI: "🗑️",
      STYLE: "Primary",
      ALLOWED_ROLES: [
        "YOUR_DISCORD_ID", // Role: Staff | High Management
        "YOUR_DISCORD_ID", // Role: Staff | Banned Manager
        "YOUR_DISCORD_ID", // Role: Staff | Assist Ban Manager
        "YOUR_DISCORD_ID", // Role: Staff | Management
        "YOUR_DISCORD_ID", // Role: Staff | Banned Team
      ],
    },
  },

  // ══════════════════════════════════════════════════════════════════════════
  // 📋 MODAL CONFIGURATIONS
  // ══════════════════════════════════════════════════════════════════════════
  MODALS: {
    BAN: {
      CUSTOM_ID: "dash_ban_modal",
      TITLE: "حظر دائم",
      FIELDS: {
        USER_ID: {
          CUSTOM_ID: "user_id",
          LABEL: "آيدي اللاعب",
          PLACEHOLDER: "YOUR_DISCORD_ID",
          REQUIRED: true,
          MIN_LENGTH: 15,
          MAX_LENGTH: 20,
          STYLE: "Short",
        },
        REASON: {
          CUSTOM_ID: "reason",
          LABEL: "سبب الحظر",
          PLACEHOLDER: "اكتب سبب الحظر...",
          REQUIRED: true,
          MIN_LENGTH: 3,
          MAX_LENGTH: 500,
          STYLE: "Paragraph",
        },
        PROOF: {
          CUSTOM_ID: "proof",
          LABEL: "رابط الدليل",
          PLACEHOLDER: "https://...",
          REQUIRED: true,
          MIN_LENGTH: 0,
          MAX_LENGTH: 300,
          STYLE: "Short",
        },
        INGAME_INFO: {
          CUSTOM_ID: "ingame_info",
          LABEL: "معلومات الشخص في اللعبة",
          PLACEHOLDER: "discord:\nfivem:\nlicense:\nlicense2:\nsteam:\nTime:",
          REQUIRED: true,
          MIN_LENGTH: 3,
          MAX_LENGTH: 500,
          STYLE: "Paragraph",
        },
      },
    },
    TEMP_BAN: {
      CUSTOM_ID: "dash_tempban_modal",
      TITLE: "حظر مؤقت",
      FIELDS: {
        USER_ID: {
          CUSTOM_ID: "user_id",
          LABEL: "آيدي اللاعب",
          PLACEHOLDER: "YOUR_DISCORD_ID",
          REQUIRED: true,
          MIN_LENGTH: 15,
          MAX_LENGTH: 20,
          STYLE: "Short",
        },
        DURATION: {
          CUSTOM_ID: "duration",
          LABEL: "المدة بالأيام (مثال: 7)",
          PLACEHOLDER: "مثال: 3 أو 7",
          REQUIRED: true,
          MIN_LENGTH: 1,
          MAX_LENGTH: 3,
          STYLE: "Short",
        },
        REASON: {
          CUSTOM_ID: "reason",
          LABEL: "سبب الحظر",
          PLACEHOLDER: "اكتب سبب الحظر...",
          REQUIRED: true,
          MIN_LENGTH: 3,
          MAX_LENGTH: 500,
          STYLE: "Paragraph",
        },
        PROOF: {
          CUSTOM_ID: "proof",
          LABEL: "رابط الدليل",
          PLACEHOLDER: "https://...",
          REQUIRED: true,
          MIN_LENGTH: 0,
          MAX_LENGTH: 300,
          STYLE: "Short",
        },
        INGAME_INFO: {
          CUSTOM_ID: "ingame_info",
          LABEL: "معلومات الشخص في اللعبة",
          PLACEHOLDER: "discord:\nfivem:\nlicense:\nlicense2:\nsteam:\nTime:",
          REQUIRED: true,
          MIN_LENGTH: 3,
          MAX_LENGTH: 500,
          STYLE: "Paragraph",
        },
      },
    },
    BLACKLIST: {
      CUSTOM_ID: "dash_blacklist_modal",
      TITLE: "إضافة للقائمة السوداء",
      FIELDS: {
        USER_ID: {
          CUSTOM_ID: "user_id",
          LABEL: "آيدي اللاعب",
          PLACEHOLDER: "YOUR_DISCORD_ID",
          REQUIRED: true,
          MIN_LENGTH: 15,
          MAX_LENGTH: 20,
          STYLE: "Short",
        },
        REASON: {
          CUSTOM_ID: "reason",
          LABEL: "سبب البلاك لست",
          PLACEHOLDER: "اكتب السبب...",
          REQUIRED: true,
          MIN_LENGTH: 3,
          MAX_LENGTH: 500,
          STYLE: "Paragraph",
        },
        PROOF: {
          CUSTOM_ID: "proof",
          LABEL: "رابط الدليل (إجباري)",
          PLACEHOLDER: "https://...",
          REQUIRED: true,
          MIN_LENGTH: 0,
          MAX_LENGTH: 300,
          STYLE: "Short",
        },
        INGAME_INFO: {
          CUSTOM_ID: "ingame_info",
          LABEL: "معلومات الشخص في اللعبة",
          PLACEHOLDER: "discord:\nfivem:\nlicense:\nlicense2:\nsteam:\nTime:",
          REQUIRED: true,
          MIN_LENGTH: 3,
          MAX_LENGTH: 500,
          STYLE: "Paragraph",
        },
      },
    },
    WARN: {
      CUSTOM_ID: "dash_warn_modal",
      TITLE: "إصدار تحذير",
      FIELDS: {
        USER_ID: {
          CUSTOM_ID: "user_id",
          LABEL: "آيدي اللاعب",
          PLACEHOLDER: "YOUR_DISCORD_ID",
          REQUIRED: true,
          MIN_LENGTH: 15,
          MAX_LENGTH: 20,
          STYLE: "Short",
        },
        REASON: {
          CUSTOM_ID: "reason",
          LABEL: "سبب التحذير",
          PLACEHOLDER: "اكتب السبب...",
          REQUIRED: true,
          MIN_LENGTH: 3,
          MAX_LENGTH: 500,
          STYLE: "Paragraph",
        },
        PROOF: {
          CUSTOM_ID: "proof",
          LABEL: "رابط الدليل",
          PLACEHOLDER: "https://...",
          REQUIRED: true,
          MIN_LENGTH: 0,
          MAX_LENGTH: 300,
          STYLE: "Short",
        },
        INGAME_INFO: {
          CUSTOM_ID: "ingame_info",
          LABEL: "معلومات الشخص في اللعبة (اختياري)",
          PLACEHOLDER: "discord:\nfivem:\nlicense:\nlicense2:\nsteam:\nTime:",
          REQUIRED: false,
          MIN_LENGTH: 0,
          MAX_LENGTH: 500,
          STYLE: "Paragraph",
        },
      },
    },
    UNBAN: {
      CUSTOM_ID: "dash_unban_modal",
      TITLE: "فك الحظر",
      FIELDS: {
        USER_ID: {
          CUSTOM_ID: "user_id",
          LABEL: "آيدي اللاعب",
          PLACEHOLDER: "YOUR_DISCORD_ID",
          REQUIRED: true,
          MIN_LENGTH: 15,
          MAX_LENGTH: 20,
          STYLE: "Short",
        },
        REASON: {
          CUSTOM_ID: "reason",
          LABEL: "سبب فك الحظر",
          PLACEHOLDER: "اكتب السبب...",
          REQUIRED: true,
          MIN_LENGTH: 3,
          MAX_LENGTH: 500,
          STYLE: "Paragraph",
        },
        INGAME_INFO: {
          CUSTOM_ID: "ingame_info",
          LABEL: "معلومات الشخص في اللعبة (اختياري)",
          PLACEHOLDER: "discord:\nfivem:\nlicense:\nlicense2:\nsteam:\nTime:",
          REQUIRED: false,
          MIN_LENGTH: 0,
          MAX_LENGTH: 500,
          STYLE: "Paragraph",
        },
      },
    },
    UNBLACKLIST: {
      CUSTOM_ID: "dash_unblacklist_modal",
      TITLE: "إزالة من القائمة السوداء",
      FIELDS: {
        USER_ID: {
          CUSTOM_ID: "user_id",
          LABEL: "آيدي اللاعب",
          PLACEHOLDER: "YOUR_DISCORD_ID",
          REQUIRED: true,
          MIN_LENGTH: 15,
          MAX_LENGTH: 20,
          STYLE: "Short",
        },
        REASON: {
          CUSTOM_ID: "reason",
          LABEL: "سبب الإزالة",
          PLACEHOLDER: "اكتب السبب...",
          REQUIRED: true,
          MIN_LENGTH: 3,
          MAX_LENGTH: 500,
          STYLE: "Paragraph",
        },
        INGAME_INFO: {
          CUSTOM_ID: "ingame_info",
          LABEL: "معلومات الشخص في اللعبة (اختياري)",
          PLACEHOLDER: "discord:\nfivem:\nlicense:\nlicense2:\nsteam:\nTime:",
          REQUIRED: false,
          MIN_LENGTH: 0,
          MAX_LENGTH: 500,
          STYLE: "Paragraph",
        },
      },
    },
    UNWARN: {
      CUSTOM_ID: "dash_unwarn_modal",
      TITLE: "حذف تحذير",
      FIELDS: {
        USER_ID: {
          CUSTOM_ID: "user_id",
          LABEL: "آيدي اللاعب",
          PLACEHOLDER: "YOUR_DISCORD_ID",
          REQUIRED: true,
          MIN_LENGTH: 15,
          MAX_LENGTH: 20,
          STYLE: "Short",
        },
        REASON: {
          CUSTOM_ID: "reason",
          LABEL: "سبب الحذف",
          PLACEHOLDER: "اكتب السبب...",
          REQUIRED: true,
          MIN_LENGTH: 3,
          MAX_LENGTH: 500,
          STYLE: "Paragraph",
        },
      },
    },
  },

  // ══════════════════════════════════════════════════════════════════════════
  // 📡 CHANNEL CONFIGURATIONS (for logging)
  // ══════════════════════════════════════════════════════════════════════════
  CHANNELS: {
    BAN_LOG: "YOUR_DISCORD_ID", // ضع هنا معرّف القناة المطابقة في سيرفرك (Channel ID)
    TEMP_BAN_LOG: "YOUR_DISCORD_ID", // ضع هنا معرّف القناة المطابقة في سيرفرك (Channel ID)
    BLACKLIST_LOG: "YOUR_DISCORD_ID", // ضع هنا معرّف القناة المطابقة في سيرفرك (Channel ID)
    WARN_LOG: "YOUR_DISCORD_ID", // ضع هنا معرّف القناة المطابقة في سيرفرك (Channel ID)
    UNBAN_LOG: "YOUR_DISCORD_ID", // ضع هنا معرّف القناة المطابقة في سيرفرك (Channel ID)
    UNBLACKLIST_LOG: "YOUR_DISCORD_ID", // ضع هنا معرّف القناة المطابقة في سيرفرك (Channel ID)
    UNWARN_LOG: "YOUR_DISCORD_ID", // ضع هنا معرّف القناة المطابقة في سيرفرك (Channel ID)
    ALL_ACTIONS_WARNINGS_LOG: "YOUR_DISCORD_ID", // ضع هنا معرّف القناة المطابقة في سيرفرك (Channel ID)
  },

  // ══════════════════════════════════════════════════════════════════════════
  // 🎨 EMBED COLOR SCHEME FOR EACH ACTION
  // ══════════════════════════════════════════════════════════════════════════
  COLORS: {
    BAN: "#FF0000", // Red for permanent ban
    TEMP_BAN: "#FFA500", // Orange for temporary ban
    BLACKLIST: "#8B0000", // Dark red for blacklist
    WARN: "#FFD700", // Gold for warning
    UNBAN: "#00FF00", // Green for unban
    UNBLACKLIST: "#00FF00", // Green for unblacklist
    UNWARN: "#87CEEB", // Sky blue for unwarn
  },

  // ══════════════════════════════════════════════════════════════════════════
  // 👑 PERMISSION BYPASS ROLES
  // These roles ALWAYS have access to all buttons regardless of ALLOWED_ROLES
  // ══════════════════════════════════════════════════════════════════════════
  BYPASS_ROLES: [
    "YOUR_DISCORD_ID", // Owner Discord User / Role
    "YOUR_DISCORD_ID", // Role: High Staff Role
  ],

  // ══════════════════════════════════════════════════════════════════════════
  // 🔐 PERMISSION ERROR MESSAGES
  // ══════════════════════════════════════════════════════════════════════════
  MESSAGES: {
    NO_PERMISSION: "ليس لديك صلاحية استخدام هذا الزر.",
    NO_PERMISSION_EMOJI: "⛔",
    USER_NOT_FOUND: "العضو غير موجود!",
    BOT_CANNOT_BAN: "لا يمكن حظر البوتات!",
    SUCCESS_BAN:
      "تم حظر **{username}** بشكل دائم.\n📋 **السبب:** {reason}\n🔗 **الدليل:** <{proof}>",
    SUCCESS_TEMP_BAN:
      "تم حظر **{username}** مؤقتاً لمدة **{duration} يوم**.\n📋 **السبب:** {reason}\n🔗 **الدليل:** <{proof}>",
    SUCCESS_BLACKLIST:
      "تم إضافة **{username}** للقائمة السوداء.\n📋 **السبب:** {reason}",
    SUCCESS_WARN: "تم تحذير **{username}**.\n📋 **السبب:** {reason}",
    SUCCESS_UNBAN: "تم فك الحظر عن **{username}** بنجاح.",
    SUCCESS_UNBLACKLIST: "تم إزالة **{username}** من القائمة السوداء بنجاح.",
    SUCCESS_UNWARN: "تم حذف التحذير عن **{username}** بنجاح.",
  },
};

module.exports = DASHBOARD_ACTIONS;
