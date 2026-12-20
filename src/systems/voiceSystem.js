const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, ChannelType, PermissionFlagsBits, Events } = require('discord.js');
const config = require('../config/config.js');

const voiceConfig = config.VOICE_ENHANCED || {
    ENABLED: true,
    AUTO_ROOMS: {
        ENABLED: true,
        CATEGORY_ID: '',
        CHANNEL_ID: '',
        CHANNEL_NAME: '🔊 {user}\'s Room',
        USER_LIMIT: 10
    },
    VOICE_LOGS: {
        ENABLED: true,
        CHANNEL_ID: '',
        JOIN_MESSAGE: '📥 {user} دخل روم {channel}',
        LEAVE_MESSAGE: '📤 {user} خرج من روم {channel}',
        MOVE_MESSAGE: '🔄 {user} انتقل من {old} إلى {new}'
    },
    VOICE_ACTIVATION: {
        ENABLED: true,
        WAITING_VC_ID: '',
        ACTIVATION_VC_ID: '',
        SUPPORT_ROLE_ID: ''
    }
};

const activeVoiceRooms = new Map();
const voiceSessions = new Map();

function registerVoiceEvents(client) {
    if (!voiceConfig.ENABLED) return;

    console.log('🔊 [VOICE] Initializing Voice System...');

    // Voice State Update (Join/Leave/Move)
    client.on(Events.VoiceStateUpdate, async (oldState, newState) => {
        const member = newState.member || oldState.member;
        if (!member || member.user.bot) return;

        // Handle Auto Rooms
        if (voiceConfig.AUTO_ROOMS.ENABLED) {
            await handleAutoRooms(oldState, newState, member);
        }

        // Handle Voice Logs
        if (voiceConfig.VOICE_LOGS.ENABLED) {
            await handleVoiceLogs(oldState, newState, member, client);
        }

        // Handle Voice Activation
        if (voiceConfig.VOICE_ACTIVATION.ENABLED) {
            await handleVoiceActivation(oldState, newState, member, client);
        }
    });
}

async function handleAutoRooms(oldState, newState, member) {
    const autoChannelId = voiceConfig.AUTO_ROOMS.CHANNEL_ID;
    const categoryId = voiceConfig.AUTO_ROOMS.CATEGORY_ID;

    // User joins auto-room channel
    if (newState.channelId === autoChannelId && !oldState.channelId) {
        try {
            const channelName = voiceConfig.AUTO_ROOMS.CHANNEL_NAME
                .replace('{user}', member.displayName)
                .replace('{username}', member.user.username);

            const newChannel = await newState.guild.channels.create({
                name: channelName,
                type: ChannelType.GuildVoice,
                parent: categoryId,
                userLimit: voiceConfig.AUTO_ROOMS.USER_LIMIT,
                permissionOverwrites: [
                    {
                        id: newState.guild.id,
                        deny: [PermissionFlagsBits.Connect]
                    },
                    {
                        id: member.id,
                        allow: [PermissionFlagsBits.Connect, PermissionFlagsBits.Speak, PermissionFlagsBits.Stream]
                    }
                ]
            });

            // Move user to new channel
            await member.voice.setChannel(newChannel);
            
            // Track active room
            activeVoiceRooms.set(newChannel.id, {
                ownerId: member.id,
                createdAt: Date.now()
            });

            console.log(`🔊 [AUTO ROOM] Created voice room for ${member.user.tag}: ${newChannel.name}`);
        } catch (error) {
            console.error('[AUTO ROOM ERROR]', error);
        }
    }

    // User leaves their auto-room
    if (oldState.channelId && activeVoiceRooms.has(oldState.channelId)) {
        const roomData = activeVoiceRooms.get(oldState.channelId);
        const channel = oldState.channel;

        // Check if room is empty
        if (channel.members.size === 0) {
            try {
                await channel.delete();
                activeVoiceRooms.delete(oldState.channelId);
                console.log(`🔊 [AUTO ROOM] Deleted empty voice room: ${channel.name}`);
            } catch (error) {
                console.error('[AUTO ROOM DELETE ERROR]', error);
            }
        } else if (roomData.ownerId === member.id) {
            // Owner left, transfer ownership to next person
            const newOwner = channel.members.first();
            if (newOwner) {
                roomData.ownerId = newOwner.id;
                // Update permissions
                await channel.permissionOverwrites.edit(newOwner.id, {
                    Connect: true,
                    Speak: true,
                    Stream: true,
                    ManageChannels: true
                });
            }
        }
    }
}

