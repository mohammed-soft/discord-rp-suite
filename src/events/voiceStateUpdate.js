const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const voiceConfig = require('../config/voice.config.js');
const activationConfig = require('../config/activation.config.js');
const staffConfig = require('../config/staffManagement.config.js');
const { sendFeedbackDM } = require('../systems/feedbackSystem');
const { addPoints, isStaffMember } = require('../systems/staffSystem');
const { updateQueueEmbed, startSupportWaitAlert, cancelSupportWaitAlert, startSupportOvertimeAlert, cancelSupportOvertimeAlert, processSupportQueue } = require('../systems/voiceSystem');
const { updateActivationBoard } = require('../systems/activationSystem');

const activeAssignments = new Map();

function hasAnyRole(member, roleIds = []) {
    if (!member) return false;
    if (roleIds.length > 0) {
        return roleIds.some(roleId => member.roles.cache.has(roleId)) || member.permissions.has('Administrator');
    }
    return isStaffMember(member) || member.permissions.has('Administrator');
}

function getPipelines() {
    return [
        {
            key: 'support',
            enabled: voiceConfig.VOICE_QUEUE?.ENABLED !== false,
            queueId: voiceConfig.VOICE_QUEUE?.WAITING_VC_ID,
            readyIds: [voiceConfig.VOICE_QUEUE?.WAITING_VC_ID, voiceConfig.VOICE_QUEUE?.READY_VC_ID].filter(Boolean),
            officeIds: voiceConfig.VOICE_QUEUE?.SUPPORT_ROOMS || [],
            adminRoles: voiceConfig.VOICE_QUEUE?.SUPPORT_ADMIN_ROLES || [],
            pullDelayMs: voiceConfig.VOICE_QUEUE?.READY_DELAY_MS ?? 2000,
            feedbackType: 'support',
            feedbackContext: 'دعم فني صوتي',
        },
        {
            key: 'activation',
            enabled: activationConfig.ACTIVATION_SYSTEM?.ENABLED !== false,
            queueId: activationConfig.ACTIVATION_SYSTEM?.ACTIVATION_WAITING_VC_ID,
            readyIds: [activationConfig.ACTIVATION_SYSTEM?.ACTIVATION_WAITING_VC_ID, activationConfig.ACTIVATION_SYSTEM?.ACTIVATION_READY_VC_ID].filter(Boolean),
            officeIds: activationConfig.ACTIVATION_SYSTEM?.ACTIVATION_ROOMS || [],
            adminRoles: activationConfig.ACTIVATION_SYSTEM?.ACTIVATION_ADMIN_ROLES || [],
            pullDelayMs: activationConfig.ACTIVATION_SYSTEM?.READY_DELAY_MS ?? 2000,
            feedbackType: 'activation',
            feedbackContext: 'تفعيل صوتي',
        },
        {
            key: 'interview',
            enabled: staffConfig.STAFF_APPLICATION?.INTERVIEW_VOICE?.ENABLED !== false,
            queueId: staffConfig.STAFF_APPLICATION?.INTERVIEW_WAITING_VC_ID,
            readyIds: [staffConfig.STAFF_APPLICATION?.INTERVIEW_WAITING_VC_ID, staffConfig.STAFF_APPLICATION?.INTERVIEW_VOICE?.READY_VC_ID].filter(Boolean),
            officeIds: staffConfig.STAFF_APPLICATION?.INTERVIEW_VOICE?.INTERVIEW_ROOMS?.filter(Boolean) || [],
            adminRoles: staffConfig.STAFF_APPLICATION?.INTERVIEW_VOICE?.REVIEWER_ROLES?.filter(Boolean) || [],
            pullDelayMs: staffConfig.STAFF_APPLICATION?.INTERVIEW_VOICE?.READY_DELAY_MS ?? 2000,
            feedbackType: 'interview',
            feedbackContext: 'مقابلة إدارة',
        },
    ];
}

function getPipelineForChannel(channelId) {
    return getPipelines().find(pipeline => pipeline.enabled && (pipeline.readyIds.includes(channelId) || pipeline.officeIds.includes(channelId)));
}

function getQueueMember(queue) {
    return queue?.members?.find(member => !member.user.bot) || null;
}

