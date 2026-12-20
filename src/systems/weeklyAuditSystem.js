const cron = require('node-cron');
const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, MessageFlags } = require('discord.js');
const fs = require('fs');
const path = require('path');
const auditConfig = require('../config/audit.config.js');
const channelsConfig = require('../config/channels.config.js');
const staffConfig = require('../config/staffManagement.config.js');
const { getPool, getPointSummary, getUserWarningsFromDatabase } = require('../database/initDatabase');
const { warnUser } = require('./warningSystem');

const pointsFile = path.join(__dirname, '..', '..', 'staff_points.json');
const exemptionsFile = path.join(__dirname, '..', '..', 'audit_exemptions.json');

function loadJson(file, def = {}) {
    try {
        if (!fs.existsSync(file)) return def;
        return JSON.parse(fs.readFileSync(file, 'utf8'));
    } catch (e) {
        return def;
    }
}

function saveJson(file, data) {
    try {
        fs.writeFileSync(file, JSON.stringify(data, null, 2), 'utf8');
    } catch (e) {}
}

/**
 * دالة إنشاء شريط التقدم الجمالي
 */
function createProgressBar(current, target, length = 8) {
    if (!target || target <= 0) return '`[▓▓▓▓▓▓▓▓]` 100%';
    const pct = Math.min(Math.max(current / target, 0), 1);
    const filled = Math.round(length * pct);
    const empty = length - filled;
    const bar = '▓'.repeat(filled) + '░'.repeat(empty);
    const displayPct = Math.round((current / target) * 100);
    return `\`[${bar}]\` **${displayPct}%**`;
}

/**
 * نظام إدارة الاستثناءات (Exemptions)
 */
async function getExemptRoles() {
    const configRoles = (auditConfig.AUDIT_EXEMPTION?.EXEMPT_ROLES || auditConfig.WEEKLY_AUDIT?.EXEMPT_ROLES || []).map(rId => ({
        role_id: rId,
        role_name: 'Config Role',
        added_by: null,
        isConfigRole: true
    }));

    const data = loadJson(exemptionsFile, { roles: {}, users: {} });
    const localRoles = Object.entries(data.roles || {}).map(([id, info]) => ({
        role_id: id,
        role_name: info.name || id,
        added_by: info.addedBy || null,
        isConfigRole: false
    }));

    const map = new Map();
    [...configRoles, ...localRoles].forEach(r => map.set(r.role_id, r));
    return Array.from(map.values());
}

async function getExemptUsers() {
    const data = loadJson(exemptionsFile, { roles: {}, users: {} });
    return Object.entries(data.users || {}).map(([id, info]) => ({
        user_id: id,
        user_name: info.name || id,
        added_by: info.addedBy || null
    }));
}

async function addExemptRole(roleId, roleName, addedBy) {
    const data = loadJson(exemptionsFile, { roles: {}, users: {} });
    if (!data.roles) data.roles = {};
    data.roles[roleId] = { name: roleName, addedBy, createdAt: Date.now() };
    saveJson(exemptionsFile, data);
    return { success: true, message: 'تمت إضافة الرتبة للاستثناء بنجاح.' };
}

async function removeExemptRole(roleId) {
    const data = loadJson(exemptionsFile, { roles: {}, users: {} });
    if (!data.roles || !data.roles[roleId]) {
        return { success: false, message: 'الرتبة ليست مضافة في قائمة الاستثناءات.' };
    }
    delete data.roles[roleId];
    saveJson(exemptionsFile, data);
    return { success: true, message: 'تمت إزالة الرتبة من الاستثناء بنجاح.' };
}

async function addExemptUser(userId, userName, addedBy) {
    const data = loadJson(exemptionsFile, { roles: {}, users: {} });
    if (!data.users) data.users = {};
    data.users[userId] = { name: userName, addedBy, createdAt: Date.now() };
    saveJson(exemptionsFile, data);
    return { success: true, message: 'تمت إضافة المستخدم للاستثناء بنجاح.' };
}

async function removeExemptUser(userId) {
    const data = loadJson(exemptionsFile, { roles: {}, users: {} });
    if (!data.users || !data.users[userId]) {
        return { success: false, message: 'المستخدم ليس مضافاً في قائمة الاستثناءات.' };
    }
    delete data.users[userId];
    saveJson(exemptionsFile, data);
    return { success: true, message: 'تمت إزالة المستخدم من الاستثناء بنجاح.' };
}