async function handleVoiceLogs(oldState, newState, member, client) {
    const logChannelId = voiceConfig.VOICE_LOGS.CHANNEL_ID;
    if (!logChannelId) return;

    const logChannel = client.channels.cache.get(logChannelId);
    if (!logChannel) return;

    const userTag = member.user.tag;
    const userId = member.id;

    // Join
    if (!oldState.channelId && newState.channelId) {
        const channel = newState.channel;
        const message = voiceConfig.VOICE_LOGS.JOIN_MESSAGE
            .replace('{user}', `<@${userId}>`)
            .replace('{channel}', `<#${channel.id}>`);

        const embed = new EmbedBuilder()
            .setTitle('📥 دخول صوتي')
            .setDescription(message)
            .setColor('#2ECC71')
            .addFields(
                { name: 'العضو', value: userTag, inline: true },
                { name: 'الروم', value: channel.name, inline: true }
            )
            .setTimestamp();

        await logChannel.send({ embeds: [embed] });
    }

    // Leave
    if (oldState.channelId && !newState.channelId) {
        const channel = oldState.channel;
        const message = voiceConfig.VOICE_LOGS.LEAVE_MESSAGE
            .replace('{user}', `<@${userId}>`)
            .replace('{channel}', `<#${channel.id}>`);

        const embed = new EmbedBuilder()
            .setTitle('📤 خروج صوتي')
            .setDescription(message)
            .setColor('#E74C3C')
            .addFields(
                { name: 'العضو', value: userTag, inline: true },
                { name: 'الروم', value: channel.name, inline: true }
            )
            .setTimestamp();

        await logChannel.send({ embeds: [embed] });
    }

    // Move
    if (oldState.channelId && newState.channelId && oldState.channelId !== newState.channelId) {
        const oldChannel = oldState.channel;
        const newChannel = newState.channel;
        const message = voiceConfig.VOICE_LOGS.MOVE_MESSAGE
            .replace('{user}', `<@${userId}>`)
            .replace('{old}', `<#${oldChannel.id}>`)
            .replace('{new}', `<#${newChannel.id}>`);

        const embed = new EmbedBuilder()
            .setTitle('🔄 انتقال صوتي')
            .setDescription(message)
            .setColor('#F1C40F')
            .addFields(
                { name: 'العضو', value: userTag, inline: true },
                { name: 'من', value: oldChannel.name, inline: true },
                { name: 'إلى', value: newChannel.name, inline: true }
            )
            .setTimestamp();

        await logChannel.send({ embeds: [embed] });
    }
}

