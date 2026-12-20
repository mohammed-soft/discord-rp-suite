const { SlashCommandBuilder, MessageFlags } = require('discord.js');
const { getUserWarningEmbed } = require('../systems/warningSystem');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('mywarn')
        .setDescription('عرض تحذيراتك'),
    async execute(interaction) {
        const embed = await getUserWarningEmbed(interaction.user.id, interaction.guild.id);
        await interaction.reply({ embeds: [embed], flags: MessageFlags.Ephemeral });
    }
};
