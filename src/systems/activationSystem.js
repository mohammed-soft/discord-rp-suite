const { 
    ActionRowBuilder, 
    ButtonBuilder, 
    ButtonStyle, 
    EmbedBuilder, 
    ModalBuilder, 
    TextInputBuilder, 
    TextInputStyle, 
    ChannelType, 
    PermissionsBitField 
} = require('discord.js');
const fs = require('fs');
const path = require('path');
const actConfig = require('../config/activation.config.js');
const { sendFeedbackDM } = require('./feedbackSystem');
const { addPoints } = require('./staffSystem');
const pointsConfig = require('../config/points.config.js');

// ─────────────────────────────────────────────────────────────────────────────
// 💾 Persistent Activation Attempts & Cooldown Storage
// ─────────────────────────────────────────────────────────────────────────────
const attemptsFilePath = path.join(__dirname, '..', '..', 'activation_records.json');

function loadActivationRecords() {
    try {
        if (fs.existsSync(attemptsFilePath)) {
            return JSON.parse(fs.readFileSync(attemptsFilePath, 'utf8'));
        }
    } catch (_) {}
    return {};
}

function saveActivationRecords(data) {
    try {
        fs.writeFileSync(attemptsFilePath, JSON.stringify(data, null, 2), 'utf8');
    } catch (e) {
        console.error('[ACTIVATION STORAGE ERROR]', e.message);
    }
}

function getUserRecord(userId) {
    const records = loadActivationRecords();
    return records[userId] || {
        attempts: 0,
        lastFailedAt: 0,
        cooldownUntil: 0,
        blacklisted: false,
        passed: false,
        history: []
    };
}

function updateUserRecord(userId, updateFn) {
    const records = loadActivationRecords();
    const current = records[userId] || {
        attempts: 0,
        lastFailedAt: 0,
        cooldownUntil: 0,
        blacklisted: false,
        passed: false,
        history: []
    };
    records[userId] = updateFn(current);
    saveActivationRecords(records);
    return records[userId];
}

function getActivationSystemState() {
    const records = loadActivationRecords();
    if (!records._systemState) {
        records._systemState = {
            isOpen: true,
            updatedAt: Date.now(),
            updatedBy: null
        };
    }
    return records._systemState;
}

function setActivationSystemState(isOpen, userId) {
    const records = loadActivationRecords();
    records._systemState = {
        isOpen,
        updatedAt: Date.now(),
        updatedBy: userId
    };
    saveActivationRecords(records);
    return records._systemState;
}

// Helper to check if member is activation staff
function isActivationStaff(member) {
    if (!member) return false;
    if (member.permissions.has(PermissionsBitField.Flags.Administrator)) return true;
    const adminRoles = actConfig.ACTIVATION_SYSTEM?.ACTIVATION_ADMIN_ROLES || [];
    return adminRoles.some(r => member.roles.cache.has(r));
}

// ─────────────────────────────────────────────────────────────────────────────
// 👨‍💻 1. Staff Activation Board & Live Monitor (لوحة إدارة ورصد التفعيل في #activation-channel)
// ─────────────────────────────────────────────────────────────────────────────
async function updateActivationBoard(client) {
    const channelId = actConfig.ACTIVATION_SYSTEM?.QUEUE_PANEL_CHANNEL_ID || "YOUR_DISCORD_ID";
    if (!channelId) return;

    try {
        const channel = client.channels.cache.get(channelId) || await client.channels.fetch(channelId).catch(() => null);
        if (!channel || !channel.isTextBased()) return;

        const guild = channel.guild;
        const config = actConfig.ACTIVATION_SYSTEM;

        // 1. Waiting Queue Members
        const waitingVcId = config.ACTIVATION_WAITING_VC_ID;
        const waitingVc = waitingVcId ? (guild.channels.cache.get(waitingVcId) || await guild.channels.fetch(waitingVcId).catch(() => null)) : null;
        let waitingMembers = [];
        if (waitingVc) {
            const adminRoles = config.ACTIVATION_ADMIN_ROLES || [];
            waitingMembers = [...waitingVc.members.filter(m => !m.user.bot && !adminRoles.some(r => m.roles.cache.has(r))).values()];
        }

        // 2. Reactivate Queue Members
        const reactivateVcId = config.REACTIVATION_WAITING_VC_ID;
        const reactivateVc = reactivateVcId ? (guild.channels.cache.get(reactivateVcId) || await guild.channels.fetch(reactivateVcId).catch(() => null)) : null;
        let reactivateMembers = [];
        if (reactivateVc) {
            const adminRoles = config.ACTIVATION_ADMIN_ROLES || [];
            reactivateMembers = [...reactivateVc.members.filter(m => !m.user.bot && !adminRoles.some(r => m.roles.cache.has(r))).values()];
        }

        // 3. Activation Rooms Status (5 Rooms)
        const roomStatuses = [];
        let totalActiveAdmins = 0;
        const activationRooms = config.ACTIVATION_ROOMS || [];

        for (let i = 0; i < activationRooms.length; i++) {
            const roomId = activationRooms[i];
            const room = guild.channels.cache.get(roomId) || await guild.channels.fetch(roomId).catch(() => null);
            const roomNum = i + 1;

            if (!room) {
                roomStatuses.push(`\`${roomNum}.\` 🎙️ **Activation ${roomNum}:** ⚪ غير فعال`);
                continue;
            }

            const members = [...room.members.filter(m => !m.user.bot).values()];
            const admin = members.find(m => isActivationStaff(m));
            const player = members.find(m => m !== admin);

            if (admin && player) {
                totalActiveAdmins++;
                roomStatuses.push(`\`${roomNum}.\` 🎙️ **Activation ${roomNum}:** 🔴 **قيد المقابلة** (<@${admin.id}> مع <@${player.id}>)`);
            } else if (admin) {
                totalActiveAdmins++;
                roomStatuses.push(`\`${roomNum}.\` 🎙️ **Activation ${roomNum}:** 🟢 **فعال ومتاح** (<@${admin.id}>)`);
            } else {
                roomStatuses.push(`\`${roomNum}.\` 🎙️ **Activation ${roomNum}:** ⚪ **غير فعال** (لا يوجد مسؤول بالروم)`);
            }
        }

        const systemState = getActivationSystemState();
        const isSystemOpen = systemState.isOpen !== false;

        // Build Embed Description
        let desc = `### 👑 لوحة إدارة التفعيل ورصد الرومات (Staff Monitor)\n\n`;
        desc += `> ⚙️ **حالة استقبال التفعيل:** ${isSystemOpen ? '🟢 **مفتوح ومتاح للتقديم**' : '🔴 **مغلق حالياً (الأزرار مخفية عن الزوار)**'}\n`;
        desc += `> 🟢 **مسؤولو التفعيل المتواجدين:** \`${totalActiveAdmins}\` إداري\n`;
        desc += `> 👥 **طابور التفعيل العام:** \`${waitingMembers.length}\` متقدم\n`;
        desc += `> ⏱️ **طابور إعادة التفعيل:** \`${reactivateMembers.length}\` متقدم\n\n`;
        desc += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n`;

        // Rooms section
        desc += `### 🎙️ حالة رومات المقابلات الصوتية:\n${roomStatuses.join('\n')}\n\n`;
        desc += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n`;

        // Waiting Queue List
        desc += `### ⌛ طابور انتظار التفعيل العام:\n`;
        if (waitingMembers.length === 0) {
            desc += `> 🟢 *لا يوجد متقدمين في الانتظار حالياً.*\n\n`;
        } else {
            const list = waitingMembers.slice(0, 8).map((m, idx) => `> \`${idx + 1}.\` <@${m.id}>`).join('\n');
            desc += `${list}\n\n`;
        }

        // Reactivation Queue List
        if (reactivateMembers.length > 0) {
            desc += `### ⏱️ طابور إعادة التفعيل والمراجعات:\n`;
            const rList = reactivateMembers.slice(0, 5).map((m, idx) => `> \`${idx + 1}.\` <@${m.id}>`).join('\n');
            desc += `${rList}\n\n`;
        }

        desc += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n`;
        desc += `### 📋 تعليمات وضوابط فريق التفعيل:\n`;
        desc += `1. **الالتزام بطرح الـ 6 أسئلة** المعتمدة لتقييم المتقدم.\n`;
        desc += `2. **الحد الأقصى المسموح للنجاح:** 3 أخطاء فقط (4 أخطاء فأكثر = رسوب).\n`;
        desc += `3. **نظام الفرص الـ 3:** يمتلك المتقدم **3 فرص كحد أقصى** بين كل فرصة كولداون 24 ساعة.\n`;
        desc += `4. استخدم زر **[ 📝 تقييم نتيجة المقابلة ]** في شات الروم الصوتي لاعتماد النتيجة فوراً.\n`;
        desc += `5. لسحب المتقدم التالي بنقرة زر، اضغط على زر **[ 📥 سحب التالي في الطابور ]** أدناه.\n`;
        desc += `6. يمكنك **إغلاق / فتح التفعيل** بالضغط على زر التحكم أدناه لإخفاء أو إظهار أزرار التقديم للزوار.`;

        const embed = new EmbedBuilder()
            .setAuthor({
                name: `${guild.name} | إدارة قسم التفعيل والوايت ليست`,
                iconURL: client.user.displayAvatarURL({ dynamic: true })
            })
            .setTitle('👨‍💻 لوحة إدارة التفعيل ورصد الرومات')
            .setColor(isSystemOpen ? (totalActiveAdmins > 0 ? '#2ECC71' : '#5C623C') : '#E74C3C')
            .setDescription(desc)
            .setFooter({
                text: `تحديث تلقائي لحظي • COMMUNITY Activation System`,
                iconURL: guild.iconURL({ dynamic: true }) ?? client.user.displayAvatarURL()
            })
            .setTimestamp();

        const row = new ActionRowBuilder().addComponents(
            new ButtonBuilder()
                .setCustomId('act_pull_next_btn')
                .setLabel('📥 سحب التالي في الطابور')
                .setEmoji('👥')
                .setStyle(ButtonStyle.Success),
            new ButtonBuilder()
                .setCustomId('act_toggle_status_btn')
                .setLabel(isSystemOpen ? '🔒 إغلاق التفعيل' : '🔓 فتح التفعيل')
                .setStyle(isSystemOpen ? ButtonStyle.Danger : ButtonStyle.Success),
            new ButtonBuilder()
                .setCustomId('act_refresh_board_btn')
                .setLabel('🔄 تحديث اللوحة فورياً')
                .setStyle(ButtonStyle.Secondary)
        );

        const messages = await channel.messages.fetch({ limit: 10 }).catch(() => null);
        const botPanels = messages?.filter(m => m.author.id === client.user.id && m.embeds.length > 0 && (m.embeds[0].title?.includes('لوحة إدارة التفعيل') || m.embeds[0].author?.name?.includes('إدارة قسم التفعيل') || m.embeds[0].title?.includes('Live Activation Board')));

        if (botPanels && botPanels.size > 0) {
            const sorted = [...botPanels.values()].sort((a, b) => a.createdTimestamp - b.createdTimestamp);
            await sorted[0].edit({ embeds: [embed], components: [row] }).catch(() => {});
            if (sorted.length > 1) {
                for (let i = 1; i < sorted.length; i++) {
                    await sorted[i].delete().catch(() => {});
                }
            }
        } else {
            await channel.send({ embeds: [embed], components: [row] }).catch(() => {});
        }

        // Also update the Player Application Panel (لوحة الزوار) in parallel
        const applyChanId = config.APPLY_PANEL_CHANNEL_ID || "YOUR_DISCORD_ID";
        const applyChan = guild.channels.cache.get(applyChanId) || await guild.channels.fetch(applyChanId).catch(() => null);
        if (applyChan && applyChan.isTextBased()) {
            await deployApplyPanel(applyChan, guild, roomStatuses, totalActiveAdmins).catch(() => {});
        }
    } catch (e) {
        console.error('[ACTIVATION BOARD ERROR]', e.message);
    }
}

