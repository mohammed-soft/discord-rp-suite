/**
 * ══════════════════════════════════════════════════════════════════════════
 * 🛡️ discord-rp-suite Dashboard Override Service
 * ══════════════════════════════════════════════════════════════════════════
 * Core Principle:
 * - src/config is STRICTLY READ-ONLY (100% UNTOUCHED).
 * - All Dashboard overrides and changes are persisted in dashboard-data/
 * - Atomic file writes prevent partial / corrupted JSON.
 * - Local audit log tracks all changes.
 */

const fs = require('fs');
const path = require('path');

const projectRoot = path.join(__dirname, '..', '..');
const configDir = path.join(projectRoot, 'src', 'config');
const dataDir = path.join(projectRoot, 'dashboard-data');

if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
}

// ─────────────────────────────────────────────────────────────
// 🔒 Read-Only Config Loader (NEVER MODIFIES src/config)
// ─────────────────────────────────────────────────────────────
function loadReadOnlyConfig(filename) {
    const filePath = path.join(configDir, filename);
    try {
        if (!fs.existsSync(filePath)) return {};
        delete require.cache[require.resolve(filePath)];
        return require(filePath);
    } catch (err) {
        console.error(`[OverrideService] Error reading config ${filename}:`, err.message);
        return {};
    }
}

// ─────────────────────────────────────────────────────────────
// 💾 Safe Atomic JSON Storage for dashboard-data/
// ─────────────────────────────────────────────────────────────
function loadOverrideFile(filename, fallback = null) {
    const filePath = path.join(dataDir, filename);
    try {
        if (!fs.existsSync(filePath)) return fallback;
        const content = fs.readFileSync(filePath, 'utf8');
        return JSON.parse(content);
    } catch (err) {
        console.error(`[OverrideService] Error reading override ${filename}:`, err.message);
        return fallback;
    }
}

function saveOverrideFile(filename, data) {
    if (filename.includes('..') || filename.includes('/') || filename.includes('\\')) {
        throw new Error('Security Error: Invalid filename path traversal attempt.');
    }

    const filePath = path.join(dataDir, filename);
    const tempPath = path.join(dataDir, `${filename}.${Date.now()}.tmp`);

    const resolvedPath = path.resolve(filePath);
    const resolvedDataDir = path.resolve(dataDir);
    const resolvedConfigDir = path.resolve(configDir);

    if (!resolvedPath.startsWith(resolvedDataDir) || resolvedPath.startsWith(resolvedConfigDir)) {
        throw new Error('Security Error: Target path violates directory restriction.');
    }

    try {
        fs.writeFileSync(tempPath, JSON.stringify(data, null, 2), 'utf8');
        fs.renameSync(tempPath, filePath);
        return true;
    } catch (err) {
        if (fs.existsSync(tempPath)) {
            try { fs.unlinkSync(tempPath); } catch (_) {}
        }
        console.error(`[OverrideService] Failed to save override ${filename}:`, err.message);
        throw err;
    }
}

function removeOverrideFile(filename) {
    if (filename.includes('..') || filename.includes('/') || filename.includes('\\')) {
        throw new Error('Security Error: Invalid filename path traversal attempt.');
    }
    const filePath = path.join(dataDir, filename);
    if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
        return true;
    }
    return false;
}

// ─────────────────────────────────────────────────────────────
// 📜 Local Audit Logger
// ─────────────────────────────────────────────────────────────
function writeAuditLog(action, section, target, details = {}, actor = 'Admin') {
    try {
        const logEntry = {
            timestamp: new Date().toISOString(),
            actor,
            action,
            section,
            target,
            details
        };
        const logLine = JSON.stringify(logEntry) + '\n';
        fs.appendFileSync(path.join(dataDir, 'audit.log'), logLine, 'utf8');
    } catch (err) {
        console.error('[OverrideService] Failed to write audit log:', err.message);
    }
}

function getAuditLogs(limit = 100) {
    const logPath = path.join(dataDir, 'audit.log');
    if (!fs.existsSync(logPath)) return [];
    try {
        const content = fs.readFileSync(logPath, 'utf8');
        const lines = content.trim().split('\n').filter(Boolean);
        const parsed = lines.map(line => {
            try { return JSON.parse(line); } catch (_) { return null; }
        }).filter(Boolean);
        return parsed.reverse().slice(0, limit);
    } catch (err) {
        return [];
    }
}

// ─────────────────────────────────────────────────────────────
// 🌳 1. RANKS HIERARCHY
// ─────────────────────────────────────────────────────────────
function getEffectiveRanks() {
    const override = loadOverrideFile('ranks.json', null);
    const staffCfg = loadReadOnlyConfig('staffManagement.config.js');
    const defaultRanks = staffCfg.STAFF_MANAGEMENT?.RANKS_HIERARCHY || [];

    return {
        ranks: override && Array.isArray(override) ? override : defaultRanks,
        hasOverride: !!(override && Array.isArray(override)),
        defaultRanks
    };
}

function saveRanksOverride(ranks, actor = 'Admin') {
    if (!Array.isArray(ranks)) throw new Error('Invalid ranks data');
    const validated = ranks.map((r, idx) => ({
        name: String(r.name || `Rank ${idx + 1}`).trim(),
        roleId: String(r.roleId || '').trim(),
        requiredPoints: Number(r.requiredPoints) || 0,
        weeklyTarget: Number(r.weeklyTarget) || 0,
        emoji: String(r.emoji || '').trim()
    }));
    saveOverrideFile('ranks.json', validated);
    writeAuditLog('SAVE_RANKS', 'Administration Hub', 'RANKS_HIERARCHY', { count: validated.length }, actor);
    return validated;
}

