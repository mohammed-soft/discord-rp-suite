const { SlashCommandBuilder, EmbedBuilder, MessageFlags } = require('discord.js');
const { getUserQueuePosition } = require('../systems/queueDisplaySystem');
const CONFIG = require('../config/config.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('myqueue')
        .setDescription('معرفة ترتيبك في طابور الانتظار'),
    async execute(interaction) {
        const info = getUserQueuePosition(interaction.guild, interaction.user.id);
        if (!info) {
            return interaction.reply({ content: '❌ أنت غير موجود في أي طابور انتظار حالياً.', flags: MessageFlags.Ephemeral });
        }
        const embed = new EmbedBuilder()
            .setTitle('📋 ترتيبك في الطابور')
            .setColor(CONFIG.COLORS?.PRIMARY || '#5C623C')
            .setDescription(`**الطابور:** ${info.queue}\n**ترتيبك:** ${info.position} / ${info.total}`)
            .setTimestamp();
        await interaction.reply({ embeds: [embed], flags: MessageFlags.Ephemeral });
    }
};