// ─────────────────────────────────────────────────────────────────────────────
// 🎧 2. Player Application Panel (لوحة المتقدمين في #activation-channel)
// ─────────────────────────────────────────────────────────────────────────────
async function deployApplyPanel(channel, guild, cachedRoomStatuses = null, cachedActiveAdmins = null) {
    if (!channel || !channel.isTextBased()) throw new Error('القناة المحددة غير صحيحة أو غير نصية.');

    const config = actConfig.ACTIVATION_SYSTEM;
    const systemState = getActivationSystemState();
    const isSystemOpen = systemState.isOpen !== false;

    let roomStatuses = cachedRoomStatuses;
    let totalActiveAdmins = cachedActiveAdmins;

    if (!roomStatuses) {
        roomStatuses = [];
        totalActiveAdmins = 0;
        const activationRooms = config.ACTIVATION_ROOMS || [];

        for (let i = 0; i < activationRooms.length; i++) {
            const roomId = activationRooms[i];
            const room = guild.channels.cache.get(roomId) || await guild.channels.fetch(roomId).catch(() => null);
            const roomNum = i + 1;

            if (!room) {
                roomStatuses.push(`\`${roomNum}.\` 🎙️ **Activation ${roomNum}:** ⚪ غير فعال (لا يوجد مسؤول بالروم)`);
                continue;
            }

            const members = [...room.members.filter(m => !m.user.bot).values()];
            const admin = members.find(m => isActivationStaff(m));
            const player = members.find(m => m !== admin);

            if (admin && player) {
                totalActiveAdmins++;
                roomStatuses.push(`\`${roomNum}.\` 🎙️ **Activation ${roomNum}:** 🔴 **قيد المقابلة** (<@${admin.id}> مع <@${player.id}>)`);
            } else if (admin) {
                totalActiveAdmins++;
                roomStatuses.push(`\`${roomNum}.\` 🎙️ **Activation ${roomNum}:** 🟢 **فعال ومتاح** (<@${admin.id}>)`);
            } else {
                roomStatuses.push(`\`${roomNum}.\` 🎙️ **Activation ${roomNum}:** ⚪ **غير فعال** (لا يوجد مسؤول بالروم)`);
            }
        }
    }

    let embed;
    let components = [];

    if (!isSystemOpen) {
        embed = new EmbedBuilder()
            .setAuthor({
                name: `${guild.name} | بوابة التقديم على التفعيل`,
                iconURL: guild.client.user.displayAvatarURL({ dynamic: true })
            })
            .setTitle('🔒 التفعيل الصوتي مغلق حالياً')
            .setColor('#E74C3C')
            .setDescription(
                `مرحباً بكم في **${guild.name}**!\n\n` +
                `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n` +
                `### 🚫 نعتذر، استقبال طلبات التفعيل مغلق في الوقت الحالي\n` +
                `* قسم التفعيل والمقابلات الصوتية غير متاح لاستقبال الطلبات الجديدة الآن.\n` +
                `* تم إيقاف استقبال الطابور مؤقتاً من قبل إدارة التفعيل.\n` +
                `* يرجى متابعة الإعلانات لمعرفة موعد فتح التفعيل القادم.\n\n` +
                `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n` +
                `### 🎙️ حالة رومات المقابلات الصوتية:\n` +
                `${roomStatuses.join('\n')}\n`
            )
            .setFooter({ text: `${guild.name} • قسم التفعيل والوايت ليست (مغلق حالياً)` })
            .setTimestamp();
        
        components = [];
    } else {
        embed = new EmbedBuilder()
            .setAuthor({
                name: `${guild.name} | بوابة التقديم على التفعيل`,
                iconURL: guild.client.user.displayAvatarURL({ dynamic: true })
            })
            .setTitle('📋 لوحة طلب التفعيل والمقابلات الصوتية')
            .setColor(totalActiveAdmins > 0 ? '#2ECC71' : '#5C623C')
            .setDescription(
                `مرحباً بكم في **${guild.name}**!\n` +
                `لبدء إجراءات تفعيل عضويتك والحصول على رتبة المواطنة الرسمية، يرجى اتباع الخطوات أدناه:\n\n` +
                `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n` +
                `### 🎙️ حالة رومات المقابلات الصوتية:\n` +
                `${roomStatuses.join('\n')}\n\n` +
                `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n` +
                `### 📌 خطوات التقديم على التفعيل:\n` +
                `1. اضغط على زر **[ 🎧 طلب تفعيل / دخول الطابور ]** أدناه لتأكيد جاهزيتك واستلام رتبة \`جاهز للمقابلة\`.\n` +
                `2. ادخل فوراً إلى روم الانتظار الصوتي: <#YOUR_DISCORD_ID>.\n` +
                `3. تأكد من وضوح وسلامة المايكروفون والجاهزية للمقابلة.\n` +
                `4. سيقوم مسؤول التفعيل بسحبك تلقائياً عند توفر روم شاغر.\n\n` +
                `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n` +
                `### ⏱️ الراغبين بإعادة التفعيل (Reactivation):\n` +
                `* يمتلك المتقدم **3 فرص استحقاق للمقابلة** كحد أقصى.\n` +
                `* في حال عدم الاجتياز، يُطبق كولداون **24 ساعة** بين كل محاولة.\n` +
                `* بعد انتهاء الـ 24 ساعة، اضغط على زر **[ ⏱️ طلب إعادة تفعيل ]** لتأهيلك واستلام رتبة \`انتظاار اعادة المقابلة\` ودخول روم <#YOUR_DISCORD_ID>.`
            )
            .setFooter({ text: `${guild.name} • قسم التفعيل والوايت ليست` })
            .setTimestamp();

        components = [
            new ActionRowBuilder().addComponents(
                new ButtonBuilder()
                    .setCustomId('act_voice_request')
                    .setLabel('🎧 طلب تفعيل / دخول الطابور')
                    .setStyle(ButtonStyle.Success),
                new ButtonBuilder()
                    .setCustomId('act_reactivate_request')
                    .setLabel('⏱️ طلب إعادة تفعيل')
                    .setStyle(ButtonStyle.Primary)
            )
        ];
    }

    const oldMsgs = await channel.messages.fetch({ limit: 10 }).catch(() => null);
    const botMsgs = oldMsgs?.filter(m => m.author.id === guild.client.user.id && m.embeds.length > 0 && (m.embeds[0].title?.includes('طلب التفعيل') || m.embeds[0].title?.includes('التفعيل الصوتي مغلق')));
    if (botMsgs && botMsgs.size > 0) {
        await botMsgs.first().edit({ embeds: [embed], components });
    } else {
        await channel.send({ embeds: [embed], components });
    }
}

