const { EmbedBuilder, ChannelType, PermissionsBitField, ActionRowBuilder, ButtonBuilder, ButtonStyle, ModalBuilder, TextInputBuilder, TextInputStyle, StringSelectMenuBuilder } = require("discord.js");
const { createTranscript } = require("discord-html-transcripts");
const ticketsConfig = require("../config/tickets.config.js");
const { sendFeedbackDM } = require("./feedbackSystem");
const { saveTicketMetadata, recordActivity, bumpAdminStat } = require("../database/initDatabase");
const fs = require("fs");
const path = require("path");

const config = ticketsConfig.TICKETS;

// عداد تسلسلي
const counterFile = path.join(__dirname, "..", "..", "ticket_counter.json");
function getNextTicketNumber() {
    let data = {};
    try { if (fs.existsSync(counterFile)) data = JSON.parse(fs.readFileSync(counterFile, "utf8")); } catch(e) {}
    data.count = (data.count || 0) + 1;
    try { fs.writeFileSync(counterFile, JSON.stringify(data, null, 2)); } catch(e) {}
    return String(data.count).padStart(4, "0");
}

// بيانات التكت
function getTicketData(channel) {
    if (!channel.topic?.startsWith("ticket:")) return null;
    const parts = channel.topic.split(":");
    return { ownerId: parts[1], typeKey: parts[2], claimedBy: parts[3] || null, ticketNumber: parts[4] || "0000" };
}
function setTicketData(data) {
    return "ticket:" + data.ownerId + ":" + data.typeKey + ":" + (data.claimedBy || "") + ":" + (data.ticketNumber || "0000");
}

// فحص الصلاحيات
function canManageTicket(interaction, typeConfig, permission) {
    if ((config.GLOBAL_ADMINS || []).includes(interaction.user.id)) return true;
    if (interaction.member.permissions.has(PermissionsBitField.Flags.Administrator)) return true;
    const allowed = typeConfig?.permissions?.[permission] || [];
    return interaction.member.roles.cache.some(r => allowed.includes(r.id));
}

// جميع الرتب لها حق رؤية التكت
function getAllTicketRoles(typeConfig) {
    const perm = typeConfig?.permissions || {};
    const roles = new Set([
        ...(perm.canClaim || []),
        ...(perm.canClose || []),
        ...(perm.canTransfer || []),
        ...(perm.canPingUser || []),
        ...(perm.canManageUsers || []),
    ]);
    if (typeConfig?.supportRoleId) roles.add(typeConfig.supportRoleId);
    return [...roles].filter(Boolean);
}

// إمبد الترحيب
function buildWelcomeEmbed(user, typeConfig, ticketNumber, guild) {
    const emoji = typeConfig.emoji || "🎫";
    const label = typeConfig.label || "تذكرة";
    const botAvatar = guild.client?.user?.displayAvatarURL({ dynamic: true, size: 256 }) || user.displayAvatarURL({ dynamic: true, size: 256 });
    return new EmbedBuilder()
        .setThumbnail(botAvatar)
        .setColor(config.EMBED_COLOR || "#5C623C")
        .setDescription(
            `### 🏷️ ${label}\n` +
            `### 👋 مرحباً <@${user.id}>!\n\n` +
            `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n` +
            `✨ **شكراً لتواصلك مع ${guild.name}**\n\n` +
            `📋 **نوع التذكرة:** ${label}\n` +
            `🏷️ **رقم التذكرة:** \`ticket-${ticketNumber}\`\n\n` +
            `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n` +
            `📝 **يرجى شرح مشكلتك بالتفصيل وإرفاق:**\n` +
            `• صور توضيحية (إن وجدت)\n` +
            `• فيديوهات (إن وجدت)\n` +
            `• أي معلومات إضافية\n\n` +
            `⏱️ **سيتم الرد عليك في أقرب وقت ممكن.**`
        )
        .setFooter({ text: `Ticket: ticket-${ticketNumber} • ${new Date().toLocaleDateString('en-US')}` });
}

