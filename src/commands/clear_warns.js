const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
const { clearUserWarnings, getUserWarningEmbed } = require('../systems/warningSystem');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('clear_warns')
        .setDescription('مسح جميع تحذيرات عضو')
        .addUserOption(option =>
            option.setName('user')
                .setDescription('العضو المراد مسح تحذيراته')
                .setRequired(true))
        .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers),

    async execute(interaction) {
        const user = interaction.options.getUser('user');
        const member = await interaction.guild.members.fetch(user.id).catch(() => null);

        if (!member) {
            return interaction.reply({ content: '❌ لم يتم العثور على العضو.', ephemeral: true });
        }

        await interaction.deferReply();

        const result = await clearUserWarnings(member, interaction.user, interaction.guild);

        if (result.success) {
            const embed = await getUserWarningEmbed(user.id, interaction.guild);
            await interaction.editReply({ content: result.message, embeds: [embed] });
        } else {
            await interaction.editReply({ content: result.message });
        }
    }
};