const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, ModalBuilder, TextInputBuilder, TextInputStyle, PermissionsBitField } = require('discord.js');
const staffConfig = require('../config/staffManagement.config.js');
const pointsConfig = require('../config/points.config.js');
const config = require('../config/config.js');
const { sendFeedbackDM } = require('./feedbackSystem');
const { changePoints, readPoints, recordActivity, recordPointChange, getPointSummary } = require('../database/initDatabase');
const channelsConfig = require('../config/channels.config.js');

// Simple Points Manager (Can be hooked to DB later)
const fs = require('fs');
const path = require('path');
const pointsFile = path.join(__dirname, '..', '..', 'staff_points.json');

function getAllAuthorizedStaffRoleIds() {
    const roleSet = new Set();
    const constants = require('../config/constants');
    const staffConfig = require('../config/staffManagement.config');
    const config = require('../config/config');

    const addRoles = (arr) => {
        if (Array.isArray(arr)) {
            arr.forEach(id => { if (id && typeof id === 'string' && id.trim()) roleSet.add(id.trim()); });
        }
    };

    addRoles(constants?.ALL_STAFF_ROLES);
    addRoles(constants?.HR_RESPONSIBILITY_ROLE_IDS);
    addRoles(constants?.MANAGE_ADMIN_ALLOWED_ROLE_IDS);
    
    if (staffConfig?.STAFF_MANAGEMENT?.RANKS_HIERARCHY) {
        staffConfig.STAFF_MANAGEMENT.RANKS_HIERARCHY.forEach(r => { if (r?.roleId) roleSet.add(r.roleId.trim()); });
    }
    addRoles(staffConfig?.STAFF_MANAGEMENT?.ALL_STAFF_ROLES);
    addRoles(staffConfig?.STAFF_MANAGEMENT?.RESPONSIBILITY_ROLE_IDS);
    addRoles(staffConfig?.STAFF_MANAGEMENT?.POINT_MANAGEMENT_ROLES);
    addRoles(staffConfig?.STAFF_REQUESTS?.APPROVER_ROLE_ID);
    addRoles(staffConfig?.STAFF_APPLICATION?.APPLICATION_REVIEW_ROLES);
    addRoles(staffConfig?.STAFF_APPLICATION?.INTERVIEW_ADMIN_ROLES);
    addRoles(staffConfig?.STAFF_APPLICATION?.INTERVIEW_VOICE?.REVIEWER_ROLES);
    if (staffConfig?.STAFF_APPLICATION?.TRIAL_STAFF_ROLE) roleSet.add(staffConfig.STAFF_APPLICATION.TRIAL_STAFF_ROLE);
    if (staffConfig?.STAFF_APPLICATION?.INTERVIEW_VOICE?.TRIAL_ROLE_ID) roleSet.add(staffConfig.STAFF_APPLICATION.INTERVIEW_VOICE.TRIAL_ROLE_ID);
    if (staffConfig?.STAFF_APPLICATION?.INTERVIEW_VOICE?.ACTIVE_ROLE_ID) roleSet.add(staffConfig.STAFF_APPLICATION.INTERVIEW_VOICE.ACTIVE_ROLE_ID);

    addRoles(config?.MANAGEMENT_ROLE_ID);
    addRoles(config?.OWNER_ROLE_ID);
    addRoles(config?.WHITELIST_ROLE_ID);

    return roleSet;
}

function isStaffMember(member) {
    if (!member) return false;
    if (member.permissions?.has(PermissionsBitField.Flags.Administrator)) return true;
    const staffRoles = getAllAuthorizedStaffRoleIds();
    return member.roles?.cache?.some(r => staffRoles.has(r.id)) || false;
}

function decisionEmbed(interaction, userId, accepted, reason = null) {
    const logConfig = staffConfig.STAFF_APPLICATION?.WRITTEN_APPLICATION_LOG || {};
    const footerName = logConfig.FOOTER || 'Discord RP Suite • نظام التوظيف';
    const fields = logConfig.FIELDS || {
        APPLICANT: 'المتقدم',
        DECISION_DATE: 'تاريخ القرار',
        DECISION: 'قرار الطلب',
        NOTES: 'السبب / الملاحظات',
        ORIGINAL: 'الطلب الأصلي',
        REVIEWED_BY: 'تمت المراجعة بواسطة'
    };
    const decision = accepted ? '✅ تم قبول الطلب' : '❌ تم رفض الطلب';
    const action = accepted ? 'تم قبول الطلب الكتابي وتأهيل المتقدم للمقابلة' : 'تم رفض الطلب الكتابي';
    const embed = new EmbedBuilder()
        .setTitle(accepted ? (logConfig.ACCEPT_TITLE || 'قبول طلب تقديم إدارة ✅') : (logConfig.REJECT_TITLE || 'رفض طلب تقديم إدارة ❌'))
        .setColor(accepted ? '#2ECC71' : (logConfig.REJECT_COLOR || '#E74C3C'))
        .setAuthor({ name: footerName, iconURL: interaction.client.user.displayAvatarURL({ size: 128 }) })
        .addFields(
            { name: fields.APPLICANT || '👤 المتقدم', value: `<@${userId}>\n\`${userId}\``, inline: false },
            { name: '🛡️ منفذ الإجراء', value: `${interaction.user}\n\`${interaction.user.id}\``, inline: false },
            { name: fields.DECISION_DATE || '📅 تاريخ الإجراء', value: `<t:${Math.floor(Date.now() / 1000)}:F>`, inline: false },
            { name: fields.DECISION || '📌 قرار الطلب', value: decision, inline: false },
            { name: '📌 الإجراء', value: action, inline: false },
        );
    if (reason) embed.addFields({ name: fields.NOTES || '📝 الملاحظات', value: reason, inline: false });
    embed.addFields({ name: fields.ORIGINAL || '🔗 الطلب الأصلي', value: `[الانتقال إلى رسالة الطلب](${interaction.message.url})`, inline: false }).setFooter({ text: footerName }).setTimestamp();
    return embed;
}