/**
 * فحص هل العضو يملك صلاحية اعتماد لوحة المحاسبة
 */
function canApproveAudit(member) {
    if (!member) return false;
    if (member.permissions.has('Administrator')) return true;
    const approvalRoles = auditConfig.WEEKLY_AUDIT?.DASHBOARD_APPROVAL_ROLE_ID || [];
    return approvalRoles.some(rId => member.roles.cache.has(rId));
}

/**
 * جلب الرتبة الإدارية الأساسية والهدف الأسبوعي المخصص لكل إداري
 */
function getMemberPrimaryRank(member) {
    const hierarchy = staffConfig.STAFF_MANAGEMENT?.RANKS_HIERARCHY || [];
    for (const rank of hierarchy) {
        if (rank.roleId && member.roles.cache.has(rank.roleId)) {
            return rank;
        }
    }
    return null;
}

/**
 * بناء إحصائيات وتدقيق الطاقم الإداري بالكامل
 */
async function buildAuditStats(guild) {
    const auditCfg = auditConfig.WEEKLY_AUDIT || {};
    const leaveRoleId = auditCfg.LEAVE_ROLE_ID || 'YOUR_DISCORD_ID'; // Role: Out of Service
    const ignoredRanks = new Set(staffConfig.STAFF_MANAGEMENT?.IGNORED_ROLES || []);

    const [exemptRolesList, exemptUsersList] = await Promise.all([getExemptRoles(), getExemptUsers()]);
    const exemptRoleIds = new Set(exemptRolesList.map(r => r.role_id));
    const exemptUserIds = new Set(exemptUsersList.map(u => u.user_id));

    await guild.members.fetch().catch(() => {});

    const localPoints = loadJson(pointsFile, {});

    // جلب بيانات النقاط والتحذيرات من قاعدة البيانات
    const pool = getPool();
    const dbPointSummary = {};
    const dbStrikesMap = {};

    if (pool) {
        try {
            const [pointRows] = await pool.query(
                `SELECT user_id, 
                        COALESCE(SUM(amount), 0) AS total,
                        COALESCE(SUM(CASE WHEN created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY) THEN amount ELSE 0 END), 0) AS weekly
                 FROM point_history WHERE guild_id = ? GROUP BY user_id`,
                [guild.id]
            );
            if (pointRows) {
                pointRows.forEach(r => {
                    dbPointSummary[r.user_id] = { total: Number(r.total || 0), weekly: Number(r.weekly || 0) };
                });
            }

            const [warnRows] = await pool.query(
                `SELECT user_id, COUNT(*) AS strikes FROM user_warnings WHERE guild_id = ? AND is_active = TRUE GROUP BY user_id`,
                [guild.id]
            );
            if (warnRows) {
                warnRows.forEach(r => {
                    dbStrikesMap[r.user_id] = Number(r.strikes || 0);
                });
            }
        } catch (e) {
            console.error('[AUDIT DB ERROR]', e.message);
        }
    }

    const criticalUnderperformers = []; // نقاط 0 أو أقل من 25% (حرج جداً)
    const underperformers = [];         // دون الهدف (25% إلى 99%)
    const achieved = [];               // حققوا الهدف (100% إلى 149%)
    const topPerformers = [];          // أداء استثنائي (150% فأكثر)
    const onLeave = [];                // مجازين رسمياً
    const exempt = [];                 // مستثنين
    const noTargetRequired = [];       // رتب لا تتطلب نقاط أسبوعية

    for (const member of guild.members.cache.values()) {
        if (member.user.bot) continue;

        const rankInfo = getMemberPrimaryRank(member);
        if (!rankInfo) continue; // ليس إدارياً أو لا يملك رتبة إدارية معتمدة

        const userId = member.id;
        const ptsData = dbPointSummary[userId] || { total: localPoints[userId] || 0, weekly: localPoints[userId] || 0 };
        const weekly = ptsData.weekly;
        const total = ptsData.total;
        const strikes = dbStrikesMap[userId] || 0;
        const target = rankInfo.weeklyTarget || 0;

        const staffData = {
            member,
            userId,
            username: member.user.username,
            displayName: member.displayName || member.user.username,
            rankName: rankInfo.name,
            roleId: rankInfo.roleId,
            weekly,
            total,
            target,
            strikes,
            percentage: target > 0 ? Math.round((weekly / target) * 100) : 100
        };

        // 1. فحص الإجازة الرسمية
        if (leaveRoleId && member.roles.cache.has(leaveRoleId)) {
            onLeave.push(staffData);
            continue;
        }

        // 2. فحص الاستثناء
        if (exemptUserIds.has(userId) || member.roles.cache.some(r => exemptRoleIds.has(r.id)) || ignoredRanks.has(rankInfo.roleId)) {
            exempt.push(staffData);
            continue;
        }

        // 3. فحص الرتب التي لا تتطلب نقاط أسبوعية (مثل Support أو الرتب العليا المعفية)
        if (target <= 0) {
            noTargetRequired.push(staffData);
            continue;
        }

        // 4. تصنيف الأداء والمحاسبة
        if (weekly <= 0 || staffData.percentage < 25) {
            criticalUnderperformers.push(staffData);
        } else if (weekly < target) {
            underperformers.push(staffData);
        } else if (staffData.percentage >= 150) {
            topPerformers.push(staffData);
        } else {
            achieved.push(staffData);
        }
    }

    // ترتيب المقصرين من الأقل نقاطاً إلى الأعلى
    criticalUnderperformers.sort((a, b) => a.weekly - b.weekly || a.total - b.total);
    underperformers.sort((a, b) => a.percentage - b.percentage);

    // ترتيب المتميزين من الأكثر نقاطاً
    topPerformers.sort((a, b) => b.weekly - a.weekly);
    achieved.sort((a, b) => b.weekly - a.weekly);

    const totalEvaluated = criticalUnderperformers.length + underperformers.length + achieved.length + topPerformers.length;
    const totalSuccessful = achieved.length + topPerformers.length;
    const commitmentRate = totalEvaluated > 0 ? Math.round((totalSuccessful / totalEvaluated) * 100) : 100;

    return {
        totalEvaluated,
        commitmentRate,
        criticalUnderperformers,
        underperformers,
        achieved,
        topPerformers,
        onLeave,
        exempt,
        noTargetRequired
    };
}

