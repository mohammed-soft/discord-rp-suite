const { ModalBuilder, TextInputBuilder, TextInputStyle, ActionRowBuilder, EmbedBuilder, ButtonBuilder, ButtonStyle, ChannelType } = require('discord.js');
const fs = require('fs');
const path = require('path');
const channelsConfig = require('../config/channels.config.js');
const config = require('../config/config.js');
const { getPool } = require('../database/initDatabase');

const suggestionsFilePath = path.join(__dirname, '..', '..', 'data', 'suggestions.json');

function loadSuggestions() {
    try {
        if (!fs.existsSync(suggestionsFilePath)) {
            const dir = path.dirname(suggestionsFilePath);
            if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
            fs.writeFileSync(suggestionsFilePath, JSON.stringify([]));
            return [];
        }
        return JSON.parse(fs.readFileSync(suggestionsFilePath, 'utf8'));
    } catch (e) {
        return [];
    }
}

function saveSuggestions(data) {
    try {
        const dir = path.dirname(suggestionsFilePath);
        if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
        fs.writeFileSync(suggestionsFilePath, JSON.stringify(data, null, 2));
    } catch (e) {}
}

/**
 * إنشاء وإرسال لوحة الاقتراحات في القناة (مطابقة تماماً للبوت القديم)
 */
async function createSuggestionsPanel(channel) {
    if (!channel) return;
    try {
        const msgs = await channel.messages.fetch({ limit: 15 }).catch(() => null);
        if (msgs) {
            const botPanels = msgs.filter(m => {
                if (m.author.id !== channel.client.user.id) return false;
                const emb = m.embeds[0];
                return emb && (emb.title?.includes('اقتراح') || emb.description?.includes('اقتراح'));
            });
            if (botPanels.size > 0) {
                // If duplicates exist, remove extra ones and keep only the first/oldest one
                if (botPanels.size > 1) {
                    const sorted = [...botPanels.values()].sort((a, b) => a.createdTimestamp - b.createdTimestamp);
                    for (let i = 1; i < sorted.length; i++) {
                        await sorted[i].delete().catch(() => {});
                    }
                }
                return; // Static panel: already exists, do not send new
            }
        }
    } catch(e) {}

    const guild = channel.guild;
    const color = config.COLORS?.SUGGESTION || '#3498db';

    const embed = new EmbedBuilder()
        .setColor(color)
        .setTitle(config.SUGGESTIONS?.MESSAGES?.PANEL_TITLE || '💡 لوحة الاقتراحات')
        .setDescription(config.SUGGESTIONS?.MESSAGES?.PANEL_DESCRIPTION || 'اضغط الزر أدناه لتقديم اقتراحك.')
        .setThumbnail(guild.iconURL({ size: 256 }) || null)
        .setFooter({ text: `${guild.name || 'Discord RP Suite'} • نظام الاقتراحات` })
        .setTimestamp();

    const row = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
            .setCustomId('suggest_btn')
            .setLabel(config.SUGGESTIONS?.MESSAGES?.BUTTON_LABEL || '💡 تقديم اقتراح')
            .setStyle(ButtonStyle.Primary)
    );

    await channel.send({ embeds: [embed], components: [row] });
}

/**
 * معالجة الضغط على زر تقديم اقتراح وفتح المودال
 */
async function handleSuggestButton(interaction) {
    try {
        const modal = new ModalBuilder()
            .setCustomId('suggest_modal')
            .setTitle(config.SUGGESTIONS?.MESSAGES?.MODAL_TITLE || '💡 تقديم اقتراح جديد');

        const input = new TextInputBuilder()
            .setCustomId('suggestion_text')
            .setLabel(config.SUGGESTIONS?.MESSAGES?.MODAL_LABEL || 'اكتب اقتراحك هنا')
            .setStyle(TextInputStyle.Paragraph)
            .setPlaceholder(config.SUGGESTIONS?.MESSAGES?.MODAL_PLACEHOLDER || 'اكتب تفاصيل اقتراحك...')
            .setRequired(true)
            .setMinLength(1)
            .setMaxLength(2000);

        const row = new ActionRowBuilder().addComponents(input);
        modal.addComponents(row);

        await interaction.showModal(modal);
    } catch (err) {
        console.error('[SUGGEST BUTTON ERROR]', err);
    }
}