// ─────────────────────────────────────────────────────────────────────────────
// 🎙️ 3. In-Room Interview Panel (لوحة التحكم داخل روم المقابلة)
// ─────────────────────────────────────────────────────────────────────────────
async function sendInRoomController(room, admin, applicant) {
    if (!room || !admin || !applicant) return;

    const record = getUserRecord(applicant.id);
    const currentAttemptNum = (record.attempts || 0) + 1;

    const embed = new EmbedBuilder()
        .setAuthor({
            name: 'نظام إدارة المقابلات الصوتية | تقييم الـ 6 أسئلة',
            iconURL: admin.client.user.displayAvatarURL({ dynamic: true })
        })
        .setTitle('🎙️ جلسة تفعيل صوتية جديدة')
        .setColor('#5C623C')
        .setDescription(
            `مرحباً <@${admin.id}>، تم ربط المقابلة الصوتية مع المتقدم بنجاح.\n\n` +
            `👤 **المتقدم:** <@${applicant.id}> (\`${applicant.id}\`)\n` +
            `👮 **مسؤول التفعيل:** <@${admin.id}>\n` +
            `🔢 **رقم المحاولة:** \`الفرصة ${currentAttemptNum} من أصل 3\`\n` +
            `🔊 **روم المقابلة:** <#${room.id}>\n\n` +
            `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n` +
            `### 📝 قواعد وضوابط التقييم (6 أسئلة):\n` +
            `* يتم طرح **6 أسئلة** معتمدة على المتقدم.\n` +
            `* **الحد المسموح للأخطاء:** 3 أخطاء كحد أقصى للنجاح.\n` +
            `* **الرسوب التلقائي:** في حال ارتكاب **4 أخطاء أو أكثر** يتم رفضه.\n` +
            `* اضغط على **[ 📝 تقييم نتيجة المقابلة ]** لإدخال عدد الأخطاء واعتماد النتيجة فوراً.`
        )
        .setThumbnail(applicant.user.displayAvatarURL({ dynamic: true, size: 128 }))
        .setFooter({ text: 'Discord RP Suite • نظام التفعيل المطور' })
        .setTimestamp();

    const row = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
            .setCustomId(`act_eval_btn_${applicant.id}`)
            .setLabel('📝 تقييم نتيجة المقابلة')
            .setStyle(ButtonStyle.Success),
        new ButtonBuilder()
            .setCustomId(`act_blacklist_btn_${applicant.id}`)
            .setLabel('🚫 بلاك ليست تفعيل')
            .setStyle(ButtonStyle.Danger),
        new ButtonBuilder()
            .setCustomId('act_pull_next_btn')
            .setLabel('⏭️ سحب المتقدم التالي')
            .setStyle(ButtonStyle.Secondary)
    );

    await room.send({ content: `<@${admin.id}>`, embeds: [embed], components: [row] }).catch(() => {});
}

// ─────────────────────────────────────────────────────────────────────────────
// 📥 4. Pull Next Applicant Function (سحب العضو التالي)
// ─────────────────────────────────────────────────────────────────────────────
async function pullNextMember(guild, adminMember, preferredQueue = 'main') {
    const config = actConfig.ACTIVATION_SYSTEM;
    const adminVoiceChannel = adminMember.voice?.channel;
    if (!adminVoiceChannel || !config.ACTIVATION_ROOMS.includes(adminVoiceChannel.id)) {
        return { success: false, message: '⚠️ يجب أن تتواجد في أحد رومات التفعيل المخصصة لتتمكن من سحب المتقدمين!' };
    }

    // Determine Queue
    let queueChannelId = preferredQueue === 'reactivate' ? config.REACTIVATION_WAITING_VC_ID : config.ACTIVATION_WAITING_VC_ID;
    let queueVc = guild.channels.cache.get(queueChannelId);

    // Fallback to main queue if preferred is empty
    if (!queueVc || queueVc.members.filter(m => !m.user.bot).size === 0) {
        if (preferredQueue === 'reactivate') {
            queueChannelId = config.ACTIVATION_WAITING_VC_ID;
            queueVc = guild.channels.cache.get(queueChannelId);
        }
    }

    if (!queueVc) {
        return { success: false, message: '❌ لم يتم العثور على روم الانتظار!' };
    }

    const adminRoles = config.ACTIVATION_ADMIN_ROLES || [];
    const eligibleMembers = queueVc.members.filter(m => !m.user.bot && !adminRoles.some(r => m.roles.cache.has(r)));
    const targetMember = eligibleMembers.first();

    if (!targetMember) {
        return { success: false, message: 'ℹ️ لا يوجد أي متقدم في طابور الانتظار حالياً.' };
    }

    try {
        await targetMember.voice.setChannel(adminVoiceChannel);
        await sendInRoomController(adminVoiceChannel, adminMember, targetMember);
        await updateActivationBoard(guild.client);
        return { success: true, member: targetMember };
    } catch (err) {
        console.error('[ACTIVATION PULL ERROR]', err);
        return { success: false, message: `❌ تعذر سحب العضو: ${err.message}` };
    }
}