function resetRanksOverride(actor = 'Admin') {
    removeOverrideFile('ranks.json');
    writeAuditLog('RESET_RANKS', 'Administration Hub', 'RANKS_HIERARCHY', {}, actor);
    return getEffectiveRanks();
}

// ─────────────────────────────────────────────────────────────
// 🔑 2. PERMISSIONS HUB
// ─────────────────────────────────────────────────────────────
function getEffectivePermissions() {
    const override = loadOverrideFile('permissions.json', {});
    const manageAdminCfg = loadReadOnlyConfig('manageAdminConfig.js');
    const staffMgmtCfg = loadReadOnlyConfig('staffManagement.config.js');

    const defaultManageAdmin = {
        roles: manageAdminCfg.WHITELIST?.ROLE_IDS || [],
        requireHigherRank: manageAdminCfg.SETTINGS?.REQUIRE_HIGHER_RANK ?? true,
        allowSameRank: manageAdminCfg.SETTINGS?.ALLOW_SAME_RANK ?? false,
        autoDm: manageAdminCfg.SETTINGS?.AUTO_DM ?? true,
        autoLog: manageAdminCfg.SETTINGS?.AUTO_LOG ?? true
    };

    const defaultStaffRequests = {
        approverRoles: staffMgmtCfg.STAFF_REQUESTS?.APPROVER_ROLE_ID || [],
        autoHrNotify: staffMgmtCfg.STAFF_REQUESTS?.AUTO_HR_NOTIFY ?? true
    };

    const defaultHire = {
        roles: staffMgmtCfg.COMMAND_PERMISSIONS?.hire?.roles || staffMgmtCfg.STAFF_APPLICATION?.APPLICATION_REVIEW_ROLES || [],
        reviewRoles: staffMgmtCfg.STAFF_APPLICATION?.APPLICATION_REVIEW_ROLES || [],
        interviewAdminRoles: staffMgmtCfg.STAFF_APPLICATION?.INTERVIEW_ADMIN_ROLES || [],
        trialRole: staffMgmtCfg.STAFF_APPLICATION?.TRIAL_STAFF_ROLE || 'YOUR_DISCORD_ID', // Role: Staff | Management
        waitingRole: staffMgmtCfg.STAFF_APPLICATION?.INTERVIEW_WAITING_ROLE || 'YOUR_DISCORD_ID', // Role: مقبول مبدئيًا بالإدارة
        rejectedRole: staffMgmtCfg.STAFF_APPLICATION?.REJECTED_APPLICANT_ROLE_ID || 'YOUR_DISCORD_ID', // Role: غير مقبول في الإدارة
        applicationPoints: staffMgmtCfg.STAFF_APPLICATION?.APPLICATION_POINTS || 3,
        interviewRooms: staffMgmtCfg.STAFF_APPLICATION?.INTERVIEW_ROOMS || []
    };

    const defaultPardons = {
        unbanRoles: staffMgmtCfg.PARDON_PERMISSIONS?.UNBAN_ROLES || ['YOUR_DISCORD_ID'], // Role: Staff | High Management
        unwarnRoles: staffMgmtCfg.PARDON_PERMISSIONS?.UNWARN_ROLES || ['YOUR_DISCORD_ID', 'YOUR_DISCORD_ID', 'YOUR_DISCORD_ID', 'YOUR_DISCORD_ID'], // Role: Staff | Owner ↫ | Role: Staff | Founder ↫ | Role: Staff | High Management | Role: Staff | 𝐒𝐭𝐚𝐟𝐟 𝐌ａｎａ𝐠𝐞𝐫
        reactivateRoles: staffMgmtCfg.PARDON_PERMISSIONS?.REACTIVATE_ROLES || ['YOUR_DISCORD_ID', 'YOUR_DISCORD_ID', 'YOUR_DISCORD_ID'] // Role: Staff | Activation Manager | Role: Staff | Assist Activation Manager | Role: Staff | High Management
    };

    const defaultCommandPerms = staffMgmtCfg.COMMAND_PERMISSIONS || {};
    const effectiveCommandPerms = {};
    Object.keys(defaultCommandPerms).forEach(cmd => {
        const item = defaultCommandPerms[cmd];
        const cmdOverride = override.commandPermissions?.[cmd] || {};
        effectiveCommandPerms[cmd] = {
            enabled: cmdOverride.enabled !== undefined ? cmdOverride.enabled : (item.enabled ?? true),
            roles: cmdOverride.roles !== undefined ? cmdOverride.roles : (item.roles || [])
        };
    });

    return {
        manageAdmin: { ...defaultManageAdmin, ...(override.manageAdmin || {}) },
        staffRequests: { ...defaultStaffRequests, ...(override.staffRequests || {}) },
        hire: { ...defaultHire, ...(override.hire || {}) },
        pardons: { ...defaultPardons, ...(override.pardons || {}) },
        commandPermissions: effectiveCommandPerms
    };
}

function savePermissionsOverride(permsData, actor = 'Admin') {
    const current = loadOverrideFile('permissions.json', {});
    const updated = { ...current, ...permsData };
    saveOverrideFile('permissions.json', updated);
    writeAuditLog('SAVE_PERMISSIONS', 'Permissions Hub', 'ALL_PERMISSIONS', {}, actor);
    return getEffectivePermissions();
}