/**
 * بناء لوحة التدقيق والمحاسبة الفخمة
 */
async function buildAuditDashboard(guild) {
    const stats = await buildAuditStats(guild);
    const allUnderperformers = [...stats.criticalUnderperformers, ...stats.underperformers];

    const commitmentBar = createProgressBar(stats.totalEvaluated > 0 ? (stats.achieved.length + stats.topPerformers.length) : 1, stats.totalEvaluated || 1, 10);

    const embed = new EmbedBuilder()
        .setColor(allUnderperformers.length > 0 ? '#E74C3C' : '#2ECC71')
        .setAuthor({
            name: `${guild.name} • الإدارة العليا وStaff Management`,
            iconURL: guild.iconURL({ dynamic: true }) || undefined
        })
        .setTitle('⚖️ لوحة التدقيق والمحاسبة الإدارية الشاملة')
        .setDescription(
            `### 📈 مؤشر الالتزام الإداري العام\n` +
            `> ${commitmentBar} • **(${stats.achieved.length + stats.topPerformers.length}/${stats.totalEvaluated} إداري ملتزم)**\n\n` +
            `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n` +
            `📊 **ملخص أداء الطاقم الخاضع للتقييم:**\n` +
            `• 🚨 **المستحقون للمحاسبة الفورية (حرج):** \`${stats.criticalUnderperformers.length}\` إداري\n` +
            `• ⚠️ **المقصرون دون الهدف المطلوب:** \`${stats.underperformers.length}\` إداري\n` +
            `• 🟢 **الملتزمون بالهدف الأسبوعي:** \`${stats.achieved.length}\` إداري\n` +
            `• ⭐ **فرسان الأسبوع (أداء استثنائي):** \`${stats.topPerformers.length}\` إداري\n` +
            `• 🌴 **المجازون رسمياً:** \`${stats.onLeave.length}\` | 🛡️ **المستثنون:** \`${stats.exempt.length}\`\n\n` +
            `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`
        );

    // 🚨 تفصيل المقصرين والمستحقين للمحاسبة
    if (allUnderperformers.length > 0) {
        const lines = allUnderperformers.slice(0, 10).map((s, idx) => {
            const isCrit = s.weekly <= 0 || s.percentage < 25;
            const icon = isCrit ? '🔴' : '🟠';
            const statusTag = isCrit ? '`[حرج جداً - صفر نقاط]`' : '`[دون التارجت]`';
            const pBar = createProgressBar(s.weekly, s.target, 5);
            const recommendation = isCrit ? '⚠️ **يوصى بإنذار إداري أو تنزيل**' : '📋 **يوصى بلفت نظر**';

            return (
                `**#${idx + 1}** ${icon} <@${s.userId}> • **${s.rankName}** ${statusTag}\n` +
                `└ 📊 النقاط: \`${s.weekly}/${s.target}\` ${pBar} • الإجمالي: \`${s.total}\` • الإنذارات: \`${s.strikes}\`\n` +
                `└ ⚖️ **القرار:** ${recommendation}`
            );
        }).join('\n\n');

        const remainingCount = allUnderperformers.length - 10;
        embed.addFields({
            name: `🚨 قائمة غير الملتزمين والمستحقين للمحاسبة (${allUnderperformers.length})`,
            value: lines + (remainingCount > 0 ? `\n\n*...يوجد ${remainingCount} إداري آخر غير ملتزم (اضغط زر "كشف المقصرين" بالأسفل لرؤيتهم جميعاً).*` : ''),
            inline: false
        });
    } else {
        embed.addFields({
            name: '🌟 التزام إداري مثالي',
            value: '✅ **ما شاء الله! جميع الإداريين حققوا الأهداف الأسبوعية المطلوبة لرتبهم بنسبة 100%!**',
            inline: false
        });
    }

    // ⭐ قائمة فرسان الأسبوع (Top Performers)
    if (stats.topPerformers.length > 0 || stats.achieved.length > 0) {
        const topList = [...stats.topPerformers, ...stats.achieved].slice(0, 4).map((s, idx) => {
            const medal = idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : '🎖️';
            return `${medal} <@${s.userId}> • **${s.rankName}** — \`${s.weekly}/${s.target}\` نقطة (${s.percentage}%) ⭐`;
        }).join('\n');

        embed.addFields({
            name: '🌟 لوحة شرف المتميزين والمتصدرين',
            value: topList,
            inline: false
        });
    }

    embed.setFooter({ text: `${guild.name} • نظام التدقيق والمحاسبة الإدارية العالمية` });
    embed.setTimestamp();

    // أزرار التحكم الفخمة
    const row1 = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
            .setCustomId('audit_warn_critical')
            .setLabel('🚨 محاسبة وإنذار المقصرين فوراً')
            .setStyle(ButtonStyle.Danger)
            .setDisabled(stats.criticalUnderperformers.length === 0),
        new ButtonBuilder()
            .setCustomId('audit_midweek_notify')
            .setLabel('📢 إرسال تنبيه في الخاص للمقصرين')
            .setStyle(ButtonStyle.Primary)
            .setDisabled(allUnderperformers.length === 0),
        new ButtonBuilder()
            .setCustomId('audit_export_list')
            .setLabel('📋 كشف المقصرين الكامل')
            .setStyle(ButtonStyle.Secondary)
            .setDisabled(allUnderperformers.length === 0)
    );

    const row2 = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
            .setCustomId('audit_refresh')
            .setLabel('🔄 تحديث فوري')
            .setStyle(ButtonStyle.Primary),
        new ButtonBuilder()
            .setCustomId('audit_dashboard_approve')
            .setLabel('✅ اعتماد المحاسبة وبدء أسبوع جديد')
            .setStyle(ButtonStyle.Success),
        new ButtonBuilder()
            .setCustomId('audit_dashboard_cancel')
            .setLabel('❌ إلغاء اللوحة')
            .setStyle(ButtonStyle.Secondary)
    );

    return { embeds: [embed], components: [row1, row2], stats };
}