async function handleVoiceActivation(oldState, newState, member, client) {
    const waitingVcId = voiceConfig.VOICE_ACTIVATION.WAITING_VC_ID;
    const activationVcId = voiceConfig.VOICE_ACTIVATION.ACTIVATION_VC_ID;
    const supportRoleId = voiceConfig.VOICE_ACTIVATION.SUPPORT_ROLE_ID;

    if (!waitingVcId || !activationVcId || !supportRoleId) return;

    // User joins waiting VC
    if (newState.channelId === waitingVcId && oldState.channelId !== waitingVcId) {
        try {
            // Notify support role
            const supportChannel = newState.guild.channels.cache.find(ch => 
                ch.permissionsFor(supportRoleId).has(PermissionFlagsBits.SendMessages)
            );

            if (supportChannel) {
                const embed = new EmbedBuilder()
                    .setTitle('📞 طلب تفعيل صوتي')
                    .setDescription(`العضو ${member} ينتظر في روم التفعيل`)
                    .setColor('#5C623C')
                    .addFields(
                        { name: 'العضو', value: `<@${member.id}>`, inline: true },
                        { name: 'الوقت', value: `<t:${Math.floor(Date.now() / 1000)}:f>`, inline: true }
                    )
                    .setTimestamp();

                const row = new ActionRowBuilder().addComponents(
                    new ButtonBuilder()
                        .setCustomId(`voice_act_pull_${member.id}`)
                        .setLabel('سحب للتفعيل')
                        .setStyle(ButtonStyle.Success)
                );

                await supportChannel.send({
                    content: `<@&${supportRoleId}>`,
                    embeds: [embed],
                    components: [row]
                });
            }

            // Track session
            voiceSessions.set(member.id, {
                waitingSince: Date.now(),
                channelId: waitingVcId
            });

        } catch (error) {
            console.error('[VOICE ACTIVATION ERROR]', error);
        }
    }

    // User leaves waiting VC
    if (oldState.channelId === waitingVcId && newState.channelId !== waitingVcId) {
        voiceSessions.delete(member.id);
    }
}

async function handleVoiceActivationButton(interaction) {
    const customId = interaction.customId;
    if (!customId.startsWith('voice_act_pull_')) return;

    const userId = customId.replace('voice_act_pull_', '');
    const activationVcId = voiceConfig.VOICE_ACTIVATION.ACTIVATION_VC_ID;
    const supportRoleId = voiceConfig.VOICE_ACTIVATION.SUPPORT_ROLE_ID;

    // Check permissions
    if (!interaction.member.roles.cache.has(supportRoleId)) {
        return interaction.reply({ 
            content: '❌ ليس لديك صلاحية لسحب الأعضاء للتفعيل.', 
            ephemeral: true 
        });
    }

    try {
        const member = await interaction.guild.members.fetch(userId);
        const activationChannel = interaction.guild.channels.cache.get(activationVcId);

        if (!member || !activationChannel) {
            return interaction.reply({ 
                content: '❌ لم يتم العثور على العضو أو روم التفعيل.', 
                ephemeral: true 
            });
        }

        // Move member to activation VC
        await member.voice.setChannel(activationChannel);

        await interaction.reply({ 
            content: `✅ تم سحب ${member} إلى روم التفعيل.`, 
            ephemeral: true 
        });

        // Update button
        await interaction.message.edit({ components: [] });

    } catch (error) {
        console.error('[VOICE PULL ERROR]', error);
        await interaction.reply({ 
            content: '❌ حدث خطأ أثناء سحب العضو.', 
            ephemeral: true 
        });
    }
}

// ══════════════════════════════════════════════════════════════════════════
// 🎧 Smart Voice Queue (Live Board, Wait Alerts & Management)
// ══════════════════════════════════════════════════════════════════════════
const qVoiceConfig = require('../config/voice.config.js');
const pointsConfig = require('../config/points.config.js');
const { addPoints, isStaffMember } = require('./staffSystem');
const { sendFeedbackDM } = require('./feedbackSystem');

const supportQueue = [];
const activeSessions = new Map();
const supportWaitAlertTimers = new Map();
const playersInReady = new Map();
let isProcessingQueue = false;

function hasAdminPerms(member, adminRoles = []) {
    if (!member) return false;
    if (adminRoles.some(r => member.roles.cache.has(r))) return true;
    if (isStaffMember(member)) return true;
    return member.permissions.has(PermissionFlagsBits.Administrator);
}

function cancelSupportWaitAlert(memberId) {
    const timerObj = supportWaitAlertTimers.get(memberId);
    if (!timerObj) return;
    if (timerObj.timeout) clearTimeout(timerObj.timeout);
    if (timerObj.interval) clearInterval(timerObj.interval);
    supportWaitAlertTimers.delete(memberId);
}

const supportOvertimeAlertTimers = new Map();

function cancelSupportOvertimeAlert(applicantId) {
    const timerObj = supportOvertimeAlertTimers.get(applicantId);
    if (!timerObj) return;
    if (timerObj.interval) clearInterval(timerObj.interval);
    if (timerObj.timeout) clearTimeout(timerObj.timeout);
    supportOvertimeAlertTimers.delete(applicantId);
}

