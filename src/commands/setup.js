const {
    SlashCommandBuilder,
    EmbedBuilder,
    ActionRowBuilder,
    ButtonBuilder,
    ButtonStyle,
    ChannelSelectMenuBuilder,
    RoleSelectMenuBuilder,
    ModalBuilder,
    TextInputBuilder,
    TextInputStyle,
    ChannelType,
    PermissionFlagsBits,
    MessageFlags
} = require('discord.js');
const fs = require('fs');
const path = require('path');

const channelsConfigPath = path.join(__dirname, '..', 'config', 'channels.config.js');
const staffConfigPath = path.join(__dirname, '..', 'config', 'staffManagement.config.js');
const activationConfigPath = path.join(__dirname, '..', 'config', 'activation.config.js');
const manageAdminConfigPath = path.join(__dirname, '..', 'config', 'manageAdminConfig.js');
const voiceConfigPath = path.join(__dirname, '..', 'config', 'voice.config.js');
const auditConfigPath = path.join(__dirname, '..', 'config', 'audit.config.js');
const announcementsConfigPath = path.join(__dirname, '..', 'config', 'announcements.config.js');
const protectionConfigPath = path.join(__dirname, '..', 'config', 'protection.config.js');
const welcomeConfigPath = path.join(__dirname, '..', 'config', 'welcome.config.js');
const ticketsConfigPath = path.join(__dirname, '..', 'config', 'tickets.config.js');
const banConfigPath = path.join(__dirname, '..', 'config', 'ban.config.js');

function getChannelsConfig() {
    delete require.cache[require.resolve(channelsConfigPath)];
    return require(channelsConfigPath);
}

function getStaffConfig() {
    delete require.cache[require.resolve(staffConfigPath)];
    return require(staffConfigPath);
}

function getActivationConfig() {
    delete require.cache[require.resolve(activationConfigPath)];
    return require(activationConfigPath);
}

function getManageAdminConfig() {
    delete require.cache[require.resolve(manageAdminConfigPath)];
    return require(manageAdminConfigPath);
}

function getVoiceConfig() {
    delete require.cache[require.resolve(voiceConfigPath)];
    return require(voiceConfigPath);
}

function getAuditConfig() {
    delete require.cache[require.resolve(auditConfigPath)];
    return require(auditConfigPath);
}

function getAnnouncementsConfig() {
    delete require.cache[require.resolve(announcementsConfigPath)];
    return require(announcementsConfigPath);
}

function getProtectionConfig() {
    delete require.cache[require.resolve(protectionConfigPath)];
    return require(protectionConfigPath);
}

function getWelcomeConfig() {
    delete require.cache[require.resolve(welcomeConfigPath)];
    return require(welcomeConfigPath);
}

function getTicketsConfig() {
    delete require.cache[require.resolve(ticketsConfigPath)];
    return require(ticketsConfigPath);
}

function getBanConfig() {
    delete require.cache[require.resolve(banConfigPath)];
    return require(banConfigPath);
}

function formatChannelTag(guild, channelId) {
    if (!channelId) return '`❌ غير محدد`';
    const ch = guild.channels.cache.get(channelId);
    return ch ? `<#${channelId}>` : `#غير موجود (${channelId})`;
}

function formatRoleTag(guild, roleId) {
    if (!roleId) return '`❌ غير محدد`';
    const role = guild.roles.cache.get(roleId);
    return role ? `<@&${roleId}>` : `@غير موجود (${roleId})`;
}

function formatStatusBadge(enabled) {
    return enabled ? '`🟢 مفعل`' : '`🔴 معطل`';
}

// Helper: updates a string/array/number/boolean property in a JS config file safely
function updateConfigFile(filePath, updateFn) {
    try {
        let content = fs.readFileSync(filePath, 'utf8');
        content = updateFn(content);
        fs.writeFileSync(filePath, content, 'utf8');
        return true;
    } catch (err) {
        console.error(`Failed to update config file ${filePath}:`, err);
        return false;
    }
}

// Builds the main overview embed
function buildMainEmbed(guild) {
    const chConfig = getChannelsConfig();
    const stConfig = getStaffConfig();
    const actConfig = getActivationConfig();
    const maConfig = getManageAdminConfig();
    const vcConfig = getVoiceConfig();
    const auConfig = getAuditConfig();
    const anConfig = getAnnouncementsConfig();
    const prConfig = getProtectionConfig();
    const weConfig = getWelcomeConfig();
    const tkConfig = getTicketsConfig();
    const bnConfig = getBanConfig();

    const adminDashCh = chConfig.CHANNELS?.ADMIN_DASHBOARD_CHANNEL;
    const ticketsCh = chConfig.CHANNELS?.TICKETS_PANEL || chConfig.CHANNELS?.TICKET_PANEL;
    const suggestCh = chConfig.CHANNELS?.SUGGESTIONS_CHANNEL;
    const staffAppCh = stConfig.STAFF_APPLICATION?.APPLICATIONS_CHANNEL_ID;
    const hrCh = chConfig.CHANNELS?.VACATION_REQUESTS_CHANNEL;
    const actQueueCh = actConfig.ACTIVATION_SYSTEM?.QUEUE_PANEL_CHANNEL_ID;
    const staffDashCh = chConfig.CHANNELS?.STAFF_DASHBOARD_CHANNEL;
    const serverOpenCh = anConfig.ANNOUNCEMENTS?.DEFAULT_CHANNEL_ID || chConfig.CHANNELS?.SERVER_OPEN_CHANNEL;

    const auditApprCh = chConfig.CHANNELS?.WEEKLY_AUDIT_APPROVAL_CHANNEL;
    const auditLogCh = chConfig.CHANNELS?.WEEKLY_AUDIT_LOG;
    const maLogCh = chConfig.CHANNELS?.MANAGE_ADMIN_LOG || chConfig.CHANNELS?.STAFF_REQUESTS_LOG;
    const pointsLogCh = chConfig.CHANNELS?.POINTS_LOG_CHANNEL;
    const hireLogCh = chConfig.CHANNELS?.HIRE_LOG || chConfig.LOG_CHANNELS?.STAFF;
    const warnLogCh = chConfig.CHANNELS?.WARNINGS_LOG_CHANNEL || chConfig.LOG_CHANNELS?.WARNINGS || chConfig.ADMIN_LOGS?.WARN;
    const supportAlertsCh = vcConfig.VOICE_QUEUE?.SUPPORT_ALERTS_CHANNEL_ID || vcConfig.VOICE_QUEUE?.WAITING_ALERT?.ALERT_CHANNEL_ID;

    const actWaitVoiceCh = actConfig.ACTIVATION_SYSTEM?.ACTIVATION_WAITING_VC_ID;
    const actRooms = actConfig.ACTIVATION_SYSTEM?.ACTIVATION_ROOMS || [];
    const supportWaitVoiceCh = vcConfig.VOICE_QUEUE?.WAITING_VC_ID;
    const supportRooms = vcConfig.VOICE_QUEUE?.SUPPORT_ROOMS || vcConfig.SUPPORT_VOICE_CHANNELS || [];
    const interviewWaitVoiceCh = stConfig.STAFF_APPLICATION?.INTERVIEW_WAITING_VC_ID;

    // Roles
    const highMgmtRoles = maConfig.WHITELIST?.ROLE_IDS || [];
    const exemptRoles = auConfig.WEEKLY_AUDIT?.EXEMPT_ROLES || [];
    const auditApprovers = auConfig.WEEKLY_AUDIT?.DASHBOARD_APPROVAL_ROLE_ID || [];
    const leaveRole = auConfig.WEEKLY_AUDIT?.LEAVE_ROLE_ID;

    const citizenRole = actConfig.QUIZ_SYSTEM?.PASS_ROLE_ID;
    const actAdminRoles = actConfig.ACTIVATION_SYSTEM?.ACTIVATION_ADMIN_ROLES || [];
    const supportRoles = vcConfig.VOICE_QUEUE?.SUPPORT_ADMIN_ROLES || [];
    const callupRole = vcConfig.CALLUP_SYSTEM?.CALLUP_ROLE_ID;

    const ticketSupportRole = tkConfig.TICKETS?.SUPPORT_ROLE_ID;
    const ticketHighStaffRole = tkConfig.TICKETS?.HIGH_STAFF_ROLE_ID;
    const interviewWaitingRole = stConfig.STAFF_APPLICATION?.INTERVIEW_WAITING_ROLE;
    const trialStaffRole = stConfig.STAFF_APPLICATION?.TRIAL_STAFF_ROLE;

    const muteRole = prConfig.PROTECTION?.MUTE_ROLE_ID;
    const permBanRole = bnConfig.BAN_SYSTEM?.PERMANENT_BAN_ROLE_ID || bnConfig.BAN_SYSTEM?.BAN_ROLE_ID;
    const tempBanRole = bnConfig.BAN_SYSTEM?.TEMP_BAN_ROLE_ID;
    const autoWelcomeRole = weConfig.AUTO_ROLE_ID;

    // System Statuses
    const isActivationOn = actConfig.ACTIVATION_SYSTEM?.ENABLED ?? false;
    const isReactivationOn = actConfig.REACTIVATION_SYSTEM?.ENABLED ?? false;
    const isVoiceQueueOn = vcConfig.VOICE_QUEUE?.ENABLED ?? false;
    const isVoicePresenceOn = vcConfig.PRESENCE_SYSTEM?.ENABLED ?? false;
    const isCallupOn = vcConfig.CALLUP_SYSTEM?.ENABLED ?? false;
    const isAntiNukeOn = prConfig.ANTI_NUKE?.ENABLED ?? false;
    const isSnapshotOn = prConfig.PROTECTION_SYSTEM?.ENABLED ?? false;
    const isAutoMuteOn = prConfig.PROTECTION?.ENABLED ?? false;
    const isWelcomeOn = weConfig.ENABLED ?? false;
    const isLeaveOn = weConfig.ENABLED_LEAVE ?? false;
    const isAuditOn = auConfig.WEEKLY_AUDIT?.ENABLED ?? false;
    const isStaffAppOn = stConfig.STAFF_APPLICATION?.ENABLED ?? false;

    const embed = new EmbedBuilder()
        .setAuthor({
            name: `${guild.name} • لوحة الإعداد والتحكم الشاملة`,
            iconURL: guild.iconURL({ dynamic: true }) || undefined
        })
        .setTitle('🛠️ لوحة إعداد وربط قنوات ورتب وتشغيل أنظمة البوت المتكاملة')
        .setColor('#5C623C')
        .setDescription(
            'جميع الإعدادات والرتب والأنظمة مرتبطة تلقائياً بملفات الكونفينق (Two-Way Sync): أي تعديل بالكود ينعكس هنا، وأي تعديل باللوحة يُحفظ فوراً.\n\n' +
            '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━'
        )
        .addFields(
            {
                name: '🎛️ حالة أنظمة السيرفر (تشغيل / إيقاف فوري)',
                value:
                    `> 🎓 **نظام التفعيل الصوتي:** ${formatStatusBadge(isActivationOn)} | 🔄 **إعادة التفعيل:** ${formatStatusBadge(isReactivationOn)}\n` +
                    `> 🎙️ **طابور الدعم الصوتي:** ${formatStatusBadge(isVoiceQueueOn)} | 🔊 **نقاط التواجد:** ${formatStatusBadge(isVoicePresenceOn)}\n` +
                    `> 🛡️ **حماية Anti-Nuke:** ${formatStatusBadge(isAntiNukeOn)} | 📸 **الـ Snapshot:** ${formatStatusBadge(isSnapshotOn)}\n` +
                    `> 🔇 **الميوت والسبام:** ${formatStatusBadge(isAutoMuteOn)} | 🔔 **الاستدعاء:** ${formatStatusBadge(isCallupOn)}\n` +
                    `> 📊 **التدقيق الأسبوعي:** ${formatStatusBadge(isAuditOn)} | 📝 **تقديم الإدارة:** ${formatStatusBadge(isStaffAppOn)}\n` +
                    `> 💬 **نظام الترحيب:** ${formatStatusBadge(isWelcomeOn)} | 🚪 **لوق المغادرة:** ${formatStatusBadge(isLeaveOn)}`,
                inline: false
            },
            {
                name: '👑 الرتب الإدارية والتدقيق والاعتماد',
                value:
                    `> ⚡ **الإدارة العليا:** ${highMgmtRoles.length ? highMgmtRoles.map(id => formatRoleTag(guild, id)).join(', ') : '`❌ غير محدد`'}\n` +
                    `> 🛡️ **معفى من التدقيق:** ${exemptRoles.length ? exemptRoles.map(id => formatRoleTag(guild, id)).join(', ') : '`❌ غير محدد`'}\n` +
                    `> 📑 **معتمدو التدقيق:** ${auditApprovers.length ? auditApprovers.map(id => formatRoleTag(guild, id)).join(', ') : '`❌ غير محدد`'}\n` +
                    `> 🌴 **رتبة الإجازة:** ${formatRoleTag(guild, leaveRole)}`,
                inline: false
            },
            {
                name: '🎙️ رتب التفعيل والصوتيات والتذاكر',
                value:
                    `> 🎓 **رتبة المواطن:** ${formatRoleTag(guild, citizenRole)} | 👮 **مسؤولو التفعيل:** ${actAdminRoles.length ? actAdminRoles.map(id => formatRoleTag(guild, id)).join(', ') : '`❌ غير محدد`'}\n` +
                    `> 🎧 **مسؤولو الدعم:** ${supportRoles.length ? supportRoles.map(id => formatRoleTag(guild, id)).join(', ') : '`❌ غير محدد`'} | 🔔 **رتبة الاستدعاء:** ${formatRoleTag(guild, callupRole)}\n` +
                    `> 🎫 **دعم التذاكر:** ${formatRoleTag(guild, ticketSupportRole)} | 👔 **إدارة التذاكر العليا:** ${formatRoleTag(guild, ticketHighStaffRole)}`,
                inline: false
            },
            {
                name: '🔰 رتب التوظيف والعقوبات والترحيب',
                value:
                    `> 📝 **انتظار مقابلة الإدارة:** ${formatRoleTag(guild, interviewWaitingRole)} | 🔰 **إداري تحت التجربة:** ${formatRoleTag(guild, trialStaffRole)}\n` +
                    `> 🔇 **رتبة الميوت:** ${formatRoleTag(guild, muteRole)} | 👋 **رتبة الترحيب التلقائية:** ${formatRoleTag(guild, autoWelcomeRole)}\n` +
                    `> 🚫 **رتبة الباند الدائم:** ${formatRoleTag(guild, permBanRole)} | 🟠 **رتبة الباند المؤقت:** ${formatRoleTag(guild, tempBanRole)}`,
                inline: false
            },
            {
                name: '📋 رومات اللوحات التفاعلية',
                value:
                    `> 🔨 **لوحة الإجراءات:** ${formatChannelTag(guild, adminDashCh)} | 🎫 **لوحة التذاكر:** ${formatChannelTag(guild, ticketsCh)}\n` +
                    `> 💡 **لوحة الاقتراحات:** ${formatChannelTag(guild, suggestCh)} | 📝 **لوحة تقديم الإدارة:** ${formatChannelTag(guild, staffAppCh)}\n` +
                    `> 💼 **لوحة HR:** ${formatChannelTag(guild, hrCh)} | 🎙️ **لوحة التفعيل:** ${formatChannelTag(guild, actQueueCh)}`,
                inline: false
            }
        )
        .setFooter({ text: 'اختر قسماً من الأزرار بالأسفل لتعديل أي رتبة، قناة، نظام، أو نشر اللوحات' })
        .setTimestamp();

    return embed;
}

