const {
    SlashCommandBuilder,
    PermissionFlagsBits,
    ChannelType,
    MessageFlags,
    ModalBuilder,
    TextInputBuilder,
    TextInputStyle,
    ActionRowBuilder
} = require('discord.js');
const {
    sendServerOpenMessage,
    sendServerClosedMessage,
    startAutoOpen,
    stopAutoOpen,
    getAutoOpenStatus,
    buildOpenDashboard,
    getAnnConfig,
    updateAnnConfigFile
} = require('../systems/announcementSystem');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('open')
        .setDescription('🚪 لوحة إدارة وإرسال إعلانات فتح وإغلاق السيرفر والجدولة التلقائية')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
        .addSubcommand(sub =>
            sub.setName('panel')
                .setDescription('🎛️ فتح لوحة التحكم التفاعلية الشاملة')
        )
        .addSubcommand(sub =>
            sub.setName('send')
                .setDescription('📢 إرسال إعلان فتح أو إغلاق السيرفر فوراً وحذف الإعلان السابق')
                .addStringOption(opt =>
                    opt.setName('status')
                        .setDescription('نوع الإعلان')
                        .setRequired(true)
                        .addChoices(
                            { name: '🟢 فتح السيرفر (The Server is Now Live)', value: 'open' },
                            { name: '🔴 إغلاق السيرفر (The Server is Now Closed)', value: 'closed' }
                        )
                )
                .addChannelOption(opt =>
                    opt.setName('channel')
                        .setDescription('قناة الإرسال (اختياري، الافتراضية محددة مسبقاً)')
                        .addChannelTypes(ChannelType.GuildText, ChannelType.GuildAnnouncement)
                        .setRequired(false)
                )
                .addStringOption(opt =>
                    opt.setName('message')
                        .setDescription('رسالة إضافية مخصصة (اختياري)')
                        .setRequired(false)
                )
        )
        .addSubcommand(sub =>
            sub.setName('schedule')
                .setDescription('⏰ تحديد أوقات الفتح التلقائي اليومية (مثل: 15:00, 21:00)')
                .addStringOption(opt =>
                    opt.setName('times')
                        .setDescription('الأوقات بتنسيق 24 ساعة مفصولة بفواصل (مثال: 15:00, 21:00, 03:00)')
                        .setRequired(true)
                )
                .addChannelOption(opt =>
                    opt.setName('channel')
                        .setDescription('قناة الإرسال (اختياري)')
                        .addChannelTypes(ChannelType.GuildText, ChannelType.GuildAnnouncement)
                        .setRequired(false)
                )
        )
        .addSubcommand(sub =>
            sub.setName('toggle')
                .setDescription('⚙️ تشغيل أو إيقاف الجدولة التلقائية للإعلانات')
                .addStringOption(opt =>
                    opt.setName('state')
                        .setDescription('الحالة المطلوبة')
                        .setRequired(true)
                        .addChoices(
                            { name: '🟢 تشغيل (ON)', value: 'on' },
                            { name: '🔴 إيقاف (OFF)', value: 'off' }
                        )
                )
        )
        .addSubcommand(sub =>
            sub.setName('status')
                .setDescription('📊 عرض حالة نظام الفتح التلقائي والأوقات المحددة')
        ),

    async execute(interaction) {
        if (!interaction.memberPermissions?.has(PermissionFlagsBits.Administrator)) {
            return interaction.reply({ content: '❌ هذا الأمر مخصص للمسؤولين فقط.', flags: MessageFlags.Ephemeral });
        }

        let subcommand = null;
        try {
            subcommand = interaction.options.getSubcommand();
        } catch (e) {
            subcommand = 'panel';
        }

        if (subcommand === 'panel' || !subcommand) {
            const view = buildOpenDashboard(interaction.guild, interaction.client);
            return await interaction.reply({ ...view, flags: MessageFlags.Ephemeral });
        }

        await interaction.deferReply({ flags: MessageFlags.Ephemeral });

        if (subcommand === 'send') {
            const statusType = interaction.options.getString('status');
            const channel = interaction.options.getChannel('channel');
            const customMessage = interaction.options.getString('message');
            const isClosed = statusType === 'closed';

            const res = isClosed 
                ? await sendServerClosedMessage(interaction.client, channel?.id, customMessage)
                : await sendServerOpenMessage(interaction.client, channel?.id, customMessage);

            return await interaction.editReply({ content: res.success ? `✅ ${res.message}` : `❌ ${res.message}` });
        }

        if (subcommand === 'schedule') {
            const timesStr = interaction.options.getString('times');
            const channel = interaction.options.getChannel('channel');
            const status = startAutoOpen(interaction.client, channel?.id, timesStr);
            const chId = status.channelId;
            return await interaction.editReply({
                content: `✅ تم تفعيل الجدولة التلقائية بنجاح!\n> ⏰ **الأوقات المحددة:** \`${status.times.join(', ')}\`\n> 📢 **القناة:** <#${chId}>\n> 🗑️ **حذف الإعلان القديم:** مفعّل تلقائياً`
            });
        }

        if (subcommand === 'toggle') {
            const state = interaction.options.getString('state');
            if (state === 'on') {
                const status = startAutoOpen(interaction.client);
                return await interaction.editReply({
                    content: `🟢 تم تشغيل نظام الفتح التلقائي بالأوقات: \`${status.times.join(', ')}\` في <#${status.channelId}>.`
                });
            } else {
                stopAutoOpen();
                return await interaction.editReply({
                    content: '🔴 تم إيقاف نظام الفتح التلقائي لإعلانات السيرفر.'
                });
            }
        }

        if (subcommand === 'status') {
            const view = buildOpenDashboard(interaction.guild, interaction.client);
            return await interaction.editReply({ embeds: view.embeds, components: view.components });
        }
    },

    // UI Handlers
    async handleOpenButton(interaction) {
        if (!interaction.memberPermissions?.has(PermissionFlagsBits.Administrator)) {
            return interaction.reply({ content: '❌ ليس لديك صلاحية مسؤول.', flags: MessageFlags.Ephemeral });
        }

        const customId = interaction.customId;
        const guild = interaction.guild;
        const client = interaction.client;

        if (customId === 'open_btn_refresh') {
            const view = buildOpenDashboard(guild, client);
            return await interaction.update(view);
        }

        if (customId === 'open_btn_toggle_on') {
            startAutoOpen(client);
            const view = buildOpenDashboard(guild, client);
            return await interaction.update(view);
        }

        if (customId === 'open_btn_toggle_off') {
            stopAutoOpen();
            const view = buildOpenDashboard(guild, client);
            return await interaction.update(view);
        }

        if (customId === 'open_btn_send_open') {
            await interaction.deferReply({ flags: MessageFlags.Ephemeral });
            const res = await sendServerOpenMessage(client);
            return await interaction.editReply({ content: res.success ? `✅ ${res.message}` : `❌ ${res.message}` });
        }

        if (customId === 'open_btn_send_closed') {
            const modal = new ModalBuilder()
                .setCustomId('open_modal_send_closed')
                .setTitle('🔒 إرسال إعلان إغلاق السيرفر');

            const reasonInput = new TextInputBuilder()
                .setCustomId('close_reason')
                .setLabel('رسالة إعلان الإغلاق (الوصف داخل الإمبد)')
                .setPlaceholder('اكتب النص المخصص الذي تود ظهوره داخل إمبد إعلان الإغلاق...')
                .setStyle(TextInputStyle.Paragraph)
                .setRequired(false)
                .setMaxLength(1000);

            modal.addComponents(new ActionRowBuilder().addComponents(reasonInput));
            return await interaction.showModal(modal);
        }

        if (customId === 'open_btn_set_times') {
            const aConfig = getAnnConfig().ANNOUNCEMENTS || {};
            const currTimes = (aConfig.AUTO_SEND?.TIMES || ['15:00', '21:00']).join(', ');

            const modal = new ModalBuilder()
                .setCustomId('open_modal_set_times')
                .setTitle('⏰ ضبط أوقات إعلان فتح السيرفر');

            const timesInput = new TextInputBuilder()
                .setCustomId('times_input')
                .setLabel('الأوقات بتنسيق 24 ساعة (مفصولة بفواصل)')
                .setPlaceholder('مثال: 15:00, 21:00, 03:00')
                .setValue(currTimes)
                .setStyle(TextInputStyle.Short)
                .setRequired(true);

            modal.addComponents(new ActionRowBuilder().addComponents(timesInput));
            return await interaction.showModal(modal);
        }
    },

    async handleOpenModal(interaction) {
        if (!interaction.memberPermissions?.has(PermissionFlagsBits.Administrator)) {
            return interaction.reply({ content: '❌ ليس لديك صلاحية مسؤول.', flags: MessageFlags.Ephemeral });
        }

        if (interaction.customId === 'open_modal_send_closed') {
            await interaction.deferReply({ flags: MessageFlags.Ephemeral });
            const reason = interaction.fields.getTextInputValue('close_reason')?.trim() || null;
            const res = await sendServerClosedMessage(interaction.client, null, reason);
            return await interaction.editReply({ content: res.success ? `✅ ${res.message}` : `❌ ${res.message}` });
        }

        if (interaction.customId === 'open_modal_set_times') {
            const timesRaw = interaction.fields.getTextInputValue('times_input');
            const status = startAutoOpen(interaction.client, null, timesRaw);
            const view = buildOpenDashboard(interaction.guild, interaction.client);
            await interaction.reply({
                content: `✅ تم تحديث أوقات الإرسال بنجاح إلى: \`${status.times.join(', ')}\``,
                flags: MessageFlags.Ephemeral
            });
        }
    },

    async handleOpenSelect(interaction) {
        if (!interaction.memberPermissions?.has(PermissionFlagsBits.Administrator)) {
            return interaction.reply({ content: '❌ ليس لديك صلاحية مسؤول.', flags: MessageFlags.Ephemeral });
        }

        if (interaction.customId === 'open_select_channel') {
            const selectedCh = interaction.values[0];
            updateAnnConfigFile(raw => {
                return raw.replace(/DEFAULT_CHANNEL_ID:\s*['"][^'"]*['"]/, `DEFAULT_CHANNEL_ID: '${selectedCh}'`);
            });
            const status = getAutoOpenStatus();
            if (status.running) {
                startAutoOpen(interaction.client, selectedCh);
            }
            await interaction.reply({
                content: `✅ تم تعيين روم إعلانات فتح/إغلاق السيرفر إلى: <#${selectedCh}>`,
                flags: MessageFlags.Ephemeral
            });
        }
    }
};