// أزرار التكت
function buildTicketRows(client, isClaimed = false) {
    const emojis = config.BUTTON_EMOJIS || {};
    const labels = config.BUTTON_LABELS || {};

    const row1 = new ActionRowBuilder();
    if (!isClaimed) {
        const claimBtn = new ButtonBuilder()
            .setCustomId("ticket_claim")
            .setLabel(labels.CLAIM || "استلام التذكرة")
            .setStyle(ButtonStyle.Success);
        const e = resolveSafeEmoji(client, emojis.CLAIM, "🛡️");
        if (e) claimBtn.setEmoji(e);
        row1.addComponents(claimBtn);
    }

    const transferBtn = new ButtonBuilder()
        .setCustomId("ticket_transfer")
        .setLabel(labels.TRANSFER || "تحويل التذكرة")
        .setStyle(ButtonStyle.Primary);
    const closeBtn = new ButtonBuilder()
        .setCustomId("ticket_close")
        .setLabel(labels.CLOSE || "إغلاق التذكرة")
        .setStyle(ButtonStyle.Danger);

    const tEmoji = resolveSafeEmoji(client, emojis.TRANSFER, null);
    if (tEmoji) transferBtn.setEmoji(tEmoji);
    const cEmoji = resolveSafeEmoji(client, emojis.CLOSE, null);
    if (cEmoji) closeBtn.setEmoji(cEmoji);

    row1.addComponents(transferBtn, closeBtn);

    const row2 = new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId("ticket_ping_user").setLabel(labels.PING_USER || "تنبيه اللاعب").setStyle(ButtonStyle.Secondary),
        new ButtonBuilder().setCustomId("ticket_ping_admin").setLabel(labels.PING_ADMIN || "نداء المسؤول").setStyle(ButtonStyle.Primary)
    );

    const puEmoji = resolveSafeEmoji(client, emojis.PING_USER, null);
    if (puEmoji) row2.components[0].setEmoji(puEmoji);
    const paEmoji = resolveSafeEmoji(client, emojis.PING_ADMIN, null);
    if (paEmoji) row2.components[1].setEmoji(paEmoji);

    return [row1, row2];
}

// الاستبيان كـ embed
function buildQuestionnaireEmbed(typeConfig) {
    const form = typeConfig.form;
    if (!form) return null;
    const fieldsText = form.fields.map(f => (f.emoji || "📝") + " `" + f.label + ":`" + (f.helpText ? " " + f.helpText : "")).join("\n");
    return new EmbedBuilder()
        .setDescription("```fix\n" + form.title + "```\n\n" + fieldsText + (form.note ? "\n\n" + form.note : ""))
        .setColor(config.EMBED_COLOR || "#5C623C");
}