// Builds the main navigation buttons
function buildMainButtons() {
    const row1 = new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId('setup_nav_panels1').setLabel('اللوحات (1)').setEmoji('📋').setStyle(ButtonStyle.Secondary),
        new ButtonBuilder().setCustomId('setup_nav_panels2').setLabel('اللوحات (2)').setEmoji('📋').setStyle(ButtonStyle.Secondary),
        new ButtonBuilder().setCustomId('setup_nav_logs').setLabel('السجلات (1)').setEmoji('📑').setStyle(ButtonStyle.Secondary),
        new ButtonBuilder().setCustomId('setup_nav_logs2').setLabel('السجلات (2)').setEmoji('📥').setStyle(ButtonStyle.Secondary),
        new ButtonBuilder().setCustomId('setup_nav_voice').setLabel('الرومات الصوتية').setEmoji('🔊').setStyle(ButtonStyle.Secondary)
    );

    const row2 = new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId('setup_nav_roles1').setLabel('الرتب (1): الإدارة').setEmoji('👑').setStyle(ButtonStyle.Secondary),
        new ButtonBuilder().setCustomId('setup_nav_roles2').setLabel('الرتب (2): التفعيل والدعم').setEmoji('🎙️').setStyle(ButtonStyle.Secondary),
        new ButtonBuilder().setCustomId('setup_nav_roles3').setLabel('الرتب (3): التذاكر والتوظيف').setEmoji('🎫').setStyle(ButtonStyle.Secondary),
        new ButtonBuilder().setCustomId('setup_nav_roles4').setLabel('الرتب (4): العقوبات والترحيب').setEmoji('🛡️').setStyle(ButtonStyle.Secondary),
        new ButtonBuilder().setCustomId('setup_nav_systems1').setLabel('الأنظمة (1)').setEmoji('🎛️').setStyle(ButtonStyle.Primary)
    );

    const row3 = new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId('setup_nav_systems2').setLabel('الأنظمة (2)').setEmoji('⚙️').setStyle(ButtonStyle.Primary),
        new ButtonBuilder().setCustomId('setup_deploy_all').setLabel('إرسال وتحديث كافة اللوحات').setEmoji('🚀').setStyle(ButtonStyle.Success),
        new ButtonBuilder().setCustomId('setup_refresh').setLabel('تحديث العرض').setEmoji('🔄').setStyle(ButtonStyle.Secondary)
    );

    return [row1, row2, row3];
}

// 1. Panels Part 1 View
function buildPanels1View(guild) {
    const chConfig = getChannelsConfig();
    const currAdminDash = chConfig.CHANNELS?.ADMIN_DASHBOARD_CHANNEL;
    const currTickets = chConfig.CHANNELS?.TICKETS_PANEL || chConfig.CHANNELS?.TICKET_PANEL;
    const currSuggest = chConfig.CHANNELS?.SUGGESTIONS_CHANNEL;

    const embed = new EmbedBuilder()
        .setTitle('📋 إعدادات اللوحات التفاعلية (الجزء 1)')
        .setColor('#5C623C')
        .setDescription(
            'اختر الروم المناسب لكل لوحة من القوائم المنسدلة أدناه بالترتيب:\n\n' +
            `**1️⃣ القائمة الأولى:** 🔨 **لوحة الإجراءات الإدارية والعقوبات**\n` +
            `> الروم الحالي: ${formatChannelTag(guild, currAdminDash)}\n\n` +
            `**2️⃣ القائمة الثانية:** 🎫 **لوحة فتح التذاكر (Tickets Panel)**\n` +
            `> الروم الحالي: ${formatChannelTag(guild, currTickets)}\n\n` +
            `**3️⃣ القائمة الثالثة:** 💡 **لوحة صندوق الاقتراحات (Suggestions)**\n` +
            `> الروم الحالي: ${formatChannelTag(guild, currSuggest)}\n` +
            '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━'
        )
        .setFooter({ text: 'التغييرات تُحفظ وتُحدّث بالكونفينق تلقائياً فور الاختيار' });

    const adminDashMenu = new ChannelSelectMenuBuilder().setCustomId('setup_set_admin_dash').setPlaceholder('1️⃣ 🔨 اختر روم لوحة الإجراءات الإدارية').setChannelTypes(ChannelType.GuildText);
    if (currAdminDash && guild.channels.cache.has(currAdminDash)) adminDashMenu.setDefaultChannels([currAdminDash]);

    const ticketsMenu = new ChannelSelectMenuBuilder().setCustomId('setup_set_tickets_panel').setPlaceholder('2️⃣ 🎫 اختر روم لوحة التذاكر').setChannelTypes(ChannelType.GuildText);
    if (currTickets && guild.channels.cache.has(currTickets)) ticketsMenu.setDefaultChannels([currTickets]);

    const suggestMenu = new ChannelSelectMenuBuilder().setCustomId('setup_set_suggestions').setPlaceholder('3️⃣ 💡 اختر روم لوحة الاقتراحات').setChannelTypes(ChannelType.GuildText);
    if (currSuggest && guild.channels.cache.has(currSuggest)) suggestMenu.setDefaultChannels([currSuggest]);

    const rowAdmin = new ActionRowBuilder().addComponents(adminDashMenu);
    const rowTickets = new ActionRowBuilder().addComponents(ticketsMenu);
    const rowSuggest = new ActionRowBuilder().addComponents(suggestMenu);
    const rowNav = new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId('setup_nav_main').setLabel('العودة للرئيسية').setEmoji('🔙').setStyle(ButtonStyle.Secondary),
        new ButtonBuilder().setCustomId('setup_nav_panels2').setLabel('التالي: اللوحات (2)').setEmoji('➡️').setStyle(ButtonStyle.Primary)
    );

    return { embeds: [embed], components: [rowAdmin, rowTickets, rowSuggest, rowNav] };
}

// 2. Panels Part 2 View
function buildPanels2View(guild) {
    const chConfig = getChannelsConfig();
    const stConfig = getStaffConfig();
    const actConfig = getActivationConfig();

    const currStaffApp = stConfig.STAFF_APPLICATION?.APPLICATIONS_CHANNEL_ID;
    const currHr = chConfig.CHANNELS?.VACATION_REQUESTS_CHANNEL;
    const currAct = actConfig.ACTIVATION_SYSTEM?.QUEUE_PANEL_CHANNEL_ID;
    const currStaffDash = chConfig.CHANNELS?.STAFF_DASHBOARD_CHANNEL;

    const embed = new EmbedBuilder()
        .setTitle('📋 إعدادات اللوحات التفاعلية (الجزء 2)')
        .setColor('#5C623C')
        .setDescription(
            'اختر الروم المناسب لكل لوحة من القوائم المنسدلة أدناه بالترتيب:\n\n' +
            `**1️⃣ القائمة الأولى:** 📝 **لوحة تقديم الإدارة (Staff Application)**\n` +
            `> الروم الحالي: ${formatChannelTag(guild, currStaffApp)}\n\n` +
            `**2️⃣ القائمة الثانية:** 💼 **لوحة الموارد البشرية HR (إجازات واستقالات)**\n` +
            `> الروم الحالي: ${formatChannelTag(guild, currHr)}\n\n` +
            `**3️⃣ القائمة الثالثة:** 🎙️ **لوحة تفعيل الأعضاء المباشرة (Activation Panel)**\n` +
            `> الروم الحالي: ${formatChannelTag(guild, currAct)}\n\n` +
            `**4️⃣ القائمة الرابعة:** ⚙️ **لوحة خواص البوت الإدارية (Staff Dashboard)**\n` +
            `> الروم الحالي: ${formatChannelTag(guild, currStaffDash)}\n` +
            '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━'
        )
        .setFooter({ text: 'التغييرات تُحفظ وتُحدّث بالكونفينق تلقائياً فور الاختيار' });

    const staffAppMenu = new ChannelSelectMenuBuilder().setCustomId('setup_set_staff_app').setPlaceholder('1️⃣ 📝 اختر روم لوحة تقديم الإدارة').setChannelTypes(ChannelType.GuildText);
    if (currStaffApp && guild.channels.cache.has(currStaffApp)) staffAppMenu.setDefaultChannels([currStaffApp]);

    const hrMenu = new ChannelSelectMenuBuilder().setCustomId('setup_set_hr_panel').setPlaceholder('2️⃣ 💼 اختر روم لوحة الموارد البشرية HR').setChannelTypes(ChannelType.GuildText);
    if (currHr && guild.channels.cache.has(currHr)) hrMenu.setDefaultChannels([currHr]);

    const actMenu = new ChannelSelectMenuBuilder().setCustomId('setup_set_act_panel').setPlaceholder('3️⃣ 🎙️ اختر روم لوحة التفعيل المباشرة').setChannelTypes(ChannelType.GuildText);
    if (currAct && guild.channels.cache.has(currAct)) actMenu.setDefaultChannels([currAct]);

    const staffDashMenu = new ChannelSelectMenuBuilder().setCustomId('setup_set_staff_dash').setPlaceholder('4️⃣ ⚙️ اختر روم لوحة خواص البوت الإدارية').setChannelTypes(ChannelType.GuildText);
    if (currStaffDash && guild.channels.cache.has(currStaffDash)) staffDashMenu.setDefaultChannels([currStaffDash]);

    const rowStaffApp = new ActionRowBuilder().addComponents(staffAppMenu);
    const rowHr = new ActionRowBuilder().addComponents(hrMenu);
    const rowAct = new ActionRowBuilder().addComponents(actMenu);
    const rowStaffDash = new ActionRowBuilder().addComponents(staffDashMenu);
    const rowNav = new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId('setup_nav_panels1').setLabel('السابق: اللوحات (1)').setEmoji('⬅️').setStyle(ButtonStyle.Secondary),
        new ButtonBuilder().setCustomId('setup_nav_main').setLabel('العودة للرئيسية').setEmoji('🔙').setStyle(ButtonStyle.Secondary)
    );

    return { embeds: [embed], components: [rowStaffApp, rowHr, rowAct, rowStaffDash, rowNav] };
}

// 3. Logs Part 1 View
function buildLogsView(guild) {
    const chConfig = getChannelsConfig();
    const currAuditAppr = chConfig.CHANNELS?.WEEKLY_AUDIT_APPROVAL_CHANNEL;
    const currAuditLog = chConfig.CHANNELS?.WEEKLY_AUDIT_LOG;
    const currMaLog = chConfig.CHANNELS?.MANAGE_ADMIN_LOG || chConfig.CHANNELS?.STAFF_REQUESTS_LOG;
    const currPointsLog = chConfig.CHANNELS?.POINTS_LOG_CHANNEL;

    const embed = new EmbedBuilder()
        .setTitle('📑 إعدادات قنوات السجلات والتدقيق (الجزء 1)')
        .setColor('#5C623C')
        .setDescription(
            'اختر الروم المناسب لكل لوق من القوائم المنسدلة أدناه بالترتيب:\n\n' +
            `**1️⃣ القائمة الأولى:** 📑 **روم اعتماد التدقيق الإداري (Audit Approval)**\n` +
            `> الروم الحالي: ${formatChannelTag(guild, currAuditAppr)}\n\n` +
            `**2️⃣ القائمة الثانية:** 📊 **روم سجل التدقيق المعتمد (Weekly Audit Log)**\n` +
            `> الروم الحالي: ${formatChannelTag(guild, currAuditLog)}\n\n` +
            `**3️⃣ القائمة الثالثة:** 👮 **روم سجل عمليات الإدارة العليا (Manage Admin Log)**\n` +
            `> الروم الحالي: ${formatChannelTag(guild, currMaLog)}\n\n` +
            `**4️⃣ القائمة الرابعة:** 🪙 **روم سجل النقاط الإدارية (Points Log)**\n` +
            `> الروم الحالي: ${formatChannelTag(guild, currPointsLog)}\n` +
            '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━'
        )
        .setFooter({ text: 'التغييرات تُحفظ وتُحدّث بالكونفينق تلقائياً فور الاختيار' });

    const auditApprMenu = new ChannelSelectMenuBuilder().setCustomId('setup_set_audit_approval').setPlaceholder('1️⃣ 📑 اختر روم اعتماد التدقيق').setChannelTypes(ChannelType.GuildText);
    if (currAuditAppr && guild.channels.cache.has(currAuditAppr)) auditApprMenu.setDefaultChannels([currAuditAppr]);

    const auditLogMenu = new ChannelSelectMenuBuilder().setCustomId('setup_set_audit_log').setPlaceholder('2️⃣ 📊 اختر روم سجل التدقيق المعتمد').setChannelTypes(ChannelType.GuildText);
    if (currAuditLog && guild.channels.cache.has(currAuditLog)) auditLogMenu.setDefaultChannels([currAuditLog]);

    const maLogMenu = new ChannelSelectMenuBuilder().setCustomId('setup_set_ma_log').setPlaceholder('3️⃣ 👮 اختر روم سجل Manage Admin').setChannelTypes(ChannelType.GuildText);
    if (currMaLog && guild.channels.cache.has(currMaLog)) maLogMenu.setDefaultChannels([currMaLog]);

    const pointsLogMenu = new ChannelSelectMenuBuilder().setCustomId('setup_set_points_log').setPlaceholder('4️⃣ 🪙 اختر روم سجل النقاط').setChannelTypes(ChannelType.GuildText);
    if (currPointsLog && guild.channels.cache.has(currPointsLog)) pointsLogMenu.setDefaultChannels([currPointsLog]);

    const row1 = new ActionRowBuilder().addComponents(auditApprMenu);
    const row2 = new ActionRowBuilder().addComponents(auditLogMenu);
    const row3 = new ActionRowBuilder().addComponents(maLogMenu);
    const row4 = new ActionRowBuilder().addComponents(pointsLogMenu);
    const rowNav = new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId('setup_nav_main').setLabel('العودة للرئيسية').setEmoji('🔙').setStyle(ButtonStyle.Secondary),
        new ButtonBuilder().setCustomId('setup_nav_logs2').setLabel('التالي: السجلات (2)').setEmoji('➡️').setStyle(ButtonStyle.Primary)
    );

    return { embeds: [embed], components: [row1, row2, row3, row4, rowNav] };
}

