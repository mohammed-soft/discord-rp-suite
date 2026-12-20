/**
 * ══════════════════════════════════════════════════════════════════════════
 * 📜 Discord RP Suite - نظام السجلات المتقدم والتدقيق (Open Source Audit Log System)
 * ══════════════════════════════════════════════════════════════════════════
 * نظام تسجيل شامل مفتوح المصدر 100% متطابق مع البوت السابق:
 * - مراقبة الصوت (دخول / خروج / انتقال وسحب) مع تحديد الآدمن الساحب
 * - مراقبة الرتب عبر GuildAuditLogEntryCreate (إعطاء / سحب / إنشاء / حذف / تعديل الصلاحيات)
 * - مراقبة التايم أوت، الباند، والطرد في الوقت الفعلي مع الفاعل
 * - مراقبة الرسائل (حذف / تعديل) مع المحتوى والرابط
 * - مراقبة تغيير النك نيم
 * - مراقبة إعدادات السيرفر وإضافة البوتات
 * - مراقبة الإيموجيات (إضافة / حذف)
 * - مراقبة الثريدات (إنشاء / حذف)
 */

const { Events, EmbedBuilder, AuditLogEvent, PermissionsBitField } = require('discord.js');
const channelsConfig = require('../config/channels.config.js');

// الألوان المعتمدة للبوت
const COLORS = {
    DEFAULT: channelsConfig.SERVER_LOGGER_EMBED_COLOR || '#5C623C',
    SUCCESS: 0x00C853, // أخضر
    DANGER: 0xFF5252,  // أحمر
    WARNING: 0xFFA500, // برتقالي
    CRITICAL: 0x8B0000,// أحمر داكن للتحذيرات الخطيرة
    INFO: 0x4169E1,    // أزرق ملكي
    BOT: 0xFF69B4,     // وردي
    THREAD: 0x5865F2,  // أزرق ديسكورد
    EMOJI: 0xFF1493    // وردي فاقع
};

// الصلاحيات الإدارية الخطيرة التي يُنبّه البوت عند إضافتها لأي رتبة
const DANGEROUS_PERMISSIONS = [
    PermissionsBitField.Flags.Administrator,
    PermissionsBitField.Flags.BanMembers,
    PermissionsBitField.Flags.KickMembers,
    PermissionsBitField.Flags.ManageGuild,
    PermissionsBitField.Flags.ManageRoles,
    PermissionsBitField.Flags.ManageChannels,
    PermissionsBitField.Flags.ManageWebhooks
];

const PERMISSION_NAMES = {
    [PermissionsBitField.Flags.Administrator]: 'Administrator (مسؤول كامل)',
    [PermissionsBitField.Flags.BanMembers]: 'Ban Members (حظر الأعضاء)',
    [PermissionsBitField.Flags.KickMembers]: 'Kick Members (طرد الأعضاء)',
    [PermissionsBitField.Flags.ManageGuild]: 'Manage Guild (إدارة السيرفر)',
    [PermissionsBitField.Flags.ManageRoles]: 'Manage Roles (إدارة الرتب)',
    [PermissionsBitField.Flags.ManageChannels]: 'Manage Channels (إدارة الرومات)',
    [PermissionsBitField.Flags.ManageWebhooks]: 'Manage Webhooks (إدارة الويب هوك)'
};

// أسماء الصلاحيات في الرومات باللغة العربية
const CHANNEL_PERMISSION_LABELS = {
    ViewChannel: '👁️ رؤية الروم (View Channel)',
    ManageChannels: '⚙️ إدارة الروم (Manage Channel)',
    ManageRoles: '🛡️ إدارة الصلاحيات (Manage Permissions)',
    ManageWebhooks: '🌐 إدارة الويب هوك (Manage Webhooks)',
    CreateInstantInvite: '🔗 إنشاء دعوة (Create Invite)',
    SendMessages: '💬 إرسال الرسائل (Send Messages)',
    SendMessagesInThreads: '🧵 إرسال بالثريدات (Send in Threads)',
    CreatePublicThreads: '🧵 إنشاء ثريدات عامة (Create Public Threads)',
    CreatePrivateThreads: '🔒 إنشاء ثريدات خاصة (Create Private Threads)',
    EmbedLinks: '📎 إرفاق الروابط (Embed Links)',
    AttachFiles: '📁 إرفاق الملفات (Attach Files)',
    AddReactions: '😀 إضافة تفاعلات (Add Reactions)',
    UseExternalEmojis: '✨ إيموجيات خارجية (External Emojis)',
    UseExternalStickers: '🏷️ استيكرات خارجية (External Stickers)',
    MentionEveryone: '📢 منشن الجميع (@everyone)',
    ManageMessages: '🗑️ إدارة الرسائل (Manage Messages)',
    ManageThreads: '✂️ إدارة الثريدات (Manage Threads)',
    ReadMessageHistory: '📜 قراءة سجل الرسائل (Read History)',
    SendTTSMessages: '🔊 رسائل صوتية TTS',
    UseApplicationCommands: '⚡ أوامر التطبيقات (Slash Commands)',
    SendVoiceMessages: '🎙️ إرسال رسائل صوتية (Voice Messages)',
    SendPolls: '📊 إنشاء استطلاعات (Create Polls)',
    Connect: '🔊 الاتصال بالصوت (Connect)',
    Speak: '🎙️ التحدث (Speak)',
    Stream: '📺 بث الشاشة / كاميرا (Video/Stream)',
    UseSoundboard: '🎵 لوحة الأصوات (Soundboard)',
    UseExternalSounds: '🎶 أصوات خارجية (External Sounds)',
    UseVAD: '🎙️ تفعيل الصوت الذاتي (Voice Activity)',
    PrioritySpeaker: '⭐ متحدث ذو أولوية (Priority Speaker)',
    MuteMembers: '🔇 كتم الأعضاء (Mute Members)',
    DeafenMembers: '🎧 تصميت الأعضاء (Deafen Members)',
    MoveMembers: '🔀 نقل وسحب الأعضاء (Move Members)',
    RequestToSpeak: '✋ طلب التحدث (Request to Speak)',
    ManageEvents: '📅 إدارة الفعاليات (Manage Events)',
    Administrator: '👑 مسؤول كامل (Administrator)'
};

const CHANNEL_TYPES = {
    0: '💬 كتابية (Text)',
    2: '🔊 صوتية (Voice)',
    4: '📁 فئة (Category)',
    5: '📢 إعلانات (Announcement)',
    13: '🎭 مسرح (Stage)',
    15: '💡 منتدى (Forum)',
    16: '🌐 وسائط (Media)'
};

// ذاكرة مؤقتة لمنع تكرار السجلات
const recentAuditLogs = new Map();
function isDuplicateLog(key, ttl = 3500) {
    const now = Date.now();
    if (recentAuditLogs.has(key)) {
        const last = recentAuditLogs.get(key);
        if (now - last < ttl) return true;
    }
    recentAuditLogs.set(key, now);
    if (recentAuditLogs.size > 500) {
        for (const [k, t] of recentAuditLogs) {
            if (now - t > 15000) recentAuditLogs.delete(k);
        }
    }
    return false;
}