const auditStateFile = path.join(__dirname, '..', '..', 'audit_state.json');

/**
 * تحديث لوحة التدقيق والمحاسبة تلقائياً بالبيانات الحية
 */
async function updateAuditDashboard(client) {
    if (!client || !client.guilds?.cache) return;
    const guild = client.guilds.cache.first();
    if (!guild) return;

    const channelId = channelsConfig.CHANNELS?.WEEKLY_AUDIT_APPROVAL_CHANNEL || "YOUR_DISCORD_ID";
    const channel = client.channels.cache.get(channelId) || await client.channels.fetch(channelId).catch(() => null);
    if (!channel || !channel.isTextBased()) return;

    try {
        const state = loadJson(auditStateFile, {});
        let message = null;

        if (state.messageId) {
            message = await channel.messages.fetch(state.messageId).catch(() => null);
        }

        if (!message) {
            const recent = await channel.messages.fetch({ limit: 15 }).catch(() => null);
            if (recent) {
                message = recent.find(m => m.author.id === client.user?.id && m.components?.some(row => row.components?.some(btn => btn.customId?.startsWith('audit_'))));
            }
        }

        if (!message) return;

        // التحقق أن الرسالة ما زالت نشطة
        const isClosed = message.embeds[0]?.title?.includes('تم اعتماد') || message.embeds[0]?.title?.includes('تم إلغاء');
        if (isClosed) return;

        const dashboard = await buildAuditDashboard(guild);
        await message.edit({ embeds: dashboard.embeds, components: dashboard.components }).catch(() => {});
        saveJson(auditStateFile, { messageId: message.id, channelId: channel.id, lastUpdated: Date.now() });
    } catch (e) {
        console.error('[AUDIT AUTO UPDATE ERROR]', e.message);
    }
}

