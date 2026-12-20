# 🤝 Contributing Guidelines & Developer Manual

> دليل المساهمة والتطوير لمشروع **Discord RP Suite Bot**. يرجى قراءة هذه الإرشادات بعناية قبل البدء في تعديل أو إضافة أي ميزات برمجية للمشروع.

---

## 📌 المعايير البرمجية الصارمة (Coding Standards)

1. **كود نقي ومفتوح المصدر (100% Deobfuscated):**
   - يُمنع تماماً استخدام أي أدوات تعتيم أو تشفير أو ضغط للكود (No Obfuscation / Minification).
   - يجب أن تكون كافة المتغيرات والدوال بأسماء ذات دلالة واضحة ومقروءة بالإنجليزية.

2. **معايير Discord.js v14 الحديثة:**
   - استخدام `SlashCommandBuilder` لأوامر السلاش.
   - استخدام `PermissionFlagsBits` لفحص الصلاحيات و `ChannelType` للتحقق من أنواع القنوات.
   - استخدام `ButtonStyle` للأزرار و `TextInputStyle` للمودالات.

3. **التوافق التام مع لوحة `/setup`:**
   - عند إضافة أي إعداد جديد، يجب إضافته في ملف الكونفينق المناسب داخل `src/config/` وربطه بقوائم لوحة `/setup` لدعم المزامنة التلقائية.

4. **معالجة الاستثناءات والأخطاء (Error Resilience):**
   - تغليف كافة استدعاءات الـ API بقوالب `try...catch`.
   - معالجة الحالات التي لا يملك فيها البوت صلاحية إرسال الرسائل في الخاص (`DM`) دون توقف العملية.

---

## 🛠️ كيفية إضافة أمر سلاش جديد (Adding a Slash Command)

1. أنشئ ملفاً جديداً باسم الأمر داخل مجلد `src/commands/اسم_الأمر.js`.
2. قم بتصدير كائن يحتوي على الخصائص `data` و `execute`:

```javascript
const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('ping_custom')
        .setDescription('استعراض سرعة استجابة البوت')
        .setDefaultMemberPermissions(PermissionFlagsBits.SendMessages),

    async execute(interaction) {
        const ping = interaction.client.ws.ping;
        const embed = new EmbedBuilder()
            .setTitle('🏓 سرعة الاستجابة')
            .setDescription(`سرعة اتصال البوت الحالية: \`${ping}ms\``)
            .setColor('#2ECC71')
            .setTimestamp();

        await interaction.reply({ embeds: [embed], ephemeral: true });
    }
};
```

3. يقوم `commandHandler.js` تلقائياً باكتشاف الأمر، تسجيله لدى خوادم ديسكورد، وربطه بالحدث دون أي تعديل يدوي في `index.js`.

---

## ⚡ كيفية إضافة مستمع حدث جديد (Adding an Event Listener)

1. أنشئ ملفاً جديداً داخل مجلد `src/events/اسم_الحدث.js`.
2. قم بتصدير اسم الحدث والدالة التنفيذية:

```javascript
module.exports = {
    name: 'guildMemberAdd',
    once: false,
    async execute(member) {
        console.log(`[JOIN] انضم العضو: ${member.user.tag} (${member.id})`);
    }
};
```

---

## 🧪 التحقق والاختبار (Verification)

قبل تقديم أي تعديلات، تأكد من سلامة الصياغة البرمجية وتشغيل الاختبار:
```bash
node -e "require('./src/handlers/commandHandler.js'); console.log('All modules loaded cleanly!');"
```