async function markApplicationDecision(interaction, accepted, reason = null) {
    const logConfig = staffConfig.STAFF_APPLICATION?.WRITTEN_APPLICATION_LOG || {};
    const fields = logConfig.FIELDS || {
        DECISION: 'قرار الطلب',
        REVIEWED_BY: 'تمت المراجعة بواسطة',
        DECISION_DATE: 'تاريخ القرار',
        NOTES: 'السبب / الملاحظات'
    };
    const updated = EmbedBuilder.from(interaction.message.embeds[0]);
    updated.addFields(
        { name: fields.DECISION || '📌 قرار الطلب', value: accepted ? '✅ تم قبول الطلب' : '❌ تم رفض الطلب', inline: false },
        { name: fields.REVIEWED_BY || '🛡️ تمت المراجعة بواسطة', value: `<@${interaction.user.id}>`, inline: false },
        { name: fields.DECISION_DATE || '📅 تاريخ القرار', value: `<t:${Math.floor(Date.now() / 1000)}:F>`, inline: false },
    );
    if (reason) updated.addFields({ name: fields.NOTES || '📝 الملاحظات', value: reason, inline: false });
    await interaction.message.edit({ embeds: [updated], components: [] }).catch(() => {});
}

async function sendMasterLog(client, embed) {
    try {
        const masterId = staffConfig.STAFF_APPLICATION?.APPLICATION_LOG_CHANNELS?.MASTER || "YOUR_DISCORD_ID"; // Channel: 🟠﹣𝐌aster [Text]
        if (!masterId) return;
        const masterChannel = client.channels.cache.get(masterId) || await client.channels.fetch(masterId).catch(() => null);
        if (masterChannel) {
            await masterChannel.send({ embeds: [embed] }).catch(() => {});
        }
    } catch (e) {
        console.error('[MASTER LOG ERROR]', e);
    }
}

