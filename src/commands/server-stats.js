const { SlashCommandBuilder, PermissionFlagsBits, ChannelType, MessageFlags } = require('discord.js');
const { sendServerStatusEmbed } = require('../systems/serverStatusSystem');
const config = require('../config/config.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('server-stats')
        .setDescription('📡 إرسال / تحديث لوحة حالة ستاتس السيرفر الرسمية')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
        .addChannelOption(option =>
            option.setName('channel')
                .setDescription('الروم المراد نشر ستاتس السيرفر فيه (اختياري - الافتراضي من الإعدادات)')
                .addChannelTypes(ChannelType.GuildText, ChannelType.GuildAnnouncement)
                .setRequired(false)
        )
        .addBooleanOption(option =>
            option.setName('force_new')
                .setDescription('إرسال رسالة جديدة بدلاً من تحديث الرسالة السابقة')
                .setRequired(false)
        ),
    async execute(interaction) {
        await interaction.deferReply({ flags: [MessageFlags.Ephemeral] });

        const targetChannel = interaction.options.getChannel('channel');
        const forceNew = interaction.options.getBoolean('force_new') || false;
        const channelId = targetChannel?.id || config.SERVER_STATUS_EMBED?.CHANNEL_ID;

        if (!channelId) {
            return interaction.editReply({ content: '❌ لم يتم تحديد روم لإرسال ستاتس السيرفر.' });
        }

        const result = await sendServerStatusEmbed(interaction.client, {
            channelId,
            forceNew,
            force: true
        });

        if (result.success) {
            return interaction.editReply({ content: `✅ ${result.message}` });
        } else {
            return interaction.editReply({ content: `❌ ${result.message}` });
        }
    },
};
