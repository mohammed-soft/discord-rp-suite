const cron = require('node-cron');
const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, ChannelSelectMenuBuilder, ChannelType, MessageFlags } = require('discord.js');
const fs = require('fs');
const path = require('path');

const configFilePath = path.join(__dirname, '..', 'config', 'announcements.config.js');

function getAnnConfig() {
    delete require.cache[require.resolve(configFilePath)];
    return require(configFilePath);
}

function updateAnnConfigFile(updater) {
    try {
        let raw = fs.readFileSync(configFilePath, 'utf8');
        raw = updater(raw);
        fs.writeFileSync(configFilePath, raw, 'utf8');
        return true;
    } catch (err) {
        console.error('Failed to update announcements.config.js:', err);
        return false;
    }
}

let autoOpenCronTasks = [];
let autoOpenState = {
    running: false,
    channelId: null,
    times: [],
    lastRun: null,
    lastType: null
};

// Clean up previous announcement messages in channel
async function deletePreviousAnnouncements(channel, client) {
    try {
        const messages = await channel.messages.fetch({ limit: 25 }).catch(() => null);
        if (!messages) return;
        const toDelete = messages.filter(m => {
            if (m.author.id !== client.user.id) return false;
            if (m.content && m.content.includes('@everyone')) return true;
            if (m.embeds && m.embeds.some(e => {
                const t = e.title || '';
                return t.includes('The Server is') || t.includes('Live') || t.includes('Closed') || t.includes('السيرفر');
            })) return true;
            return false;
        });

        for (const [_, msg] of toDelete) {
            await msg.delete().catch(() => {});
        }
    } catch (err) {
        console.error('Error deleting previous announcements:', err);
    }
}

// Builds the payload for Open or Closed announcement
function buildAnnouncementPayload(guild, client, isClosed = false, customMessage = null) {
    const aConfig = getAnnConfig().ANNOUNCEMENTS || {};
    const statusConfig = require('../config/config.js').SERVER_STATUS_EMBED || {};
    const data = isClosed ? (aConfig.DEFAULT_CLOSE_ANNOUNCEMENT || {}) : (aConfig.DEFAULT_OPEN_ANNOUNCEMENT || {});

    const title = data.TITLE || (isClosed ? 'The Server is Now Closed!' : 'The Server is Now Live!');
    const color = data.COLOR || (isClosed ? '#8B0000' : '#5C623C');
    const descAr = data.MESSAGE_AR || (isClosed ? '**تم إغلاق السيرفر حالياً. شكراً لتواجدكم ونراكم قريباً!**' : '**مرحباً بك في سيرفر Discord RP Suite اضغط على الزر أدناه للانضمام الآن!**');
    const descEn = data.MESSAGE_EN || (isClosed ? '**The server is currently closed. Thank you and see you soon!**' : '**To join, simply click the button below!**');

    let description = '';
    if (isClosed) {
        if (customMessage) {
            description = customMessage;
        } else {
            description = data.MESSAGE_AR || '**تم إغلاق سيرفر Discord RP Suite حالياً.**';
        }
    } else {
        if (customMessage) {
            description = `${customMessage}\n\n${descAr}\n\n> ${descEn}`;
        } else {
            description = `${descAr}\n\n> ${descEn}`;
        }
    }
    const serverName = guild?.name || 'Discord RP Suite';
    const serverIcon = guild?.iconURL({ dynamic: true, size: 256 }) || client?.user?.displayAvatarURL({ dynamic: true, size: 256 });

    const embed = new EmbedBuilder()
        .setAuthor({ name: serverName, iconURL: serverIcon })
        .setTitle(title)
        .setDescription(description)
        .setColor(color)
        .setThumbnail(serverIcon)
        .setFooter({ text: `${serverName} © All Rights Reserved`, iconURL: serverIcon })
        .setTimestamp();

    const buttonsData = isClosed ? [
        { label: 'Website', url: 'https://example.com/store' },
        { label: 'Discord', url: 'https://discord.gg/YOUR_INVITE_CODE' }
    ] : (statusConfig.BUTTONS || [
        { label: 'Join Server', url: 'https://cfx.re/join/YOUR_SERVER_CODE' },
        { label: 'Website', url: 'https://example.com/store' },
        { label: 'Queue', url: 'https://cfx.re/join/YOUR_SERVER_CODE' }
    ]);

    const buttons = buttonsData.map(btn => {
        const b = new ButtonBuilder().setLabel(btn.label).setStyle(ButtonStyle.Link).setURL(btn.url);
        if (btn.emoji) { try { b.setEmoji(btn.emoji); } catch (e) {} }
        return b;
    });

    const row = new ActionRowBuilder().addComponents(buttons.slice(0, 5));

    return {
        content: data.MENTION || '@everyone',
        embeds: [embed],
        components: [row]
    };
}