function resetPermissionsOverride(actor = 'Admin') {
    removeOverrideFile('permissions.json');
    writeAuditLog('RESET_PERMISSIONS', 'Permissions Hub', 'ALL', {}, actor);
    return getEffectivePermissions();
}

// ─────────────────────────────────────────────────────────────
// 🎫 3. TICKETS & DEPARTMENTS
// ─────────────────────────────────────────────────────────────
function getEffectiveTickets() {
    const override = loadOverrideFile('tickets.json', {});
    const ticketsCfg = loadReadOnlyConfig('tickets.config.js');
    const rawTickets = ticketsCfg.TICKETS || {};

    const defaultGeneral = {
        contentPrefix: rawTickets.PANEL?.CONTENT_PREFIX || '@everyone',
        supportRoleId: rawTickets.SUPPORT_ROLE_ID || '',
        highStaffRoleId: rawTickets.HIGH_STAFF_ROLE_ID || '',
        staffManagerRoleId: rawTickets.STAFF_MANAGER_ROLE_ID || '',
        ticketLogChannelId: rawTickets.TICKET_LOG_CHANNEL_ID || '',
        ticketCloseLogChannelId: rawTickets.TICKET_CLOSE_LOG_CHANNEL_ID || '',
        transcriptChannelId: rawTickets.TRANSCRIPT_CHANNEL_ID || '',
        panelTitle: rawTickets.PANEL?.AUTHOR_NAME || 'نظام التذاكر | Ticket System',
        panelDesc: rawTickets.PANEL?.DESCRIPTION || '',
        panelFooter: rawTickets.PANEL?.FOOTER_TEXT || 'Discord RP Suite • Server © All Rights Reserved',
        embedColor: rawTickets.EMBED_COLOR || '#5C623C'
    };

    const defaultTypes = rawTickets.TYPES || {};
    const effectiveTypes = {};

    Object.keys(defaultTypes).forEach(key => {
        const item = defaultTypes[key];
        const itemOverride = override.types?.[key] || {};
        effectiveTypes[key] = {
            key,
            label: item.label || key,
            emoji: item.emoji || '🎫',
            description: item.description || '',
            categoryId: itemOverride.categoryId !== undefined ? itemOverride.categoryId : (item.categoryId || ''),
            supportRoleId: itemOverride.supportRoleId !== undefined ? itemOverride.supportRoleId : (item.supportRoleId || ''),
            permissions: {
                canClaim: itemOverride.permissions?.canClaim ?? item.permissions?.canClaim ?? [],
                canClose: itemOverride.permissions?.canClose ?? item.permissions?.canClose ?? [],
                canTransfer: itemOverride.permissions?.canTransfer ?? item.permissions?.canTransfer ?? [],
                canPingUser: itemOverride.permissions?.canPingUser ?? item.permissions?.canPingUser ?? [],
                canManageUsers: itemOverride.permissions?.canManageUsers ?? item.permissions?.canManageUsers ?? []
            }
        };
    });

    return {
        general: { ...defaultGeneral, ...(override.general || {}) },
        types: effectiveTypes,
        typesCount: Object.keys(effectiveTypes).length
    };
}

function saveTicketsOverride(ticketsData, actor = 'Admin') {
    const current = loadOverrideFile('tickets.json', {});
    const updated = { ...current, ...ticketsData };
    saveOverrideFile('tickets.json', updated);
    writeAuditLog('SAVE_TICKETS', 'Tickets & Support', 'TICKET_CONFIG', {}, actor);
    return getEffectiveTickets();
}

function resetTicketsOverride(actor = 'Admin') {
    removeOverrideFile('tickets.json');
    writeAuditLog('RESET_TICKETS', 'Tickets & Support', 'ALL', {}, actor);
    return getEffectiveTickets();
}

