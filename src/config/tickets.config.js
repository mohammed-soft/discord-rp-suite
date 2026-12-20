/**
 * ============================================================
 * [إعدادات قابلة للتعديل السريع | Quick Configuration]
 * - استبدل كل "YOUR_DISCORD_ID" بمعرّف القناة أو الرتبة أو الفئة في سيرفرك.
 * - يمكنك أيضاً ضبط المعرّفات تلقائياً عبر أمر /setup أو لوحة التحكم الويب.
 * ============================================================
 */
/**
 * 🎫 Tickets Configuration
 * Updated automatically via Web Dashboard
 */

module.exports = {
  TICKETS: {
    TICKET_LOG_CHANNEL_ID: "YOUR_DISCORD_ID", // ضع هنا معرّف القناة المطابقة في سيرفرك (Channel ID)
    TICKET_CLOSE_LOG_CHANNEL_ID: "YOUR_DISCORD_ID", // ضع هنا معرّف القناة المطابقة في سيرفرك (Channel ID)
    TRANSCRIPT_CHANNEL_ID: "YOUR_DISCORD_ID", // ضع هنا معرّف القناة المطابقة في سيرفرك (Channel ID)
    SUPPORT_ROLE_ID: "YOUR_DISCORD_ID", // Role: Staff | Support
    EMBED_COLOR: "#5C623C",
    PANEL: {
      AUTHOR_NAME: "نظام التذاكر | Ticket System",
      DESCRIPTION:
        "**🎫 مرحباً بكم في نظام التذاكر!**\n\nإذا كنت بحاجة إلى تقديم طلب أو استفسار، يرجى اختيار نوع التذكرة المناسب من القائمة أدناه.\n\nنظام التذاكر لدينا مصمم لتسهيل معالجة طلباتكم بشكل فعال وسريع. يمكنكم من خلاله تقديم الشكاوى، الاستفسارات، والطلبات المتعلقة بجوانب مختلفة.\n\nاختر النوع الذي يناسب حاجتك من القائمة أدناه، وسنكون سعداء بمساعدتك.\n\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n**🎫 قوانين وشروط فتح التذاكر:**\n\n**1.** يجب تقديم مقطع فيديو واضح وغير معدل لجميع أنواع التذاكر، حسب الشروط المحددة لكل نوع (برمجية، شكوى، تعويض)، مع شرح مفصل وتوفير جميع الأدلة المطلوبة مثل أيدي الأشخاص المعنيين.\n\n**2.** المقاطع الكبيرة ترفع على **GoFile** ويتم إرسال الرابط، وأي تكت يفتح دون استكمال المتطلبات سيتم إغلاقه فورًا.\n\n**3.** يمنع الإساءة أو عمل منشن داخل التكت، وأي مخالفة لشروط التذاكر تؤدي إلى رفضها أو إغلاقها مباشرة.\n\n**4.** في حال تم إغلاق التكت سيتم إرسال رسالة لك في الخاص فيها حل المشكلة وسجل للمحادثات داخل التذكرة.\n\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━",
      FOOTER_TEXT: "Discord RP Suite • Server © All Rights Reserved",
      SELECT_PLACEHOLDER: "...إضغط هنا لاختيار نوع التذكرة 🏷️",
      BACK_LABEL: "اختر نوع التذكرة",
      BACK_DESCRIPTION: "العودة للقائمة الرئيسية — اختر نوع التذكرة عند الحاجة",
      TYPE_OPTION_DESCRIPTION_FALLBACK: "اضغط لفتح التذكرة",
      CONTENT_PREFIX: "@everyone",
    },
    BUTTON_LABELS: {
      GO_TO_TICKET: "الانتقال إلى التذكرة",
      CLAIM: "استلام التذكرة",
      TRANSFER: "تحويل التذكرة",
      CLOSE: "إغلاق التذكرة",
      PING_USER: "تنبيه اللاعب",
      PING_ADMIN: "نداء للمسؤول",
      RATING_SATISFIED: "🟢 راضٍ عن الخدمة",
      RATING_NOT_SATISFIED: "🎫 غير راضٍ",
    },
    EMBED_TEXT: {
      WELCOME_TITLE: "{panel_emoji} {category}",
      WELCOME_FOOTER: "Ticket: {ticket_number}",
      CLAIM_TITLE: "تم استلام التذكرة",
      CLAIM_BODY:
        "**التذكرة:** {ticket_channel}\n**الإداري:** {admin_mention}\n**الوقت:** {time}",
      TRANSFER_SELECT_PLACEHOLDER: "اختر القسم الجديد لتحويل التذكرة",
      TRANSFER_PROMPT: "{transfer_emoji} **اختر القسم الجديد لتحويل التذكرة:**",
      TRANSFER_TITLE: "{transfer_emoji} تم تحويل التذكرة",
      TRANSFER_BODY:
        "**القسم الجديد:** {new_category}\n\n{reason_emoji} **التفاصيل:**\n• تم إلغاء الاستلام السابق\n• التذكرة متاحة للاستلام من قبل الفريق المختص\n• بواسطة: {admin_mention}",
      PING_USER_TITLE: "🔔 تنبيه إداري",
      PING_USER_DESCRIPTION:
        "مرحباً، تم توجيه إشعار لك من قِبل الإدارة بخصوص تذكرتك المفتوحة.\n\n⏳ **ملاحظة هامة:** يُرجى التوجه إلى التذكرة والتجاوب مع الإدارة في أسرع وقت ممكن. استمرارية عدم التجاوب قد تؤدي إلى إغلاق التذكرة تلقائياً واتخاذ الإجراء المناسب.",
      PING_USER_FOOTER:
        "يُرجى مراجعة التذكرة والتجاوب مع الإدارة حتى نتمكن من خدمتك وإكمال الإجراءات.",
      PING_USER_FIELD_BY: "بواسطة",
      PING_USER_BODY:
        "تم تنبيهك من قبل {admin_mention} في تذكرتك #{ticket_number}",
      PING_ADMIN_TITLE: "📢 إشعار: طلب مساعدة إدارية",
      PING_ADMIN_DESCRIPTION:
        "مرحباً بفريق الإدارة،\nيُرجى الانتقال والتواصل مع التذكرة الموضحة في أقرب وقت ممكن.",
      PING_ADMIN_FOOTER:
        "يُرجى من الإداري المستلم مباشرة التذكرة واستكمال الإجراءات اللازمة — الفريق",
      PING_ADMIN_FIELD_REF: "المرجع",
      PING_ADMIN_FIELD_REQUESTER: "🔔 يطلب من",
      PING_ADMIN_BODY:
        "**التذكرة:** #{ticket_number}\n**القسم:** {category_label}\n**الطالب:** {admin_mention}\n**الوقت:** {time}\n\nيرجى مراجعة التذكرة في أقرب وقت ممكن.",
      ESCALATE_TITLE: "{escalate_emoji} تم رفع التذكرة",
      ESCALATE_BODY:
        "**التذكرة:** #{ticket_number}\n**القسم:** {category_label}\n**تم الرفع بواسطة:** {admin_mention}\n**الوقت:** {time}\n\nتم رفع التذكرة للإدارة العليا للمراجعة.",
      QUICK_REPLY_PLACEHOLDER: "اختر رد سريع",
      QUICK_REPLY_PROMPT: "{ping_admin_emoji} **اختر رد سريع:**",
      QUICK_REPLY_SENT_TITLE: "{auto_reply_emoji} رد تلقائي",
      QUICK_REPLY_FOOTER: "بواسطة: {username}",
    },
    CLOSE: {
      MODAL_TITLE: "إغلاق التذكرة",
      MODAL_REASON_LABEL: "سبب الإغلاق (اختياري)",
      MODAL_REASON_PLACEHOLDER:
        "مثال: تم تعويض اللاعب، أو لم يتم إثبات المخالفة",
      DEFAULT_CLOSE_REASON: "تم إغلاق التذكرة",
      PROCESSING_MESSAGE: "**جاري إنشاء الترانسكريبت وإغلاق التذكرة...**",
      CHANNEL_EMBED_TITLE: "🔐 تم إغلاق التذكرة",
      CHANNEL_EMBED_BODY:
        "**السبب:** {reason}\n**تم الإغلاق بواسطة:** {closer}\n**الوقت:** {time}",
      CHANNEL_EMBED_FOOTER: "Ticket: {ticket_number}",
      LOG_EMBED_TITLE: "📋 سجل إغلاق تذكرة",
      LOG_NOTES_FIELD: "📝 ملاحظات",
      LOG_FOOTER: "{SERVER_NAME} • نظام التذاكر",
      FORCE_CLOSE_EMBED_TITLE: "🔒 إغلاق تلقائي للتذكرة",
    },
    DM: {
      AUTHOR_NAME: "Discord RP Suite | Management System",
      AUTHOR_ICON_URL:
        "https://example.com/your-server-banner.png",
      RECEIPT_TITLE: "إيصال إغلاق التذكرة | Ticket Receipt",
      RECEIPT_DESCRIPTION:
        "مرحباً، شكراً لتواصلك مع فريق الإدارة. تم إغلاق التذكرة بنجاح وأرشفة المحادثة، يمكنك مراجعة التفاصيل أدناه.",
      RECEIPT_FOOTER: "{SERVER_NAME} • Management System",
      NOT_CLAIMED: "لم يتم الاستلام",
      FIELD_TICKET: "التذكرة",
      FIELD_CATEGORY: "النوع",
      FIELD_STAFF: "الإداري المستلم",
      FIELD_CLOSED_BY: "أُغلقت بواسطة",
      FIELD_TIMELINE: "السجل الزمني",
      FIELD_REASON: "سبب الإغلاق",
    },
    RATING: {
      SUCCESS_AUTHOR_NAME: "نظام تقييم التذاكر | Ticket Rating System",
      SUCCESS_TITLE: "✅ تم استلام تقييمك بنجاح",
      SUCCESS_DESCRIPTION:
        "شكراً لك، رأيك يساعدنا على تحسين جودة خدمة التذاكر.\n\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n{rating_author_emoji} **تفاصيل التقييم:**\n• **التقييم:** `{rating_text}`\n• **التذكرة:** `#{ticket_number}`\n• **الإداري:** {claimed_by_mention}\n\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━",
      LOG_AUTHOR_NAME: "{rating_author_emoji} تقييم جديد للتذكرة",
      LOG_TITLE: "{rating_log_emoji} تم استلام تقييم جديد للتذكرة!",
      LOG_FOOTER: "نظام التذاكر • {username}",
    },
    HIGH_STAFF_ROLE_ID: "YOUR_DISCORD_ID", // Role: High Staff Role
    STAFF_MANAGER_ROLE_ID: "YOUR_DISCORD_ID", // Role: Staff | 𝐒𝐭𝐚𝐟𝐟 𝐌ａｎａ𝐠𝐞𝐫
    PING_ADMIN_EMBED_COLOR: "#5C623C",
    PING_USER_EMBED_COLOR: "#5C623C",
    ADMIN_POINTS_NOTIFY_IN_CHANNEL: false,
    MILITARY_SERVICE_TICKET_KEYS: [],
    TICKETS_NO_POINTS: [
      "store-ticket",
      "medic-inquiry",
      "medic-complaint",
      "military-inquiry",
      "military-complaint",
      "moj-inquiry",
      "lawyer-complaint",
    ],
    GLOBAL_ADMINS: [
      "YOUR_DISCORD_ID", // Role: Staff | Owner ↫
      "YOUR_DISCORD_ID", // Role: Staff | Founder ↫
      "YOUR_DISCORD_ID", // Role: Staff | High Management
    ],
    BUTTON_EMOJIS: {
      CLAIM: "🎫",
      TRANSFER: "🎫",
      CLOSE: "🎫",
      ADD_USER: "🎫",
      REMOVE_USER: "🎫",
      VOICE: "🎫",
      PING_ADMIN: "🎫",
      PING_USER: "🎫",
      QUICK_REPLIES: "🎫",
    },
    TYPES: {
      support: {
        label: "دعم فني واستفسارات",
        emoji: "🎫",
        description: "طرح استفسارات عامة حول اللعبة",
        categoryId: "YOUR_DISCORD_ID", // ضع هنا معرّف القناة المطابقة في سيرفرك (Channel ID)
        supportRoleId: "YOUR_DISCORD_ID", // Role: Staff | Management
        questionnaire:
          "```fix\nاستبيان دعم فني واستفسارات```\n\n🆔 `Your Name - أسمك:`\n📄 `Question - سؤالك:`\n📁 `Details - تفاصيل إضافية (اختياري):`\n\n**يرجى توفير أكبر قدر من التفاصيل**",
        form: {
          title: "استبيان دعم فني واستفسارات",
          fields: [
            {
              label: "Your Name - أسمك",
              emoji: "🆔",
            },
            {
              label: "Question - سؤالك",
              emoji: "📄",
            },
            {
              label: "Details - تفاصيل إضافية (اختياري)",
              emoji: "📁",
            },
          ],
          note: "**يرجى توفير أكبر قدر من التفاصيل**",
        },
        permissions: {
          canClaim: [
            "YOUR_DISCORD_ID", // Role: Staff | Management
            "YOUR_DISCORD_ID", // Role: Staff | Support Manager
            "YOUR_DISCORD_ID", // Role: Staff | Assist Support Manager
          ],
          canClose: [
            "YOUR_DISCORD_ID", // Role: Staff | Management
            "YOUR_DISCORD_ID", // Role: Staff | Support Manager
            "YOUR_DISCORD_ID", // Role: Staff | Assist Support Manager
          ],
          canTransfer: [
            "YOUR_DISCORD_ID", // Role: Staff | Management
            "YOUR_DISCORD_ID", // Role: Staff | Support Manager
            "YOUR_DISCORD_ID", // Role: Staff | Assist Support Manager
          ],
          canPingUser: [
            "YOUR_DISCORD_ID", // Role: Staff | Management
            "YOUR_DISCORD_ID", // Role: Staff | Support Manager
            "YOUR_DISCORD_ID", // Role: Staff | Assist Support Manager
          ],
          canManageUsers: [
            "YOUR_DISCORD_ID", // Role: Staff | Support Manager
            "YOUR_DISCORD_ID", // Role: Staff | Assist Support Manager
          ],
        },
      },
      "complaint-player": {
        label: "شكوى على لاعب",
        emoji: "🎫",
        description: "تقديم شكوى على لاعب آخر",
        categoryId: "YOUR_DISCORD_ID", // ضع هنا معرّف القناة المطابقة في سيرفرك (Channel ID)
        supportRoleId: "YOUR_DISCORD_ID", // Role: Staff | Reports Manager
        questionnaire:
          "```fix\nاستبيان شكوى على لاعب```\n\n🆔 `Your Name - أسمك:`\n📅 `Date - تاريخ المُخالفة:`\n👤 `ID - هوية المُخالف:`\n📋 `The Rule - القانون المُنتهك:`\n📄 `Explain The Issue - شرح المشكلة:`\n📁 `Video - دليل (لا يقل عن 10 دقائق):` [Go File](https://gofile.io/welcome)\n\n**يجب الالتزام بالاستبيان لتجنب أقفال التذكرة**",
        form: {
          title: "استبيان شكوى على لاعب",
          fields: [
            {
              label: "Your Name - أسمك",
              emoji: "🆔",
            },
            {
              label: "Date - تاريخ المُخالفة",
              emoji: "📅",
            },
            {
              label: "ID - هوية المُخالف",
              emoji: "👤",
            },
            {
              label: "The Rule - القانون المُنتهك",
              emoji: "📋",
            },
            {
              label: "Explain The Issue - شرح المشكلة",
              emoji: "📄",
            },
            {
              label: "Video - دليل (لا يقل عن 10 دقائق)",
              emoji: "📁",
              helpText: "[Go File](https://gofile.io/welcome)",
            },
          ],
          note: "# `يجب الالتزام بالاستبيان لتجنب أقفال التذكرة`",
        },
        permissions: {
          canClaim: [
            "YOUR_DISCORD_ID", // Role: Staff | Reports Manager
            "YOUR_DISCORD_ID", // Role: Staff | Assist Reports Manager
          ],
          canClose: [
            "YOUR_DISCORD_ID", // Role: Staff | Reports Manager
            "YOUR_DISCORD_ID", // Role: Staff | Assist Reports Manager
          ],
          canTransfer: [
            "YOUR_DISCORD_ID", // Role: Staff | Reports Manager
            "YOUR_DISCORD_ID", // Role: Staff | Assist Reports Manager
          ],
          canPingUser: [
            "YOUR_DISCORD_ID", // Role: Staff | Reports Manager
            "YOUR_DISCORD_ID", // Role: Staff | Assist Reports Manager
          ],
          canManageUsers: [
            "YOUR_DISCORD_ID", // Role: Staff | Reports Manager
            "YOUR_DISCORD_ID", // Role: Staff | Assist Reports Manager
          ],
        },
      },
      "complaint-admin": {
        label: "شكوى على إداري",
        emoji: "🎫",
        description: "تقديم شكوى على عضو في الإدارة",
        categoryId: "YOUR_DISCORD_ID", // ضع هنا معرّف القناة المطابقة في سيرفرك (Channel ID)
        supportRoleId: "YOUR_DISCORD_ID", // Role: Staff | High Management
        questionnaire:
          "```fix\nاستبيان شكوى على إداري```\n\n🆔 `Your Name - أسمك:`\n🕵️ `Staff Name - أسم الأداري:`\n📅 `Date - تاريخ المُخالفة:`\n👤 `ID - هوية المُخالف:`\n📋 `The Rule - القانون المُنتهك:`\n📄 `Explain The Issue - شرح المشكلة:`\n📁 `Video - دليل (لا يقل عن 10 دقائق):` [Go File](https://gofile.io/welcome)\n\n**يجب الالتزام بالاستبيان لتجنب أقفال التذكرة**",
        form: {
          title: "استبيان شكوى على إداري",
          fields: [
            {
              label: "Your Name - أسمك",
              emoji: "🆔",
            },
            {
              label: "Staff Name - أسم الأداري",
              emoji: "🕵️",
            },
            {
              label: "Date - تاريخ المُخالفة",
              emoji: "📅",
            },
            {
              label: "ID - هوية المُخالف",
              emoji: "👤",
            },
            {
              label: "The Rule - القانون المُنتهك",
              emoji: "📋",
            },
            {
              label: "Explain The Issue - شرح المشكلة",
              emoji: "📄",
            },
            {
              label: "Video - دليل (لا يقل عن 10 دقائق)",
              emoji: "📁",
              helpText: "[Go File](https://gofile.io/welcome)",
            },
          ],
          note: "# `يجب الالتزام بالاستبيان لتجنب أقفال التذكرة`",
        },
        permissions: {
          canClaim: [
            "YOUR_DISCORD_ID", // Role: Staff | Reports Manager
            "YOUR_DISCORD_ID", // Role: Staff | High Management
            "YOUR_DISCORD_ID", // Role: Staff | Assist Reports Manager
          ],
          canClose: [
            "YOUR_DISCORD_ID", // Role: Staff | Reports Manager
            "YOUR_DISCORD_ID", // Role: Staff | High Management
            "YOUR_DISCORD_ID", // Role: Staff | Assist Reports Manager
          ],
          canTransfer: [
            "YOUR_DISCORD_ID", // Role: Staff | Reports Manager
            "YOUR_DISCORD_ID", // Role: Staff | High Management
            "YOUR_DISCORD_ID", // Role: Staff | Assist Reports Manager
          ],
          canPingUser: [
            "YOUR_DISCORD_ID", // Role: Staff | Reports Manager
            "YOUR_DISCORD_ID", // Role: Staff | High Management
            "YOUR_DISCORD_ID", // Role: Staff | Assist Reports Manager
          ],
          canManageUsers: [
            "YOUR_DISCORD_ID", // Role: Staff | Reports Manager
            "YOUR_DISCORD_ID", // Role: Staff | High Management
            "YOUR_DISCORD_ID", // Role: Staff | Assist Reports Manager
          ],
        },
      },
      "ban-appeal": {
        label: "مراجعة باند",
        emoji: "🎫",
        description: "لتقديم طلب مراجعة أو فك الحظر (الباند).",
        categoryId: "YOUR_DISCORD_ID", // ضع هنا معرّف القناة المطابقة في سيرفرك (Channel ID)
        supportRoleId: "YOUR_DISCORD_ID", // Role: Staff | Banned Ticket
        questionnaire:
          "```fix\nاستبيان فك حظر```\n\n🆔 `Your Name - أسمك:`\n💻 `Ban-ID - كود الحظر:`\n🕐 `Ban-Time - مدة الحظر:`\n📸 `Ban Image - صورة للحظر:`\n✏️ `Ban-Reason - سبب الحظر:`\n📄 `Explain The Issue - شرح المشكلة:`\n📖 `Why revoke - سبب مقنع لفك الحظر:`\n📁 `Video - دليل (لا يقل عن 10 دقائق):` [Go File](https://gofile.io/welcome)\n\n**يجب الالتزام بالاستبيان لتجنب أقفال التذكرة**",
        form: {
          title: "استبيان فك حظر",
          fields: [
            {
              label: "Your Name - أسمك",
              emoji: "🆔",
            },
            {
              label: "Ban-ID - كود الحظر",
              emoji: "💻",
            },
            {
              label: "Ban-Time - مدة الحظر",
              emoji: "🕐",
            },
            {
              label: "Ban Image - صورة للحظر",
              emoji: "📸",
            },
            {
              label: "Ban-Reason - سبب الحظر",
              emoji: "✏️",
            },
            {
              label: "Explain The Issue - شرح المشكلة",
              emoji: "📄",
            },
            {
              label: "Why revoke - سبب مقنع لفك الحظر",
              emoji: "📖",
            },
            {
              label: "Video - دليل (لا يقل عن 10 دقائق)",
              emoji: "📁",
              helpText: "[Go File](https://gofile.io/welcome)",
            },
          ],
          note: "# `يجب الالتزام بالاستبيان لتجنب أقفال التذكرة`",
        },
        permissions: {
          canClaim: [
            "YOUR_DISCORD_ID", // Role: Staff | Banned Ticket
            "YOUR_DISCORD_ID", // Role: Staff | Banned Manager
            "YOUR_DISCORD_ID", // Role: Staff | Assist Ban Manager
            "YOUR_DISCORD_ID", // Role: Staff | Banned Team
          ],
          canClose: [
            "YOUR_DISCORD_ID", // Role: Staff | Banned Ticket
            "YOUR_DISCORD_ID", // Role: Staff | Banned Manager
            "YOUR_DISCORD_ID", // Role: Staff | Assist Ban Manager
            "YOUR_DISCORD_ID", // Role: Staff | Banned Team
          ],
          canTransfer: [
            "YOUR_DISCORD_ID", // Role: Staff | Banned Ticket
            "YOUR_DISCORD_ID", // Role: Staff | Banned Manager
            "YOUR_DISCORD_ID", // Role: Staff | Assist Ban Manager
            "YOUR_DISCORD_ID", // Role: Staff | Banned Team
          ],
          canPingUser: [
            "YOUR_DISCORD_ID", // Role: Staff | Banned Ticket
            "YOUR_DISCORD_ID", // Role: Staff | Banned Manager
            "YOUR_DISCORD_ID", // Role: Staff | Assist Ban Manager
            "YOUR_DISCORD_ID", // Role: Staff | Banned Team
          ],
          canManageUsers: [
            "YOUR_DISCORD_ID", // Role: Staff | Banned Ticket
            "YOUR_DISCORD_ID", // Role: Staff | Banned Manager
            "YOUR_DISCORD_ID", // Role: Staff | Assist Ban Manager
          ],
        },
      },
      compensation: {
        label: "طلب تعويض",
        emoji: "🎫",
        description: "طلب تعويض عن خسارة أو ضرر",
        categoryId: "YOUR_DISCORD_ID", // ضع هنا معرّف القناة المطابقة في سيرفرك (Channel ID)
        supportRoleId: "YOUR_DISCORD_ID", // Role: Staff | Compensation official
        questionnaire:
          "```fix\nاستبيان تذكرة تعويض```\n\n🆔 `Your Name - أسمك:`\n🔧 `Missed items - المُعدات المفقودة:`\n📁 `Video - دليل عن طريق:` [Go File](https://gofile.io/welcome)\n\n**يجب الالتزام بالاستبيان لتجنب أقفال التذكرة**",
        form: {
          title: "استبيان تذكرة تعويض",
          fields: [
            {
              label: "Your Name - أسمك",
              emoji: "🆔",
            },
            {
              label: "Missed items - المُعدات المفقودة",
              emoji: "🔧",
            },
            {
              label: "Video - دليل عن طريق",
              emoji: "📁",
              helpText: "[Go File](https://gofile.io/welcome)",
            },
          ],
          note: "# `يجب الالتزام بالاستبيان لتجنب أقفال التذكرة`",
        },
        permissions: {
          canClaim: [
            "YOUR_DISCORD_ID", // Role: Staff | Compensation Manager
            "YOUR_DISCORD_ID", // Role: Staff | Assist Compensation Manager
            "YOUR_DISCORD_ID", // Role: Staff | Compensation official
            "YOUR_DISCORD_ID", // Role: Staff | Compensation official
          ],
          canClose: [
            "YOUR_DISCORD_ID", // Role: Staff | Compensation Manager
            "YOUR_DISCORD_ID", // Role: Staff | Assist Compensation Manager
            "YOUR_DISCORD_ID", // Role: Staff | Compensation official
            "YOUR_DISCORD_ID", // Role: Staff | Compensation official
          ],
          canTransfer: [
            "YOUR_DISCORD_ID", // Role: Staff | Compensation Manager
            "YOUR_DISCORD_ID", // Role: Staff | Assist Compensation Manager
            "YOUR_DISCORD_ID", // Role: Staff | Compensation official
            "YOUR_DISCORD_ID", // Role: Staff | Compensation official
          ],
          canPingUser: [
            "YOUR_DISCORD_ID", // Role: Staff | Compensation Manager
            "YOUR_DISCORD_ID", // Role: Staff | Assist Compensation Manager
            "YOUR_DISCORD_ID", // Role: Staff | Compensation official
            "YOUR_DISCORD_ID", // Role: Staff | Compensation official
          ],
          canManageUsers: [
            "YOUR_DISCORD_ID", // Role: Staff | Compensation Manager
            "YOUR_DISCORD_ID", // Role: Staff | Assist Compensation Manager
          ],
        },
      },
      "bug-report": {
        label: "المشاكل البرمجية وحل الثغرات",
        emoji: "🎫",
        description: "التبليغ عن مشاكل تقنية وثغرات في اللعبة.",
        categoryId: "YOUR_DISCORD_ID", // ضع هنا معرّف القناة المطابقة في سيرفرك (Channel ID)
        supportRoleId: "YOUR_DISCORD_ID", // Role: Staff | Dev Director
        questionnaire:
          "```fix\nاستبيان مشاكل برمجية```\n\n🆔 `Your Name - أسمك:`\n🔧 `The Issue - شرح الثغرة:`\n📁 `Video - دليل عن طريق:` [Go File](https://gofile.io/welcome)\n\n**يجب الالتزام بالاستبيان لتجنب أقفال التذكرة**",
        form: {
          title: "استبيان مشاكل برمجية",
          fields: [
            {
              label: "Your Name - أسمك",
              emoji: "🆔",
            },
            {
              label: "The Issue - شرح الثغرة",
              emoji: "🔧",
            },
            {
              label: "Video - دليل عن طريق",
              emoji: "📁",
              helpText: "[Go File](https://gofile.io/welcome)",
            },
          ],
          note: "# `يجب الالتزام بالاستبيان لتجنب أقفال التذكرة`",
        },
        permissions: {
          canClaim: [
            "YOUR_DISCORD_ID", // Role: Staff | Dev Director
            "YOUR_DISCORD_ID", // Role: Staff | Reports Manager
            "YOUR_DISCORD_ID", // Role: Staff | Assist Reports Manager
          ],
          canClose: [
            "YOUR_DISCORD_ID", // Role: Staff | Dev Director
            "YOUR_DISCORD_ID", // Role: Staff | Reports Manager
            "YOUR_DISCORD_ID", // Role: Staff | Assist Reports Manager
          ],
          canTransfer: [
            "YOUR_DISCORD_ID", // Role: Staff | Dev Director
            "YOUR_DISCORD_ID", // Role: Staff | Reports Manager
            "YOUR_DISCORD_ID", // Role: Staff | Assist Reports Manager
          ],
          canPingUser: [
            "YOUR_DISCORD_ID", // Role: Staff | Dev Director
            "YOUR_DISCORD_ID", // Role: Staff | Reports Manager
            "YOUR_DISCORD_ID", // Role: Staff | Assist Reports Manager
          ],
          canManageUsers: [
            "YOUR_DISCORD_ID", // Role: Staff | Dev Director
            "YOUR_DISCORD_ID", // Role: Staff | Reports Manager
            "YOUR_DISCORD_ID", // Role: Staff | Assist Reports Manager
          ],
        },
      },
      "transfer of management": {
        label: "النقل الإداري",
        emoji: "🎫",
        description: "طلب نقل إداري",
        categoryId: "YOUR_DISCORD_ID", // ضع هنا معرّف القناة المطابقة في سيرفرك (Channel ID)
        supportRoleId: "YOUR_DISCORD_ID", // Role: Staff | Dev Director
        questionnaire:
          "```fix\nاستبيان مشاكل برمجية```\n\n🆔 `Your Name - أسمك:`\n🔧 `The Issue - شرح الثغرة:`\n📁 `Video - دليل عن طريق:` [Go File](https://gofile.io/welcome)\n\n**يجب الالتزام بالاستبيان لتجنب أقفال التذكرة**",
        form: {
          title: "استبيان مشاكل برمجية",
          fields: [
            {
              label: "Your Name - أسمك",
              emoji: "🆔",
            },
            {
              label: "The Age - العمر",
              emoji: "🔧",
            },
            {
              label: "The Proof - إثباتات النقل",
              emoji: "🔧",
            },
          ],
          note: "# `يجب الالتزام بالاستبيان لتجنب أقفال التذكرة`",
        },
        permissions: {
          canClaim: [
            "YOUR_DISCORD_ID", // Role: Staff | 𝐒𝐭𝐚𝐟𝐟 𝐌ａｎａ𝐠𝐞𝐫
            "YOUR_DISCORD_ID", // Role: Staff | 𝐀𝐬ｓｉｓｔａｎｔ 𝐒𝐭ａ𝐟𝐟 𝐌ａｎａｇ𝐞𝐫
          ],
          canClose: [
            "YOUR_DISCORD_ID", // Role: Staff | 𝐒𝐭𝐚𝐟𝐟 𝐌ａｎａ𝐠𝐞𝐫
            "YOUR_DISCORD_ID", // Role: Staff | 𝐀𝐬ｓｉｓｔａｎｔ 𝐒𝐭ａ𝐟𝐟 𝐌ａｎａｇ𝐞𝐫
          ],
          canTransfer: [
            "YOUR_DISCORD_ID", // Role: Staff | 𝐒𝐭𝐚𝐟𝐟 𝐌ａｎａ𝐠𝐞𝐫
            "YOUR_DISCORD_ID", // Role: Staff | 𝐀𝐬ｓｉｓｔａｎｔ 𝐒𝐭ａ𝐟𝐟 𝐌ａｎａｇ𝐞𝐫
          ],
          canPingUser: [
            "YOUR_DISCORD_ID", // Role: Staff | 𝐒𝐭𝐚𝐟𝐟 𝐌ａｎａ𝐠𝐞𝐫
            "YOUR_DISCORD_ID", // Role: Staff | 𝐀𝐬ｓｉｓｔａｎｔ 𝐒𝐭ａ𝐟𝐟 𝐌ａｎａｇ𝐞𝐫
          ],
          canManageUsers: [
            "YOUR_DISCORD_ID", // Role: Staff | 𝐒𝐭𝐚𝐟𝐟 𝐌ａｎａ𝐠𝐞𝐫
            "YOUR_DISCORD_ID", // Role: Staff | 𝐀𝐬ｓｉｓｔａｎｔ 𝐒𝐭ａ𝐟𝐟 𝐌ａｎａｇ𝐞𝐫
          ],
        },
      },
      "military-inquiry": {
        label: "استفسارات العسكرية",
        emoji: "🎫",
        description: "طرح استفسارات حول النظام العسكري.",
        categoryId: "YOUR_DISCORD_ID", // ضع هنا معرّف القناة المطابقة في سيرفرك (Channel ID)
        supportRoleId: "YOUR_DISCORD_ID", // Role: Military | Management
        questionnaire:
          "```fix\nاستبيان استفسارات عسكرية```\n\n🆔 `Your Name - أسمك:`\n📄 `Reason - سبب الاستفسار:`\n📁 `Video - دليل عن طريق:` [Go File](https://gofile.io/welcome)\n\n**يجب الالتزام في النموذج لتجنب إغلاق التذكرة**",
        form: {
          title: "استبيان استفسارات عسكرية",
          fields: [
            {
              label: "Your Name - أسمك",
              emoji: "🆔",
            },
            {
              label: "Reason - سبب الاستفسار",
              emoji: "📄",
            },
            {
              label: "Video - دليل عن طريق",
              emoji: "📁",
              helpText: "[Go File](https://gofile.io/welcome)",
            },
          ],
          note: "**يجب الالتزام في النموذج لتجنب إغلاق التذكرة**",
        },
        permissions: {
          canClaim: [
            "YOUR_DISCORD_ID", // Role: Military | Management
          ],
          canClose: [
            "YOUR_DISCORD_ID", // Role: Military | Management
          ],
          canTransfer: [
            "YOUR_DISCORD_ID", // Role: Military | Management
          ],
          canPingUser: [
            "YOUR_DISCORD_ID", // Role: Military | Management
          ],
          canManageUsers: [
            "YOUR_DISCORD_ID", // Role: Military | Management
          ],
        },
      },
      "military-complaint": {
        label: "شكوى على عسكري",
        emoji: "🎫",
        description: "تقديم شكوى ضد أحد العسكريين.",
        categoryId: "YOUR_DISCORD_ID", // ضع هنا معرّف القناة المطابقة في سيرفرك (Channel ID)
        supportRoleId: "YOUR_DISCORD_ID", // Role: Military | Complaints Official
        questionnaire:
          "```fix\nاستبيان شكوى على عسكري```\n\n👮 `Officer Name - أسم العسكري:`\n🆔 `BadgeNumber - كود العسكري:`\n📄 `Reason - سبب الشكوى:`\n📁 `Video - دليل عن طريق:` [Go File](https://gofile.io/welcome)\n\n**يجب الالتزام بالاستبيان لتجنب أقفال التذكرة**",
        form: {
          title: "استبيان شكوى على عسكري",
          fields: [
            {
              label: "Officer Name - أسم العسكري",
              emoji: "👮",
            },
            {
              label: "BadgeNumber - كود العسكري",
              emoji: "🆔",
            },
            {
              label: "Reason - سبب الشكوى",
              emoji: "📄",
            },
            {
              label: "Video - دليل عن طريق",
              emoji: "📁",
              helpText: "[Go File](https://gofile.io/welcome)",
            },
          ],
          note: "# `يجب الالتزام بالاستبيان لتجنب أقفال التذكرة`",
        },
        permissions: {
          canClaim: [
            "YOUR_DISCORD_ID", // Role: Military | Complaints Manager
            "YOUR_DISCORD_ID", // Role: Military | Complaints Official
            "YOUR_DISCORD_ID", // Role: Military | Management
          ],
          canClose: [
            "YOUR_DISCORD_ID", // Role: Military | Complaints Manager
            "YOUR_DISCORD_ID", // Role: Military | Complaints Official
            "YOUR_DISCORD_ID", // Role: Military | Management
          ],
          canTransfer: [
            "YOUR_DISCORD_ID", // Role: Military | Complaints Manager
            "YOUR_DISCORD_ID", // Role: Military | Complaints Official
            "YOUR_DISCORD_ID", // Role: Military | Management
          ],
          canPingUser: [
            "YOUR_DISCORD_ID", // Role: Military | Complaints Manager
            "YOUR_DISCORD_ID", // Role: Military | Complaints Official
            "YOUR_DISCORD_ID", // Role: Military | Management
          ],
          canManageUsers: [
            "YOUR_DISCORD_ID", // Role: Military | Complaints Manager
            "YOUR_DISCORD_ID", // Role: Military | Complaints Official
          ],
        },
      },
      "medic-inquiry": {
        label: "تكت استفسارات عن الإسعاف",
        emoji: "🎫",
        description: "طرح استفسارات حول نظام الإسعاف.",
        categoryId: "YOUR_DISCORD_ID", // ضع هنا معرّف القناة المطابقة في سيرفرك (Channel ID)
        supportRoleId: "YOUR_DISCORD_ID", // Role: EMS | Management
        questionnaire:
          "```fix\nاستبيان استفسارات الإسعاف```\n\n🆔 `Your Name - أسمك:`\n📄 `Question - سؤالك:`\n📁 `Details - تفاصيل إضافية (اختياري):`\n\n**يرجى توفير أكبر قدر من التفاصيل**",
        form: {
          title: "استبيان استفسارات الإسعاف",
          fields: [
            {
              label: "Your Name - أسمك",
              emoji: "🆔",
            },
            {
              label: "Question - سؤالك",
              emoji: "📄",
            },
            {
              label: "Details - تفاصيل إضافية (اختياري)",
              emoji: "📁",
            },
          ],
          note: "**يرجى توفير أكبر قدر من التفاصيل**",
        },
        permissions: {
          canClaim: [
            "YOUR_DISCORD_ID", // Role: EMS | Management
          ],
          canClose: [
            "YOUR_DISCORD_ID", // Role: EMS | Management
          ],
          canTransfer: [
            "YOUR_DISCORD_ID", // Role: EMS | Management
          ],
          canPingUser: [
            "YOUR_DISCORD_ID", // Role: EMS | Management
          ],
          canManageUsers: [
            "YOUR_DISCORD_ID", // Role: EMS | Management
          ],
        },
      },
      "medic-complaint": {
        label: "شكوى على مسعف",
        emoji: "🎫",
        description: "تقديم شكوى ضد أحد المسعفين.",
        categoryId: "YOUR_DISCORD_ID", // ضع هنا معرّف القناة المطابقة في سيرفرك (Channel ID)
        supportRoleId: "YOUR_DISCORD_ID", // Role: EMS | Complaints Manager
        questionnaire:
          "```fix\nاستبيان شكوى على مسعف```\n\n🆔 `Your Name - أسمك:`\n🕵️ `Medic Name - أسم المسعف:`\n📅 `Date - تاريخ المُخالفة:`\n📄 `Reason - سبب الشكوى:`\n📁 `Video - دليل عن طريق:` [Go File](https://gofile.io/welcome)\n\n**يجب الالتزام بالاستبيان لتجنب أقفال التذكرة**",
        form: {
          title: "استبيان شكوى على مسعف",
          fields: [
            {
              label: "Your Name - أسمك",
              emoji: "🆔",
            },
            {
              label: "Medic Name - أسم المسعف",
              emoji: "🕵️",
            },
            {
              label: "Date - تاريخ المُخالفة",
              emoji: "📅",
            },
            {
              label: "Reason - سبب الشكوى",
              emoji: "📄",
            },
            {
              label: "Video - دليل عن طريق",
              emoji: "📁",
              helpText: "[Go File](https://gofile.io/welcome)",
            },
          ],
          note: "# `يجب الالتزام بالاستبيان لتجنب أقفال التذكرة`",
        },
        permissions: {
          canClaim: [
            "YOUR_DISCORD_ID", // Role: EMS | Complaints Manager
            "YOUR_DISCORD_ID", // Role: EMS | Staff
            "YOUR_DISCORD_ID", // Role: EMS | Team
          ],
          canClose: [
            "YOUR_DISCORD_ID", // Role: EMS | Complaints Manager
            "YOUR_DISCORD_ID", // Role: EMS | Staff
            "YOUR_DISCORD_ID", // Role: EMS | Team
          ],
          canTransfer: [
            "YOUR_DISCORD_ID", // Role: EMS | Complaints Manager
            "YOUR_DISCORD_ID", // Role: EMS | Staff
            "YOUR_DISCORD_ID", // Role: EMS | Team
          ],
          canPingUser: [
            "YOUR_DISCORD_ID", // Role: EMS | Complaints Manager
            "YOUR_DISCORD_ID", // Role: EMS | Staff
            "YOUR_DISCORD_ID", // Role: EMS | Team
          ],
          canManageUsers: [
            "YOUR_DISCORD_ID", // Role: EMS | Complaints Manager
            "YOUR_DISCORD_ID", // Role: EMS | Staff
            "YOUR_DISCORD_ID", // Role: EMS | Team
          ],
        },
      },
      "moj-inquiry": {
        label: "استفسارات وزارة العدل",
        emoji: "🎫",
        description: "طرح استفسارات حول نظام وزارة العدل.",
        categoryId: "YOUR_DISCORD_ID", // ضع هنا معرّف القناة المطابقة في سيرفرك (Channel ID)
        supportRoleId: "YOUR_DISCORD_ID", // Role: MOJ | Management
        questionnaire:
          "```fix\nاستبيان استفسارات وزارة العدل```\n\n🆔 `Your Name - أسمك:`\n📄 `Question - سؤالك:`\n📁 `Details - تفاصيل إضافية (اختياري):`\n\n**يرجى توفير أكبر قدر من التفاصيل**",
        form: {
          title: "استبيان استفسارات وزارة العدل",
          fields: [
            {
              label: "Your Name - أسمك",
              emoji: "🆔",
            },
            {
              label: "Question - سؤالك",
              emoji: "📄",
            },
            {
              label: "Details - تفاصيل إضافية (اختياري)",
              emoji: "📁",
            },
          ],
          note: "**يرجى توفير أكبر قدر من التفاصيل**",
        },
        permissions: {
          canClaim: [
            "YOUR_DISCORD_ID", // Role: MOJ | Management
          ],
          canClose: [
            "YOUR_DISCORD_ID", // Role: MOJ | Management
          ],
          canTransfer: [
            "YOUR_DISCORD_ID", // Role: MOJ | Management
          ],
          canPingUser: [
            "YOUR_DISCORD_ID", // Role: MOJ | Management
          ],
          canManageUsers: [
            "YOUR_DISCORD_ID", // Role: MOJ | Management
          ],
        },
      },
      "lawyer-complaint": {
        label: "شكوى على محامي",
        emoji: "🎫",
        description: "تقديم شكوى ضد أحد المحامين.",
        categoryId: "YOUR_DISCORD_ID", // ضع هنا معرّف القناة المطابقة في سيرفرك (Channel ID)
        supportRoleId: "YOUR_DISCORD_ID", // Role: Lawyer | Complaints Official
        questionnaire:
          "```fix\nاستبيان شكوى على محامي```\n\n🆔 `Your Name - أسمك:`\n🕵️ `Lawyer Name - أسم المحامي:`\n📅 `Date - تاريخ المُخالفة:`\n📄 `Reason - سبب الشكوى:`\n📁 `Video - دليل عن طريق:` [Go File](https://gofile.io/welcome)\n\n**يجب الالتزام بالاستبيان لتجنب أقفال التذكرة**",
        form: {
          title: "استبيان شكوى على محامي",
          fields: [
            {
              label: "Your Name - أسمك",
              emoji: "🆔",
            },
            {
              label: "Lawyer Name - أسم المحامي",
              emoji: "🕵️",
            },
            {
              label: "Date - تاريخ المُخالفة",
              emoji: "📅",
            },
            {
              label: "Reason - سبب الشكوى",
              emoji: "📄",
            },
            {
              label: "Video - دليل عن طريق",
              emoji: "📁",
              helpText: "[Go File](https://gofile.io/welcome)",
            },
          ],
          note: "# `يجب الالتزام بالاستبيان لتجنب أقفال التذكرة`",
        },
        permissions: {
          canClaim: [
            "YOUR_DISCORD_ID", // Role: Lawyer | Management
            "YOUR_DISCORD_ID", // Role: Lawyer | Complaints Manager
            "YOUR_DISCORD_ID", // Role: Lawyer | Assist Management
            "YOUR_DISCORD_ID", // Role: Lawyer | Complaints Official
          ],
          canClose: [
            "YOUR_DISCORD_ID", // Role: Lawyer | Management
            "YOUR_DISCORD_ID", // Role: Lawyer | Complaints Manager
            "YOUR_DISCORD_ID", // Role: Lawyer | Assist Management
            "YOUR_DISCORD_ID", // Role: Lawyer | Complaints Official
          ],
          canTransfer: [
            "YOUR_DISCORD_ID", // Role: Lawyer | Management
            "YOUR_DISCORD_ID", // Role: Lawyer | Complaints Manager
            "YOUR_DISCORD_ID", // Role: Lawyer | Assist Management
            "YOUR_DISCORD_ID", // Role: Lawyer | Complaints Official
          ],
          canPingUser: [
            "YOUR_DISCORD_ID", // Role: Lawyer | Management
            "YOUR_DISCORD_ID", // Role: Lawyer | Complaints Manager
            "YOUR_DISCORD_ID", // Role: Lawyer | Assist Management
            "YOUR_DISCORD_ID", // Role: Lawyer | Complaints Official
          ],
          canManageUsers: [
            "YOUR_DISCORD_ID", // Role: Lawyer | Management
            "YOUR_DISCORD_ID", // Role: Lawyer | Complaints Manager
            "YOUR_DISCORD_ID", // Role: Lawyer | Assist Management
            "YOUR_DISCORD_ID", // Role: Lawyer | Complaints Official
          ],
        },
      },
      "store-ticket": {
        label: "تكت المتجر",
        emoji: "🎫",
        description: "شراء منتج من المتجر.",
        categoryId: "YOUR_DISCORD_ID", // ضع هنا معرّف القناة المطابقة في سيرفرك (Channel ID)
        supportRoleId: "YOUR_DISCORD_ID", // Role: Staff | Payment Member
        questionnaire:
          "```fix\nاستبيان المتجر```\n\n🆔 `Your Name - أسمك:`\n📄 `Product - المنتج المطلوب:`\n📁 `Details - تفاصيل الطلب:`\n\n**يرجى توفير جميع التفاصيل المطلوبة**",
        form: {
          title: "استبيان المتجر",
          fields: [
            {
              label: "Your Name - أسمك",
              emoji: "🆔",
            },
            {
              label: "Product - المنتج المطلوب",
              emoji: "📄",
            },
            {
              label: "Details - تفاصيل الطلب",
              emoji: "📁",
            },
          ],
          note: "**يرجى توفير جميع التفاصيل المطلوبة**",
        },
        permissions: {
          canClaim: [
            "YOUR_DISCORD_ID", // Role: Staff | Payment Member
          ],
          canClose: [
            "YOUR_DISCORD_ID", // Role: Staff | Payment Member
          ],
          canTransfer: [
            "YOUR_DISCORD_ID", // Role: Staff | Payment Member
          ],
          canPingUser: [
            "YOUR_DISCORD_ID", // Role: Staff | Payment Member
          ],
          canManageUsers: [
            "YOUR_DISCORD_ID", // Role: Staff | Payment Member
          ],
        },
      },
      "log-team": {
        label: "تكت تواصل مع اللوق تيم",
        emoji: "🎫",
        description: "التواصل مع فريق اللوق تيم لطلب مساعدة أو متابعة.",
        categoryId: "YOUR_DISCORD_ID", // ضع هنا معرّف القناة المطابقة في سيرفرك (Channel ID)
        supportRoleId: "YOUR_DISCORD_ID", // Role: LC Log Team
        questionnaire:
          "```fix\nاستبيان لوق تيم```\n\n🆔 `Your Name - أسمك:`\n📄 `Explain The Issue - شرح المشكلة:`\n📁 `Video - دليل (لا يقل عن 10 دقائق):` [Go File](https://gofile.io/welcome)\n\n**يجب الالتزام بالاستبيان لتجنب أقفال التذكرة**",
        form: {
          title: "استبيان لوق تيم",
          fields: [
            {
              label: "Your Name - أسمك",
              emoji: "🆔",
            },
            {
              label: "Explain The Issue - شرح المشكلة",
              emoji: "📄",
            },
            {
              label: "Video - دليل (لا يقل عن 10 دقائق)",
              emoji: "📁",
              helpText: "[Go File](https://gofile.io/welcome)",
            },
          ],
          note: "# `يجب الالتزام بالاستبيان لتجنب أقفال التذكرة`",
        },
        permissions: {
          canClaim: [
            "YOUR_DISCORD_ID", // Role: Staff | Log Manager
            "YOUR_DISCORD_ID", // Role: Staff | Assist Log Manager
            "YOUR_DISCORD_ID", // Role: LC Log Team
          ],
          canClose: [
            "YOUR_DISCORD_ID", // Role: Staff | Log Manager
            "YOUR_DISCORD_ID", // Role: Staff | Assist Log Manager
            "YOUR_DISCORD_ID", // Role: LC Log Team
          ],
          canTransfer: [
            "YOUR_DISCORD_ID", // Role: Staff | Log Manager
            "YOUR_DISCORD_ID", // Role: Staff | Assist Log Manager
            "YOUR_DISCORD_ID", // Role: LC Log Team
          ],
          canPingUser: [
            "YOUR_DISCORD_ID", // Role: Staff | Log Manager
            "YOUR_DISCORD_ID", // Role: Staff | Assist Log Manager
            "YOUR_DISCORD_ID", // Role: LC Log Team
          ],
          canManageUsers: [
            "YOUR_DISCORD_ID", // Role: Staff | Log Manager
            "YOUR_DISCORD_ID", // Role: Staff | Assist Log Manager
            "YOUR_DISCORD_ID", // Role: LC Log Team
          ],
        },
      },
      "content-creator": {
        label: "تواصل مع مسؤولين صناع المحتوى",
        emoji: "🎥",
        description:
          "التواصل مع المسؤولين عن صناع المحتوى لطرح استفسارات أو تقديم طلبات.",
        categoryId: "YOUR_DISCORD_ID", // ضع هنا معرّف القناة المطابقة في سيرفرك (Channel ID)
        supportRoleId: "YOUR_DISCORD_ID", // Role: Staff | Content Creator Manager
        questionnaire:
          "```fix\nاستبيان صناع المحتوى```\n\n🆔 `Your Name - أسمك:`\n📄 `Topic - الموضوع:`\n💬 `Message - الرسالة:`\n🎥 `Portfolio (اختياري):`\n\n**شكراً لتواصلك معنا**",
        form: {
          title: "استبيان صناع المحتوى",
          fields: [
            {
              label: "Your Name - أسمك",
              emoji: "🆔",
            },
            {
              label: "Topic - الموضوع",
              emoji: "📄",
            },
            {
              label: "Message - الرسالة",
              emoji: "💬",
            },
            {
              label: "Portfolio (اختياري)",
              emoji: "🎥",
            },
          ],
          note: "# `يجب الالتزام بالاستبيان لتجنب أقفال التذكرة`",
        },
        permissions: {
          canClaim: [
            "YOUR_DISCORD_ID", // Role: Staff | Content Creator Manager
            "YOUR_DISCORD_ID", // Role: Staff | Creator Assist Manager
            "YOUR_DISCORD_ID", // Role: Staff | Content Creator Team
          ],
          canClose: [
            "YOUR_DISCORD_ID", // Role: Staff | Content Creator Manager
            "YOUR_DISCORD_ID", // Role: Staff | Creator Assist Manager
            "YOUR_DISCORD_ID", // Role: Staff | Content Creator Team
          ],
          canTransfer: [
            "YOUR_DISCORD_ID", // Role: Staff | Content Creator Manager
            "YOUR_DISCORD_ID", // Role: Staff | Creator Assist Manager
            "YOUR_DISCORD_ID", // Role: Staff | Content Creator Team
          ],
          canPingUser: [
            "YOUR_DISCORD_ID", // Role: Staff | Content Creator Manager
            "YOUR_DISCORD_ID", // Role: Staff | Creator Assist Manager
            "YOUR_DISCORD_ID", // Role: Staff | Content Creator Team
          ],
          canManageUsers: [
            "YOUR_DISCORD_ID", // Role: Staff | Content Creator Manager
            "YOUR_DISCORD_ID", // Role: Staff | Creator Assist Manager
            "YOUR_DISCORD_ID", // Role: Staff | Content Creator Team
          ],
        },
      },
      "activation-issue": {
        label: "مشكلة تفعيل",
        emoji: "🎫",
        description: "مشكلة في اختبار تفعيل أو وايت ليست",
        categoryId: "YOUR_DISCORD_ID", // ضع هنا معرّف القناة المطابقة في سيرفرك (Channel ID)
        supportRoleId: "YOUR_DISCORD_ID", // Role: Staff | Activation Manager
        extraRoles: [
          "YOUR_DISCORD_ID", // Role: Staff | Activation Manager
          "YOUR_DISCORD_ID", // Role: Staff | Assist Activation Manager
          "YOUR_DISCORD_ID", // Role: Staff | Activation
        ],
        panelChannelId: "YOUR_DISCORD_ID", // Panel Channel ID (قناة لوحة التذاكر)
        questionnaire:
          "```fix\nاستبيان مشاكل تفعيل```\n\n🆔 `Your Name - أسمك:`\n🔧 `Reason - سبب فتح التذكرة:`\n📁 `Video - دليل عن طريق:` [Go File](https://gofile.io/welcome)\n\n**يجب الالتزام بالاستبيان لتجنب أقفال التذكرة**",
        form: {
          title: "استبيان مشاكل تفعيل",
          fields: [
            {
              label: "Your Name - أسمك",
              emoji: "🆔",
            },
            {
              label: "Reason - سبب فتح التذكرة",
              emoji: "🔧",
            },
            {
              label: "Video - دليل عن طريق",
              emoji: "📁",
              helpText: "[Go File](https://gofile.io/welcome)",
            },
          ],
          note: "# `يجب الالتزام بالاستبيان لتجنب أقفال التذكرة`",
        },
      },
    },
    AUTO_CLOSE: {
      ENABLED: true,
      WARNING_HOURS: 24,
      CLOSE_HOURS: 36,
    },
    MESSAGES: {
      TICKET_CREATED:
        "✅ **تم إنشاء تذكرتك بنجاح!**\n📌 انقر على الزر أدناه للانتقال إلى التذكرة.",
      TICKET_WELCOME:
        "👋 **مرحباً {user}!**\n\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n✨ **شكراً لتواصلك مع {SERVER_NAME}**\n\n📋 **نوع التذكرة:** {category}\n🎫 **رقم التذكرة:** `{number}`\n\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n📝 **يرجى شرح مشكلتك بالتفصيل وإرفاق:**\n• صور توضيحية (إن وجدت)\n• فيديوهات (إن وجدت)\n• أي معلومات إضافية\n\n⏱️ سيتم الرد عليك في أقرب وقت ممكن.",
      TICKET_CLAIMED: "✅ **تم استلام التذكرة**\n👤 المسؤول: {admin}",
      TICKET_TRANSFERRED:
        "🔀 **تم تحويل التذكرة**\n📂 القسم الجديد: **{category}**\n👤 بواسطة: {admin}",
      TICKET_CLOSED:
        "🔐 **تم إغلاق التذكرة**\n📝 السبب: {reason}\n👤 بواسطة: {admin}",
      PING_ADMIN:
        "📢 **نداء للمسؤولين!**\n{roles}\n\n💬 يوجد طلب يحتاج للمساعدة في هذه التذكرة.",
      PING_USER: "🔔 **تنبيه للاعب**\n{user}\n\n💬 يرجى التفاعل مع التذكرة.",
      NO_PERMISSION: "⛔ **عذراً، لا تملك صلاحية لتنفيذ هذا الإجراء!**",
      AUTO_CLOSE_WARNING:
        "⚠️ **تحذير: الإغلاق التلقائي**\n\nسيتم إغلاق هذه التذكرة بعد **12 ساعة** بسبب عدم التجاوب.\n\n💡 إذا كنت بحاجة لمزيد من الوقت، يرجى الرد على هذه الرسالة.",
      AUTO_CLOSED: "تم الإغلاق تلقائياً بسبب عدم التجاوب لمدة 36 ساعة",
    },
  },
  TICKET_GUARD: {
    APPEAL_COOLDOWN_DAYS: 30,
    APPEAL_TYPES: ["ban-appeal"],
    BAN_LOG_CHANNEL_ID: "YOUR_DISCORD_ID", // Ban Log Channel (قناة لوق الباند)
    TICKETBAN_ALLOWED_ROLE_IDS: [],
    ROLE_APPEAL_TIERS: [
      {
        roleId: "YOUR_DISCORD_ID", // General Staff Role
        days: 60,
        label: "Banned Perm",
      },
      {
        roleId: "YOUR_DISCORD_ID", // Compensation Dept Role 1
        days: 30,
        label: "REVIEWABLE Banned",
      },
      {
        roleId: "YOUR_DISCORD_ID", // Compensation Dept Role 2
        days: 7,
        label: "Temporarily Banned",
      },
      {
        roleId: "YOUR_DISCORD_ID", // Activation Blacklist Role (بلاك ليست التفعيل)
        days: 30,
        label: "blacklist",
      },
    ],
  },
};
