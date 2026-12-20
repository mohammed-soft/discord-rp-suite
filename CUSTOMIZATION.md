# دليل التعديل السريع وإضافة المتطلبات (Quick Customization Guide)

تم تنظيف هذا المشروع بالكامل من جميع معرّفات Discord الخاصة (IDs)، والإيموجيات المخصصة، وأسماء السيرفرات، لتتمكن من تعديله وتشغيله على أي سيرفر خلال دقائق.

---

## 1. أين تضع الأسرار وبيانات الاتصال؟
انسخ `.env.example` إلى `.env` وعدّل القيم التالية:
- `TOKEN` ← توكن البوت من Discord Developer Portal
- `CLIENT_ID` ← معرّف تطبيق البوت (Application ID)
- `GUILD_ID` ← معرّف سيرفرك (Server ID)
- `OWNER_ID` ← معرّف حسابك كمالك للبوت (User ID)
- `SESSION_SECRET` و`DASHBOARD_PASSWORD` ← مفاتيح حماية لوحة التحكم الويب
- `DB_*` ← بيانات MySQL (اختياري؛ يعمل البوت محلياً حتى بدونها لبعض الأنظمة)

---

## 2. ماذا تعني `"YOUR_DISCORD_ID"` وأين تعدّلها؟
أي مكان يحتوي القيمة `"YOUR_DISCORD_ID"` داخل مجلد `src/config/` يدل على معرّف Discord خاص بسيرفرك (قناة، رتبة، أو فئة Category).

### أسرع طريقتين للضبط:
1. **الطريقة الأسرع (تلقائياً):** شغّل البوت واستخدم أمر **`/setup`** داخل سيرفرك أو افتح **لوحة التحكم الويب** لربط القنوات والرتب مباشرة دون تعديل الكود يدوياً.
2. **الطريقة اليدوية السريعة:** عدّل الملفات المناسبة في `src/config/`:
   - `src/config/channels.config.js` ← قنوات السجلات (Logs) والتنبيهات
   - `src/config/activation.config.js` ← رومات ورتب التفعيل الصوتي
   - `src/config/voice.config.js` ← رومات الدعم الصوتي وتنبيهات الانتظار
   - `src/config/tickets.config.js` ← فئات التذاكر وقنوات السجلات ورتب الدعم
   - `src/config/staffManagement.config.js` ← رتب الإدارة والمقابلات
   - `src/config/emojis.config.js` ← جميع الإيموجيات (افتراضياً Unicode قياسية؛ يمكنك استبدال أي منها بإيموجي سيرفرك)
   - `src/config/colors.config.js` ← ألوان الـ Embeds الموحدة

---

## 3. كيفية الحصول على معرّف Discord (ID)
1. في Discord: **User Settings → Advanced → فعّل Developer Mode**.
2. اضغط بزر الفأرة الأيمن على أي سيرفر أو قناة أو رتبة أو عضو ← اختر **Copy ID**.