async function addPoints(userId, amount, options = {}) {
    if (!amount) return;

    let member = null;
    const guildId = options.guildId || options.client?.guilds?.cache?.first()?.id || null;
    if (options.client && guildId) {
        const guild = options.client.guilds.cache.get(guildId) || options.client.guilds.cache.first();
        if (guild) {
            member = await guild.members.fetch(userId).catch(() => null);
        }
    }

    // 🔒 التحقق الصارم: يجب أن يكون العضو إداريًا مصرحًا له بالحصول على نقاط
    if (member && !isStaffMember(member) && !options.force) {
        console.warn(`⚠️ [POINTS BLOCKED] User ${userId} (${member.user?.tag || userId}) is NOT an authorized staff member. Points addition blocked.`);
        return 0;
    }

    // 🔒 تجميد النقاط أثناء الإجازة — مصدر الرتبة: audit.config.js → WEEKLY_AUDIT.LEAVE_ROLE_ID
    try {
        const auditConfig = require('../config/audit.config.js');
        const leaveRoleId = auditConfig.WEEKLY_AUDIT?.LEAVE_ROLE_ID;
        if (leaveRoleId && member && member.roles.cache.has(leaveRoleId)) {
            console.log(`[POINTS BLOCKED] User ${userId} is currently on leave.`);
            return 0; // مجمّد
        }
    } catch(e) {}
    await changePoints(userId, amount).catch(error => console.error('[DATABASE] Could not update points:', error.message));
    let data = {};
    if (fs.existsSync(pointsFile)) {
        try { data = JSON.parse(fs.readFileSync(pointsFile, 'utf8')); } catch(e){}
    }
    data[userId] = (data[userId] || 0) + amount;
    fs.writeFileSync(pointsFile, JSON.stringify(data, null, 2));
    const reason = options.reason || 'نشاط إداري';
    const actorId = options.actorId || null;
    if (guildId) await recordPointChange(guildId, userId, actorId, amount, reason).catch(error => console.error('[DATABASE] Could not record points:', error.message));
    if (options.client && guildId) {
        let summary = await getPointSummary(guildId, userId).catch(() => null);
        const total = summary?.total ?? data[userId];
        const weekly = summary?.weekly ?? data[userId];

        // 1. Channel Log Embed (in point-by-management channel: YOUR_DISCORD_ID)
        const channelId = channelsConfig.CHANNELS.POINTS_LOG_CHANNEL || "YOUR_DISCORD_ID"; // Channel: #audit-logs-channel [Text]
        const channel = options.client.channels.cache.get(channelId) || await options.client.channels.fetch(channelId).catch(() => null);
        const botMention = options.client?.user?.id ? `<@${options.client.user.id}>` : 'البوت';
        const isManual = Boolean(options.isManualManageAdmin || options.fromManageAdmin) && actorId && actorId !== options.client?.user?.id;
        const actorText = isManual ? `<@${actorId}>` : botMention;
        const sign = amount > 0 ? '+' : '';

        if (channel) {
            const channelEmbed = new EmbedBuilder()
                .setTitle('📊 تحديث نقاط إداري')
                .setColor('#2ECC71')
                .setDescription(
                    `> 👤 **الإداري:** <@${userId}>\n` +
                    `> 👮 **بواسطة:** ${actorText}\n` +
                    `> 📝 **السبب:** ${reason}\n` +
                    `> ➕ **التغيير:** \`${sign}${amount}\`\n` +
                    `> 📅 **الأسبوعي:** \`${weekly}\`\n` +
                    `> 🏆 **الإجمالي:** \`${total}\``
                )
                .setFooter({ text: 'Discord RP Suite' })
                .setTimestamp();
            await channel.send({ embeds: [channelEmbed] }).catch(error => console.error('[POINTS LOG] Could not send:', error.message));
        }

        // 2. Direct Message Embed to Staff Member (Exact match to User Screenshot 2)
        try {
            const guild = options.client.guilds.cache.get(guildId) || options.client.guilds.cache.first();
            const targetMember = guild ? await guild.members.fetch(userId).catch(() => null) : null;
            if (targetMember) {
                const dmEmbed = new EmbedBuilder()
                    .setAuthor({
                        name: 'Discord RP Suite',
                        iconURL: guild?.iconURL({ dynamic: true }) || options.client.user.displayAvatarURL({ dynamic: true })
                    })
                    .setTitle('⭐ تم إضافة نقاط!')
                    .setColor('#2ECC71')
                    .setDescription(
                        `> 📊 نقاط مُضافة: \`${amount}\` نقطة\n` +
                        `> 📋 السبب: ${reason}\n` +
                        `> 💰 رصيدك الأسبوعي: \`${weekly}\` نقطة\n` +
                        `> 🪙 رصيدك الكلي: \`${total}\` نقطة`
                    )
                    .setThumbnail(targetMember.user.displayAvatarURL({ dynamic: true, size: 256 }))
                    .setFooter({ text: `${guild?.name || 'Discord RP Suite'}` })
                    .setTimestamp();
                await targetMember.send({ embeds: [dmEmbed] }).catch(() => {});
            }
        } catch (dmErr) {
            console.error('[POINTS DM ERROR]', dmErr.message);
        }

        // Live Auto-Update for Weekly Audit Dashboard
        try {
            const { updateAuditDashboard } = require('./weeklyAuditSystem');
            updateAuditDashboard(options.client).catch(() => {});
        } catch(e) {}
    }
    return data[userId];
}

async function getPoints(userId) {
    const databasePoints = await readPoints(userId).catch(() => null);
    if (databasePoints !== null) return databasePoints;
    if (fs.existsSync(pointsFile)) {
        try { 
            const data = JSON.parse(fs.readFileSync(pointsFile, 'utf8'));
            return data[userId] || 0;
        } catch(e){}
    }
    return 0;
}

function formatInterviewRating(value) {
    const match = String(value).trim().match(/^(\d{1,2})(?:\s*\/\s*10)?$/);
    const score = Math.min(10, Math.max(0, Number(match ? match[1] : 0)));
    const filledStars = Math.round(score / 2);
    return `${score}/10 ${'🌟'.repeat(filledStars)}${'☆'.repeat(5 - filledStars)}`;
}

async function updateInterviewDecisionMessage(interaction, userId, accepted, notes) {
    const interviewConfig = staffConfig.STAFF_APPLICATION.INTERVIEW_VOICE;
    const embed = new EmbedBuilder()
        .setTitle(accepted ? 'قبول مقابلة تقديم الإدارة ✅' : 'رفض مقابلة تقديم الإدارة ❌')
        .setColor(accepted ? interviewConfig.ACCEPT_COLOR : interviewConfig.REJECT_COLOR)
        .setAuthor({ name: 'Discord RP Suite • نظام التوظيف', iconURL: interaction.client.user.displayAvatarURL({ size: 128 }) })
        .addFields(
            { name: '👤 المتقدم', value: `<@${userId}>`, inline: false },
            { name: accepted ? '📌 قرار الطلب' : '📌 قرار الطلب', value: accepted ? '✅ تم اجتياز المقابلة وقبول المتقدم كإداري' : '❌ لم يجتز المتقدم المقابلة', inline: false },
            { name: '🛡️ تمت المراجعة بواسطة', value: `<@${interaction.user.id}>`, inline: false },
            { name: '📅 تاريخ القرار', value: `<t:${Math.floor(Date.now() / 1000)}:F>`, inline: false },
            { name: '📝 السبب / الملاحظات', value: notes || 'لا توجد ملاحظات', inline: false },
        )
        .setFooter({ text: interviewConfig.FOOTER })
        .setTimestamp();
    if (interaction.message?.edit) {
        await interaction.message.edit({ embeds: [embed], components: [] }).catch(() => {});
    }
}

