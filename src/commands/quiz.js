const { SlashCommandBuilder, PermissionFlagsBits, ChannelType } = require('discord.js');
const { startQuiz } = require('../systems/quizSystem');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('quiz')
        .setDescription('بدء كويز في قناة')
        .addChannelOption(option =>
            option.setName('channel')
                .setDescription('القناة لبدء الكويز فيها')
                .setRequired(false)
                .addChannelTypes(ChannelType.GuildText))
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages),

    async execute(interaction) {
        const channel = interaction.options.getChannel('channel') || interaction.channel;
        
        await startQuiz(channel);
        await interaction.reply({ content: `✅ تم بدء الكويز في ${channel}`, ephemeral: true });
    }
};