// ─────────────────────────────────────────────────────────────────────────────
// 🔘 5. Handle Button Interactions
// ─────────────────────────────────────────────────────────────────────────────
async function handleActivationButton(interaction) {
    const { customId, member, guild, client } = interaction;
    const config = actConfig.ACTIVATION_SYSTEM;
    const record = getUserRecord(member.id);

    // 1. User Clicks: [ 🎧 طلب تفعيل / دخول الطابور ]
    if (customId === 'act_voice_request') {
        // Check if already whitelisted
        if (member.roles.cache.has(config.PASS_ROLE_ID) || record.passed) {
            return interaction.reply({
                content: `✅ **أنت مفعل بالفعل في السيرفر وتحمل رتبة المواطنة!**`,
                ephemeral: true
            });
        }

        const systemState = getActivationSystemState();
        if (systemState.isOpen === false) {
            return interaction.reply({
                content: `🚫 **نعتذر، استقبال طلبات التفعيل مغلق حالياً من قبل الإدارة!**\nيرجى الانتظار حتى يتم فتح استقبال المقابلات مجدداً.`,
                ephemeral: true
            });
        }

        const waitingVcId = config.ACTIVATION_WAITING_VC_ID;
        const readyRoleId = config.READY_ROLE_ID;

        // Check if blacklisted or exhausted 3 attempts
        if (record.blacklisted || member.roles.cache.has(config.ACTIVATION_BLACKLIST_ROLE_ID) || (record.attempts >= 3 && !record.passed)) {
            return interaction.reply({
                content: `🚫 **عفواً، لقد استنفدت جميع فرص التفعيل المتاحة لك (3 محاولات) أو تم حظرك نهائياً من التفعيل.**\nلا يمكنك التقديم مجدداً.`,
                ephemeral: true
            });
        }

        // If user already failed previous attempts, check cooldown
        if (record.attempts > 0 && record.cooldownUntil > Date.now()) {
            const remainingMs = record.cooldownUntil - Date.now();
            const remHours = Math.floor(remainingMs / 3600000);
            const remMins = Math.floor((remainingMs % 3600000) / 60000);
            return interaction.reply({
                content: `⏳ **عفواً، لا يمكنك التقديم الآن!**\nأنت في فترة الانتظار (الكولداون) بعد المحاولة رقم \`${record.attempts}/3\`.\nيتبقى لك: **${remHours} ساعة و ${remMins} دقيقة**.\nبعد انتهاء المدة، استخدم زر **[ ⏱️ طلب إعادة تفعيل ]**.`,
                ephemeral: true
            });
        }

        // If user has previous failed attempts and cooldown passed, direct to reactivate
        if (record.attempts > 0 && record.attempts < 3) {
            return interaction.reply({
                content: `ℹ️ **لديك محاولة سابقة مؤهلة للإعادة!**\nيرجى استخدام زر **[ ⏱️ طلب إعادة تفعيل ]** لدخول روم إعادة التفعيل.`,
                ephemeral: true
            });
        }

        // Check if in voice waiting room
        if (!member.voice.channel || member.voice.channel.id !== waitingVcId) {
            return interaction.reply({
                content: `⚠️ **يرجى الدخول أولاً إلى روم الانتظار الصوتي:** <#${waitingVcId}>\nثم الضغط على هذا الزر لتأكيد تواجدك واستلام رتبة \`جاهز للمقابلة\`.`,
                ephemeral: true
            });
        }

        // Grant Ready Role
        try {
            if (readyRoleId && !member.roles.cache.has(readyRoleId)) {
                await member.roles.add(readyRoleId, 'طلب تفعيل صوتي ودخول الطابور');
            }
            await updateActivationBoard(client);
            return interaction.reply({
                content: `✅ **تم تسجيل جاهزيتك بنجاح!**\nتم منحك رتبة \`جاهز للمقابلة\` وإضافتك إلى طابور التفعيل المباشر.\nيرجى البقاء في <#${waitingVcId}> وسيقوم مسؤول التفعيل بسحبك تلقائياً.`,
                ephemeral: true
            });
        } catch (err) {
            console.error('[ACTIVATION READY ROLE ERROR]', err);
            return interaction.reply({ content: `❌ حدث خطأ أثناء إعطائك رتبة الجاهزية: ${err.message}`, ephemeral: true });
        }
    }

    // 2. User Clicks: [ ⏱️ طلب إعادة تفعيل ]
    if (customId === 'act_reactivate_request') {
        // Check if already whitelisted
        if (member.roles.cache.has(config.PASS_ROLE_ID) || record.passed) {
            return interaction.reply({
                content: `✅ **أنت مفعل بالفعل في السيرفر وتحمل رتبة المواطنة!**`,
                ephemeral: true
            });
        }

        const systemState = getActivationSystemState();
        if (systemState.isOpen === false) {
            return interaction.reply({
                content: `🚫 **نعتذر، استقبال طلبات التفعيل مغلق حالياً من قبل الإدارة!**\nيرجى الانتظار حتى يتم فتح استقبال المقابلات مجدداً.`,
                ephemeral: true
            });
        }

        const blacklistRoleId = config.ACTIVATION_BLACKLIST_ROLE_ID;
        const reactivateEligibleRoleId = config.REACTIVATE_ELIGIBLE_ROLE_ID;
        const reactivateWaitingRoleId = config.REACTIVATE_WAITING_ROLE_ID;
        const reactivateVcId = config.REACTIVATION_WAITING_VC_ID;

        // Check if blacklisted or exhausted 3 attempts
        if (record.blacklisted || member.roles.cache.has(blacklistRoleId) || (record.attempts >= 3 && !record.passed)) {
            return interaction.reply({
                content: `🚫 **عفواً، لقد استنفدت جميع فرص التفعيل المتاحة لك (3 محاولات) أو أنت مدرج في القائمة السوداء.**\nلا يحق لك إعادة التفعيل.`,
                ephemeral: true
            });
        }

        // If user never had an attempt before
        if (record.attempts === 0 && !member.roles.cache.has(reactivateEligibleRoleId)) {
            return interaction.reply({
                content: `ℹ️ **أنت متقدم جديد لأول مرة!**\nيرجى استخدام زر **[ 🎧 طلب تفعيل / دخول الطابور ]** لدخول طابور التفعيل العام.`,
                ephemeral: true
            });
        }

        // Check 24h cooldown
        if (record.cooldownUntil > Date.now()) {
            const remainingMs = record.cooldownUntil - Date.now();
            const remHours = Math.floor(remainingMs / 3600000);
            const remMins = Math.floor((remainingMs % 3600000) / 60000);
            return interaction.reply({
                content: `⏳ **عفواً، لا يمكنك إعادة التقديم الآن!**\nفترة الكولداون (24 ساعة) بعد المحاولة رقم \`${record.attempts}/3\` لم تنتهِ بعد.\nالوقت المتبقي: **${remHours} ساعة و ${remMins} دقيقة**.\nيرجى العودة بعد انتهاء المدة المحددة.`,
                ephemeral: true
            });
        }

        // Must have eligible role or attempts 1/2
        if (reactivateEligibleRoleId && member.roles.cache.has(reactivateEligibleRoleId)) {
            await member.roles.remove(reactivateEligibleRoleId, 'بدء إعادة التفعيل').catch(() => {});
        }
        if (reactivateWaitingRoleId && !member.roles.cache.has(reactivateWaitingRoleId)) {
            await member.roles.add(reactivateWaitingRoleId, 'طلب إعادة تفعيل ودخول طابور المراجعة').catch(() => {});
        }

        await updateActivationBoard(client);
        return interaction.reply({
            content: `✅ **تم تأهيلك لإعادة المقابلة بنجاح!**\n* المحاولة القادمة: \`الفرصة ${record.attempts + 1} من أصل 3\`\n* تم منحك رتبة \`انتظاار اعادة المقابلة\`.\nيرجى الدخول فوراً إلى روم إعادة التفعيل: <#${reactivateVcId}> وانتظار سحب الإدارة لك.`,
            ephemeral: true
        });
    }

    // 3. Admin Clicks: [ 📝 تقييم نتيجة المقابلة ]
    if (customId.startsWith('act_eval_btn_')) {
        if (!isActivationStaff(member)) {
            return interaction.reply({ content: '❌ هذا الزر مخصص لمسؤولي التفعيل فقط!', ephemeral: true });
        }

        const applicantId = customId.replace('act_eval_btn_', '');
        const modal = new ModalBuilder()
            .setCustomId(`act_eval_modal_${applicantId}`)
            .setTitle('📝 تقييم المقابلة (6 أسئلة)');

        const mistakesInput = new TextInputBuilder()
            .setCustomId('mistakes_count')
            .setLabel('عدد الأخطاء (اكتب رقماً من 0 إلى 6)')
            .setStyle(TextInputStyle.Short)
            .setMinLength(1)
            .setMaxLength(1)
            .setPlaceholder('0')
            .setRequired(true);

        const reasonInput = new TextInputBuilder()
            .setCustomId('eval_reason')
            .setLabel('ملاحظات المقابلة أو سبب الرسوب')
            .setStyle(TextInputStyle.Paragraph)
            .setPlaceholder('اكتب ملاحظاتك هنا (إلزامية في حال الرسوب)...')
            .setRequired(false);

        modal.addComponents(
            new ActionRowBuilder().addComponents(mistakesInput),
            new ActionRowBuilder().addComponents(reasonInput)
        );

        return await interaction.showModal(modal);
    }

    // 4. Admin Clicks: [ 🚫 بلاك ليست تفعيل ]
    if (customId.startsWith('act_blacklist_btn_')) {
        if (!isActivationStaff(member)) {
            return interaction.reply({ content: '❌ هذا الزر مخصص لمسؤولي التفعيل فقط!', ephemeral: true });
        }

        const applicantId = customId.replace('act_blacklist_btn_', '');
        const modal = new ModalBuilder()
            .setCustomId(`act_blacklist_modal_${applicantId}`)
            .setTitle('🚫 حظر نهائي من التفعيل (Blacklist)');

        const reasonInput = new TextInputBuilder()
            .setCustomId('bl_reason')
            .setLabel('سبب البلاك ليست')
            .setStyle(TextInputStyle.Paragraph)
            .setPlaceholder('اكتب سبب الحظر النهائي بالتفصيل...')
            .setRequired(true);

        modal.addComponents(new ActionRowBuilder().addComponents(reasonInput));
        return await interaction.showModal(modal);
    }

    // 5. Admin Clicks: [ 📥 سحب التالي في الطابور ]
    if (customId === 'act_pull_next_btn') {
        if (!isActivationStaff(member)) {
            return interaction.reply({ content: '❌ هذا الزر مخصص لمسؤولي التفعيل فقط!', ephemeral: true });
        }

        await interaction.deferReply({ ephemeral: true });
        const res = await pullNextMember(guild, member);
        if (res.success) {
            return interaction.editReply({ content: `✅ تم سحب المتقدم <@${res.member.id}> بنجاح إلى روم المقابلة!` });
        } else {
            return interaction.editReply({ content: res.message });
        }
    }

    // 6. Admin Clicks: [ 🔒 إغلاق التفعيل / 🔓 فتح التفعيل ]
    if (customId === 'act_toggle_status_btn') {
        if (!isActivationStaff(member)) {
            return interaction.reply({ content: '❌ هذا الزر مخصص لمسؤولي التفعيل فقط!', ephemeral: true });
        }

        const currentState = getActivationSystemState();
        const newStatus = currentState.isOpen === false ? true : false;
        setActivationSystemState(newStatus, member.id);

        await updateActivationBoard(client);

        if (newStatus) {
            return interaction.reply({
                content: `🟢 **تم فتح التفعيل بنجاح!**\nتمت استعادة أزرار التقديم في لوحة الزوار وتحديث حالة النظام إلى متاح.`,
                ephemeral: true
            });
        } else {
            return interaction.reply({
                content: `🔴 **تم إغلاق التفعيل بنجاح!**\nتم إخفاء أزرار التقديم من لوحة الزوار وإظهار تنبيه (مغلق حالياً).`,
                ephemeral: true
            });
        }
    }

    // 7. Admin Clicks: [ 🔄 تحديث اللوحة فورياً ]
    if (customId === 'act_refresh_board_btn') {
        await interaction.deferReply({ ephemeral: true });
        await updateActivationBoard(client);
        return interaction.editReply({ content: '✅ تم تحديث لوحة التفعيل بنجاح!' });
    }
}