function parsePermissionsFromBitfield(bitfield) {
    if (bitfield === undefined || bitfield === null) return [];
    try {
        const p = new PermissionsBitField(BigInt(bitfield));
        const list = [];
        for (const [flag, label] of Object.entries(CHANNEL_PERMISSION_LABELS)) {
            if (PermissionsBitField.Flags[flag] && p.has(PermissionsBitField.Flags[flag])) {
                list.push(label);
            }
        }
        return list;
    } catch {
        return [];
    }
}

function getPermissionDiff(oldBits, newBits) {
    const oldP = new PermissionsBitField(BigInt(oldBits || 0));
    const newP = new PermissionsBitField(BigInt(newBits || 0));
    const added = [];
    const removed = [];

    for (const [flag, label] of Object.entries(CHANNEL_PERMISSION_LABELS)) {
        if (PermissionsBitField.Flags[flag]) {
            const bit = PermissionsBitField.Flags[flag];
            if (!oldP.has(bit) && newP.has(bit)) {
                added.push(label);
            } else if (oldP.has(bit) && !newP.has(bit)) {
                removed.push(label);
            }
        }
    }
    return { added, removed };
}

function formatOverwriteTarget(extra, targetId) {
    const id = extra?.id || targetId;
    if (!id) return 'غير معروف';
    const type = extra?.type;
    if (type === 0 || type === '0' || type === 'role') {
        return `<@&${id}> \`(رتبة: ${id})\``;
    } else if (type === 1 || type === '1' || type === 'member') {
        return `<@${id}> \`(عضو: ${id})\``;
    }
    return `<@&${id}> / <@${id}> \`(${id})\``;
}

/**
 * جلب قناة السجل المناسبة مع البحث الذكي في الكاش أو من خلال API
 */
async function getLogChannel(client, ...keys) {
    for (const key of keys) {
        let channelId = null;

        if (channelsConfig.LOG_CHANNELS && channelsConfig.LOG_CHANNELS[key]) {
            channelId = channelsConfig.LOG_CHANNELS[key];
        } else if (channelsConfig.CHANNELS?.ADVANCED_LOGS && channelsConfig.CHANNELS.ADVANCED_LOGS[key]) {
            channelId = channelsConfig.CHANNELS.ADVANCED_LOGS[key];
        } else if (channelsConfig.CHANNELS && channelsConfig.CHANNELS[key]) {
            channelId = channelsConfig.CHANNELS[key];
        }

        if (channelId) {
            let channel = client.channels.cache.get(channelId);
            if (!channel) {
                channel = await client.channels.fetch(channelId).catch(() => null);
            }
            if (channel) return channel;
        }
    }
    return null;
}

function getAuthorIcon(user) {
    if (!user) return undefined;
    if (typeof user.displayAvatarURL === 'function') {
        return user.displayAvatarURL({ dynamic: true }) ?? undefined;
    }
    return undefined;
}

function limitText(text, limit = 950) {
    if (!text) return '—';
    if (text.length <= limit) return text;
    return text.substring(0, limit) + '...';
}

/**
 * تسجيل جميع مستمعي السجلات والتدقيق
 */
