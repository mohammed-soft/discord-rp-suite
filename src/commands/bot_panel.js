const { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, PermissionsBitField } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('bot_panel')
        .setDescription('لوحة التحكم بالبوت (إرسال اللوحات، إعدادات، تحكم)'),
    async execute(interaction) {
        if (!interaction.member.permissions.has(PermissionsBitField.Flags.Administrator)) {
            return interaction.reply({ content: '❌ لا تملك صلاحية لاستخدام هذا الأمر.', ephemeral: true });
        }

        const embed = new EmbedBuilder()
            .setTitle('⚙️ لوحة التحكم الشاملة للبوت')
            .setColor('#2C3E50')
            .setDescription('مرحباً بك في لوحة تحكم البوت المطوّرة.\nاختر الإجراء الذي تود القيام به من الأزرار بالأسفل.')
            .addFields(
                { name: '📊 اللوحات', value: 'إرسال أو تحديث لوحات السيرفر (التذاكر، الإدارة، الاقتراحات)', inline: false },
                { name: '🔧 الإعدادات', value: 'إعادة تحميل الإعدادات من ملفات الكونفق', inline: false }
            )
            .setFooter({ text: 'Bot Control Panel • V4' })
            .setTimestamp();

        const row = new ActionRowBuilder().addComponents(
            new ButtonBuilder()
                .setCustomId('ctrl_send_panels')
                .setLabel('تحديث / إرسال اللوحات')
                .setEmoji('📤')
                .setStyle(ButtonStyle.Primary),
            new ButtonBuilder()
                .setCustomId('ctrl_reload_config')
                .setLabel('إعادة تحميل الإعدادات')
                .setEmoji('🔄')
                .setStyle(ButtonStyle.Success)
        );

        await interaction.reply({ embeds: [embed], components: [row], ephemeral: true });
    }
};