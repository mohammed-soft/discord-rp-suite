/**
 * ============================================================
 * [إعدادات قابلة للتعديل السريع | Quick Configuration]
 * - استبدل كل "YOUR_DISCORD_ID" بمعرّف القناة أو الرتبة أو الفئة في سيرفرك.
 * - يمكنك أيضاً ضبط المعرّفات تلقائياً عبر أمر /setup أو لوحة التحكم الويب.
 * ============================================================
 */
/**
 * 🔐 Manage Admin Command Configuration
 * Updated automatically via Web Dashboard
 */

module.exports = {
  WHITELIST: {
    USER_IDS: [],
    ROLE_IDS: [
      "YOUR_DISCORD_ID", // Role: Staff | Owner ↫
      "YOUR_DISCORD_ID", // Role: Staff | Founder ↫
      "YOUR_DISCORD_ID", // Role: Staff | 𝐒𝐭𝐚𝐟𝐟 𝐌ａｎａ𝐠𝐞𝐫
      "YOUR_DISCORD_ID" // Role: Staff | 𝐀𝐬ｓｉｓｔａｎｔ 𝐒𝐭ａ𝐟𝐟 𝐌ａｎａｇ𝐞𝐫
    ]
  },
  COLORS: {
    PRIMARY: "#3498db",
    SUCCESS: "#2ecc71",
    ERROR: "#e74c3c",
    WARNING: "#f39c12",
    INFO: "#9b59b6",
    PROMOTE: "#27ae60",
    DEMOTE: "#e67e22",
    POINTS_UP: "#2ecc71",
    POINTS_DOWN: "#e74c3c",
    FIRE: "#c0392b"
  },
  MESSAGES: {
    PERMISSION_DENIED: "❌ ليس لديك الصلاحية لاستخدام هذا الأمر.",
    PERMISSION_DENIED_EN: "❌ You do not have permission to use this command.",
    TARGET_NOT_FOUND: "❌ العضو غير موجود في السيرفر!",
    TARGET_NOT_FOUND_EN: "❌ Member not found in the server!",
    TARGET_NOT_ADMIN: "❌ هذا العضو مواطن (ليس لديه رتبة إدارية) ولا يمكنك فتح لوحة الإدارة له!",
    TARGET_NOT_ADMIN_EN: "❌ This member is not an admin (no admin rank) and you cannot open the admin panel for them!",
    RANK_EQUAL_OR_HIGHER: "❌ لا يمكنك إدارة عضو رتبته أعلى منك أو مساوية!",
    RANK_EQUAL_OR_HIGHER_EN: "❌ You cannot manage a member with equal or higher rank than you!",
    NO_ADMIN_RANK: "❌ هذا العضو ليس لديه رتبة إدارية!",
    NO_ADMIN_RANK_EN: "❌ This member does not have an admin rank!",
    ALREADY_HIGHEST: "❌ هذا الإداري في أعلى رتبة ولا يمكن ترقيته أكثر!",
    ALREADY_HIGHEST_EN: "❌ This admin is already at the highest rank!",
    ALREADY_LOWEST: "❌ هذا الإداري في أدنى رتبة ولا يمكن تنزيله أكثر!",
    ALREADY_LOWEST_EN: "❌ This admin is already at the lowest rank!",
    ROLES_NOT_FOUND: "❌ لم يتم العثور على الرتب!",
    ROLES_NOT_FOUND_EN: "❌ Roles not found!",
    NO_ADMIN_ROLES: "❌ هذا العضو ليس لديه رتب إدارية!",
    NO_ADMIN_ROLES_EN: "❌ This member does not have any admin roles!",
    INVALID_POINTS: "❌ أدخل رقماً صحيحاً أكبر من أو يساوي 0!",
    INVALID_POINTS_EN: "❌ Please enter a valid number greater than or equal to 0!",
    PROMOTED: "✅ تم ترقية **{username}** من **{oldRank}** إلى **{newRank}**",
    PROMOTED_EN: "✅ Successfully promoted **{username}** from **{oldRank}** to **{newRank}**",
    DEMOTED: "✅ تم تنزيل **{username}** من **{oldRank}** إلى **{newRank}**",
    DEMOTED_EN: "✅ Successfully demoted **{username}** from **{oldRank}** to **{newRank}**",
    FIRED: "✅ تم فصل **{username}** وإزالة جميع رتبه الإدارية.",
    FIRED_EN: "✅ Successfully fired **{username}** and removed all admin roles.",
    POINTS_UPDATED: "✅ تم تعديل نقاط <@{userId}> من `{oldPoints}` إلى `{newPoints}` نقطة.\n📋 **السبب:** {reason}",
    POINTS_UPDATED_EN: "✅ Updated points for <@{userId}> from `{oldPoints}` to `{newPoints}` points.\n📋 **Reason:** {reason}"
  },
  BUTTONS: {
    EDIT_POINTS: {
      label: "تعديل النقاط",
      label_en: "Edit Points",
      emoji: "⚙️",
      style: "Secondary"
    },
    DEMOTE: {
      label: "تنزيل",
      label_en: "Demote",
      emoji: "⬇️",
      style: "Primary"
    },
    PROMOTE: {
      label: "ترقية",
      label_en: "Promote",
      emoji: "⬆️",
      style: "Primary"
    },
    FIRE: {
      label: "فصل",
      label_en: "Fire",
      emoji: "💼",
      style: "Danger"
    }
  },
  MODALS: {
    EDIT_POINTS_MODAL: {
      title: "تعديل نقاط الإداري",
      title_en: "Edit Admin Points",
      fields: {
        POINTS: {
          customId: "new_points",
          label: "النقاط الجديدة",
          label_en: "New Points",
          placeholder: "الحالي: ",
          placeholder_en: "Current: ",
          minLength: 1,
          maxLength: 6,
          required: true
        },
        REASON: {
          customId: "reason",
          label: "سبب التعديل",
          label_en: "Reason for Change",
          placeholder: "اكتب السبب هنا...",
          placeholder_en: "Type the reason here...",
          minLength: 1,
          maxLength: 500,
          required: true
        }
      }
    }
  },
  LOGGING: {
    LOG_CHANNEL_ID: "YOUR_DISCORD_ID", // ضع هنا معرّف القناة المطابقة في سيرفرك (Channel ID)
    ENABLED: true,
    TEMPLATES: {
      PROMOTE: {
        title: "⬆️ ترقية إداري",
        title_en: "⬆️ Admin Promoted",
        include_fields: [
          "admin",
          "executor",
          "action",
          "rank_change"
        ]
      },
      DEMOTE: {
        title: "⬇️ تنزيل إداري",
        title_en: "⬇️ Admin Demoted",
        include_fields: [
          "admin",
          "executor",
          "action",
          "rank_change"
        ]
      },
      FIRE: {
        title: "💼 فصل إداري",
        title_en: "💼 Admin Fired",
        include_fields: [
          "admin",
          "executor",
          "action",
          "roles_removed"
        ]
      },
      POINTS_EDIT: {
        title: "📊 تعديل النقاط",
        title_en: "📊 Points Edited",
        include_fields: [
          "admin",
          "executor",
          "reason",
          "points_change"
        ]
      }
    }
  },
  DM: {
    ENABLED: true,
    TEMPLATES: {
      PROMOTE: {
        title: "⬆️ مبروك! تم ترقيتك",
        title_en: "⬆️ Congratulations! You were promoted",
        include_old_rank: true,
        include_new_rank: true,
        include_executor: true
      },
      DEMOTE: {
        title: "⬇️ تم تنزيلك",
        title_en: "⬇️ You were demoted",
        include_old_rank: true,
        include_new_rank: true,
        include_executor: true
      },
      FIRE: {
        title: "💼 تم فصلك",
        title_en: "💼 You were fired",
        include_roles_removed: true,
        include_executor: true
      },
      POINTS_EDIT: {
        title: "📊 تم تعديل نقاطك",
        title_en: "📊 Your points were edited",
        include_old_points: true,
        include_new_points: true,
        include_reason: true,
        include_executor: true
      }
    }
  },
  FOOTER: {
    TEXT: "{SERVER_NAME} • لوحة الإدارة • manage_admin",
    TEXT_EN: "{SERVER_NAME} • Admin Panel • manage_admin"
  },
  SETTINGS: {
    AUTO_LOG: true,
    AUTO_DM: true,
    ALLOW_SAME_RANK: false,
    REQUIRE_HIGHER_RANK: true,
    DEFAULT_LANGUAGE: "ar"
  },
  SECURITY: {
    MIN_POINTS: 0,
    MAX_POINTS: 10000,
    AUDIT_LOG: true,
    REQUIRE_CONFIRMATION_FIRE: false,
    MAX_REASON_LENGTH: 500
  }
};