// ─────────────────────────────────────────────────────────────
// ⚙️ 4. BOT SYSTEMS
// ─────────────────────────────────────────────────────────────
const SYSTEMS_CATALOG = [
    { key: 'welcome', name: 'نظام الترحيب التلقائي', defaultStatus: true, desc: 'إرسال بطاقة ورسالة الترحيب بالأعضاء الجدد وإعطاء الرتب التلقائية' },
    { key: 'leave', name: 'نظام المغادرة والتوديع', defaultStatus: true, desc: 'إشعار ورصد مغادرة الأعضاء وحفظ رتبهم لاستعادتها' },
    { key: 'maintenance', name: 'وضع الصيانة العام', defaultStatus: false, desc: 'إغلاق السيرفر مؤقتاً وتقييد الوصول لغير الإدارة العليا' },
    { key: 'voiceQueue', name: 'طابور انتظار الرومات الصوتية', defaultStatus: true, desc: 'تنظيم وتوزيع دخول الأعضاء لرومات الدعم الصوتي آلياً' },
    { key: 'presence', name: 'مراقبة التواجد والحضور', defaultStatus: true, desc: 'رصد أوقات وتواجد الطاقم الإداري في القنوات الصوتية' },
    { key: 'activation', name: 'نظام التفعيل والتسجيل', defaultStatus: true, desc: 'إجراءات التفعيل واختبار الكويز التلقائي للأعضاء' },
    { key: 'reactivation', name: 'نظام إعادة التفعيل', defaultStatus: true, desc: 'إعادة تفعيل الحسابات بعد مراجعة الإدارة' },
    { key: 'antiNuke', name: 'الحماية القصوى من التخريب', defaultStatus: true, desc: 'منع حذف القنوات، الرتب، أو طرد الأعضاء بكميات مشبوهة' },
    { key: 'antiSpam', name: 'مكافحة السبام والتكرار', defaultStatus: true, desc: 'كتم الأعضاء تلقائياً عند تكرار الرسائل بسرعة' },
    { key: 'antiLinks', name: 'حظر الروابط والدعوات', defaultStatus: true, desc: 'حذف روابط الديسكورد والإعلانات الخارجية غير المصرحة' },
    { key: 'ban', name: 'نظام الباند والعقوبات', defaultStatus: true, desc: 'إدارة الحظر المؤقت، الباند النهائي، وسجلات العقوبات' },
    { key: 'audit', name: 'سجل تدقيق العمليات (Audit)', defaultStatus: true, desc: 'تسجيل كافة التغييرات والأوامر المنفذة بالسيرفر' },
    { key: 'tickets', name: 'نظام التذاكر المتقدم', defaultStatus: true, desc: 'استقبال شكاوى وطلبات اللاعبين مع نظام التقييم والترانسكريبت' },
    { key: 'applications', name: 'نظام التقديمات والتوظيف', defaultStatus: true, desc: 'نماذج التقديم على الإدارة، الفرز، والمقابلات الصوتية' },
    { key: 'rules', name: 'نظام اللوائح والقوانين', defaultStatus: true, desc: 'لوحات القوانين التفاعلية مع أزرار الموافقة' },
    { key: 'colors', name: 'مخصص الألوان والإمبدات', defaultStatus: true, desc: 'تخصيص هوية وألوان رسائل البوت الرسمية' },
    { key: 'hr', name: 'نظام الموارد البشرية (HR)', defaultStatus: true, desc: 'متابعة نقاط الإداريين، الإجازات، والإنذارات' },
    { key: 'warnings', name: 'نظام الإنذارات الإدارية', defaultStatus: true, desc: 'تطبيق العقوبات التلقائية وخصم الرتب عند تراكم الإنذارات' },
    { key: 'airport', name: 'نظام المطار والاستقبال', defaultStatus: true, desc: 'استقبال الزوار وتوجيههم للقنوات المناسبة' },
    { key: 'logs', name: 'مصفوفة رومات اللوقات', defaultStatus: true, desc: 'توجيه كل نوع حدث إلى القناة المخصصة له بدقة' },
    { key: 'broadcast', name: 'نظام البث والإعلانات', defaultStatus: true, desc: 'إرسال التعميمات والإعلانات الرسمية بتنسيق أنيق' }
];

function getEffectiveSystems() {
    const override = loadOverrideFile('systems.json', {});
    return SYSTEMS_CATALOG.map(sys => {
        const hasOverride = typeof override[sys.key] === 'boolean';
        return {
            ...sys,
            status: hasOverride ? override[sys.key] : sys.defaultStatus,
            hasOverride
        };
    });
}

function toggleSystemOverride(systemKey, value, actor = 'Admin') {
    const current = loadOverrideFile('systems.json', {});
    current[systemKey] = Boolean(value);
    saveOverrideFile('systems.json', current);
    writeAuditLog('TOGGLE_SYSTEM', 'Bot Systems', systemKey, { enabled: Boolean(value) }, actor);
    return getEffectiveSystems();
}

function resetSystemsOverride(actor = 'Admin') {
    removeOverrideFile('systems.json');
    writeAuditLog('RESET_SYSTEMS', 'Bot Systems', 'ALL', {}, actor);
    return getEffectiveSystems();
}

// ─────────────────────────────────────────────────────────────
// 🛡️ 5. OTHER MODULES CONFIG RESOLUTION (Protection, Voice, Welcome, Rules, Ban)
// ─────────────────────────────────────────────────────────────
function getEffectiveProtection() {
    const override = loadOverrideFile('protection.json', {});
    const protCfg = loadReadOnlyConfig('protection.config.js');
    const antinukeCfg = loadReadOnlyConfig('antinuke.config.js');
    const channelsCfg = loadReadOnlyConfig('channels.config.js');

    const defaults = {
        spamThreshold: protCfg.ANTI_SPAM?.THRESHOLD || 5,
        spamInterval: protCfg.ANTI_SPAM?.INTERVAL ? Math.round(protCfg.ANTI_SPAM.INTERVAL / 1000) : 5,
        spamMuteDuration: protCfg.PROTECTION?.MUTE_DURATION_MINUTES || 15,
        muteRoleId: protCfg.PROTECTION?.MUTE_ROLE_ID || 'YOUR_DISCORD_ID', // Role: Mute Role
        logChannelId: protCfg.PROTECTION?.PROTECTION_LOG_CHANNEL_ID || channelsCfg.LOG_CHANNELS?.SECURITY_LOGS || 'YOUR_DISCORD_ID', // Channel: #logs-channel [Text]
        antiNukeEnabled: antinukeCfg.ENABLED ?? protCfg.ANTI_NUKE?.ENABLED ?? true,
        newAccountDays: protCfg.SECURITY?.NEW_ACCOUNT_DAYS || 30
    };
    return { ...defaults, ...override };
}

function saveProtectionOverride(data, actor = 'Admin') {
    const current = loadOverrideFile('protection.json', {});
    const updated = { ...current, ...data };
    saveOverrideFile('protection.json', updated);
    writeAuditLog('SAVE_PROTECTION', 'Protection & Security', 'PROTECTION_CONFIG', {}, actor);
    return getEffectiveProtection();
}

