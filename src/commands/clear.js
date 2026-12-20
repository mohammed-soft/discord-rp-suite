const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
const CONFIG = require('../config/config.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('clear')
        .setDescription('حذف رسائل من القناة')
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages)
        .addIntegerOption(o => o.setName('amount').setDescription('1-100').setMinValue(1).setMaxValue(100).setRequired(true)),
    async execute(interaction) {
        const amount = interaction.options.getInteger('amount', true);
        await interaction.deferReply({ ephemeral: true });
        const deleted = await interaction.channel.bulkDelete(amount, true).catch(() => null);
        if (!deleted) return interaction.editReply('❌ تعذر حذف الرسائل.');
        const logId = CONFIG.CLEAR_COMMAND?.LOG_CHANNEL_ID;
        if (logId) {
            const log = interaction.guild.channels.cache.get(logId);
            if (log) {
                const embed = new EmbedBuilder()
                    .setTitle('🗑️ مسح رسائل')
                    .setColor(CONFIG.COLORS?.PRIMARY || '#5C623C')
                    .addFields(
                        { name: 'القناة', value: `${interaction.channel}`, inline: true },
                        { name: 'العدد', value: `${deleted.size}`, inline: true },
                        { name: 'بواسطة', value: `${interaction.user}`, inline: true }
                    )
                    .setTimestamp();
                await log.send({ embeds: [embed] }).catch(() => {});
            }
        }
        await interaction.editReply(`✅ تم حذف ${deleted.size} رسالة.`);
    }
};
