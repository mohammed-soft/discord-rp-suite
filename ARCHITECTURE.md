# 🏛️ Architecture & System Design Specification

> توثيق معماري وهندسي شامل لبنية مشروع **Discord RP Suite Bot** وفق معايير هندسة البرمجيات **Clean Architecture** و **Domain-Driven Design (DDD)**.

---

## 📐 نظرة عامة على المبادئ المعمارية (Architectural Principles)

تم تصميم المشروع ليعتمد على فصل الاهتمامات (**Separation of Concerns**) واستقلالية طبقات العمل عن منصة ديسكورد قدر الإمكان:

```mermaid
graph TD
    subgraph Presentation [1. Presentation Layer - طبقة العرض والواجهات]
        SlashCmds["Slash Commands (/setup, /open, /audit, ...)"]
        EventListeners["Discord Event Listeners (voiceStateUpdate, interactionCreate, ...)"]
    end

    subgraph Handlers [2. Application & Dispatch Layer - طبقة المعالجة والتوزيع]
        CmdHandler["Command Handler"]
        EvtHandler["Event Handler"]
    end

    subgraph Domain [3. Domain & Systems Layer - طبقة منطق الأعمال والأنظمة]
        ActSys["Activation System 2.0"]
        VoiceSys["Voice Support Queue System"]
        TicketSys["Ticket Engine & Transcripts"]
        StaffSys["Staff & Points System"]
        HRSys["HR & Leave Management"]
        AnnounceSys["Server State Announcements"]
        AuditSys["Weekly Audit & Penalties"]
        AntiNuke["Security & Anti-Nuke"]
    end

    subgraph Config [4. Config & Rules - طبقة الإعدادات والمزامنة]
        TwoWaySync["Two-Way Sync Engine (/setup <-> *.config.js)"]
    end

    subgraph Persistence [5. Persistence Layer - طبقة البيانات والتخزين]
        JSONDB["JSON Store (data/*.json)"]
        SQLDB["Relational Database (src/database/)"]
    end

    Presentation --> Handlers
    Handlers --> Domain
    Domain --> Config
    Domain --> Persistence
```

---

## 🗂️ تفصيل الطبقات البرمجية (Detailed Layer Breakdown)

### 1. Presentation Layer (طبقة العرض والواجهات)
- **الموقع:** `src/commands/` و `src/events/`
- **المسؤولية:**
  - استقبال تفاعلات المستخدمين (`Interaction`, `Message`, `VoiceState`).
  - التحقق المبدئي من الصلاحيات وسلامة المدخلات.
  - إرسال الردود وتحديث الـ Embeds والأزرار والمودالات في واجهة الديسكورد.

### 2. Dispatcher / Application Layer (طبقة التوجيه والتحميل)
- **الموقع:** `src/handlers/`
- **المسؤولية:**
  - `commandHandler.js`: تسجيل أوامر السلاش تلقائياً لدى Discord REST API وربطها بالـ Client.
  - `eventHandler.js`: استكشاف وتحميل كافة مستمعي الأحداث داخل `src/events/` وربطها بدورة حياة البوت.

### 3. Domain & Systems Layer (طبقة منطق الأعمال المركزية)
- **الموقع:** `src/systems/`
- **المسؤولية:** القلب النابض لكافة الأنظمة المعقدة في البوت:
  - `activationSystem.js`: إدارة دورة حياة التفعيل، فحص الـ 3 محاولات، احتساب أخطاء الـ 6 أسئلة، وإدارة اللوحات التفاعلية الحية.
  - `voiceSystem.js`: جدولة ومراقبة غرف الدعم الفني، نقل المتقدمين للغرفة المتاحة، تنبيهات التأخير، وإدارة التقييمات.
  - `announcementSystem.js`: إدارة حالات فتح وإغلاق السيرفر مع الجدولة الذكية.
  - `staffSystem.js`: تتبع واحتساب النقاط وساعات التواجد الصوتي.
  - `weeklyAuditSystem.js`: معالجة الكشوفات الأسبوعية للإدارة والخصومات الآلية.
  - `hrSystem.js`: تقديم الإجازات والاستقالات وحساب الفترات الزمنية تلقائياً.
  - `ticketSystem.js`: إدارة دورة حياة التذاكر من الفتح وحتى الإغلاق وتوليد السجلات.
  - `antiNukeSystem.js`: مراقبة الأحداث الحرجة للحد من التخريب وحماية السيرفر.

### 4. Configuration Layer (طبقة الإعدادات والثوابت)
- **الموقع:** `src/config/`
- **المسؤولية:**
  - تخزين الثوابت، المعرفات (IDs)، والرتب والقنوات.
  - **ميزة المزامنة الثنائية (Two-Way Synchronization):** تتيح للأمر `/setup` تعديل ملفات الكونفينق كتابياً وبرمجياً في الوقت الفعلي مع الحفاظ على التنسيق والتعليقات.

### 5. Persistence Layer (طبقة البيانات والتخزين)
- **الموقع:** `data/` و `src/database/`
- **المسؤولية:**
  - الحفاظ على استمرارية البيانات (حالات المحاولات، النقاط، العقوبات النشطة، التذاكر، الإجازات).
  - كتابة آمنة للبيانات لتجنب الـ Race Conditions أو فقدان المعلومات عند إعادة التشغيل.

---

## 🔄 مسار معالجة الأحداث والطلبات (Event Flow Lifecycle)

```mermaid
sequenceDiagram
    autonumber
    actor Admin as 👮 الإداري / العضو
    participant Discord as 🌐 Discord Gateway
    participant Event as ⚡ voiceStateUpdate / interactionCreate
    participant System as 🧠 Core System (Activation / Support / Ticket)
    participant Config as ⚙️ Config & DB
    
    Admin->>Discord: ضغط زر / دخول روم صوتي
    Discord->>Event: إرسال الحدث إلى الـ Bot
    Event->>System: تمرير المعطيات والتحقق من الشروط
    System->>Config: قراءة القنوات والرتب والتحقق من السجل
    Config-->>System: استرجاع البيانات
    System->>Discord: تنفيذ الإجراء (نقل صوتي، تعديل رتب، إرسال إمبد)
    System->>Config: حفظ الحالة وتحديث السجل
    System-->>Admin: إشعار نهائي في الشات أو الخاص
```

---

## 🛡️ معايير الأمان وجودة الكود (Code Quality & Security)

1. **كود نقي ومفتوح المصدر (100% Deobfuscated):**
   - لا يحتوي المشروع على أي ملفات مشفرة أو مضغوطة برمجياً.
2. **عزل الأخطاء (Fault Tolerance):**
   - كافة استدعاءات الشبكة وواجهات Discord API محاطة بكتل `try...catch` لضمان عدم توقف البوت في حال حدوث انقطاع مؤقت أو أخطاء صلاحيات.
3. **معالجة المغادرة الفورية (Clean State on Disconnect):**
   - يتم رصد خروج الأعضاء من الرومات الصوتية فوراً لحذف رسائل التحكم، تفريغ الرومات، وتحديث اللوحات المباشرة دون تراكم الرسائل القديمة.