function getEffectiveVoice() {
    const override = loadOverrideFile('voice.json', {});
    const voiceCfg = loadReadOnlyConfig('voice.config.js');
    const channelsCfg = loadReadOnlyConfig('channels.config.js');

    const defaultSupportRooms = Array.isArray(voiceCfg.VOICE_QUEUE?.SUPPORT_ROOMS)
        ? voiceCfg.VOICE_QUEUE.SUPPORT_ROOMS
        : [
            "YOUR_DISCORD_ID", "YOUR_DISCORD_ID", "YOUR_DISCORD_ID", // Channel: 📋﹣Support﹝1﹞ [Voice] | Channel: 📋﹣Support﹝2﹞ [Voice] | Channel: 📋﹣Support﹝3﹞ [Voice]
            "YOUR_DISCORD_ID", "YOUR_DISCORD_ID", "YOUR_DISCORD_ID", // Channel: 📋﹣Support﹝5﹞ [Voice] | Channel: 📋﹣Support﹝6﹞ [Voice]
            "YOUR_DISCORD_ID", "YOUR_DISCORD_ID", "YOUR_DISCORD_ID", // Channel: 📋﹣Support﹝7﹞ [Voice] | Channel: 📋﹣Support﹝8﹞ [Voice] | Channel: 📋﹣Support﹝9﹞ [Voice]
            "YOUR_DISCORD_ID" // Channel: 📋﹣Support﹝10﹞ [Voice]
        ];

    const defaultCallupRooms = Array.isArray(voiceCfg.CALLUP_SYSTEM?.CALLUP_ROOMS)
        ? voiceCfg.CALLUP_SYSTEM.CALLUP_ROOMS
        : ["YOUR_DISCORD_ID", "YOUR_DISCORD_ID", "YOUR_DISCORD_ID"]; // Channel: 🔹﹣Call up  1 BR [Voice] | Channel: 🔹﹣Call up  2 [Voice] | Channel: 🔹﹣Call up  3 [Voice]

    const defaults = {
        waitingVcId: voiceCfg.VOICE_QUEUE?.WAITING_VC_ID || 'YOUR_DISCORD_ID', // Channel: ⌛ |  𝐖𝐚𝐢𝐭𝐢𝐧𝐠 [Voice]
        readyVcId: voiceCfg.VOICE_QUEUE?.READY_VC_ID || 'YOUR_DISCORD_ID', // Channel: ⌛ |  Ready [Voice]
        doneVcId: voiceCfg.VOICE_QUEUE?.DONE_VC_ID || 'YOUR_DISCORD_ID', // Channel: ✅  |  𝐃𝐨𝐧𝐞 [Voice]
        supportRooms: defaultSupportRooms,
        callupRooms: defaultCallupRooms,
        panelChannelId: defaultSupportRooms[0] || 'YOUR_DISCORD_ID', // Channel: 📋﹣Support﹝1﹞ [Voice]
        logChannelId: voiceCfg.VOICE_QUEUE?.SUPPORT_ALERTS_CHANNEL_ID || channelsCfg.LOG_CHANNELS?.VOICE_JOIN || 'YOUR_DISCORD_ID', // Channel: #support-alerts-channel [Text]
        callupRoleId: voiceCfg.CALLUP_SYSTEM?.CALLUP_ROLE_ID || 'YOUR_DISCORD_ID', // Role: Callup Role
        presenceLogChannelId: channelsCfg.LOG_CHANNELS?.STAFF || 'YOUR_DISCORD_ID' // Channel: #audit-logs-channel [Text]
    };
    return { ...defaults, ...override };
}

function saveVoiceOverride(data, actor = 'Admin') {
    const current = loadOverrideFile('voice.json', {});
    const updated = { ...current, ...data };
    saveOverrideFile('voice.json', updated);
    writeAuditLog('SAVE_VOICE', 'Voice & Queue', 'VOICE_CONFIG', {}, actor);
    return getEffectiveVoice();
}

function getEffectiveWelcome() {
    const override = loadOverrideFile('welcome.json', {});
    const welcomeCfg = loadReadOnlyConfig('welcome.config.js');
    const channelsCfg = loadReadOnlyConfig('channels.config.js');

    const defaults = {
        welcomeChannelId: welcomeCfg.CHANNEL_ID || channelsCfg.CHANNELS?.DEFAULT_WELCOME || 'YOUR_DISCORD_ID', // Channel: ✈𝖫𝖤𝖦𝖠𝖢𝖸-𝖠𝖨𝖱𝖯𝖮𝖱𝖳 [Text]
        autoRoleId: welcomeCfg.AUTO_ROLE_ID || 'YOUR_DISCORD_ID', // Role: Citizen / Auto-Role
        messageText: welcomeCfg.WELCOME_MESSAGES?.FIRST_JOIN?.message || welcomeCfg.MESSAGE || 'مرحباً بكم في السيرفر',
        enableImage: welcomeCfg.ENABLE_IMAGE ?? false,
        imageBackgroundPath: welcomeCfg.WELCOME_IMAGE?.backgroundPath || 'LCRP-WELCOME.png',
        enableDm: true
    };
    return { ...defaults, ...override };
}