// إنشاء التكت
async function createTicket(interaction, ticketValue) {
    const { isUserTicketBanned } = require('./ticketBanSystem');
    const banInfo = isUserTicketBanned(interaction.user.id);
    if (banInfo.banned) {
        return interaction.reply({
            content: `❌ أنت محظور من استخدام نظام التذاكر.\n**السبب:** ${banInfo.reason || 'مخالفة نظام التذاكر'}\n**بواسطة:** <@${banInfo.adminId}>`,
            ephemeral: true
        }).catch(() => {});
    }

    const typeConfig = config.TYPES[ticketValue];
    if (!typeConfig) return interaction.reply({ content: "❌ نوع التذكرة غير موجود في الكونفق.", ephemeral: true }).catch(() => {});
    const guild = interaction.guild;
    const user = interaction.user;
    if (!interaction.deferred && !interaction.replied) await interaction.deferReply({ ephemeral: true }).catch(() => {});
    try {
        const ticketNumber = getNextTicketNumber();
        const unclaimedIcon = "🟡";
        const channelName = `${unclaimedIcon}-${ticketNumber}`;
        const allowedRoles = getAllTicketRoles(typeConfig);
        const permissionOverwrites = [
            { id: guild.id, deny: [PermissionsBitField.Flags.ViewChannel] },
            { id: user.id, allow: [PermissionsBitField.Flags.ViewChannel, PermissionsBitField.Flags.SendMessages, PermissionsBitField.Flags.ReadMessageHistory, PermissionsBitField.Flags.AttachFiles, PermissionsBitField.Flags.EmbedLinks] }
        ];
        for (const roleId of allowedRoles) {
            permissionOverwrites.push({ id: roleId, allow: [PermissionsBitField.Flags.ViewChannel, PermissionsBitField.Flags.SendMessages, PermissionsBitField.Flags.ReadMessageHistory, PermissionsBitField.Flags.AttachFiles, PermissionsBitField.Flags.EmbedLinks] });
        }
        const channel = await guild.channels.create({
            name: channelName,
            type: ChannelType.GuildText,
            parent: typeConfig.categoryId,
            topic: setTicketData({ ownerId: user.id, typeKey: ticketValue, claimedBy: null, ticketNumber }),
            permissionOverwrites
        });
        await saveTicketMetadata(channel.id, guild.id, user.id, ticketValue).catch(e => console.error("[DATABASE]", e.message));
        const roleMentions = allowedRoles.map(r => "<@&" + r + ">").join(" ");
        const mentionContent = ("<@" + user.id + "> " + roleMentions).trim();
        const welcomeEmbed = buildWelcomeEmbed(user, typeConfig, ticketNumber, guild);
        const [row1, row2] = buildTicketRows(interaction.client);
        // إرسال رسالة الترحيب مع الأزرار
        await channel.send({ content: mentionContent, embeds: [welcomeEmbed], components: [row1, row2] });

        // إرسال الاستبيان المخصص للقسم كما في الصورة
        if (typeConfig.questionnaire) {
            await channel.send({ content: typeConfig.questionnaire });
        } else {
            const qEmbed = buildQuestionnaireEmbed(typeConfig);
            if (qEmbed) await channel.send({ embeds: [qEmbed] });
        }
        console.log("🎫 [TICKET OPENED] " + user.tag + " opened " + channelName + " (" + typeConfig.label + ")");
        await interaction.editReply({ content: "✅ تم فتح التذكرة: <#" + channel.id + ">" });
    } catch(error) {
        console.error("[TICKET ERROR]", error);
        await interaction.editReply("❌ حدث خطأ أثناء إنشاء التذكرة.").catch(() => {});
    }
}

async function handleTicketSelect(interaction) {
    const rawVal = interaction.values[0];
    if (rawVal === 'ticket_placeholder' || rawVal === 'ticket_none') {
        return interaction.reply({
            content: '⚠️ **يرجى اختيار نوع التذكرة المناسب من القائمة لفتحها.**',
            ephemeral: true
        });
    }

    const ticketValue = rawVal.replace("ticket_", "");
    const typeConfig = config.TYPES[ticketValue];
    if (!typeConfig) return interaction.reply({ content: "❌ نوع التذكرة غير موجود.", ephemeral: true });
    const existing = interaction.guild.channels.cache.find(ch => getTicketData(ch)?.ownerId === interaction.user.id);
    if (existing) return interaction.reply({ content: "❌ لديك تذكرة مفتوحة بالفعل: <#" + existing.id + ">", ephemeral: true });
    return createTicket(interaction, ticketValue);
}

