const { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, ModalBuilder, TextInputBuilder, TextInputStyle, PermissionFlagsBits, MessageFlags } = require('discord.js');
const { getPool } = require('../database/initDatabase');
const CONFIG = require('../config/config');
const MANAGE_ADMIN_CONFIG = require('../config/manageAdminConfig');
const { primaryEmbedColor } = require('../utils/embedHelpers');
const { checkPromotion } = require('../systems/staffSystem');

function wrapDm(text, guild = null) {
    const serverName = CONFIG.VALUES_EXTENDED?.SERVER_NAME || CONFIG.SERVER_NAME || guild?.name || 'Discord RP Suite';
    const iconURL = guild?.iconURL?.({ dynamic: true }) ?? undefined;
    return {
        embeds: [
            new EmbedBuilder()
                .setColor(primaryEmbedColor())
                .setDescription(text)
                .setFooter({ text: serverName + ' • لوحة الإدارة', iconURL: iconURL })
                .setTimestamp()
        ]
    };
}

function formatLastActivity(activity) {
    if (!activity) return '`لا يوجد`';
    const date = activity instanceof Date ? activity : new Date(activity);
    if (isNaN(date.getTime())) return '`لا يوجد`';
    const timestamp = Math.floor(date.getTime() / 1000);
    return '<t:' + timestamp + ':R>';
}

function getRankInfo(member) {
    const ranks = CONFIG.STAFF_MANAGEMENT?.RANKS_HIERARCHY || [];
    for (const rank of ranks) {
        if (rank.roleId && member.roles.cache.has(rank.roleId)) {
            return { ...rank, has: true };
        }
    }
    return null;
}

function getAdminStatus(member, totalPoints) {
    const ranks = CONFIG.STAFF_MANAGEMENT?.RANKS_HIERARCHY || [];
    const currentIndex = ranks.findIndex(r => r.roleId && member.roles.cache.has(r.roleId));
    if (currentIndex === -1) {
        return { text: 'لا يملك رتبة إدارية', eligibleForPromotion: false };
    }

    const currentRank = ranks[currentIndex];
    const nextRank = currentIndex > 0 ? ranks[currentIndex - 1] : null;

    if (nextRank && totalPoints >= nextRank.requiredPoints) {
        return {
            text: 'يستحق الترقية 🟢 (إلى <@&' + nextRank.roleId + '>)',
            eligibleForPromotion: true,
            nextRank,
            currentRank
        };
    }

    if (totalPoints >= (currentRank.requiredPoints || 0)) {
        return {
            text: 'مستقر في رتبته 🟡',
            eligibleForPromotion: false,
            nextRank,
            currentRank
        };
    }

    const diff = nextRank ? nextRank.requiredPoints - totalPoints : 0;
    return {
        text: 'لا يستحق ⚠️ (يحتاج ' + diff + ' نقطة)',
        eligibleForPromotion: false,
        nextRank,
        currentRank
    };
}

function hasManageAdminPermission(member) {
    if (!member) return false;
    if (member.permissions.has(PermissionFlagsBits.Administrator)) return true;

    const whitelistRoles = MANAGE_ADMIN_CONFIG.WHITELIST?.ROLE_IDS || [];
    const whitelistUsers = MANAGE_ADMIN_CONFIG.WHITELIST?.USER_IDS || [];
    const allowedRoles = MANAGE_ADMIN_CONFIG.ALLOWED_ROLES || [];

    if (whitelistUsers.includes(member.id)) return true;
    if (whitelistRoles.some(roleId => member.roles.cache.has(roleId))) return true;
    return allowedRoles.some(roleId => member.roles.cache.has(roleId));
}

