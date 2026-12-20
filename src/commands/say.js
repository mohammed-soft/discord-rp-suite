const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { isAuthorizedStaff } = require('../utils/permissions');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('say')
        .setDescription('إرسال رسالة عبر البوت')
        .addStringOption(o => o.setName('message').setDescription('النص').setRequired(true))
        .addChannelOption(o => o.setName('channel').setDescription('القناة').setRequired(false)),
    async execute(interaction) {
        if (!isAuthorizedStaff(interaction)) {
            return interaction.reply({ content: '❌ للإدارة فقط.', ephemeral: true });
        }
        const channel = interaction.options.getChannel('channel') || interaction.channel;
        const message = interaction.options.getString('message', true);
        await channel.send({ content: message.slice(0, 2000) });
        await interaction.reply({ content: '✅ تم الإرسال.', ephemeral: true });
    }
};
