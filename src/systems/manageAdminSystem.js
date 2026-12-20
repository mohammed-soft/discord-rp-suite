const { EmbedBuilder, ModalBuilder, TextInputBuilder, TextInputStyle, ActionRowBuilder } = require('discord.js');
const maConfig = require('../config/manageAdminConfig.js');
const staffConfig = require('../config/staff.config.js');
const channelsConfig = require('../config/channels.config.js');
const colorsConfig = require('../config/colors.config.js');
const valuesConfig = require('../config/values.config.js');
const { getPoints, addPoints } = require('./staffSystem');

const { PermissionsBitField } = require('discord.js');

function hasManageAdminPermission(member) {
    if (!member) return false;
    if (member.permissions?.has(PermissionsBitField.Flags.Administrator)) return true;

    const whitelistRoles = maConfig.WHITELIST?.ROLE_IDS || [];
    const whitelistUsers = maConfig.WHITELIST?.USER_IDS || [];
    const allowedRoles = maConfig.ALLOWED_ROLES || [];

    if (whitelistUsers.includes(member.id)) return true;
    if (whitelistRoles.some(roleId => member.roles.cache.has(roleId))) return true;
    return allowedRoles.some(roleId => member.roles.cache.has(roleId));
}

async function handleManageAdminButtons(interaction) {
    if (!interaction.customId.startsWith('ma_')) return;
    
    if (!hasManageAdminPermission(interaction.member)) {
        return interaction.reply({ content: maConfig.MESSAGES?.PERMISSION_DENIED || '❌ ليس لديك الصلاحية لاستخدام هذا الأمر.', ephemeral: true });
    }
    
    const parts = interaction.customId.split('_');
    const action = parts[1];
    const targetId = parts[2];
    
    const targetMember = await interaction.guild.members.fetch(targetId).catch(()=>null);
    if (!targetMember) return interaction.reply({ content: 'اللاعب غادر السيرفر.', ephemeral: true });
    
    let currentIndex = -1;
    for (let i = 0; i < staffConfig.RANKS_HIERARCHY.length; i++) {
        if (targetMember.roles.cache.has(staffConfig.RANKS_HIERARCHY[i].roleId)) {
            currentIndex = i;
            break;
        }
    }
    
    if (action === 'editpts') {
        const m = maConfig.MODALS.EDIT_POINTS_MODAL;
        const modal = new ModalBuilder().setCustomId(`ma_modal_pts_${targetId}`).setTitle(m.title);
        
        const ptsInput = new TextInputBuilder().setCustomId('pts_val').setLabel(m.fields.POINTS.label).setStyle(TextInputStyle.Short).setRequired(true);
        const reasonInput = new TextInputBuilder().setCustomId('pts_reason').setLabel(m.fields.REASON.label).setStyle(TextInputStyle.Paragraph).setRequired(true);
        
        modal.addComponents(new ActionRowBuilder().addComponents(ptsInput), new ActionRowBuilder().addComponents(reasonInput));
        await interaction.showModal(modal);
    }
    else if (action === 'promote') {
        if (currentIndex <= 0) return interaction.reply({ content: 'لا يمكن ترقية هذا الإداري (أعلى رتبة).', ephemeral: true });
        
        const currentRank = staffConfig.RANKS_HIERARCHY[currentIndex];
        const newRank = staffConfig.RANKS_HIERARCHY[currentIndex - 1];
        
        await targetMember.roles.remove(currentRank?.roleId).catch(()=>{});
        await targetMember.roles.add(newRank.roleId).catch(()=>{});
        
        if (maConfig.DM.ENABLED) {
            try {
                const serverName = valuesConfig.SERVER_NAME || interaction.guild.name;
                const promoteDm = new EmbedBuilder()
                    .setColor(colorsConfig.PRIMARY || '#5C623C')
                    .setTitle('تهانينا! تمت ترقيتك')
                    .setDescription(
                        `> تهانينا، تم ترقيتك في إدارة سيرفر **${serverName}**!\n` +
                        `> 📊 **الرتبة السابقة:** \`${currentRank?.name || 'غير معروف'}\`\n` +
                        `> 🎖️ **الرتبة الجديدة:** \`${newRank.name}\``
                    )
                    .setFooter({
                        text: `${serverName} • لوحة الإدارة`,
                        iconURL: interaction.guild.iconURL({ dynamic: true }) ?? undefined
                    })
                    .setTimestamp();
                await targetMember.send({ embeds: [promoteDm] }).catch(() => {});
            } catch(e){}
        }
        
        const logC = interaction.client.channels.cache.get(channelsConfig.CHANNELS.MANAGE_ADMIN_LOG || channelsConfig.CHANNELS.MANGANT_LOG_EVERY || maConfig.LOGGING?.LOG_CHANNEL_ID);
        if (logC) {
            const serverName = valuesConfig.SERVER_NAME || interaction.guild.name;
            const logEmbed = new EmbedBuilder()
                .setColor(colorsConfig.PRIMARY || '#5C623C')
                .setAuthor({
                    name: targetMember.user.username,
                    iconURL: targetMember.user.displayAvatarURL({ dynamic: true })
                })
                .setDescription(
                    `> 👤 **الإداري:** <@${targetId}>\n` +
                    `> 👮 **بواسطة:** <@${interaction.user.id}>\n` +
                    `> ⬆️ **الإجراء:** ترقية\n` +
                    `> 📊 **من:** \`${currentRank?.name || 'غير معروف'}\` → **إلى:** \`${newRank.name}\``
                )
                .setFooter({ text: `${serverName} • لوحة الإدارة • manage_admin` })
                .setTimestamp();
            await logC.send({ embeds: [logEmbed] }).catch(() => {});
        }
        await interaction.reply({ content: `✅ تم ترقية <@${targetId}> إلى ${newRank.name}`, ephemeral: true });
    }
    else if (action === 'demote') {
        if (currentIndex === -1 || currentIndex === staffConfig.RANKS_HIERARCHY.length - 1) return interaction.reply({ content: 'لا يمكن تنزيل هذا الإداري.', ephemeral: true });
        
        const currentRank = staffConfig.RANKS_HIERARCHY[currentIndex];
        const newRank = staffConfig.RANKS_HIERARCHY[currentIndex + 1];
        
        await targetMember.roles.remove(currentRank.roleId).catch(()=>{});
        await targetMember.roles.add(newRank.roleId).catch(()=>{});
        
        if (maConfig.DM.ENABLED) {
            try {
                const serverName = valuesConfig.SERVER_NAME || interaction.guild.name;
                const demoteDm = new EmbedBuilder()
                    .setColor(colorsConfig.PRIMARY || '#5C623C')
                    .setTitle('⚠️ تنبيه: تنزيل رتبة')
                    .setDescription(
                        `> ⚠️ نود إبلاغك بأنه تم تنزيل رتبتك في إدارة سيرفر **${serverName}**!\n` +
                        `> 📊 **الرتبة السابقة:** \`${currentRank?.name || 'غير معروف'}\`\n` +
                        `> 📉 **الرتبة الجديدة:** \`${newRank.name}\``
                    )
                    .setFooter({
                        text: `${serverName} • لوحة الإدارة`,
                        iconURL: interaction.guild.iconURL({ dynamic: true }) ?? undefined
                    })
                    .setTimestamp();
                await targetMember.send({ embeds: [demoteDm] }).catch(() => {});
            } catch(e){}
        }
        
        const logC = interaction.client.channels.cache.get(channelsConfig.CHANNELS.MANAGE_ADMIN_LOG || channelsConfig.CHANNELS.MANGANT_LOG_EVERY || maConfig.LOGGING?.LOG_CHANNEL_ID);
        if (logC) {
            const serverName = valuesConfig.SERVER_NAME || interaction.guild.name;
            const logEmbed = new EmbedBuilder()
                .setColor(colorsConfig.PRIMARY || '#5C623C')
                .setAuthor({
                    name: targetMember.user.username,
                    iconURL: targetMember.user.displayAvatarURL({ dynamic: true })
                })
                .setDescription(
                    `> 👤 **الإداري:** <@${targetId}>\n` +
                    `> 👮 **بواسطة:** <@${interaction.user.id}>\n` +
                    `> ⬇️ **الإجراء:** تنزيل\n` +
                    `> 📊 **من:** \`${currentRank?.name || 'غير معروف'}\` → **إلى:** \`${newRank.name}\``
                )
                .setFooter({ text: `${serverName} • لوحة الإدارة • manage_admin` })
                .setTimestamp();
            await logC.send({ embeds: [logEmbed] }).catch(() => {});
        }
        await interaction.reply({ content: `✅ تم تنزيل <@${targetId}> إلى ${newRank.name}`, ephemeral: true });
    }
    else if (action === 'fire') {
        const modal = new ModalBuilder()
            .setCustomId(`ma_fire_modal_${targetId}`)
            .setTitle('💼 فصل إداري');
        const reasonInput = new TextInputBuilder()
            .setCustomId('fire_reason')
            .setLabel('سبب الفصل')
            .setStyle(TextInputStyle.Paragraph)
            .setPlaceholder('اكتب سبب الفصل هنا...')
            .setRequired(true);
        modal.addComponents(new ActionRowBuilder().addComponents(reasonInput));
        await interaction.showModal(modal);
    }
}

