const fs = require('fs');
const path = require('path');
const { EmbedBuilder } = require('discord.js');
const config = require('../config/config.js');
const channelsConfig = require('../config/channels.config.js');

const mutesFilePath = path.join(__dirname, '..', '..', 'data', 'active_mutes.json');
const activeTimers = new Map();

function loadMutes() {
    try {
        if (!fs.existsSync(mutesFilePath)) {
            const dir = path.dirname(mutesFilePath);
            if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
            fs.writeFileSync(mutesFilePath, JSON.stringify({}));
            return {};
        }
        return JSON.parse(fs.readFileSync(mutesFilePath, 'utf8'));
    } catch (e) {
        return {};
    }
}

function saveMutes(data) {
    try {
        const dir = path.dirname(mutesFilePath);
        if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
        fs.writeFileSync(mutesFilePath, JSON.stringify(data, null, 2));
    } catch (e) {}
}

function getMuteRoleId() {
    return config.WARNINGS_ENHANCED?.MUTE_ROLE_ID || config.PROTECTION?.MUTE_ROLE_ID || 'YOUR_DISCORD_ID'; // Channel: #logs-channel [Text]
}

async function unmuteMember(client, guildId, userId, reason = 'انتهاء مدة الميوت التلقائي') {
    try {
        const guild = client.guilds.cache.get(guildId) || await client.guilds.fetch(guildId).catch(() => null);
        if (!guild) return;

        const member = await guild.members.fetch(userId).catch(() => null);
        const muteRoleId = getMuteRoleId();

        if (member && muteRoleId && member.roles.cache.has(muteRoleId)) {
            await member.roles.remove(muteRoleId).catch(() => {});

            // Send DM
            try {
                const dmEmbed = new EmbedBuilder()
                    .setTitle('✅ تم فك الإسكات (Mute)')
                    .setDescription(`تم فك الميوت عنك تلقائياً في سيرفر **${guild.name}**.\n**السبب:** ${reason}`)
                    .setColor('#2ECC71')
                    .setFooter({ text: guild.name, iconURL: guild.iconURL({ dynamic: true }) ?? undefined })
                    .setTimestamp();
                await member.send({ embeds: [dmEmbed] }).catch(() => {});
            } catch (e) {}

            // Send Log
            const logChannelId = channelsConfig.LOG_CHANNELS?.TIMEOUTS || channelsConfig.CHANNELS?.MUTE_LOG_CHANNEL;
            if (logChannelId) {
                const logChannel = guild.channels.cache.get(logChannelId);
                if (logChannel) {
                    const logEmbed = new EmbedBuilder()
                        .setTitle('🔊 فك ميوت تلقائي - انتهاء المدة')
                        .setColor('#2ECC71')
                        .addFields(
                            { name: 'العضو', value: `<@${userId}>`, inline: true },
                            { name: 'السبب', value: reason, inline: true }
                        )
                        .setTimestamp();
                    await logChannel.send({ embeds: [logEmbed] }).catch(() => {});
                }
            }

            console.log(`🔊 [MUTE EXPIRY] Auto-unmuted user ${userId} in ${guild.name}`);
        }
    } catch (err) {
        console.error(`[MUTE UNMUTE ERROR] Failed unmuting ${userId}:`, err.message);
    }
}

function registerActiveMute(client, guildId, userId, durationMinutes, reason = 'مخالفة القوانين', adminId = null) {
    const key = `${guildId}:${userId}`;
    const expiresAt = Date.now() + (durationMinutes * 60 * 1000);

    const mutes = loadMutes();
    mutes[key] = {
        guildId,
        userId,
        reason,
        adminId,
        expiresAt,
        startedAt: Date.now()
    };
    saveMutes(mutes);

    if (activeTimers.has(key)) {
        clearTimeout(activeTimers.get(key));
    }

    const timer = setTimeout(async () => {
        activeTimers.delete(key);
        const curMutes = loadMutes();
        delete curMutes[key];
        saveMutes(curMutes);
        await unmuteMember(client, guildId, userId, 'انتهاء مدة الميوت');
    }, durationMinutes * 60 * 1000);

    activeTimers.set(key, timer);
    console.log(`🔇 [MUTE REGISTER] Scheduled mute for ${userId} (${durationMinutes} min)`);
}

function clearActiveMute(guildId, userId) {
    const key = `${guildId}:${userId}`;
    if (activeTimers.has(key)) {
        clearTimeout(activeTimers.get(key));
        activeTimers.delete(key);
    }
    const mutes = loadMutes();
    if (mutes[key]) {
        delete mutes[key];
        saveMutes(mutes);
    }
}

async function recoverPendingMutes(client) {
    console.log('🔇 [MuteRecovery] Starting recovery of pending mutes from storage...');
    const mutes = loadMutes();
    const now = Date.now();
    const entries = Object.entries(mutes);
    let restoredCount = 0;
    let expiredCount = 0;

    for (const [key, mute] of entries) {
        const remainingMs = mute.expiresAt - now;

        if (remainingMs <= 0) {
            // Already expired while offline
            delete mutes[key];
            await unmuteMember(client, mute.guildId, mute.userId, 'انتهاء مدة الميوت أثناء توقف البوت');
            expiredCount++;
        } else {
            // Schedule remaining time
            if (activeTimers.has(key)) clearTimeout(activeTimers.get(key));

            const timer = setTimeout(async () => {
                activeTimers.delete(key);
                const curMutes = loadMutes();
                delete curMutes[key];
                saveMutes(curMutes);
                await unmuteMember(client, mute.guildId, mute.userId, 'انتهاء مدة الميوت');
            }, remainingMs);

            activeTimers.set(key, timer);
            restoredCount++;
        }
    }

    saveMutes(mutes);
    console.log(`✅ [MuteRecovery] Recovery complete - ${restoredCount} mute(s) re-scheduled, ${expiredCount} expired mute(s) processed`);

    // Periodic check every 15 minutes
    setInterval(async () => {
        const cur = loadMutes();
        const curTime = Date.now();
        for (const [k, m] of Object.entries(cur)) {
            if (m.expiresAt <= curTime) {
                delete cur[k];
                if (activeTimers.has(k)) {
                    clearTimeout(activeTimers.get(k));
                    activeTimers.delete(k);
                }
                await unmuteMember(client, m.guildId, m.userId, 'انتهاء مدة الميوت');
            }
        }
        saveMutes(cur);
    }, 15 * 60 * 1000);
}

module.exports = {
    registerActiveMute,
    clearActiveMute,
    recoverPendingMutes,
    unmuteMember
};