function getAvailableOffice(guild, pipeline) {
    for (const officeId of pipeline.officeIds) {
        const office = guild.channels.cache.get(officeId);
        if (!office || office.members.size !== 1) continue;
        const admin = office.members.find(member => !member.user.bot && hasAnyRole(member, pipeline.adminRoles));
        if (admin) return { office, admin };
    }
    return null;
}

async function logInterviewStarted(guild, applicant, admin, office) {
    const interviewConfig = staffConfig.STAFF_APPLICATION.INTERVIEW_VOICE;
    const logChannel = guild.client.channels.cache.get(interviewConfig.LOG_CHANNEL_ID);
    if (!logChannel) return;

    const embed = new EmbedBuilder()
        .setTitle('🎙️ بدء مقابلة صوتية — لوحة التحكم')
        .setColor('#E67E22')
        .setDescription(
            `👤 المتقدم: <@${applicant.id}>\n` +
            `👮 الإداري: <@${admin.id}>\n` +
            `🔊 روم الصوت: <#${office.id}>\n` +
            `💬 شات اللوحة: <#${office.id}>\n` +
            `📅 الوقت: <t:${Math.floor(Date.now() / 1000)}:f>`
        );
    await logChannel.send({ embeds: [embed] }).catch(() => {});
}

async function announceInterview(office, applicant, reviewer) {
    const interviewConfig = staffConfig.STAFF_APPLICATION.INTERVIEW_VOICE;
    const row = new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId(`vi_accept_${applicant.id}`).setLabel(interviewConfig.ACCEPT_LABEL).setStyle(ButtonStyle.Success),
        new ButtonBuilder().setCustomId(`vi_reject_modal_${applicant.id}`).setLabel(interviewConfig.REJECT_LABEL).setStyle(ButtonStyle.Danger)
    );
    const embed = new EmbedBuilder()
        .setTitle(interviewConfig.PANEL_TITLE)
        .setColor(interviewConfig.ACCEPT_COLOR)
        .setDescription(
            `@${reviewer.displayName}، المتقدم <@${applicant.id}> متواجد معك في روم المقابلة.\n\n` +
            `**المتقدم:** <@${applicant.id}>\n` +
            `**المراجع:** <@${reviewer.id}>\n\n` +
            'ابدأ المقابلة واتخذ قرارك عبر الأزرار أدناه.'
        )
        .setThumbnail(applicant.user.displayAvatarURL({ size: 128 }))
        .setFooter({ text: interviewConfig.FOOTER })
        .setTimestamp();
    const msg = await office.send({ content: `<@${reviewer.id}>`, embeds: [embed], components: [row] }).catch(() => null);
    return msg;
}

async function announceActivation(office, applicant) {
    const row = new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId(`act_eval_btn_${applicant.id}`).setLabel('📝 تقييم نتيجة المقابلة').setStyle(ButtonStyle.Success),
        new ButtonBuilder().setCustomId(`act_blacklist_btn_${applicant.id}`).setLabel('🚫 بلاك ليست تفعيل').setStyle(ButtonStyle.Danger),
        new ButtonBuilder().setCustomId('act_pull_next_btn').setLabel('⏭️ سحب المتقدم التالي').setStyle(ButtonStyle.Secondary)
    );
    const embed = new EmbedBuilder()
        .setTitle('🎙️ جلسة تفعيل صوتية جديدة')
        .setColor('#5C623C')
        .setDescription(
            `👤 **المتقدم:** <@${applicant.id}>\n` +
            `🔊 **روم المقابلة:** <#${office.id}>\n\n` +
            `📝 **قواعد التقييم (6 أسئلة):**\n` +
            `* اطرح 6 أسئلة معتمدة على المتقدم.\n` +
            `* **أقل من 4 أخطاء:** قبول تلقائي ✅.\n` +
            `* **4 أخطاء فأكثر:** رفض تلقائي ❌.\n\n` +
            `اضغط على **[ 📝 تقييم نتيجة المقابلة ]** لإدخال عدد الأخطاء واعتماد النتيجة.`
        )
        .setThumbnail(applicant.user?.displayAvatarURL({ dynamic: true, size: 128 }) || null)
        .setTimestamp();
    const msg = await office.send({ content: `جلسة تفعيل للمتقدم <@${applicant.id}>`, embeds: [embed], components: [row] }).catch(() => null);
    return msg;
}

