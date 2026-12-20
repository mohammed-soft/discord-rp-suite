const { EmbedBuilder } = require('discord.js');
const voiceConfig = require('../config/voice.config.js');
const activationConfig = require('../config/activation.config.js');
const staffConfig = require('../config/staffManagement.config.js');
const CONFIG = require('../config/config.js');

function listQueueMembers(channel) {
    if (!channel?.members) return [];
    return [...channel.members.values()].filter(m => !m.user.bot);
}

function getQueues(guild) {
    return [
        { name: 'الدعم الفني', id: voiceConfig.VOICE_QUEUE?.WAITING_VC_ID },
        { name: 'التفعيل', id: activationConfig.ACTIVATION_SYSTEM?.ACTIVATION_WAITING_VC_ID },
        { name: 'المقابلات', id: staffConfig.STAFF_APPLICATION?.INTERVIEW_WAITING_VC_ID },
    ].map(q => ({ ...q, members: listQueueMembers(guild.channels.cache.get(q.id)) }));
}

function buildQueueEmbed(guild, title) {
    const embed = new EmbedBuilder()
        .setTitle(title)
        .setColor(CONFIG.COLORS?.PRIMARY || '#5C623C')
        .setTimestamp();
    for (const queue of getQueues(guild)) {
        const lines = queue.members.length
            ? queue.members.map((m, i) => `${i + 1}. ${m} \`${m.id}\``).join('\n')
            : 'لا يوجد أحد في الانتظار';
        embed.addFields({ name: queue.name, value: lines.slice(0, 1024), inline: false });
    }
    return embed;
}

function getUserQueuePosition(guild, userId) {
    for (const queue of getQueues(guild)) {
        const index = queue.members.findIndex(m => m.id === userId);
        if (index >= 0) return { queue: queue.name, position: index + 1, total: queue.members.length };
    }
    return null;
}

module.exports = { buildQueueEmbed, getUserQueuePosition };