// Sends announcement and deletes previous old messages
async function sendServerAnnouncement(client, channelId = null, isClosed = false, customMessage = null) {
    const aConfig = getAnnConfig().ANNOUNCEMENTS || {};
    const targetId = channelId || aConfig.DEFAULT_CHANNEL_ID;
    if (!targetId) {
        return { success: false, message: 'لم يتم تحديد قناة لإرسال الإعلان.' };
    }

    const channel = client.channels.cache.get(targetId) || await client.channels.fetch(targetId).catch(() => null);
    if (!channel || !channel.isTextBased()) {
        return { success: false, message: 'القناة المحددة غير موجودة أو ليست نصية.' };
    }

    // 1. Delete previous announcement messages first
    await deletePreviousAnnouncements(channel, client);

    // 2. Build & send payload
    const payload = buildAnnouncementPayload(channel.guild, client, isClosed, customMessage);
    try {
        const msg = await channel.send(payload);
        autoOpenState.lastRun = new Date();
        autoOpenState.lastType = isClosed ? 'closed' : 'open';
        console.log(`📢 [ANNOUNCEMENTS] Server ${isClosed ? 'CLOSED' : 'OPEN'} announcement sent to #${channel.name}`);
        return { success: true, message: `تم إرسال إعلان ${isClosed ? 'إغلاق' : 'فتح'} السيرفر بنجاح في <#${channel.id}> (وحذف الإعلان السابق تلقائياً).`, messageId: msg.id };
    } catch (e) {
        console.error('[ANNOUNCEMENTS ERROR]', e);
        return { success: false, message: `فشل إرسال الإعلان: ${e.message}` };
    }
}

async function sendServerOpenMessage(client, channelId = null, customMessage = null) {
    return await sendServerAnnouncement(client, channelId, false, customMessage);
}

async function sendServerClosedMessage(client, channelId = null, customMessage = null) {
    return await sendServerAnnouncement(client, channelId, true, customMessage);
}

// Parse times string or array into normalized [{ hour, min, str }]
function parseTimes(input) {
    const results = [];
    if (!input) return results;

    let items = [];
    if (Array.isArray(input)) {
        items = input;
    } else if (typeof input === 'string') {
        items = input.split(/[,،\s]+/).filter(Boolean);
    } else if (typeof input === 'number') {
        items = [input];
    }

    for (const item of items) {
        if (typeof item === 'number') {
            if (item >= 0 && item <= 23) {
                results.push({ hour: item, min: 0, str: `${String(item).padStart(2, '0')}:00` });
            }
            continue;
        }
        const s = String(item).trim();
        const match = s.match(/^(\d{1,2}):(\d{2})$/);
        if (match) {
            const hour = parseInt(match[1], 10);
            const min = parseInt(match[2], 10);
            if (hour >= 0 && hour <= 23 && min >= 0 && min <= 59) {
                results.push({ hour, min, str: `${String(hour).padStart(2, '0')}:${String(min).padStart(2, '0')}` });
            }
        } else {
            const num = parseInt(s, 10);
            if (!isNaN(num) && num >= 0 && num <= 23) {
                results.push({ hour: num, min: 0, str: `${String(num).padStart(2, '0')}:00` });
            }
        }
    }
    return results;
}