async function pullNextApplicant(guild, pipeline) {
    const queue = guild.channels.cache.get(pipeline.queueId);
    const availableOffice = getAvailableOffice(guild, pipeline);
    const applicant = getQueueMember(queue);
    if (!queue || !availableOffice || !applicant) return false;

    if (pipeline.key === 'support') {
        const supportMessages = voiceConfig.VOICE_QUEUE.DM_MESSAGES;
        const readyVcId = voiceConfig.VOICE_QUEUE.READY_VC_ID;
        const readyDurationSec = voiceConfig.VOICE_QUEUE.READY_ROOM_DURATION_SECONDS || 3;

        // 1. Move to READY VC if configured
        if (readyVcId && guild.channels.cache.has(readyVcId)) {
            await applicant.voice.setChannel(readyVcId).catch(() => {});

            // Send READY embed in DM
            const readyEmbed = new EmbedBuilder()
                .setTitle(supportMessages.READY_TITLE || '⏳ | استعد لجلسة الدعم')
                .setColor('#F1C40F')
                .setDescription(
                    (supportMessages.READY_DESCRIPTION || '> سيتم نقلك إلى روم الدعم **({ROOM})** بعد لحظات.\n\n> 👨‍💼 **الإداري المسؤول:**\n> {ADMIN}\n\n> 📝 جهّز ملاحظاتك وأسئلتك قبل بدء الجلسة.')
                        .replace('{ROOM}', availableOffice.office.name || 'روم الدعم')
                        .replace('{ADMIN}', `<@${availableOffice.admin.id}>`)
                )
                .setThumbnail(applicant.user.displayAvatarURL({ size: 128 }))
                .setTimestamp();
            await applicant.send({ embeds: [readyEmbed] }).catch(() => {});

            // Wait specified duration (3 seconds)
            await new Promise(res => setTimeout(res, readyDurationSec * 1000));
        }

        // Verify member still connected
        const refreshedApplicant = await guild.members.fetch(applicant.id).catch(() => null);
        if (!refreshedApplicant || !refreshedApplicant.voice?.channelId) return false;

        // 2. Move to Admin Office VC
        await refreshedApplicant.voice.setChannel(availableOffice.office).catch(() => {});

        // 3. Admin Room Notification with End Button
        const adminEmbed = new EmbedBuilder()
            .setTitle(supportMessages.ADMIN_NEW_PLAYER_TITLE || '👤 | لاعب جديد في الدعم')
            .setColor('#5C623C')
            .setDescription(
                supportMessages.ADMIN_NEW_PLAYER_DESCRIPTION
                    .replace('{PLAYER}', `<@${refreshedApplicant.id}> (${refreshedApplicant.id})`)
                    .replace('{ROOM}', `<#${availableOffice.office.id}>`)
            )
            .setThumbnail(refreshedApplicant.user.displayAvatarURL({ size: 128 }))
            .setTimestamp();

        const adminRow = new ActionRowBuilder().addComponents(
            new ButtonBuilder()
                .setCustomId(`${supportMessages.ADMIN_END_BUTTON_CUSTOM_ID || 'voice_end_session'}_${refreshedApplicant.id}`)
                .setLabel(supportMessages.ADMIN_END_BUTTON_LABEL?.trim() || 'إنهاء الجلسة')
                .setEmoji('🔴')
                .setStyle(ButtonStyle.Danger)
        );
        const adminMsg = await availableOffice.office.send({ content: `<@${availableOffice.admin.id}>`, embeds: [adminEmbed], components: [adminRow] }).catch(() => null);

        activeAssignments.set(refreshedApplicant.id, {
            pipeline: pipeline.key,
            adminId: availableOffice.admin.id,
            officeId: availableOffice.office.id,
            startedAt: Date.now(),
            messageId: adminMsg?.id || null
        });

        // Start Support Overtime Alert (exceeding 5 mins)
        startSupportOvertimeAlert(
            guild.client,
            guild,
            refreshedApplicant.id,
            availableOffice.admin.id,
            availableOffice.office.id,
            Date.now()
        );

        // 4. Player DM Notification as Embed (information only, rating will be sent after session ends)
        const playerEmbed = new EmbedBuilder()
            .setTitle(supportMessages.MOVED_TITLE || '✅ | في الدعم')
            .setColor('#5C623C')
            .setDescription(
                supportMessages.MOVED_DESCRIPTION
                    .replace('{ROOM}', `<#${availableOffice.office.id}>`)
                    .replace('{ADMIN}', `<@${availableOffice.admin.id}>`)
            )
            .setThumbnail(refreshedApplicant.user.displayAvatarURL({ size: 128 }))
            .setFooter({ text: guild.name, iconURL: guild.iconURL({ dynamic: true }) ?? undefined })
            .setTimestamp();

        await refreshedApplicant.send({ embeds: [playerEmbed] }).catch(() => {});

        return true;
    }

    await applicant.voice.setChannel(availableOffice.office).catch(() => {});
    activeAssignments.set(applicant.id, {
        pipeline: pipeline.key,
        adminId: availableOffice.admin.id,
        officeId: availableOffice.office.id,
        startedAt: Date.now(),
    });

    if (pipeline.key === 'interview') {
        const intMsg = await announceInterview(availableOffice.office, applicant, availableOffice.admin);
        if (intMsg && activeAssignments.has(applicant.id)) {
            activeAssignments.get(applicant.id).messageId = intMsg.id;
        }
        await logInterviewStarted(guild, applicant, availableOffice.admin, availableOffice.office);
    } else if (pipeline.key === 'activation') {
        const actMsg = await announceActivation(availableOffice.office, applicant);
        if (actMsg && activeAssignments.has(applicant.id)) {
            activeAssignments.get(applicant.id).messageId = actMsg.id;
        }
    }
    return true;
}

