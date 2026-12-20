const { SlashCommandBuilder, MessageFlags } = require('discord.js');
const { buildQueueEmbed } = require('../systems/queueDisplaySystem');
const { isAuthorizedStaff } = require('../utils/permissions');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('viewqueue')
        .setDescription('عرض طوابير الانتظار الصوتية'),
    async execute(interaction) {
        if (!isAuthorizedStaff(interaction)) {
            return interaction.reply({ content: '❌ هذا الأمر للإدارة فقط.', flags: MessageFlags.Ephemeral });
        }
        const embed = buildQueueEmbed(interaction.guild, '📋 طوابير الانتظار');
        await interaction.reply({ embeds: [embed], flags: MessageFlags.Ephemeral });
    }
};
