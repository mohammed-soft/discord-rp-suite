const { SlashCommandBuilder, PermissionFlagsBits, ChannelType } = require('discord.js');
const { createSummonPanel } = require('../systems/summonSystem');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('summon')
        .setDescription('إنشاء لوحة الاستدعاء')
        .addChannelOption(option =>
            option.setName('channel')
                .setDescription('القناة لإنشاء اللوحة فيها')
                .setRequired(false)
                .addChannelTypes(ChannelType.GuildText))
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels),

    async execute(interaction) {
        const channel = interaction.options.getChannel('channel') || interaction.channel;
        
        await createSummonPanel(channel);
        await interaction.reply({ content: `✅ تم إنشاء لوحة الاستدعاء في ${channel}`, ephemeral: true });
    }
};