function saveWelcomeOverride(data, actor = 'Admin') {
    const current = loadOverrideFile('welcome.json', {});
    const updated = { ...current, ...data };
    saveOverrideFile('welcome.json', updated);
    writeAuditLog('SAVE_WELCOME', 'Onboarding & Welcome', 'WELCOME_CONFIG', {}, actor);
    return getEffectiveWelcome();
}

function getEffectiveRules() {
    const override = loadOverrideFile('rules.json', {});
    const rulesCfg = loadReadOnlyConfig('rules.config.js');
    const channelsCfg = loadReadOnlyConfig('channels.config.js');
    const banCfg = loadReadOnlyConfig('ban.config.js');
    const anCfg = loadReadOnlyConfig('announcements.config.js');

    const defaults = {
        rulesChannelId: channelsCfg.CHANNELS?.DEFAULT_ALERT || 'YOUR_DISCORD_ID', // Role: 📜 | قوانین-السيرفر
        announcementsChannelId: anCfg.ANNOUNCEMENTS?.DEFAULT_CHANNEL_ID || channelsCfg.CHANNELS?.SERVER_OPEN_CHANNEL || 'YOUR_DISCORD_ID', // Channel: 💻﹣𝖲erver-𝖲tatus [Text]
        banLogChannelId: banCfg.BAN_SYSTEM?.BAN_LOG_CHANNEL_ID || channelsCfg.CHANNELS?.BAN_LOG_CHANNEL || 'YOUR_DISCORD_ID', // Channel: #logs-channel [Text]
        banRoleId: banCfg.BAN_SYSTEM?.PERMANENT_BAN_ROLE_ID || banCfg.BAN_SYSTEM?.BAN_ROLE_ID || 'YOUR_DISCORD_ID', // Role: Mute Role
        rulesTitle: rulesCfg.mainEmbed?.title || 'قوانين السيرفر الرسمية',
        rulesDesc: rulesCfg.mainEmbed?.description || ''
    };
    return { ...defaults, ...override };
}

function saveRulesOverride(data, actor = 'Admin') {
    const current = loadOverrideFile('rules.json', {});
    const updated = { ...current, ...data };
    saveOverrideFile('rules.json', updated);
    writeAuditLog('SAVE_RULES', 'Rules & Moderation', 'RULES_CONFIG', {}, actor);
    return getEffectiveRules();
}