// 4. Logs Part 2 View
function buildLogs2View(guild) {
    const chConfig = getChannelsConfig();
    const vcConfig = getVoiceConfig();
    const anConfig = getAnnouncementsConfig();

    const currHire = chConfig.CHANNELS?.HIRE_LOG || chConfig.LOG_CHANNELS?.STAFF;
    const currWarn = chConfig.CHANNELS?.WARNINGS_LOG_CHANNEL || chConfig.LOG_CHANNELS?.WARNINGS || chConfig.ADMIN_LOGS?.WARN;
    const currAlerts = vcConfig.VOICE_QUEUE?.SUPPORT_ALERTS_CHANNEL_ID || vcConfig.VOICE_QUEUE?.WAITING_ALERT?.ALERT_CHANNEL_ID;
    const currOpen = anConfig.ANNOUNCEMENTS?.DEFAULT_CHANNEL_ID || chConfig.CHANNELS?.SERVER_OPEN_CHANNEL;

    const embed = new EmbedBuilder()
        .setTitle('📥 إعدادات قنوات السجلات والتنبيهات (الجزء 2)')
        .setColor('#5C623C')
        .setDescription(
            'اختر الروم المناسب لكل لوق من القوائم المنسدلة أدناه بالترتيب:\n\n' +
            `**1️⃣ القائمة الأولى:** 🚪 **روم لوق دخول وخروج الإدارة (Hire Log)**\n` +
            `> الروم الحالي: ${formatChannelTag(guild, currHire)}\n\n` +
            `**2️⃣ القائمة الثانية:** 🚨 **روم سجل العقوبات والإنذارات (Warnings Log)**\n` +
            `> الروم الحالي: ${formatChannelTag(guild, currWarn)}\n\n` +
            `**3️⃣ القائمة الثالثة:** 📥 **روم تنبيهات الدعم الصوتي (Support Alerts Channel)**\n` +
            `> الروم الحالي: ${formatChannelTag(guild, currAlerts)}\n\n` +
            `**4️⃣ القائمة الرابعة:** 📢 **روم إعلانات فتح السيرفر (Server Open Channel)**\n` +
            `> الروم الحالي: ${formatChannelTag(guild, currOpen)}\n` +
            '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━'
        )
        .setFooter({ text: 'التغييرات تُحفظ وتُحدّث بالكونفينق تلقائياً فور الاختيار' });

    const hireMenu = new ChannelSelectMenuBuilder().setCustomId('setup_set_hire_log').setPlaceholder('1️⃣ 🚪 اختر روم لوق الإدارة').setChannelTypes(ChannelType.GuildText);
    if (currHire && guild.channels.cache.has(currHire)) hireMenu.setDefaultChannels([currHire]);

    const warnMenu = new ChannelSelectMenuBuilder().setCustomId('setup_set_warn_log').setPlaceholder('2️⃣ 🚨 اختر روم سجل العقوبات').setChannelTypes(ChannelType.GuildText);
    if (currWarn && guild.channels.cache.has(currWarn)) warnMenu.setDefaultChannels([currWarn]);

    const alertsMenu = new ChannelSelectMenuBuilder().setCustomId('setup_set_support_alerts').setPlaceholder('3️⃣ 📥 اختر روم تنبيهات الدعم الصوتي').setChannelTypes(ChannelType.GuildText);
    if (currAlerts && guild.channels.cache.has(currAlerts)) alertsMenu.setDefaultChannels([currAlerts]);

    const openMenu = new ChannelSelectMenuBuilder().setCustomId('setup_set_open_channel').setPlaceholder('4️⃣ 📢 اختر روم إعلانات فتح السيرفر').setChannelTypes(ChannelType.GuildText);
    if (currOpen && guild.channels.cache.has(currOpen)) openMenu.setDefaultChannels([currOpen]);

    const row1 = new ActionRowBuilder().addComponents(hireMenu);
    const row2 = new ActionRowBuilder().addComponents(warnMenu);
    const row3 = new ActionRowBuilder().addComponents(alertsMenu);
    const row4 = new ActionRowBuilder().addComponents(openMenu);
    const rowNav = new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId('setup_nav_logs').setLabel('السابق: السجلات (1)').setEmoji('⬅️').setStyle(ButtonStyle.Secondary),
        new ButtonBuilder().setCustomId('setup_nav_main').setLabel('العودة للرئيسية').setEmoji('🔙').setStyle(ButtonStyle.Secondary)
    );

    return { embeds: [embed], components: [row1, row2, row3, row4, rowNav] };
}

// 5. Voice Channels View
function buildVoiceView(guild) {
    const actConfig = getActivationConfig();
    const vcConfig = getVoiceConfig();

    const currActWait = actConfig.ACTIVATION_SYSTEM?.ACTIVATION_WAITING_VC_ID;
    const currActRooms = (actConfig.ACTIVATION_SYSTEM?.ACTIVATION_ROOMS || []).filter(id => guild.channels.cache.has(id));
    const currSupWait = vcConfig.VOICE_QUEUE?.WAITING_VC_ID;
    const currSupport = (vcConfig.VOICE_QUEUE?.SUPPORT_ROOMS || vcConfig.SUPPORT_VOICE_CHANNELS || []).filter(id => guild.channels.cache.has(id));

    const totalVoiceChannels = Math.max(1, guild.channels.cache.filter(c => c.type === ChannelType.GuildVoice).size);
    const maxSelectable = Math.min(25, totalVoiceChannels);

    const embed = new EmbedBuilder()
        .setTitle('🔊 إعدادات القنوات الصوتية وتفعيل التحديد المتعدد')
        .setColor('#5C623C')
        .setDescription(
            'اختر القنوات الصوتية المناسبة من القوائم المنسدلة أدناه بالترتيب:\n\n' +
            `**1️⃣ القائمة الأولى:** ⏳ **روم انتظار التفعيل الصوتي (Activation Waiting VC)**\n` +
            `> الروم الحالي: ${formatChannelTag(guild, currActWait)}\n\n` +
            `**2️⃣ القائمة الثانية:** 🎙️ **غرف التفعيل الصوتي (Activation Rooms - متعدد)**\n` +
            `> الرومات المحددة: ${currActRooms.length ? currActRooms.map(id => `<#${id}>`).join(', ') : '`❌ غير محدد`'}\n\n` +
            `**3️⃣ القائمة الثالثة:** ⏳ **روم انتظار الدعم الصوتي (Support Waiting VC)**\n` +
            `> الروم الحالي: ${formatChannelTag(guild, currSupWait)}\n\n` +
            `**4️⃣ القائمة الرابعة:** 🎧 **غرف الدعم الفني الصوتي (Support Rooms - متعدد)**\n` +
            `> الرومات المحددة: ${currSupport.length ? currSupport.map(id => `<#${id}>`).join(', ') : '`❌ غير محدد`'}\n` +
            '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━'
        )
        .setFooter({ text: 'التغييرات تُحفظ وتُحدّث بالكونفينق تلقائياً فور الاختيار' });

    const actWaitMenu = new ChannelSelectMenuBuilder().setCustomId('setup_set_act_waiting_vc').setPlaceholder('1️⃣ ⏳ اختر روم انتظار التفعيل الصوتي').setChannelTypes(ChannelType.GuildVoice);
    if (currActWait && guild.channels.cache.has(currActWait)) actWaitMenu.setDefaultChannels([currActWait]);

    const actVoiceMenu = new ChannelSelectMenuBuilder()
        .setCustomId('setup_set_act_rooms')
        .setPlaceholder('2️⃣ 🎙️ اختر غرف التفعيل (متعدد حتى 25 روم)')
        .setChannelTypes(ChannelType.GuildVoice)
        .setMinValues(0)
        .setMaxValues(maxSelectable);
    if (currActRooms.length > 0) actVoiceMenu.setDefaultChannels(currActRooms.slice(0, 25));

    const supWaitMenu = new ChannelSelectMenuBuilder().setCustomId('setup_set_sup_waiting_vc').setPlaceholder('3️⃣ ⏳ اختر روم انتظار الدعم الصوتي').setChannelTypes(ChannelType.GuildVoice);
    if (currSupWait && guild.channels.cache.has(currSupWait)) supWaitMenu.setDefaultChannels([currSupWait]);

    const supportVoiceMenu = new ChannelSelectMenuBuilder()
        .setCustomId('setup_set_support_rooms')
        .setPlaceholder('4️⃣ 🎧 اختر غرف الدعم الفني (متعدد حتى 25 روم)')
        .setChannelTypes(ChannelType.GuildVoice)
        .setMinValues(0)
        .setMaxValues(maxSelectable);
    if (currSupport.length > 0) supportVoiceMenu.setDefaultChannels(currSupport.slice(0, 25));

    const row1 = new ActionRowBuilder().addComponents(actWaitMenu);
    const row2 = new ActionRowBuilder().addComponents(actVoiceMenu);
    const row3 = new ActionRowBuilder().addComponents(supWaitMenu);
    const row4 = new ActionRowBuilder().addComponents(supportVoiceMenu);
    const rowNav = new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId('setup_nav_main').setLabel('العودة للرئيسية').setEmoji('🔙').setStyle(ButtonStyle.Secondary)
    );

    return { embeds: [embed], components: [row1, row2, row3, row4, rowNav] };
}

// 6. Roles Part 1 View: High Management & Audit
function buildRoles1View(guild) {
    const auConfig = getAuditConfig();
    const maConfig = getManageAdminConfig();

    const currHighMgmt = (maConfig.WHITELIST?.ROLE_IDS || []).filter(id => guild.roles.cache.has(id));
    const currExempt = (auConfig.WEEKLY_AUDIT?.EXEMPT_ROLES || []).filter(id => guild.roles.cache.has(id));
    const currApprovers = (auConfig.WEEKLY_AUDIT?.DASHBOARD_APPROVAL_ROLE_ID || []).filter(id => guild.roles.cache.has(id));
    const currLeave = auConfig.WEEKLY_AUDIT?.LEAVE_ROLE_ID;

    const totalRoles = Math.max(1, guild.roles.cache.size);
    const maxRolesSelectable = Math.min(25, totalRoles);

    const embed = new EmbedBuilder()
        .setTitle('👑 إعدادات الرتب (1): الإدارة العليا والتدقيق والاعتماد')
        .setColor('#5C623C')
        .setDescription(
            'اختر الرتب الإدارية المناسبة من القوائم المنسدلة أدناه:\n\n' +
            `**1️⃣ القائمة الأولى:** ⚡ **رتب الإدارة العليا المصرح لها بالتحكم (High Management)**\n` +
            `> الرتب المحددة: ${currHighMgmt.length ? currHighMgmt.map(id => `<@&${id}>`).join(', ') : '`❌ غير محدد`'}\n\n` +
            `**2️⃣ القائمة الثانية:** 🛡️ **الرتب المعفاة من التدقيق الأسبوعي (Exempt Roles)**\n` +
            `> الرتب المحددة: ${currExempt.length ? currExempt.map(id => `<@&${id}>`).join(', ') : '`❌ غير محدد`'}\n\n` +
            `**3️⃣ القائمة الثالثة:** 📑 **رتب اعتماد التدقيق والإجازات (Audit Approvers)**\n` +
            `> الرتب المحددة: ${currApprovers.length ? currApprovers.map(id => `<@&${id}>`).join(', ') : '`❌ غير محدد`'}\n\n` +
            `**4️⃣ القائمة الرابعة:** 🌴 **رتبة الإجازة الرسمية (Leave Role)**\n` +
            `> الرتبة المحددة: ${formatRoleTag(guild, currLeave)}\n` +
            '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━'
        )
        .setFooter({ text: 'التغييرات تُحفظ وتُحدّث بالكونفينق تلقائياً فور الاختيار' });

    const highMgmtMenu = new RoleSelectMenuBuilder()
        .setCustomId('setup_set_high_mgmt_roles')
        .setPlaceholder('1️⃣ ⚡ اختر رتب الإدارة العليا (متعدد)')
        .setMinValues(0)
        .setMaxValues(maxRolesSelectable);
    if (currHighMgmt.length > 0) highMgmtMenu.setDefaultRoles(currHighMgmt.slice(0, 25));

    const exemptRoleMenu = new RoleSelectMenuBuilder()
        .setCustomId('setup_set_exempt_roles')
        .setPlaceholder('2️⃣ 🛡️ اختر الرتب المعفاة من التدقيق (متعدد)')
        .setMinValues(0)
        .setMaxValues(maxRolesSelectable);
    if (currExempt.length > 0) exemptRoleMenu.setDefaultRoles(currExempt.slice(0, 25));

    const approversMenu = new RoleSelectMenuBuilder()
        .setCustomId('setup_set_audit_approvers')
        .setPlaceholder('3️⃣ 📑 اختر رتب معتمدي التدقيق (متعدد)')
        .setMinValues(0)
        .setMaxValues(maxRolesSelectable);
    if (currApprovers.length > 0) approversMenu.setDefaultRoles(currApprovers.slice(0, 25));

    const leaveRoleMenu = new RoleSelectMenuBuilder()
        .setCustomId('setup_set_leave_role')
        .setPlaceholder('4️⃣ 🌴 اختر رتبة الإجازة الرسمية');
    if (currLeave && guild.roles.cache.has(currLeave)) leaveRoleMenu.setDefaultRoles([currLeave]);

    const row1 = new ActionRowBuilder().addComponents(highMgmtMenu);
    const row2 = new ActionRowBuilder().addComponents(exemptRoleMenu);
    const row3 = new ActionRowBuilder().addComponents(approversMenu);
    const row4 = new ActionRowBuilder().addComponents(leaveRoleMenu);
    const rowNav = new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId('setup_nav_main').setLabel('العودة للرئيسية').setEmoji('🔙').setStyle(ButtonStyle.Secondary),
        new ButtonBuilder().setCustomId('setup_nav_roles2').setLabel('التالي: الرتب (2)').setEmoji('➡️').setStyle(ButtonStyle.Primary)
    );

    return { embeds: [embed], components: [row1, row2, row3, row4, rowNav] };
}

