const { ModalBuilder, TextInputBuilder, TextInputStyle, ActionRowBuilder, EmbedBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const hrConfig = require('../config/hrDashboard.config.js');
const auditConfig = require('../config/audit.config.js');
const pointsConfig = require('../config/points.config.js');
const channelsConfig = require('../config/channels.config.js');
const fs = require('fs');
const path = require('path');

// ─── ثوابت من الكونفيق ────────────────────────────────────────────────────────
const LEAVE_ROLE_ID = auditConfig.WEEKLY_AUDIT?.LEAVE_ROLE_ID
    || hrConfig.HR_DASHBOARD?.LEAVE_SETTINGS?.LEAVE_ROLE_ID;

function getHRLogChannelId() {
    return hrConfig.HR_DASHBOARD?.LOG_CHANNEL_ID
        || channelsConfig.CHANNELS?.VACATION_REQUESTS_CHANNEL;
}

function getApprovalRoles() {
    return hrConfig.HR_DASHBOARD?.LEAVE_SETTINGS?.APPROVAL_ROLES || [];
}

// ─── ملفات البيانات ────────────────────────────────────────────────────────────
const leavesFile  = path.join(__dirname, '..', '..', 'active_leaves.json');
const counterFile = path.join(__dirname, '..', '..', 'hr_counter.json');
const pendingFile = path.join(__dirname, '..', '..', 'hr_pending.json');

function readJSON(file) {
    try { if (fs.existsSync(file)) return JSON.parse(fs.readFileSync(file, 'utf8')); } catch(e) {}
    return {};
}
function writeJSON(file, data) {
    try { fs.writeFileSync(file, JSON.stringify(data, null, 2)); } catch(e) {}
}

function nextRequestNumber() {
    const c = readJSON(counterFile);
    c.count = (c.count || 0) + 1;
    writeJSON(counterFile, c);
    return c.count;
}

function readLeaves()       { return readJSON(leavesFile); }
function writeLeaves(d)     { writeJSON(leavesFile, d); }
function readPending()      { return readJSON(pendingFile); }
function writePending(d)    { writeJSON(pendingFile, d); }

// ─── إنهاء الإجازة ────────────────────────────────────────────────────────────
async function endLeave(client, userId, guildId, reason = 'خاص') {
    if (!LEAVE_ROLE_ID) return;
    const leaves = readLeaves();
    const info = leaves[userId] || {};
    try {
        const guild = client.guilds.cache.get(guildId);
        if (!guild) return;
        const member = await guild.members.fetch(userId).catch(() => null);
        if (member && member.roles.cache.has(LEAVE_ROLE_ID)) {
            await member.roles.remove(LEAVE_ROLE_ID).catch(() => {});
        }
        // إمبد انتهاء الإجازة — نفس البوت القديم
        const hrLogChannel = client.channels.cache.get(getHRLogChannelId());
        if (hrLogChannel) {
            const now = new Date();
            await hrLogChannel.send({ embeds: [
                new EmbedBuilder()
                    .setTitle('⏱️ انتهاء إجازة تلقائي')
                    .setColor(hrConfig.HR_DASHBOARD?.SUCCESS_COLOR || '#5C623C')
                    .addFields(
                        { name: 'المستخدم', value: `<@${userId}>`, inline: true },
                        { name: 'السبب', value: info.reason || reason, inline: true },
                        { name: 'وقت النهاية', value: `<t:${Math.floor(now.getTime()/1000)}:f>`, inline: false }
                    )
                    .setTimestamp()
            ]}).catch(() => {});
        }
        // نقاط VACATION_AUTO_END
        const autoEndPts = pointsConfig.POINTS_SYSTEM?.HR?.VACATION_AUTO_END || 0;
        if (autoEndPts > 0) {
            try {
                const { addPoints } = require('./staffSystem');
                await addPoints(userId, autoEndPts, { client, guildId, actorId: null, reason: 'عودة من إجازة' }).catch(() => {});
            } catch(e) {}
        }
    } catch(e) {}
    delete leaves[userId];
    writeLeaves(leaves);
}

// ─── جدولة الإنهاء التلقائي ───────────────────────────────────────────────────
function scheduleLeaveEnd(client, userId, guildId, endsAt) {
    const delay = endsAt - Date.now();
    if (delay <= 0) { endLeave(client, userId, guildId); return; }
    const maxDelay = 24 * 60 * 60 * 1000;
    if (delay > maxDelay) {
        setTimeout(() => scheduleLeaveEnd(client, userId, guildId, endsAt), maxDelay);
    } else {
        setTimeout(() => endLeave(client, userId, guildId), delay);
    }
}

// ─── استعادة الإجازات بعد Restart ─────────────────────────────────────────────
function restoreActiveLeaves(client) {
    const leaves = readLeaves();
    let count = 0;
    for (const [userId, info] of Object.entries(leaves)) {
        scheduleLeaveEnd(client, userId, info.guildId, info.endsAt);
        count++;
    }
    if (count > 0) console.log(`📅 [HR] Restored ${count} active leave(s)`);
}

// ─── مساعد: هل للعضو صلاحية الموافقة؟ ────────────────────────────────────────
function hasApprovalPermission(member) {
    const roles = getApprovalRoles();
    if (!roles.length) return member.permissions.has('Administrator');
    return roles.some(r => member.roles.cache.has(r));
}

// ─── أزرار الموافقة/الرفض ──────────────────────────────────────────────────────
function buildApprovalRow(requestId, type) {
    return new ActionRowBuilder().addComponents(
        new ButtonBuilder()
            .setCustomId(`hr_approve_${type}_${requestId}`)
            .setLabel('✅ قبول')
            .setStyle(ButtonStyle.Success),
        new ButtonBuilder()
            .setCustomId(`hr_reject_${type}_${requestId}`)
            .setLabel('❌ رفض')
            .setStyle(ButtonStyle.Danger)
    );
}

// ─── handleHRButton ─────────────────────────────────────────────────────────────
async function handleHRButton(interaction) {
    const buttons = hrConfig.HR_DASHBOARD.BUTTONS;
    const reqLeaveId = buttons.REQUEST_LEAVE?.CUSTOM_ID || 'btn_request_leave';
    const endLeaveId = buttons.END_LEAVE?.CUSTOM_ID    || 'btn_end_leave';
    const resignId   = buttons.RESIGN?.CUSTOM_ID        || 'btn_resign';
    const msgs = hrConfig.HR_DASHBOARD.MESSAGES;

    if (interaction.customId === reqLeaveId) {
        if (LEAVE_ROLE_ID && interaction.member.roles.cache.has(LEAVE_ROLE_ID)) {
            return interaction.reply({ content: msgs.ALREADY_ON_LEAVE, ephemeral: true });
        }
        const leaveCfg = hrConfig.HR_DASHBOARD.LEAVE_SETTINGS;
        const minD = leaveCfg?.MIN_DURATION_DAYS || 1;
        const maxD = leaveCfg?.MAX_DURATION_DAYS || 365;
        const modal = new ModalBuilder().setCustomId('hr_leave_modal').setTitle(buttons.REQUEST_LEAVE.LABEL || 'طلب إجازة');
        modal.addComponents(
            new ActionRowBuilder().addComponents(
                new TextInputBuilder().setCustomId('leave_reason').setLabel('سبب الإجازة').setStyle(TextInputStyle.Paragraph).setRequired(true)
            ),
            new ActionRowBuilder().addComponents(
                new TextInputBuilder().setCustomId('leave_duration').setLabel(`المدة (أيام) — من ${minD} إلى ${maxD}`).setStyle(TextInputStyle.Short).setRequired(true)
            )
        );
        await interaction.showModal(modal);

    } else if (interaction.customId === endLeaveId) {
        if (LEAVE_ROLE_ID && !interaction.member.roles.cache.has(LEAVE_ROLE_ID)) {
            return interaction.reply({ content: msgs.NO_ACTIVE_LEAVE, ephemeral: true });
        }
        const leaves = readLeaves();
        const info = leaves[interaction.user.id] || {};
        await endLeave(interaction.client, interaction.user.id, interaction.guild.id, info.reason || 'إنهاء يدوي');
        await interaction.reply({ content: msgs.LEAVE_ENDED, ephemeral: true });

    } else if (interaction.customId === resignId) {
        const modal = new ModalBuilder().setCustomId('hr_resign_modal').setTitle(buttons.RESIGN.LABEL || 'استقالة رسمية');
        modal.addComponents(
            new ActionRowBuilder().addComponents(
                new TextInputBuilder().setCustomId('resign_reason').setLabel('سبب الاستقالة').setStyle(TextInputStyle.Paragraph).setRequired(true)
            )
        );
        await interaction.showModal(modal);

    // ─── أزرار الموافقة/الرفض ──────────────────────────────────────────────
    } else if (interaction.customId.startsWith('hr_approve_') || interaction.customId.startsWith('hr_reject_')) {
        await handleHRDecisionButton(interaction);
    }
}

// ─── معالجة قرار الموافقة/الرفض ────────────────────────────────────────────────
async function handleHRDecisionButton(interaction) {
    if (!hasApprovalPermission(interaction.member)) {
        return interaction.reply({ content: '❌ ليس لديك صلاحية للموافقة على الطلبات.', ephemeral: true });
    }

    const isApprove = interaction.customId.startsWith('hr_approve_');
    // format: hr_approve_leave_16 or hr_reject_resign_17
    const parts = interaction.customId.split('_');
    const type = parts[2]; // leave or resign
    const requestId = parts[3];

    const pending = readPending();
    const req = pending[requestId];
    if (!req) {
        return interaction.reply({ content: '❌ الطلب غير موجود أو تمت معالجته بالفعل.', ephemeral: true });
    }

    const decisionText = isApprove ? '✅ تم القبول' : '❌ تم الرفض';
    const decisionColor = isApprove ? (hrConfig.HR_DASHBOARD?.SUCCESS_COLOR || '#5C623C') : (hrConfig.HR_DASHBOARD?.ERROR_COLOR || '#5C623C');
    const now = Math.floor(Date.now() / 1000);

    // تحديث الإمبد الأصلي بإضافة قرار المراجع
    try {
        const origMsg = await interaction.message.fetch().catch(() => null);
        if (origMsg) {
            const updatedEmbed = EmbedBuilder.from(origMsg.embeds[0])
                .addFields(
                    { name: isApprove ? '✅ تم القبول بواسطة' : '❌ تم الرفض بواسطة', value: `${interaction.user}`, inline: true },
                    { name: 'سبب الطلب', value: req.reason, inline: true },
                    { name: 'التاريخ', value: `<t:${now}:f>`, inline: false }
                )
                .setColor(decisionColor);
            await origMsg.edit({ embeds: [updatedEmbed], components: [] }).catch(() => {});
        }
    } catch(e) {}

    if (isApprove && type === 'leave') {
        // إعطاء رتبة الإجازة بعد الموافقة فقط
        const guild = interaction.guild;
        const member = await guild.members.fetch(req.userId).catch(() => null);
        if (member && LEAVE_ROLE_ID) {
            await member.roles.add(LEAVE_ROLE_ID).catch(() => {});
        }
        // حفظ الإجازة وجدولة الإنهاء
        const leaves = readLeaves();
        leaves[req.userId] = { guildId: guild.id, endsAt: req.endsAt, reason: req.reason, durationDays: req.durationDays };
        writeLeaves(leaves);
        if (hrConfig.HR_DASHBOARD?.LEAVE_SETTINGS?.AUTO_END_AFTER_DURATION !== false) {
            scheduleLeaveEnd(interaction.client, req.userId, guild.id, req.endsAt);
        }
        // نقاط HR.PER_ACTION للمُوافِق
        const hrPts = pointsConfig.POINTS_SYSTEM?.HR?.PER_ACTION || 3;
        try {
            const { addPoints } = require('./staffSystem');
            await addPoints(interaction.user.id, hrPts, { client: interaction.client, guildId: guild.id, actorId: interaction.user.id, reason: `موافقة على طلب إجازة #${requestId}` }).catch(() => {});
        } catch(e) {}
    } else if (isApprove && type === 'resign') {
        // نقاط للمُوافِق على الاستقالة
        const hrPts = pointsConfig.POINTS_SYSTEM?.HR?.PER_ACTION || 3;
        try {
            const { addPoints } = require('./staffSystem');
            await addPoints(interaction.user.id, hrPts, { client: interaction.client, guildId: interaction.guild.id, actorId: interaction.user.id, reason: `موافقة على استقالة #${requestId}` }).catch(() => {});
        } catch(e) {}
    }

    // حذف من pending
    delete pending[requestId];
    writePending(pending);

    await interaction.reply({ content: `${decisionText} للطلب #${requestId}.`, ephemeral: true });
}

// ─── handleHRModal ─────────────────────────────────────────────────────────────
async function handleHRModal(interaction) {
    const leaveCfg  = hrConfig.HR_DASHBOARD.LEAVE_SETTINGS;
    const msgs      = hrConfig.HR_DASHBOARD.MESSAGES;
    const hrColor   = hrConfig.HR_DASHBOARD.COLOR || '#5C623C';
    const hrErrColor = hrConfig.HR_DASHBOARD.ERROR_COLOR || '#5C623C';
    const logChannelId = getHRLogChannelId();
    const requireApproval = leaveCfg?.REQUIRE_APPROVAL !== false;

    if (interaction.customId === 'hr_leave_modal') {
        const reason      = interaction.fields.getTextInputValue('leave_reason');
        const durationRaw = interaction.fields.getTextInputValue('leave_duration');
        const minDays = leaveCfg?.MIN_DURATION_DAYS || 1;
        const maxDays = leaveCfg?.MAX_DURATION_DAYS || 365;
        const durationDays = Math.max(minDays, Math.min(parseInt(durationRaw) || minDays, maxDays));
        const endsAt   = Date.now() + durationDays * 24 * 60 * 60 * 1000;
        const reqNum   = nextRequestNumber();
        const now      = Math.floor(Date.now() / 1000);

        const embed = new EmbedBuilder()
            .setTitle('📝 طلب إجازة جديد')
            .setColor(hrColor)
            .addFields(
                { name: 'رقم الطلب', value: `#${reqNum}`, inline: true },
                { name: 'المستخدم', value: `${interaction.user} (${interaction.user.id})`, inline: true },
                { name: 'المدة', value: `${durationDays} يوم`, inline: true },
                { name: 'السبب', value: reason, inline: false },
                { name: 'التاريخ', value: `<t:${now}:f>`, inline: false }
            )
            .setTimestamp();

        const hrLogChannel = interaction.client.channels.cache.get(logChannelId);

        if (requireApproval) {
            // حفظ الطلب pending حتى موافقة الإدارة
            const pending = readPending();
            pending[reqNum] = { userId: interaction.user.id, type: 'leave', reason, durationDays, endsAt, guildId: interaction.guild.id };
            writePending(pending);

            if (hrLogChannel) {
                await hrLogChannel.send({
                    embeds: [embed],
                    components: [buildApprovalRow(reqNum, 'leave')]
                }).catch(() => {});
            }
            await interaction.reply({ content: `${msgs.LEAVE_REQUESTED}\nرقم طلبك: **#${reqNum}** — في انتظار موافقة الإدارة.`, ephemeral: true });
        } else {
            // موافقة فورية
            if (LEAVE_ROLE_ID) await interaction.member.roles.add(LEAVE_ROLE_ID).catch(() => {});
            const leaves = readLeaves();
            leaves[interaction.user.id] = { guildId: interaction.guild.id, endsAt, reason, durationDays };
            writeLeaves(leaves);
            if (leaveCfg?.AUTO_END_AFTER_DURATION !== false) {
                scheduleLeaveEnd(interaction.client, interaction.user.id, interaction.guild.id, endsAt);
            }
            if (hrLogChannel) await hrLogChannel.send({ embeds: [embed] }).catch(() => {});
            await interaction.reply({ content: `${msgs.LEAVE_REQUESTED}\n🔒 نقاطك مجمّدة خلال فترة الإجازة.`, ephemeral: true });
        }

    } else if (interaction.customId === 'hr_resign_modal') {
        const reason = interaction.fields.getTextInputValue('resign_reason');
        const reqNum = nextRequestNumber();
        const now    = Math.floor(Date.now() / 1000);
        const ownerMention = leaveCfg?.OWNER_MENTION || '';

        const embed = new EmbedBuilder()
            .setTitle('🚨 طلب استقالة رسمي')
            .setColor(hrErrColor)
            .addFields(
                { name: 'رقم الطلب', value: `#${reqNum}`, inline: true },
                { name: 'المستخدم', value: `${interaction.user} (${interaction.user.id})`, inline: true },
                { name: 'السبب', value: reason, inline: false },
                { name: 'التاريخ', value: `<t:${now}:f>`, inline: false }
            )
            .setTimestamp();

        const resignChannelId = channelsConfig.CHANNELS?.RESIGNATION_REQUESTS_CHANNEL || logChannelId;
        const resignChannel   = interaction.client.channels.cache.get(resignChannelId);

        if (requireApproval) {
            const pending = readPending();
            pending[reqNum] = { userId: interaction.user.id, type: 'resign', reason, guildId: interaction.guild.id };
            writePending(pending);

            if (resignChannel) {
                await resignChannel.send({
                    content: ownerMention || undefined,
                    embeds: [embed],
                    components: [buildApprovalRow(reqNum, 'resign')]
                }).catch(() => {});
            }
        } else {
            if (resignChannel) await resignChannel.send({ content: ownerMention || undefined, embeds: [embed] }).catch(() => {});
            // نقاط فورية
            const hrPts = pointsConfig.POINTS_SYSTEM?.HR?.PER_ACTION || 3;
            try {
                const { addPoints } = require('./staffSystem');
                await addPoints(interaction.user.id, hrPts, { client: interaction.client, guildId: interaction.guild.id, actorId: interaction.user.id, reason: 'إجراء HR — استقالة' }).catch(() => {});
            } catch(e) {}
        }

        await interaction.reply({ content: msgs.RESIGNATION_SUBMITTED, ephemeral: true });
    }
}

module.exports = { handleHRButton, handleHRModal, restoreActiveLeaves, endLeave };