function startSupportOvertimeAlert(client, guild, applicantId, adminId, officeId, startedAt) {
    cancelSupportOvertimeAlert(applicantId);

    const qConfig = qVoiceConfig.VOICE_QUEUE;
    const alertChannelId = qConfig?.SUPPORT_ALERTS_CHANNEL_ID || 'YOUR_DISCORD_ID'; // Channel: #support-alerts-channel [Text]
    const overtimeMinutes = qConfig?.OVERTIME_MINUTES || 5;
    const intervalMs = overtimeMinutes * 60 * 1000;

    const managerRoles = (qConfig?.SUPPORT_MANAGER_ROLE_ID && Array.isArray(qConfig.SUPPORT_MANAGER_ROLE_ID))
        ? qConfig.SUPPORT_MANAGER_ROLE_ID
        : ['YOUR_DISCORD_ID', 'YOUR_DISCORD_ID', 'YOUR_DISCORD_ID']; // Role: Staff | Support Manager | Role: Staff | Assist Support Manager | Role: Staff | Management

    const rolesPing = managerRoles.map(id => `<@&${id}>`).join(' ');

    const sendOvertimeAlert = async () => {
        try {
            const office = guild.channels.cache.get(officeId);
            if (!office || !office.members.has(applicantId) || !office.members.has(adminId)) {
                cancelSupportOvertimeAlert(applicantId);
                return;
            }

            const alertChannel = client.channels.cache.get(alertChannelId) || await client.channels.fetch(alertChannelId).catch(() => null);
            if (!alertChannel || !alertChannel.isTextBased()) return;

            const applicantMember = await guild.members.fetch(applicantId).catch(() => null);
            const elapsedMinutes = Math.max(overtimeMinutes, Math.floor((Date.now() - startedAt) / (60 * 1000)));

            const embed = new EmbedBuilder()
                .setAuthor({ name: 'Discord RP Suite', iconURL: guild.iconURL({ dynamic: true }) || client.user.displayAvatarURL() })
                .setTitle('⚠️ تنبيه تأخير في الدعم الفني ⚠️')
                .setColor('#5C623C')
                .setDescription(
                    `الإداري: <@${adminId}>\n` +
                    `اللاعب: <@${applicantId}>\n` +
                    `المدة الحالية: تجاوزت ${elapsedMinutes} دقائق! (${elapsedMinutes} دقيقة)\n` +
                    `الروم: <#${officeId}>`
                )
                .setThumbnail(applicantMember?.user?.displayAvatarURL({ size: 128 }) || client.user.displayAvatarURL())
                .setFooter({ text: 'Discord RP Suite' })
                .setTimestamp();

            await alertChannel.send({ content: rolesPing || undefined, embeds: [embed] }).catch(() => {});
            console.log(`⚠️ [VOICE OVERTIME] Overtime alert sent for admin ${adminId} and player ${applicantId}`);
        } catch (e) {
            console.error('[VOICE OVERTIME ALERT ERROR]', e);
        }
    };

    const interval = setInterval(() => {
        void sendOvertimeAlert();
    }, intervalMs);

    supportOvertimeAlertTimers.set(applicantId, { interval });
}