// 7. Roles Part 2 View: Activation & Voice Support & Callup
function buildRoles2View(guild) {
    const actConfig = getActivationConfig();
    const vcConfig = getVoiceConfig();

    const currCitizen = actConfig.QUIZ_SYSTEM?.PASS_ROLE_ID;
    const currActAdmins = (actConfig.ACTIVATION_SYSTEM?.ACTIVATION_ADMIN_ROLES || []).filter(id => guild.roles.cache.has(id));
    const currSupportAdmin = (vcConfig.VOICE_QUEUE?.SUPPORT_ADMIN_ROLES || []).filter(id => guild.roles.cache.has(id));
    const currCallup = vcConfig.CALLUP_SYSTEM?.CALLUP_ROLE_ID;

    const totalRoles = Math.max(1, guild.roles.cache.size);
    const maxRolesSelectable = Math.min(25, totalRoles);

    const embed = new EmbedBuilder()
        .setTitle('🎙️ إعدادات الرتب (2): التفعيل والدعم الصوتي والاستدعاء')
        .setColor('#5C623C')
        .setDescription(
            'اختر الرتب الإدارية ورتب التفعيل من القوائم المنسدلة أدناه:\n\n' +
            `**1️⃣ القائمة الأولى:** 🎓 **رتبة المواطن / التفعيل المقبول (Citizen Pass Role)**\n` +
            `> الرتبة المحددة: ${formatRoleTag(guild, currCitizen)}\n\n` +
            `**2️⃣ القائمة الثانية:** 👮 **رتب مسؤولي التفعيل والمقابلات (Activation Admins)**\n` +
            `> الرتب المحددة: ${currActAdmins.length ? currActAdmins.map(id => `<@&${id}>`).join(', ') : '`❌ غير محدد`'}\n\n` +
            `**3️⃣ القائمة الثالثة:** 🎧 **رتب استلام الدعم الفني الصوتي (Support Admins)**\n` +
            `> الرتب المحددة: ${currSupportAdmin.length ? currSupportAdmin.map(id => `<@&${id}>`).join(', ') : '`❌ غير محدد`'}\n\n` +
            `**4️⃣ القائمة الرابعة:** 🔔 **رتبة الاستدعاء الصوتي (Callup Role)**\n` +
            `> الرتبة المحددة: ${formatRoleTag(guild, currCallup)}\n` +
            '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━'
        )
        .setFooter({ text: 'التغييرات تُحفظ وتُحدّث بالكونفينق تلقائياً فور الاختيار' });

    const citizenMenu = new RoleSelectMenuBuilder()
        .setCustomId('setup_set_citizen_role')
        .setPlaceholder('1️⃣ 🎓 اختر رتبة المواطن (المقبول بالتفعيل)');
    if (currCitizen && guild.roles.cache.has(currCitizen)) citizenMenu.setDefaultRoles([currCitizen]);

    const actAdminsMenu = new RoleSelectMenuBuilder()
        .setCustomId('setup_set_act_admin_roles')
        .setPlaceholder('2️⃣ 👮 اختر رتب مسؤولي التفعيل (متعدد)')
        .setMinValues(0)
        .setMaxValues(maxRolesSelectable);
    if (currActAdmins.length > 0) actAdminsMenu.setDefaultRoles(currActAdmins.slice(0, 25));

    const supportAdminMenu = new RoleSelectMenuBuilder()
        .setCustomId('setup_set_support_admin_roles')
        .setPlaceholder('3️⃣ 🎧 اختر رتب استلام الدعم الفني (متعدد)')
        .setMinValues(0)
        .setMaxValues(maxRolesSelectable);
    if (currSupportAdmin.length > 0) supportAdminMenu.setDefaultRoles(currSupportAdmin.slice(0, 25));

    const callupMenu = new RoleSelectMenuBuilder()
        .setCustomId('setup_set_callup_role')
        .setPlaceholder('4️⃣ 🔔 اختر رتبة الاستدعاء الصوتي');
    if (currCallup && guild.roles.cache.has(currCallup)) callupMenu.setDefaultRoles([currCallup]);

    const row1 = new ActionRowBuilder().addComponents(citizenMenu);
    const row2 = new ActionRowBuilder().addComponents(actAdminsMenu);
    const row3 = new ActionRowBuilder().addComponents(supportAdminMenu);
    const row4 = new ActionRowBuilder().addComponents(callupMenu);
    const rowNav = new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId('setup_nav_roles1').setLabel('السابق: الرتب (1)').setEmoji('⬅️').setStyle(ButtonStyle.Secondary),
        new ButtonBuilder().setCustomId('setup_nav_roles3').setLabel('التالي: الرتب (3)').setEmoji('➡️').setStyle(ButtonStyle.Primary),
        new ButtonBuilder().setCustomId('setup_nav_main').setLabel('العودة للرئيسية').setEmoji('🔙').setStyle(ButtonStyle.Secondary)
    );

    return { embeds: [embed], components: [row1, row2, row3, row4, rowNav] };
}

// 8. Roles Part 3 View: Tickets & Staff Recruitment
function buildRoles3View(guild) {
    const tkConfig = getTicketsConfig();
    const stConfig = getStaffConfig();

    const currTicketSupport = tkConfig.TICKETS?.SUPPORT_ROLE_ID;
    const currTicketHighStaff = tkConfig.TICKETS?.HIGH_STAFF_ROLE_ID;
    const currInterviewWaiting = stConfig.STAFF_APPLICATION?.INTERVIEW_WAITING_ROLE;
    const currTrialStaff = stConfig.STAFF_APPLICATION?.TRIAL_STAFF_ROLE;

    const embed = new EmbedBuilder()
        .setTitle('🎫 إعدادات الرتب (3): التذاكر والتوظيف الإداري')
        .setColor('#5C623C')
        .setDescription(
            'اختر رتب التذاكر وطاقم الإدارة من القوائم المنسدلة أدناه:\n\n' +
            `**1️⃣ القائمة الأولى:** 🎫 **رتبة دعم التذاكر العامة (Ticket Support Role)**\n` +
            `> الرتبة المحددة: ${formatRoleTag(guild, currTicketSupport)}\n\n` +
            `**2️⃣ القائمة الثانية:** 👔 **رتبة مسؤولي التذاكر العليا (Ticket High Staff Role)**\n` +
            `> الرتبة المحددة: ${formatRoleTag(guild, currTicketHighStaff)}\n\n` +
            `**3️⃣ القائمة الثالثة:** 📝 **رتبة انتظار مقابلة الإدارة (Interview Waiting Role)**\n` +
            `> الرتبة المحددة: ${formatRoleTag(guild, currInterviewWaiting)}\n\n` +
            `**4️⃣ القائمة الرابعة:** 🔰 **رتبة إداري تحت التجربة (Trial Staff Role)**\n` +
            `> الرتبة المحددة: ${formatRoleTag(guild, currTrialStaff)}\n` +
            '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━'
        )
        .setFooter({ text: 'التغييرات تُحفظ وتُحدّث بالكونفينق تلقائياً فور الاختيار' });

    const ticketSupportMenu = new RoleSelectMenuBuilder().setCustomId('setup_set_ticket_support_role').setPlaceholder('1️⃣ 🎫 اختر رتبة دعم التذاكر العامة');
    if (currTicketSupport && guild.roles.cache.has(currTicketSupport)) ticketSupportMenu.setDefaultRoles([currTicketSupport]);

    const ticketHighStaffMenu = new RoleSelectMenuBuilder().setCustomId('setup_set_ticket_high_role').setPlaceholder('2️⃣ 👔 اختر رتبة مسؤولي التذاكر العليا');
    if (currTicketHighStaff && guild.roles.cache.has(currTicketHighStaff)) ticketHighStaffMenu.setDefaultRoles([currTicketHighStaff]);

    const interviewWaitingMenu = new RoleSelectMenuBuilder().setCustomId('setup_set_interview_waiting_role').setPlaceholder('3️⃣ 📝 اختر رتبة انتظار مقابلة الإدارة');
    if (currInterviewWaiting && guild.roles.cache.has(currInterviewWaiting)) interviewWaitingMenu.setDefaultRoles([currInterviewWaiting]);

    const trialStaffMenu = new RoleSelectMenuBuilder().setCustomId('setup_set_trial_staff_role').setPlaceholder('4️⃣ 🔰 اختر رتبة إداري تحت التجربة');
    if (currTrialStaff && guild.roles.cache.has(currTrialStaff)) trialStaffMenu.setDefaultRoles([currTrialStaff]);

    const row1 = new ActionRowBuilder().addComponents(ticketSupportMenu);
    const row2 = new ActionRowBuilder().addComponents(ticketHighStaffMenu);
    const row3 = new ActionRowBuilder().addComponents(interviewWaitingMenu);
    const row4 = new ActionRowBuilder().addComponents(trialStaffMenu);
    const rowNav = new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId('setup_nav_roles2').setLabel('السابق: الرتب (2)').setEmoji('⬅️').setStyle(ButtonStyle.Secondary),
        new ButtonBuilder().setCustomId('setup_nav_roles4').setLabel('التالي: الرتب (4)').setEmoji('➡️').setStyle(ButtonStyle.Primary),
        new ButtonBuilder().setCustomId('setup_nav_main').setLabel('العودة للرئيسية').setEmoji('🔙').setStyle(ButtonStyle.Secondary)
    );

    return { embeds: [embed], components: [row1, row2, row3, row4, rowNav] };
}

// 9. Roles Part 4 View: Moderation, Bans & Welcome
function buildRoles4View(guild) {
    const prConfig = getProtectionConfig();
    const bnConfig = getBanConfig();
    const weConfig = getWelcomeConfig();

    const currMute = prConfig.PROTECTION?.MUTE_ROLE_ID;
    const currPermBan = bnConfig.BAN_SYSTEM?.PERMANENT_BAN_ROLE_ID || bnConfig.BAN_SYSTEM?.BAN_ROLE_ID;
    const currTempBan = bnConfig.BAN_SYSTEM?.TEMP_BAN_ROLE_ID;
    const currAutoWelcome = weConfig.AUTO_ROLE_ID;

    const embed = new EmbedBuilder()
        .setTitle('🛡️ إعدادات الرتب (4): العقوبات والميوت والحظر والترحيب')
        .setColor('#5C623C')
        .setDescription(
            'اختر رتب العقوبات ورتبة الترحيب التلقائية للأعضاء الجدد:\n\n' +
            `**1️⃣ القائمة الأولى:** 🔇 **رتبة الميوت التلقائي (Auto-Mute Role)**\n` +
            `> الرتبة المحددة: ${formatRoleTag(guild, currMute)}\n\n` +
            `**2️⃣ القائمة الثانية:** 🚫 **رتبة الحظر النهائي / الباند (Permanent Ban Role)**\n` +
            `> الرتبة المحددة: ${formatRoleTag(guild, currPermBan)}\n\n` +
            `**3️⃣ القائمة الثالثة:** 🟠 **رتبة الحظر المؤقت (Temp Ban Role)**\n` +
            `> الرتبة المحددة: ${formatRoleTag(guild, currTempBan)}\n\n` +
            `**4️⃣ القائمة الرابعة:** 👋 **رتبة الترحيب التلقائية للأعضاء (Auto-Role)**\n` +
            `> الرتبة المحددة: ${formatRoleTag(guild, currAutoWelcome)}\n` +
            '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━'
        )
        .setFooter({ text: 'التغييرات تُحفظ وتُحدّث بالكونفينق تلقائياً فور الاختيار' });

    const muteMenu = new RoleSelectMenuBuilder().setCustomId('setup_set_mute_role').setPlaceholder('1️⃣ 🔇 اختر رتبة الميوت التلقائي');
    if (currMute && guild.roles.cache.has(currMute)) muteMenu.setDefaultRoles([currMute]);

    const permBanMenu = new RoleSelectMenuBuilder().setCustomId('setup_set_perm_ban_role').setPlaceholder('2️⃣ 🚫 اختر رتبة الحظر الدائم');
    if (currPermBan && guild.roles.cache.has(currPermBan)) permBanMenu.setDefaultRoles([currPermBan]);

    const tempBanMenu = new RoleSelectMenuBuilder().setCustomId('setup_set_temp_ban_role').setPlaceholder('3️⃣ 🟠 اختر رتبة الحظر المؤقت');
    if (currTempBan && guild.roles.cache.has(currTempBan)) tempBanMenu.setDefaultRoles([currTempBan]);

    const autoRoleMenu = new RoleSelectMenuBuilder().setCustomId('setup_set_auto_role').setPlaceholder('4️⃣ 👋 اختر رتبة الترحيب التلقائية (Auto-Role)');
    if (currAutoWelcome && guild.roles.cache.has(currAutoWelcome)) autoRoleMenu.setDefaultRoles([currAutoWelcome]);

    const row1 = new ActionRowBuilder().addComponents(muteMenu);
    const row2 = new ActionRowBuilder().addComponents(permBanMenu);
    const row3 = new ActionRowBuilder().addComponents(tempBanMenu);
    const row4 = new ActionRowBuilder().addComponents(autoRoleMenu);
    const rowNav = new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId('setup_nav_roles3').setLabel('السابق: الرتب (3)').setEmoji('⬅️').setStyle(ButtonStyle.Secondary),
        new ButtonBuilder().setCustomId('setup_nav_main').setLabel('العودة للرئيسية').setEmoji('🔙').setStyle(ButtonStyle.Secondary)
    );

    return { embeds: [embed], components: [row1, row2, row3, row4, rowNav] };
}

