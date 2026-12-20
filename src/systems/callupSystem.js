const { ModalBuilder, TextInputBuilder, TextInputStyle, ActionRowBuilder, ButtonBuilder, ButtonStyle, EmbedBuilder, MessageFlags } = require('discord.js');
const voiceConfig = require('../config/voice.config.js');
const pointsConfig = require('../config/points.config.js');
const { ALL_STAFF_ROLES, HR_RESPONSIBILITY_ROLE_IDS } = require('../config/constants.js');
const { addPoints } = require('./staffSystem');
const { saveRolesToDatabase, getRestoredRolesFromDatabase } = require('../database/initDatabase');
const fs = require('fs');
const path = require('path');

const config = voiceConfig.CALLUP_SYSTEM;
const callupCacheFile = path.join(__dirname, '..', '..', 'callup_active.json');

function loadCallupCache() {
    if (fs.existsSync(callupCacheFile)) {
        try { return JSON.parse(fs.readFileSync(callupCacheFile, 'utf8')); } catch (e) {}
    }
    return {};
}

function saveCallupCache(data) {
    try { fs.writeFileSync(callupCacheFile, JSON.stringify(data, null, 2)); } catch (e) {}
}

async function executeCallup(interaction, userId, reason) {
    if (!interaction.deferred && !interaction.replied) {
        await interaction.deferReply({ flags: MessageFlags.Ephemeral }).catch(() => {});
    }

    const member = await interaction.guild.members.fetch(userId).catch(() => null);
    if (!member) {
        return interaction.editReply({ content: '❌ لم يتم العثور على اللاعب في السيرفر.' }).catch(() => {});
    }
    if (!config.ENABLED) {
        return interaction.editReply({ content: '❌ نظام الاستدعاء معطل من الإعدادات.' }).catch(() => {});
    }

    const callupRoleId = config.CALLUP_ROLE_ID || 'YOUR_DISCORD_ID'; // Role: Callup Role
    const waitingVcId = config.CALLUP_WAITING_VC_ID || 'YOUR_DISCORD_ID'; // Channel: 🔹﹣Call-Up-Waiting [Voice]

    // Collect existing roles to strip (excluding @everyone and managed/bot roles)
    const currentRoles = member.roles.cache.filter(r => r.id !== interaction.guild.id && !r.managed);
    const revokedAdminRoles = [];
    const revokedRegularRoles = [];
    const rolesToSave = [];

    const allStaffSet = new Set([...ALL_STAFF_ROLES, ...HR_RESPONSIBILITY_ROLE_IDS]);

    for (const [roleId, role] of currentRoles) {
        if (roleId === callupRoleId) continue;
        rolesToSave.push(roleId);
        if (allStaffSet.has(roleId)) {
            revokedAdminRoles.push(`<@&${roleId}>`);
        } else {
            revokedRegularRoles.push(`<@&${roleId}>`);
        }
    }

    // Save roles to database and local cache
    if (rolesToSave.length > 0) {
        await saveRolesToDatabase(member.id, rolesToSave).catch(() => {});
        const cache = loadCallupCache();
        cache[member.id] = rolesToSave;
        saveCallupCache(cache);
    }

    // Strip roles
    const rolesToRemove = rolesToSave.filter(id => id !== callupRoleId);
    if (rolesToRemove.length > 0) {
        await member.roles.remove(rolesToRemove).catch(e => console.error('[CALLUP ROLE REMOVE ERROR]', e));
    }

    // Add callup role
    if (callupRoleId) {
        await member.roles.add(callupRoleId).catch(e => console.error('[CALLUP ROLE ADD ERROR]', e));
    }

    // Move to waiting VC if connected to voice
    if (member.voice && member.voice.channelId && waitingVcId) {
        await member.voice.setChannel(waitingVcId).catch(() => {});
    }

    // Build embed matching exact image design
    const adminRolesText = revokedAdminRoles.length > 0 ? revokedAdminRoles.join(' ') : 'None';
    const regularRolesText = revokedRegularRoles.length > 0 ? revokedRegularRoles.join(' ') : 'None';

    const now = Math.floor(Date.now() / 1000);

    const callupEmbed = new EmbedBuilder()
        .setAuthor({
            name: interaction.client.user.username || 'Discord RP Suite',
            iconURL: interaction.client.user.displayAvatarURL({ dynamic: true })
        })
        .setTitle('🛑 Admin Call-Up')
        .setColor('#2ECC71')
        .setDescription(
            `👤 **Member:** <@${member.id}> ( \`${member.id}\` )\n` +
            `🛡️ **Callup By:** <@${interaction.user.id}> ( \`${interaction.user.id}\` )\n` +
            `📝 **Reason:** ${reason}\n` +
            `📅 **Date:** <t:${now}:F>\n` +
            `⌛ **Waiting Room:** <#${waitingVcId}>\n\n` +
            `➖ **Revoked Admin Roles:** ${adminRolesText}\n` +
            `➖ **Revoked Regular Roles:** ${regularRolesText}`
        )
        .setThumbnail(interaction.guild.iconURL({ dynamic: true }) || interaction.client.user.displayAvatarURL({ dynamic: true }))
        .setFooter({ text: interaction.guild.name || 'Discord RP Suite' })
        .setTimestamp();

    const row = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
            .setCustomId(`callup_end_${member.id}`)
            .setLabel('إنهاء الاستدعاء واسترجاع الرتب')
            .setEmoji('✅')
            .setStyle(ButtonStyle.Success)
    );

    // Send to callup log channel
    const logChannelId = config.CALLUP_LOG_CHANNEL_ID || 'YOUR_DISCORD_ID'; // Channel: 🔹﹣𝖢𝖺𝗅𝗅-𝗎𝗉-log [Text]
    const logChannel = interaction.client.channels.cache.get(logChannelId) || await interaction.client.channels.fetch(logChannelId).catch(() => null);
    if (logChannel) {
        await logChannel.send({ embeds: [callupEmbed], components: [row] }).catch(e => console.error('[CALLUP LOG SEND ERROR]', e));
    }

    // Add points for staff member
    await addPoints(interaction.user.id, pointsConfig.POINTS_SYSTEM?.CALLUP_PLAYER || 1, {
        client: interaction.client,
        guildId: interaction.guild.id,
        actorId: interaction.user.id,
        reason: `استدعاء لاعب: ${reason}`,
    });

    return interaction.editReply({ content: `✅ تم استدعاء <@${member.id}> وسحب رتبه وإرسال لوحة التحكم في <#${logChannelId}> بنجاح.` }).catch(() => {});
}