function startSupportWaitAlert(client, member, guild) {
    const alertConfig = qVoiceConfig.VOICE_QUEUE?.WAITING_ALERT;
    if (!alertConfig?.ENABLED || !alertConfig?.ALERT_CHANNEL_ID) return;

    if (supportWaitAlertTimers.has(member.id)) return;

    const waitMs = (alertConfig.WAIT_MINUTES || 5) * 60 * 1000;
    const waitingVcId = qVoiceConfig.VOICE_QUEUE.WAITING_VC_ID;

    const sendAlert = async () => {
        try {
            const waitingVc = guild.channels.cache.get(waitingVcId);
            if (!waitingVc || !waitingVc.members.has(member.id)) {
                cancelSupportWaitAlert(member.id);
                return;
            }

            const alertChannel = client.channels.cache.get(alertConfig.ALERT_CHANNEL_ID) || await client.channels.fetch(alertConfig.ALERT_CHANNEL_ID).catch(() => null);
            if (!alertChannel || !alertChannel.isTextBased()) return;

            const rolesPing = (alertConfig.ALERT_ROLES || []).map(r => `<@&${r}>`).join(' ');

            const embed = new EmbedBuilder()
                .setAuthor({ name: 'Discord RP Suite', iconURL: guild.iconURL({ dynamic: true }) || client.user.displayAvatarURL() })
                .setTitle('⏰ لاعب ينتظر الدعم الفني منذ فترة!')
                .setColor('#5C623C')
                .setDescription(
                    `👤 اللاعب: <@${member.id}> (${member.user?.username || member.id})\n` +
                    `⏱️ وقت الانتظار: أكثر من ${alertConfig.WAIT_MINUTES || 5} دقيقة\n` +
                    `🎤 الروم: <#${waitingVcId}>\n\n` +
                    (rolesPing ? `${rolesPing}\n` : '') +
                    `⚠️ يرجى سحب اللاعب في أقرب وقت!`
                )
                .setThumbnail(member.user.displayAvatarURL({ size: 128 }))
                .setFooter({ text: 'Discord RP Suite' })
                .setTimestamp();

            await alertChannel.send({ content: rolesPing || undefined, embeds: [embed] }).catch(() => {});
            console.log(`⏰ [VOICE QUEUE] Long wait alert sent for ${member.user?.tag || member.id}`);
        } catch (e) {
            console.error('[VOICE QUEUE ALERT ERROR]', e);
        }
    };

    if (alertConfig.REPEAT_ALERT) {
        const interval = setInterval(() => {
            void sendAlert();
        }, waitMs);
        supportWaitAlertTimers.set(member.id, { interval });
    } else {
        const timeout = setTimeout(() => {
            void sendAlert();
        }, waitMs);
        supportWaitAlertTimers.set(member.id, { timeout });
    }
}

async function updateQueueEmbed(client) {
    const qConfig = qVoiceConfig.VOICE_QUEUE;
    if (!qConfig?.ENABLED || !qConfig?.WAITING_TEXT_CHANNEL_ID) return;

    try {
        const channel = client.channels.cache.get(qConfig.WAITING_TEXT_CHANNEL_ID) || await client.channels.fetch(qConfig.WAITING_TEXT_CHANNEL_ID).catch(() => null);
        if (!channel || !channel.isTextBased()) return;

        const guild = channel.guild;
        const waitingVc = guild.channels.cache.get(qConfig.WAITING_VC_ID);

        if (waitingVc) {
            const currentMembers = waitingVc.members.filter(m => !m.user.bot && !hasAdminPerms(m, qConfig.SUPPORT_ADMIN_ROLES));
            
            for (let i = supportQueue.length - 1; i >= 0; i--) {
                if (!currentMembers.has(supportQueue[i])) {
                    cancelSupportWaitAlert(supportQueue[i]);
                    supportQueue.splice(i, 1);
                }
            }
            for (const [memId, mem] of currentMembers) {
                if (!supportQueue.includes(memId) && !playersInReady.has(memId)) {
                    supportQueue.push(memId);
                }
                startSupportWaitAlert(client, mem, guild);
            }
        }

        const isEmpty = supportQueue.length === 0;
        const statusText = isEmpty ? '> 🟢 **حالة الدعم:** متاح (Available)' : '> 🔴 **حالة الدعم:** مشغول (Busy)';
        const countText = `> 👤 **اللاعبون في الانتظار:** ${supportQueue.length}`;
        const color = isEmpty ? '#2ECC71' : '#5C623C';

        let desc = `${statusText}\n${countText}\n\n`;
        if (isEmpty) {
            desc += '✅ **لا يوجد لاعبين في قائمة الانتظار حالياً.** فريق الدعم بانتظاركم!';
        } else {
            desc += '📌 **قائمة الانتظار الحالية:**\n';
            const list = supportQueue.slice(0, 10).map((id, idx) => `\`${idx + 1}.\` <@${id}>`).join('\n');
            desc += `${list}\n\nيرجى البقاء في الروم الصوتي؛ سيتم سحبك تلقائياً عند تفرغ أحد أفراد الإدارة.`;
        }

        const embed = new EmbedBuilder()
            .setTitle('👨‍💻 لوحة الدعم الفني الصوتي المباشرة | Live Support Board')
            .setColor(color)
            .setDescription(desc)
            .setAuthor({ name: guild.name, iconURL: guild.iconURL({ dynamic: true }) ?? undefined })
            .setThumbnail(client.user.displayAvatarURL({ dynamic: true }))
            .setFooter({ text: `${guild.name} • Voice Support System`, iconURL: guild.iconURL({ dynamic: true }) ?? client.user.displayAvatarURL() })
            .setTimestamp();

        const messages = await channel.messages.fetch({ limit: 10 }).catch(() => null);
        const existing = messages?.find(m => m.author.id === client.user.id && m.embeds.length > 0 && m.embeds[0].title?.includes('Live Support Board'));

        if (existing) {
            await existing.edit({ embeds: [embed] }).catch(() => {});
        } else {
            await channel.send({ embeds: [embed] }).catch(() => {});
        }
    } catch (e) {
        console.error('[UPDATE QUEUE EMBED ERROR]', e);
    }
}