module.exports = {
    data: new SlashCommandBuilder()
        .setName('manage_admin')
        .setDescription('إدارة حساب ورتب ونقاط إداري محدد')
        .addUserOption(option =>
            option.setName('admin')
                .setDescription('الإداري المراد إدارته')
                .setRequired(true))
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

    async execute(interaction) {
        if (!hasManageAdminPermission(interaction.member)) {
            return interaction.reply({
                content: MANAGE_ADMIN_CONFIG.MESSAGES?.PERMISSION_DENIED || '❌ ليس لديك الصلاحية لاستخدام هذا الأمر.',
                flags: [MessageFlags.Ephemeral]
            });
        }

        try {
            await interaction.deferReply({ flags: [MessageFlags.Ephemeral] });
        } catch {
            return;
        }

        const targetUser = interaction.options.getUser('admin');
        const targetMember = await interaction.guild.members.fetch(targetUser.id).catch(() => null);

        if (!targetMember) {
            return interaction.editReply({ content: '❌ لم يتم العثور على العضو في السيرفر!' });
        }

        const pool = getPool();
        const [rows] = await pool.query('SELECT total_points, last_activity FROM staff_profiles WHERE user_id = ?', [targetUser.id]);
        const profile = rows[0] || { total_points: 0, last_activity: null };

        const rankInfo = getRankInfo(targetMember);
        const status = getAdminStatus(targetMember, profile.total_points);

        const currentRankText = rankInfo ? '<@&' + rankInfo.roleId + '>' : '`لا يوجد`';
        const serverName = CONFIG.VALUES_EXTENDED?.SERVER_NAME || CONFIG.SERVER_NAME || 'Discord RP Suite';

        const embed = new EmbedBuilder()
            .setColor(primaryEmbedColor())
            .setAuthor({
                name: targetUser.username,
                iconURL: targetUser.displayAvatarURL({ dynamic: true })
            })
            .setDescription([
                '👤 **<@' + targetUser.id + '>**',
                '(' + targetUser.id + ')',
                '',
                '**خواص الإداري** 🎲',
                status.text,
                '',
                '**اخر تفاعل** ⌛',
                formatLastActivity(profile.last_activity),
                '',
                '**نقاط الأداري** 🪙',
                String(profile.total_points),
                '',
                '**الرتبة الأدارية** 👨‍💼',
                currentRankText
            ].join('\n'))
            .setThumbnail(MANAGE_ADMIN_CONFIG.EMBED?.THUMBNAIL || interaction.guild.iconURL({ dynamic: true }))
            .setFooter({
                text: serverName + ' • لوحة الإداره • manage_admin',
                iconURL: interaction.guild.iconURL({ dynamic: true }) ?? undefined
            })
            .setTimestamp();

        const row = new ActionRowBuilder().addComponents(
            new ButtonBuilder()
                .setCustomId('manage_admin_edit_' + targetUser.id)
                .setLabel('تعديل النقاط')
                .setEmoji('⚙️')
                .setStyle(ButtonStyle.Secondary),
            new ButtonBuilder()
                .setCustomId('manage_admin_demote_' + targetUser.id)
                .setLabel('تنزيل')
                .setEmoji('⬇️')
                .setStyle(ButtonStyle.Primary),
            new ButtonBuilder()
                .setCustomId('manage_admin_promote_' + targetUser.id)
                .setLabel('ترقية')
                .setEmoji('⬆️')
                .setStyle(ButtonStyle.Primary),
            new ButtonBuilder()
                .setCustomId('manage_admin_fire_' + targetUser.id)
                .setLabel('فصل')
                .setEmoji('💼')
                .setStyle(ButtonStyle.Danger)
        );

        await interaction.editReply({ embeds: [embed], components: [row] });
    },

    async handleButton(interaction) {
        if (!hasManageAdminPermission(interaction.member)) {
            return interaction.reply({
                content: MANAGE_ADMIN_CONFIG.MESSAGES?.PERMISSION_DENIED || '❌ ليس لديك الصلاحية لاستخدام هذا الأمر.',
                flags: [MessageFlags.Ephemeral]
            }).catch(() => {});
        }

        const customId = interaction.customId;
        const targetId = customId.split('_').pop();

        if (customId.startsWith('manage_admin_edit_')) {
            await this.handleEditPoints(interaction, targetId);
        } else if (customId.startsWith('manage_admin_demote_')) {
            await this.handleDemote(interaction, targetId);
        } else if (customId.startsWith('manage_admin_promote_')) {
            await this.handlePromote(interaction, targetId);
        } else if (customId.startsWith('manage_admin_fire_')) {
            await this.handleFire(interaction, targetId);
        }
    },

    async handleEditPoints(interaction, targetId) {
        const pool = getPool();
        const [rows] = await pool.query('SELECT total_points FROM staff_profiles WHERE user_id = ?', [targetId]);
        const currentPoints = rows[0]?.total_points ?? 0;

        const modal = new ModalBuilder()
            .setCustomId('manage_admin_modal_' + targetId)
            .setTitle('تعديل نقاط الإداري');

        const pointsInput = new TextInputBuilder()
            .setCustomId('new_points')
            .setLabel('النقاط الجديدة')
            .setStyle(TextInputStyle.Short)
            .setPlaceholder('الحالي: ' + currentPoints)
            .setValue(String(currentPoints))
            .setRequired(true);

        const reasonInput = new TextInputBuilder()
            .setCustomId('reason')
            .setLabel('سبب التعديل')
            .setStyle(TextInputStyle.Paragraph)
            .setPlaceholder('اكتب السبب هنا...')
            .setMinLength(1)
            .setRequired(true);

        modal.addComponents(
            new ActionRowBuilder().addComponents(pointsInput),
            new ActionRowBuilder().addComponents(reasonInput)
        );

        await interaction.showModal(modal);
    },

    async handlePromote(interaction, targetId) {
        try {
            await interaction.deferReply({ flags: [MessageFlags.Ephemeral] });
        } catch {
            return;
        }

        const targetMember = await interaction.guild.members.fetch(targetId).catch(() => null);
        if (!targetMember) {
            return interaction.editReply({ content: '❌ العضو غير موجود في السيرفر!' });
        }

        if (targetMember.roles.highest.position >= interaction.member.roles.highest.position && interaction.user.id !== interaction.guild.ownerId) {
            return interaction.editReply({ content: '❌ لا يمكنك ترقية عضو رتبته أعلى منك أو مساوية!' });
        }

        const ranks = CONFIG.STAFF_MANAGEMENT?.RANKS_HIERARCHY || [];
        let currentIndex = -1;
        for (let i = 0; i < ranks.length; i++) {
            if (ranks[i].roleId && targetMember.roles.cache.has(ranks[i].roleId)) {
                currentIndex = i;
                break;
            }
        }

        if (currentIndex === -1) {
            return interaction.editReply({ content: '❌ هذا العضو ليس لديه رتبة إدارية في الهيكل!' });
        }

        if (currentIndex <= 0) {
            return interaction.editReply({ content: '❌ هذا الإداري في أعلى رتبة ولا يمكن ترقيته أكثر!' });
        }

        const nextIndex = currentIndex - 1;
        const [currentRole, nextRole] = await Promise.all([
            interaction.guild.roles.fetch(ranks[currentIndex].roleId).catch(() => null),
            interaction.guild.roles.fetch(ranks[nextIndex].roleId).catch(() => null)
        ]);

        if (!currentRole || !nextRole) {
            return interaction.editReply({ content: '❌ لم يتم العثور على الرتب في السيرفر!' });
        }

        await targetMember.roles.remove(currentRole).catch(() => {});
        await targetMember.roles.add(nextRole).catch(() => {});

        const serverName = CONFIG.VALUES_EXTENDED?.SERVER_NAME || CONFIG.SERVER_NAME || interaction.guild.name || 'Discord RP Suite';

        // Log to Admin Logs
        const logChannelId = CONFIG.LOG_CHANNELS?.MANAGE_ADMIN || CONFIG.CHANNELS?.MANAGE_ADMIN_LOG || 'YOUR_DISCORD_ID'; // Channel: #audit-logs-channel [Text]
        if (logChannelId) {
            const logChannel = await interaction.guild.channels.fetch(String(logChannelId)).catch(() => null);
            if (logChannel?.isTextBased?.()) {
                const logEmbed = new EmbedBuilder()
                    .setColor(primaryEmbedColor())
                    .setAuthor({
                        name: targetMember.user.username,
                        iconURL: targetMember.user.displayAvatarURL({ dynamic: true })
                    })
                    .setDescription([
                        '> 👤 **الإداري:** <@' + targetMember.id + '>',
                        '> 👮 **بواسطة:** <@' + interaction.user.id + '>',
                        '> ⬆️ **الإجراء:** ترقية',
                        '> 📊 **من:** `' + currentRole.name + '` → **إلى:** `' + nextRole.name + '`'
                    ].join('\n'))
                    .setFooter({ text: serverName + ' • لوحة الإدارة • manage_admin', iconURL: interaction.guild.iconURL({ dynamic: true }) ?? undefined })
                    .setTimestamp();

                await logChannel.send({ embeds: [logEmbed] }).catch(err => console.warn('[manage_admin] promote log send failed:', err?.message));
            }
        }

        await interaction.editReply({
            content: '✅ تم ترقية **' + (targetMember.user.displayName || targetMember.user.username) + '** من **' + currentRole.name + '** إلى **' + nextRole.name + '** بنجاح.'
        });

        // Send DM to member WITHOUT admin mention
        try {
            const dmEmbed = new EmbedBuilder()
                .setColor(primaryEmbedColor())
                .setTitle('🎖️ ترقية إدارية')
                .setDescription([
                    '> تهانينا! تم ترقيتك في إدارة سيرفر **' + serverName + '**!',
                    '',
                    '> 📊 **الرتبة السابقة:** `' + currentRole.name + '`',
                    '> 🎖️ **الرتبة الجديدة:** `' + nextRole.name + '`'
                ].join('\n'))
                .setFooter({ text: serverName + ' • لوحة الإدارة', iconURL: interaction.guild.iconURL({ dynamic: true }) ?? undefined })
                .setTimestamp();
            await targetMember.user.send({ embeds: [dmEmbed] }).catch(() => {});
        } catch {}
    },

    async handleDemote(interaction, targetId) {
        try {
            await interaction.deferReply({ flags: [MessageFlags.Ephemeral] });
        } catch {
            return;
        }

        const targetMember = await interaction.guild.members.fetch(targetId).catch(() => null);
        if (!targetMember) {
            return interaction.editReply({ content: '❌ العضو غير موجود في السيرفر!' });
        }

        if (targetMember.roles.highest.position >= interaction.member.roles.highest.position && interaction.user.id !== interaction.guild.ownerId) {
            return interaction.editReply({ content: '❌ لا يمكنك تنزيل عضو رتبته أعلى منك أو مساوية!' });
        }

        const ranks = CONFIG.STAFF_MANAGEMENT?.RANKS_HIERARCHY || [];
        let currentIndex = -1;
        for (let i = 0; i < ranks.length; i++) {
            if (ranks[i].roleId && targetMember.roles.cache.has(ranks[i].roleId)) {
                currentIndex = i;
                break;
            }
        }

        if (currentIndex === -1) {
            return interaction.editReply({ content: '❌ هذا العضو ليس لديه رتبة إدارية!' });
        }

        const nextIndex = currentIndex + 1;
        if (nextIndex >= ranks.length) {
            return interaction.editReply({ content: '❌ هذا الإداري في أدنى رتبة ولا يمكن تنزيله أكثر!' });
        }

        const [currentRole, nextRole] = await Promise.all([
            interaction.guild.roles.fetch(ranks[currentIndex].roleId).catch(() => null),
            interaction.guild.roles.fetch(ranks[nextIndex].roleId).catch(() => null)
        ]);

        if (!currentRole || !nextRole) {
            return interaction.editReply({ content: '❌ لم يتم العثور على الرتب!' });
        }

        await targetMember.roles.remove(currentRole).catch(() => {});
        await targetMember.roles.add(nextRole).catch(() => {});

        const serverName = CONFIG.VALUES_EXTENDED?.SERVER_NAME || CONFIG.SERVER_NAME || interaction.guild.name || 'Discord RP Suite';

        // Log to Admin Logs
        const logChannelId = CONFIG.LOG_CHANNELS?.MANAGE_ADMIN || CONFIG.CHANNELS?.MANAGE_ADMIN_LOG || 'YOUR_DISCORD_ID'; // Channel: #audit-logs-channel [Text]
        if (logChannelId) {
            const logChannel = await interaction.guild.channels.fetch(String(logChannelId)).catch(() => null);
            if (logChannel?.isTextBased?.()) {
                const logEmbed = new EmbedBuilder()
                    .setColor(primaryEmbedColor())
                    .setAuthor({
                        name: targetMember.user.username,
                        iconURL: targetMember.user.displayAvatarURL({ dynamic: true })
                    })
                    .setDescription([
                        '> 👤 **الإداري:** <@' + targetMember.id + '>',
                        '> 👮 **بواسطة:** <@' + interaction.user.id + '>',
                        '> ⬇️ **الإجراء:** تنزيل',
                        '> 📊 **من:** `' + currentRole.name + '` → **إلى:** `' + nextRole.name + '`'
                    ].join('\n'))
                    .setFooter({ text: serverName + ' • لوحة الإدارة • manage_admin', iconURL: interaction.guild.iconURL({ dynamic: true }) ?? undefined })
                    .setTimestamp();

                await logChannel.send({ embeds: [logEmbed] }).catch(err => console.warn('[manage_admin] demote log send failed:', err?.message));
            }
        }

        await interaction.editReply({
            content: '✅ تم تنزيل **' + (targetMember.user.displayName || targetMember.user.username) + '** من **' + currentRole.name + '** إلى **' + nextRole.name + '**'
        });

        // Send DM to member WITHOUT admin mention
        try {
            const demoteDm = new EmbedBuilder()
                .setColor(primaryEmbedColor())
                .setTitle('⚠️ تنبيه: تنزيل رتبة')
                .setDescription([
                    '> نود إبلاغك بأنه تم تنزيل رتبتك في إدارة سيرفر **' + serverName + '**.',
                    '',
                    '> 📊 **الرتبة السابقة:** `' + currentRole.name + '`',
                    '> 📉 **الرتبة الجديدة:** `' + nextRole.name + '`'
                ].join('\n'))
                .setFooter({ text: serverName + ' • لوحة الإدارة', iconURL: interaction.guild.iconURL({ dynamic: true }) ?? undefined })
                .setTimestamp();
            await targetMember.user.send({ embeds: [demoteDm] }).catch(() => {});
        } catch {}
    },

    async handleFire(interaction, targetId) {
        const modal = new ModalBuilder()
            .setCustomId('manage_admin_fire_modal_' + targetId)
            .setTitle('💼 فصل إداري');

        const reasonInput = new TextInputBuilder()
            .setCustomId('fire_reason')
            .setLabel('سبب الفصل')
            .setStyle(TextInputStyle.Paragraph)
            .setPlaceholder('اكتب سبب الفصل هنا...')
            .setRequired(true);

        modal.addComponents(new ActionRowBuilder().addComponents(reasonInput));
        await interaction.showModal(modal);
    },

    async handleModal(interaction) {
        if (!hasManageAdminPermission(interaction.member)) {
            return interaction.reply({
                content: MANAGE_ADMIN_CONFIG.MESSAGES?.PERMISSION_DENIED || '❌ ليس لديك الصلاحية لاستخدام هذا الأمر.',
                flags: [MessageFlags.Ephemeral]
            }).catch(() => {});
        }

        try {
            await interaction.deferReply({ flags: [MessageFlags.Ephemeral] });
        } catch {
            return;
        }

        if (interaction.customId.startsWith('manage_admin_fire_modal_')) {
            const targetId = interaction.customId.replace('manage_admin_fire_modal_', '');
            const reason = interaction.fields.getTextInputValue('fire_reason') || 'لا يوجد';
            const targetMember = await interaction.guild.members.fetch(targetId).catch(() => null);

            if (!targetMember) {
                return interaction.editReply({ content: '❌ العضو غير موجود في السيرفر!' });
            }

            const staffMgmtConfig = require('../config/staffManagement.config.js');
            const hierarchyRoleIds = (CONFIG.STAFF_MANAGEMENT?.RANKS_HIERARCHY || []).map(r => r.roleId);
            const responsibilityRoleIds = staffMgmtConfig.STAFF_MANAGEMENT?.RESPONSIBILITY_ROLE_IDS || [];
            const allStaffRoleIds = staffMgmtConfig.ALL_STAFF_ROLES || [];

            const staffRoleSet = new Set([
                ...hierarchyRoleIds,
                ...responsibilityRoleIds,
                ...allStaffRoleIds
            ].filter(Boolean));

            const roleIdsToRemove = [];
            const removedRoleObjects = [];

            targetMember.roles.cache.forEach(role => {
                if (staffRoleSet.has(role.id)) {
                    roleIdsToRemove.push(role.id);
                    removedRoleObjects.push(role);
                }
            });

            if (roleIdsToRemove.length > 0) {
                await targetMember.roles.remove(roleIdsToRemove).catch(() => {});
            }

            const serverName = CONFIG.VALUES_EXTENDED?.SERVER_NAME || CONFIG.SERVER_NAME || interaction.guild.name || 'Discord RP Suite';
            const removedRolesBackticks = removedRoleObjects.length > 0 
                ? removedRoleObjects.map(r => '`' + r.name + '`').join(', ') 
                : '`لا توجد`';

            // 1. Send DM to fired admin WITHOUT admin mention + with Server Icon & Gratitude Message
            try {
                const dmEmbed = new EmbedBuilder()
                    .setColor('#E74C3C')
                    .setTitle('💼 تم فصلك من إدارة ' + serverName)
                    .setDescription([
                        'تم إزالة جميع رتبك الإدارية.',
                        '',
                        '📋 **السبب:** ' + reason,
                        '',
                        'شاكرين ومقدرين جهودك المبذولة خلال فترة عملك معنا، ونتمنى لك دوام التوفيق والنجاح.'
                    ].join('\n'))
                    .setFooter({ text: serverName + ' • لوحة الإدارة', iconURL: interaction.guild.iconURL({ dynamic: true }) ?? undefined })
                    .setTimestamp();
                await targetMember.user.send({ embeds: [dmEmbed] }).catch(() => {});
            } catch {}

            // 2. Log to Manage Admin Log
            const logChannelId = CONFIG.LOG_CHANNELS?.MANAGE_ADMIN || CONFIG.CHANNELS?.MANAGE_ADMIN_LOG || 'YOUR_DISCORD_ID'; // Channel: #audit-logs-channel [Text]
            if (logChannelId) {
                const logChannel = await interaction.guild.channels.fetch(String(logChannelId)).catch(() => null);
                if (logChannel?.isTextBased?.()) {
                    const logEmbed = new EmbedBuilder()
                        .setColor('#E74C3C')
                        .setAuthor({
                            name: targetMember.user.username,
                            iconURL: targetMember.user.displayAvatarURL({ dynamic: true })
                        })
                        .setDescription([
                            '> 👤 **الإداري:** <@' + targetMember.id + '>',
                            '> 👮 **بواسطة:** <@' + interaction.user.id + '>',
                            '> 💼 **الإجراء:** فصل',
                            '> 📋 **السبب:** ' + reason,
                            '> 🏷️ **الرتب المسحوبة:** ' + removedRolesBackticks
                        ].join('\n'))
                        .setFooter({ text: serverName + ' • لوحة الإدارة • manage_admin', iconURL: interaction.guild.iconURL({ dynamic: true }) ?? undefined })
                        .setTimestamp();

                    await logChannel.send({ embeds: [logEmbed] }).catch(() => {});
                }
            }

            return await interaction.editReply({
                content: '✅ تم فصل <@' + targetId + '> وإزالة جميع رتبه الإدارية بنجاح.'
            });
        }

        if (interaction.customId.startsWith('manage_admin_modal_')) {
            const targetId = interaction.customId.replace('manage_admin_modal_', '');
            const newPointsStr = interaction.fields.getTextInputValue('new_points');
            const reason = interaction.fields.getTextInputValue('reason');
            const newPoints = parseInt(newPointsStr);

            if (isNaN(newPoints) || newPoints < 0) {
                return interaction.editReply({ content: '❌ أدخل رقماً صحيحاً أكبر من أو يساوي 0!' });
            }

            const pool = getPool();
            const [rows] = await pool.query('SELECT total_points FROM staff_profiles WHERE user_id = ?', [targetId]);
            const oldPoints = rows[0]?.total_points ?? 0;

            await pool.query('UPDATE staff_profiles SET total_points = ?, last_activity = NOW() WHERE user_id = ?', [newPoints, targetId]);

            const targetMember = await interaction.guild.members.fetch(targetId).catch(() => null);
            const status = targetMember ? getAdminStatus(targetMember, newPoints) : null;

            if (targetMember) {
                await checkPromotion(interaction.client, targetId, newPoints, interaction.guildId).catch(err => {
                    console.warn('[manage_admin] checkPromotion after manual update failed:', err?.message);
                });
            }

            const serverName = CONFIG.VALUES_EXTENDED?.SERVER_NAME || CONFIG.SERVER_NAME || 'Discord RP Suite';

            // 1. Log to Manage Admin Log
            const logChannelId = CONFIG.LOG_CHANNELS?.MANAGE_ADMIN || CONFIG.CHANNELS?.MANAGE_ADMIN_LOG || 'YOUR_DISCORD_ID'; // Channel: #audit-logs-channel [Text]
            if (logChannelId) {
                const logChannel = await interaction.guild.channels.fetch(String(logChannelId)).catch(() => null);
                if (logChannel?.isTextBased?.()) {
                    const targetUser = await interaction.client.users.fetch(targetId).catch(() => null);
                    const diff = newPoints - oldPoints;
                    const logEmbed = new EmbedBuilder()
                        .setColor(primaryEmbedColor())
                        .setAuthor({
                            name: targetUser?.username || targetId,
                            iconURL: targetUser?.displayAvatarURL({ dynamic: true }) ?? undefined
                        })
                        .setDescription([
                            '> 👤 **الإداري:** <@' + targetId + '>',
                            '> 👮 **بواسطة:** <@' + interaction.user.id + '>',
                            '> 📋 **السبب:** ' + reason,
                            '> 📊 **قبل:** `' + oldPoints + '` → **بعد:** `' + newPoints + '`',
                            '> ' + (diff >= 0 ? '➕' : '➖') + ' **التغيير:** `' + (diff >= 0 ? '+' : '') + diff + '`'
                        ].join('\n'))
                        .setFooter({ text: serverName + ' • لوحة الإدارة • manage_admin', iconURL: interaction.guild.iconURL({ dynamic: true }) ?? undefined })
                        .setTimestamp();

                    await logChannel.send({ embeds: [logEmbed] }).catch(err => console.warn('[manage_admin] log send failed:', err?.message));
                }
            }

            // 2. Log to Points Log Channel
            const pointsLogChannelId = CONFIG.CHANNELS?.POINTS_LOG_CHANNEL || CONFIG.STAFF_MANAGEMENT?.POINTS_LOG_CHANNEL;
            if (pointsLogChannelId) {
                const ptsChannel = await interaction.guild.channels.fetch(String(pointsLogChannelId)).catch(() => null);
                if (ptsChannel?.isTextBased?.()) {
                    const diff = newPoints - oldPoints;
                    const ptsEmbed = new EmbedBuilder()
                        .setColor(primaryEmbedColor())
                        .setTitle('📊 تعديل يدوي لنقاط إداري')
                        .setDescription([
                            '> 👤 **الإداري:** <@' + targetId + '>',
                            '> 👮 **بواسطة:** <@' + interaction.user.id + '>',
                            '> 📝 **السبب:** ' + reason,
                            '> ' + (diff >= 0 ? '➕' : '➖') + ' **التغيير:** `' + (diff >= 0 ? '+' : '') + diff + '`',
                            '> 📊 **قبل:** `' + oldPoints + '`',
                            '> 🏆 **بعد:** `' + newPoints + '`'
                        ].join('\n'))
                        .setFooter({ text: serverName + ' • Points Log', iconURL: interaction.guild.iconURL({ dynamic: true }) ?? undefined })
                        .setTimestamp();

                    await ptsChannel.send({ embeds: [ptsEmbed] }).catch(() => {});
                }
            }

            // 3. Send DM to target user WITHOUT admin mention
            const targetUser = await interaction.client.users.fetch(targetId).catch(() => null);
            if (targetUser) {
                const diff = newPoints - oldPoints;
                const dmEmbed = new EmbedBuilder()
                    .setColor(primaryEmbedColor())
                    .setAuthor({
                        name: serverName,
                        iconURL: interaction.guild?.iconURL({ dynamic: true }) ?? interaction.client.user.displayAvatarURL()
                    })
                    .setTitle(diff >= 0 ? '➕ تم تعديل نقاطك' : '➖ تم تعديل نقاطك')
                    .setDescription([
                        '> 📊 **قبل:** `' + oldPoints + '` → **بعد:** `' + newPoints + '`',
                        '> 📋 **السبب:** ' + reason
                    ].join('\n'))
                    .setFooter({
                        text: serverName + ' • لوحة الإدارة',
                        iconURL: interaction.guild?.iconURL({ dynamic: true }) ?? undefined
                    })
                    .setTimestamp();

                await targetUser.send({ embeds: [dmEmbed] }).catch(() => {});
            }

            const promoNote = status?.eligibleForPromotion ? '\n🎖️ **ملاحظة:** الإداري الآن مستحق للترقية وتم فحص/إرسال طلب الترقية تلقائيًا.' : '';
            await interaction.editReply({
                content: '✅ تم تعديل نقاط <@' + targetId + '> من `' + oldPoints + '` إلى `' + newPoints + '` نقطة.\n📋 **السبب:** ' + reason + promoNote
            });
        }
    }
};