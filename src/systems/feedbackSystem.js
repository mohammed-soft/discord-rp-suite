const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const channelsConfig = require('../config/channels.config.js');
const voiceConfig = require('../config/voice.config.js');

async function sendFeedbackDM(client, userId, adminId, type, contextInfo) {
    const user = await client.users.fetch(userId).catch(() => null);
    if (!user) return;
    
    let title = '⭐ نظام التقييم الإداري';
    let desc = `كيف كان تقييمك لتعامل الإداري <@${adminId}> معك؟`;
    
    if (type === 'ticket') {
        title = '⭐ تقييم خدمة التذاكر';
        desc = `لقد تم إغلاق تذكرتك (${contextInfo || 'تذكرة'}). كيف تقيم تعامل الإداري <@${adminId}>؟`;
    } else if (type === 'activation') {
        title = '⭐ تقييم تفعيل اللاعبين';
        desc = `لقد قمت بإجراء مقابلة تفعيل. كيف تقيم تعامل الإداري <@${adminId}>؟`;
    } else if (type === 'interview') {
        title = '⭐ تقييم مقابلة الإدارة';
        desc = `لقد قمت بإجراء مقابلة الانضمام للطاقم الإداري. كيف تقيم تعامل الإداري <@${adminId}>؟`;
    } else if (type === 'support') {
        title = '⭐ تقييم الدعم الفني الصوتي';
        desc = `لقد قمت بزيارة الدعم الفني الصوتي مع الإداري <@${adminId}>.\nيرجى تقييم جودة الخدمة عبر النجوم أدناه:`;
    }
    
    const guild = client.guilds.cache.first();
    const serverName = guild?.name || 'Discord RP Suite';

    const embed = new EmbedBuilder()
        .setTitle(title)
        .setColor('#5C623C')
        .setDescription(desc)
        .addFields(
            { name: '👮 الإداري المسؤول', value: `<@${adminId}>`, inline: true },
            { name: '📌 نوع الخدمة', value: contextInfo || type, inline: true }
        )
        .setFooter({ 
            text: serverName + ' • تقييم الإدارة', 
            iconURL: guild?.iconURL({ dynamic: true }) ?? undefined 
        })
        .setTimestamp();
        
    const row = new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId(`rate_1_${adminId}_${type}`).setLabel('⭐ 1').setStyle(ButtonStyle.Secondary),
        new ButtonBuilder().setCustomId(`rate_2_${adminId}_${type}`).setLabel('⭐⭐ 2').setStyle(ButtonStyle.Secondary),
        new ButtonBuilder().setCustomId(`rate_3_${adminId}_${type}`).setLabel('⭐⭐⭐ 3').setStyle(ButtonStyle.Primary),
        new ButtonBuilder().setCustomId(`rate_4_${adminId}_${type}`).setLabel('⭐⭐⭐⭐ 4').setStyle(ButtonStyle.Primary),
        new ButtonBuilder().setCustomId(`rate_5_${adminId}_${type}`).setLabel('⭐⭐⭐⭐⭐ 5').setStyle(ButtonStyle.Success)
    );
    
    try {
        await user.send({ embeds: [embed], components: [row] });
    } catch(e) {
        console.error('[FEEDBACK] Could not send DM to', userId);
    }
}

async function handleFeedbackButtons(interaction) {
    if (!interaction.customId.startsWith('rate_')) return;
    
    const parts = interaction.customId.split('_');
    const stars = parts[1]; // '1'..'5' or 'good'/'bad'
    const adminId = parts[2];
    const type = parts[3];
    
    let starCount = 5;
    let ratingStars = '⭐⭐⭐⭐⭐';
    let color = '#2ECC71';

    if (stars === '1') {
        starCount = 1;
        ratingStars = '⭐ (1/5 - سيء جداً)';
        color = '#E74C3C';
    } else if (stars === '2') {
        starCount = 2;
        ratingStars = '⭐⭐ (2/5 - غير راضٍ)';
        color = '#E67E22';
    } else if (stars === '3') {
        starCount = 3;
        ratingStars = '⭐⭐⭐ (3/5 - مقبول)';
        color = '#F1C40F';
    } else if (stars === '4') {
        starCount = 4;
        ratingStars = '⭐⭐⭐⭐ (4/5 - جيد جداً)';
        color = '#3498DB';
    } else if (stars === '5') {
        starCount = 5;
        ratingStars = '⭐⭐⭐⭐⭐ (5/5 - ممتاز)';
        color = '#2ECC71';
    } else if (stars === 'bad') {
        starCount = 1;
        ratingStars = '⭐ (غير راضٍ)';
        color = '#E74C3C';
    } else {
        starCount = 5;
        ratingStars = '⭐⭐⭐⭐⭐ (راضٍ)';
        color = '#2ECC71';
    }
    
    const embed = new EmbedBuilder()
        .setTitle('✅ تم استلام تقييمك بنجاح')
        .setColor(color)
        .setDescription(`شكراً لك! لقد قمت بتقييم الإداري <@${adminId}> بـ:\n> **${ratingStars}**\n\nرأيك مهم جداً لنا ويساهم في رفع جودة الخدمات داخل السيرفر.`)
        .setFooter({ text: interaction.guild?.name || 'Discord RP Suite' })
        .setTimestamp();
        
    await interaction.update({ embeds: [embed], components: [] }).catch(()=>{});
    
    // Log the rating to RATING_LOG_CHANNEL_ID
    const logChannelId = voiceConfig.VOICE_QUEUE?.RATING_LOG_CHANNEL_ID || channelsConfig.CHANNELS?.POINT_BY_MANAGEMENT;
    
    let logChannel = null;
    if (logChannelId) {
        logChannel = interaction.client.channels.cache.get(logChannelId) || await interaction.client.channels.fetch(logChannelId).catch(() => null);
    }
    if (logChannel) {
        const logEmbed = new EmbedBuilder()
            .setTitle('📥 تقييم خدمة جديد | Staff Rating')
            .setColor(color)
            .addFields(
                { name: '👤 اللاعب المقيِّم', value: `<@${interaction.user.id}> (${interaction.user.tag})`, inline: true },
                { name: '👮 الإداري المقيَّم', value: `<@${adminId}>`, inline: true },
                { name: '⭐ التقييم الممنوح', value: ratingStars, inline: true },
                { name: '📌 نوع الخدمة', value: type || 'دعم فني', inline: true },
                { name: '🕒 وقت التقييم', value: `<t:${Math.floor(Date.now() / 1000)}:f>`, inline: true }
            )
            .setThumbnail(interaction.user.displayAvatarURL({ dynamic: true }))
            .setTimestamp();
            
        await logChannel.send({ embeds: [logEmbed] }).catch(()=>{});
    }
    
    // Award admin points based on stars rating
    const pointsConfig = require('../config/points.config.js');
    const ratingPointsMap = pointsConfig.POINTS_SYSTEM?.RATING_POINTS || {
        1: -1,
        2: 0,
        3: 1,
        4: 1,
        5: 2
    };
    const pts = ratingPointsMap[starCount] !== undefined ? ratingPointsMap[starCount] : (starCount >= 4 ? 1 : 0);
    if (pts !== 0) {
        const { addPoints } = require('./staffSystem');
        await addPoints(adminId, pts, {
            client: interaction.client,
            guildId: interaction.guild?.id,
            actorId: interaction.user.id,
            reason: `تقييم خدمة (${starCount}/5 نجوم)`,
        }).catch(() => {});
    }
}

module.exports = { sendFeedbackDM, handleFeedbackButtons };
