const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, ChannelType, PermissionFlagsBits } = require('discord.js');
const config = require('../config/config.js');

function buildServerStatusPayload(guild, client) {
    const statusConfig = config.SERVER_STATUS_EMBED || {};
    const title = statusConfig.TITLE || 'The Server is Now Live!';
    const color = statusConfig.COLOR || '#5C623C';
    const descAr = statusConfig.DESCRIPTION_AR || 'مرحباً بك في سيرفر Discord RP Suite انضم إلى مجتمع متميز مليء بالمغامرات والتجارب الممتعة، اضغط على الزر أدناه للانضمام الآن!';
    const descEn = statusConfig.DESCRIPTION_EN || 'To join, simply click the button below and be part of an exciting community filled with great adventures and fun moments !';
    const footerText = statusConfig.FOOTER || 'Discord RP Suite © All Rights Reserved';
    const serverName = config.SERVER_NAME || guild?.name || 'Discord RP Suite';
    const serverIcon = guild?.iconURL({ dynamic: true, size: 256 }) || client?.user?.displayAvatarURL({ dynamic: true, size: 256 });

    const embed = new EmbedBuilder()
        .setAuthor({
            name: serverName,
            iconURL: serverIcon
        })
        .setTitle(title)
        .setDescription(`${descAr}\n\n> ${descEn}`)
        .setColor(color)
        .setThumbnail(serverIcon)
        .setFooter({
            text: footerText,
            iconURL: serverIcon
        })
        .setTimestamp();

    const buttons = (statusConfig.BUTTONS || []).map(btn => {
        const button = new ButtonBuilder()
            .setLabel(btn.label)
            .setStyle(ButtonStyle.Link)
            .setURL(btn.url);

        if (btn.emoji) {
            try {
                button.setEmoji(btn.emoji);
            } catch (e) {}
        }
        return button;
    });

    const rows = [];
    for (let i = 0; i < buttons.length; i += 5) {
        rows.push(new ActionRowBuilder().addComponents(buttons.slice(i, i + 5)));
    }

    return {
        content: statusConfig.MENTION || '@everyone',
        embeds: [embed],
        components: rows
    };
}

async function sendServerStatusEmbed(client, options = {}) {
    const statusConfig = config.SERVER_STATUS_EMBED || {};
    if (!statusConfig.ENABLED && !options.force) {
        return { success: false, message: 'نظام ستاتس السيرفر معطل في الإعدادات.' };
    }

    const channelId = options.channelId || statusConfig.CHANNEL_ID;
    if (!channelId) {
        return { success: false, message: 'لم يتم تحديد آيدي روم ستاتس السيرفر.' };
    }

    const channel = client.channels.cache.get(channelId) || await client.channels.fetch(channelId).catch(() => null);
    if (!channel || !channel.isTextBased()) {
        return { success: false, message: 'الروم المحدد غير موجود أو ليس روماً نصياً.' };
    }

    const payload = buildServerStatusPayload(channel.guild, client);

    try {
        if (!options.forceNew) {
            // البحث عن رسالة سابقة لتعديلها (Smart Update)
            const messages = await channel.messages.fetch({ limit: 25 }).catch(() => null);
            const existingMessage = messages?.find(m => 
                m.author.id === client.user.id && 
                m.embeds.length > 0 && 
                m.embeds[0].title === (statusConfig.TITLE || 'The Server is Now Live!')
            );

            if (existingMessage) {
                await existingMessage.edit({
                    embeds: payload.embeds,
                    components: payload.components
                });
                console.log(`✅ [SERVER STATUS] Smart updated status message in #${channel.name}`);
                return { success: true, message: `تم تحديث رسالة الستاتس بنجاح في <#${channel.id}>.`, updated: true };
            }
        }

        // إرسال رسالة جديدة
        await channel.send(payload);
        console.log(`✅ [SERVER STATUS] Sent new status message in #${channel.name}`);
        return { success: true, message: `تم إرسال إمبد ستاتس السيرفر بنجاح في <#${channel.id}>.`, sent: true };
    } catch (error) {
        console.error('[SERVER STATUS ERROR]', error);
        return { success: false, message: `حدث خطأ أثناء إرسال الستاتس: ${error.message}` };
    }
}

async function startServerStatusSystem(client) {
    const statusConfig = config.SERVER_STATUS_EMBED || {};
    if (!statusConfig.ENABLED) return;

    try {
        await sendServerStatusEmbed(client);
    } catch (e) {
        console.error('[SERVER STATUS INIT ERROR]', e);
    }
}

module.exports = {
    buildServerStatusPayload,
    sendServerStatusEmbed,
    startServerStatusSystem
};