async function processSupportQueue(client, guild) {
    if (isProcessingQueue) return;
    if (supportQueue.length === 0) return;

    const qConfig = qVoiceConfig.VOICE_QUEUE;
    if (!qConfig?.ENABLED) return;

    isProcessingQueue = true;
    try {
        const supportRooms = qConfig.SUPPORT_ROOMS || [];
        for (const roomId of supportRooms) {
            if (supportQueue.length === 0) break;

            const room = guild.channels.cache.get(roomId);
            if (!room || !room.isVoiceBased()) continue;

            const members = room.members.filter(m => !m.user.bot);
            if (members.size === 1) {
                const admin = members.first();
                if (hasAdminPerms(admin, qConfig.SUPPORT_ADMIN_ROLES) && !activeSessions.has(admin.id)) {
                    const nextPlayerId = supportQueue.shift();
                    const player = await guild.members.fetch(nextPlayerId).catch(() => null);
                    if (!player || !player.voice?.channelId) {
                        cancelSupportWaitAlert(nextPlayerId);
                        continue;
                    }

                    playersInReady.set(nextPlayerId, admin.id);
                    cancelSupportWaitAlert(nextPlayerId);

                    await player.voice.setChannel(room).catch(() => {});
                    playersInReady.delete(nextPlayerId);

                    const sessionData = {
                        playerId: nextPlayerId,
                        adminId: admin.id,
                        channelId: roomId,
                        startTime: Date.now(),
                    };
                    activeSessions.set(admin.id, sessionData);

                    const dmMsg = qConfig.DM_MESSAGES || {};
                    const endBtnCustomId = dmMsg.ADMIN_END_BUTTON_CUSTOM_ID || 'voice_end_session';
                    const adminEmbed = new EmbedBuilder()
                        .setTitle(dmMsg.ADMIN_NEW_PLAYER_TITLE || '👤 | لاعب جديد في الدعم')
                        .setColor('#5C623C')
                        .setDescription(
                            (dmMsg.ADMIN_NEW_PLAYER_DESCRIPTION || 'تم سحب لاعب جديد إلى روم الدعم.')
                                .replace('{PLAYER}', `<@${player.id}> (${player.user.tag})`)
                                .replace('{ROOM}', `<#${room.id}>`)
                        )
                        .setThumbnail(player.user.displayAvatarURL({ size: 128 }))
                        .setTimestamp();

                    const row = new ActionRowBuilder().addComponents(
                        new ButtonBuilder()
                            .setCustomId(`${endBtnCustomId}_${admin.id}_${player.id}`)
                            .setLabel(dmMsg.ADMIN_END_BUTTON_LABEL?.trim() || 'إنهاء الجلسة')
                            .setEmoji('🔴')
                            .setStyle(ButtonStyle.Danger)
                    );

                    await room.send({ content: `<@${admin.id}>`, embeds: [adminEmbed], components: [row] }).catch(() => {});

                    await player.send(
                        (dmMsg.MOVED_DESCRIPTION || 'تم نقلك إلى روم الدعم.')
                            .replace('{ROOM}', `<#${room.id}>`)
                            .replace('{ADMIN}', `<@${admin.id}>`)
                    ).catch(() => {});

                    console.log(`✅ [VOICE QUEUE] Moved player ${player.user.tag} to support room ${room.name} with admin ${admin.user.tag}`);
                }
            }
        }
    } catch (e) {
        console.error('[PROCESS SUPPORT QUEUE ERROR]', e);
    } finally {
        isProcessingQueue = false;
        await updateQueueEmbed(client);
    }
}