// Starts auto open cron schedules
function startAutoOpen(client, channelId = null, timesInput = null, customMessage = null) {
    stopAutoOpen();

    const aConfig = getAnnConfig().ANNOUNCEMENTS || {};
    const targetCh = channelId || aConfig.DEFAULT_CHANNEL_ID;
    const timesToUse = timesInput || aConfig.AUTO_SEND?.TIMES || ['15:00', '21:00'];
    const parsed = parseTimes(timesToUse);

    if (parsed.length === 0) {
        parsed.push({ hour: 15, min: 0, str: '15:00' }, { hour: 21, min: 0, str: '21:00' });
    }

    const timesStrArray = parsed.map(p => p.str);

    parsed.forEach(t => {
        const cronExpr = `${t.min} ${t.hour} * * *`;
        const task = cron.schedule(cronExpr, async () => {
            console.log(`⏰ [AUTO OPEN] Running scheduled server open broadcast at ${t.str}...`);
            await sendServerOpenMessage(client, targetCh, customMessage);
        });
        autoOpenCronTasks.push(task);
    });

    autoOpenState = {
        running: true,
        channelId: targetCh,
        times: timesStrArray,
        lastRun: autoOpenState.lastRun || null,
        lastType: autoOpenState.lastType || null
    };

    // Persist to config
    updateAnnConfigFile(raw => {
        let c = raw.replace(/ENABLED:\s*(true|false)/, 'ENABLED: true');
        if (targetCh) {
            c = c.replace(/DEFAULT_CHANNEL_ID:\s*['"][^'"]*['"]/, `DEFAULT_CHANNEL_ID: '${targetCh}'`);
        }
        const arrJson = JSON.stringify(timesStrArray);
        c = c.replace(/TIMES:\s*\[[^\]]*\]/, `TIMES: ${arrJson}`);
        return c;
    });

    console.log(`✅ [AUTO OPEN] Scheduled auto open at [${timesStrArray.join(', ')}] in channel ${targetCh}`);
    return autoOpenState;
}

function stopAutoOpen() {
    if (autoOpenCronTasks.length > 0) {
        autoOpenCronTasks.forEach(t => t.stop());
        autoOpenCronTasks = [];
    }
    autoOpenState.running = false;

    updateAnnConfigFile(raw => {
        return raw.replace(/ENABLED:\s*true/, 'ENABLED: false');
    });

    console.log('🛑 [AUTO OPEN] Stopped all auto open schedules.');
    return autoOpenState;
}

function getAutoOpenStatus() {
    const aConfig = getAnnConfig().ANNOUNCEMENTS || {};
    if (autoOpenCronTasks.length > 0) {
        autoOpenState.running = true;
        autoOpenState.channelId = autoOpenState.channelId || aConfig.DEFAULT_CHANNEL_ID;
        autoOpenState.times = autoOpenState.times.length > 0 ? autoOpenState.times : (aConfig.AUTO_SEND?.TIMES || ['15:00', '21:00']);
    }
    return autoOpenState;
}

function initAnnouncements(client) {
    const aConfig = getAnnConfig().ANNOUNCEMENTS;
    if (!aConfig || !aConfig.ENABLED) {
        console.log('📢 [ANNOUNCEMENTS] Auto announcements are disabled in config.');
        return;
    }
    const ch = aConfig.DEFAULT_CHANNEL_ID;
    const times = aConfig.AUTO_SEND?.TIMES || ['15:00', '21:00'];
    startAutoOpen(client, ch, times);
}