async function handleTicketButton(interaction) {
    const data = getTicketData(interaction.channel);
    const typeConfig = data && config.TYPES[data.typeKey];
    if (!data || !typeConfig) return interaction.reply({ content: "❌ هذه القناة ليست تذكرة صالحة.", ephemeral: true });

    if (interaction.customId === "ticket_close") {
        if (!canManageTicket(interaction, typeConfig, "canClose")) return interaction.reply({ content: "❌ ليس لديك صلاحية لإغلاق التذكرة.", ephemeral: true });
        const modal = new ModalBuilder().setCustomId("ticket_close_modal").setTitle(config.CLOSE?.MODAL_TITLE || "إغلاق التذكرة");
        const reason = new TextInputBuilder()
            .setCustomId("close_reason")
            .setLabel(config.CLOSE?.MODAL_REASON_LABEL || "سبب الإغلاق")
            .setPlaceholder(config.CLOSE?.MODAL_REASON_PLACEHOLDER || "اكتب سبب إغلاق التذكرة هنا...")
            .setRequired(true)
            .setStyle(TextInputStyle.Paragraph);
        return interaction.showModal(modal.addComponents(new ActionRowBuilder().addComponents(reason)));

    } else if (interaction.customId === "ticket_claim") {
        if (!canManageTicket(interaction, typeConfig, "canClaim")) return interaction.reply({ content: "❌ ليس لديك صلاحية لاستلام التذكرة.", ephemeral: true });
        if (data.claimedBy) return interaction.reply({ content: "❌ التذكرة مستلمة بالفعل بواسطة <@" + data.claimedBy + ">.", ephemeral: true });
        await interaction.channel.setTopic(setTicketData({ ...data, claimedBy: interaction.user.id }));
        await saveTicketMetadata(interaction.channel.id, interaction.guild.id, data.ownerId, data.typeKey, interaction.user.id).catch(() => {});
        // ─── تغيير اسم القناة عند الاستلام: 🟢-0162-lcm7md ───────────────────────
        try {
            const adminName = (interaction.member.displayName || interaction.user.username)
                .toLowerCase()
                .replace(/\s+/g, '')           // حذف المسافات
                .replace(/[^a-z0-9\u0600-\u06ff\-]/g, '') // أحرف مسموحة فقط
                .slice(0, 20);                  // حد أقصى 20 حرف
            const claimedIcon = "🟢";
            const newName = `${claimedIcon}-${data.ticketNumber}-${adminName}`;
            await interaction.channel.setName(newName).catch(() => {});
        } catch(e) {}
        try {
            const { addPoints } = require("./staffSystem");
            const pointsConfig = require("../config/points.config.js");
            const pts = pointsConfig.POINTS_SYSTEM?.TICKET_CLAIM || 2;
            await addPoints(interaction.user.id, pts, { client: interaction.client, guildId: interaction.guild.id, actorId: interaction.user.id, reason: "استلام تذكرة (" + interaction.channel.name + ")" }).catch(() => {});
            console.log(`✅ [Ticket Points] Awarded ${pts} points to ${interaction.user.username} (${interaction.user.id}) for استلام ticket #${data.typeKey}`);
        } catch(e) {}
        await bumpAdminStat(interaction.guild.id, interaction.user.id, 'tickets_claimed').catch(() => {});

        // ─── إزالة زر الاستلام من رسالة الترحيب بعد استلامها ──────────────────
        try {
            const updatedRows = buildTicketRows(interaction.client, true);
            if (interaction.message) {
                await interaction.message.edit({ components: updatedRows }).catch(() => {});
            }
        } catch(e) {}

        const claimTitle = config.EMBED_TEXT?.CLAIM_TITLE ? `🛡️ ${config.EMBED_TEXT.CLAIM_TITLE}` : "🛡️ تم استلام التذكرة";
        const claimBody = (config.EMBED_TEXT?.CLAIM_BODY || "**التذكرة:** {ticket_channel}\n**الإداري:** {admin_mention}\n**الوقت:** {time}")
            .replace('{ticket_channel}', `<#${interaction.channel.id}>`)
            .replace('{admin_mention}', `<@${interaction.user.id}>`)
            .replace('{time}', `<t:${Math.floor(Date.now() / 1000)}:f>`);

        const claimEmbed = new EmbedBuilder()
            .setTitle(claimTitle)
            .setDescription(claimBody)
            .setColor(config.EMBED_COLOR || "#5C623C")
            .setTimestamp();
        return interaction.reply({ embeds: [claimEmbed] });

    } else if (interaction.customId === "ticket_transfer") {
        if (!canManageTicket(interaction, typeConfig, "canTransfer")) return interaction.reply({ content: "❌ ليس لديك صلاحية لتحويل التذكرة.", ephemeral: true });
        const options = Object.entries(config.TYPES).filter(([key]) => key !== data.typeKey).slice(0, 25).map(([key, value]) => ({ label: value.label, value: "ticket_transfer_" + key, description: value.description || value.label }));
        return interaction.reply({ content: config.EMBED_TEXT?.TRANSFER_PROMPT || "🔄 **اختر القسم الجديد:**", components: [new ActionRowBuilder().addComponents(new StringSelectMenuBuilder().setCustomId("ticket_transfer_select").setPlaceholder(config.EMBED_TEXT?.TRANSFER_SELECT_PLACEHOLDER || "اختر القسم...").addOptions(options))], ephemeral: true });

    } else if (interaction.customId === "ticket_ping_admin") {
        const pingText = typeConfig.supportRoleId ? "<@&" + typeConfig.supportRoleId + ">" : "@here";
        const embed = new EmbedBuilder().setTitle(config.EMBED_TEXT?.PING_ADMIN_TITLE || "📢 طلب مساعدة إدارية").setDescription(config.EMBED_TEXT?.PING_ADMIN_DESCRIPTION || "يُرجى الانتقال للتذكرة.").setColor(config.PING_ADMIN_EMBED_COLOR || "#5C623C").addFields({ name: "📋 التذكرة", value: `<#${interaction.channel.id}>`, inline: true }, { name: "🔔 بواسطة", value: "<@" + interaction.user.id + ">", inline: true }).setTimestamp();
        await interaction.channel.send({ content: pingText, embeds: [embed] });
        return interaction.reply({ content: "✅ تم إرسال نداء للإدارة.", ephemeral: true });

    } else if (interaction.customId === "ticket_ping_user") {
        const embed = new EmbedBuilder().setTitle(config.EMBED_TEXT?.PING_USER_TITLE || "🔔 تنبيه إداري").setDescription(config.EMBED_TEXT?.PING_USER_DESCRIPTION || "تم توجيه إشعار لك من قِبل الإدارة بخصوص تذكرتك.").setColor(config.PING_USER_EMBED_COLOR || "#5C623C").addFields({ name: "📋 التذكرة", value: `<#${interaction.channel.id}>`, inline: true }, { name: config.EMBED_TEXT?.PING_USER_FIELD_BY || "بواسطة", value: "<@" + interaction.user.id + ">", inline: true }).setFooter({ text: config.EMBED_TEXT?.PING_USER_FOOTER || "يُرجى مراجعة التذكرة" }).setTimestamp();
        await interaction.channel.send({ content: "<@" + data.ownerId + ">", embeds: [embed] });
        return interaction.reply({ content: "✅ تم إرسال تنبيه للاعب.", ephemeral: true });
    }
}

