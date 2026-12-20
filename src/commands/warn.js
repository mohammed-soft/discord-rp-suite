const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
const { warnUser, getUserWarningEmbed } = require('../systems/warningSystem');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('warn')
        .setDescription('تحذير عضو في السيرفر')
        .addUserOption(option =>
            option.setName('user')
                .setDescription('العضو المراد تحذيره')
                .setRequired(true))
        .addStringOption(option =>
            option.setName('reason')
                .setDescription('سبب التحذير')
                .setRequired(true))
        .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers),

    async execute(interaction) {
        const user = interaction.options.getUser('user');
        const reason = interaction.options.getString('reason');
        const member = await interaction.guild.members.fetch(user.id).catch(() => null);

        if (!member) {
            return interaction.reply({ content: '❌ لم يتم العثور على العضو.', ephemeral: true });
        }

        if (member.id === interaction.user.id) {
            return interaction.reply({ content: '❌ لا يمكنك تحذير نفسك.', ephemeral: true });
        }

        if (member.roles.highest.position >= interaction.member.roles.highest.position) {
            return interaction.reply({ content: '❌ لا يمكنك تحذير شخص لديه رتبة أعلى أو مساوية لرتبتك.', ephemeral: true });
        }

        await interaction.deferReply();

        const result = await warnUser(member, reason, interaction.user, interaction.guild);

        if (result.success) {
            const embed = await getUserWarningEmbed(user.id, interaction.guild);
            await interaction.editReply({ content: result.message, embeds: [embed] });
        } else {
            await interaction.editReply({ content: result.message });
        }
    }
};