async function handleAssignmentFeedback(oldState, newState) {
    for (const [applicantId, assignment] of activeAssignments.entries()) {
        const isApplicant = oldState.member.id === applicantId;
        const isAdmin = oldState.member.id === assignment.adminId;
        const leftOffice = oldState.channelId === assignment.officeId && newState.channelId !== assignment.officeId;

        if ((isApplicant || isAdmin) && leftOffice) {
            // Automatically delete prompt embed message when player or admin leaves (Support, Interview, Activation)
            try {
                const office = newState.guild.channels.cache.get(assignment.officeId) || await newState.guild.channels.fetch(assignment.officeId).catch(() => null);
                if (office && office.isTextBased()) {
                    if (assignment.messageId) {
                        const msg = await office.messages.fetch(assignment.messageId).catch(() => null);
                        if (msg) await msg.delete().catch(() => {});
                    } else {
                        const msgs = await office.messages.fetch({ limit: 10 }).catch(() => null);
                        const msg = msgs?.find(m => m.components?.some(r => r.components?.some(b => b.customId?.includes(applicantId))));
                        if (msg) await msg.delete().catch(() => {});
                    }
                }
            } catch (_) {}

            if (assignment.pipeline === 'support') {
                cancelSupportOvertimeAlert(applicantId);
            } else if (assignment.pipeline === 'activation') {
                void updateActivationBoard(newState.guild.client);
            }

            if (isApplicant) {
                activeAssignments.delete(applicantId);
                // Do not send rating DM if left on their own
                break;
            }
        }
    }
}

