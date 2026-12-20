const { ModalBuilder, TextInputBuilder, TextInputStyle, ActionRowBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const dashConfig = require('../config/dashboardActions.config.js');
const { addPoints } = require('./staffSystem');
const { recordActivity } = require('../database/initDatabase');
const { registerActiveTempBan, removeActiveTempBan } = require('./autoUnbanSystem');
const { warnUser, clearUserWarnings } = require('./warningSystem');
const pointsConfig = require('../config/points.config.js');

function hasDashboardPermission(interaction, buttonKey) {
    const member = interaction.member;
    if (!member) return false;
    if (member.permissions.has(PermissionFlagsBits.Administrator)) return true;

    const bypassRoles = dashConfig.BYPASS_ROLES || [];
    if (bypassRoles.some(rId => member.roles.cache.has(rId))) return true;

    const btnConfig = dashConfig.BUTTONS[buttonKey];
    if (!btnConfig || !btnConfig.ALLOWED_ROLES) return true;

    return btnConfig.ALLOWED_ROLES.some(rId => member.roles.cache.has(rId));
}

async function handleDashboardButton(interaction) {
    const customId = interaction.customId;
    let buttonKey = null;
    let modalKey = null;

    if (customId === 'dash_ban') { buttonKey = 'BAN'; modalKey = 'BAN'; }
    else if (customId === 'dash_tempban') { buttonKey = 'TEMP_BAN'; modalKey = 'TEMP_BAN'; }
    else if (customId === 'dash_blacklist') { buttonKey = 'BLACKLIST'; modalKey = 'BLACKLIST'; }
    else if (customId === 'dash_warn') { buttonKey = 'WARN'; modalKey = 'WARN'; }
    else if (customId === 'dash_unban') { buttonKey = 'UNBAN'; modalKey = 'UNBAN'; }
    else if (customId === 'dash_unblacklist') { buttonKey = 'UNBLACKLIST'; modalKey = 'UNBLACKLIST'; }
    else if (customId === 'dash_unwarn') { buttonKey = 'UNWARN'; modalKey = 'UNWARN'; }

    if (!buttonKey) return false;

    if (!hasDashboardPermission(interaction, buttonKey)) {
        await interaction.reply({
            content: dashConfig.MESSAGES?.NO_PERMISSION || '⛔ ليس لديك صلاحية استخدام هذا الإجراء.',
            ephemeral: true
        });
        return true;
    }

    const modalCfg = dashConfig.MODALS[modalKey];
    if (!modalCfg) return false;

    const modal = new ModalBuilder()
        .setCustomId(modalCfg.CUSTOM_ID)
        .setTitle(modalCfg.TITLE);

    const rows = [];
    for (const [fieldKey, field] of Object.entries(modalCfg.FIELDS)) {
        const input = new TextInputBuilder()
            .setCustomId(field.CUSTOM_ID)
            .setLabel(field.LABEL)
            .setStyle(field.STYLE === 'Paragraph' ? TextInputStyle.Paragraph : TextInputStyle.Short)
            .setPlaceholder(field.PLACEHOLDER || '')
            .setRequired(Boolean(field.REQUIRED));

        if (field.MIN_LENGTH !== undefined) input.setMinLength(field.MIN_LENGTH);
        if (field.MAX_LENGTH !== undefined) input.setMaxLength(field.MAX_LENGTH);

        rows.push(new ActionRowBuilder().addComponents(input));
    }

    modal.addComponents(rows);
    await interaction.showModal(modal);
    return true;
}

async function handleDashboardModal(interaction) {
    if (!interaction.customId.startsWith('dash_')) return false;

    const actionType = interaction.customId.replace('dash_', '').replace('_modal', '');
    const userId = interaction.fields.getTextInputValue('user_id').trim();
    const reason = interaction.fields.getTextInputValue('reason') || 'لا يوجد سبب محدد';
    let proof = 'لا يوجد';
    let ingame = 'لا يوجد';
    let duration = 0;

    try { proof = interaction.fields.getTextInputValue('proof'); } catch(e){}
    try { ingame = interaction.fields.getTextInputValue('ingame_info'); } catch(e){}
    try { duration = Number.parseInt(interaction.fields.getTextInputValue('duration'), 10); } catch(e){}

    await interaction.deferReply({ ephemeral: true });

    const guild = interaction.guild;
    const admin = interaction.user;
    const serverName = guild.name;
    const targetUser = await interaction.client.users.fetch(userId).catch(() => null);
    const targetMember = await guild.members.fetch(userId).catch(() => null);

    async function sendLog(channelId, embed) {
        const warningsLogId = dashConfig.CHANNELS?.ALL_ACTIONS_WARNINGS_LOG || "YOUR_DISCORD_ID"; // Channel: #warnings-log-channel [Text]
        try {
            // 1. Send to the primary configured action log channel
            if (channelId) {
                const ch = guild.channels.cache.get(channelId) || await guild.channels.fetch(channelId).catch(() => null);
                if (ch && ch.isTextBased()) {
                    await ch.send({ embeds: [embed] }).catch(() => {});
                }
            }

            // 2. Also send a copy to #warnings-log-channel (YOUR_DISCORD_ID)
            if (warningsLogId && warningsLogId !== channelId) {
                const warnCh = guild.channels.cache.get(warningsLogId) || await guild.channels.fetch(warningsLogId).catch(() => null);
                if (warnCh && warnCh.isTextBased()) {
                    await warnCh.send({ embeds: [embed] }).catch(() => {});
                }
            }
        } catch(e) {
            console.error('[DASHBOARD LOG ERROR]', e);
        }
    }

    try {
        if (actionType === 'ban') {
            await guild.members.ban(userId, { reason: reason + ' | بواسطة: ' + admin.tag });

            // DM User (without admin mention)
            if (targetUser) {
                const dmEmbed = new EmbedBuilder()
                    .setTitle('🔴 حظر دائم | Ban')
                    .setColor('#FF0000')
                    .setDescription('تم حظرك بشكل دائم من سيرفر **' + serverName + '**.\n\n**السبب:** ' + reason)
                    .setFooter({ text: serverName, iconURL: guild.iconURL({ dynamic: true }) ?? undefined })
                    .setTimestamp();
                await targetUser.send({ embeds: [dmEmbed] }).catch(() => {});
            }

            // Log Embed
            const embed = new EmbedBuilder()
                .setTitle('🔴 حظر دائم | Ban')
                .setColor(dashConfig.COLORS.BAN || '#FF0000')
                .addFields(
                    { name: '👤 العضو', value: targetUser ? '<@' + userId + '> (' + targetUser.tag + ')' : '<@' + userId + '>', inline: true },
                    { name: '🆔 آيدي', value: '`' + userId + '`', inline: true },
                    { name: '👮 الإداري', value: '<@' + admin.id + '>', inline: true },
                    { name: '📋 السبب', value: reason, inline: false },
                    { name: '🔗 الدليل', value: proof, inline: false },
                    { name: '🎮 معلومات اللعبة', value: '```\n' + ingame + '\n```', inline: false }
                )
                .setFooter({ text: serverName, iconURL: guild.iconURL({ dynamic: true }) ?? undefined })
                .setTimestamp();

            await sendLog(dashConfig.CHANNELS.BAN_LOG, embed);

            // Points
            const pts = pointsConfig.POINTS_SYSTEM?.DASHBOARD?.BAN || pointsConfig.POINTS_SYSTEM?.BAN || 5;
            await addPoints(admin.id, pts, { client: interaction.client, guildId: guild.id, actorId: admin.id, reason: 'حظر لاعب (' + userId + ')' }).catch(() => {});
            await recordActivity(guild.id, 'ban_issued', admin.id, userId, { reason, proof }).catch(() => {});

            return await interaction.editReply('✅ تم حظر <@' + userId + '> بشكل دائم بنجاح.');
        }

        else if (actionType === 'tempban') {
            if (!Number.isInteger(duration) || duration < 1 || duration > 365) {
                return await interaction.editReply('❌ المدة يجب أن تكون رقماً صحيحاً بالأيام (بين 1 و 365 يوماً).');
            }

            await guild.members.ban(userId, { reason: '[حظر مؤقت ' + duration + ' يوم] ' + reason + ' | بواسطة: ' + admin.tag });
            registerActiveTempBan(guild.id, userId, duration * 24 * 60, reason, admin.id);

            // DM User
            if (targetUser) {
                const dmEmbed = new EmbedBuilder()
                    .setTitle('🟠 حظر مؤقت | Temp Ban')
                    .setColor('#FFA500')
                    .setDescription('تم حظرك مؤقتاً من سيرفر **' + serverName + '** لمدة **' + duration + ' يوم**.\n\n**السبب:** ' + reason)
                    .setFooter({ text: serverName, iconURL: guild.iconURL({ dynamic: true }) ?? undefined })
                    .setTimestamp();
                await targetUser.send({ embeds: [dmEmbed] }).catch(() => {});
            }

            // Log Embed
            const embed = new EmbedBuilder()
                .setTitle('🟠 حظر مؤقت | Temp Ban')
                .setColor(dashConfig.COLORS.TEMP_BAN || '#FFA500')
                .addFields(
                    { name: '👤 العضو', value: targetUser ? '<@' + userId + '> (' + targetUser.tag + ')' : '<@' + userId + '>', inline: true },
                    { name: '🆔 آيدي', value: '`' + userId + '`', inline: true },
                    { name: '👮 الإداري', value: '<@' + admin.id + '>', inline: true },
                    { name: '⏰ المدة', value: duration + ' يوم', inline: true },
                    { name: '📋 السبب', value: reason, inline: false },
                    { name: '🔗 الدليل', value: proof, inline: false },
                    { name: '🎮 معلومات اللعبة', value: '```\n' + ingame + '\n```', inline: false }
                )
                .setFooter({ text: serverName, iconURL: guild.iconURL({ dynamic: true }) ?? undefined })
                .setTimestamp();

            await sendLog(dashConfig.CHANNELS.TEMP_BAN_LOG, embed);

            const pts = pointsConfig.POINTS_SYSTEM?.DASHBOARD?.TEMPBAN || pointsConfig.POINTS_SYSTEM?.TEMPBAN || 5;
            await addPoints(admin.id, pts, { client: interaction.client, guildId: guild.id, actorId: admin.id, reason: 'حظر مؤقت (' + duration + ' يوم) للاعب (' + userId + ')' }).catch(() => {});
            await recordActivity(guild.id, 'tempban_issued', admin.id, userId, { duration, reason, proof }).catch(() => {});

            return await interaction.editReply('✅ تم حظر <@' + userId + '> مؤقتاً لمدة **' + duration + ' يوم** بنجاح.');
        }

        else if (actionType === 'blacklist') {
            const blacklistRoleId = "YOUR_DISCORD_ID"; // Strict Ban / Blacklist Role (رتبة البلاك ليست / باند مشدد)
            if (targetMember && blacklistRoleId) {
                await targetMember.roles.add(blacklistRoleId).catch(() => {});
            }

            // DM User
            if (targetUser) {
                const dmEmbed = new EmbedBuilder()
                    .setTitle('🔴 القائمة السوداء | Blacklist')
                    .setColor('#8B0000')
                    .setDescription('تم إدراجك في القائمة السوداء في سيرفر **' + serverName + '**.\n\n**السبب:** ' + reason)
                    .setFooter({ text: serverName, iconURL: guild.iconURL({ dynamic: true }) ?? undefined })
                    .setTimestamp();
                await targetUser.send({ embeds: [dmEmbed] }).catch(() => {});
            }

            const embed = new EmbedBuilder()
                .setTitle('🔴 قائمة سوداء | Blacklist')
                .setColor(dashConfig.COLORS.BLACKLIST || '#8B0000')
                .addFields(
                    { name: '👤 العضو', value: targetUser ? '<@' + userId + '> (' + targetUser.tag + ')' : '<@' + userId + '>', inline: true },
                    { name: '🆔 آيدي', value: '`' + userId + '`', inline: true },
                    { name: '👮 الإداري', value: '<@' + admin.id + '>', inline: true },
                    { name: '📋 السبب', value: reason, inline: false },
                    { name: '🔗 الدليل', value: proof, inline: false },
                    { name: '🎮 معلومات اللعبة', value: '```\n' + ingame + '\n```', inline: false }
                )
                .setFooter({ text: serverName, iconURL: guild.iconURL({ dynamic: true }) ?? undefined })
                .setTimestamp();

            await sendLog(dashConfig.CHANNELS.BLACKLIST_LOG, embed);

            const pts = pointsConfig.POINTS_SYSTEM?.BLACKLIST || 10;
            await addPoints(admin.id, pts, { client: interaction.client, guildId: guild.id, actorId: admin.id, reason: 'إدراج لاعب في البلاك لست (' + userId + ')' }).catch(() => {});

            return await interaction.editReply('✅ تم إضافة <@' + userId + '> إلى القائمة السوداء بنجاح.');
        }

        else if (actionType === 'warn') {
            if (!targetMember) {
                return await interaction.editReply('❌ يجب أن يكون العضو موجوداً في السيرفر لتوجيه تحذير له.');
            }

            const warnRes = await warnUser(targetMember, reason, admin.id, guild);

            const embed = new EmbedBuilder()
                .setTitle('⚠️ تحذير رسمي | Warn')
                .setColor(dashConfig.COLORS.WARN || '#FFD700')
                .addFields(
                    { name: '👤 العضو', value: '<@' + userId + '> (' + targetMember.user.tag + ')', inline: true },
                    { name: '🆔 آيدي', value: '`' + userId + '`', inline: true },
                    { name: '👮 الإداري', value: '<@' + admin.id + '>', inline: true },
                    { name: '📊 التحذيرات', value: (warnRes.count || 1) + '/3', inline: true },
                    { name: '📋 السبب', value: reason, inline: false },
                    { name: '🔗 الدليل', value: proof, inline: false },
                    { name: '🎮 معلومات اللعبة', value: '```\n' + ingame + '\n```', inline: false }
                )
                .setFooter({ text: serverName, iconURL: guild.iconURL({ dynamic: true }) ?? undefined })
                .setTimestamp();

            await sendLog(dashConfig.CHANNELS.WARN_LOG, embed);

            const pts = pointsConfig.POINTS_SYSTEM?.WARN || 2;
            await addPoints(admin.id, pts, { client: interaction.client, guildId: guild.id, actorId: admin.id, reason: 'تحذير لاعب (' + userId + ')' }).catch(() => {});

            return await interaction.editReply('✅ تم تحذير <@' + userId + '> بنجاح. (إجمالي التحذيرات: ' + (warnRes.count || 1) + ')');
        }

        else if (actionType === 'unban') {
            await guild.bans.remove(userId, reason + ' | بواسطة: ' + admin.tag).catch(() => {});
            removeActiveTempBan(guild.id, userId);

            // DM User
            if (targetUser) {
                const dmEmbed = new EmbedBuilder()
                    .setTitle('✅ فك الحظر | Unban')
                    .setColor('#2ECC71')
                    .setDescription('تم فك الحظر عنك في سيرفر **' + serverName + '**.\n\n**السبب:** ' + reason)
                    .setFooter({ text: serverName, iconURL: guild.iconURL({ dynamic: true }) ?? undefined })
                    .setTimestamp();
                await targetUser.send({ embeds: [dmEmbed] }).catch(() => {});
            }

            const embed = new EmbedBuilder()
                .setTitle('✅ فك الحظر | Unban')
                .setColor(dashConfig.COLORS.UNBAN || '#00FF00')
                .addFields(
                    { name: '👤 العضو', value: targetUser ? '<@' + userId + '> (' + targetUser.tag + ')' : '<@' + userId + '>', inline: true },
                    { name: '🆔 آيدي', value: '`' + userId + '`', inline: true },
                    { name: '👮 الإداري', value: '<@' + admin.id + '>', inline: true },
                    { name: '📋 سبب فك الحظر', value: reason, inline: false }
                )
                .setFooter({ text: serverName, iconURL: guild.iconURL({ dynamic: true }) ?? undefined })
                .setTimestamp();

            await sendLog(dashConfig.CHANNELS.UNBAN_LOG, embed);

            const pts = pointsConfig.POINTS_SYSTEM?.UNBAN || 2;
            await addPoints(admin.id, pts, { client: interaction.client, guildId: guild.id, actorId: admin.id, reason: 'فك حظر لاعب (' + userId + ')' }).catch(() => {});

            return await interaction.editReply('✅ تم فك حظر <@' + userId + '> بنجاح.');
        }

        else if (actionType === 'unblacklist') {
            const blacklistRoleId = "YOUR_DISCORD_ID"; // Strict Ban / Blacklist Role (رتبة البلاك ليست / باند مشدد)
            if (targetMember && blacklistRoleId) {
                await targetMember.roles.remove(blacklistRoleId).catch(() => {});
            }
            await guild.bans.remove(userId, 'إزالة من البلاك لست: ' + reason).catch(() => {});

            if (targetUser) {
                const dmEmbed = new EmbedBuilder()
                    .setTitle('🛡️ إزالة من القائمة السوداء | Unblacklist')
                    .setColor('#2ECC71')
                    .setDescription('تمت إزالتك من القائمة السوداء في سيرفر **' + serverName + '**.\n\n**السبب:** ' + reason)
                    .setFooter({ text: serverName, iconURL: guild.iconURL({ dynamic: true }) ?? undefined })
                    .setTimestamp();
                await targetUser.send({ embeds: [dmEmbed] }).catch(() => {});
            }

            const embed = new EmbedBuilder()
                .setTitle('🛡️ إزالة من القائمة السوداء | Unblacklist')
                .setColor(dashConfig.COLORS.UNBLACKLIST || '#00FF00')
                .addFields(
                    { name: '👤 العضو', value: targetUser ? '<@' + userId + '> (' + targetUser.tag + ')' : '<@' + userId + '>', inline: true },
                    { name: '🆔 آيدي', value: '`' + userId + '`', inline: true },
                    { name: '👮 الإداري', value: '<@' + admin.id + '>', inline: true },
                    { name: '📋 السبب', value: reason, inline: false }
                )
                .setFooter({ text: serverName, iconURL: guild.iconURL({ dynamic: true }) ?? undefined })
                .setTimestamp();

            await sendLog(dashConfig.CHANNELS.UNBLACKLIST_LOG, embed);

            const pts = pointsConfig.POINTS_SYSTEM?.UNBLACKLIST || 2;
            await addPoints(admin.id, pts, { client: interaction.client, guildId: guild.id, actorId: admin.id, reason: 'إزالة لاعب من البلاك لست (' + userId + ')' }).catch(() => {});

            return await interaction.editReply('✅ تم إزالة <@' + userId + '> من القائمة السوداء بنجاح.');
        }

        else if (actionType === 'unwarn') {
            if (!targetMember) {
                return await interaction.editReply('❌ العضو غير موجود في السيرفر.');
            }

            await clearUserWarnings(targetMember, admin, guild);

            const embed = new EmbedBuilder()
                .setTitle('🗑️ حذف تحذيرات | Unwarn')
                .setColor(dashConfig.COLORS.UNWARN || '#87CEEB')
                .addFields(
                    { name: '👤 العضو', value: '<@' + userId + '> (' + targetMember.user.tag + ')', inline: true },
                    { name: '🆔 آيدي', value: '`' + userId + '`', inline: true },
                    { name: '👮 الإداري', value: '<@' + admin.id + '>', inline: true },
                    { name: '📋 السبب', value: reason, inline: false }
                )
                .setFooter({ text: serverName, iconURL: guild.iconURL({ dynamic: true }) ?? undefined })
                .setTimestamp();

            await sendLog(dashConfig.CHANNELS.UNWARN_LOG, embed);

            const pts = pointsConfig.POINTS_SYSTEM?.UNWARN || 2;
            await addPoints(admin.id, pts, { client: interaction.client, guildId: guild.id, actorId: admin.id, reason: 'مسح تحذيرات لاعب (' + userId + ')' }).catch(() => {});

            return await interaction.editReply('✅ تم حذف تحذيرات <@' + userId + '> بنجاح.');
        }

    } catch (err) {
        console.error('[DASH ACTION ERROR]', err);
        return await interaction.editReply('❌ حدث خطأ أثناء تنفيذ الإجراء: ' + err.message);
    }
}

module.exports = {
    handleDashboardButton,
    handleDashboardModal
};