// Builds the interactive dashboard embed & components
function buildOpenDashboard(guild, client) {
    const aConfig = getAnnConfig().ANNOUNCEMENTS || {};
    const status = getAutoOpenStatus();
    const isRunning = status.running;
    const currentCh = status.channelId || aConfig.DEFAULT_CHANNEL_ID;
    const timesDisplay = (status.times && status.times.length > 0) ? status.times.join(', ') : (aConfig.AUTO_SEND?.TIMES || []).join(', ') || 'غير محدد';

    const embed = new EmbedBuilder()
        .setAuthor({ name: `${guild?.name || 'Discord RP Suite'} • نظام إعلانات فتح السيرفر`, iconURL: guild?.iconURL({ dynamic: true }) || undefined })
        .setTitle('🚪 لوحة التحكم في إعلانات فتح وإغلاق السيرفر')
        .setColor(isRunning ? '#5C623C' : '#8B0000')
        .setDescription(
            'تحكم بنظام إرسال إعلانات فتح وإغلاق السيرفر وحذف الإعلانات السابقة تلقائياً وتحديد أوقات الجدولة اليومية.\n\n' +
            `> 🟢 **حالة النظام التلقائي:** ${isRunning ? '`مفعّل (شغال)` 🟢' : '`معطّل (متوقف)` 🔴'}\n` +
            `> 📢 **روم الإرسال:** ${currentCh ? `<#${currentCh}>` : '`❌ غير محدد`'}\n` +
            `> ⏰ **الأوقات المحددة للإرسال:** \`${timesDisplay}\`\n` +
            `> 🕒 **آخر إرسال:** ${status.lastRun ? `<t:${Math.floor(status.lastRun.getTime() / 1000)}:R> (${status.lastType === 'closed' ? 'إغلاق' : 'فتح'})` : '`لم يتم الإرسال بعد`'}\n` +
            `> 🗑️ **حذف الإعلان القديم:** \`تلقائي عند إرسال أي إعلان جديد\`\n\n` +
            '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━'
        )
        .setFooter({ text: 'اختر الإجراء المطلوب من الأزرار بالأسفل' })
        .setTimestamp();

    const rowControls = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
            .setCustomId('open_btn_toggle_on')
            .setLabel('تشغيل التلقائي')
            .setEmoji('🟢')
            .setStyle(ButtonStyle.Success)
            .setDisabled(isRunning),
        new ButtonBuilder()
            .setCustomId('open_btn_toggle_off')
            .setLabel('إيقاف التلقائي')
            .setEmoji('🔴')
            .setStyle(ButtonStyle.Danger)
            .setDisabled(!isRunning),
        new ButtonBuilder()
            .setCustomId('open_btn_set_times')
            .setLabel('تعديل الأوقات')
            .setEmoji('⏰')
            .setStyle(ButtonStyle.Primary),
        new ButtonBuilder()
            .setCustomId('open_btn_refresh')
            .setLabel('تحديث')
            .setEmoji('🔄')
            .setStyle(ButtonStyle.Secondary)
    );

    const rowActions = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
            .setCustomId('open_btn_send_open')
            .setLabel('إرسال إعلان الفتح الآن')
            .setEmoji('📢')
            .setStyle(ButtonStyle.Success),
        new ButtonBuilder()
            .setCustomId('open_btn_send_closed')
            .setLabel('إرسال إعلان الإغلاق الآن')
            .setEmoji('🔒')
            .setStyle(ButtonStyle.Danger)
    );

    const channelMenu = new ChannelSelectMenuBuilder()
        .setCustomId('open_select_channel')
        .setPlaceholder('📢 اختر روم إرسال الإعلانات')
        .setChannelTypes(ChannelType.GuildText, ChannelType.GuildAnnouncement);
    if (currentCh && guild?.channels?.cache?.has(currentCh)) {
        channelMenu.setDefaultChannels([currentCh]);
    }

    const rowChannel = new ActionRowBuilder().addComponents(channelMenu);

    return { embeds: [embed], components: [rowControls, rowActions, rowChannel] };
}

module.exports = {
    buildAnnouncementPayload,
    sendServerAnnouncement,
    sendServerOpenMessage,
    sendServerClosedMessage,
    parseTimes,
    startAutoOpen,
    stopAutoOpen,
    getAutoOpenStatus,
    initAnnouncements,
    buildOpenDashboard,
    updateAnnConfigFile,
    getAnnConfig
};