async function syncInterviewAcceptedRoles(member) {
    const application = staffConfig.STAFF_APPLICATION;
    const interview = application.INTERVIEW_VOICE;
    const roleIdsToAdd = [interview.TRIAL_ROLE_ID, interview.ACTIVE_ROLE_ID].filter(Boolean);
    const roleIdsToRemove = [application.INTERVIEW_WAITING_ROLE, application.REJECTED_APPLICANT_ROLE_ID].filter(Boolean);
    await member.roles.add(roleIdsToAdd).catch(error => console.error('[STAFF ROLES] Could not grant interview roles:', error.message));
    await member.roles.remove(roleIdsToRemove).catch(error => console.error('[STAFF ROLES] Could not remove pending roles:', error.message));
}

async function handleStaffAppButton(interaction) {
    // 1. When user clicks Apply
    if (interaction.customId === 'staff_apply_btn' || interaction.customId === 'apply_staff') {
        const modal = new ModalBuilder().setCustomId('staff_app_modal').setTitle(staffConfig.STAFF_APPLICATION.MODAL_TITLE || 'طلب انضمام للطاقم');
        
        const fullName = new TextInputBuilder().setCustomId('app_full_name').setLabel('الاسم الكامل').setStyle(TextInputStyle.Short).setRequired(true);
        const age = new TextInputBuilder().setCustomId('app_age').setLabel('العمر').setStyle(TextInputStyle.Short).setRequired(true);
        const hours = new TextInputBuilder().setCustomId('app_hours').setLabel('معدل التوفر الأسبوعي').setStyle(TextInputStyle.Short).setRequired(true);
        const exp = new TextInputBuilder().setCustomId('app_exp').setLabel('الخبرة الإدارية').setStyle(TextInputStyle.Paragraph).setRequired(true);
        const motivation = new TextInputBuilder().setCustomId('app_motivation').setLabel('لماذا تريد أن تكون مسؤولاً؟').setStyle(TextInputStyle.Paragraph).setRequired(true);

        modal.addComponents(
            new ActionRowBuilder().addComponents(fullName),
            new ActionRowBuilder().addComponents(age),
            new ActionRowBuilder().addComponents(hours),
            new ActionRowBuilder().addComponents(exp),
            new ActionRowBuilder().addComponents(motivation)
        );
        
        await interaction.showModal(modal);
    }
    
    // 2. High Staff Accept/Reject Written App
    else if (interaction.customId.startsWith('written_accept_')) {
        await interaction.deferReply({ ephemeral: true }).catch(() => {});
        const userId = interaction.customId.split('_')[2];
        const member = await interaction.guild.members.fetch(userId).catch(() => null);
        const waitingRoleId = staffConfig.STAFF_APPLICATION.INTERVIEW_WAITING_ROLE;
        
        if (member) {
            if (waitingRoleId) await member.roles.add(waitingRoleId).catch(() => {});
            if (staffConfig.STAFF_APPLICATION.REJECTED_APPLICANT_ROLE_ID) {
                await member.roles.remove(staffConfig.STAFF_APPLICATION.REJECTED_APPLICANT_ROLE_ID).catch(() => {});
            }
            try {
                const acceptDmEmbed = new EmbedBuilder()
                    .setTitle('تهانينا! تم قبول طلبك مبدئياً')
                    .setColor('#2ECC71')
                    .setDescription(
                        `مرحباً بك <@${userId}>، تم قبول طلبك الكتابي للانضمام إلى الطاقم الإداري.\n\n` +
                        `**الرتبة الممنوحة:** <@&${waitingRoleId}>\n` +
                        `**الخطوة القادمة:** يرجى مراجعة روم التعميمات لتحديد موعد المقابلة الصوتية.\n\n` +
                        `**تنبيه هام:**\n` +
                        `يجب التواجد في روم الانتظار (Waiting) في الوقت المحدد للمقابلة الصوتية.\n` +
                        `في حال عدم التواجد أو التأخر عن الموعد، سيتم سحب رتبة القبول المبدئي ورفض الطلب تلقائياً.`
                    )
                    .setFooter({ text: interaction.guild.name, iconURL: interaction.guild.iconURL({ dynamic: true }) ?? undefined })
                    .setTimestamp();

                await member.send({ content: `<@${userId}>`, embeds: [acceptDmEmbed] });
            } catch (e) {
                console.error('[STAFF DM ERROR] Could not DM applicant:', e);
            }
        }
        
        try {
            const embed = decisionEmbed(interaction, userId, true);
            await markApplicationDecision(interaction, true);
            const writtenLogId = staffConfig.STAFF_APPLICATION.APPLICATION_LOG_CHANNELS?.WRITTEN_DECISION || staffConfig.STAFF_APPLICATION.APPLICATION_LOG_CHANNEL;
            if (writtenLogId) {
                const logChannel = interaction.client.channels.cache.get(writtenLogId) || await interaction.client.channels.fetch(writtenLogId).catch(() => null);
                if (logChannel) await logChannel.send({ embeds: [embed] }).catch(() => {});
            }
            // Master Audit Log
            await sendMasterLog(interaction.client, embed);
        } catch (e) {
            console.error('[DECISION EMBED ERROR]', e);
        }
        
        // Give points to reviewer
        await addPoints(interaction.user.id, pointsConfig.POINTS_SYSTEM?.APP_ACCEPT || 3, {
            client: interaction.client,
            guildId: interaction.guild.id,
            actorId: interaction.user.id,
            reason: 'قبول طلب إداري ورقي'
        }).catch(() => {});

        await interaction.editReply({ content: `✅ تم قبول <@${userId}> ومنحه رتبة <@&${waitingRoleId}> بنجاح.` }).catch(() => {});
    }
    else if (interaction.customId.startsWith('written_reject_')) {
        const userId = interaction.customId.split('_')[2];
        const modal = new ModalBuilder().setCustomId(`written_reject_modal_${userId}`).setTitle('سبب الرفض الورقي');
        const reason = new TextInputBuilder().setCustomId('reject_reason').setLabel('السبب').setStyle(TextInputStyle.Paragraph).setRequired(true);
        modal.addComponents(new ActionRowBuilder().addComponents(reason));
        await interaction.showModal(modal);
    }
}