async function handleTicketTransfer(interaction) {
    const data = getTicketData(interaction.channel);
    const targetKey = interaction.values[0].replace("ticket_transfer_", "");
    const targetConfig = config.TYPES[targetKey];
    if (!data || !targetConfig) return interaction.update({ content: "❌ تعذر نقل التذكرة.", components: [] });
    const newRoles = getAllTicketRoles(targetConfig);
    for (const roleId of newRoles) await interaction.channel.permissionOverwrites.edit(roleId, { ViewChannel: true, SendMessages: true, ReadMessageHistory: true }).catch(() => {});
    await interaction.channel.setParent(targetConfig.categoryId, { lockPermissions: false });
    await interaction.channel.setTopic(setTicketData({ ...data, typeKey: targetKey, claimedBy: null }));
    await saveTicketMetadata(interaction.channel.id, interaction.guild.id, data.ownerId, targetKey).catch(() => {});

    // إعادة اسم القناة للدائرة الصفراء لعدم الاستلام
    const unclaimedName = `🟡-${data.ticketNumber}`;
    await interaction.channel.setName(unclaimedName).catch(() => {});

    const transferTitle = config.EMBED_TEXT?.TRANSFER_TITLE ? config.EMBED_TEXT.TRANSFER_TITLE.replace('{transfer_emoji}', '🔄') : '🔄 تم تحويل التذكرة';
    const transferBody = (config.EMBED_TEXT?.TRANSFER_BODY || "**التذكرة:** {ticket_channel}\n**القسم الجديد:** {new_category}\n\n• تم إلغاء الاستلام السابق\n• التذكرة متاحة للاستلام من قبل الفريق المختص\n• بواسطة: {admin_mention}")
        .replace('{ticket_channel}', `<#${interaction.channel.id}>`)
        .replace('{new_category}', targetConfig.label)
        .replace('{reason_emoji}', '📌')
        .replace('{admin_mention}', `<@${interaction.user.id}>`);

    const tEmbed = new EmbedBuilder()
        .setTitle(transferTitle)
        .setDescription(transferBody)
        .setColor(config.EMBED_COLOR || "#5C623C")
        .setTimestamp();
    await interaction.channel.send({ embeds: [tEmbed] });
    return interaction.update({ content: `✅ تم تحويل التذكرة إلى **${targetConfig.label}**.`, components: [] });
}