// ─────────────────────────────────────────────────────────────
// 📜 6. LOG CHANNELS & MATRIX
// ─────────────────────────────────────────────────────────────
const DEFAULT_LOG_ENTRIES = [
    // Admin & Moderation Logs
    { key: 'ban', category: 'admin', name: 'لوق الحظر النهائي (Ban Log)', defaultChannel: 'YOUR_DISCORD_ID', defaultEnabled: true, desc: 'تسجيل عمليات حظر الأعضاء النهائي وسحب الرتب' }, // Channel: #logs-channel [Text]
    { key: 'unban', category: 'admin', name: 'لوق فك الحظر (Unban Log)', defaultChannel: 'YOUR_DISCORD_ID', defaultEnabled: true, desc: 'تسجيل عمليات فك الحظر وإرجاع العضو' }, // Channel: #logs-channel [Text]
    { key: 'tempBan', category: 'admin', name: 'لوق الحظر المؤقت (Temp Ban Log)', defaultChannel: 'YOUR_DISCORD_ID', defaultEnabled: true, desc: 'تسجيل عمليات الباند المؤقت وحساب مدة العقوبة' }, // Channel: #logs-channel [Text]
    { key: 'warn', category: 'admin', name: 'لوق الإنذارات (Warn Log)', defaultChannel: 'YOUR_DISCORD_ID', defaultEnabled: true, desc: 'تسجيل إعطاء وتراكم الإنذارات الإدارية للأعضاء' }, // Channel: #logs-channel [Text]
    { key: 'unwarn', category: 'admin', name: 'لوق مسح الإنذارات (Clear Warns Log)', defaultChannel: 'YOUR_DISCORD_ID', defaultEnabled: true, desc: 'تسجيل مسح وتخفيف الإنذارات الإدارية' }, // Channel: #logs-channel [Text]
    { key: 'blacklist', category: 'admin', name: 'لوق القائمة السوداء (Blacklist Log)', defaultChannel: 'YOUR_DISCORD_ID', defaultEnabled: true, desc: 'تسجيل إدراج الأعضاء في البلاك ليست' }, // Channel: #logs-channel [Text]
    { key: 'unblacklist', category: 'admin', name: 'لوق فك البلاك ليست (Unblacklist Log)', defaultChannel: 'YOUR_DISCORD_ID', defaultEnabled: true, desc: 'تسجيل إزالة الأعضاء من القائمة السوداء' }, // Channel: #logs-channel [Text]
    { key: 'manageAdmin', category: 'admin', name: 'لوق إدارة الإدارة (Manage Admin Log)', defaultChannel: 'YOUR_DISCORD_ID', defaultEnabled: true, desc: 'تسجيل ترقيات وتنزيلات وفصل الإداريين' }, // Channel: #audit-logs-channel [Text]
    { key: 'hire', category: 'admin', name: 'لوق التوظيف والتعيين (Hire Log)', defaultChannel: 'YOUR_DISCORD_ID', defaultEnabled: true, desc: 'تسجيل قبول وتعيين إداريين جدد' }, // Channel: #audit-logs-channel [Text]
    { key: 'staffRequests', category: 'admin', name: 'لوق الإجازات والاستقالات (Staff Requests Log)', defaultChannel: 'YOUR_DISCORD_ID', defaultEnabled: true, desc: 'تسجيل طلبات وقبول ورفض إجازات واستقالات الإدارة' }, // Channel: #audit-logs-channel [Text]
    { key: 'points', category: 'admin', name: 'لوق إدارة النقاط (Points Log)', defaultChannel: 'YOUR_DISCORD_ID', defaultEnabled: true, desc: 'تسجيل إضافة وخصم وتعديل نقاط الإداريين' }, // Channel: #audit-logs-channel [Text]
    { key: 'notes', category: 'admin', name: 'لوق الملاحظات الإدارية (Notes Log)', defaultChannel: 'YOUR_DISCORD_ID', defaultEnabled: true, desc: 'تسجيل إضافة وعرض الملاحظات على ملفات الأعضاء' }, // Channel: #audit-logs-channel [Text]
    { key: 'clear', category: 'admin', name: 'لوق مسح الرسائل (Clear Chat Log)', defaultChannel: 'YOUR_DISCORD_ID', defaultEnabled: true, desc: 'تسجيل عمليات تنظيف ومسح الرسائل بالأمر' }, // Channel: #logs-channel [Text]
    { key: 'whitelist', category: 'admin', name: 'لوق الوايت ليست (Whitelist Log)', defaultChannel: 'YOUR_DISCORD_ID', defaultEnabled: true, desc: 'تسجيل تغييرات رتب وصلاحيات الوايت ليست' }, // Channel: #logs-channel [Text]

    // Security & Anti-Abuse Logs
    { key: 'security', category: 'security', name: 'لوق الأمان والعمليات المشبوهة (Security Logs)', defaultChannel: 'YOUR_DISCORD_ID', defaultEnabled: true, desc: 'تسجيل الرصد الأمني والحماية التلقائية' }, // Channel: #audit-logs-channel [Text]
    { key: 'suspiciousEntry', category: 'security', name: 'لوق الحسابات المشبوهة (Suspicious Entry)', defaultChannel: 'YOUR_DISCORD_ID', defaultEnabled: true, desc: 'تسجيل دخول الحسابات الجديدة والمشكوك فيها' }, // Channel: #logs-channel [Text]
    { key: 'antiSpam', category: 'security', name: 'لوق مكافحة السبام (Anti-Spam Log)', defaultChannel: 'YOUR_DISCORD_ID', defaultEnabled: true, desc: 'تسجيل رصد وكتم مكرري الرسائل التلقائي' }, // Channel: #logs-channel [Text]
    { key: 'antiLink', category: 'security', name: 'لوق حظر الروابط (Anti-Link Log)', defaultChannel: 'YOUR_DISCORD_ID', defaultEnabled: true, desc: 'تسجيل محاولات نشر الروابط والإعلانات المحظورة' }, // Channel: #logs-channel [Text]
    { key: 'timeouts', category: 'security', name: 'لوق العزل والتايم آوت (Timeouts Log)', defaultChannel: 'YOUR_DISCORD_ID', defaultEnabled: true, desc: 'تسجيل الميوت والتايم آوت التلقائي واليدوي' }, // Channel: #logs-channel [Text]

    // Server & Members Events Logs
    { key: 'messageEvents', category: 'events', name: 'لوق تعديل وحذف الرسائل (Message Events)', defaultChannel: 'YOUR_DISCORD_ID', defaultEnabled: true, desc: 'تسجيل نصوص الرسائل المحذوفة والمعدلة' }, // Channel: #logs-channel [Text]
    { key: 'nicknameEvents', category: 'events', name: 'لوق تغيير الأسماء (Nickname Events)', defaultChannel: 'YOUR_DISCORD_ID', defaultEnabled: true, desc: 'تسجيل تغيير أسماء وألقاب الأعضاء بالسيرفر' }, // Channel: #logs-channel [Text]
    { key: 'voiceEvents', category: 'events', name: 'لوق الرومات الصوتية (Voice Join/Leave)', defaultChannel: 'YOUR_DISCORD_ID', defaultEnabled: true, desc: 'تسجيل دخول وخروج وتنقل الأعضاء في الرومات الصوتية' }, // Channel: #logs-channel [Text]
    { key: 'channelEvents', category: 'events', name: 'لوق تعديل القنوات (Channel Movements)', defaultChannel: 'YOUR_DISCORD_ID', defaultEnabled: true, desc: 'تسجيل إنشاء وحذف وتعديل أسماء وأذونات القنوات' }, // Channel: #logs-channel [Text]
    { key: 'auditWeekly', category: 'events', name: 'لوق التدقيق الأسبوعي (Weekly Audit Log)', defaultChannel: 'YOUR_DISCORD_ID', defaultEnabled: true, desc: 'تسجيل تقارير ونتائج التدقيق والاعتماد الأسبوعي' }, // Channel: #audit-logs-channel [Text]
    { key: 'errors', category: 'events', name: 'لوق أخطاء البوت (Bot Errors Log)', defaultChannel: 'YOUR_DISCORD_ID', defaultEnabled: true, desc: 'تسجيل الأخطاء البرمجية والاستثناءات تلقائياً' } // Channel: #logs-channel [Text]
];