async function handleStaffAppModal(interaction) {
    if (interaction.customId === 'staff_app_modal') {
        const fullName = interaction.fields.getTextInputValue('app_full_name');
        const age = interaction.fields.getTextInputValue('app_age');
        const exp = interaction.fields.getTextInputValue('app_exp');
        const hours = interaction.fields.getTextInputValue('app_hours');
        const motivation = interaction.fields.getTextInputValue('app_motivation');
        const logConfig = staffConfig.STAFF_APPLICATION?.WRITTEN_APPLICATION_LOG || {};
        const fields = logConfig.FIELDS || {
            APPLICANT: 'المتقدم',
            DISCORD_ID: 'الآيدي',
            FULL_NAME: 'الاسم الكامل',
            AGE: 'العمر',
            AVAILABILITY: 'التوفر الأسبوعي',
            EXPERIENCE: 'الخبرة',
            MOTIVATION: 'الدافع',
            STATUS: 'الحالة',
            REVIEW: 'المراجعة'
        };
        
        const embed = new EmbedBuilder()
            .setTitle('📋 طلب تقديم للإدارة الجديد')
            .setColor(logConfig.COLOR || '#3498DB')
            .setAuthor({ name: 'Discord RP Suite | نظام التوظيف', iconURL: interaction.client.user.displayAvatarURL({ size: 128 }) })
            .setDescription(`**${fields.APPLICANT || 'المتقدم'}:** <@${interaction.user.id}>\n**${fields.DISCORD_ID || 'الآيدي'}:** \`${interaction.user.id}\`\n**📅 الوقت:** <t:${Math.floor(Date.now() / 1000)}:F>`)
            .addFields(
                { name: fields.FULL_NAME || 'الاسم الكامل', value: `\`\`\`\n${fullName}\n\`\`\``, inline: false },
                { name: fields.AGE || 'العمر', value: `\`${age}\``, inline: true },
                { name: fields.AVAILABILITY || 'التوفر الأسبوعي', value: `\`${hours}\``, inline: true },
                { name: fields.EXPERIENCE || 'الخبرة', value: exp, inline: false },
                { name: fields.MOTIVATION || 'الدافع', value: motivation, inline: false },
                { name: fields.STATUS || 'الحالة', value: '⏳ قيد المراجعة', inline: false },
                { name: fields.REVIEW || 'المراجعة', value: 'اضغط الأزرار أدناه', inline: false }
            )
            .setFooter({ text: logConfig.FOOTER || 'Discord RP Suite • Staff Application' })
            .setTimestamp();
            
        const row = new ActionRowBuilder().addComponents(
            new ButtonBuilder().setCustomId(`written_accept_${interaction.user.id}`).setLabel('✅ قبول ورقي').setStyle(ButtonStyle.Success),
            new ButtonBuilder().setCustomId(`written_reject_${interaction.user.id}`).setLabel('❌ رفض ورقي').setStyle(ButtonStyle.Danger)
        );
        
        const appChannel = interaction.client.channels.cache.get(staffConfig.STAFF_APPLICATION.APPLICATIONS_CHANNEL_ID);
        if (appChannel) await appChannel.send({ embeds: [embed], components: [row] });
        
        // Master Audit Log
        await sendMasterLog(interaction.client, embed);

        await interaction.reply({ content: '✅ تم إرسال طلبك للجهات المختصة.', ephemeral: true });
    }
    else if (interaction.customId.startsWith('written_reject_modal_')) {
        const userId = interaction.customId.split('_')[3];
        const reason = interaction.fields.getTextInputValue('reject_reason');
        
        const member = await interaction.guild.members.fetch(userId).catch(()=>null);
        if (member) {
            await member.roles.add(staffConfig.STAFF_APPLICATION.REJECTED_APPLICANT_ROLE_ID).catch(()=>{});
            try {
                const rejMsg = (staffConfig.STAFF_APPLICATION.MESSAGES?.APPLICATION_REJECTED || 'نعتذر منك، تم رفض طلب تقديمك للإدارة.\nالسبب: {REASON}').replace('{REASON}', reason);
                const rejEmbed = new EmbedBuilder()
                    .setTitle('❌ رفض تقديم الإدارة')
                    .setDescription(rejMsg)
                    .setColor('#E74C3C')
                    .setFooter({ text: interaction.guild.name, iconURL: interaction.guild.iconURL({ dynamic: true }) ?? undefined })
                    .setTimestamp();
                await member.send({ embeds: [rejEmbed] });
            } catch(e){}
        }
        
        const embed = decisionEmbed(interaction, userId, false, reason);
        await markApplicationDecision(interaction, false, reason);
        const logChannel = interaction.client.channels.cache.get(staffConfig.STAFF_APPLICATION.APPLICATION_LOG_CHANNELS.WRITTEN_DECISION);
        if (logChannel) await logChannel.send({ embeds: [embed] });
        
        // Master Audit Log
        await sendMasterLog(interaction.client, embed);
        
        // Points
        await addPoints(interaction.user.id, pointsConfig.POINTS_SYSTEM.APP_REJECT || 1, { client: interaction.client, guildId: interaction.guild.id, actorId: interaction.user.id, reason: 'رفض طلب إداري ورقي' });
        await interaction.reply({ content: `✅ تم رفض <@${userId}>.`, ephemeral: true });
    }
}