function registerAuditLogs(client) {
    console.log('📋 [AUDIT LOGS] Initializing Full Open-Source Audit & Moderation Logger...');

    // ─────────────────────────────────────────────────────────────
    // 1. مراقبة حركة الصوت (دخول / خروج / سحب وانتقال)
    // ─────────────────────────────────────────────────────────────
    client.on(Events.VoiceStateUpdate, async (oldState, newState) => {
        const member = newState.member || oldState.member;
        if (!member || member.user.bot) return;

        // دخول روم صوتي
        if (!oldState.channelId && newState.channelId) {
            const channel = await getLogChannel(client, 'VOICE_JOIN', 'CHANNEL_MOVEMENT_LOG');
            if (!channel) return;

            const embed = new EmbedBuilder()
                .setColor(COLORS.DEFAULT)
                .setAuthor({ name: '📥 دخول روم صوتي', iconURL: getAuthorIcon(member.user) })
                .setDescription(
                    `**العضو:** <@${member.id}> (${member.user.tag || member.user.username})\n` +
                    `**الروم:** <#${newState.channelId}>`
                )
                .setTimestamp();

            await channel.send({ embeds: [embed] }).catch(() => {});
        }
        // خروج من روم صوتي
        else if (oldState.channelId && !newState.channelId) {
            const channel = await getLogChannel(client, 'VOICE_LEAVE', 'VOICE_JOIN', 'CHANNEL_MOVEMENT_LOG');
            if (!channel) return;

            const embed = new EmbedBuilder()
                .setColor(COLORS.DEFAULT)
                .setAuthor({ name: '📤 خروج من روم صوتي', iconURL: getAuthorIcon(member.user) })
                .setDescription(
                    `**العضو:** <@${member.id}> (${member.user.tag || member.user.username})\n` +
                    `**الروم:** <#${oldState.channelId}>`
                )
                .setTimestamp();

            await channel.send({ embeds: [embed] }).catch(() => {});
        }
        // انتقال أو سحب بين الرومات
        else if (oldState.channelId && newState.channelId && oldState.channelId !== newState.channelId) {
            const channel = await getLogChannel(client, 'VOICE_JOIN', 'CHANNEL_MOVEMENT_LOG');
            if (!channel) return;

            // التحقق مما إذا كان هناك إداري قام بسحبه
            let dragText = '';
            try {
                const logs = await newState.guild.fetchAuditLogs({
                    type: AuditLogEvent.MemberMove,
                    limit: 1
                }).catch(() => null);

                const entry = logs?.entries?.first();
                if (entry && (Date.now() - entry.createdTimestamp) < 5000) {
                    if (entry.executor && entry.executor.id !== member.id) {
                        dragText = `\n**سحبه:** <@${entry.executor.id}>`;
                    }
                }
            } catch (e) {}

            const embed = new EmbedBuilder()
                .setColor(COLORS.DEFAULT)
                .setAuthor({ name: '🔄 انتقال / سحب صوتي', iconURL: getAuthorIcon(member.user) })
                .setDescription(
                    `**العضو:** <@${member.id}> (${member.user.tag || member.user.username})\n` +
                    `**من:** <#${oldState.channelId}>\n` +
                    `**إلى:** <#${newState.channelId}>` +
                    dragText
                )
                .setTimestamp();

            await channel.send({ embeds: [embed] }).catch(() => {});
        }
    });

    // ─────────────────────────────────────────────────────────────
    // 2. مراقبة سجلات التدقيق اللحظية (GuildAuditLogEntryCreate)
    // ─────────────────────────────────────────────────────────────
    client.on(Events.GuildAuditLogEntryCreate, async (entry, guild) => {
        try {
            const { action, executor, target, extra, changes, reason } = entry;
            const executorText = executor ? `<@${executor.id}> • \`${executor.tag ?? executor.username ?? executor.id}\`` : '⚙️ النظام';

            // ═════════════════════════════════════════════════════════
            // 🛑 [أ] تعديل صلاحيات الرومات (Channel Overwrites)
            // ═════════════════════════════════════════════════════════

            // 1. إنشاء تخصيص صلاحية جديد لرتبة / عضو في روم
            if (action === AuditLogEvent.ChannelOverwriteCreate) {
                const channelTarget = target || { id: entry.targetId };
                const targetObj = formatOverwriteTarget(extra, entry.extra?.id);
                const dedupKey = `ow_create_${channelTarget?.id}_${extra?.id}`;
                if (isDuplicateLog(dedupKey)) return;

                const logChan = await getLogChannel(client, 'CHANNELS', 'CHANNEL_MOVEMENT_LOG');
                if (!logChan) return;

                const allowChange = changes?.find(c => c.key === 'allow')?.new || 0;
                const denyChange = changes?.find(c => c.key === 'deny')?.new || 0;

                const allowedList = parsePermissionsFromBitfield(allowChange);
                const deniedList = parsePermissionsFromBitfield(denyChange);

                const fields = [
                    { name: '👮 الفاعل', value: executorText, inline: true },
                    { name: '📢 الروم', value: `<#${channelTarget.id}> \`(${channelTarget.name || channelTarget.id})\``, inline: true },
                    { name: '🎯 الهدف', value: targetObj, inline: true }
                ];

                if (allowedList.length > 0) {
                    fields.push({ name: '🟢 سُمح بها (Allowed)', value: limitText(allowedList.join('\n')), inline: false });
                }
                if (deniedList.length > 0) {
                    fields.push({ name: '🔴 مُنعت (Denied)', value: limitText(deniedList.join('\n')), inline: false });
                }

                const embed = new EmbedBuilder()
                    .setTitle('🛡️ إضافة تخصيص صلاحيات لروم')
                    .setColor(COLORS.SUCCESS)
                    .addFields(fields)
                    .setTimestamp();

                await logChan.send({ embeds: [embed] }).catch(() => {});
                return;
            }

            // 2. تعديل صلاحيات رتبة / عضو مخصصة في روم
            if (action === AuditLogEvent.ChannelOverwriteUpdate) {
                const channelTarget = target || { id: entry.targetId };
                const targetObj = formatOverwriteTarget(extra, entry.extra?.id);
                const dedupKey = `ow_update_${channelTarget?.id}_${extra?.id}`;
                if (isDuplicateLog(dedupKey)) return;

                const logChan = await getLogChannel(client, 'CHANNELS', 'CHANNEL_MOVEMENT_LOG');
                if (!logChan) return;

                const allowChange = changes?.find(c => c.key === 'allow');
                const denyChange = changes?.find(c => c.key === 'deny');

                const allowDiff = allowChange ? getPermissionDiff(allowChange.old, allowChange.new) : { added: [], removed: [] };
                const denyDiff = denyChange ? getPermissionDiff(denyChange.old, denyChange.new) : { added: [], removed: [] };

                const fields = [
                    { name: '👮 الفاعل', value: executorText, inline: true },
                    { name: '📢 الروم', value: `<#${channelTarget.id}> \`(${channelTarget.name || channelTarget.id})\``, inline: true },
                    { name: '🎯 الهدف', value: targetObj, inline: true }
                ];

                if (allowDiff.added.length > 0) {
                    fields.push({ name: '🟢 تم السماح بها حديثاً', value: limitText(allowDiff.added.join('\n')), inline: false });
                }
                if (denyDiff.added.length > 0) {
                    fields.push({ name: '🔴 تم منعها حديثاً', value: limitText(denyDiff.added.join('\n')), inline: false });
                }
                if (allowDiff.removed.length > 0) {
                    fields.push({ name: '⚪ أُزيل السماح عنها (إلى افتراضي)', value: limitText(allowDiff.removed.join('\n')), inline: false });
                }
                if (denyDiff.removed.length > 0) {
                    fields.push({ name: '⚪ أُزيل المنع عنها (إلى افتراضي)', value: limitText(denyDiff.removed.join('\n')), inline: false });
                }

                if (fields.length === 3) {
                    fields.push({ name: '⚙️ التفاصيل', value: 'تم تعديل مصفوفة الصلاحيات الخاصة بالروم.', inline: false });
                }

                const embed = new EmbedBuilder()
                    .setTitle('🔄 تعديل صلاحيات الروم (Permissions Updated)')
                    .setColor(COLORS.WARNING)
                    .addFields(fields)
                    .setTimestamp();

                await logChan.send({ embeds: [embed] }).catch(() => {});
                return;
            }

            // 3. حذف تخصيص صلاحيات رتبة / عضو (إعادة ضبط أو مزامنة)
            if (action === AuditLogEvent.ChannelOverwriteDelete) {
                const channelTarget = target || { id: entry.targetId };
                const targetObj = formatOverwriteTarget(extra, entry.extra?.id);
                const dedupKey = `ow_delete_${channelTarget?.id}_${extra?.id}`;
                if (isDuplicateLog(dedupKey)) return;

                const logChan = await getLogChannel(client, 'CHANNELS', 'CHANNEL_MOVEMENT_LOG');
                if (!logChan) return;

                const embed = new EmbedBuilder()
                    .setTitle('🗑️ حذف تخصيص صلاحيات / مزامنة الروم')
                    .setColor(COLORS.DANGER)
                    .addFields(
                        { name: '👮 الفاعل', value: executorText, inline: true },
                        { name: '📢 الروم', value: `<#${channelTarget.id}> \`(${channelTarget.name || channelTarget.id})\``, inline: true },
                        { name: '🎯 الهدف', value: targetObj, inline: true }
                    )
                    .setTimestamp();

                await logChan.send({ embeds: [embed] }).catch(() => {});
                return;
            }

            // ═════════════════════════════════════════════════════════
            // 📢 [ب] إنشاء وحذف وتعديل الرومات العامة (Channel Lifecycle)
            // ═════════════════════════════════════════════════════════

            // إنشاء روم
            if (action === AuditLogEvent.ChannelCreate) {
                const chan = target || { id: entry.targetId, name: 'روم جديد' };
                const dedupKey = `chan_create_${chan.id}`;
                if (isDuplicateLog(dedupKey)) return;

                const logChan = await getLogChannel(client, 'CHANNELS', 'CHANNEL_MOVEMENT_LOG');
                if (!logChan) return;

                const chanType = CHANNEL_TYPES[chan.type] || `نوع (${chan.type})`;
                const parentText = chan.parentId ? `<#${chan.parentId}>` : 'بدون فئة';

                const embed = new EmbedBuilder()
                    .setTitle('✨ تم إنشاء روم جديدة')
                    .setColor(COLORS.SUCCESS)
                    .addFields(
                        { name: '👮 الفاعل', value: executorText, inline: true },
                        { name: '📢 الروم', value: `<#${chan.id}> \`#${chan.name}\``, inline: true },
                        { name: '📂 النوع', value: `\`${chanType}\``, inline: true },
                        { name: '📁 الفئة', value: parentText, inline: true },
                        { name: '🆔 الآيدي', value: `\`${chan.id}\``, inline: true }
                    )
                    .setTimestamp();

                await logChan.send({ embeds: [embed] }).catch(() => {});
                return;
            }

            // حذف روم
            if (action === AuditLogEvent.ChannelDelete) {
                const chanName = changes?.find(c => c.key === 'name')?.old || target?.name || 'غير معروف';
                const chanId = entry.targetId || target?.id || '—';
                const dedupKey = `chan_delete_${chanId}`;
                if (isDuplicateLog(dedupKey)) return;

                const logChan = await getLogChannel(client, 'CHANNELS', 'CHANNEL_MOVEMENT_LOG');
                if (!logChan) return;

                const chanType = (target?.type !== undefined && CHANNEL_TYPES[target.type]) ? CHANNEL_TYPES[target.type] : null;
                const parentId = changes?.find(c => c.key === 'parent_id')?.old || target?.parentId;
                const parentText = parentId ? `<#${parentId}>` : null;

                const fields = [
                    { name: '👮 الفاعل', value: executorText, inline: true },
                    { name: '📛 اسم الروم', value: `\`#${chanName}\``, inline: true },
                    ...(chanType ? [{ name: '📂 النوع', value: `\`${chanType}\``, inline: true }] : []),
                    ...(parentText ? [{ name: '📁 الفئة', value: parentText, inline: true }] : []),
                    { name: '🆔 الآيدي', value: `\`${chanId}\``, inline: true }
                ];

                const embed = new EmbedBuilder()
                    .setTitle('🗑️ تم حذف روم')
                    .setColor(COLORS.DANGER)
                    .addFields(fields)
                    .setTimestamp();

                await logChan.send({ embeds: [embed] }).catch(() => {});
                return;
            }

            // تعديل إعدادات الروم (اسم، وصف، وضع بطيء، إلخ)
            if (action === AuditLogEvent.ChannelUpdate) {
                const chan = target || { id: entry.targetId };
                const dedupKey = `chan_update_${chan.id}`;
                if (isDuplicateLog(dedupKey, 2000)) return;

                const chanDiffs = [];
                for (const change of (changes || [])) {
                    if (change.key === 'name') {
                        chanDiffs.push(`✏️ **الاسم:** \`#${change.old ?? '—'}\` ➔ \`#${change.new ?? '—'}\``);
                    } else if (change.key === 'topic') {
                        chanDiffs.push(`📝 **الوصف:** \`${change.old ?? 'بدون'}\` ➔ \`${change.new ?? 'بدون'}\``);
                    } else if (change.key === 'rate_limit_per_user') {
                        chanDiffs.push(`⏱️ **الوضع البطيء:** \`${change.old ?? 0}s\` ➔ \`${change.new ?? 0}s\``);
                    } else if (change.key === 'nsfw') {
                        chanDiffs.push(`🔞 **محتوى حساس (NSFW):** ${change.new ? '✅ مفعّل' : '❌ معطّل'}`);
                    } else if (change.key === 'parent_id') {
                        chanDiffs.push(`📁 **الفئة:** ${change.old ? `<#${change.old}>` : 'بدون'} ➔ ${change.new ? `<#${change.new}>` : 'بدون'}`);
                    } else if (change.key === 'bitrate') {
                        chanDiffs.push(`🔊 **جودة الصوت:** \`${Math.round((change.old||0)/1000)}kbps\` ➔ \`${Math.round((change.new||0)/1000)}kbps\``);
                    } else if (change.key === 'user_limit') {
                        chanDiffs.push(`👥 **حد الأعضاء:** \`${change.old ?? 'غير محدود'}\` ➔ \`${change.new ?? 'غير محدود'}\``);
                    }
                }

                if (chanDiffs.length === 0) return;

                const logChan = await getLogChannel(client, 'CHANNELS', 'CHANNEL_MOVEMENT_LOG');
                if (!logChan) return;

                const embed = new EmbedBuilder()
                    .setTitle('⚙️ تعديل في إعدادات الروم')
                    .setColor(COLORS.INFO)
                    .addFields(
                        { name: '👮 الفاعل', value: executorText, inline: true },
                        { name: '📢 الروم', value: `<#${chan.id}> \`(${chan.name || chan.id})\``, inline: true },
                        { name: '🔄 التغييرات', value: limitText(chanDiffs.join('\n')), inline: false }
                    )
                    .setTimestamp();

                await logChan.send({ embeds: [embed] }).catch(() => {});
                return;
            }

            // ═════════════════════════════════════════════════════════
            // 🎭 [ج] تعديل رتب الأعضاء (MemberRoleUpdate)
            // ═════════════════════════════════════════════════════════
            if (action === AuditLogEvent.MemberRoleUpdate) {
                const addedRoles = (changes || []).filter(c => c.key === '$add').flatMap(c => c.new || []);
                const removedRoles = (changes || []).filter(c => c.key === '$remove').flatMap(c => c.new || []);

                const addedText = addedRoles.map(r => `<@&${r.id}> \`${r.name}\``).join('\n') || null;
                const removedText = removedRoles.map(r => `<@&${r.id}> \`${r.name}\``).join('\n') || null;

                if (!addedText && !removedText) return;

                const channel = await getLogChannel(client, 'ROLES');
                if (!channel) return;

                const isBoth = addedRoles.length > 0 && removedRoles.length > 0;
                const isAdd = addedRoles.length > 0 && !isBoth;

                const title = isBoth ? '🔄 تعديل رتب عضو' : (isAdd ? '✅ إعطاء رتبة لعضو' : '❌ سحب رتبة من عضو');
                const color = isBoth ? COLORS.WARNING : (isAdd ? COLORS.SUCCESS : COLORS.DANGER);

                const embed = new EmbedBuilder()
                    .setTitle(title)
                    .setColor(color)
                    .addFields(
                        { name: '👮 الفاعل', value: executorText, inline: true },
                        { name: '👤 العضو', value: `<@${target?.id}>`, inline: true },
                        ...(addedText ? [{ name: '✅ رتب أُعطيت', value: addedText, inline: false }] : []),
                        ...(removedText ? [{ name: '❌ رتب أُزيلت', value: removedText, inline: false }] : [])
                    )
                    .setTimestamp();

                await channel.send({ embeds: [embed] }).catch(() => {});
                return;
            }

            // ═════════════════════════════════════════════════════════
            // 👑 [د] إنشاء / حذف / تعديل الرتب (Role Lifecycle)
            // ═════════════════════════════════════════════════════════
            if (action === AuditLogEvent.RoleCreate) {
                const channel = await getLogChannel(client, 'ROLES');
                if (!channel) return;

                const roleName = changes?.find(c => c.key === 'name')?.new || target?.name || 'رتبة جديدة';
                const colorRaw = changes?.find(c => c.key === 'color')?.new;
                const colorHex = colorRaw ? `#${colorRaw.toString(16).padStart(6, '0')}` : 'افتراضي';

                const embed = new EmbedBuilder()
                    .setTitle('✨ تم إنشاء رتبة جديدة')
                    .setColor(COLORS.SUCCESS)
                    .addFields(
                        { name: '👮 الفاعل', value: executorText, inline: true },
                        { name: '📛 اسم الرتبة', value: `\`${roleName}\``, inline: true },
                        { name: '🆔 الآيدي', value: `\`${target?.id ?? '?'}\``, inline: true },
                        { name: '🎨 اللون', value: `\`${colorHex}\``, inline: true }
                    )
                    .setTimestamp();

                await channel.send({ embeds: [embed] }).catch(() => {});
                return;
            }

            if (action === AuditLogEvent.RoleDelete) {
                const channel = await getLogChannel(client, 'ROLES');
                if (!channel) return;

                const roleName = changes?.find(c => c.key === 'name')?.old || target?.name || 'غير معروف';

                const embed = new EmbedBuilder()
                    .setTitle('🗑️ تم حذف رتبة')
                    .setColor(COLORS.DANGER)
                    .addFields(
                        { name: '👮 الفاعل', value: executorText, inline: true },
                        { name: '📛 اسم الرتبة', value: `\`${roleName}\``, inline: true },
                        { name: '🆔 الآيدي', value: `\`${target?.id ?? '?'}\``, inline: true }
                    )
                    .setTimestamp();

                await channel.send({ embeds: [embed] }).catch(() => {});
                return;
            }

            if (action === AuditLogEvent.RoleUpdate) {
                const channel = await getLogChannel(client, 'ROLES');
                if (!channel) return;

                const roleDiffs = [];
                let hasDangerousPerms = false;

                for (const change of (changes || [])) {
                    if (change.key === 'permissions') {
                        const oldBit = new PermissionsBitField(BigInt(change.old ?? 0));
                        const newBit = new PermissionsBitField(BigInt(change.new ?? 0));

                        const addedPerms = DANGEROUS_PERMISSIONS.filter(p => !oldBit.has(p) && newBit.has(p));
                        const removedPerms = DANGEROUS_PERMISSIONS.filter(p => oldBit.has(p) && !newBit.has(p));

                        if (addedPerms.length > 0) {
                            hasDangerousPerms = true;
                            roleDiffs.push(`⚠️ **صلاحيات خطيرة أُضيفت:**\n` + addedPerms.map(p => `  • ${PERMISSION_NAMES[p]}`).join('\n'));
                        }
                        if (removedPerms.length > 0) {
                            roleDiffs.push(`🔒 **صلاحيات سُحبت:**\n` + removedPerms.map(p => `  • ${PERMISSION_NAMES[p]}`).join('\n'));
                        }
                    } else if (change.key === 'name') {
                        roleDiffs.push(`✏️ **الاسم:** \`${change.old ?? '—'}\` ➔ \`${change.new ?? '—'}\``);
                    } else if (change.key === 'color') {
                        const oldCol = (change.old || 0).toString(16).padStart(6, '0');
                        const newCol = (change.new || 0).toString(16).padStart(6, '0');
                        roleDiffs.push(`🎨 **اللون:** \`#${oldCol}\` ➔ \`#${newCol}\``);
                    } else if (change.key === 'hoist') {
                        roleDiffs.push(`📌 **عرض منفصل:** ${change.new ? '✅ مفعّل' : '❌ معطّل'}`);
                    } else if (change.key === 'mentionable') {
                        roleDiffs.push(`🔔 **قابلة للمنشن:** ${change.new ? '✅ نعم' : '❌ لا'}`);
                    }
                }

                if (!roleDiffs.length) return;

                const title = hasDangerousPerms ? '⚠️ تحذير: صلاحيات خطيرة أُضيفت لرتبة!' : '⚙️ تغيير في إعدادات الرتبة';
                const color = hasDangerousPerms ? COLORS.CRITICAL : COLORS.WARNING;

                const embed = new EmbedBuilder()
                    .setTitle(title)
                    .setColor(color)
                    .addFields(
                        { name: '👮 الفاعل', value: executorText, inline: true },
                        { name: '🎭 الرتبة', value: `<@&${target?.id}>`, inline: true },
                        { name: '🔄 التغييرات', value: limitText(roleDiffs.join('\n')), inline: false }
                    )
                    .setTimestamp();

                await channel.send({ embeds: [embed] }).catch(() => {});
                return;
            }

            // ═════════════════════════════════════════════════════════
            // 🤖 [هـ] إضافة بوت جديد (Bot Add)
            // ═════════════════════════════════════════════════════════
            if (action === AuditLogEvent.BotAdd) {
                const channel = await getLogChannel(client, 'BOTS', 'SECURITY_LOGS');
                if (!channel) return;

                const embed = new EmbedBuilder()
                    .setTitle('🤖 تم إضافة بوت جديد للسيرفر!')
                    .setColor(COLORS.BOT)
                    .addFields(
                        { name: '👮 أُضيف بواسطة', value: executor ? `<@${executor.id}>` : 'غير معروف', inline: true },
                        { name: '🤖 البوت', value: `<@${target?.id}> • \`${target?.id}\``, inline: true }
                    )
                    .setTimestamp();

                await channel.send({ embeds: [embed] }).catch(() => {});
                return;
            }

            // ═════════════════════════════════════════════════════════
            // ⏳ [و] تايم أوت (إعطاء / تعديل / فك)
            // ═════════════════════════════════════════════════════════
            if (action === AuditLogEvent.MemberUpdate) {
                const timeoutChange = changes?.find(c => c.key === 'communication_disabled_until');
                if (timeoutChange) {
                    const channel = await getLogChannel(client, 'TIMEOUTS');
                    if (!channel) return;

                    const targetText = target ? `<@${target.id}> (\`${target.tag ?? target.username ?? target.id}\`)` : 'غير معروف';
                    const oldTime = timeoutChange.old ? new Date(timeoutChange.old).getTime() : 0;
                    const newTime = timeoutChange.new ? new Date(timeoutChange.new).getTime() : 0;
                    const now = Date.now();

                    // فك التايم أوت
                    if (oldTime > now && (!newTime || newTime <= now)) {
                        const embed = new EmbedBuilder()
                            .setColor(COLORS.SUCCESS)
                            .setAuthor({ name: '🔓 | فك التايم أوت' })
                            .setDescription(
                                `👤 **اللاعب المستهدف:** ${targetText}\n` +
                                `👮 **الإداري المنفذ:** ${executorText}\n` +
                                `📝 **السبب:** ${reason || 'لم يتم كتابة سبب'}`
                            )
                            .setTimestamp();
                        await channel.send({ embeds: [embed] }).catch(() => {});
                        return;
                    }

                    // إعطاء تايم أوت جديد أو تمديده
                    if (newTime > now) {
                        const isExtend = oldTime > now;
                        const authorName = isExtend ? '⏳ | تعديل مدة التايم أوت' : '⏳ | إعطاء تايم أوت جديد';

                        const embed = new EmbedBuilder()
                            .setColor(COLORS.WARNING)
                            .setAuthor({ name: authorName })
                            .setDescription(
                                `👤 **اللاعب المستهدف:** ${targetText}\n` +
                                `👮 **الإداري المنفذ:** ${executorText}\n` +
                                `⏰ **ينتهي في:** <t:${Math.floor(newTime / 1000)}:R>\n` +
                                `📝 **السبب:** ${reason || 'لم يتم كتابة سبب'}`
                            )
                            .setTimestamp();
                        await channel.send({ embeds: [embed] }).catch(() => {});
                        return;
                    }
                }
            }

            // ═════════════════════════════════════════════════════════
            // 🔨 [ز] باند أو طرد أو فك باند
            // ═════════════════════════════════════════════════════════
            if (action === AuditLogEvent.MemberBanAdd || action === AuditLogEvent.MemberKick) {
                const channel = await getLogChannel(client, 'KICK_BAN');
                if (!channel) return;

                const isBan = action === AuditLogEvent.MemberBanAdd;
                const embed = new EmbedBuilder()
                    .setColor(COLORS.DANGER)
                    .setAuthor({ name: isBan ? '🔨 عضو تلقى باند' : '👢 طرد عضو (Kick)' })
                    .setDescription(
                        `**العضو:** <@${target?.id}> (${target?.username || target?.tag || target?.id})\n` +
                        `**بواسطة:** ${executorText}\n` +
                        `**السبب:** ${reason || 'لم يُذكر سبب'}`
                    )
                    .setTimestamp();

                await channel.send({ embeds: [embed] }).catch(() => {});
                return;
            }

            if (action === AuditLogEvent.MemberBanRemove) {
                const channel = await getLogChannel(client, 'KICK_BAN');
                if (!channel) return;

                const embed = new EmbedBuilder()
                    .setColor(COLORS.SUCCESS)
                    .setAuthor({ name: '🔓 تم فك الباند عن عضو' })
                    .setDescription(
                        `**العضو:** <@${target?.id}> (${target?.username || target?.tag || target?.id})\n` +
                        `**بواسطة:** ${executorText}\n` +
                        `**السبب:** ${reason || 'لم يُذكر سبب'}`
                    )
                    .setTimestamp();

                await channel.send({ embeds: [embed] }).catch(() => {});
                return;
            }

            // ═════════════════════════════════════════════════════════
            // ⚙️ [ح] إعدادات السيرفر
            // ═════════════════════════════════════════════════════════
            if (action === AuditLogEvent.GuildUpdate) {
                const channel = await getLogChannel(client, 'GUILD');
                if (!channel) return;

                const labels = {
                    name: '📛 اسم السيرفر',
                    description: '📝 وصف السيرفر',
                    icon_hash: '🖼️ أيقونة السيرفر',
                    banner_hash: '🚩 بانر السيرفر',
                    afk_channel_id: '🔇 روم AFK',
                    rules_channel_id: '📜 روم القوانين',
                    preferred_locale: '🌍 اللغة المفضلة'
                };

                const diffs = (changes || [])
                    .map(c => `${labels[c.key] || '`' + c.key + '`'}: \`${c.old ?? '—'}\` ➔ \`${c.new ?? '—'}\``)
                    .join('\n');

                if (!diffs) return;

                const embed = new EmbedBuilder()
                    .setTitle('⚙️ تغيير في إعدادات السيرفر')
                    .setColor(COLORS.INFO)
                    .addFields(
                        { name: '👮 الفاعل', value: executorText, inline: true },
                        { name: '🔄 التغييرات', value: limitText(diffs), inline: false }
                    )
                    .setTimestamp();

                await channel.send({ embeds: [embed] }).catch(() => {});
                return;
            }

            // ═════════════════════════════════════════════════════════
            // 🌐 [ط] إدارة الويب هوك (Webhooks)
            // ═════════════════════════════════════════════════════════
            if (action === AuditLogEvent.WebhookCreate || action === AuditLogEvent.WebhookDelete || action === AuditLogEvent.WebhookUpdate) {
                const channel = await getLogChannel(client, 'WEBHOOKS', 'GUILD');
                if (!channel) return;

                const isCreate = action === AuditLogEvent.WebhookCreate;
                const isDelete = action === AuditLogEvent.WebhookDelete;
                const actionTitle = isCreate ? '🌐 تم إنشاء ويب هوك جديد' : (isDelete ? '🗑️ تم حذف ويب هوك' : '🔄 تعديل ويب هوك');
                const actionColor = isCreate ? COLORS.SUCCESS : (isDelete ? COLORS.DANGER : COLORS.WARNING);

                const wbName = changes?.find(c => c.key === 'name')?.new || target?.name || 'غير معروف';
                const wbChanId = changes?.find(c => c.key === 'channel_id')?.new || target?.channelId;

                const embed = new EmbedBuilder()
                    .setTitle(actionTitle)
                    .setColor(actionColor)
                    .addFields(
                        { name: '👮 الفاعل', value: executorText, inline: true },
                        { name: '🌐 اسم الويب هوك', value: `\`${wbName}\``, inline: true },
                        ...(wbChanId ? [{ name: '📢 الروم', value: `<#${wbChanId}>`, inline: true }] : [])
                    )
                    .setTimestamp();

                await channel.send({ embeds: [embed] }).catch(() => {});
                return;
            }

        } catch (err) {
            console.error('[AUDIT LOG ENTRY ERROR]', err.message);
        }
    });

    // ─────────────────────────────────────────────────────────────
    // 3. مستمع احتياطي لتحديثات الرومات وصلاحياتها (ChannelUpdate Fallback)
    // ─────────────────────────────────────────────────────────────
    client.on(Events.ChannelUpdate, async (oldChannel, newChannel) => {
        if (!newChannel.guild) return;

        try {
            // التحقق من تعديلات الصلاحيات بين القديم والجديد
            const oldOverwrites = oldChannel.permissionOverwrites?.cache || new Map();
            const newOverwrites = newChannel.permissionOverwrites?.cache || new Map();

            // رصد الصلاحيات المضافة أو المعدلة
            for (const [id, newOw] of newOverwrites) {
                const oldOw = oldOverwrites.get(id);
                if (!oldOw) {
                    // تخصيص مضاف جديد
                    const dedupKey = `ow_create_${newChannel.id}_${id}`;
                    if (isDuplicateLog(dedupKey)) continue;

                    const logChan = await getLogChannel(client, 'CHANNELS', 'CHANNEL_MOVEMENT_LOG');
                    if (!logChan) continue;

                    let executorText = '⚙️ تم الرصد تلقائياً';
                    try {
                        const logs = await newChannel.guild.fetchAuditLogs({ type: AuditLogEvent.ChannelOverwriteCreate, limit: 1 }).catch(() => null);
                        const entry = logs?.entries?.first();
                        if (entry && (Date.now() - entry.createdTimestamp) < 5000) {
                            if (entry.executor) executorText = `<@${entry.executor.id}> • \`${entry.executor.tag ?? entry.executor.username}\``;
                        }
                    } catch (e) {}

                    const targetObj = formatOverwriteTarget({ type: newOw.type, id: newOw.id }, newOw.id);
                    const allowedList = parsePermissionsFromBitfield(newOw.allow?.bitfield);
                    const deniedList = parsePermissionsFromBitfield(newOw.deny?.bitfield);

                    const fields = [
                        { name: '👮 الفاعل', value: executorText, inline: true },
                        { name: '📢 الروم', value: `<#${newChannel.id}> \`(${newChannel.name})\``, inline: true },
                        { name: '🎯 الهدف', value: targetObj, inline: true }
                    ];
                    if (allowedList.length > 0) fields.push({ name: '🟢 سُمح بها (Allowed)', value: limitText(allowedList.join('\n')), inline: false });
                    if (deniedList.length > 0) fields.push({ name: '🔴 مُنعت (Denied)', value: limitText(deniedList.join('\n')), inline: false });

                    const embed = new EmbedBuilder()
                        .setTitle('🛡️ إضافة تخصيص صلاحيات لروم')
                        .setColor(COLORS.SUCCESS)
                        .addFields(fields)
                        .setTimestamp();

                    await logChan.send({ embeds: [embed] }).catch(() => {});

                } else if (oldOw.allow.bitfield !== newOw.allow.bitfield || oldOw.deny.bitfield !== newOw.deny.bitfield) {
                    // تخصيص معدل
                    const dedupKey = `ow_update_${newChannel.id}_${id}`;
                    if (isDuplicateLog(dedupKey)) continue;

                    const logChan = await getLogChannel(client, 'CHANNELS', 'CHANNEL_MOVEMENT_LOG');
                    if (!logChan) continue;

                    let executorText = '⚙️ تم الرصد تلقائياً';
                    try {
                        const logs = await newChannel.guild.fetchAuditLogs({ type: AuditLogEvent.ChannelOverwriteUpdate, limit: 1 }).catch(() => null);
                        const entry = logs?.entries?.first();
                        if (entry && (Date.now() - entry.createdTimestamp) < 5000) {
                            if (entry.executor) executorText = `<@${entry.executor.id}> • \`${entry.executor.tag ?? entry.executor.username}\``;
                        }
                    } catch (e) {}

                    const targetObj = formatOverwriteTarget({ type: newOw.type, id: newOw.id }, newOw.id);
                    const allowDiff = getPermissionDiff(oldOw.allow.bitfield, newOw.allow.bitfield);
                    const denyDiff = getPermissionDiff(oldOw.deny.bitfield, newOw.deny.bitfield);

                    const fields = [
                        { name: '👮 الفاعل', value: executorText, inline: true },
                        { name: '📢 الروم', value: `<#${newChannel.id}> \`(${newChannel.name})\``, inline: true },
                        { name: '🎯 الهدف', value: targetObj, inline: true }
                    ];

                    if (allowDiff.added.length > 0) fields.push({ name: '🟢 تم السماح بها حديثاً', value: limitText(allowDiff.added.join('\n')), inline: false });
                    if (denyDiff.added.length > 0) fields.push({ name: '🔴 تم منعها حديثاً', value: limitText(denyDiff.added.join('\n')), inline: false });
                    if (allowDiff.removed.length > 0) fields.push({ name: '⚪ أُزيل السماح عنها', value: limitText(allowDiff.removed.join('\n')), inline: false });
                    if (denyDiff.removed.length > 0) fields.push({ name: '⚪ أُزيل المنع عنها', value: limitText(denyDiff.removed.join('\n')), inline: false });

                    const embed = new EmbedBuilder()
                        .setTitle('🔄 تعديل صلاحيات الروم (Permissions Updated)')
                        .setColor(COLORS.WARNING)
                        .addFields(fields)
                        .setTimestamp();

                    await logChan.send({ embeds: [embed] }).catch(() => {});
                }
            }

            // رصد الصلاحيات المحذوفة
            for (const [id, oldOw] of oldOverwrites) {
                if (!newOverwrites.has(id)) {
                    const dedupKey = `ow_delete_${newChannel.id}_${id}`;
                    if (isDuplicateLog(dedupKey)) continue;

                    const logChan = await getLogChannel(client, 'CHANNELS', 'CHANNEL_MOVEMENT_LOG');
                    if (!logChan) continue;

                    let executorText = '⚙️ تم الرصد تلقائياً';
                    try {
                        const logs = await newChannel.guild.fetchAuditLogs({ type: AuditLogEvent.ChannelOverwriteDelete, limit: 1 }).catch(() => null);
                        const entry = logs?.entries?.first();
                        if (entry && (Date.now() - entry.createdTimestamp) < 5000) {
                            if (entry.executor) executorText = `<@${entry.executor.id}> • \`${entry.executor.tag ?? entry.executor.username}\``;
                        }
                    } catch (e) {}

                    const targetObj = formatOverwriteTarget({ type: oldOw.type, id: oldOw.id }, oldOw.id);
                    const embed = new EmbedBuilder()
                        .setTitle('🗑️ حذف تخصيص صلاحيات / مزامنة الروم')
                        .setColor(COLORS.DANGER)
                        .addFields(
                            { name: '👮 الفاعل', value: executorText, inline: true },
                            { name: '📢 الروم', value: `<#${newChannel.id}> \`(${newChannel.name})\``, inline: true },
                            { name: '🎯 الهدف', value: targetObj, inline: true }
                        )
                        .setTimestamp();

                    await logChan.send({ embeds: [embed] }).catch(() => {});
                }
            }

        } catch (err) {
            console.error('[CHANNEL UPDATE LISTENER ERROR]', err.message);
        }
    });

    // ─────────────────────────────────────────────────────────────
    // ─────────────────────────────────────────────────────────────
    // 3. مراقبة الرسائل (حذف وتعديل) مع ذاكرة تخزين مؤقتة للمحتوى
    // ─────────────────────────────────────────────────────────────
    const auditMessageCache = new Map();
    const MAX_AUDIT_CACHE = 5000;

    client.on(Events.MessageCreate, (msg) => {
        if (!msg.guild || msg.author?.bot) return;
        const attachments = msg.attachments ? [...msg.attachments.values()].map(a => a.url || a.name) : [];
        auditMessageCache.set(msg.id, {
            content: msg.content || '',
            author: msg.author,
            channelId: msg.channel.id,
            attachments
        });
        if (auditMessageCache.size > MAX_AUDIT_CACHE) {
            const firstKey = auditMessageCache.keys().next().value;
            auditMessageCache.delete(firstKey);
        }
    });

    client.on(Events.MessageDelete, async (msg) => {
        if (!msg.guild) return;

        const cached = auditMessageCache.get(msg.id);
        if (cached) auditMessageCache.delete(msg.id);

        const author = msg.author || cached?.author;
        if (author?.bot) return;

        const content = msg.content || cached?.content || '';
        const attachments = (msg.attachments && msg.attachments.size > 0)
            ? [...msg.attachments.values()].map(a => a.url)
            : (cached?.attachments || []);

        // إذا كانت الرسالة غير مخزنة ومفرغة تماماً دون كاتب أو محتوى لا نرسل سجل مبهم
        if (!content && attachments.length === 0 && !author) return;

        const channel = await getLogChannel(client, 'MESSAGE');
        if (!channel) return;

        let displayContent = content;
        if (attachments.length > 0) {
            const attachText = attachments.map((u, i) => `[مرفق ${i + 1}](${u})`).join(' • ');
            displayContent = displayContent ? `${displayContent}\n\n📎 **المرفقات:** ${attachText}` : `📎 **المرفقات:** ${attachText}`;
        }
        if (!displayContent) displayContent = '[محتوى فارغ]';

        const embed = new EmbedBuilder()
            .setColor(0xE74C3C)
            .setAuthor({ name: '🗑️ رسالة محذوفة' })
            .addFields(
                { name: 'المرسل', value: author ? `<@${author.id}>` : 'غير معروف', inline: true },
                { name: 'الروم', value: `<#${msg.channel.id}>`, inline: true },
                { name: 'المحتوى', value: `\`\`\`\n${limitText(displayContent, 1000)}\n\`\`\``, inline: false }
            )
            .setTimestamp();

        await channel.send({ embeds: [embed] }).catch(() => {});
    });

    client.on(Events.MessageUpdate, async (oldMsg, newMsg) => {
        if (!newMsg.guild) return;
        if (newMsg.author?.bot) return;

        const cached = auditMessageCache.get(newMsg.id);
        const oldContent = oldMsg.content || cached?.content || '';
        const newContent = newMsg.content || '';

        if (cached) cached.content = newContent;

        if (!oldContent || oldContent === newContent) return;

        const channel = await getLogChannel(client, 'MESSAGE');
        if (!channel) return;

        const author = newMsg.author || cached?.author;
        const embed = new EmbedBuilder()
            .setColor(0xE67E22)
            .setAuthor({ name: '✏️ رسالة معدّلة', iconURL: getAuthorIcon(author) })
            .addFields(
                { name: 'العضو', value: author ? `<@${author.id}>` : 'غير معروف', inline: true },
                { name: 'الروم', value: `<#${newMsg.channel.id}>`, inline: true },
                { name: 'الرابط', value: `[الذهاب للرسالة](${newMsg.url})`, inline: true },
                { name: 'قبل التعديل', value: limitText(oldContent), inline: false },
                { name: 'بعد التعديل', value: limitText(newContent), inline: false }
            )
            .setTimestamp();

        await channel.send({ embeds: [embed] }).catch(() => {});
    });

    // ─────────────────────────────────────────────────────────────
    // 4. مراقبة تغيير النك نيم (Nickname Update)
    // ─────────────────────────────────────────────────────────────
    client.on(Events.GuildMemberUpdate, async (oldMember, newMember) => {
        if (oldMember.nickname !== newMember.nickname) {
            const channel = await getLogChannel(client, 'NICKNAME', 'MESSAGE');
            if (channel) {
                const embed = new EmbedBuilder()
                    .setColor(COLORS.DEFAULT)
                    .setAuthor({ name: '📝 تغيير نك نيم', iconURL: getAuthorIcon(newMember.user) })
                    .setDescription(`**العضو:** <@${newMember.id}>`)
                    .addFields(
                        { name: 'الاسم السابق', value: oldMember.nickname || oldMember.user.username, inline: true },
                        { name: 'الاسم الجديد', value: newMember.nickname || newMember.user.username, inline: true }
                    )
                    .setTimestamp();
                await channel.send({ embeds: [embed] }).catch(() => {});
            }
        }
    });

    // ─────────────────────────────────────────────────────────────
    // 5. مراقبة الإيموجيات (Emoji Create / Delete)
    // ─────────────────────────────────────────────────────────────
    client.on(Events.GuildEmojiCreate, async (emoji) => {
        const channel = await getLogChannel(client, 'EMOJIS', 'GUILD');
        if (!channel) return;

        const embed = new EmbedBuilder()
            .setTitle('✨ تم إضافة إيموجي جديد')
            .setColor(COLORS.EMOJI)
            .setThumbnail(emoji.url)
            .addFields(
                { name: 'اسم الإيموجي', value: `\`${emoji.name}\` ${emoji.toString()}`, inline: true },
                { name: 'الآيدي', value: `\`${emoji.id}\``, inline: true },
                { name: 'متحرك؟', value: emoji.animated ? 'نعم' : 'لا', inline: true }
            )
            .setTimestamp();

        await channel.send({ embeds: [embed] }).catch(() => {});
    });

    client.on(Events.GuildEmojiDelete, async (emoji) => {
        const channel = await getLogChannel(client, 'EMOJIS', 'GUILD');
        if (!channel) return;

        const embed = new EmbedBuilder()
            .setTitle('🗑️ تم حذف إيموجي')
            .setColor(COLORS.CRITICAL)
            .addFields(
                { name: 'اسم الإيموجي', value: `\`${emoji.name}\``, inline: true },
                { name: 'الآيدي', value: `\`${emoji.id}\``, inline: true }
            )
            .setTimestamp();

        await channel.send({ embeds: [embed] }).catch(() => {});
    });

    // ─────────────────────────────────────────────────────────────
    // 6. مراقبة الثريدات (Thread Create / Delete)
    // ─────────────────────────────────────────────────────────────
    client.on(Events.ThreadCreate, async (thread) => {
        const channel = await getLogChannel(client, 'THREADS', 'GUILD');
        if (!channel) return;

        const embed = new EmbedBuilder()
            .setTitle('🧵 تم إنشاء ثريد جديد')
            .setColor(COLORS.THREAD)
            .addFields(
                { name: 'اسم الثريد', value: `\`${thread.name}\``, inline: true },
                { name: 'الروم الأب', value: `<#${thread.parentId}>`, inline: true }
            )
            .setTimestamp();

        await channel.send({ embeds: [embed] }).catch(() => {});
    });

    client.on(Events.ThreadDelete, async (thread) => {
        const channel = await getLogChannel(client, 'THREADS', 'GUILD');
        if (!channel) return;

        const embed = new EmbedBuilder()
            .setTitle('🗑️ تم حذف ثريد')
            .setColor(COLORS.DANGER)
            .addFields(
                { name: 'اسم الثريد', value: `\`${thread.name}\``, inline: true }
            )
            .setTimestamp();

        await channel.send({ embeds: [embed] }).catch(() => {});
    });

    console.log('✅ [AUDIT LOGS] Audit & Moderation Logger online and ready.');
}

module.exports = { registerAuditLogs };