async function handleManageAdminModals(interaction) {
    if (!hasManageAdminPermission(interaction.member)) {
        return interaction.reply({ content: maConfig.MESSAGES?.PERMISSION_DENIED || '❌ ليس لديك الصلاحية لاستخدام هذا الأمر.', ephemeral: true });
    }

    if (interaction.customId.startsWith('ma_fire_modal_')) {
        const targetId = interaction.customId.replace('ma_fire_modal_', '');
        const reason = interaction.fields.getTextInputValue('fire_reason');
        const targetMember = await interaction.guild.members.fetch(targetId).catch(() => null);

        if (!targetMember) {
            return interaction.reply({ content: 'اللاعب غادر السيرفر.', ephemeral: true });
        }

        // Collect all staff roles currently held by the member
        const staffMgmtConfig = require('../config/staffManagement.config.js');
        const hierarchyRoleIds = (staffConfig.RANKS_HIERARCHY || []).map(r => r.roleId);
        const responsibilityRoleIds = staffMgmtConfig.STAFF_MANAGEMENT?.RESPONSIBILITY_ROLE_IDS || [];
        const allStaffRoleIds = staffMgmtConfig.STAFF_MANAGEMENT?.ALL_STAFF_ROLES || [];

        const staffRoleSet = new Set([
            ...hierarchyRoleIds,
            ...responsibilityRoleIds,
            ...allStaffRoleIds
        ].filter(Boolean));

        const removedRoles = [];
        const roleIdsToRemove = [];
        const removedRoleObjects = [];

        targetMember.roles.cache.forEach(role => {
            if (staffRoleSet.has(role.id)) {
                roleIdsToRemove.push(role.id);
                removedRoles.push(`<@&${role.id}>`);
                removedRoleObjects.push(role);
            }
        });

        if (roleIdsToRemove.length > 0) {
            await targetMember.roles.remove(roleIdsToRemove).catch(() => {});
        }

        const now = Math.floor(Date.now() / 1000);
        const removedRolesBackticks = removedRoleObjects.length > 0 
            ? removedRoleObjects.map(r => `\`${r.name}\``).join(', ') 
            : '`لا توجد`';

        const serverName = valuesConfig.SERVER_NAME || interaction.guild.name;

        // 1. Send DM to fired admin
        if (maConfig.DM?.ENABLED !== false) {
            try {
                const dmEmbed = new EmbedBuilder()
                    .setTitle(`💼 تم فصلك من إدارة ${serverName}`)
                    .setColor(colorsConfig.PRIMARY || '#5C623C')
                    .setDescription(
                        'تم إزالة جميع رتبك الإدارية.\n\n' +
                        'شاكرين ومقدرين جهودك المبذولة خلال فترة عملك معنا، ونتمنى لك دوام التوفيق والنجاح.'
                    )
                    .setFooter({
                        text: `${serverName} • لوحة الإدارة`,
                        iconURL: interaction.guild.iconURL({ dynamic: true }) ?? undefined
                    })
                    .setTimestamp();

                await targetMember.send({ embeds: [dmEmbed] }).catch(() => {});
            } catch (e) {
                console.error('[FIRE DM ERROR]', e);
            }
        }

        // 2. Send structured log embed to admin management channel (matches screenshot)
        const logC = interaction.client.channels.cache.get(channelsConfig.CHANNELS.MANAGE_ADMIN_LOG || channelsConfig.CHANNELS.MANGANT_LOG_EVERY || maConfig.LOGGING?.LOG_CHANNEL_ID);
        if (logC) {
            const logEmbed = new EmbedBuilder()
                .setColor(colorsConfig.PRIMARY || '#5C623C')
                .setAuthor({
                    name: targetMember.user.username,
                    iconURL: targetMember.user.displayAvatarURL({ dynamic: true })
                })
                .setDescription(
                    `> 👤 **الإداري:** <@${targetId}>\n` +
                    `> 👮 **بواسطة:** <@${interaction.user.id}>\n` +
                    `> 💼 **الإجراء:** فصل\n` +
                    `> 📊 **الرتب المحذوفة:** ${removedRolesBackticks}`
                )
                .setFooter({ text: `${serverName} • لوحة الإدارة • manage_admin` })
                .setTimestamp();

            await logC.send({ embeds: [logEmbed] }).catch(() => {});
        }

        // Send to MASTER channel if configured
        try {
            const staffMgmtConfig = require('../config/staffManagement.config.js');
            const masterChannelId = staffMgmtConfig.STAFF_APPLICATION?.APPLICATION_LOG_CHANNELS?.MASTER || "YOUR_DISCORD_ID"; // Channel: 🟠﹣𝐌aster [Text]
            if (masterChannelId) {
                const masterC = interaction.client.channels.cache.get(masterChannelId) || await interaction.client.channels.fetch(masterChannelId).catch(() => null);
                if (masterC && masterC.id !== logC?.id) {
                    const masterEmbed = new EmbedBuilder()
                        .setColor(colorsConfig.PRIMARY || '#5C623C')
                        .setAuthor({
                            name: targetMember.user.username,
                            iconURL: targetMember.user.displayAvatarURL({ dynamic: true })
                        })
                        .setDescription(
                            `> 👤 **الإداري:** <@${targetId}>\n` +
                            `> 👮 **بواسطة:** <@${interaction.user.id}>\n` +
                            `> 💼 **الإجراء:** فصل\n` +
                            `> 📋 **السبب:** ${reason}\n` +
                            `> 📊 **الرتب المحذوفة:** ${removedRolesBackticks}`
                        )
                        .setFooter({ text: `${serverName} • لوحة الإدارة • manage_admin` })
                        .setTimestamp();
                    await masterC.send({ embeds: [masterEmbed] }).catch(() => {});
                }
            }
        } catch (e) {
            console.error('[MASTER FIRE LOG ERROR]', e);
        }

        await interaction.reply({ content: `✅ تم فصل <@${targetId}> وسحب جميع رتبه الإدارية بنجاح.`, ephemeral: true });
        return;
    }

    if (!interaction.customId.startsWith('ma_modal_pts_')) return;
    
    const targetId = interaction.customId.replace('ma_modal_pts_', '');
    const pts = parseInt(interaction.fields.getTextInputValue('pts_val'));
    const reason = interaction.fields.getTextInputValue('pts_reason');
    
    if (isNaN(pts)) return interaction.reply({ content: 'الرجاء إدخال رقم صحيح.', ephemeral: true });
    
    const currentPts = await getPoints(targetId);
    const diff = pts - currentPts;
    await addPoints(targetId, diff, {
        client: interaction.client,
        guildId: interaction.guild.id,
        actorId: interaction.user.id,
        isManualManageAdmin: true,
        reason,
    });
    
    // Log to Manage Admin Log channel
    const logC = interaction.client.channels.cache.get(channelsConfig.CHANNELS.MANAGE_ADMIN_LOG || channelsConfig.CHANNELS.MANGANT_LOG_EVERY || maConfig.LOGGING?.LOG_CHANNEL_ID);
    if (logC) {
        const serverName = valuesConfig.SERVER_NAME || interaction.guild.name;
        const targetUser = await interaction.client.users.fetch(targetId).catch(() => null);
        const logEmbed = new EmbedBuilder()
            .setColor(colorsConfig.PRIMARY || '#5C623C')
            .setAuthor({
                name: targetUser?.username || targetId,
                iconURL: targetUser?.displayAvatarURL({ dynamic: true }) ?? undefined
            })
            .setDescription(
                `> 👤 **الإداري:** <@${targetId}>\n` +
                `> 👮 **بواسطة:** <@${interaction.user.id}>\n` +
                `> 📋 **السبب:** ${reason}\n` +
                `> 📊 **قبل:** \`${currentPts}\` → **بعد:** \`${pts}\`\n` +
                `> ${(diff >= 0 ? '➕' : '➖')} **التغيير:** \`${(diff >= 0 ? '+' : '')}${diff}\``
            )
            .setFooter({ text: `${serverName} • لوحة الإدارة • manage_admin` })
            .setTimestamp();
        await logC.send({ embeds: [logEmbed] }).catch(() => {});
    }

    await interaction.reply({ content: `✅ تم تعديل نقاط <@${targetId}> لتصبح ${pts}`, ephemeral: true });
}

module.exports = { handleManageAdminButtons, handleManageAdminModals };