/**
 * معالجة إرسال مودال الاقتراح ونشره مع الرياكشنات والريد
 */
async function handleSuggestModal(interaction) {
    try {
        await interaction.deferReply({ ephemeral: true });

        const suggestionText = interaction.fields.getTextInputValue('suggestion_text');
        const channel = interaction.channel;
        const color = config.COLORS?.SUGGESTION || '#3498db';

        const embed = new EmbedBuilder()
            .setColor(color)
            .setAuthor({
                name: interaction.user.username,
                iconURL: interaction.user.displayAvatarURL({ size: 256 })
            })
            .setTitle('💡 اقتراح جديد')
            .setDescription(suggestionText)
            .addFields(
                {
                    name: '👤 مقدم الاقتراح',
                    value: `<@${interaction.user.id}>`,
                    inline: true
                },
                {
                    name: '📅 التاريخ',
                    value: `<t:${Math.floor(Date.now() / 1000)}:F>`,
                    inline: true
                }
            )
            .setFooter({ text: `${interaction.guild?.name || 'Discord RP Suite'} • نظام الاقتراحات` })
            .setTimestamp();

        const msg = await channel.send({
            content: `**الاقتراح مقدم من:** <@${interaction.user.id}>`,
            embeds: [embed]
        });

        // إضافة رياكشنات التصويت
        await msg.react('👍').catch(() => {});
        await msg.react('👎').catch(() => {});

        // إنشاء Thread للنقاش إن أمكن
        let thread = null;
        if (channel.type === ChannelType.GuildText || channel.type === ChannelType.GuildAnnouncement) {
            try {
                const threadName = (config.SUGGESTIONS?.MESSAGES?.THREAD_NAME || '💬・اقتراح {username}')
                    .replace('{username}', interaction.user.username);
                thread = await msg.startThread({
                    name: threadName,
                    autoArchiveDuration: 1440
                });
            } catch (e) {}
        }

        // حفظ الاقتراح محلياً
        const allSuggestions = loadSuggestions();
        allSuggestions.push({
            userId: interaction.user.id,
            username: interaction.user.username,
            text: suggestionText,
            messageId: msg.id,
            threadId: thread ? thread.id : null,
            channelId: channel.id,
            createdAt: Date.now()
        });
        saveSuggestions(allSuggestions);

        // حفظ في قاعدة البيانات إن كانت متاحة
        try {
            const pool = getPool();
            if (pool) {
                await pool.query(
                    `INSERT INTO suggestions (user_id, username, suggestion_text, message_id, thread_id, channel_id)
                     VALUES (?, ?, ?, ?, ?, ?)`,
                    [interaction.user.id, interaction.user.username, suggestionText, msg.id, thread ? thread.id : null, channel.id]
                );
            }
        } catch (e) {}

        const successMsg = config.SUGGESTIONS?.MESSAGES?.SUCCESS || '✅ تم إرسال اقتراحك بنجاح! شكرًا لمشاركتك.';
        await interaction.editReply({ content: successMsg });

    } catch (err) {
        console.error('[SUGGEST MODAL ERROR]', err);
        await interaction.editReply({ content: '❌ حدث خطأ أثناء إرسال اقتراحك. يرجى المحاولة مرة أخرى.' }).catch(() => {});
    }
}

module.exports = {
    createSuggestionsPanel,
    handleSuggestButton,
    handleSuggestModal,
    handleSuggestionButton: handleSuggestButton,
    handleSuggestionModal: handleSuggestModal
};