// ─────────────────────────────────────────────────────────────────────────────
// 📝 6. Handle Modal Submissions (Evaluation & Blacklist)
// ─────────────────────────────────────────────────────────────────────────────
// Helper to update the controller inside the voice room text channel after decision
async function updateInRoomControllerAfterAction(guild, adminUser, applicantId, actionType, resultData = {}) {
    try {
        const adminMember = await guild.members.fetch(adminUser.id).catch(() => null);
        const room = adminMember?.voice?.channel;
        if (!room) return;

        const msgs = await room.messages.fetch({ limit: 15 }).catch(() => null);
        if (!msgs) return;

        const targetMsg = msgs.find(m => 
            m.author.id === guild.client.user.id && 
            m.components?.some(row => row.components?.some(b => b.customId === `act_eval_btn_${applicantId}` || b.customId === `act_blacklist_btn_${applicantId}`))
        );

        if (!targetMsg) return;

        let statusTitle = '';
        let statusColor = '#5C623C';
        let statusDesc = '';

        if (actionType === 'pass') {
            statusTitle = '✅ اكتملت المقابلة — تم قبول المتقدم';
            statusColor = '#2ECC71';
            statusDesc = `تم اعتماد نتيجة المقابلة بالنجاح للمواطن <@${applicantId}>.\n` +
                `📊 **الأخطاء:** \`${resultData.mistakes} / 6\` أخطاء\n` +
                `👮 **المسؤول:** <@${adminUser.id}>\n` +
                `📋 **الملاحظات:** ${resultData.reason || 'لا توجد'}\n\n` +
                `✨ *تمت ترقية العضو بنجاح وإزالة أزرار التقييم لهذه الجلسة.*`;
        } else if (actionType === 'fail') {
            const isFinal = resultData.currentAttempt >= 3;
            statusTitle = isFinal ? '🚫 رسوب نهائي — استنفاد كافة الفرص' : `❌ لم يجتز المقابلة — الفرصة ${resultData.currentAttempt}/3`;
            statusColor = isFinal ? '#2C3E50' : '#E74C3C';
            statusDesc = `تم إنهاء جلسة المقابلة بالرسوب للمتقدم <@${applicantId}>.\n` +
                `📊 **الأخطاء:** \`${resultData.mistakes} / 6\` أخطاء\n` +
                `🔢 **المحاولة:** \`الفرصة ${resultData.currentAttempt} من أصل 3\`\n` +
                `👮 **المسؤول:** <@${adminUser.id}>\n` +
                `📋 **سبب الرسوب:** ${resultData.reason || 'تجاوز الحد المسموح للأخطاء'}\n\n` +
                `⏳ *تم فصل العضو وتطبيق نظام الكولداون وإزالة أزرار التقييم.*`;
        } else if (actionType === 'blacklist') {
            statusTitle = '🚫 تم حظر المتقدم نهائياً (Blacklist)';
            statusColor = '#2C3E50';
            statusDesc = `تم إدراج العضو <@${applicantId}> في القائمة السوداء للتفعيل.\n` +
                `👮 **المسؤول:** <@${adminUser.id}>\n` +
                `📋 **السبب:** ${resultData.reason}\n\n` +
                `🔒 *تم فصل العضو وحظره من التقديم نهائياً وإزالة أزرار التقييم.*`;
        }

        const newEmbed = new EmbedBuilder()
            .setAuthor({
                name: `${guild.name} | نتيجة جلسة التفعيل`,
                iconURL: guild.client.user.displayAvatarURL({ dynamic: true })
            })
            .setTitle(statusTitle)
            .setColor(statusColor)
            .setDescription(statusDesc)
            .setFooter({ text: `اكتملت الجلسة • Discord RP Suite` })
            .setTimestamp();

        // Keep only the Pull Next button so admin can pull next without re-evaluating
        const newRow = new ActionRowBuilder().addComponents(
            new ButtonBuilder()
                .setCustomId('act_pull_next_btn')
                .setLabel('⏭️ سحب المتقدم التالي')
                .setEmoji('👥')
                .setStyle(ButtonStyle.Secondary)
        );

        await targetMsg.edit({ embeds: [newEmbed], components: [newRow] }).catch(() => {});
    } catch (err) {
        console.error('[IN-ROOM CONTROLLER UPDATE ERROR]', err.message);
    }
}