async function closeTicket(interaction) {
    const data = getTicketData(interaction.channel);
    if (!data) return interaction.reply({ content: "❌ هذه القناة ليست تذكرة صالحة.", ephemeral: true });
    const reason = interaction.fields.getTextInputValue("close_reason")?.trim() || config.CLOSE?.DEFAULT_CLOSE_REASON || "تم إغلاق التذكرة";
    await interaction.deferReply({ ephemeral: true });
    let transcript = null;
    try { transcript = await createTranscript(interaction.channel, { limit: -1, returnType: "attachment", filename: interaction.channel.name + ".html" }); } catch(e) {}
    const transcriptChannel = interaction.guild.channels.cache.get(config.TRANSCRIPT_CHANNEL_ID);
    if (transcriptChannel && transcript) await transcriptChannel.send({ files: [transcript] }).catch(() => {});
    if (data.claimedBy) await sendFeedbackDM(interaction.client, data.ownerId, data.claimedBy, "ticket", interaction.channel.name).catch(() => {});
    // DM إيصال للعضو
    try {
        const owner = await interaction.client.users.fetch(data.ownerId).catch(() => null);
        if (owner) {
            const dmCfg = config.DM || {};
            const typeConfig = config.TYPES[data.typeKey] || {};
            const dmEmbed = new EmbedBuilder()
                .setAuthor({ name: dmCfg.AUTHOR_NAME || "Discord RP Suite | Management System" })
                .setTitle(dmCfg.RECEIPT_TITLE || "إيصال إغلاق التذكرة | Ticket Receipt")
                .setDescription(dmCfg.RECEIPT_DESCRIPTION || "تم إغلاق التذكرة بنجاح.")
                .setColor(config.EMBED_COLOR || "#5C623C")
                .addFields(
                    { name: dmCfg.FIELD_TICKET || "التذكرة", value: `<#${interaction.channel.id}> (\`${interaction.channel.name}\`)`, inline: true },
                    { name: dmCfg.FIELD_CATEGORY || "النوع", value: typeConfig.label || data.typeKey, inline: true },
                    { name: dmCfg.FIELD_REASON || "سبب الإغلاق", value: reason, inline: false }
                )
                .setFooter({ text: (dmCfg.RECEIPT_FOOTER || "{SERVER_NAME} • Management System").replace("{SERVER_NAME}", interaction.guild.name), iconURL: interaction.guild.iconURL({ dynamic: true }) ?? undefined })
                .setTimestamp();
            await owner.send({ embeds: [dmEmbed] }).catch(() => {});
        }
    } catch(e) {}
    // لوق
    const logChannel = interaction.guild.channels.cache.get(config.TICKET_CLOSE_LOG_CHANNEL_ID || config.TICKET_LOG_CHANNEL_ID);
    if (logChannel) {
        const typeConfig = config.TYPES[data.typeKey] || {};
        const logEmbed = new EmbedBuilder()
            .setTitle(config.CLOSE?.LOG_EMBED_TITLE || "📋 سجل إغلاق تذكرة")
            .setColor(config.EMBED_COLOR || "#5C623C")
            .addFields(
                { name: "التذكرة", value: `<#${interaction.channel.id}> (\`${interaction.channel.name}\`)`, inline: true },
                { name: "النوع", value: typeConfig.label || data.typeKey, inline: true },
                { name: "العضو", value: "<@" + data.ownerId + ">", inline: true },
                { name: "الإداري المستلم", value: data.claimedBy ? "<@" + data.claimedBy + ">" : "لم يتم الاستلام", inline: true },
                { name: "أُغلقت بواسطة", value: "<@" + interaction.user.id + ">", inline: true },
                { name: config.CLOSE?.LOG_NOTES_FIELD || "📝 السبب", value: reason, inline: false }
            )
            .setFooter({ text: (config.CLOSE?.LOG_FOOTER || "{SERVER_NAME} • نظام التذاكر").replace("{SERVER_NAME}", interaction.guild.name) })
            .setTimestamp();
        await logChannel.send({ embeds: [logEmbed] }).catch(() => {});
    }
    // نقاط
    try {
        const staffId = data.claimedBy || interaction.user.id;
        const { addPoints } = require("./staffSystem");
        const pointsConfig = require("../config/points.config.js");
        if (!(config.TICKETS_NO_POINTS || []).includes(data.typeKey)) {
            const pts = pointsConfig.POINTS_SYSTEM?.TICKET_CLOSE || 5;
            await addPoints(staffId, pts, { client: interaction.client, guildId: interaction.guild.id, actorId: interaction.user.id, reason: "إغلاق تذكرة (" + interaction.channel.name + ")" }).catch(() => {});
            console.log(`✅ [Ticket Points] Awarded ${pts} points to ${interaction.user.username} (${interaction.user.id}) for إغلاق ticket #${data.typeKey}`);
        }
    } catch(e) {}
    await bumpAdminStat(interaction.guild.id, data.claimedBy || interaction.user.id, 'tickets_closed').catch(() => {});
    await recordActivity(interaction.guild.id, "ticket_closed", data.claimedBy, data.ownerId, { channel: interaction.channel.name, reason }).catch(() => {});
    console.log("🔒 [TICKET CLOSED] " + interaction.user.tag + " closed " + interaction.channel.name);
    await interaction.editReply(config.CLOSE?.PROCESSING_MESSAGE || "**جاري إنشاء الترانسكريبت وإغلاق التذكرة...**");
    setTimeout(() => interaction.channel.delete().catch(() => {}), 2000);
}

