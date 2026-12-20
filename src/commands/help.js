const {
  SlashCommandBuilder,
  EmbedBuilder,
  PermissionFlagsBits,
  ChannelType,
  MessageFlags
} = require("discord.js");
const CONFIG = require("../config/config");
const {
  isEmojiImageUrl
} = require("../systems/ticketSystem");
const E = CONFIG.EMOJIS || {};
const EH = E.HELP || {};
function buildHelpEmbeds(v_1) {
  const v_2 = CONFIG.COLORS?.PRIMARY || "#b9eff0";
  const v_3 = String(EH.MAIN?.text ?? EH.MAIN ?? "📖").trim();
  const v_4 = isEmojiImageUrl(v_3) ? "قائمة أوامر البوت" : (v_3 + " قائمة أوامر البوت").trim();
  const v_5 = new EmbedBuilder().setColor(v_2).setTitle(v_4).setDescription("جميع الأوامر المتاحة مرتبة حسب القسم\n\n" + ((EH.SETUP?.text ?? EH.SETUP?.id ?? "") + " **إعدادات البوت** — 8 أوامر\n") + ((EH.MODERATION?.text ?? EH.MODERATION?.id ?? "") + " **الرقابة والعقوبات** — 12 أمر\n") + ((EH.STAFF?.text ?? EH.STAFF?.id ?? "") + " **إدارة الطاقم** — 10 أوامر\n") + ((EH.MEMBERS?.text ?? EH.MEMBERS?.id ?? "") + " **الأعضاء والتفعيل** — 8 أوامر\n") + ((EH.LOGS?.text ?? EH.LOGS?.id ?? "") + " **اللوقز والسجلات** — 6 أوامر\n") + ((EH.SECURITY?.text ?? EH.SECURITY?.id ?? "") + " **الحماية والأمان** — 1 أمر\n") + ((EH.GENERAL?.text ?? EH.GENERAL?.id ?? "") + " **أوامر عامة** — 6 أوامر")).addFields({
    name: (EH.CATEGORIES?.text ?? EH.CATEGORIES?.id ?? "") + " الأقسام",
    value: "7 أقسام",
    inline: true
  }, {
    name: (EH.TOTAL?.text ?? EH.TOTAL?.id ?? "") + " إجمالي الأوامر",
    value: "41 أمر",
    inline: true
  }).setFooter({
    text: "Bot Commands"
  }).setTimestamp();
  if (isEmojiImageUrl(v_3)) {
    v_5.setThumbnail(v_3);
  }
  const v_6 = new EmbedBuilder().setColor(v_2).setTitle((EH.SETUP?.text ?? EH.SETUP?.id ?? "") + " إعدادات البوت").setDescription("`/setup-dashboard`\n└ لإنشاء لوحة تحكم الإدارة والأزرار السريعة.\n\n`/setup_application`\n└ لإنشاء لوحة التقديم على طاقم الإدارة.\n\n`/setup_tickets`\n└ نشر بانل التذاكر العام أو بانل تذاكر التفعيل (اختر من الخيارات).\n\n`/setup-rules`\n└ لنشر رسالة قوانين السيرفر.\n\n`/setup-callup`\n└ لإنشاء لوحة الاستدعاء الصوتي.\n\n`/setup_bantimes`\n└ لضبط إعدادات مدد الباند المؤقت.\n\n`/quickreplies`\n└ قوالب جاهزة للتذاكر (تعديلها من `config/quickReplies.templates.js`).\n\n`/setup_server_status`\n└ لاختيار روم وإرسال إمبد ستاتس جديد (بدون تحديث رسالة قديمة).");
  const v_7 = new EmbedBuilder().setColor(v_2).setTitle((EH.MODERATION?.text ?? EH.MODERATION?.id ?? "") + " الرقابة والعقوبات").setDescription("`/ban`\n└ لإعطاء باند نهائي أو مؤقت لعضو مع تحديد النوع والمدة.\n\n`/bantime`\n└ لتحديد مدة الباند المؤقت لعضو.\n\n`/unban_user`\n└ لفك الباند عن عضو وإعادة رتبة الوايت لست.\n\n`/mute`\n└ لكتم العضو (صوتي أو كتابي) مع تحديد المدة والسبب.\n\n`/unmute`\n└ لفك الكتم عن العضو.\n\n`/warn`\n└ لإعطاء إنذار رسمي لعضو (1 → 5 مستويات).\n\n`/unwarn`\n└ لمسح إنذار محدد عن عضو برقمه.\n\n`/clear_warns`\n└ لتصفير ومسح جميع إنذارات العضو دفعة واحدة.\n\n`/clear`\n└ لمسح عدد محدد من الرسائل من الشات.\n\n`/note add`\n└ لإضافة ملاحظة إدارية سرية على ملف العضو.\n\n`/note view`\n└ لعرض ملاحظات عضو محدد مع اسم المضيف.\n\n`/mywarn`\n└ لعرض عدد الإنذارات الحالية للعضو عن نفسه.");
  const v_8 = new EmbedBuilder().setColor(v_2).setTitle((EH.STAFF?.text ?? EH.STAFF?.id ?? "") + " إدارة الطاقم").setDescription("`/hire`\n└ لتوظيف إداري جديد وإعطائه الرتب من الكونفج.\n\n`/manage_admin`\n└ للتحكم في رتب الإدارة ونقاطهم يدوياً.\n\n`/points`\n└ لعرض نقاط إداري محدد وتفاعله الأسبوعي.\n\n`/audit run`\n└ لعرض التقارير الأسبوعية لأداء الطاقم كاملاً.\n\n`/auditexempt add`\n└ لإضافة رتبة معفاة من المحاسبة الأسبوعية.\n\n`/auditexempt remove`\n└ لإزالة رتبة من قائمة الإعفاء.\n\n`/auditexempt list`\n└ لعرض جميع الرتب المعفاة حالياً.\n\n`/admin_roles`\n└ لإنشاء لوحة تحكم برتب الإدارة.\n\n`/admin_dashboard`\n└ لعرض أو إنشاء لوحة إجراءات الإدارة.\n\n`/return_roles`\n└ لإرجاع رتبك الإدارية إن كنت في حالة استدعاء (بدون تحديد عضو).");
  const v_9 = new EmbedBuilder().setColor(v_2).setTitle((EH.MEMBERS?.text ?? EH.MEMBERS?.id ?? "") + " الأعضاء والتفعيل").setDescription("`/activate`\n└ لتفعيل عضو يدوياً من قبل الإدارة وإعطائه الرتب.\n\n`/reactivate`\n└ لإعادة تفعيل عضو كان مفعلاً مسبقاً.\n\n`/restore-roles`\n└ لاسترجاع رتب العضو المحفوظة في القاعدة.\n\n`/callup`\n└ لإرسال استدعاء رسمي لعضو للحضور للروم الصوتي.");
  const v_10 = new EmbedBuilder().setColor(v_2).setTitle((EH.LOGS?.text ?? EH.LOGS?.id ?? "") + " اللوقز والسجلات").setDescription("`/admin_dashboard stats`\n└ لعرض إحصائيات لوحة الإجراءات الإدارية.\n\n`/note view`\n└ لعرض سجل الملاحظات الإدارية على عضو محدد مع التواريخ.\n\n`/user-info`\n└ لعرض سجل العضو الكامل (رتب، باند، تحذيرات، تواريخ دخول).\n\n`/server-stats`\n└ لعرض إحصائيات السيرفر الكاملة (الأعضاء، الرومات، الرتب).\n\n`/audit run`\n└ لتشغيل تقرير المحاسبة الأسبوعية وعرض نتائجها في القناة.");
  const v_11 = new EmbedBuilder().setColor(v_2).setTitle((EH.SECURITY?.text ?? EH.SECURITY?.id ?? "") + " الحماية والأمان").setDescription("`/auditexempt`\n└ لإدارة الرتب المعفاة من نظام المحاسبة الأسبوعية.");
  const v_12 = new EmbedBuilder().setColor(v_2).setTitle((EH.GENERAL?.text ?? EH.GENERAL?.id ?? "") + " أوامر عامة").setDescription("`/user-info`\n└ لعرض سجل العضو وتاريخه الكامل في السيرفر.\n\n`/server-stats`\n└ لعرض إحصائيات السيرفر (الأعضاء، الرومات، الرتب).\n\n`/testwelcome`\n└ لتجربة رسالة الترحيب للأعضاء الجدد مع صورة مخصصة.\n\n`/open`\n└ لفتح السيرفر بشكل يدوي مع تحديد القناة والتنسيق.\n\n`/quickreplies list`\n└ لعرض قوالب الردود السريعة المتاحة.\n\n`/quickreplies send`\n└ إرسال قالب في القناة (اكتب حرفًا للبحث في القائمة).\n\n`/quickreplies preview`\n└ معاينة القالب قبل الإرسال.\n\n`/help`\n└ لعرض هذه القائمة الكاملة لجميع أوامر البوت.");
  const v_13 = new EmbedBuilder().setColor(v_2).setDescription((EH.DEV?.text ?? EH.DEV?.id ?? "") + " **DEV BY** <@YOUR_DISCORD_ID>");
  return [v_5, v_6, v_7, v_8, v_9, v_10, v_11, v_12, v_13];
}
module.exports = {
  data: new SlashCommandBuilder().setName("help").setDescription("📖 قائمة أوامر البوت الكاملة").addChannelOption(v_14 => v_14.setName("channel").setDescription("الروم اللي تبغى ترسل فيه قائمة الأوامر (اتركه فارغ = يظهر في نفس الروم للجميع)").addChannelTypes(ChannelType.GuildText).setRequired(false)).setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages),
  async execute(v_15) {
    const v_16 = v_15.options.getChannel("channel");
    const v_17 = buildHelpEmbeds(v_15.client);
    try {
      if (v_16) {
        await v_15.deferReply();
        const v_18 = await v_16.messages.fetch({
          limit: 50
        }).catch(() => null);
        const v_19 = v_18?.find(v_20 => v_20.author.id === v_15.client.user.id && v_20.embeds[0]?.title?.includes("قائمة أوامر البوت"));
        if (v_19) {
          const v_21 = {
            embeds: v_17
          };
          await v_19.edit(v_21);
          const v_22 = {
            content: "✅ تم تحديث قائمة الأوامر في <#" + v_16.id + ">"
          };
          await v_15.editReply(v_22);
        } else {
          const v_23 = {
            embeds: v_17
          };
          await v_16.send(v_23);
          const v_24 = {
            content: "✅ تم إرسال قائمة الأوامر في <#" + v_16.id + ">"
          };
          await v_15.editReply(v_24);
        }
        return;
      }
      const v_25 = {
        embeds: v_17
      };
      await v_15.reply(v_25);
    } catch (v_26) {
      console.error("❌ /help error:", v_26?.message || v_26);
      const v_27 = "\n\nإذا ظهرت رسالة **الأمر قديم / outdated**: شغّل من جذر المشروع `node scripts/deploy.js` — للأوامر العامة قد يلزم انتظار دقائق. للتحديث الفوري ضع `DEPLOY_GUILD_ID` في `.env` وأعد النشر.";
      const v_28 = "❌ تعذر تنفيذ /help." + v_27;
      try {
        if (v_15.deferred) {
          const v_29 = {
            content: v_28
          };
          await v_15.editReply(v_29);
        } else if (v_15.replied) {
          const v_30 = {
            content: v_28,
            flags: [MessageFlags.Ephemeral]
          };
          await v_15.followUp(v_30);
        } else {
          const v_31 = {
            content: v_28,
            flags: [MessageFlags.Ephemeral]
          };
          await v_15.reply(v_31);
        }
      } catch {}
    }
  }
};