// 10. Systems Part 1 View (Activation, Voice, Protection)
function buildSystems1View(guild) {
    const actConfig = getActivationConfig();
    const vcConfig = getVoiceConfig();
    const prConfig = getProtectionConfig();

    const isActOn = actConfig.ACTIVATION_SYSTEM?.ENABLED ?? false;
    const isReactOn = actConfig.REACTIVATION_SYSTEM?.ENABLED ?? false;
    const isActAlertOn = actConfig.ACTIVATION_SYSTEM?.WAITING_ALERT?.ENABLED ?? false;
    const actWaitMin = actConfig.ACTIVATION_SYSTEM?.WAITING_ALERT?.WAIT_MINUTES ?? 5;

    const isVoiceQueueOn = vcConfig.VOICE_QUEUE?.ENABLED ?? false;
    const isVoicePresOn = vcConfig.PRESENCE_SYSTEM?.ENABLED ?? false;
    const voicePresMin = vcConfig.PRESENCE_SYSTEM?.MINUTES_REQUIRED ?? 15;
    const isCallupOn = vcConfig.CALLUP_SYSTEM?.ENABLED ?? false;
    const isSupAlertOn = vcConfig.VOICE_QUEUE?.WAITING_ALERT?.ENABLED ?? false;
    const supWaitMin = vcConfig.VOICE_QUEUE?.WAITING_ALERT?.WAIT_MINUTES ?? 5;

    const isAntiNukeOn = prConfig.ANTI_NUKE?.ENABLED ?? false;
    const isSnapshotOn = prConfig.PROTECTION_SYSTEM?.ENABLED ?? false;
    const isAutoMuteOn = prConfig.PROTECTION?.ENABLED ?? false;
    const muteDurationMin = prConfig.PROTECTION?.MUTE_DURATION_MINUTES ?? 15;
    const newAccDays = prConfig.SECURITY?.NEW_ACCOUNT_DAYS ?? 30;
    const spamThreshold = prConfig.ANTI_SPAM?.THRESHOLD ?? 5;

    const embed = new EmbedBuilder()
        .setTitle('🎛️ لوحة إدارة وتشغيل أنظمة البوت (الجزء 1)')
        .setColor('#5C623C')
        .setDescription(
            'تحكّم بتفعيل أو إطفاء كل نظام على حدة فوراً، أو عدّل القيم والمعايير الحسابية:\n\n' +
            '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n' +
            `🎓 **1. نظام التفعيل والمقابلات:** ${formatStatusBadge(isActOn)}\n` +
            `> • تنبيه وقت الانتظار: ${formatStatusBadge(isActAlertOn)} (${actWaitMin} دقيقة)\n` +
            `> • نظام إعادة التفعيل: ${formatStatusBadge(isReactOn)}\n\n` +
            `🎙️ **2. نظام الطابور الصوتي والاستدعاء:** ${formatStatusBadge(isVoiceQueueOn)}\n` +
            `> • تنبيه تأخير الدعم الصوتي: ${formatStatusBadge(isSupAlertOn)} (${supWaitMin} دقيقة)\n` +
            `> • نظام نقاط التواجد الصوتي: ${formatStatusBadge(isVoicePresOn)} (${voicePresMin} دقيقة/نقطة)\n` +
            `> • نظام الاستدعاء الصوتي المتقدم: ${formatStatusBadge(isCallupOn)}\n\n` +
            `🛡️ **3. نظام الحماية والأمان المتقدم:**\n` +
            `> • حماية Anti-Nuke (منع التخريب): ${formatStatusBadge(isAntiNukeOn)}\n` +
            `> • حماية Snapshot (النسخ الاحتياطي التلقائي): ${formatStatusBadge(isSnapshotOn)}\n` +
            `> • نظام الميوت والحماية من السبام: ${formatStatusBadge(isAutoMuteOn)} (مدة الميوت: ${muteDurationMin} دقيقة | حد السبام: ${spamThreshold} رسائل)\n` +
            `> • كشف الحسابات الجديدة: ${newAccDays} يوم\n` +
            '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━'
        )
        .setFooter({ text: 'اضغط على زر أي نظام لتغيير حالته فوراً (تشغيل/إطفاء) أو عدل القيم' });

    // Row 1: Activation & Voice Toggles
    const row1 = new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId('setup_toggle_activation').setLabel(`التفعيل: ${isActOn ? 'مفعل' : 'معطل'}`).setEmoji(isActOn ? '🟢' : '🔴').setStyle(isActOn ? ButtonStyle.Success : ButtonStyle.Danger),
        new ButtonBuilder().setCustomId('setup_toggle_reactivation').setLabel(`إعادة التفعيل: ${isReactOn ? 'مفعل' : 'معطل'}`).setEmoji(isReactOn ? '🟢' : '🔴').setStyle(isReactOn ? ButtonStyle.Success : ButtonStyle.Danger),
        new ButtonBuilder().setCustomId('setup_toggle_voice_queue').setLabel(`طابور الدعم: ${isVoiceQueueOn ? 'مفعل' : 'معطل'}`).setEmoji(isVoiceQueueOn ? '🟢' : '🔴').setStyle(isVoiceQueueOn ? ButtonStyle.Success : ButtonStyle.Danger),
        new ButtonBuilder().setCustomId('setup_toggle_voice_presence').setLabel(`نقاط التواجد: ${isVoicePresOn ? 'مفعل' : 'معطل'}`).setEmoji(isVoicePresOn ? '🟢' : '🔴').setStyle(isVoicePresOn ? ButtonStyle.Success : ButtonStyle.Danger),
        new ButtonBuilder().setCustomId('setup_toggle_callup').setLabel(`الاستدعاء: ${isCallupOn ? 'مفعل' : 'معطل'}`).setEmoji(isCallupOn ? '🟢' : '🔴').setStyle(isCallupOn ? ButtonStyle.Success : ButtonStyle.Danger)
    );

    // Row 2: Protection & Alert Toggles
    const row2 = new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId('setup_toggle_antinuke').setLabel(`Anti-Nuke: ${isAntiNukeOn ? 'مفعل' : 'معطل'}`).setEmoji(isAntiNukeOn ? '🟢' : '🔴').setStyle(isAntiNukeOn ? ButtonStyle.Success : ButtonStyle.Danger),
        new ButtonBuilder().setCustomId('setup_toggle_snapshot').setLabel(`Snapshot: ${isSnapshotOn ? 'مفعل' : 'معطل'}`).setEmoji(isSnapshotOn ? '🟢' : '🔴').setStyle(isSnapshotOn ? ButtonStyle.Success : ButtonStyle.Danger),
        new ButtonBuilder().setCustomId('setup_toggle_automute').setLabel(`الميوت التلقائي: ${isAutoMuteOn ? 'مفعل' : 'معطل'}`).setEmoji(isAutoMuteOn ? '🟢' : '🔴').setStyle(isAutoMuteOn ? ButtonStyle.Success : ButtonStyle.Danger),
        new ButtonBuilder().setCustomId('setup_toggle_act_alert').setLabel(`تنبيه التفعيل: ${isActAlertOn ? 'مفعل' : 'معطل'}`).setEmoji(isActAlertOn ? '🟢' : '🔴').setStyle(isActAlertOn ? ButtonStyle.Success : ButtonStyle.Danger),
        new ButtonBuilder().setCustomId('setup_toggle_sup_alert').setLabel(`تنبيه الدعم: ${isSupAlertOn ? 'مفعل' : 'معطل'}`).setEmoji(isSupAlertOn ? '🟢' : '🔴').setStyle(isSupAlertOn ? ButtonStyle.Success : ButtonStyle.Danger)
    );

    // Row 3: Edit values & Navigation
    const row3 = new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId('setup_open_modal_systems1').setLabel('تعديل قيم وأرقام الأنظمة (1)').setEmoji('⚙️').setStyle(ButtonStyle.Primary),
        new ButtonBuilder().setCustomId('setup_nav_systems2').setLabel('التالي: الأنظمة (2)').setEmoji('➡️').setStyle(ButtonStyle.Primary),
        new ButtonBuilder().setCustomId('setup_nav_main').setLabel('العودة للرئيسية').setEmoji('🔙').setStyle(ButtonStyle.Secondary)
    );

    return { embeds: [embed], components: [row1, row2, row3] };
}

// 11. Systems Part 2 View (Welcome, Audit, Applications)
function buildSystems2View(guild) {
    const auConfig = getAuditConfig();
    const weConfig = getWelcomeConfig();
    const stConfig = getStaffConfig();

    const isWelcomeOn = weConfig.ENABLED ?? false;
    const isLeaveOn = weConfig.ENABLED_LEAVE ?? false;
    const isImageOn = weConfig.ENABLE_IMAGE ?? false;

    const isAuditOn = auConfig.WEEKLY_AUDIT?.ENABLED ?? false;
    const auditTarget = auConfig.WEEKLY_AUDIT?.WEEKLY_TARGET ?? 30;
    const auditPenalty = auConfig.WEEKLY_AUDIT?.PENALTY_DEDUCTION ?? 10;
    const leaveTax = auConfig.WEEKLY_AUDIT?.LEAVE_TAX ?? 1;

    const isStaffAppOn = stConfig.STAFF_APPLICATION?.ENABLED ?? false;
    const appPoints = stConfig.STAFF_APPLICATION?.APPLICATION_POINTS ?? 3;

    const embed = new EmbedBuilder()
        .setTitle('🎛️ لوحة إدارة وتشغيل أنظمة البوت (الجزء 2)')
        .setColor('#5C623C')
        .setDescription(
            'تحكّم بتفعيل أو إطفاء كل نظام على حدة فوراً، أو عدّل القيم والمعايير الحسابية:\n\n' +
            '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n' +
            `💬 **1. نظام الترحيب والمغادرة:**\n` +
            `> • الترحيب بالأعضاء في الشات: ${formatStatusBadge(isWelcomeOn)}\n` +
            `> • بطاقة الترحيب الصورية: ${formatStatusBadge(isImageOn)}\n` +
            `> • إشعار مغادرة الأعضاء: ${formatStatusBadge(isLeaveOn)}\n\n` +
            `📊 **2. نظام التدقيق الأسبوعي والمحاسبة:** ${formatStatusBadge(isAuditOn)}\n` +
            `> • التارجت الأسبوعي للإداري: **${auditTarget}** نقطة\n` +
            `> • غرامة الخصم عند عدم إكمال التارجت: **${auditPenalty}** نقطة\n` +
            `> • ضريبة الإجازة الأسبوعية: **${leaveTax}** نقطة\n\n` +
            `📝 **3. نظام التقديم والتوظيف الإداري:** ${formatStatusBadge(isStaffAppOn)}\n` +
            `> • نقاط قبول طلب التقديم: **${appPoints}** نقاط\n` +
            '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━'
        )
        .setFooter({ text: 'اضغط على زر أي نظام لتغيير حالته فوراً (تشغيل/إطفاء) أو عدل القيم' });

    // Row 1: Welcome & Audit & Staff App Toggles
    const row1 = new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId('setup_toggle_welcome').setLabel(`الترحيب: ${isWelcomeOn ? 'مفعل' : 'معطل'}`).setEmoji(isWelcomeOn ? '🟢' : '🔴').setStyle(isWelcomeOn ? ButtonStyle.Success : ButtonStyle.Danger),
        new ButtonBuilder().setCustomId('setup_toggle_leave').setLabel(`لوق المغادرة: ${isLeaveOn ? 'مفعل' : 'معطل'}`).setEmoji(isLeaveOn ? '🟢' : '🔴').setStyle(isLeaveOn ? ButtonStyle.Success : ButtonStyle.Danger),
        new ButtonBuilder().setCustomId('setup_toggle_welcome_image').setLabel(`صورة الترحيب: ${isImageOn ? 'مفعل' : 'معطل'}`).setEmoji(isImageOn ? '🟢' : '🔴').setStyle(isImageOn ? ButtonStyle.Success : ButtonStyle.Danger),
        new ButtonBuilder().setCustomId('setup_toggle_weekly_audit').setLabel(`التدقيق: ${isAuditOn ? 'مفعل' : 'معطل'}`).setEmoji(isAuditOn ? '🟢' : '🔴').setStyle(isAuditOn ? ButtonStyle.Success : ButtonStyle.Danger),
        new ButtonBuilder().setCustomId('setup_toggle_staff_app').setLabel(`تقديم الإدارة: ${isStaffAppOn ? 'مفعل' : 'معطل'}`).setEmoji(isStaffAppOn ? '🟢' : '🔴').setStyle(isStaffAppOn ? ButtonStyle.Success : ButtonStyle.Danger)
    );

    // Row 2: Edit Values & Navigation
    const row2 = new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId('setup_open_modal_systems2').setLabel('تعديل قيم وأرقام الأنظمة (2)').setEmoji('⚙️').setStyle(ButtonStyle.Primary),
        new ButtonBuilder().setCustomId('setup_nav_systems1').setLabel('السابق: الأنظمة (1)').setEmoji('⬅️').setStyle(ButtonStyle.Primary),
        new ButtonBuilder().setCustomId('setup_nav_main').setLabel('العودة للرئيسية').setEmoji('🔙').setStyle(ButtonStyle.Secondary)
    );

    return { embeds: [embed], components: [row1, row2] };
}