async function handleSupportSessionEndInteraction(interaction) {
    const qConfig = qVoiceConfig.VOICE_QUEUE;
    const endBtnCustomId = qConfig?.DM_MESSAGES?.ADMIN_END_BUTTON_CUSTOM_ID || 'voice_end_session';

    const isMatch = interaction.customId.startsWith(`${endBtnCustomId}_`) || interaction.customId.startsWith('end_session_');
    if (!isMatch) return false;

    const parts = interaction.customId.split('_');
    let adminId = interaction.user.id;
    let playerId = null;

    if (parts.length >= 4) {
        adminId = parts[parts.length - 2];
        playerId = parts[parts.length - 1];
    } else {
        playerId = parts[parts.length - 1];
    }

    if (interaction.user.id !== adminId && !interaction.member.permissions.has(PermissionFlagsBits.Administrator)) {
        await interaction.reply({ content: '❌ فقط الإداري المسؤول عن الجلسة يمكنه إنهاءها.', ephemeral: true });
        return true;
    }

    const session = activeSessions.get(adminId);
    const durationSeconds = session ? Math.max(0, Math.floor((Date.now() - session.startTime) / 1000)) : 60;
    const durationMinutes = Math.floor(durationSeconds / 60);
    const remainingSeconds = durationSeconds % 60;
    const durationText = `${durationMinutes} دقيقة و ${remainingSeconds} ثانية`;

    activeSessions.delete(adminId);

    if (playerId) {
        const player = await interaction.guild.members.fetch(playerId).catch(() => null);
        if (player && player.voice?.channelId && qConfig.DONE_VC_ID) {
            await player.voice.setChannel(qConfig.DONE_VC_ID).catch(() => {});
        }
        if (player) {
            await sendFeedbackDM(interaction.client, playerId, adminId, 'support', 'دعم فني صوتي');
        }
        cancelSupportOvertimeAlert(playerId);
    }

    const basePts = pointsConfig.POINTS_SYSTEM?.VOICE_DONE || 1;
    const overtimeBonus = Math.floor(durationMinutes / (qConfig.OVERTIME_MINUTES || 5));
    const totalPts = basePts + overtimeBonus;

    await addPoints(adminId, totalPts, {
        client: interaction.client,
        guildId: interaction.guild.id,
        actorId: adminId,
        reason: `إنهاء جلسة دعم صوتي (${durationText})`,
    }).catch(() => {});

    await interaction.message?.delete().catch(() => {});
    await interaction.reply({ content: '✅ تم إنهاء جلسة الدعم الصوتي بنجاح.', ephemeral: true }).catch(() => {});

    void processSupportQueue(interaction.client, interaction.guild);
    return true;
}

module.exports = { 
    registerVoiceEvents, 
    handleVoiceActivationButton,
    supportQueue,
    activeSessions,
    startSupportWaitAlert,
    cancelSupportWaitAlert,
    startSupportOvertimeAlert,
    cancelSupportOvertimeAlert,
    updateQueueEmbed,
    processSupportQueue,
    handleSupportSessionEndInteraction,
    hasAdminPerms,
};