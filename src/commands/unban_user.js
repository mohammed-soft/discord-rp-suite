const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
const CONFIG = require('../config/config.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('unban_user')
        .setDescription('فك حظر عضو')
        .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers)
        .addStringOption(o => o.setName('userid').setDescription('آيدي العضو').setRequired(true))
        .addStringOption(o => o.setName('reason').setDescription('السبب').setRequired(false)),
    async execute(interaction) {
        const userId = interaction.options.getString('userid', true).trim();
        const reason = interaction.options.getString('reason') || 'فك حظر';
        await interaction.deferReply({ ephemeral: true });
        try {
            await interaction.guild.members.unban(userId, reason);
            const embed = new EmbedBuilder()
                .setTitle('✅ تم فك الحظر')
                .setColor(CONFIG.COLORS?.UNBAN || CONFIG.COLORS?.PRIMARY || '#5C623C')
                .addFields(
                    { name: 'العضو', value: `\`${userId}\``, inline: true },
                    { name: 'بواسطة', value: `${interaction.user}`, inline: true },
                    { name: 'السبب', value: reason, inline: false }
                )
                .setTimestamp();
            await interaction.editReply({ embeds: [embed] });
        } catch (e) {
            await interaction.editReply(`❌ تعذر فك الحظر: ${e.message}`);
        }
    }
};
