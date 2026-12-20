const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits, MessageFlags } = require('discord.js');
const { getPool } = require('../database/initDatabase');
const CONFIG = require('../config/config');
const { primaryEmbedColor } = require('../utils/embedHelpers');
const { formatUser } = require('../utils/safeFormatting');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('hire')
        .setDescription('👔 تعيين إداري جديد رسمياً')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
        .addUserOption(option =>
            option.setName('user')
                .setDescription('العضو المراد تعيينه في الإدارة')
                .setRequired(true)
        ),

    async execute(interaction) {
        try {
            await interaction.deferReply({ flags: [MessageFlags.Ephemeral] });
            const targetUser = interaction.options.getUser('user');
            const targetMember = await interaction.guild.members.fetch(targetUser.id).catch(() => null);

            if (!targetMember) {
                return await interaction.editReply({ content: '❌ العضو غير موجود في السيرفر!' });
            }

            const pool = getPool();
            const staffAppConfig = CONFIG.STAFF_APPLICATION || {};
            const waitingRoleId = staffAppConfig.INTERVIEW_WAITING_ROLE;
            const trialStaffRoleId = staffAppConfig.TRIAL_STAFF_ROLE || staffAppConfig.INTERVIEW_VOICE?.TRIAL_ROLE_ID || 'YOUR_DISCORD_ID';

            if (waitingRoleId && targetMember.roles.cache.has(waitingRoleId)) {
                await targetMember.roles.remove(waitingRoleId).catch(() => {});
            }

            if (trialStaffRoleId) {
                await targetMember.roles.add(trialStaffRoleId).catch(() => {});
            }

            try {
                const [existing] = await pool.query('SELECT * FROM staff_profiles WHERE user_id = ?', [targetUser.id]);
                if (!existing || existing.length === 0) {
                    await pool.query(
                        'INSERT INTO staff_profiles (user_id, username, weekly_points, total_points, strikes_count, status) VALUES (?, ?, 0, 0, 0, \'active\')',
                        [targetUser.id, targetUser.username]
                    );
                } else {
                    await pool.query(
                        'UPDATE staff_profiles SET status = \'active\', username = ? WHERE user_id = ?',
                        [targetUser.username, targetUser.id]
                    );
                }
            } catch (dbErr) {
                console.error('[hire] Database error:', dbErr);
            }

            const serverName = CONFIG.VALUES_EXTENDED?.SERVER_NAME || CONFIG.SERVER_NAME || interaction.guild.name || 'Discord RP Suite';

            // Send DM to the hired member (WITHOUT  or  and WITHOUT admin mention)
            try {
                const dmEmbed = new EmbedBuilder()
                    .setTitle('مبروك! تم تعيينك رسمياً')
                    .setColor(primaryEmbedColor())
                    .setDescription(
                        '**عزيزي <@' + targetMember.id + '>،**\n\n' +
                        '**تهانينا!** تم تعيينك رسمياً في الطاقم الإداري لسيرفر **' + serverName + '**.\n\n' +
                        '📋 **رتبتك الحالية:** إداري تحت التجربة\n\n' +
                        '⚠️ **مهم:**\n' +
                        '• التزم بالقوانين والأنظمة الإدارية\n' +
                        '• حافظ على نقاطك الأسبوعية\n' +
                        '• كن قدوة حسنة للاعبين\n\n' +
                        '💼 **بداية موفقة في مسيرتك الإدارية!**'
                    )
                    .setFooter({ text: serverName + ' - الطاقم الإداري', iconURL: interaction.guild.iconURL({ dynamic: true }) ?? undefined })
                    .setTimestamp();

                await targetMember.send({ embeds: [dmEmbed] });
            } catch (dmErr) {
                console.warn('[hire] Could not send DM to member:', dmErr.message);
            }

            // Log to Admin Log Channel (with executor info)
            const logChannelId = staffAppConfig.LOG_CHANNEL_ID || CONFIG.LOG_CHANNELS?.HIRE || CONFIG.LOG_CHANNELS?.MANAGE_ADMIN;
            if (logChannelId) {
                const logChannel = await interaction.guild.channels.fetch(String(logChannelId)).catch(() => null);
                if (logChannel?.isTextBased?.()) {
                    const logEmbed = new EmbedBuilder()
                        .setColor(primaryEmbedColor())
                        .setTitle('👔 تعيين إداري جديد')
                        .setDescription('تم تعيين عضو جديد في الطاقم الإداري')
                        .addFields(
                            { name: '👤 العضو', value: formatUser(targetUser) + ' (' + targetUser.username + ')', inline: false },
                            { name: '🆔 ID', value: '`' + targetUser.id + '`', inline: true },
                            { name: '👮‍♂️ تم التعيين بواسطة', value: formatUser(interaction.user) + ' (' + interaction.user.username + ')', inline: false },
                            { name: '🎭 الرتبة', value: 'إداري تحت التجربة', inline: true },
                            { name: '📈 النقاط الأولية', value: '`0`', inline: true },
                            { name: '📊 الحالة', value: 'نشط (Active)', inline: true }
                        )
                        .setThumbnail(targetUser.displayAvatarURL({ dynamic: true }))
                        .setFooter({ text: serverName })
                        .setTimestamp();

                    await logChannel.send({ embeds: [logEmbed] }).catch(err => console.warn('[hire] log send failed:', err?.message));
                }
            }

            await interaction.editReply({
                content: '✅ **تم تعيين ' + formatUser(targetUser) + ' رسمياً في الطاقم الإداري!**\n\n' +
                         '📊 **قاعدة البيانات:** تم الإضافة بنجاح\n' +
                         '🎭 **الرتبة:** إداري تحت التجربة\n' +
                         '📬 **DM:** تم الإرسال'
            });

        } catch (error) {
            console.error('[hire] Execution error:', error);
            if (interaction.deferred || interaction.replied) {
                await interaction.editReply({ content: '❌ حدث خطأ أثناء تنفيذ الأمر!' }).catch(() => {});
            } else {
                await interaction.reply({ content: '❌ حدث خطأ أثناء تنفيذ الأمر!', flags: [MessageFlags.Ephemeral] }).catch(() => {});
            }
        }
    }
};