const fs = require('fs');
const path = require('path');
const cron = require('node-cron');
const { EmbedBuilder } = require('discord.js');
const banConfig = require('../config/ban.config.js');
const channelsConfig = require('../config/channels.config.js');

const bansFilePath = path.join(__dirname, '..', '..', 'data', 'active_bans.json');

function loadBans() {
    try {
        if (!fs.existsSync(bansFilePath)) {
            const dir = path.dirname(bansFilePath);
            if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
            fs.writeFileSync(bansFilePath, JSON.stringify({}));
            return {};
        }
        return JSON.parse(fs.readFileSync(bansFilePath, 'utf8'));
    } catch (e) {
        return {};
    }
}

function saveBans(data) {
    try {
        const dir = path.dirname(bansFilePath);
        if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
        fs.writeFileSync(bansFilePath, JSON.stringify(data, null, 2));
    } catch (e) {}
}

async function unbanUser(client, guildId, userId, reason = 'انتهاء مدة الحظر التلقائي') {
    try {
        const guild = client.guilds.cache.get(guildId) || await client.guilds.fetch(guildId).catch(() => null);
        if (!guild) return;

        const banCfg = banConfig.BAN_SYSTEM || {};

        // 1. Remove Discord Ban
        await guild.bans.remove(userId, reason).catch(() => {});

        // 2. Remove Temp Ban Role if member in guild
        const tempBanRoleId = banCfg.TEMP_BAN_ROLE_ID || 'YOUR_DISCORD_ID'; // Temp Ban Role (رتبة الباند المؤقت)
        const member = await guild.members.fetch(userId).catch(() => null);
        if (member && tempBanRoleId && member.roles.cache.has(tempBanRoleId)) {
            await member.roles.remove(tempBanRoleId).catch(() => {});
        }

        // 3. Send DM to User
        try {
            const user = await client.users.fetch(userId).catch(() => null);
            if (user) {
                const dmTitle = (banCfg.MESSAGES?.AUTO_UNBAN_DM_TITLE || '🔓 | انتهاء مدة الحظر').trim();
                const dmDesc = (banCfg.MESSAGES?.AUTO_UNBAN_DM_DESCRIPTION || '')
                    .replace('{SERVER_NAME}', guild.name)
                    .replace('{REASON}', reason);

                const embed = new EmbedBuilder()
                    .setTitle(dmTitle)
                    .setColor('#2ECC71')
                    .setDescription(dmDesc || `تم فك الحظر عنك تلقائياً في سيرفر **${guild.name}** بسبب انتهاء المدة.`)
                    .setFooter({ text: guild.name, iconURL: guild.iconURL({ dynamic: true }) ?? undefined })
                    .setTimestamp();
                await user.send({ embeds: [embed] }).catch(() => {});
            }
        } catch (e) {}

        // 4. Send Log to Ban Channel
        const logChannelId = banCfg.LOG_CHANNEL_ID || banCfg.BAN_LOG_CHANNEL_ID || channelsConfig.ADMIN_LOGS?.BAN || 'YOUR_DISCORD_ID'; // Channel: #logs-channel [Text]
        const logChannel = guild.channels.cache.get(logChannelId) || await guild.channels.fetch(logChannelId).catch(() => null);
        if (logChannel && logChannel.isTextBased()) {
            const logTitle = banCfg.MESSAGES?.AUTO_UNBAN_LOG_TITLE || '🔓 فك حظر تلقائي - انتهاء المدة';
            const logEmbed = new EmbedBuilder()
                .setTitle(logTitle)
                .setColor('#2ECC71')
                .addFields(
                    { name: '👤 العضو', value: `<@${userId}> (\`${userId}\`)`, inline: true },
                    { name: '📋 سبب الحظر', value: reason, inline: true },
                    { name: '⏰ الحالة', value: 'تم فك الحظر تلقائياً بواسطة النظام', inline: false }
                )
                .setFooter({ text: 'Discord RP Suite • نظام الحظر' })
                .setTimestamp();
            await logChannel.send({ embeds: [logEmbed] }).catch(() => {});
        }

        console.log(`🔓 [AUTO UNBAN] Successfully auto-unbanned user ${userId} in ${guild.name}`);
    } catch (err) {
        console.error(`[AUTO UNBAN ERROR] Failed unbanning user ${userId}:`, err.message);
    }
}

function registerActiveTempBan(guildId, userId, durationMinutes, reason = 'حظر مؤقت', adminId = null) {
    const key = `${guildId}:${userId}`;
    const expiresAt = Date.now() + (durationMinutes * 60 * 1000);

    const bans = loadBans();
    bans[key] = {
        guildId,
        userId,
        reason,
        adminId,
        expiresAt,
        startedAt: Date.now()
    };
    saveBans(bans);
    console.log(`🚫 [AUTO UNBAN REGISTER] Scheduled temp ban for ${userId} (${durationMinutes} min)`);
}

function removeActiveTempBan(guildId, userId) {
    const key = `${guildId}:${userId}`;
    const bans = loadBans();
    if (bans[key]) {
        delete bans[key];
        saveBans(bans);
    }
}

async function checkAndProcessExpiredBans(client) {
    const bans = loadBans();
    const now = Date.now();
    let count = 0;

    for (const [key, ban] of Object.entries(bans)) {
        if (ban.expiresAt <= now) {
            delete bans[key];
            await unbanUser(client, ban.guildId, ban.userId, ban.reason || 'انتهاء مدة الحظر المؤقت');
            count++;
        }
    }

    if (count > 0) {
        saveBans(bans);
        console.log(`✅ [AUTO UNBAN] Processed ${count} expired ban(s)`);
    }
}

function startAutoUnbanCron(client) {
    const banCfg = banConfig.BAN_SYSTEM || {};
    if (!banCfg.AUTO_UNBAN_ENABLED) return;

    // Check immediately on startup
    void checkAndProcessExpiredBans(client);

    const cronInterval = banCfg.CRON_INTERVAL || '*/10 * * * *';
    cron.schedule(cronInterval, async () => {
        await checkAndProcessExpiredBans(client);
    });

    console.log(`✅ [AUTO UNBAN] Cron job started with interval (${cronInterval})`);
}

module.exports = {
    registerActiveTempBan,
    removeActiveTempBan,
    unbanUser,
    checkAndProcessExpiredBans,
    startAutoUnbanCron
};