/**
 * إرسال لوحة التدقيق والمحاسبة إلى روم الاعتماد
 */
async function sendAuditDashboard(client, targetChannel = null) {
    const guild = client.guilds.cache.first();
    if (!guild) return { success: false, message: '❌ السيرفر غير متصل.' };

    const channelId = targetChannel?.id 
        || channelsConfig.CHANNELS?.WEEKLY_AUDIT_APPROVAL_CHANNEL
        || "YOUR_DISCORD_ID"; // Channel: #audit-logs-channel [Text]

    const channel = targetChannel || client.channels.cache.get(channelId);
    if (!channel) return { success: false, message: `❌ لم يتم العثور على روم المحاسبة (${channelId}).` };

    const dashboard = await buildAuditDashboard(guild);
    const sentMsg = await channel.send({ embeds: dashboard.embeds, components: dashboard.components });
    saveJson(auditStateFile, { messageId: sentMsg.id, channelId: channel.id, lastUpdated: Date.now() });

    return { success: true, message: `✅ تم إرسال لوحة التدقيق والمحاسبة بنجاح إلى <#${channel.id}> وتفعيل التحديث التلقائي الحي.` };
}

async function runManualAudit(client) {
    return await sendAuditDashboard(client);
}

/**
 * تصفير النقاط الأسبوعية لكافة الإداريين
 */
async function resetWeeklyPoints() {
    const pool = getPool();
    if (pool) {
        try {
            await pool.query('UPDATE staff_profiles SET weekly_points = 0');
        } catch (e) {}
    }
    console.log('🔄 [WEEKLY AUDIT] Weekly points reset for all staff.');
}

/**
 * معالجة أزرار لوحة المحاسبة والتدقيق
 */