async function handleSupportSessionEnd(interaction) {
    const endButtonId = voiceConfig.VOICE_QUEUE?.DM_MESSAGES?.ADMIN_END_BUTTON_CUSTOM_ID || 'voice_end_session';
    const isPlayerEnd = interaction.customId.startsWith('player_end_session_');
    const isCustomMatch = interaction.customId.startsWith(`${endButtonId}_`) || interaction.customId.startsWith('end_session_') || isPlayerEnd;
    if (!isCustomMatch) return false;

    const parts = interaction.customId.split('_');
    const applicantId = parts[parts.length - 1];
    const assignment = activeAssignments.get(applicantId);

    if (!assignment || assignment.pipeline !== 'support') {
        await interaction.reply({ content: 'هذه الجلسة غير نشطة أو انتهت مسبقًا.', ephemeral: true });
        return true;
    }

    // If player clicked, verify it's the applicant
    if (isPlayerEnd) {
        if (interaction.user.id !== applicantId) {
            await interaction.reply({ content: 'فقط اللاعب المستفيد من الجلسة يستطيع استخدام هذا الزر.', ephemeral: true });
            return true;
        }
    } else {
        // Admin clicked
        if (assignment.adminId !== interaction.user.id && !interaction.member?.permissions.has('Administrator')) {
            await interaction.reply({ content: 'فقط الإداري المسؤول عن الجلسة يستطيع إنهاءها.', ephemeral: true });
            return true;
        }
    }

    const durationSeconds = Math.max(0, Math.floor((Date.now() - assignment.startedAt) / 1000));
    const durationMinutes = Math.floor(durationSeconds / 60);
    const remainingSeconds = durationSeconds % 60;
    const reason = `إنهاء جلسة دعم صوتي (${durationMinutes} دقيقة و ${remainingSeconds} ثانية)`;
    
    const guild = interaction.guild || interaction.client.guilds.cache.first();
    const applicant = await guild?.members.fetch(applicantId).catch(() => null);
    const doneChannelId = voiceConfig.VOICE_QUEUE.DONE_VC_ID;
    if (applicant?.voice?.channelId && doneChannelId) {
        await applicant.voice.setChannel(doneChannelId).catch(() => {});
    }

    cancelSupportOvertimeAlert(applicantId);
    activeAssignments.delete(applicantId);
    await addPoints(assignment.adminId, pointsConfig.POINTS_SYSTEM.VOICE_DONE || 1, {
        client: interaction.client,
        guildId: guild?.id,
        actorId: assignment.adminId,
        reason,
    });
    if (applicant) await sendFeedbackDM(interaction.client, applicantId, assignment.adminId, 'support', 'دعم فني صوتي');

    // Delete the embed message completely from the support room chat
    await interaction.message.delete().catch(() => {});
    await interaction.reply({ content: '✅ تم إنهاء جلسة الدعم الصوتي بنجاح.', ephemeral: true }).catch(() => {});
    void updateQueueEmbed(interaction.client);
    return true;
}