// ─────────────────────────────────────────────────────────────────────────────
// 📝 6. Handle Modal Submissions (Evaluation & Blacklist)
// ─────────────────────────────────────────────────────────────────────────────
async function handleActivationModal(interaction) {
    const { customId, guild, client, user, member } = interaction;
    const config = actConfig.ACTIVATION_SYSTEM;

    const adminMember = member || await guild.members.fetch(user.id).catch(() => null);
    const voiceRoom = adminMember?.voice?.channel;

    // A. Handle Evaluation Modal
    if (customId.startsWith('act_eval_modal_')) {
        const applicantId = customId.replace('act_eval_modal_', '');
        const rawMistakes = interaction.fields.getTextInputValue('mistakes_count');
        const reason = interaction.fields.getTextInputValue('eval_reason') || 'لا توجد ملاحظات إضافية';

        const mistakes = parseInt(rawMistakes.trim(), 10);
        if (isNaN(mistakes) || mistakes < 0 || mistakes > 6) {
            return interaction.reply({ content: '❌ يرجى إدخال رقم صحيح لعدد الأخطاء بين 0 و 6 فقط!', ephemeral: true });
        }

        await interaction.deferReply({ ephemeral: true });

        const applicant = await guild.members.fetch(applicantId).catch(() => null);
        const logChannel = guild.channels.cache.get(config.ACTIVATION_LOG_CHANNEL_ID);
        const welcomeChannel = guild.channels.cache.get(config.WELCOME_CHANNEL_ID);

        const isPassed = mistakes < 4;

        if (isPassed) {
            // ✅ PASS SCENARIO (< 4 Mistakes)
            updateUserRecord(applicantId, current => ({
                ...current,
                passed: true,
                attempts: current.attempts + 1,
                lastPassedAt: Date.now(),
                history: [...(current.history || []), { type: 'pass', mistakes, reason, admin: user.id, date: new Date().toISOString() }]
            }));

            if (applicant) {
                // Grant Pass Role (Whitelisted)
                if (config.PASS_ROLE_ID) await applicant.roles.add(config.PASS_ROLE_ID).catch(() => {});
                
                // Remove all visitor, ready, reactivate and fail roles
                const rolesToRemove = [
                    config.VISITOR_ROLE_ID,
                    config.READY_ROLE_ID,
                    config.FAIL_ROLE_ID,
                    config.REACTIVATE_ELIGIBLE_ROLE_ID,
                    config.REACTIVATE_WAITING_ROLE_ID
                ].filter(Boolean);
                
                for (const rid of rolesToRemove) {
                    if (applicant.roles.cache.has(rid)) {
                        await applicant.roles.remove(rid).catch(() => {});
                    }
                }

                // Send Pass DM
                try {
                    const passDm = new EmbedBuilder()
                        .setTitle('✅ تم قبولك في السيرفر!')
                        .setColor('#2ECC71')
                        .setDescription(
                            config.MESSAGES.ACTIVATION_ACCEPTED_DESC
                                .replace('{SERVER_NAME}', guild.name)
                                .replace('{MISTAKES}', mistakes)
                        )
                        .setFooter({ text: guild.name, iconURL: guild.iconURL({ dynamic: true }) ?? undefined })
                        .setTimestamp();
                    await applicant.send({ embeds: [passDm] });
                } catch (e) {}
            }

            // Welcome in Public Activation Channel
            if (welcomeChannel) {
                const welcomeEmbed = new EmbedBuilder()
                    .setTitle('🎉 انضمام مواطن جديد')
                    .setColor('#2ECC71')
                    .setDescription(`نرحب بالمواطن الجديد <@${applicantId}> بعد اجتياز مقابلة التفعيل بنجاح! 👑\nنتمنى لك أمتع الأوقات في **${guild.name}**.`)
                    .setFooter({ text: `مسؤول التفعيل: ${user.tag}` })
                    .setTimestamp();
                await welcomeChannel.send({ content: `<@${applicantId}>`, embeds: [welcomeEmbed] }).catch(() => {});
            }

            // Comprehensive Log Embed
            if (logChannel) {
                const logEmbed = new EmbedBuilder()
                    .setAuthor({
                        name: `قبول تفعيل جديد | ${applicant?.user?.tag || applicantId}`,
                        iconURL: applicant?.user?.displayAvatarURL({ dynamic: true }) ?? user.displayAvatarURL({ dynamic: true })
                    })
                    .setTitle('✅ توثيق اجتياز واعتماد تفعيل مواطن')
                    .setColor('#2ECC71')
                    .setDescription(`تم اعتماد وتفعيل المتقدم بنجاح ومنحه رتبة المواطنة الرسمية.`)
                    .addFields(
                        { name: '👤 المتقدم', value: `<@${applicantId}>\n\`${applicant?.user?.tag || applicantId}\` (\`${applicantId}\`)`, inline: true },
                        { name: '👮 مسؤول التفعيل', value: `<@${user.id}>\n\`${user.tag}\` (\`${user.id}\`)`, inline: true },
                        { name: '🔊 روم المقابلة', value: voiceRoom ? `<#${voiceRoom.id}>\n\`${voiceRoom.name}\`` : '`غير محدد`', inline: true },
                        { name: '📊 النتيجة والتقييم', value: `\`${mistakes} / 6\` أخطاء\n(اجتياز بنجاح ✅)`, inline: true },
                        { name: '🔢 حالة المحاولة', value: `\`محاولة ناجحة\``, inline: true },
                        { name: '🎭 الرتب المحدثة', value: `➕ <@&${config.PASS_ROLE_ID}>\n➖ رتب الانتظار والزوار`, inline: true },
                        { name: '📋 ملاحظات المقابلة', value: reason || 'لا توجد ملاحظات إضافية', inline: false }
                    )
                    .setFooter({ text: `${guild.name} • سجل التفعيل الصوتي`, iconURL: guild.iconURL({ dynamic: true }) ?? undefined })
                    .setTimestamp();
                await logChannel.send({ embeds: [logEmbed] }).catch(() => {});
            }

            // Award Staff Points
            const passPts = pointsConfig.POINTS_SYSTEM?.ACTIVATION_PASS || 3;
            await addPoints(user.id, passPts, {
                client,
                guildId: guild.id,
                actorId: user.id,
                reason: `اجتياز تفعيل صوتي للمتقدم (<@${applicantId}>)`
            }).catch(() => {});

            // Update in-room controller to disable/remove decision buttons
            await updateInRoomControllerAfterAction(guild, user, applicantId, 'pass', { mistakes, reason });

            await updateActivationBoard(client);
            return interaction.editReply({ content: `✅ **تم اعتماد نتيجة التفعيل بالنجاح والقبول!**\nعدد الأخطاء: \`${mistakes}/6\` وتم منح رتبة المواطنة للعضو <@${applicantId}> بنجاح.` });

        } else {
            // ❌ FAIL SCENARIO (>= 4 Mistakes)
            const updatedRecord = updateUserRecord(applicantId, current => {
                const newAttempts = (current.attempts || 0) + 1;
                return {
                    ...current,
                    attempts: newAttempts,
                    lastFailedAt: Date.now(),
                    cooldownUntil: Date.now() + (24 * 3600 * 1000), // 24 hours cooldown
                    blacklisted: newAttempts >= 3,
                    history: [...(current.history || []), { type: 'fail', mistakes, reason, admin: user.id, date: new Date().toISOString() }]
                };
            });

            const currentAttempt = updatedRecord.attempts;
            const isFinalFail = currentAttempt >= 3;

            if (applicant) {
                // Remove ready and reactivate-waiting roles
                if (config.READY_ROLE_ID && applicant.roles.cache.has(config.READY_ROLE_ID)) {
                    await applicant.roles.remove(config.READY_ROLE_ID).catch(() => {});
                }
                if (config.REACTIVATE_WAITING_ROLE_ID && applicant.roles.cache.has(config.REACTIVATE_WAITING_ROLE_ID)) {
                    await applicant.roles.remove(config.REACTIVATE_WAITING_ROLE_ID).catch(() => {});
                }

                if (!isFinalFail) {
                    // Attempt 1 or 2: Grant 'مستحق لإعادة المقابلة'
                    if (config.REACTIVATE_ELIGIBLE_ROLE_ID) {
                        await applicant.roles.add(config.REACTIVATE_ELIGIBLE_ROLE_ID).catch(() => {});
                    }

                    // Send Reject DM with attempt count
                    try {
                        const failDm = new EmbedBuilder()
                            .setTitle(`❌ لم تجتز مقابلة التفعيل (الفرصة ${currentAttempt} من أصل 3)`)
                            .setColor('#E74C3C')
                            .setDescription(
                                `نأسف لإبلاغك بأنه لم يتم قبولك في المقابلة لتجاوزك الحد المسموح للأخطاء.\n\n` +
                                `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n` +
                                `📊 **النتيجة:** \`${mistakes} / 6\` أخطاء\n` +
                                `📋 **سبب الرسوب / الملاحظات:** ${reason}\n` +
                                `🔢 **الفرص المستهلكة:** \`${currentAttempt} / 3 فرص\`\n` +
                                `⏳ **فترة الانتظار (الكولداون):** 24 ساعة\n\n` +
                                `⚠️ تبقى لك **${3 - currentAttempt} فرصة** لإعادة الاختبار. بعد مرور 24 ساعة، توجه إلى <#YOUR_DISCORD_ID> واضغط على زر **[ ⏱️ طلب إعادة تفعيل ]**.`
                            )
                            .setFooter({ text: guild.name, iconURL: guild.iconURL({ dynamic: true }) ?? undefined })
                            .setTimestamp();
                        await applicant.send({ embeds: [failDm] });
                    } catch (e) {}

                } else {
                    // Attempt 3: Final Rejection / Blacklist
                    if (config.REACTIVATE_ELIGIBLE_ROLE_ID && applicant.roles.cache.has(config.REACTIVATE_ELIGIBLE_ROLE_ID)) {
                        await applicant.roles.remove(config.REACTIVATE_ELIGIBLE_ROLE_ID).catch(() => {});
                    }
                    if (config.VISITOR_ROLE_ID && applicant.roles.cache.has(config.VISITOR_ROLE_ID)) {
                        await applicant.roles.remove(config.VISITOR_ROLE_ID).catch(() => {});
                    }

                    // Grant 'مرفوض' role
                    if (config.FAIL_ROLE_ID) {
                        await applicant.roles.add(config.FAIL_ROLE_ID).catch(() => {});
                    }

                    // Send Final Rejection DM
                    try {
                        const finalDm = new EmbedBuilder()
                            .setTitle('🚫 رفض نهائي من التفعيل')
                            .setColor('#2C3E50')
                            .setDescription(
                                `نأسف لإبلاغك بأنه تم **رفضك نهائياً من التفعيل** في **${guild.name}** لاستنفادك كافة الفرص المتاحة (3 محاولات).\n\n` +
                                `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n` +
                                `📊 **نتيجة المحاولة الأخيرة:** \`${mistakes} / 6\` أخطاء\n` +
                                `📋 **الملاحظات:** ${reason}\n\n` +
                                `لا يمكنك التقديم مجدداً على التفعيل.`
                            )
                            .setFooter({ text: guild.name, iconURL: guild.iconURL({ dynamic: true }) ?? undefined })
                            .setTimestamp();
                        await applicant.send({ embeds: [finalDm] });
                    } catch (e) {}
                }

                // Disconnect or move applicant from voice
                if (applicant.voice?.channel) {
                    await applicant.voice.disconnect('لم يجتز مقابلة التفعيل').catch(() => {});
                }
            }

            // Comprehensive Log Embed
            if (logChannel) {
                const logEmbed = new EmbedBuilder()
                    .setAuthor({
                        name: isFinalFail ? `رسوب نهائي واستنفاد فرص | ${applicant?.user?.tag || applicantId}` : `رسوب في مقابلة التفعيل | ${applicant?.user?.tag || applicantId}`,
                        iconURL: applicant?.user?.displayAvatarURL({ dynamic: true }) ?? user.displayAvatarURL({ dynamic: true })
                    })
                    .setTitle(isFinalFail ? '🚫 توثيق رسوب نهائي (استنفاد 3 فرص)' : `❌ توثيق عدم اجتياز المقابلة (المحاولة ${currentAttempt}/3)`)
                    .setColor(isFinalFail ? '#2C3E50' : '#E74C3C')
                    .setDescription(isFinalFail 
                        ? `استنفد المتقدم كافة فرص التفعيل المتاحة (3 محاولات) وتم حظره من التقديم.` 
                        : `لم يجتز المتقدم المقابلة لتجاوزه الحد المسموح للأخطاء وتم تطبيق كولداون 24 ساعة.`)
                    .addFields(
                        { name: '👤 المتقدم', value: `<@${applicantId}>\n\`${applicant?.user?.tag || applicantId}\` (\`${applicantId}\`)`, inline: true },
                        { name: '👮 مسؤول التفعيل', value: `<@${user.id}>\n\`${user.tag}\` (\`${user.id}\`)`, inline: true },
                        { name: '🔊 روم المقابلة', value: voiceRoom ? `<#${voiceRoom.id}>\n\`${voiceRoom.name}\`` : '`غير محدد`', inline: true },
                        { name: '📊 النتيجة والتقييم', value: `\`${mistakes} / 6\` أخطاء\n(رسوب ❌)`, inline: true },
                        { name: '🔢 رقم المحاولة والفرص', value: `\`الفرصة ${currentAttempt} من أصل 3\`\n(المتبقي: \`${Math.max(0, 3 - currentAttempt)}\` فرص)`, inline: true },
                        { name: '⏳ مهلة الكولداون', value: isFinalFail ? '`مرفوض نهائياً`' : '`24 ساعة كاملة`', inline: true },
                        { name: '🎭 الرتب المحدثة', value: isFinalFail ? `➕ <@&${config.FAIL_ROLE_ID}>` : `➕ <@&${config.REACTIVATE_ELIGIBLE_ROLE_ID}>`, inline: true },
                        { name: '📋 سبب الرسوب / الملاحظات', value: reason || 'تجاوز الحد الأقصى المسموح للأخطاء (4 فأكثر)', inline: false }
                    )
                    .setFooter({ text: `${guild.name} • سجل التفعيل الصوتي`, iconURL: guild.iconURL({ dynamic: true }) ?? undefined })
                    .setTimestamp();
                await logChannel.send({ embeds: [logEmbed] }).catch(() => {});
            }

            // Award Staff Points
            const rejectPts = pointsConfig.POINTS_SYSTEM?.ACTIVATION_REJECT || 2;
            await addPoints(user.id, rejectPts, {
                client,
                guildId: guild.id,
                actorId: user.id,
                reason: `إجراء مقابلة تفعيل (راسب - فرصة ${currentAttempt}) للمتقدم (<@${applicantId}>)`
            }).catch(() => {});

            // Update in-room controller to disable/remove decision buttons
            await updateInRoomControllerAfterAction(guild, user, applicantId, 'fail', { mistakes, reason, currentAttempt });

            await updateActivationBoard(client);

            if (isFinalFail) {
                return interaction.editReply({ content: `🚫 **تم اعتماد الرسوب النهائي.**\nالمتقدم استنفد كافة الفرص المتاحة (3/3 محاولات) وتم منحه رتبة المرفوض نهائياً.` });
            } else {
                return interaction.editReply({ content: `❌ **تم اعتماد نتيجة الرسوب.**\nالمحاولة: \`${currentAttempt}/3\` — عدد الأخطاء: \`${mistakes}/6\`.\nتم إعطاء العضو رتبة \`مستحق لإعادة المقابلة\` وتطبيق كولداون 24 ساعة.` });
            }
        }
    }

    // B. Handle Blacklist Modal
    if (customId.startsWith('act_blacklist_modal_')) {
        const applicantId = customId.replace('act_blacklist_modal_', '');
        const reason = interaction.fields.getTextInputValue('bl_reason');

        await interaction.deferReply({ ephemeral: true });

        updateUserRecord(applicantId, current => ({
            ...current,
            blacklisted: true,
            history: [...(current.history || []), { type: 'blacklist', reason, admin: user.id, date: new Date().toISOString() }]
        }));

        const applicant = await guild.members.fetch(applicantId).catch(() => null);
        const logChannel = guild.channels.cache.get(config.ACTIVATION_LOG_CHANNEL_ID);

        if (applicant) {
            if (config.ACTIVATION_BLACKLIST_ROLE_ID) {
                await applicant.roles.add(config.ACTIVATION_BLACKLIST_ROLE_ID).catch(() => {});
            }

            const rolesToRemove = [
                config.VISITOR_ROLE_ID,
                config.READY_ROLE_ID,
                config.FAIL_ROLE_ID,
                config.REACTIVATE_ELIGIBLE_ROLE_ID,
                config.REACTIVATE_WAITING_ROLE_ID,
                config.PASS_ROLE_ID
            ].filter(Boolean);

            for (const rid of rolesToRemove) {
                if (applicant.roles.cache.has(rid)) {
                    await applicant.roles.remove(rid).catch(() => {});
                }
            }

            try {
                const blDm = new EmbedBuilder()
                    .setTitle('🚫 حظر نهائي من التفعيل')
                    .setColor('#2C3E50')
                    .setDescription(
                        config.MESSAGES.ACTIVATION_BLACKLISTED_DESC
                            .replace('{REASON}', reason)
                    )
                    .setFooter({ text: guild.name, iconURL: guild.iconURL({ dynamic: true }) ?? undefined })
                    .setTimestamp();
                await applicant.send({ embeds: [blDm] });
            } catch (e) {}

            if (applicant.voice?.channel) {
                await applicant.voice.disconnect('بلاك ليست تفعيل').catch(() => {});
            }
        }

        // Comprehensive Blacklist Log
        if (logChannel) {
            const blLog = new EmbedBuilder()
                .setAuthor({
                    name: `حظر نهائي من التفعيل | ${applicant?.user?.tag || applicantId}`,
                    iconURL: applicant?.user?.displayAvatarURL({ dynamic: true }) ?? user.displayAvatarURL({ dynamic: true })
                })
                .setTitle('🚫 توثيق إدراج في القائمة السوداء للتفعيل (Blacklist)')
                .setColor('#2C3E50')
                .setDescription(`تم إدراج العضو في البلاك ليست وسحب كافة صلاحيات ورتب التفعيل منه نهائياً.`)
                .addFields(
                    { name: '👤 العضو المحظور', value: `<@${applicantId}>\n\`${applicant?.user?.tag || applicantId}\` (\`${applicantId}\`)`, inline: true },
                    { name: '👮 مسؤول التفعيل', value: `<@${user.id}>\n\`${user.tag}\` (\`${user.id}\`)`, inline: true },
                    { name: '🔊 روم المقابلة', value: voiceRoom ? `<#${voiceRoom.id}>\n\`${voiceRoom.name}\`` : '`غير محدد`', inline: true },
                    { name: '🚫 الحالة', value: '`بلاك ليست دائم`', inline: true },
                    { name: '🎭 الرتبة الممنوحة', value: `<@&${config.ACTIVATION_BLACKLIST_ROLE_ID}>`, inline: true },
                    { name: '📋 سبب الحظر النهائي', value: reason || 'مخالفة شروط وأنظمة التفعيل', inline: false }
                )
                .setFooter({ text: `${guild.name} • سجل التفعيل الصوتي`, iconURL: guild.iconURL({ dynamic: true }) ?? undefined })
                .setTimestamp();
            await logChannel.send({ embeds: [blLog] }).catch(() => {});
        }

        // Update in-room controller to disable/remove decision buttons
        await updateInRoomControllerAfterAction(guild, user, applicantId, 'blacklist', { reason });

        await updateActivationBoard(client);
        return interaction.editReply({ content: `🚫 **تم إدراج العضو <@${applicantId}> في القائمة السوداء للتفعيل بنجاح.**` });
    }
}