async function handleAuditDashboardInteraction(interaction) {
    const customId = interaction.customId;

    if (!canApproveAudit(interaction.member)) {
        return interaction.reply({
            content: '⛔ **ليس لديك الصلاحية لاستخدام أزرار لوحة المحاسبة والتدقيق الإداري!**',
            ephemeral: true
        });
    }

    // 🔄 تحديث فوري للوحة
    if (customId === 'audit_refresh') {
        await interaction.deferUpdate();
        await updateAuditDashboard(interaction.client);
        return;
    }

    // 🚨 1. محاسبة وإنذار المقصرين فوراً
    if (customId === 'audit_warn_critical') {
        await interaction.deferReply({ ephemeral: true });

        const stats = await buildAuditStats(interaction.guild);
        const targets = stats.criticalUnderperformers;

        if (targets.length === 0) {
            return interaction.editReply({ content: '✅ لا يوجد إداريون بحالة حرجة حالياً.' });
        }

        let warnedCount = 0;
        const results = [];

        for (const staff of targets) {
            try {
                const reason = `التقصير الشديد في الأداء الأسبوعي (تحقيق ${staff.weekly} من أصل ${staff.target} نقطة)`;
                const res = await warnUser(staff.member, reason, interaction.user, interaction.guild);
                if (res?.success !== false) {
                    warnedCount++;
                    results.push(`• <@${staff.userId}> — **${staff.rankName}** (\`${staff.weekly}/${staff.target}\` نقطة) ✅`);
                }
            } catch (err) {
                console.error(`[AUDIT AUTO WARN ERROR ${staff.userId}]`, err);
            }
        }

        const logEmbed = new EmbedBuilder()
            .setTitle('🚨 تنفيذ محاسبة وإنذار المقصرين أسبوعياً')
            .setColor('#E74C3C')
            .setDescription(
                `👮 **المسؤول المنفذ:** <@${interaction.user.id}>\n` +
                `👥 **عدد الإداريين الذين تمت محاسبتهم:** \`${warnedCount}\` إداري\n\n` +
                `📋 **التفاصيل:**\n${results.slice(0, 20).join('\n')}`
            )
            .setTimestamp();

        // إرسال اللوق لروم التحذيرات وروم المحاسبة
        const warnLogId = auditConfig.WEEKLY_AUDIT?.LOG_CHANNEL_ID || "YOUR_DISCORD_ID";
        const warnLogChannel = interaction.guild.channels.cache.get(warnLogId);
        if (warnLogChannel) await warnLogChannel.send({ embeds: [logEmbed] }).catch(() => {});

        // تحديث اللوحة بالبيانات الجديدة
        await updateAuditDashboard(interaction.client);

        return interaction.editReply({
            content: `✅ **تم توجيه إنذارات إدارية بنجاح لـ (${warnedCount}) إداري مقصر وتوثيقها في السجلات!**\n\n${results.slice(0, 15).join('\n')}`
        });
    }

    // 📢 2. إرسال تنبيه في الخاص للمقصرين
    if (customId === 'audit_midweek_notify') {
        await interaction.deferReply({ ephemeral: true });

        const stats = await buildAuditStats(interaction.guild);
        const allUnder = [...stats.criticalUnderperformers, ...stats.underperformers];
        let sentCount = 0;

        for (const staff of allUnder) {
            try {
                const remaining = Math.max(staff.target - staff.weekly, 0);
                const pBar = createProgressBar(staff.weekly, staff.target, 8);

                const dmEmbed = new EmbedBuilder()
                    .setAuthor({
                        name: `${interaction.guild.name} • إدارة الطاقم الإداري`,
                        iconURL: interaction.guild.iconURL({ dynamic: true }) ?? undefined
                    })
                    .setTitle('⚠️ إشعار متابعة أداء إداري | Staff Performance Notice')
                    .setColor('#E67E22')
                    .setDescription(
                        `مرحباً <@${staff.userId}>،\n\n` +
                        `نود إشعارك بأن أداءك ونقاطك الحالية **دون الهدف الأسبوعي المطلوب** لرتبتك (**${staff.rankName}**).\n\n` +
                        `📊 **تفاصيل إنجازك حتى الآن:**\n` +
                        `> • الرتبة الحالية: **${staff.rankName}**\n` +
                        `> • النقاط المحققة: \`${staff.weekly}\` / \`${staff.target}\` نقطة\n` +
                        `> • المتبقي لإكمال التارجت: \`${remaining}\` نقطة\n` +
                        `> • نسبة الإنجاز: ${pBar}\n` +
                        `> • رصيدك الإجمالي: \`${staff.total}\` نقطة | الإنذارات: \`${staff.strikes}\`\n\n` +
                        `⚠️ **يرجى رفع مستوى نشاطك وتغطية الرومات والتذاكر قبل موعد الإغلاق الأسبوعي لتفادي المحاسبة والإنذارات الإدارية.**\n\n` +
                        `نتمنى لك التوفيق! 💪`
                    )
                    .setFooter({ text: `${interaction.guild.name} • Staff Management` })
                    .setTimestamp();

                await staff.member.send({ embeds: [dmEmbed] });
                sentCount++;
            } catch (e) {}
        }

        return interaction.editReply({
            content: `✅ تم إرسال تنبيهات خاصة رسمية وفخمة لـ **(${sentCount})** إداري غير ملتزم بالهدف الأسبوعي بنجاح!`
        });
    }

    // 📋 3. كشف المقصرين الكامل
    if (customId === 'audit_export_list') {
        await interaction.deferReply({ ephemeral: true });

        const stats = await buildAuditStats(interaction.guild);
        const allUnder = [...stats.criticalUnderperformers, ...stats.underperformers];

        if (allUnder.length === 0) {
            return interaction.editReply({ content: '🌟 رائع! لا يوجد أي مقصرين حالياً.' });
        }

        const lines = allUnder.map((s, idx) => {
            const isCrit = s.weekly <= 0 || s.percentage < 25;
            const tag = isCrit ? '🔴 حرج (0 نقاط)' : '🟠 مقصر';
            return `**${idx + 1}.** <@${s.userId}> (${s.displayName}) — **${s.rankName}** | نقاط: \`${s.weekly}/${s.target}\` (${s.percentage}%) | إجمالي: \`${s.total}\` | ${tag}`;
        });

        const embed = new EmbedBuilder()
            .setTitle(`📋 كشف تفصيلي بجميع المقصرين (${allUnder.length} إداري)`)
            .setColor('#E74C3C')
            .setDescription(lines.join('\n').slice(0, 4000))
            .setTimestamp();

        return interaction.editReply({ embeds: [embed] });
    }

    // ✅ 4. اعتماد وتصفير النقاط
    if (customId === 'audit_dashboard_approve') {
        await interaction.deferUpdate();

        await resetWeeklyPoints();

        const oldEmbed = interaction.message.embeds[0];
        const approvedEmbed = EmbedBuilder.from(oldEmbed)
            .setColor('#2ECC71')
            .setTitle('✅ تم اعتماد المحاسبة الأسبوعية وتصفير دورة النقاط بنجاح')
            .setDescription(
                (oldEmbed.description || '') + 
                `\n\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n` +
                `🛡️ **تم الاعتماد بواسطة:** <@${interaction.user.id}>\n` +
                `📅 **تاريخ الاعتماد:** <t:${Math.floor(Date.now() / 1000)}:F>`
            );

        await interaction.message.edit({ embeds: [approvedEmbed], components: [] }).catch(() => {});

        // إرسال اللوق لروم سجلات المحاسبة
        try {
            const logChannelId = channelsConfig.CHANNELS?.WEEKLY_AUDIT_LOG || "YOUR_DISCORD_ID"; // Channel: #audit-logs-channel
            const logChannel = interaction.client.channels.cache.get(logChannelId) || await interaction.client.channels.fetch(logChannelId).catch(() => null);
            if (logChannel) {
                await logChannel.send({ embeds: [approvedEmbed] }).catch(() => {});
            }
        } catch (e) {}

        return;
    }

    // ❌ 5. إلغاء اللوحة
    if (customId === 'audit_dashboard_cancel') {
        await interaction.deferUpdate();

        const oldEmbed = interaction.message.embeds[0];
        const cancelEmbed = EmbedBuilder.from(oldEmbed)
            .setColor('#95A5A6')
            .setTitle('❌ تم إلغاء لوحة التدقيق والمحاسبة الأسبوعية')
            .setDescription(
                (oldEmbed.description || '') + 
                `\n\n🛡️ **تم الإلغاء بواسطة:** <@${interaction.user.id}>`
            );

        await interaction.message.edit({ embeds: [cancelEmbed], components: [] }).catch(() => {});
        return;
    }
}