// ---- VOICE INTERVIEW LOGIC ----
async function handleVoiceInterviewButton(interaction) {
    if (interaction.customId.startsWith('vi_accept_')) {
        const userId = interaction.customId.split('_')[2];
        const modal = new ModalBuilder().setCustomId(`vi_accept_modal_${userId}`).setTitle('✅ قبول وتعيين إداري');
        const rating = new TextInputBuilder().setCustomId('rating').setLabel('التقييم من 10 (مثال: 6/10)').setStyle(TextInputStyle.Short).setRequired(true);
        const notes = new TextInputBuilder().setCustomId('notes').setLabel('ملاحظات').setStyle(TextInputStyle.Paragraph).setRequired(true);
        modal.addComponents(new ActionRowBuilder().addComponents(rating), new ActionRowBuilder().addComponents(notes));
        await interaction.showModal(modal);
    }
    else if (interaction.customId.startsWith('vi_reject_')) {
        const userId = interaction.customId.split('_')[2];
        const modal = new ModalBuilder().setCustomId(`vi_reject_modal_${userId}`).setTitle('سبب رفض المقابلة');
        const reason = new TextInputBuilder().setCustomId('reject_reason').setLabel('السبب').setStyle(TextInputStyle.Paragraph).setRequired(true);
        modal.addComponents(new ActionRowBuilder().addComponents(reason));
        await interaction.showModal(modal);
    }
}