// Handlers for Select Menu changes
async function handleSetupSelect(interaction) {
    if (!interaction.memberPermissions?.has(PermissionFlagsBits.Administrator)) {
        return interaction.reply({ content: '❌ ليس لديك صلاحية مسؤول لتعديل الإعدادات.', flags: MessageFlags.Ephemeral });
    }

    const customId = interaction.customId;
    const selectedValues = interaction.values;
    const singleValue = selectedValues[0];

    let successMsg = '';

    switch (customId) {
        case 'setup_set_admin_dash':
            updateConfigFile(channelsConfigPath, (c) => c.replace(/ADMIN_DASHBOARD_CHANNEL:\s*['"][^'"]*['"]/, `ADMIN_DASHBOARD_CHANNEL: '${singleValue}'`));
            successMsg = `✅ تم تعيين روم لوحة الإجراءات الإدارية إلى: <#${singleValue}>`;
            break;

        case 'setup_set_tickets_panel':
            updateConfigFile(channelsConfigPath, (c) => {
                let updated = c.replace(/TICKETS_PANEL:\s*['"][^'"]*['"]/, `TICKETS_PANEL: '${singleValue}'`);
                updated = updated.replace(/TICKET_PANEL:\s*['"][^'"]*['"]/, `TICKET_PANEL: '${singleValue}'`);
                return updated;
            });
            successMsg = `✅ تم تعيين روم لوحة التذاكر إلى: <#${singleValue}>`;
            break;

        case 'setup_set_suggestions':
            updateConfigFile(channelsConfigPath, (c) => c.replace(/SUGGESTIONS_CHANNEL:\s*['"][^'"]*['"]/, `SUGGESTIONS_CHANNEL: '${singleValue}'`));
            successMsg = `✅ تم تعيين روم لوحة الاقتراحات إلى: <#${singleValue}>`;
            break;

        case 'setup_set_staff_app':
            updateConfigFile(staffConfigPath, (c) => c.replace(/APPLICATIONS_CHANNEL_ID:\s*['"][^'"]*['"]/, `APPLICATIONS_CHANNEL_ID: '${singleValue}'`));
            successMsg = `✅ تم تعيين روم لوحة تقديم الإدارة إلى: <#${singleValue}>`;
            break;

        case 'setup_set_hr_panel':
            updateConfigFile(channelsConfigPath, (c) => {
                let updated = c.replace(/VACATION_REQUESTS_CHANNEL:\s*['"][^'"]*['"]/, `VACATION_REQUESTS_CHANNEL: '${singleValue}'`);
                updated = updated.replace(/RESIGNATION_REQUESTS_CHANNEL:\s*['"][^'"]*['"]/, `RESIGNATION_REQUESTS_CHANNEL: '${singleValue}'`);
                return updated;
            });
            successMsg = `✅ تم تعيين روم لوحة الموارد البشرية HR إلى: <#${singleValue}>`;
            break;

        case 'setup_set_act_panel':
            updateConfigFile(activationConfigPath, (c) => c.replace(/QUEUE_PANEL_CHANNEL_ID:\s*['"][^'"]*['"]/, `QUEUE_PANEL_CHANNEL_ID: '${singleValue}'`));
            successMsg = `✅ تم تعيين روم لوحة التفعيل المباشرة إلى: <#${singleValue}>`;
            break;

        case 'setup_set_staff_dash':
            updateConfigFile(channelsConfigPath, (c) => c.replace(/STAFF_DASHBOARD_CHANNEL:\s*['"][^'"]*['"]/, `STAFF_DASHBOARD_CHANNEL: '${singleValue}'`));
            successMsg = `✅ تم تعيين روم لوحة خواص البوت الإدارية إلى: <#${singleValue}>`;
            break;

        case 'setup_set_audit_approval':
            updateConfigFile(channelsConfigPath, (c) => c.replace(/WEEKLY_AUDIT_APPROVAL_CHANNEL:\s*['"][^'"]*['"]/, `WEEKLY_AUDIT_APPROVAL_CHANNEL: '${singleValue}'`));
            successMsg = `✅ تم تعيين روم اعتماد التدقيق إلى: <#${singleValue}>`;
            break;

        case 'setup_set_audit_log':
            updateConfigFile(channelsConfigPath, (c) => c.replace(/WEEKLY_AUDIT_LOG:\s*['"][^'"]*['"]/, `WEEKLY_AUDIT_LOG: '${singleValue}'`));
            successMsg = `✅ تم تعيين روم سجل التدقيق المعتمد إلى: <#${singleValue}>`;
            break;

        case 'setup_set_ma_log':
            updateConfigFile(channelsConfigPath, (c) => {
                let updated = c.replace(/MANAGE_ADMIN_LOG:\s*['"][^'"]*['"]/, `MANAGE_ADMIN_LOG: '${singleValue}'`);
                updated = updated.replace(/STAFF_REQUESTS_LOG:\s*['"][^'"]*['"]/, `STAFF_REQUESTS_LOG: '${singleValue}'`);
                return updated;
            });
            successMsg = `✅ تم تعيين روم سجل Manage Admin إلى: <#${singleValue}>`;
            break;

        case 'setup_set_points_log':
            updateConfigFile(channelsConfigPath, (c) => c.replace(/POINTS_LOG_CHANNEL:\s*['"][^'"]*['"]/, `POINTS_LOG_CHANNEL: '${singleValue}'`));
            successMsg = `✅ تم تعيين روم سجل النقاط إلى: <#${singleValue}>`;
            break;

        case 'setup_set_hire_log':
            updateConfigFile(channelsConfigPath, (c) => {
                let updated = c.replace(/HIRE_LOG:\s*['"][^'"]*['"]/, `HIRE_LOG: '${singleValue}'`);
                updated = updated.replace(/(LOG_CHANNELS:\s*\{[\s\S]*?STAFF:\s*)['"][^'"]*['"]/, `$1'${singleValue}'`);
                return updated;
            });
            successMsg = `✅ تم تعيين روم لوق الإدارة إلى: <#${singleValue}>`;
            break;

        case 'setup_set_warn_log':
            updateConfigFile(channelsConfigPath, (c) => {
                let updated = c.replace(/WARNINGS_LOG_CHANNEL:\s*['"][^'"]*['"]/, `WARNINGS_LOG_CHANNEL: '${singleValue}'`);
                updated = updated.replace(/(LOG_CHANNELS:\s*\{[\s\S]*?WARNINGS:\s*)['"][^'"]*['"]/, `$1'${singleValue}'`);
                updated = updated.replace(/(ADMIN_LOGS:\s*\{[\s\S]*?WARN:\s*)['"][^'"]*['"]/, `$1'${singleValue}'`);
                return updated;
            });
            successMsg = `✅ تم تعيين روم سجل العقوبات إلى: <#${singleValue}>`;
            break;

        case 'setup_set_support_alerts':
            updateConfigFile(voiceConfigPath, (c) => {
                let updated = c.replace(/SUPPORT_ALERTS_CHANNEL_ID:\s*['"][^'"]*['"]/, `SUPPORT_ALERTS_CHANNEL_ID: '${singleValue}'`);
                updated = updated.replace(/(WAITING_ALERT:\s*\{[\s\S]*?ALERT_CHANNEL_ID:\s*)['"][^'"]*['"]/, `$1'${singleValue}'`);
                return updated;
            });
            successMsg = `✅ تم تعيين روم تنبيهات الدعم الصوتي إلى: <#${singleValue}>`;
            break;

        case 'setup_set_open_channel':
            updateConfigFile(announcementsConfigPath, (c) => c.replace(/DEFAULT_CHANNEL_ID:\s*['"][^'"]*['"]/, `DEFAULT_CHANNEL_ID: '${singleValue}'`));
            updateConfigFile(channelsConfigPath, (c) => c.replace(/SERVER_OPEN_CHANNEL:\s*['"][^'"]*['"]/, `SERVER_OPEN_CHANNEL: '${singleValue}'`));
            successMsg = `✅ تم تعيين روم إعلانات فتح السيرفر إلى: <#${singleValue}>`;
            break;

        case 'setup_set_act_waiting_vc':
            updateConfigFile(activationConfigPath, (c) => c.replace(/ACTIVATION_WAITING_VC_ID:\s*['"][^'"]*['"]/, `ACTIVATION_WAITING_VC_ID: '${singleValue}'`));
            successMsg = `✅ تم تعيين روم انتظار التفعيل الصوتي إلى: <#${singleValue}>`;
            break;

        case 'setup_set_act_rooms':
            updateConfigFile(activationConfigPath, (c) => {
                const formattedArray = JSON.stringify(selectedValues);
                return c.replace(/ACTIVATION_ROOMS:\s*\[[\s\S]*?\]/, `ACTIVATION_ROOMS: ${formattedArray}`);
            });
            successMsg = `✅ تم تعيين ${selectedValues.length} روم لغرف التفعيل الصوتي`;
            break;

        case 'setup_set_sup_waiting_vc':
            updateConfigFile(voiceConfigPath, (c) => c.replace(/WAITING_VC_ID:\s*['"][^'"]*['"]/, `WAITING_VC_ID: '${singleValue}'`));
            successMsg = `✅ تم تعيين روم انتظار الدعم الصوتي إلى: <#${singleValue}>`;
            break;

        case 'setup_set_support_rooms':
            updateConfigFile(voiceConfigPath, (c) => {
                const formattedArray = JSON.stringify(selectedValues);
                return c.replace(/SUPPORT_ROOMS:\s*\[[\s\S]*?\]/, `SUPPORT_ROOMS: ${formattedArray}`);
            });
            successMsg = `✅ تم تعيين ${selectedValues.length} روم لغرف الدعم الصوتي`;
            break;

        // Roles Select Handlers
        case 'setup_set_high_mgmt_roles':
            updateConfigFile(manageAdminConfigPath, (c) => {
                const formattedArray = JSON.stringify(selectedValues);
                return c.replace(/ROLE_IDS:\s*\[[\s\S]*?\]/, `ROLE_IDS: ${formattedArray}`);
            });
            successMsg = `✅ تم تعيين ${selectedValues.length} رتبة للإدارة العليا`;
            break;

        case 'setup_set_exempt_roles':
            updateConfigFile(auditConfigPath, (c) => {
                const formattedArray = JSON.stringify(selectedValues);
                let updated = c.replace(/(WEEKLY_AUDIT:\s*\{[\s\S]*?EXEMPT_ROLES:\s*)\[[\s\S]*?\]/, `$1${formattedArray}`);
                updated = updated.replace(/(AUDIT_EXEMPTION:\s*\{[\s\S]*?EXEMPT_ROLES:\s*)\[[\s\S]*?\]/, `$1${formattedArray}`);
                return updated;
            });
            successMsg = `✅ تم تعيين ${selectedValues.length} رتبة معفاة من التدقيق`;
            break;

        case 'setup_set_audit_approvers':
            updateConfigFile(auditConfigPath, (c) => {
                const formattedArray = JSON.stringify(selectedValues);
                return c.replace(/DASHBOARD_APPROVAL_ROLE_ID:\s*\[[\s\S]*?\]/, `DASHBOARD_APPROVAL_ROLE_ID: ${formattedArray}`);
            });
            successMsg = `✅ تم تعيين ${selectedValues.length} رتبة لمعتمدي التدقيق والإجازات`;
            break;

        case 'setup_set_leave_role':
            updateConfigFile(auditConfigPath, (c) => c.replace(/LEAVE_ROLE_ID:\s*['"][^'"]*['"]/, `LEAVE_ROLE_ID: '${singleValue}'`));
            successMsg = `✅ تم تعيين رتبة الإجازة الرسمية إلى: <@&${singleValue}>`;
            break;

        case 'setup_set_citizen_role':
            updateConfigFile(activationConfigPath, (c) => {
                let updated = c.replace(/PASS_ROLE_ID:\s*['"][^'"]*['"]/, `PASS_ROLE_ID: '${singleValue}'`);
                return updated;
            });
            successMsg = `✅ تم تعيين رتبة المواطن (التفعيل المقبول) إلى: <@&${singleValue}>`;
            break;

        case 'setup_set_act_admin_roles':
            updateConfigFile(activationConfigPath, (c) => {
                const formattedArray = JSON.stringify(selectedValues);
                return c.replace(/ACTIVATION_ADMIN_ROLES:\s*\[[\s\S]*?\]/, `ACTIVATION_ADMIN_ROLES: ${formattedArray}`);
            });
            successMsg = `✅ تم تعيين ${selectedValues.length} رتبة لمسؤولي التفعيل والمقابلات`;
            break;

        case 'setup_set_support_admin_roles':
            updateConfigFile(voiceConfigPath, (c) => {
                const formattedArray = JSON.stringify(selectedValues);
                return c.replace(/SUPPORT_ADMIN_ROLES:\s*\[[\s\S]*?\]/, `SUPPORT_ADMIN_ROLES: ${formattedArray}`);
            });
            successMsg = `✅ تم تعيين ${selectedValues.length} رتبة لاستلام الدعم الصوتي`;
            break;

        case 'setup_set_callup_role':
            updateConfigFile(voiceConfigPath, (c) => c.replace(/CALLUP_ROLE_ID:\s*['"][^'"]*['"]/, `CALLUP_ROLE_ID: '${singleValue}'`));
            successMsg = `✅ تم تعيين رتبة الاستدعاء الصوتي إلى: <@&${singleValue}>`;
            break;

        case 'setup_set_ticket_support_role':
            updateConfigFile(ticketsConfigPath, (c) => c.replace(/SUPPORT_ROLE_ID:\s*['"][^'"]*['"]/, `SUPPORT_ROLE_ID: '${singleValue}'`));
            successMsg = `✅ تم تعيين رتبة دعم التذاكر العامة إلى: <@&${singleValue}>`;
            break;

        case 'setup_set_ticket_high_role':
            updateConfigFile(ticketsConfigPath, (c) => c.replace(/HIGH_STAFF_ROLE_ID:\s*['"][^'"]*['"]/, `HIGH_STAFF_ROLE_ID: '${singleValue}'`));
            successMsg = `✅ تم تعيين رتبة مسؤولي التذاكر العليا إلى: <@&${singleValue}>`;
            break;

        case 'setup_set_interview_waiting_role':
            updateConfigFile(staffConfigPath, (c) => c.replace(/INTERVIEW_WAITING_ROLE:\s*['"][^'"]*['"]/, `INTERVIEW_WAITING_ROLE: '${singleValue}'`));
            successMsg = `✅ تم تعيين رتبة انتظار مقابلة الإدارة إلى: <@&${singleValue}>`;
            break;

        case 'setup_set_trial_staff_role':
            updateConfigFile(staffConfigPath, (c) => c.replace(/TRIAL_STAFF_ROLE:\s*['"][^'"]*['"]/, `TRIAL_STAFF_ROLE: '${singleValue}'`));
            successMsg = `✅ تم تعيين رتبة إداري تحت التجربة إلى: <@&${singleValue}>`;
            break;

        case 'setup_set_mute_role':
            updateConfigFile(protectionConfigPath, (c) => c.replace(/MUTE_ROLE_ID:\s*['"][^'"]*['"]/, `MUTE_ROLE_ID: '${singleValue}'`));
            successMsg = `✅ تم تعيين رتبة الميوت التلقائي إلى: <@&${singleValue}>`;
            break;

        case 'setup_set_perm_ban_role':
            updateConfigFile(banConfigPath, (c) => {
                let updated = c.replace(/PERMANENT_BAN_ROLE_ID:\s*['"][^'"]*['"]/, `PERMANENT_BAN_ROLE_ID: '${singleValue}'`);
                updated = updated.replace(/BAN_ROLE_ID:\s*['"][^'"]*['"]/, `BAN_ROLE_ID: '${singleValue}'`);
                return updated;
            });
            successMsg = `✅ تم تعيين رتبة الحظر الدائم (الباند) إلى: <@&${singleValue}>`;
            break;

        case 'setup_set_temp_ban_role':
            updateConfigFile(banConfigPath, (c) => c.replace(/TEMP_BAN_ROLE_ID:\s*['"][^'"]*['"]/, `TEMP_BAN_ROLE_ID: '${singleValue}'`));
            successMsg = `✅ تم تعيين رتبة الحظر المؤقت إلى: <@&${singleValue}>`;
            break;

        case 'setup_set_auto_role':
            updateConfigFile(welcomeConfigPath, (c) => c.replace(/AUTO_ROLE_ID:\s*['"][^'"]*['"]/, `AUTO_ROLE_ID: '${singleValue}'`));
            successMsg = `✅ تم تعيين رتبة الترحيب التلقائية إلى: <@&${singleValue}>`;
            break;

        default:
            return;
    }

    if (customId.startsWith('setup_set_admin_dash') || customId.startsWith('setup_set_tickets_panel') || customId.startsWith('setup_set_suggestions')) {
        const view = buildPanels1View(interaction.guild);
        return interaction.update(view);
    } else if (customId.startsWith('setup_set_staff_app') || customId.startsWith('setup_set_hr_panel') || customId.startsWith('setup_set_act_panel') || customId.startsWith('setup_set_staff_dash')) {
        const view = buildPanels2View(interaction.guild);
        return interaction.update(view);
    } else if (customId.startsWith('setup_set_audit_approval') || customId.startsWith('setup_set_audit_log') || customId.startsWith('setup_set_ma_log') || customId.startsWith('setup_set_points_log')) {
        const view = buildLogsView(interaction.guild);
        return interaction.update(view);
    } else if (customId.startsWith('setup_set_hire_log') || customId.startsWith('setup_set_warn_log') || customId.startsWith('setup_set_support_alerts') || customId.startsWith('setup_set_open_channel')) {
        const view = buildLogs2View(interaction.guild);
        return interaction.update(view);
    } else if (customId.startsWith('setup_set_act_waiting_vc') || customId.startsWith('setup_set_act_rooms') || customId.startsWith('setup_set_sup_waiting_vc') || customId.startsWith('setup_set_support_rooms')) {
        const view = buildVoiceView(interaction.guild);
        return interaction.update(view);
    } else if (customId.startsWith('setup_set_high_mgmt_roles') || customId.startsWith('setup_set_exempt_roles') || customId.startsWith('setup_set_audit_approvers') || customId.startsWith('setup_set_leave_role')) {
        const view = buildRoles1View(interaction.guild);
        return interaction.update(view);
    } else if (customId.startsWith('setup_set_citizen_role') || customId.startsWith('setup_set_act_admin_roles') || customId.startsWith('setup_set_support_admin_roles') || customId.startsWith('setup_set_callup_role')) {
        const view = buildRoles2View(interaction.guild);
        return interaction.update(view);
    } else if (customId.startsWith('setup_set_ticket_support_role') || customId.startsWith('setup_set_ticket_high_role') || customId.startsWith('setup_set_interview_waiting_role') || customId.startsWith('setup_set_trial_staff_role')) {
        const view = buildRoles3View(interaction.guild);
        return interaction.update(view);
    } else if (customId.startsWith('setup_set_mute_role') || customId.startsWith('setup_set_perm_ban_role') || customId.startsWith('setup_set_temp_ban_role') || customId.startsWith('setup_set_auto_role')) {
        const view = buildRoles4View(interaction.guild);
        return interaction.update(view);
    }
}

// Handlers for Navigation, Toggles, Modals and Deployment
async function handleSetupButton(interaction) {
    if (!interaction.memberPermissions?.has(PermissionFlagsBits.Administrator)) {
        return interaction.reply({ content: '❌ ليس لديك صلاحية مسؤول.', flags: MessageFlags.Ephemeral });
    }

    const customId = interaction.customId;
    const guild = interaction.guild;

    // 1. Navigation
    if (customId === 'setup_nav_main' || customId === 'setup_refresh') {
        const embed = buildMainEmbed(guild);
        const components = buildMainButtons();
        return interaction.update({ embeds: [embed], components });
    }

    if (customId === 'setup_nav_panels1') {
        const view = buildPanels1View(guild);
        return interaction.update(view);
    }

    if (customId === 'setup_nav_panels2') {
        const view = buildPanels2View(guild);
        return interaction.update(view);
    }

    if (customId === 'setup_nav_logs') {
        const view = buildLogsView(guild);
        return interaction.update(view);
    }

    if (customId === 'setup_nav_logs2') {
        const view = buildLogs2View(guild);
        return interaction.update(view);
    }

    if (customId === 'setup_nav_voice') {
        const view = buildVoiceView(guild);
        return interaction.update(view);
    }

    if (customId === 'setup_nav_roles' || customId === 'setup_nav_roles1') {
        const view = buildRoles1View(guild);
        return interaction.update(view);
    }

    if (customId === 'setup_nav_roles2') {
        const view = buildRoles2View(guild);
        return interaction.update(view);
    }

    if (customId === 'setup_nav_roles3') {
        const view = buildRoles3View(guild);
        return interaction.update(view);
    }

    if (customId === 'setup_nav_roles4') {
        const view = buildRoles4View(guild);
        return interaction.update(view);
    }

    if (customId === 'setup_nav_systems' || customId === 'setup_nav_systems1') {
        const view = buildSystems1View(guild);
        return interaction.update(view);
    }

    if (customId === 'setup_nav_systems2') {
        const view = buildSystems2View(guild);
        return interaction.update(view);
    }

    // 2. Systems Toggle Handlers (Part 1)
    if (customId === 'setup_toggle_activation') {
        const cur = getActivationConfig().ACTIVATION_SYSTEM?.ENABLED ?? false;
        updateConfigFile(activationConfigPath, c => c.replace(/(ACTIVATION_SYSTEM:\s*\{[\s\S]*?ENABLED:\s*)(true|false)/, `$1${!cur}`));
        const view = buildSystems1View(guild);
        return interaction.update(view);
    }

    if (customId === 'setup_toggle_reactivation') {
        const cur = getActivationConfig().REACTIVATION_SYSTEM?.ENABLED ?? false;
        updateConfigFile(activationConfigPath, c => c.replace(/(REACTIVATION_SYSTEM:\s*\{[\s\S]*?ENABLED:\s*)(true|false)/, `$1${!cur}`));
        const view = buildSystems1View(guild);
        return interaction.update(view);
    }

    if (customId === 'setup_toggle_voice_queue') {
        const cur = getVoiceConfig().VOICE_QUEUE?.ENABLED ?? false;
        updateConfigFile(voiceConfigPath, c => c.replace(/(VOICE_QUEUE:\s*\{[\s\S]*?ENABLED:\s*)(true|false)/, `$1${!cur}`));
        const view = buildSystems1View(guild);
        return interaction.update(view);
    }

    if (customId === 'setup_toggle_voice_presence') {
        const cur = getVoiceConfig().PRESENCE_SYSTEM?.ENABLED ?? false;
        updateConfigFile(voiceConfigPath, c => c.replace(/(PRESENCE_SYSTEM:\s*\{[\s\S]*?ENABLED:\s*)(true|false)/, `$1${!cur}`));
        const view = buildSystems1View(guild);
        return interaction.update(view);
    }

    if (customId === 'setup_toggle_callup') {
        const cur = getVoiceConfig().CALLUP_SYSTEM?.ENABLED ?? false;
        updateConfigFile(voiceConfigPath, c => c.replace(/(CALLUP_SYSTEM:\s*\{[\s\S]*?ENABLED:\s*)(true|false)/, `$1${!cur}`));
        const view = buildSystems1View(guild);
        return interaction.update(view);
    }

    if (customId === 'setup_toggle_antinuke') {
        const cur = getProtectionConfig().ANTI_NUKE?.ENABLED ?? false;
        updateConfigFile(protectionConfigPath, c => c.replace(/(ANTI_NUKE:\s*\{[\s\S]*?ENABLED:\s*)(true|false)/, `$1${!cur}`));
        const view = buildSystems1View(guild);
        return interaction.update(view);
    }

    if (customId === 'setup_toggle_snapshot') {
        const cur = getProtectionConfig().PROTECTION_SYSTEM?.ENABLED ?? false;
        updateConfigFile(protectionConfigPath, c => c.replace(/(PROTECTION_SYSTEM:\s*\{[\s\S]*?ENABLED:\s*)(true|false)/, `$1${!cur}`));
        const view = buildSystems1View(guild);
        return interaction.update(view);
    }

    if (customId === 'setup_toggle_automute') {
        const cur = getProtectionConfig().PROTECTION?.ENABLED ?? false;
        updateConfigFile(protectionConfigPath, c => c.replace(/(PROTECTION:\s*\{[\s\S]*?ENABLED:\s*)(true|false)/, `$1${!cur}`));
        const view = buildSystems1View(guild);
        return interaction.update(view);
    }

    if (customId === 'setup_toggle_act_alert') {
        const cur = getActivationConfig().ACTIVATION_SYSTEM?.WAITING_ALERT?.ENABLED ?? false;
        updateConfigFile(activationConfigPath, c => c.replace(/(WAITING_ALERT:\s*\{[\s\S]*?ENABLED:\s*)(true|false)/, `$1${!cur}`));
        const view = buildSystems1View(guild);
        return interaction.update(view);
    }

    if (customId === 'setup_toggle_sup_alert') {
        const cur = getVoiceConfig().VOICE_QUEUE?.WAITING_ALERT?.ENABLED ?? false;
        updateConfigFile(voiceConfigPath, c => c.replace(/(WAITING_ALERT:\s*\{[\s\S]*?ENABLED:\s*)(true|false)/, `$1${!cur}`));
        const view = buildSystems1View(guild);
        return interaction.update(view);
    }

    // 3. Systems Toggle Handlers (Part 2)
    if (customId === 'setup_toggle_welcome') {
        const cur = getWelcomeConfig().ENABLED ?? false;
        updateConfigFile(welcomeConfigPath, c => c.replace(/(\bENABLED:\s*)(true|false)/, `$1${!cur}`));
        const view = buildSystems2View(guild);
        return interaction.update(view);
    }

    if (customId === 'setup_toggle_leave') {
        const cur = getWelcomeConfig().ENABLED_LEAVE ?? false;
        updateConfigFile(welcomeConfigPath, c => c.replace(/(\bENABLED_LEAVE:\s*)(true|false)/, `$1${!cur}`));
        const view = buildSystems2View(guild);
        return interaction.update(view);
    }

    if (customId === 'setup_toggle_welcome_image') {
        const cur = getWelcomeConfig().ENABLE_IMAGE ?? false;
        updateConfigFile(welcomeConfigPath, c => c.replace(/(\bENABLE_IMAGE:\s*)(true|false)/, `$1${!cur}`));
        const view = buildSystems2View(guild);
        return interaction.update(view);
    }

    if (customId === 'setup_toggle_weekly_audit') {
        const cur = getAuditConfig().WEEKLY_AUDIT?.ENABLED ?? false;
        updateConfigFile(auditConfigPath, c => c.replace(/(WEEKLY_AUDIT:\s*\{[\s\S]*?ENABLED:\s*)(true|false)/, `$1${!cur}`));
        const view = buildSystems2View(guild);
        return interaction.update(view);
    }

    if (customId === 'setup_toggle_staff_app') {
        const cur = getStaffConfig().STAFF_APPLICATION?.ENABLED ?? false;
        updateConfigFile(staffConfigPath, c => c.replace(/(STAFF_APPLICATION:\s*\{[\s\S]*?ENABLED:\s*)(true|false)/, `$1${!cur}`));
        const view = buildSystems2View(guild);
        return interaction.update(view);
    }

    // 4. Modals Openers
    if (customId === 'setup_open_modal_systems1') {
        const prConfig = getProtectionConfig();
        const vcConfig = getVoiceConfig();

        const modal = new ModalBuilder().setCustomId('setup_modal_systems1').setTitle('⚙️ تعديل قيم ومعايير الأنظمة (1)');

        const newAccInput = new TextInputBuilder()
            .setCustomId('input_new_account_days')
            .setLabel('حد كشف الحسابات الجديدة بالأيام')
            .setStyle(TextInputStyle.Short)
            .setValue(String(prConfig.SECURITY?.NEW_ACCOUNT_DAYS ?? 30))
            .setRequired(true);

        const muteDurInput = new TextInputBuilder()
            .setCustomId('input_mute_duration')
            .setLabel('مدة الميوت التلقائي بالدقائق')
            .setStyle(TextInputStyle.Short)
            .setValue(String(prConfig.PROTECTION?.MUTE_DURATION_MINUTES ?? 15))
            .setRequired(true);

        const spamInput = new TextInputBuilder()
            .setCustomId('input_spam_threshold')
            .setLabel('حد رسائل السبام في 5 ثوان')
            .setStyle(TextInputStyle.Short)
            .setValue(String(prConfig.ANTI_SPAM?.THRESHOLD ?? 5))
            .setRequired(true);

        const voicePresInput = new TextInputBuilder()
            .setCustomId('input_voice_pres_min')
            .setLabel('دقائق التواجد الصوتي لاحتساب نقطة')
            .setStyle(TextInputStyle.Short)
            .setValue(String(vcConfig.PRESENCE_SYSTEM?.MINUTES_REQUIRED ?? 15))
            .setRequired(true);

        const supAlertInput = new TextInputBuilder()
            .setCustomId('input_sup_alert_min')
            .setLabel('دقائق انتظار الدعم الصوتي قبل التنبيه')
            .setStyle(TextInputStyle.Short)
            .setValue(String(vcConfig.VOICE_QUEUE?.WAITING_ALERT?.WAIT_MINUTES ?? 5))
            .setRequired(true);

        modal.addComponents(
            new ActionRowBuilder().addComponents(newAccInput),
            new ActionRowBuilder().addComponents(muteDurInput),
            new ActionRowBuilder().addComponents(spamInput),
            new ActionRowBuilder().addComponents(voicePresInput),
            new ActionRowBuilder().addComponents(supAlertInput)
        );

        return interaction.showModal(modal);
    }

    if (customId === 'setup_open_modal_systems2') {
        const auConfig = getAuditConfig();
        const stConfig = getStaffConfig();
        const actConfig = getActivationConfig();

        const modal = new ModalBuilder().setCustomId('setup_modal_systems2').setTitle('⚙️ تعديل قيم ومعايير الأنظمة (2)');

        const auditTargetInput = new TextInputBuilder()
            .setCustomId('input_audit_target')
            .setLabel('التارجت الأسبوعي للإدارة بالنقاط')
            .setStyle(TextInputStyle.Short)
            .setValue(String(auConfig.WEEKLY_AUDIT?.WEEKLY_TARGET ?? 30))
            .setRequired(true);

        const auditPenaltyInput = new TextInputBuilder()
            .setCustomId('input_audit_penalty')
            .setLabel('نقاط عقوبة الخصم عند عدم إكمال التارجت')
            .setStyle(TextInputStyle.Short)
            .setValue(String(auConfig.WEEKLY_AUDIT?.PENALTY_DEDUCTION ?? 10))
            .setRequired(true);

        const leaveTaxInput = new TextInputBuilder()
            .setCustomId('input_leave_tax')
            .setLabel('ضريبة الإجازة الأسبوعية بالنقاط')
            .setStyle(TextInputStyle.Short)
            .setValue(String(auConfig.WEEKLY_AUDIT?.LEAVE_TAX ?? 1))
            .setRequired(true);

        const staffAppPtsInput = new TextInputBuilder()
            .setCustomId('input_staff_app_pts')
            .setLabel('نقاط قبول طلب التقديم الإداري')
            .setStyle(TextInputStyle.Short)
            .setValue(String(stConfig.STAFF_APPLICATION?.APPLICATION_POINTS ?? 3))
            .setRequired(true);

        const actWaitMinInput = new TextInputBuilder()
            .setCustomId('input_act_wait_min')
            .setLabel('دقائق انتظار التفعيل قبل إرسال التنبيه')
            .setStyle(TextInputStyle.Short)
            .setValue(String(actConfig.ACTIVATION_SYSTEM?.WAITING_ALERT?.WAIT_MINUTES ?? 5))
            .setRequired(true);

        modal.addComponents(
            new ActionRowBuilder().addComponents(auditTargetInput),
            new ActionRowBuilder().addComponents(auditPenaltyInput),
            new ActionRowBuilder().addComponents(leaveTaxInput),
            new ActionRowBuilder().addComponents(staffAppPtsInput),
            new ActionRowBuilder().addComponents(actWaitMinInput)
        );

        return interaction.showModal(modal);
    }

    // 5. Deploy All Panels
    if (customId === 'setup_deploy_all') {
        await interaction.deferReply({ flags: MessageFlags.Ephemeral });
        const results = [];

        // 1. Admin Actions Dashboard
        try {
            const chConfig = getChannelsConfig();
            const adminChId = chConfig.CHANNELS?.ADMIN_DASHBOARD_CHANNEL;
            if (adminChId) {
                const adminCh = guild.channels.cache.get(adminChId);
                if (adminCh) {
                    const { sendAdminActionsDashboard } = require('../systems/dashboardActionsSystem');
                    if (sendAdminActionsDashboard) {
                        await sendAdminActionsDashboard(interaction.client);
                        results.push('✅ لوحة الإجراءات الإدارية: تم النشر / التحديث');
                    }
                } else {
                    results.push('⚠️ لوحة الإجراءات الإدارية: لم يتم العثور على القناة المحددة');
                }
            }
        } catch (err) {
            results.push(`❌ لوحة الإجراءات الإدارية: ${err.message}`);
        }

        // 2. Tickets Panel
        try {
            const chConfig = getChannelsConfig();
            const ticketsChId = chConfig.CHANNELS?.TICKETS_PANEL || chConfig.CHANNELS?.TICKET_PANEL;
            if (ticketsChId) {
                const ticketsCh = guild.channels.cache.get(ticketsChId);
                if (ticketsCh) {
                    const ticketConfig = require('../config/ticket.config.js');
                    const { StringSelectMenuBuilder } = require('discord.js');
                    const embed = new EmbedBuilder()
                        .setTitle(ticketConfig.PANEL_EMBED.TITLE)
                        .setDescription(ticketConfig.PANEL_EMBED.DESCRIPTION)
                        .setColor(ticketConfig.PANEL_EMBED.COLOR);
                    if (ticketConfig.PANEL_EMBED.IMAGE) embed.setImage(ticketConfig.PANEL_EMBED.IMAGE);

                    const select = new StringSelectMenuBuilder()
                        .setCustomId('select_ticket')
                        .setPlaceholder(ticketConfig.SELECT_MENU.PLACEHOLDER)
                        .addOptions(ticketConfig.CATEGORIES.map(cat => ({
                            label: cat.label,
                            value: cat.value,
                            description: cat.description,
                            emoji: cat.emoji
                        })));
                    const row = new ActionRowBuilder().addComponents(select);
                    await ticketsCh.send({ embeds: [embed], components: [row] });
                    results.push('✅ لوحة التذاكر: تم إرسالها بنجاح');
                } else {
                    results.push('⚠️ لوحة التذاكر: لم يتم العثور على القناة المحددة');
                }
            }
        } catch (err) {
            results.push(`❌ لوحة التذاكر: ${err.message}`);
        }

        // 3. Suggestions Panel
        try {
            const chConfig = getChannelsConfig();
            const suggestChId = chConfig.CHANNELS?.SUGGESTIONS_CHANNEL;
            if (suggestChId) {
                const suggestCh = guild.channels.cache.get(suggestChId);
                if (suggestCh) {
                    const embed = new EmbedBuilder()
                        .setTitle('💡 صندوق الاقتراحات والتطوير')
                        .setDescription('لتقديم اقتراح جديد لتطوير السيرفر، يرجى الضغط على الزر أدناه وكتابة تفاصيل اقتراحك.')
                        .setColor('#5C623C');
                    const row = new ActionRowBuilder().addComponents(
                        new ButtonBuilder()
                            .setCustomId('suggest_create')
                            .setLabel('تقديم اقتراح جديد')
                            .setEmoji('💡')
                            .setStyle(ButtonStyle.Primary)
                    );
                    await suggestCh.send({ embeds: [embed], components: [row] });
                    results.push('✅ لوحة الاقتراحات: تم إرسالها بنجاح');
                } else {
                    results.push('⚠️ لوحة الاقتراحات: لم يتم العثور على القناة المحددة');
                }
            }
        } catch (err) {
            results.push(`❌ لوحة الاقتراحات: ${err.message}`);
        }

        // 4. Staff Application Panel
        try {
            const stConfig = getStaffConfig();
            const appChId = stConfig.STAFF_APPLICATION?.APPLICATIONS_CHANNEL_ID;
            if (appChId) {
                const appCh = guild.channels.cache.get(appChId);
                if (appCh) {
                    const embed = new EmbedBuilder()
                        .setTitle('📝 نموذج التقديم على الإدارة')
                        .setDescription('اضغط على الزر أدناه لفتح نموذج التقديم للانضمام إلى طاقم الإدارة.')
                        .setColor('#5C623C');
                    const row = new ActionRowBuilder().addComponents(
                        new ButtonBuilder()
                            .setCustomId('staff_apply_btn')
                            .setLabel('تقديم طلب إدارة')
                            .setEmoji('📝')
                            .setStyle(ButtonStyle.Success)
                    );
                    await appCh.send({ embeds: [embed], components: [row] });
                    results.push('✅ لوحة التقديم الإداري: تم إرسالها بنجاح');
                } else {
                    results.push('⚠️ لوحة التقديم الإداري: لم يتم العثور على القناة المحددة');
                }
            }
        } catch (err) {
            results.push(`❌ لوحة التقديم الإداري: ${err.message}`);
        }

        // 5. HR Panel
        try {
            const chConfig = getChannelsConfig();
            const hrChId = chConfig.CHANNELS?.VACATION_REQUESTS_CHANNEL;
            if (hrChId) {
                const hrCh = guild.channels.cache.get(hrChId);
                if (hrCh) {
                    const config = require('../config/config.js');
                    const hrPanel = config.HR_DASHBOARD;
                    const embed = new EmbedBuilder()
                        .setTitle(hrPanel.EMBED.TITLE)
                        .setDescription(hrPanel.EMBED.DESCRIPTION)
                        .setColor(hrPanel.EMBED.COLOR);
                    if (hrPanel.EMBED.IMAGE) embed.setImage(hrPanel.EMBED.IMAGE);

                    const buttons = Object.values(hrPanel.BUTTONS).map(b =>
                        new ButtonBuilder()
                            .setCustomId(b.CUSTOM_ID)
                            .setLabel(b.LABEL)
                            .setEmoji(b.EMOJI)
                            .setStyle(ButtonStyle[b.STYLE] || ButtonStyle.Primary)
                    );
                    const row = new ActionRowBuilder().addComponents(buttons);
                    await hrCh.send({ embeds: [embed], components: [row] });
                    results.push('✅ لوحة الموارد البشرية HR: تم إرسالها بنجاح');
                } else {
                    results.push('⚠️ لوحة الموارد البشرية HR: لم يتم العثور على القناة المحددة');
                }
            }
        } catch (err) {
            results.push(`❌ لوحة الموارد البشرية HR: ${err.message}`);
        }

        // 6. Activation Panel
        try {
            const actConfig = getActivationConfig();
            const actChId = actConfig.ACTIVATION_SYSTEM?.QUEUE_PANEL_CHANNEL_ID;
            if (actChId) {
                const actCh = guild.channels.cache.get(actChId);
                if (actCh) {
                    const embed = new EmbedBuilder()
                        .setTitle('🎙️ لوحة تفعيل الأعضاء')
                        .setDescription('اضغط على الزر أدناه لبدء عملية التفعيل الصوتي أو كتابة البيانات المطلوبة.')
                        .setColor('#5C623C');
                    const row = new ActionRowBuilder().addComponents(
                        new ButtonBuilder()
                            .setCustomId('apply_activation')
                            .setLabel('طلب تفعيل')
                            .setEmoji('🎙️')
                            .setStyle(ButtonStyle.Primary)
                    );
                    await actCh.send({ embeds: [embed], components: [row] });
                    results.push('✅ لوحة التفعيل المباشرة: تم إرسالها بنجاح');
                } else {
                    results.push('⚠️ لوحة التفعيل المباشرة: لم يتم العثور على القناة المحددة');
                }
            }
        } catch (err) {
            results.push(`❌ لوحة التفعيل المباشرة: ${err.message}`);
        }

        // 7. Staff Dashboard Channel Panel
        try {
            const chConfig = getChannelsConfig();
            const staffDashChId = chConfig.CHANNELS?.STAFF_DASHBOARD_CHANNEL;
            if (staffDashChId) {
                const staffDashCh = guild.channels.cache.get(staffDashChId);
                if (staffDashCh) {
                    const { sendStaffFeaturesDashboard } = require('../systems/dashboardActionsSystem');
                    if (sendStaffFeaturesDashboard) {
                        await sendStaffFeaturesDashboard(interaction.client);
                        results.push('✅ لوحة خواص البوت الإدارية: تم النشر / التحديث');
                    }
                } else {
                    results.push('⚠️ لوحة خواص البوت الإدارية: لم يتم العثور على القناة المحددة');
                }
            }
        } catch (err) {
            results.push(`❌ لوحة خواص البوت الإدارية: ${err.message}`);
        }

        const reportEmbed = new EmbedBuilder()
            .setTitle('🚀 تقرير نشر وتحديث اللوحات')
            .setColor('#5C623C')
            .setDescription(results.join('\n'))
            .setTimestamp();

        return interaction.editReply({ embeds: [reportEmbed] });
    }
}

// Handlers for Setup Modals Submission
async function handleSetupModal(interaction) {
    if (!interaction.memberPermissions?.has(PermissionFlagsBits.Administrator)) {
        return interaction.reply({ content: '❌ ليس لديك صلاحية مسؤول.', flags: MessageFlags.Ephemeral });
    }

    const customId = interaction.customId;
    const guild = interaction.guild;

    if (customId === 'setup_modal_systems1') {
        const newAccDays = parseInt(interaction.fields.getTextInputValue('input_new_account_days'), 10) || 30;
        const muteDurMin = parseInt(interaction.fields.getTextInputValue('input_mute_duration'), 10) || 15;
        const spamThresh = parseInt(interaction.fields.getTextInputValue('input_spam_threshold'), 10) || 5;
        const voicePresMin = parseInt(interaction.fields.getTextInputValue('input_voice_pres_min'), 10) || 15;
        const supAlertMin = parseInt(interaction.fields.getTextInputValue('input_sup_alert_min'), 10) || 5;

        updateConfigFile(protectionConfigPath, c => {
            let updated = c.replace(/(NEW_ACCOUNT_DAYS:\s*)\d+/, `$1${newAccDays}`);
            updated = updated.replace(/(MUTE_DURATION_MINUTES:\s*)\d+/, `$1${muteDurMin}`);
            updated = updated.replace(/(THRESHOLD:\s*)\d+/, `$1${spamThresh}`);
            return updated;
        });

        updateConfigFile(voiceConfigPath, c => {
            let updated = c.replace(/(MINUTES_REQUIRED:\s*)\d+/, `$1${voicePresMin}`);
            updated = updated.replace(/(WAITING_ALERT:\s*\{[\s\S]*?WAIT_MINUTES:\s*)\d+/, `$1${supAlertMin}`);
            return updated;
        });

        const view = buildSystems1View(guild);
        return interaction.update(view);
    }

    if (customId === 'setup_modal_systems2') {
        const auditTarget = parseInt(interaction.fields.getTextInputValue('input_audit_target'), 10) || 30;
        const auditPenalty = parseInt(interaction.fields.getTextInputValue('input_audit_penalty'), 10) || 10;
        const leaveTax = parseInt(interaction.fields.getTextInputValue('input_leave_tax'), 10) || 1;
        const staffAppPts = parseInt(interaction.fields.getTextInputValue('input_staff_app_pts'), 10) || 3;
        const actWaitMin = parseInt(interaction.fields.getTextInputValue('input_act_wait_min'), 10) || 5;

        updateConfigFile(auditConfigPath, c => {
            let updated = c.replace(/(WEEKLY_TARGET:\s*)\d+/, `$1${auditTarget}`);
            updated = updated.replace(/(PENALTY_DEDUCTION:\s*)\d+/, `$1${auditPenalty}`);
            updated = updated.replace(/(LEAVE_TAX:\s*)\d+/, `$1${leaveTax}`);
            return updated;
        });

        updateConfigFile(staffConfigPath, c => {
            return c.replace(/(APPLICATION_POINTS:\s*)\d+/, `$1${staffAppPts}`);
        });

        updateConfigFile(activationConfigPath, c => {
            return c.replace(/(WAITING_ALERT:\s*\{[\s\S]*?WAIT_MINUTES:\s*)\d+/, `$1${actWaitMin}`);
        });

        const view = buildSystems2View(guild);
        return interaction.update(view);
    }
}

module.exports = {
    data: new SlashCommandBuilder()
        .setName('setup')
        .setDescription('🛠️ لوحة إعداد وربط قنوات ورتب وتشغيل أنظمة البوت الشاملة')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

    async execute(interaction) {
        if (!interaction.memberPermissions?.has(PermissionFlagsBits.Administrator)) {
            return interaction.reply({ content: '❌ هذا الأمر مخصص للمسؤولين فقط.', flags: MessageFlags.Ephemeral });
        }

        const embed = buildMainEmbed(interaction.guild);
        const components = buildMainButtons();

        await interaction.reply({
            embeds: [embed],
            components,
            flags: MessageFlags.Ephemeral
        });
    },

    handleSetupButton,
    handleSetupSelect,
    handleSetupModal
};