/**
 * تشغيل الجدولة التلقائية للمحاسبة الأسبوعية والتحديث الحي للوحة
 */
function initWeeklyAudit(client) {
    const auditCfg = auditConfig.WEEKLY_AUDIT || {};
    if (!auditCfg.ENABLED) return;

    // 1. تحديث اللوحة تلقائياً كل دقيقة بالبيانات الحية
    setInterval(() => {
        updateAuditDashboard(client).catch(() => {});
    }, 60 * 1000);

    // 2. موعد الإرسال الأسبوعي للوحة المحاسبة
    const cronSchedule = auditCfg.CRON_SCHEDULE || '59 23 * * 5';
    cron.schedule(cronSchedule, async () => {
        console.log('⏰ [WEEKLY AUDIT CRON] Running scheduled weekly audit dashboard...');
        await sendAuditDashboard(client);
    });

    console.log(`✅ Weekly audit scheduler & auto-refresh initialized (cron: ${cronSchedule})`);
}

module.exports = {
    buildAuditStats,
    buildAuditDashboard,
    sendAuditDashboard,
    updateAuditDashboard,
    runManualAudit,
    resetWeeklyPoints,
    handleAuditDashboardInteraction,
    initWeeklyAudit,
    addExemptRole,
    removeExemptRole,
    getExemptRoles,
    addExemptUser,
    removeExemptUser,
    getExemptUsers
};