function getEffectiveLogs() {
    const override = loadOverrideFile('logs.json', {});
    const channelsCfg = loadReadOnlyConfig('channels.config.js');
    const ch = channelsCfg.CHANNELS || {};
    const logCh = channelsCfg.LOG_CHANNELS || {};
    const adminLog = channelsCfg.ADMIN_LOGS || {};

    const effectiveLogs = DEFAULT_LOG_ENTRIES.map(item => {
        const itemOverride = override[item.key] || {};
        let configChannel = item.defaultChannel;

        if (item.key === 'ban') configChannel = adminLog.BAN || ch.BAN_LOG_CHANNEL || configChannel;
        else if (item.key === 'unban') configChannel = adminLog.UNBAN || configChannel;
        else if (item.key === 'warn') configChannel = adminLog.WARN || logCh.WARNINGS || ch.WARNINGS_LOG_CHANNEL || configChannel;
        else if (item.key === 'unwarn') configChannel = adminLog.UNWARN || configChannel;
        else if (item.key === 'blacklist') configChannel = adminLog.BLACKLIST || configChannel;
        else if (item.key === 'unblacklist') configChannel = adminLog.UNBLACKLIST || configChannel;
        else if (item.key === 'manageAdmin') configChannel = ch.MANAGE_ADMIN_LOG || configChannel;
        else if (item.key === 'hire') configChannel = ch.HIRE_LOG || configChannel;
        else if (item.key === 'staffRequests') configChannel = ch.STAFF_REQUESTS_LOG || ch.VACATION_REQUESTS_CHANNEL || configChannel;
        else if (item.key === 'points') configChannel = ch.POINTS_LOG_CHANNEL || configChannel;
        else if (item.key === 'notes') configChannel = ch.NOTES_LOG || configChannel;
        else if (item.key === 'clear') configChannel = ch.CLEAR_LOG || configChannel;
        else if (item.key === 'security') configChannel = logCh.SECURITY_LOGS || configChannel;
        else if (item.key === 'suspiciousEntry') configChannel = logCh.SUSPICIOUS_ENTRY || configChannel;
        else if (item.key === 'antiSpam') configChannel = ch.ANTI_SPAM_LOG_CHANNEL || configChannel;
        else if (item.key === 'antiLink') configChannel = ch.ANTI_LINK_LOG_CHANNEL || configChannel;
        else if (item.key === 'timeouts') configChannel = logCh.TIMEOUTS || ch.MUTE_LOG_CHANNEL || configChannel;
        else if (item.key === 'messageEvents') configChannel = logCh.MESSAGE || configChannel;
        else if (item.key === 'nicknameEvents') configChannel = logCh.NICKNAME || configChannel;
        else if (item.key === 'voiceEvents') configChannel = logCh.VOICE_JOIN || configChannel;
        else if (item.key === 'channelEvents') configChannel = logCh.CHANNELS || ch.CHANNEL_MOVEMENT_LOG || configChannel;
        else if (item.key === 'auditWeekly') configChannel = ch.WEEKLY_AUDIT_LOG || configChannel;
        else if (item.key === 'errors') configChannel = logCh.ERRORS || ch.ERROR_LOG_CHANNEL_ID || configChannel;

        return {
            key: item.key,
            category: item.category,
            name: item.name,
            desc: item.desc,
            enabled: itemOverride.enabled !== undefined ? itemOverride.enabled : item.defaultEnabled,
            channelId: itemOverride.channelId !== undefined ? itemOverride.channelId : configChannel
        };
    });

    return effectiveLogs;
}

function saveLogsOverride(logsArray, actor = 'Admin') {
    if (!Array.isArray(logsArray)) throw new Error('logsArray must be an array');
    const overrideObj = {};
    logsArray.forEach(l => {
        if (l.key) {
            overrideObj[l.key] = {
                enabled: Boolean(l.enabled),
                channelId: String(l.channelId || '')
            };
        }
    });
    saveOverrideFile('logs.json', overrideObj);
    writeAuditLog('SAVE_LOGS', 'Log Channels Matrix', 'LOGS_CONFIG', { count: logsArray.length }, actor);
    return getEffectiveLogs();
}

function resetLogsOverride(actor = 'Admin') {
    removeOverrideFile('logs.json');
    writeAuditLog('RESET_LOGS', 'Log Channels Matrix', 'ALL', {}, actor);
    return getEffectiveLogs();
}

function resetAllOverrides(actor = 'Admin') {
    const files = ['ranks.json', 'permissions.json', 'tickets.json', 'systems.json', 'protection.json', 'voice.json', 'welcome.json', 'rules.json', 'logs.json'];
    files.forEach(f => removeOverrideFile(f));
    writeAuditLog('RESET_ALL', 'System', 'ALL_OVERRIDES', {}, actor);
    return { success: true, message: 'All dashboard overrides have been reset to read-only defaults.' };
}

module.exports = {
    loadReadOnlyConfig,
    loadOverrideFile,
    saveOverrideFile,
    removeOverrideFile,
    writeAuditLog,
    getAuditLogs,

    getEffectiveRanks,
    saveRanksOverride,
    resetRanksOverride,

    getEffectivePermissions,
    savePermissionsOverride,
    resetPermissionsOverride,

    getEffectiveTickets,
    saveTicketsOverride,
    resetTicketsOverride,

    getEffectiveSystems,
    toggleSystemOverride,
    resetSystemsOverride,

    getEffectiveProtection,
    saveProtectionOverride,

    getEffectiveVoice,
    saveVoiceOverride,

    getEffectiveWelcome,
    saveWelcomeOverride,

    getEffectiveRules,
    saveRulesOverride,

    getEffectiveLogs,
    saveLogsOverride,
    resetLogsOverride,

    resetAllOverrides
};