async function handleVoiceInterviewModal(interaction) {
    if (interaction.customId.startsWith('vi_accept_modal_')) {
        const userId = interaction.customId.split('_')[3];
        const rating = formatInterviewRating(interaction.fields.getTextInputValue('rating'));
        const notes = interaction.fields.getTextInputValue('notes');
        
        const member = await interaction.guild.members.fetch(userId).catch(()=>null);
        if (member) {
            await syncInterviewAcceptedRoles(member);
            
            if (staffConfig.STAFF_APPLICATION.TRIAL_STAFF_NICKNAME.ENABLED) {
                const prefix = staffConfig.STAFF_APPLICATION.TRIAL_STAFF_NICKNAME.PREFIX || 'LC';
                const sep = staffConfig.STAFF_APPLICATION.TRIAL_STAFF_NICKNAME.SEPARATOR || ' | ';
                // Get exact display name / server name (e.g. 36ef)
                let currentName = member.displayName || member.nickname || member.user.globalName || member.user.displayName || member.user.username;
                // Strip existing prefix if already present (like Staff | or LC|)
                currentName = currentName.replace(/^(?:LC\s*\|\s*)+/i, '').trim();
                let newNick = `${prefix}${sep}${currentName}`;
                const maxLength = staffConfig.STAFF_APPLICATION.TRIAL_STAFF_NICKNAME.MAX_LENGTH || 32;
                if (newNick.length > maxLength) newNick = newNick.substring(0, maxLength);
                await member.setNickname(newNick).catch(()=>{});
            }
            try {
                const acceptEmbed = new EmbedBuilder()
                    .setTitle(staffConfig.STAFF_APPLICATION.INTERVIEW_VOICE.ACCEPT_DM_TITLE || 'مبروك! تم قبولك في الطاقم الإداري')
                    .setColor('#2ECC71')
                    .setDescription(
                        `> مرحباً بك <@${userId}> في الطاقم الإداري لسيرفر **${interaction.guild.name}**!\n\n` +
                        `> 👑 **الرتبة الرئيسية:** <@&${staffConfig.STAFF_APPLICATION.INTERVIEW_VOICE.TRIAL_ROLE_ID}>\n` +
                        `> 🎖️ **الرتبة الفرعية الممنوحة:** <@&${staffConfig.STAFF_APPLICATION.INTERVIEW_VOICE.ACTIVE_ROLE_ID}>\n` +
                        `> ⭐ **تقييم المقابلة:** \`${rating}\`\n\n` +
                        `يرجى التوجه لقسم الإدارة وقراءة التعليمات والبدء بمهامك. نتمنى لك التوفيق!`
                    )
                    .setFooter({ text: interaction.guild.name, iconURL: interaction.guild.iconURL({ dynamic: true }) ?? undefined })
                    .setTimestamp();
                await member.send({ embeds: [acceptEmbed] });
            } catch(e){}
            if (member.voice.channel) await member.voice.disconnect().catch(()=>{});
        }
        
        await addPoints(interaction.user.id, staffConfig.STAFF_APPLICATION.INTERVIEW_VOICE.ACCEPT_POINTS || 5, { client: interaction.client, guildId: interaction.guild.id, actorId: interaction.user.id, reason: 'اجتياز مقابلة إدارية' });
        
        // Exact screenshot format
        const interviewConfig = staffConfig.STAFF_APPLICATION.INTERVIEW_VOICE;
        await recordActivity(interaction.guild.id, 'interview_completed', interaction.user.id, userId, { rating, notes }).catch(error => console.error('[DATABASE] Could not record interview:', error.message));
        const embed = new EmbedBuilder()
            .setTitle('قبول مقابلة تقديم الإدارة ✅')
            .setColor(interviewConfig.ACCEPT_COLOR)
            .setAuthor({ name: 'Discord RP Suite • نظام التوظيف', iconURL: interaction.client.user.displayAvatarURL({ size: 128 }) })
            .addFields(
                { name: '👤 المتقدم', value: `<@${userId}>\n\`${userId}\``, inline: false },
                { name: '🛡️ منفذ الإجراء', value: `${interaction.user}\n\`${interaction.user.id}\``, inline: false },
                { name: '📅 تاريخ الإجراء', value: `<t:${Math.floor(Date.now() / 1000)}:F>`, inline: false },
                { name: '📌 الإجراء', value: 'تم اجتياز المقابلة وقبول المتقدم كإداري تحت التجربة', inline: false },
                { name: '⭐ التقييم', value: rating, inline: false },
                { name: '📝 السبب / الملاحظات', value: notes, inline: false },
                { name: '🔗 الطلب الأصلي', value: `[الانتقال إلى رسالة المقابلة](${interaction.message.url})`, inline: false },
            )
            .setFooter({ text: interviewConfig.FOOTER })
            .setTimestamp();
            
        const log = interaction.client.channels.cache.get(staffConfig.STAFF_APPLICATION.APPLICATION_LOG_CHANNELS.VOICE_INTERVIEW || interviewConfig.LOG_CHANNEL_ID);
        if (log) await log.send({ embeds: [embed] });
        
        // Master Audit Log
        await sendMasterLog(interaction.client, embed);
        
        await updateInterviewDecisionMessage(interaction, userId, true, notes);
        await interaction.reply({ content: `تم تعيين <@${userId}> كإداري جديد!`, ephemeral: true });
        const { sendFeedbackDM } = require('./feedbackSystem');
        await sendFeedbackDM(interaction.client, userId, interaction.user.id, 'interview', 'مقابلة إدارة');
    }
    if (interaction.customId.startsWith('vi_reject_modal_')) {
        const userId = interaction.customId.split('_')[3];
        const reason = interaction.fields.getTextInputValue('reject_reason');
        
        const member = await interaction.guild.members.fetch(userId).catch(()=>null);
        if (member) {
            await member.roles.add(staffConfig.STAFF_APPLICATION.REJECTED_APPLICANT_ROLE_ID).catch(()=>{});
            await member.roles.remove(staffConfig.STAFF_APPLICATION.INTERVIEW_WAITING_ROLE).catch(()=>{});
            try {
                const viRejEmbed = new EmbedBuilder()
                    .setTitle('❌ نتيجة المقابلة الصوتية')
                    .setDescription(`نعتذر منك، لم يتم اجتيازك للمقابلة الصوتية في **${interaction.guild.name}**.\n\n**السبب:** ${reason}`)
                    .setColor('#E74C3C')
                    .setFooter({ text: interaction.guild.name, iconURL: interaction.guild.iconURL({ dynamic: true }) ?? undefined })
                    .setTimestamp();
                await member.send({ embeds: [viRejEmbed] });
            } catch(e){}
            if (member.voice.channel) await member.voice.disconnect().catch(()=>{});
        }
        
        await addPoints(interaction.user.id, staffConfig.STAFF_APPLICATION.INTERVIEW_VOICE.REJECT_POINTS || 1, { client: interaction.client, guildId: interaction.guild.id, actorId: interaction.user.id, reason: 'مراجعة مقابلة إدارية' });
        
        const embed = new EmbedBuilder()
            .setTitle(staffConfig.STAFF_APPLICATION.INTERVIEW_VOICE.REJECT_MODAL_TITLE)
            .setColor(staffConfig.STAFF_APPLICATION.INTERVIEW_VOICE.REJECT_COLOR)
            .addFields(
                { name: '👤 المتقدم', value: `<@${userId}>`, inline: true },
                { name: '👮 مسؤول المقابلة', value: `<@${interaction.user.id}>`, inline: true },
                { name: '📋 السبب', value: reason, inline: false }
            );
            
        const log = interaction.client.channels.cache.get(staffConfig.STAFF_APPLICATION.INTERVIEW_VOICE.LOG_CHANNEL_ID);
        if (log) await log.send({ embeds: [embed] });
        
        // Master Audit Log
        await sendMasterLog(interaction.client, embed);
        
        await updateInterviewDecisionMessage(interaction, userId, false, reason);
        await interaction.reply({ content: `❌ تم رفض <@${userId}>.`, ephemeral: true });
    }
}

