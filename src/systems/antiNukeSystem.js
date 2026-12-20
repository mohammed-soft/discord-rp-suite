const { Events, EmbedBuilder, AuditLogEvent, PermissionsBitField } = require('discord.js');
const antinukeConfig = require('../config/antinuke.config.js');
const protectionConfig = require('../config/protection.config.js');
const channelsConfig = require('../config/channels.config.js');

const actionTracker = new Map();

// Helper to track actions and strip roles if limit exceeded
async function checkAntiNuke(guild, executor, actionType, limitConfig) {
    if (!limitConfig || !antinukeConfig.ENABLED) return;
    
    // Ignore Bots and Whitelisted Users
    if (executor.bot) return;
    if (antinukeConfig.WHITELIST?.includes(executor.id)) return;
    
    const key = `${executor.id}_${actionType}`;
    const now = Date.now();
    
    if (!actionTracker.has(key)) {
        actionTracker.set(key, []);
    }
    
    const timestamps = actionTracker.get(key);
    timestamps.push(now);
    
    // Remove old timestamps
    const timeframe = limitConfig.timeMs || limitConfig.TIME_FRAME;
    const validTimestamps = timestamps.filter(t => now - t <= timeframe);
    actionTracker.set(key, validTimestamps);
    
    // Check if limit exceeded
    const limitCount = limitConfig.count || limitConfig.LIMIT;
    if (validTimestamps.length >= limitCount) {
        // NUKE DETECTED!
        actionTracker.delete(key);
        
        try {
            const member = await guild.members.fetch(executor.id);
            const isWhitelistedByRole = member.roles.cache.some(role => antinukeConfig.WHITELIST?.includes(role.id) || protectionConfig.PROTECTION_SYSTEM?.WHITELIST_ROLE_IDS?.includes(role.id));
            if (isWhitelistedByRole) return false;
            if (member && member.bannable && member.id !== guild.ownerId) {
                // Strip all roles
                const rolesToRemove = member.roles.cache.filter(r => r.id !== guild.id);
                await member.roles.remove(rolesToRemove).catch(()=>{});
                
                // Ban the user to protect server
                await member.ban({ reason: `Anti-Nuke: Exceeded limit for ${actionType}` }).catch(()=>{});
            }
            
            // Log Incident
            const logChannel = guild.client.channels.cache.get(channelsConfig.CHANNELS.PROTECTION_LOG || antinukeConfig.LOG_CHANNEL_ID);
            if (logChannel) {
                const embed = new EmbedBuilder()
                    .setTitle('🚨 **خطر عالي: تم تفعيل الـ Anti-Nuke!**')
                    .setColor('#FF0000')
                    .setDescription(`**تم رصد محاولة تخريب للسيرفر!**\n\n**👤 الإداري المخرب:** <@${executor.id}>\n**🛠️ الإجراء الذي قام به:** ${actionType}\n**🛑 العقوبة:** سحب رتب وحظر فوراً.`)
                    .setTimestamp();
                await logChannel.send({ content: '@everyone', embeds: [embed] }).catch(()=>{});
            }
        } catch (e) {
            console.error('[ANTI-NUKE] Error punishing user:', e);
        }
        return true; // Nuke triggered
    }
    return false;
}

function registerAntiNuke(client) {
    // 1. Channel Deletions
    client.on(Events.ChannelDelete, async (channel) => {
        const guild = channel.guild;
        if (!guild) return;
        
        const fetchedLogs = await guild.fetchAuditLogs({ limit: 1, type: AuditLogEvent.ChannelDelete }).catch(()=>null);
        if (!fetchedLogs) return;
        const deletionLog = fetchedLogs.entries.first();
        if (!deletionLog || deletionLog.target.id !== channel.id) return;
        
        const executor = deletionLog.executor;
        const isNuke = await checkAntiNuke(guild, executor, 'CHANNEL_DELETE', protectionConfig.ANTI_NUKE?.CHANNEL_DELETE);
        
        if (isNuke && antinukeConfig.RESTORE?.RESTORE_SETTINGS) {
            // Restore Channel
            try {
                await guild.channels.create({
                    name: channel.name,
                    type: channel.type,
                    parent: channel.parentId,
                    permissionOverwrites: channel.permissionOverwrites.cache.map(v => v),
                    position: channel.position,
                    reason: 'Anti-Nuke Auto Restore'
                });
            } catch(e){}
        }
    });

    // 2. Role Deletions
    client.on(Events.RoleDelete, async (role) => {
        const guild = role.guild;
        if (!guild) return;
        
        const fetchedLogs = await guild.fetchAuditLogs({ limit: 1, type: AuditLogEvent.RoleDelete }).catch(()=>null);
        if (!fetchedLogs) return;
        const deletionLog = fetchedLogs.entries.first();
        if (!deletionLog || deletionLog.target.id !== role.id) return;
        
        const executor = deletionLog.executor;
        await checkAntiNuke(guild, executor, 'ROLE_DELETE', protectionConfig.ANTI_NUKE?.ROLE_DELETE);
    });

    // 3. Kick/Ban Mass Action
    client.on(Events.GuildBanAdd, async (ban) => {
        const guild = ban.guild;
        const fetchedLogs = await guild.fetchAuditLogs({ limit: 1, type: AuditLogEvent.MemberBanAdd }).catch(()=>null);
        if (!fetchedLogs) return;
        const log = fetchedLogs.entries.first();
        if (!log || log.target.id !== ban.user.id) return;
        
        const executor = log.executor;
        await checkAntiNuke(guild, executor, 'MASS_BAN', protectionConfig.ANTI_NUKE?.BAN_KICK || antinukeConfig.ANTI_KICK_BAN);
    });
}

module.exports = { registerAntiNuke };
