const { Events, EmbedBuilder } = require('discord.js');
const cron = require('node-cron');
const config = require('../config/config.js');
const channelsConfig = require('../config/channels.config.js');
const { addPoints, isStaffMember } = require('./staffSystem');

const voiceSessions = new Map();
const warningTimers = new Map();

function parseDuration(value) {
    const match = String(value || '').match(/^(\d+)\s*(m|h|d)$/i);
    if (!match) return 0;
    const amount = Number(match[1]);
    return amount * ({ m: 60 * 1000, h: 60 * 60 * 1000, d: 24 * 60 * 60 * 1000 }[match[2].toLowerCase()]);
}

function getStaffMember(member) {
    return isStaffMember(member);
}

async function sendSecurityLog(member, title, description) {
    const channelId = channelsConfig.CHANNELS.BOT_ALERTS || channelsConfig.CHANNELS.PROTECTION_LOG;
    const channel = member.client.channels.cache.get(channelId);
    if (!channel) return;
    await channel.send({ embeds: [new EmbedBuilder().setTitle(title).setColor(config.COLORS.WARNING).setDescription(description).setTimestamp()] }).catch(() => {});
}

function registerSecuritySystem(client) {
    client.on(Events.GuildMemberAdd, async member => {
        const security = config.SECURITY;
        if (!security) return;
        const accountAgeDays = (Date.now() - member.user.createdTimestamp) / (24 * 60 * 60 * 1000);
        if (accountAgeDays <= security.NEW_ACCOUNT_DAYS) {
            await sendSecurityLog(member, '🛡️ حساب جديد', `العضو: <@${member.id}>\nعمر الحساب: ${Math.floor(accountAgeDays)} يوم\nالحد المسموح: ${security.NEW_ACCOUNT_DAYS} يوم`);
        }
    });
}

function registerPresenceSystem(client) {
    const presence = config.PRESENCE_SYSTEM;
    if (!presence?.ENABLED) return;
    client.on(Events.VoiceStateUpdate, async (oldState, newState) => {
        const member = newState.member || oldState.member;
        if (!member || member.user.bot || !getStaffMember(member)) return;
        const key = `${member.guild.id}:${member.id}`;
        if (!oldState.channelId && newState.channelId) {
            voiceSessions.set(key, Date.now());
            console.log(`⏱️ [Presence] Started presence timer for ${member.user.username}`);
            return;
        }
        if (oldState.channelId && !newState.channelId) {
            const startedAt = voiceSessions.get(key);
            voiceSessions.delete(key);
            console.log(`⏹️ [Presence] Stopped presence timer for ${member.user.username}`);
            if (!startedAt) return;
            const minutes = Math.floor((Date.now() - startedAt) / 60000);
            const points = Math.floor(minutes / presence.MINUTES_REQUIRED) * presence.POINTS_PER_TICK;
            if (points > 0) await addPoints(member.id, points, { client, guildId: member.guild.id, actorId: member.id, reason: `تواجد صوتي (${minutes} دقيقة)` });
        }
    });
}

function registerWarningExpirySystem(client) {
    const warningConfig = config.WARNING_SYSTEM;
    if (!warningConfig?.ENABLED) return;
    client.on(Events.GuildMemberAdd, member => scheduleWarningExpiry(member));
    client.on(Events.GuildMemberUpdate, (oldMember, newMember) => scheduleWarningExpiry(newMember));

    function scheduleWarningExpiry(member) {
        const warningRoles = warningConfig.WARNING_ROLES || {};
        for (const [level, roleId] of Object.entries(warningRoles)) {
            if (!member.roles.cache.has(roleId)) continue;
            const key = `${member.guild.id}:${member.id}:${roleId}`;
            if (warningTimers.has(key)) continue;
            const duration = parseDuration(warningConfig.EXPIRY?.[level]);
            if (!duration) continue;
            const timer = setTimeout(async () => {
                await member.roles.remove(roleId).catch(() => {});
                warningTimers.delete(key);
            }, duration);
            warningTimers.set(key, timer);
        }
    }
}

function validateConfigRuntime(client) {
    const required = [
        ['CHANNELS.BOT_ERROR_LOGS', config.CHANNELS?.BOT_ERROR_LOGS],
        ['POINTS_SYSTEM', config.POINTS_SYSTEM],
        ['VOICE_QUEUE', config.VOICE_QUEUE],
        ['ACTIVATION_SYSTEM', config.ACTIVATION_SYSTEM],
        ['STAFF_APPLICATION', config.STAFF_APPLICATION],
    ];
    const missing = required.filter(([, value]) => value === undefined).map(([key]) => key);
    if (missing.length) console.error(`[CONFIG] Missing runtime sections: ${missing.join(', ')}`);
    return missing;
}

function registerConfigRuntimeSystems(client) {
    validateConfigRuntime(client);
    registerSecuritySystem(client);
    registerPresenceSystem(client);
    registerWarningExpirySystem(client);
    console.log('[CONFIG SYSTEMS] Security, voice presence, and warning expiry registered.');
}

module.exports = { registerConfigRuntimeSystems, validateConfigRuntime };
