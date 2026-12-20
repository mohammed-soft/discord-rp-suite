const { SlashCommandBuilder, PermissionFlagsBits, MessageFlags } = require('discord.js');
const { buildBanTimesEmbeds } = require('../systems/banTimesSystem');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('bantime')
        .setDescription('📢 إرسال لوحة قوانين ومدد الحظر في هذا الروم')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

    async execute(interaction) {
        await interaction.deferReply({ flags: [MessageFlags.Ephemeral] });

        const embeds = buildBanTimesEmbeds(interaction.guild);
        if (embeds.length === 0) {
            return interaction.editReply({ content: '❌ لا توجد لائحة عقوبات مسجلة في الإعدادات.' });
        }

        for (const embed of embeds) {
            await interaction.channel.send({ embeds: [embed] });
        }

        return interaction.editReply({ content: '✅ تم إرسال لوحة ومدد الحظر بنجاح في هذه القناة.' });
    }
};