async function handleCallupEnd(interaction) {
    if (!interaction.customId.startsWith('callup_end_')) return false;

    await interaction.deferReply({ flags: MessageFlags.Ephemeral }).catch(() => {});
    const targetUserId = interaction.customId.replace('callup_end_', '');
    const member = await interaction.guild.members.fetch(targetUserId).catch(() => null);

    if (!member) {
        return interaction.editReply({ content: '❌ اللاعب غادر السيرفر أو لم يتم العثور عليه.' }).catch(() => {});
    }

    const callupRoleId = config.CALLUP_ROLE_ID || 'YOUR_DISCORD_ID'; // Role: Callup Role

    // Retrieve saved roles from DB or cache
    let savedRoles = [];
    const dbRoles = await getRestoredRolesFromDatabase(targetUserId).catch(() => null);
    if (dbRoles && Array.isArray(dbRoles)) {
        savedRoles = dbRoles;
    } else {
        const cache = loadCallupCache();
        savedRoles = cache[targetUserId] || [];
    }

    // Restore saved roles
    if (savedRoles && savedRoles.length > 0) {
        await member.roles.add(savedRoles).catch(e => console.error('[RESTORE ROLES ERROR]', e));
    }

    // Remove callup role
    if (callupRoleId) {
        await member.roles.remove(callupRoleId).catch(() => {});
    }

    // Clean cache
    const cache = loadCallupCache();
    delete cache[targetUserId];
    saveCallupCache(cache);

    // Disable button on the original message
    try {
        const disabledRow = new ActionRowBuilder().addComponents(
            new ButtonBuilder()
                .setCustomId(`callup_ended_btn`)
                .setLabel(`تم إنهاء الاستدعاء بواسطة ${interaction.user.username}`)
                .setEmoji('🔒')
                .setStyle(ButtonStyle.Secondary)
                .setDisabled(true)
        );
        await interaction.message.edit({ components: [disabledRow] }).catch(() => {});
    } catch (e) {}

    // Add points for ending callup
    await addPoints(interaction.user.id, pointsConfig.POINTS_SYSTEM?.CALLUP_END || 2, {
        client: interaction.client,
        guildId: interaction.guild.id,
        actorId: interaction.user.id,
        reason: 'إنهاء استدعاء واسترجاع الرتب'
    }).catch(() => {});

    return interaction.editReply({ content: `✅ تم إنهاء استدعاء <@${targetUserId}> واسترجاع جميع رتبه بنجاح.` }).catch(() => {});
}

async function handleCallupButton(interaction) {
    if (interaction.customId !== "callup_start") return false;
    const modal = new ModalBuilder().setCustomId('callup_modal').setTitle('📞 استدعاء لاعب');
    const userId = new TextInputBuilder().setCustomId('callup_user_id').setLabel('آيدي اللاعب').setStyle(TextInputStyle.Short).setRequired(true);
    const reason = new TextInputBuilder().setCustomId('callup_reason').setLabel('سبب الاستدعاء').setStyle(TextInputStyle.Paragraph).setRequired(true);
    modal.addComponents(new ActionRowBuilder().addComponents(userId), new ActionRowBuilder().addComponents(reason));
    await interaction.showModal(modal);
    return true;
}

async function handleCallupModal(interaction) {
    if (interaction.customId !== 'callup_modal') return false;
    return Boolean(await executeCallup(interaction, interaction.fields.getTextInputValue('callup_user_id').trim(), interaction.fields.getTextInputValue('callup_reason').trim()));
}

module.exports = { executeCallup, handleCallupButton, handleCallupModal, handleCallupEnd };
