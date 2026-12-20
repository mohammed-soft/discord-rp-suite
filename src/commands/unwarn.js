const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
const { unwarnUser, getUserWarningEmbed } = require('../systems/warningSystem');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('unwarn')
        .setDescription('إزالة تحذير من عضو')
        .addUserOption(option =>
            option.setName('user')
                .setDescription('العضو المراد إزالة التحذير منه')
                .setRequired(true))
        .addIntegerOption(option =>
            option.setName('warning_id')
                .setDescription('معرف التحذير (آخر تحذير إذا لم يتم تحديده)')
                .setRequired(false))
        .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers),

    async execute(interaction) {
        const user = interaction.options.getUser('user');
        const warningId = interaction.options.getInteger('warning_id');
        const member = await interaction.guild.members.fetch(user.id).catch(() => null);

        if (!member) {
            return interaction.reply({ content: '❌ لم يتم العثور على العضو.', ephemeral: true });
        }

        await interaction.deferReply();

        const { getUserWarnings } = require('../systems/warningSystem');
        const warnings = await getUserWarnings(user.id, interaction.guild.id);

        if (warnings.length === 0) {
            return interaction.editReply({ content: '❌ هذا العضو ليس لديه أي تحذيرات.' });
        }

        const targetWarningId = warningId || warnings[warnings.length - 1].id;

        const result = await unwarnUser(member, targetWarningId, interaction.user, interaction.guild);

        if (result.success) {
            const embed = await getUserWarningEmbed(user.id, interaction.guild);
            await interaction.editReply({ content: result.message, embeds: [embed] });
        } else {
            await interaction.editReply({ content: result.message });
        }
    }
};