// ─────────────────────────────────────────────────────────────────────────────
// 🚀 7. Dedicated Panel Deployment Functions
// ─────────────────────────────────────────────────────────────────────────────
async function deploySchedulePanel(channel, guild) {
    if (!channel || !channel.isTextBased()) throw new Error('القناة المحددة غير صحيحة أو غير نصية.');
    const scheduleEmbed = new EmbedBuilder()
        .setAuthor({
            name: `${guild.name} | إدارة قسم التفعيل`,
            iconURL: guild.client.user.displayAvatarURL({ dynamic: true })
        })
        .setTitle('⏰ أوقات وضوابط مقابلة التفعيل الرسمية')
        .setColor('#5C623C')
        .setDescription(
            `مرحباً بكم في **${guild.name}**.\n` +
            `نرحب بجميع الوافدين الجدد ونسعى لتوفير بيئة رول بلاي واقعية وممتعة للجميع.\n\n` +
            `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n` +
            `### 📅 مواعيد وساعات التفعيل اليومية:\n` +
            `> 🟢 **الفترة الأولى (المسائية):** من الساعة **4:00 عصراً** حتى **8:00 مساءً**\n` +
            `> 🟢 **الفترة الثانية (الليلية):** من الساعة **9:30 مساءً** حتى **1:30 فجراً**\n\n` +
            `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n` +
            `### 📋 شروط وضوابط اجتياز المقابلة الصوتية:\n` +
            `1. **توفر مايكروفون سليم وواضح** بدون تشويش أو أصوات خلفية مزعجة.\n` +
            `2. **قراءة وفهم قوانين السيرفر العامة** وقوانين الحياة الواقعية (Roleplay).\n` +
            `3. **الالتزام بالاحترام والهدوء** أثناء المقابلة وعدم مقاطعة مسؤول التفعيل.\n` +
            `4. **يتم طرح 6 أسئلة معتمدة**، والحد الأقصى المسموح للنجاح هو **3 أخطاء فقط** (4 أخطاء = رسوب).\n` +
            `5. **يمتلك المتقدم 3 فرص استحقاق كحد أقصى** للمقابلة، مع كولداون **24 ساعة** بين كل محاولة.\n` +
            `6. عند الرسوب في المحاولة الثالثة، يُعتبر المتقدم مرفوضاً نهائياً من التفعيل.\n\n` +
            `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n` +
            `> 💡 **للبدء:** توجه إلى روم <#YOUR_DISCORD_ID> واضغط على زر **[ 🎧 طلب تفعيل ]** ثم ادخل روم الانتظار الصوتي <#YOUR_DISCORD_ID>.`
        )
        .setFooter({ text: `${guild.name} • قسم التفعيل والوايت ليست` })
        .setTimestamp();

    const oldMsgs = await channel.messages.fetch({ limit: 10 }).catch(() => null);
    const botMsgs = oldMsgs?.filter(m => m.author.id === guild.client.user.id && m.embeds.length > 0 && m.embeds[0].title?.includes('أوقات وضوابط'));
    if (botMsgs && botMsgs.size > 0) {
        await botMsgs.first().edit({ embeds: [scheduleEmbed] });
    } else {
        await channel.send({ embeds: [scheduleEmbed] });
    }
}

