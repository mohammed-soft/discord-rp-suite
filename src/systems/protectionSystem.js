const { Events, EmbedBuilder, PermissionsBitField } = require('discord.js');
const channelsConfig = require('../config/channels.config.js');
const antiLinkConfig = require('../config/antiLinkConfig.js');

function registerProtectionLogs(client) {
    // ANTI-LINK SYSTEM
    client.on(Events.MessageCreate, async (message) => {
        if (message.author.bot || !message.guild) return;
        
        // Admins bypass anti-link
        if (message.member.permissions.has(PermissionsBitField.Flags.Administrator)) return;
        
        const config = antiLinkConfig.ANTI_LINK;
        if (!config || !config.ENABLED) return;
        
        // Exclude categories/channels
        if (config.EXCLUDED_CATEGORIES?.includes(message.channel.parentId)) return;
        if (config.EXCLUDED_CHANNELS?.includes(message.channel.id)) return;
        
        // Exclude specific links
        const content = message.content.toLowerCase();
        let isAllowedLink = false;
        if (config.ALLOWED_LINKS) {
            for (const link of config.ALLOWED_LINKS) {
                if (content.includes(link.toLowerCase())) {
                    isAllowedLink = true;
                    break;
                }
            }
        }
        if (isAllowedLink) return;
        
        // Simple Link Regex
        const linkRegex = /(https?:\/\/[^\s]+)/g;
        if (linkRegex.test(content)) {
            await message.delete().catch(()=>{});
            
            try {
                const warnMsg = await message.channel.send({ content: `<@${message.author.id}>, ❌ **${config.MESSAGES?.WARNING_TITLE || 'ممنوع إرسال الروابط'}**` });
                setTimeout(() => warnMsg.delete().catch(()=>{}), 5000);
            } catch(e) {}
            
            const logChannel = client.channels.cache.get(channelsConfig.CHANNELS.PROTECTION_LOG);
            if (logChannel) {
                const embed = new EmbedBuilder()
                    .setTitle('🛡️ نظام الحماية (Anti-Link)')
                    .setColor('#E74C3C')
                    .addFields(
                        { name: '👤 العضو', value: `<@${message.author.id}>`, inline: true },
                        { name: '💬 الروم', value: `<#${message.channel.id}>`, inline: true },
                        { name: '🔗 الرابط المخالف', value: message.content, inline: false }
                    ).setTimestamp();
                await logChannel.send({ embeds: [embed] }).catch(()=>{});
            }
        }
    });
}

module.exports = { registerProtectionLogs };