// Points Slash Command (can be registered dynamically or handled directly)
async function handlePointsCommand(interaction) {
    if (interaction.commandName === 'points') {
        const target = interaction.options.getUser('user') || interaction.user;
        const pts = await getPoints(target.id);
        const embed = new EmbedBuilder()
            .setTitle('🌟 نقاط الإدارة')
            .setColor('#F1C40F')
            .setDescription(`الإداري <@${target.id}> يمتلك **${pts}** نقطة.`);
        await interaction.reply({ embeds: [embed] });
    }
}

// 🎙️ Voice Presence Scheduler (تواجد 15 دقيقة في روم الدعم)
const staffVoiceTracker = new Map(); // userId -> { joinedAt, lastAwardedAt }

function startVoicePresenceScheduler(client) {
    const voiceCfg = require('../config/voice.config.js');
    const presenceCfg = voiceCfg.PRESENCE_SYSTEM || {};
    if (presenceCfg.ENABLED === false) return;

    const supportRoomIds = new Set(voiceCfg.VOICE_QUEUE?.SUPPORT_ROOMS || []);
    const minutesRequired = presenceCfg.MINUTES_REQUIRED || 15;
    const msRequired = minutesRequired * 60 * 1000;
    const ptsPerTick = presenceCfg.POINTS_PER_TICK || 1;

    // Check presence every 1 minute
    setInterval(async () => {
        try {
            const now = Date.now();
            const activeStaffThisTick = new Set();

            for (const guild of client.guilds.cache.values()) {
                for (const channelId of supportRoomIds) {
                    const channel = guild.channels.cache.get(channelId);
                    if (!channel || !channel.isVoiceBased()) continue;

                    for (const [memberId, member] of channel.members) {
                        if (member.user.bot) continue;
                        if (!isStaffMember(member)) continue;

                        // Check if muted if REQUIRE_UNMUTED is enabled
                        if (presenceCfg.REQUIRE_UNMUTED && (member.voice.selfMute || member.voice.serverMute)) {
                            continue;
                        }

                        activeStaffThisTick.add(memberId);

                        let tracker = staffVoiceTracker.get(memberId);
                        if (!tracker || tracker.channelId !== channelId) {
                            tracker = { channelId, joinedAt: now, lastAwardedAt: now };
                            staffVoiceTracker.set(memberId, tracker);
                            continue;
                        }

                        // Check if 15 minutes have passed since lastAwardedAt
                        if (now - tracker.lastAwardedAt >= msRequired) {
                            tracker.lastAwardedAt = now;
                            await addPoints(memberId, ptsPerTick, {
                                client,
                                guildId: guild.id,
                                actorId: null,
                                reason: `تواجد ${minutesRequired} دقيقة في روم الدعم`
                            }).catch(() => {});
                        }
                    }
                }
            }

            // Cleanup any staff member who left or moved outside the 10 support rooms
            for (const memberId of staffVoiceTracker.keys()) {
                if (!activeStaffThisTick.has(memberId)) {
                    staffVoiceTracker.delete(memberId);
                }
            }
        } catch (e) {
            console.error('[VOICE PRESENCE ERROR]', e);
        }
    }, 60 * 1000);

    console.log(`🎙️ [PRESENCE] Voice presence scheduler started (${minutesRequired} min interval).`);
}

module.exports = { 
    handleStaffAppButton, 
    handleStaffAppModal, 
    handleVoiceInterviewButton, 
    handleVoiceInterviewModal, 
    addPoints, 
    getPoints, 
    handlePointsCommand, 
    startVoicePresenceScheduler,
    isStaffMember,
    getAllAuthorizedStaffRoleIds
};