async function deployQuestionsPanel(channel, guild) {
    if (!channel || !channel.isTextBased()) throw new Error('القناة المحددة غير صحيحة أو غير نصية.');
    const guideEmbed = new EmbedBuilder()
        .setAuthor({
            name: 'دليل بنك الأسئلة المعتمدة | مسؤول التفعيل',
            iconURL: guild.client.user.displayAvatarURL({ dynamic: true })
        })
        .setTitle('📚 معايير وبنك أسئلة مقابلات التفعيل (6 أسئلة)')
        .setColor('#2ECC71')
        .setDescription(
            `إلى جميع مسؤولي التفعيل المعتمدين في **${guild.name}**، يرجى الالتزام بالمعايير التالية أثناء المقابلات:\n\n` +
            `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n` +
            `### 🎯 توزيع الأسئلة الـ 6:\n` +
            `* **السؤال 1 (مفاهيم أساسية):** ما هو الرول بلاي (Roleplay)؟ وما معنى كسر الشخصية (OOC/Out of Character)؟\n` +
            `* **السؤال 2 (قوانين القتل والاعتداء):** ما هو الفرق بين RDM (القتل العشوائي) و VDM (الصدم العشوائي)؟\n` +
            `* **السؤال 3 (قوانين الخوف وتقدير الحياة):** ما هو قانون FearRP (تقدير الحياة)؟ وأعطِ مثالاً حياً عليه.\n` +
            `* **السؤال 4 (المناطق الآمنة):** اذكر 3 مناطق آمنة (Safe Zones) وما هي الأفعال الممنوعة داخلها؟\n` +
            `* **السؤال 5 (السرقة والسطو):** متى يحق لك سرقة شخص أو خطفه؟ وما هي الشروط اللازمة؟\n` +
            `* **السؤال 6 (سيناريو واقعي):** إذا وقفت عليك عصابة مسلحة 3 أشخاص وأنت بمفردك، ماذا تفعل؟\n\n` +
            `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n` +
            `### ⚙️ نظام تسجيل النتيجة بالبوت:\n` +
            `* اضغط على زر **[ 📝 تقييم نتيجة المقابلة ]** في شات روم التفعيل.\n` +
            `* اكتب عدد الأخطاء من **0 إلى 6**.\n` +
            `* **أقل من 4 أخطاء:** البوت يفعله ويمنحه رتبة المواطنة فوراً ✅.\n` +
            `* **4 أخطاء فأكثر:** البوت يرفضه ويسجل المحاولة، وإذا كانت المحاولة الثالثة يتم رفضه نهائياً ❌.`
        )
        .setFooter({ text: 'إدارة شؤون التفعيل • سري للإداريين' })
        .setTimestamp();

    const oldMsgs = await channel.messages.fetch({ limit: 10 }).catch(() => null);
    const botMsgs = oldMsgs?.filter(m => m.author.id === guild.client.user.id && m.embeds.length > 0 && m.embeds[0].title?.includes('معايير وبنك أسئلة'));
    if (botMsgs && botMsgs.size > 0) {
        await botMsgs.first().edit({ embeds: [guideEmbed] });
    } else {
        await channel.send({ embeds: [guideEmbed] });
    }
}

module.exports = {
    handleActivationButton,
    handleActivationModal,
    handleVoiceActivationButton: handleActivationButton,
    handleVoiceActivationModal: handleActivationModal,
    updateActivationBoard,
    pullNextMember,
    deployApplyPanel,
    deploySchedulePanel,
    deployQuestionsPanel
};
