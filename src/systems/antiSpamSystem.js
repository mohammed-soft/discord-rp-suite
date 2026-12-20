const { Events, EmbedBuilder, PermissionsBitField } = require('discord.js');
const protectionConfig = require('../config/protection.config.js');
const channelsConfig = require('../config/channels.config.js');

const messageCounts = new Map();
const violationCounts = new Map();

function registerAntiSpam(client) {
    client.on(Events.MessageCreate, async (message) => {
        if (message.author.bot || !message.guild) return;
        
        // Exclude Admins
        if (message.member.permissions.has(PermissionsBitField.Flags.Administrator)) return;
        
        const config = protectionConfig.ANTI_SPAM;
        const protConfig = protectionConfig.PROTECTION;
        if (!config || !protConfig || !protConfig.ENABLED) return;
        
        // 1. Dot Spam / Blank Message Check
        const content = message.content.trim();
        if (content === '.' || content === '..' || content === '') {
            await message.delete().catch(()=>{});
            try { await message.author.send(protConfig.MESSAGES?.DOT_SPAM_DM.replace('{SERVER_NAME}', message.guild.name) || 'ممنوع التنقيط'); } catch(e){}
            return;
        }
        
        // 2. Message Spam Check
        const userId = message.author.id;
        const now = Date.now();
        
        if (!messageCounts.has(userId)) {
            messageCounts.set(userId, { count: 1, lastMessage: now });
        } else {
            const userData = messageCounts.get(userId);
            if (now - userData.lastMessage > config.INTERVAL) {
                // Reset if interval passed
                userData.count = 1;
                userData.lastMessage = now;
            } else {
                userData.count++;
                if (userData.count >= config.THRESHOLD) {
                    // MUTE USER
                    messageCounts.delete(userId);
                    const violationCount = (violationCounts.get(userId) || 0) + 1;
                    violationCounts.set(userId, violationCount);
                    
                    const muteRole = protConfig.MUTE_ROLE_ID;
                    if (muteRole && message.guild.roles.cache.has(muteRole)) {
                        await message.member.roles.add(muteRole).catch(()=>{});
                        
                        // Log
                        const logChannelId = channelsConfig.CHANNELS.AUTO_MUTE_PROTECTION || channelsConfig.CHANNELS.MUTE_TIMEOUTS;
                        const logChannel = client.channels.cache.get(logChannelId);
                        if (logChannel) {
                            const logMessages = protConfig.MESSAGES || {};
                            const durationMinutes = Math.ceil(config.MUTE_DURATION / 60000);
                            const replaceTokens = value => String(value || '')
                                .replaceAll('{DURATION}', durationMinutes)
                                .replaceAll('{VIOLATION_COUNT}', violationCount)
                                .replaceAll('{USER}', `<@${userId}>`)
                                .replaceAll('{USER_TAG}', message.author.tag)
                                .replaceAll('{USER_ID}', userId)
                                .replaceAll('{MESSAGE}', message.content)
                                .replaceAll('{WORD}', 'spam')
                                .replaceAll('{CHANNEL}', `<#${message.channel.id}>`)
                                .replaceAll('{CHANNEL_NAME}', message.channel.name)
                                .replaceAll('{TIMESTAMP}', Math.floor(Date.now() / 1000));
                            const embed = new EmbedBuilder()
                                .setTitle(logMessages.LOG_TITLE || '🔴 ميوت تلقائي - كلمة ممنوعة')
                                .setColor('#E74C3C')
                                .setDescription(replaceTokens(logMessages.LOG_DESCRIPTION) || `**👤 اللاعب المخالف:** <@${userId}>\n**📍 الروم:** <#${message.channel.id}>`)
                                .setTimestamp();
                            await logChannel.send({ embeds: [embed] }).catch(()=>{});
                        }
                        
                        try {
                            const dmMsg = protConfig.MESSAGES?.MUTE_DM_DESCRIPTION
                                ?.replace('{DURATION}', config.MUTE_DURATION / 60000)
                                ?.replace('{SERVER_NAME}', message.guild.name) || 'تم إعطاؤك ميوت بسبب السبام.';
                            await message.author.send(dmMsg);
                        } catch(e) {}
                        
                        // Unmute after duration
                        setTimeout(async () => {
                            const currentMember = await message.guild.members.fetch(userId).catch(()=>null);
                            if (currentMember && currentMember.roles.cache.has(muteRole)) {
                                await currentMember.roles.remove(muteRole).catch(()=>{});
                                try { await currentMember.send(protConfig.MESSAGES?.UNMUTE_DM_DESCRIPTION?.replace('{SERVER_NAME}', message.guild.name) || 'تم فك الميوت عنك.'); } catch(e){}
                            }
                        }, config.MUTE_DURATION);
                    }
                }
            }
        }
    });
}

module.exports = { registerAntiSpam };
