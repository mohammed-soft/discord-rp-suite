const { EmbedBuilder } = require('discord.js');
const config = require('../config/config.js');

/**
 * إنشاء إمبد أساسي مع التنسيق الموحد
 */
function createBaseEmbed(options = {}) {
    const {
        title = '',
        description = '',
        color = config.COLORS?.PRIMARY || '#5C623C',
        author = null,
        footer = null,
        timestamp = true,
        thumbnail = null,
        image = null
    } = options;

    const embed = new EmbedBuilder()
        .setTitle(title)
        .setDescription(description)
        .setColor(color);

    if (author) {
        embed.setAuthor(author);
    }

    if (footer) {
        embed.setFooter(footer);
    }

    if (timestamp) {
        embed.setTimestamp();
    }

    if (thumbnail) {
        embed.setThumbnail(thumbnail);
    }

    if (image) {
        embed.setImage(image);
    }

    return embed;
}

/**
 * إنشاء إمبد نجاح
 */
function createSuccessEmbed(options = {}) {
    return createBaseEmbed({
        ...options,
        color: config.COLORS?.SUCCESS || '#2ECC71'
    });
}

/**
 * إنشاء إمبد خطأ
 */
function createErrorEmbed(options = {}) {
    return createBaseEmbed({
        ...options,
        color: config.COLORS?.ERROR || '#E74C3C'
    });
}

/**
 * إنشاء إمبد تحذير
 */
function createWarningEmbed(options = {}) {
    return createBaseEmbed({
        ...options,
        color: config.COLORS?.WARNING || '#F1C40F'
    });
}

/**
 * إنشاء إمبد معلومات
 */
function createInfoEmbed(options = {}) {
    return createBaseEmbed({
        ...options,
        color: config.COLORS?.INFO || '#3498DB'
    });
}

/**
 * تقييد النص لطول معين
 */
function limitText(text, maxLength = 1024) {
    if (!text) return '';
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength - 3) + '...';
}

/**
 * تنسيق التاريخ
 */
function formatDate(date, format = 'f') {
    const timestamp = Math.floor(date.getTime() / 1000);
    return `<t:${timestamp}:${format}>`;
}

/**
 * الحصول على أيقونة المستخدم
 */
function getUserAvatar(user, options = {}) {
    const { dynamic = true, size = 128 } = options;
    return user.displayAvatarURL({ dynamic, size });
}

function primaryEmbedColor() {
    return config.COLORS?.PRIMARY || '#5C623C';
}

function applyRankEmojiToEmbed(embed, rankEmoji, rankName) {
    if (!rankEmoji) {
        embed.setTitle(rankName);
        return;
    }
    embed.setTitle(`${rankEmoji}  ${rankName}`);
}

module.exports = {
    createBaseEmbed,
    createSuccessEmbed,
    createErrorEmbed,
    createWarningEmbed,
    createInfoEmbed,
    limitText,
    formatDate,
    getUserAvatar,
    primaryEmbedColor,
    applyRankEmojiToEmbed
};