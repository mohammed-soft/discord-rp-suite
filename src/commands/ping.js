const { SlashCommandBuilder, EmbedBuilder, MessageFlags } = require('discord.js');
const CONFIG = require('../config/config.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('ping')
        .setDescription('فحص استجابة البوت و API'),
    async execute(interaction) {
        const start = Date.now();
        await interaction.deferReply({ flags: MessageFlags.Ephemeral });
        const api = Date.now() - start;
        const ws = interaction.client.ws.ping;
        const embed = new EmbedBuilder()
            .setTitle('🏓 Ping')
            .setColor(CONFIG.COLORS?.PRIMARY || '#5C623C')
            .addFields(
                { name: 'Bot Latency', value: `${api}ms`, inline: true },
                { name: 'API Latency', value: ws === -1 ? 'Connecting...' : `${ws}ms`, inline: true },
                { name: 'Status', value: 'Online', inline: true }
            )
            .setFooter({ text: CONFIG.SERVER_NAME || interaction.guild?.name || 'discord-rp-suite' })
            .setTimestamp();
        await interaction.editReply({ embeds: [embed] });
    }
};
