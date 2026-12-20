/**
 * ============================================================
 * [إعدادات قابلة للتعديل السريع | Quick Configuration]
 * - استبدل كل "YOUR_DISCORD_ID" بمعرّف القناة أو الرتبة أو الفئة في سيرفرك.
 * - يمكنك أيضاً ضبط المعرّفات تلقائياً عبر أمر /setup أو لوحة التحكم الويب.
 * ============================================================
 */
/**
 * 📜 Rules Configuration
 * Updated automatically via Web Dashboard
 */

module.exports = {
  mainEmbed: {
    title: "قوانين السيرفر الرسمية",
    description:
      "مرحباً بك في **Discord RP Suite**!\n\nللحفاظ على بيئة آمنة وممتعة للجميع، يرجى الالتزام بالقوانين التالية.\n\n**اختر فئة من القائمة أدناه لعرض القوانين التفصيلية:**",
    color: 13216110,
    thumbnail: null,
    footer: {
      text: "Discord RP Suite • عدم الالتزام بالقوانين قد يؤدي إلى عقوبات",
      iconURL: null,
    },
    timestamp: true,
  },
  selectMenu: {
    customId: "rules_category_select",
    placeholder: "📂 اختر فئة القوانين...",
    minValues: 1,
    maxValues: 1,
  },
  categories: [
    {
      id: "general_rules",
      label: "القوانين العامة",
      description: "القوانين الأساسية للسيرفر",
      emoji: {
        id: "📋",
        text: "📋",
      },
      embed: {
        title: "📋 القوانين العامة",
        color: 3447003,
        fields: [
          {
            name: "1️⃣ الاحترام المتبادل",
            value:
              "• احترم جميع الأعضاء والإدارة\n• ممنوع التنمر أو الإساءة اللفظية\n• تعامل مع الجميع بأدب واحترام",
            inline: false,
          },
          {
            name: "2️⃣ اللغة والمحتوى",
            value:
              "• استخدم لغة مناسبة ولائقة\n• ممنوع المحتوى الإباحي أو العنيف\n• ممنوع الإعلانات بدون إذن",
            inline: false,
          },
          {
            name: "3️⃣ الحسابات",
            value:
              "• ممنوع استخدام حسابات وهمية\n• حساب واحد لكل شخص\n• ممنوع انتحال الشخصيات",
            inline: false,
          },
        ],
        footer: {
          text: "القوانين العامة • Discord RP Suite",
          iconURL: null,
        },
        timestamp: true,
      },
    },
    {
      id: "rp_rules",
      label: "قوانين الـ RP",
      description: "قوانين اللعب التمثيلي",
      emoji: {
        id: "🎭",
        text: "🎭",
      },
      embed: {
        title: "🎭 قوانين الـ RP (Roleplay)",
        color: 15158332,
        fields: [
          {
            name: "1️⃣ البقاء في الشخصية (IC)",
            value:
              "• التزم بشخصيتك طوال الوقت\n• لا تخرج من الشخصية إلا في الأماكن المخصصة\n• استخدم /ooc للحديث خارج الشخصية",
            inline: false,
          },
          {
            name: "2️⃣ Meta Gaming",
            value:
              "• ممنوع استخدام معلومات خارج اللعبة\n• لا تستخدم معلومات من Discord في اللعب\n• احترم الفصل بين IC و OOC",
            inline: false,
          },
          {
            name: "3️⃣ Power Gaming",
            value:
              "• ممنوع فرض أفعالك على الآخرين\n• اعط الآخرين فرصة للرد\n• لا تجعل شخصيتك خارقة",
            inline: false,
          },
          {
            name: "4️⃣ الموت والإصابات",
            value:
              "• احترم قواعد الموت الواقعي\n• لا تتجاهل الإصابات الخطيرة\n• اتبع تعليمات الإدارة في المواقف الحرجة",
            inline: false,
          },
        ],
        footer: {
          text: "قوانين الـ RP • Discord RP Suite",
          iconURL: null,
        },
        timestamp: true,
      },
    },
    {
      id: "voice_rules",
      label: "قوانين الصوتيات",
      description: "قوانين الغرف الصوتية",
      emoji: {
        id: "🎤",
        text: "🎤",
      },
      embed: {
        title: "🎤 قوانين الغرف الصوتية",
        color: 3066993,
        fields: [
          {
            name: "1️⃣ جودة الصوت",
            value:
              "• استخدم مايك ذو جودة جيدة\n• تجنب الضوضاء والإزعاج\n• استخدم Push to Talk إذا كان محيطك صاخب",
            inline: false,
          },
          {
            name: "2️⃣ السلوك الصوتي",
            value:
              "• ممنوع الصراخ أو رفع الصوت\n• ممنوع تشغيل الموسيقى بدون إذن\n• احترم حديث الآخرين",
            inline: false,
          },
          {
            name: "3️⃣ الغرف المؤقتة",
            value:
              "• لا تسيء استخدام الغرف المؤقتة\n• احذف الغرفة بعد الانتهاء\n• لا تنشئ غرف عشوائية",
            inline: false,
          },
        ],
        footer: {
          text: "قوانين الصوتيات • Discord RP Suite",
          iconURL: null,
        },
        timestamp: true,
      },
    },
    {
      id: "punishment_rules",
      label: "نظام العقوبات",
      description: "العقوبات والإنذارات",
      emoji: {
        id: "⚖️",
        text: "⚖️",
      },
      embed: {
        title: "⚖️ نظام العقوبات",
        color: 15965202,
        fields: [
          {
            name: "📊 مستويات العقوبات",
            value:
              "**المخالفة الأولى:** إنذار شفهي\n**المخالفة الثانية:** إنذار كتابي\n**المخالفة الثالثة:** ميوت مؤقت (1-24 ساعة)\n**المخالفة الرابعة:** باند مؤقت (1-7 أيام)\n**المخالفة الخامسة:** باند دائم",
            inline: false,
          },
          {
            name: "🚨 المخالفات الخطيرة",
            value:
              "المخالفات التالية تؤدي لباند فوري:\n• التحرش أو التهديد\n• نشر محتوى غير قانوني\n• الاحتيال أو السرقة\n• استخدام برامج غش",
            inline: false,
          },
          {
            name: "📝 الاعتراض على العقوبات",
            value:
              "• يمكنك فتح تذكرة للاعتراض\n• قدم أدلة واضحة\n• قرار الإدارة العليا نهائي",
            inline: false,
          },
        ],
        footer: {
          text: "نظام العقوبات • Discord RP Suite",
          iconURL: null,
        },
        timestamp: true,
      },
    },
    {
      id: "staff_rules",
      label: "قوانين الإدارة",
      description: "قوانين خاصة بالإدارة",
      emoji: {
        id: "👮",
        text: "👮",
      },
      embed: {
        title: "👮 قوانين الإدارة",
        color: 10181046,
        fields: [
          {
            name: "1️⃣ الحيادية والعدل",
            value:
              "• كن عادلاً في جميع القرارات\n• لا تحابي الأصدقاء\n• اتبع القوانين بدقة",
            inline: false,
          },
          {
            name: "2️⃣ الصلاحيات",
            value:
              "• لا تسيء استخدام صلاحياتك\n• استخدم الصلاحيات للعمل فقط\n• لا تتدخل في أمور خارج اختصاصك",
            inline: false,
          },
          {
            name: "3️⃣ السرية",
            value:
              "• حافظ على سرية المعلومات الإدارية\n• لا تشارك محادثات الإدارة\n• احترم خصوصية الأعضاء",
            inline: false,
          },
          {
            name: "4️⃣ النشاط",
            value:
              "• كن نشطاً ومتواجداً\n• أبلغ عن الغياب المسبق\n• ساعد الأعضاء عند الحاجة",
            inline: false,
          },
        ],
        footer: {
          text: "قوانين الإدارة • Discord RP Suite",
          iconURL: null,
        },
        timestamp: true,
      },
    },
  ],
};
