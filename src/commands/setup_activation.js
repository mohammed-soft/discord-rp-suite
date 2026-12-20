const { SlashCommandBuilder, PermissionFlagsBits, ChannelType } = require('discord.js');
const actConfig = require('../config/activation.config.js');
const { 
    updateActivationBoard, 
    deployApplyPanel,
    deploySchedulePanel, 
    deployQuestionsPanel 
} = require('../systems/activationSystem.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('setup_activation')
        .setDescription('إرسال وتحديث لوحات قسم التفعيل (Activation Panels Setup)')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
        .addStringOption(option =>
            option.setName('panel')
                .setDescription('اختر نوع اللوحة المراد إرسالها أو تحديثها')
                .setRequired(true)
                .addChoices(
                    { name: '🚀 إرسال وتحديث جميع لوحات التفعيل في روماتها الرسمية', value: 'all' },
                    { name: '🎧 لوحة طلب التفعيل للمتقدمين (Apply Panel)', value: 'apply' },
                    { name: '📋 لوحة إدارة التفعيل ورصد الرومات (Staff Monitor)', value: 'live_board' },
                    { name: '⏰ لوحة أوقات وضوابط التفعيل (Schedule & Rules)', value: 'schedule' },
                    { name: '📚 دليل وبنك أسئلة التفعيل للإداريين (Staff Questions)', value: 'questions' }
                )
        )
        .addChannelOption(option =>
            option.setName('channel')
                .setDescription('القناة المراد إرسال اللوحة فيها (اختياري - الافتراضي هو الروم المخصص)')
                .addChannelTypes(ChannelType.GuildText)
                .setRequired(false)
        ),

    async execute(interaction) {
        await interaction.deferReply({ ephemeral: true }).catch(() => {});
        const choice = interaction.options.getString('panel');
        const customChannel = interaction.options.getChannel('channel');
        const guild = interaction.guild;
        const config = actConfig.ACTIVATION_SYSTEM;

        try {
            if (choice === 'apply') {
                const targetChannel = customChannel || guild.channels.cache.get(config.APPLY_PANEL_CHANNEL_ID || 'YOUR_DISCORD_ID') || interaction.channel;
                await deployApplyPanel(targetChannel, guild);
                return await interaction.editReply({ content: `✅ **تم إرسال لوحة طلب التفعيل للمتقدمين بنجاح في:** <#${targetChannel.id}>` });
            }

            if (choice === 'live_board') {
                await updateActivationBoard(interaction.client);
                return await interaction.editReply({ content: `✅ **تم إرسال/تحديث لوحة إدارة التفعيل ورصد الرومات بنجاح في:** <#${config.QUEUE_PANEL_CHANNEL_ID}>` });
            }

            if (choice === 'schedule') {
                const targetChannel = customChannel || guild.channels.cache.get('YOUR_DISCORD_ID') || interaction.channel;
                await deploySchedulePanel(targetChannel, guild);
                return await interaction.editReply({ content: `✅ **تم إرسال لوحة أوقات وضوابط التفعيل بنجاح في:** <#${targetChannel.id}>` });
            }

            if (choice === 'questions') {
                const targetChannel = customChannel || guild.channels.cache.get('YOUR_DISCORD_ID') || interaction.channel;
                await deployQuestionsPanel(targetChannel, guild);
                return await interaction.editReply({ content: `✅ **تم إرسال دليل وبنك أسئلة التفعيل للإداريين بنجاح في:** <#${targetChannel.id}>` });
            }

            if (choice === 'all') {
                let report = '### 🚀 تقرير إرسال لوحات قسم التفعيل:\n\n';

                // 1. Apply Panel
                try {
                    const applyCh = guild.channels.cache.get(config.APPLY_PANEL_CHANNEL_ID || 'YOUR_DISCORD_ID');
                    if (applyCh) {
                        await deployApplyPanel(applyCh, guild);
                        report += `> ✅ **لوحة طلب التفعيل للمتقدمين:** تم النشر في <#${applyCh.id}>\n`;
                    }
                } catch (e) {
                    report += `> ❌ **لوحة طلب التفعيل:** ${e.message}\n`;
                }

                // 2. Staff Monitor Panel
                try {
                    await updateActivationBoard(interaction.client);
                    report += `> ✅ **لوحة إدارة التفعيل ورصد الرومات:** تم التحديث في <#${config.QUEUE_PANEL_CHANNEL_ID}>\n`;
                } catch (e) {
                    report += `> ❌ **لوحة إدارة التفعيل:** ${e.message}\n`;
                }

                // 3. Schedule Panel
                try {
                    const ch = guild.channels.cache.get('YOUR_DISCORD_ID');
                    if (ch) {
                        await deploySchedulePanel(ch, guild);
                        report += `> ✅ **لوحة أوقات التفعيل:** تم التحديث في <#${ch.id}>\n`;
                    }
                } catch (e) {
                    report += `> ❌ **لوحة أوقات التفعيل:** ${e.message}\n`;
                }

                // 4. Questions Guide Panel
                try {
                    const ch = guild.channels.cache.get('YOUR_DISCORD_ID');
                    if (ch) {
                        await deployQuestionsPanel(ch, guild);
                        report += `> ✅ **دليل أسئلة التفعيل:** تم التحديث في <#${ch.id}>\n`;
                    }
                } catch (e) {
                    report += `> ❌ **دليل أسئلة التفعيل:** ${e.message}\n`;
                }

                return await interaction.editReply({ content: report });
            }
        } catch (error) {
            console.error('[SETUP_ACTIVATION ERROR]', error);
            return await interaction.editReply({ content: `❌ حدث خطأ أثناء إرسال اللوحات: ${error.message}` });
        }
    }
};