function resolveSafeEmoji(client, emojiStr, fallback = '🎫') {
    if (!emojiStr) return fallback;
    const match = emojiStr.match(/<(a)?:(\w+):(\d+)>/);
    if (!match) return emojiStr;
    const emojiId = match[3];
    if (client.emojis.cache.has(emojiId)) {
        return { id: emojiId, name: match[2], animated: Boolean(match[1]) };
    }
    return fallback;
}

async function createTicketPanel(channel) {
    const client = channel.client;
    const ticketTypes = Object.entries(config.TYPES).map(([key, t]) => {
        const opt = {
            label: t.label.slice(0, 100),
            description: (t.description || 'تذكرة ' + t.label).slice(0, 100),
            value: 'ticket_' + key,
        };
        const safeEmoji = resolveSafeEmoji(client, t.emoji, '🎫');
        if (safeEmoji) opt.emoji = safeEmoji;
        return opt;
    }).slice(0, 24);

    const placeholderOption = {
        label: config.PANEL?.BACK_LABEL || "اختر نوع التذكرة",
        description: config.PANEL?.BACK_DESCRIPTION || "العودة للقائمة الرئيسية — اختر نوع التذكرة عند الحاجة",
        value: "ticket_placeholder",
        emoji: "⬅️"
    };

    const options = [placeholderOption, ...ticketTypes];

    const guild = channel.guild;
    const embed = new EmbedBuilder()
        .setAuthor({
            name: config.PANEL?.AUTHOR_NAME || 'نظام التذاكر | Ticket System',
            iconURL: guild.iconURL({ dynamic: true, size: 128 }) || client.user.displayAvatarURL({ size: 128 })
        })
        .setThumbnail(client.user.displayAvatarURL({ dynamic: true, size: 256 }))
        .setColor(config.EMBED_COLOR || '#5C623C')
        .setDescription(config.PANEL?.DESCRIPTION || '');

    embed.setFooter({
        text: `${config.PANEL?.FOOTER_TEXT || 'Discord RP Suite • Server © All Rights Reserved'} • ${new Date().toLocaleDateString('en-US')}`,
        iconURL: guild.iconURL({ dynamic: true, size: 64 }) || client.user.displayAvatarURL({ size: 64 })
    });

    const row = new ActionRowBuilder().addComponents(
        new StringSelectMenuBuilder()
            .setCustomId('select_ticket')
            .setPlaceholder(config.PANEL?.SELECT_PLACEHOLDER || '...إضغط هنا لاختيار نوع التذكرة 🏷️')
            .addOptions(options)
    );
    await channel.send({ content: config.PANEL?.CONTENT_PREFIX || "@everyone", embeds: [embed], components: [row] });
}

module.exports = { handleTicketSelect, handleTicketButton, handleTicketTransfer, closeTicket, createTicketPanel };