module.exports = {
    name: 'voiceStateUpdate',
    async execute(oldState, newState) {
        const member = newState.member || oldState.member;
        if (!member || member.user.bot) return;

        try {
            if (!oldState.channelId && newState.channelId) {
                console.log(`🔊 [VOICE JOIN] ${member.user.tag} (${member.id}) entered: "${newState.channel?.name || newState.channelId}"`);
            } else if (oldState.channelId && !newState.channelId) {
                console.log(`🔇 [VOICE LEAVE] ${member.user.tag} (${member.id}) left: "${oldState.channel?.name || oldState.channelId}"`);
            } else if (oldState.channelId && newState.channelId && oldState.channelId !== newState.channelId) {
                console.log(`🔄 [VOICE MOVE] ${member.user.tag} moved: "${oldState.channel?.name || oldState.channelId}" -> "${newState.channel?.name || newState.channelId}"`);
            }
        } catch (e) {}

        try {
            await handleAssignmentFeedback(oldState, newState);
        } catch (e) {}

        // Handle Support Voice Queue Live Board & Alerts
        const supportWaitingVcId = voiceConfig.VOICE_QUEUE?.WAITING_VC_ID;
        if (supportWaitingVcId) {
            if (newState.channelId === supportWaitingVcId && oldState.channelId !== supportWaitingVcId) {
                // Member joined waiting room
                startSupportWaitAlert(newState.guild.client, member, newState.guild);
                void updateQueueEmbed(newState.guild.client);
            } else if (oldState.channelId === supportWaitingVcId && newState.channelId !== supportWaitingVcId) {
                // Member left waiting room
                cancelSupportWaitAlert(member.id);
                void updateQueueEmbed(newState.guild.client);
            }
        }

        // Handle Activation Queue Live Board & State Updates
        const actCfg = activationConfig.ACTIVATION_SYSTEM;
        const activationWaitingVcId = actCfg?.ACTIVATION_WAITING_VC_ID;
        const reactivateWaitingVcId = actCfg?.REACTIVATION_WAITING_VC_ID;
        const activationRoomIds = actCfg?.ACTIVATION_ROOMS || [];

        const isActivationRelated = [activationWaitingVcId, reactivateWaitingVcId, ...activationRoomIds].some(id => id && (newState.channelId === id || oldState.channelId === id));
        if (isActivationRelated) {
            // Clean ready role if member completely left activation waiting channels and not in interview room
            if (oldState.channelId === activationWaitingVcId && newState.channelId !== activationWaitingVcId) {
                if (!activationRoomIds.includes(newState.channelId)) {
                    if (actCfg.READY_ROLE_ID && member.roles.cache.has(actCfg.READY_ROLE_ID)) {
                        await member.roles.remove(actCfg.READY_ROLE_ID).catch(() => {});
                    }
                }
            }

            // If member left an activation room
            if (activationRoomIds.includes(oldState.channelId) && oldState.channelId !== newState.channelId) {
                try {
                    const room = oldState.guild.channels.cache.get(oldState.channelId);
                    if (room && room.isTextBased()) {
                        const msgs = await room.messages.fetch({ limit: 10 }).catch(() => null);
                        const msg = msgs?.find(m => m.components?.some(r => r.components?.some(b => b.customId?.includes(member.id))));
                        if (msg) await msg.delete().catch(() => {});
                    }
                } catch (_) {}
            }

            void updateActivationBoard(newState.guild.client);
        }

        // Handle Staff Interview Room Departure Cleanup
        const interviewRoomIds = staffConfig.STAFF_APPLICATION?.INTERVIEW_VOICE?.INTERVIEW_ROOMS?.filter(Boolean) || [];
        if (interviewRoomIds.includes(oldState.channelId) && oldState.channelId !== newState.channelId) {
            try {
                const room = oldState.guild.channels.cache.get(oldState.channelId);
                if (room && room.isTextBased()) {
                    const msgs = await room.messages.fetch({ limit: 10 }).catch(() => null);
                    const msg = msgs?.find(m => m.components?.some(r => r.components?.some(b => b.customId?.includes(member.id))));
                    if (msg) await msg.delete().catch(() => {});
                }
            } catch (_) {}
        }

        // Handle Support Room Departure Cleanup
        const supportRoomIds = voiceConfig.VOICE_QUEUE?.SUPPORT_ROOMS || [];
        if (supportRoomIds.includes(oldState.channelId) && oldState.channelId !== newState.channelId) {
            try {
                const room = oldState.guild.channels.cache.get(oldState.channelId);
                if (room && room.isTextBased()) {
                    const msgs = await room.messages.fetch({ limit: 10 }).catch(() => null);
                    const msg = msgs?.find(m => m.components?.some(r => r.components?.some(b => b.customId?.includes(member.id))));
                    if (msg) await msg.delete().catch(() => {});
                }
            } catch (_) {}
        }

        const joinedChannelId = newState.channelId;
        if (!joinedChannelId || joinedChannelId === oldState.channelId) return;

        const pipeline = getPipelineForChannel(joinedChannelId);
        if (!pipeline) return;

        // A queue join or an eligible office join can trigger only this pipeline.
        if (pipeline.readyIds.includes(joinedChannelId)) {
            setTimeout(() => {
                pullNextApplicant(newState.guild, pipeline).then(() => {
                    if (pipeline.key === 'support') updateQueueEmbed(newState.guild.client);
                    if (pipeline.key === 'activation') updateActivationBoard(newState.guild.client);
                });
            }, pipeline.pullDelayMs);
            return;
        }

        if (pipeline.officeIds.includes(joinedChannelId)) {
            const office = newState.guild.channels.cache.get(joinedChannelId);
            if (office && office.members.size === 1 && hasAnyRole(member, pipeline.adminRoles)) {
                setTimeout(() => {
                    pullNextApplicant(newState.guild, pipeline).then(() => {
                        if (pipeline.key === 'support') updateQueueEmbed(newState.guild.client);
                        if (pipeline.key === 'activation') updateActivationBoard(newState.guild.client);
                    });
                }, pipeline.pullDelayMs);
            }
        }
    },
    getPipelines,
    activeAssignments,
    handleSupportSessionEnd,
};
