# ⚙️ Configuration Guide (دليل ملفات الإعدادات الشامل)

> الدليل المرجعي الكامل لملفات الإعدادات الموجودة في مجلد `src/config/` وكيفية تخصيصها وربطها المباشر بلوحة التحكم التفاعلية `/setup`.

---

## 📑 فهرس ملفات الإعدادات (Configuration Index)

| ملف الإعداد | النظام المرتبط | الوصف والوظيفة |
| :--- | :--- | :--- |
| `activation.config.js` | 🎙️ التفعيل الصوتي 2.0 | قنوات طابور التفعيل، رومات المقابلات الـ 5، رتب المحاولات الـ 3، ورتبة المواطنة |
| `voice.config.js` | 🎧 الدعم الفني الصوتي | طابور الانتظار، رومات الدعم الـ 5، غرفة الاستعداد، تنبيهات التأخير، واستبيانات الرضا |
| `channels.config.js` | 📢 القنوات والسجلات | قنوات اللوحات التفاعلية، سجلات الإدارة، ورومات الإجراءات المركزية |
| `staffManagement.config.js` | 💼 إدارة الطاقم والتوظيف | تقديم الإدارة، المقابلات الصوتية، وسجلات التوظيف والقبول/الرفض |
| `audit.config.js` | 📊 التدقيق الأسبوعي | إعدادات المحاسبة الأسبوعية، الرتب المستثناة، ومعايير تقييم الطاقم |
| `announcements.config.js` | 📢 إعلانات السيرفر | إعدادات فتح وإغلاق وصيانة السيرفر والجدولة الآلية للمواعيد |
| `points.config.js` | 🪙 نظام النقاط | قيم النقاط المكتسبة للتواجد الصوتي، التذاكر، وإنهاء الجلسات |
| `warnings.config.js` | ⚠️ نظام التحذيرات | رتب التحذيرات للأعضاء والإدارة ومهل انتهاء العقوبات التلقائية |
| `tickets.config.js` | 🎫 نظام التذاكر | أقسام التذاكر، رتب الدعم، سجلات التذاكر، وتخصيص الرسائل |
| `dashboardActions.config.js` | 👮 لوحة الإجراءات | خيارات أزرار ومودالات الحظر، الطرد، الميوت، والسجن الإداري |
| `config.js` | 👑 الثوابت المركزية | إعدادات المظهر، الألوان، الأيقونات، وحقوق الملكية |

---

## 🔍 تفصيل أهم ملفات الإعدادات (Key Configurations Breakdown)

### 🎙️ 1. `activation.config.js` (نظام التفعيل المطور 2.0)
```javascript
module.exports = {
    ACTIVATION_SYSTEM: {
        ENABLED: true,
        // قنوات الصوت والطوابير
        ACTIVATION_WAITING_VC_ID: 'YOUR_DISCORD_ID',  // روم انتظار التفعيل الرئيسي
        REACTIVATION_WAITING_VC_ID: 'YOUR_DISCORD_ID', // روم انتظار إعادة التفعيل
        ACTIVATION_ROOMS: [                                // رومات التفعيل الـ 5
            'YOUR_DISCORD_ID', 'YOUR_DISCORD_ID',
            'YOUR_DISCORD_ID', 'YOUR_DISCORD_ID',
            'YOUR_DISCORD_ID'
        ],
        // الرتب
        PASS_ROLE_ID: 'YOUR_DISCORD_ID',               // رتبة المواطنة (Whitelisted)
        VISITOR_ROLE_ID: 'YOUR_DISCORD_ID',            // رتبة الزائر (تُزال عند القبول)
        READY_ROLE_ID: 'YOUR_DISCORD_ID',              // رتبة جاهز للمقابلة
        RETRY_ELIGIBLE_ROLE_ID: 'YOUR_DISCORD_ID',     // رتبة مستحق لإعادة المقابلة
        RETRY_WAITING_ROLE_ID: 'YOUR_DISCORD_ID',      // رتبة انتظار إعادة المقابلة
        REJECTED_ROLE_ID: 'YOUR_DISCORD_ID',           // رتبة مرفوض (بعد 3 محاولات)
        ACTIVATION_ADMIN_ROLES: ['YOUR_DISCORD_ID'],    // رتب مسؤولي التفعيل
        // قنوات اللوحات والسجلات
        APPLY_CHANNEL_ID: 'YOUR_DISCORD_ID',           // روم لوحة المتقدمين وحالة الرومات الحية
        STAFF_PANEL_CHANNEL_ID: 'YOUR_DISCORD_ID',     // روم لوحة تحكم الإدارة وزر الإغلاق/الفتح
        LOG_CHANNEL_ID: 'YOUR_DISCORD_ID',             // روم سجلات التفعيل التفصيلية
        // ضوابط الاختبار
        MAX_MISTAKES: 3,                                   // أقصى عدد أخطاء مسموح به للنجاح (4 فأكثر رسوب)
        MAX_ATTEMPTS: 3,                                   // أقصى عدد محاولات (بعدها رفض دائم)
        RETRY_COOLDOWN_HOURS: 24,                          // مهلة إعادة التقديم بالساعات
    }
};
```

---

### 🎧 2. `voice.config.js` (طابور الدعم الفني الصوتي)
```javascript
module.exports = {
    VOICE_QUEUE: {
        ENABLED: true,
        WAITING_VC_ID: 'YOUR_DISCORD_ID',              // روم انتظار الدعم الفني
        READY_VC_ID: 'YOUR_DISCORD_ID',                // غرفة الاستعداد المؤقتة
        READY_ROOM_DURATION_SECONDS: 3,                    // مدة البقاء في غرفة الاستعداد
        DONE_VC_ID: 'YOUR_DISCORD_ID',                 // روم الانتهاء بعد إغلاق الجلسة
        SUPPORT_ROOMS: [                                    // رومات الدعم الصوتي الـ 5
            'YOUR_DISCORD_ID', 'YOUR_DISCORD_ID',
            'YOUR_DISCORD_ID', 'YOUR_DISCORD_ID',
            'YOUR_DISCORD_ID'
        ],
        SUPPORT_ALERTS_CHANNEL_ID: 'YOUR_DISCORD_ID',  // روم تنبيهات التأخير والجلسات الطويلة
        QUEUE_BOARD_CHANNEL_ID: 'YOUR_DISCORD_ID',     // روم لوحة الطابور المباشرة
        WAIT_ALERT_TIMEOUT_MS: 300000,                     // مهلة إرسال تنبيه الانتظار (5 دقائق)
        OVERTIME_ALERT_TIMEOUT_MS: 300000,                 // مهلة إرسال تنبيه الجلسة الطويلة (5 دقائق)
        SUPPORT_ADMIN_ROLES: ['YOUR_DISCORD_ID']       // رتب مسؤولي الدعم الفني
    }
};
```

---

## 🔄 نظام المزامنة الحية (Two-Way Synchronization)

عند تعديل أي قيمة عبر الأمر `/setup`:
1. يقوم المعالج البرمجي بقراءة ملف الإعداد المعني من `src/config/`.
2. يتم تعديل القيمة المحددة بدقة دون المساس بالتعليقات أو التنسيق البرمجي للملف.
3. يتم حفظ الملف فورياً ومزامنة الذاكرة الحية (In-Memory Cache) دون الحاجة لإعادة تشغيل البوت.

