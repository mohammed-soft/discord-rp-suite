const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, PermissionFlagsBits } = require('discord.js');
const config = require('../config/config.js');

const summonConfig = config.SUMMON || {
    ENABLED: true,
    CATEGORY_ID: '',
    SUPPORT_ROLE_ID: '',
    BUTTON_LABEL: '📞 استدعاء المسؤول',
    BUTTON_EMOJI: '📞',
    EMBED_TITLE: '📞 نظام الاستدعاء',
    EMBED_DESCRIPTION: 'اضغط على الزر أدناه لاستدعاء مسؤول لمساعدتك',
    EMBED_COLOR: '#5C623C',
    COOLDOWN: 300, // 5 minutes
    LOG_CHANNEL_ID: ''
};

const activeSummons = new Map();
const summonCooldowns = new Map();

async function createSummonPanel(channel) {
    if (!summonConfig.ENABLED) return;

    const embed = new EmbedBuilder()
        .setTitle(summonConfig.EMBED_TITLE)
        .setDescription(summonConfig.EMBED_DESCRIPTION)
        .setColor(summonConfig.EMBED_COLOR)
        .setFooter({ text: 'Discord RP Suite • Summon System' })
        .setTimestamp();

    const row = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
            .setCustomId('summon_request')
            .setLabel(summonConfig.BUTTON_LABEL)
            .setEmoji(summonConfig.BUTTON_EMOJI)
            .setStyle(ButtonStyle.Primary)
    );

    await channel.send({ embeds: [embed], components: [row] });
}

async function handleSummonButton(interaction) {
    if (!summonConfig.ENABLED) return;

    const userId = interaction.user.id;
    const now = Date.now();

    // Check cooldown
    if (summonCooldowns.has(userId)) {
        const lastSummon = summonCooldowns.get(userId);
        if (now - lastSummon < summonConfig.COOLDOWN * 1000) {
            const remaining = Math.ceil((summonConfig.COOLDOWN * 1000 - (now - lastSummon)) / 1000);
            return interaction.reply({ 
                content: `❌ يجب عليك الانتظار ${remaining} ثانية قبل الاستدعاء مرة أخرى.`, 
                ephemeral: true 
            });
        }
    }

    // Check if user already has active summon
    if (activeSummons.has(userId)) {
        return interaction.reply({ 
            content: '❌ لديك استدعاء نشط بالفعل. انتظر رد المسؤول.', 
            ephemeral: true 
        });
    }

    // Create summon ticket
    try {
        const guild = interaction.guild;
        const category = guild.channels.cache.get(summonConfig.CATEGORY_ID);
        
        if (!category) {
            return interaction.reply({ 
                content: '❌ لم يتم العثور على فئة الاستدعاء.', 
                ephemeral: true 
            });
        }

        const channelName = `summon-${interaction.user.username}`;
        const channel = await guild.channels.create({
            name: channelName,
            type: 0, // GUILD_TEXT
            parent: category,
            permissionOverwrites: [
                {
                    id: guild.id,
                    deny: [PermissionFlagsBits.ViewChannel]
                },
                {
                    id: userId,
                    allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory]
                },
                {
                    id: summonConfig.SUPPORT_ROLE_ID,
                    allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory]
                }
            ]
        });

        const embed = new EmbedBuilder()
            .setTitle('📞 **استدعاء جديد**')
            .setDescription(`العضو: ${interaction.user}\nالآيدي: ${userId}`)
            .setColor(summonConfig.EMBED_COLOR)
            .addFields(
                { name: '⏰ الوقت', value: `<t:${Math.floor(now / 1000)}:f>`, inline: true },
                { name: '📍 القناة', value: `<#${interaction.channel.id}>`, inline: true }
            )
            .setFooter({ text: 'Discord RP Suite • Summon System' })
            .setTimestamp();

        const row = new ActionRowBuilder().addComponents(
            new ButtonBuilder()
                .setCustomId('summon_close')
                .setLabel('إغلاق الاستدعاء')
                .setStyle(ButtonStyle.Danger)
        );

        await channel.send({
            content: `<@&${summonConfig.SUPPORT_ROLE_ID}>`,
            embeds: [embed],
            components: [row]
        });

        // Track active summon
        activeSummons.set(userId, {
            channelId: channel.id,
            createdAt: now,
            originalChannel: interaction.channel.id
        });

        // Set cooldown
        summonCooldowns.set(userId, now);

        await interaction.reply({ 
            content: `✅ تم إنشاء استدعاء في ${channel}`, 
            ephemeral: true 
        });

        // Log to log channel
        if (summonConfig.LOG_CHANNEL_ID) {
            const logChannel = guild.channels.cache.get(summonConfig.LOG_CHANNEL_ID);
            if (logChannel) {
                const logEmbed = new EmbedBuilder()
                    .setTitle('📞 استدعاء جديد')
                    .setDescription(`العضو: ${interaction.user}`)
                    .setColor(summonConfig.EMBED_COLOR)
                    .addFields(
                        { name: 'القناة', value: `<#${channel.id}>`, inline: true },
                        { name: 'الوقت', value: `<t:${Math.floor(now / 1000)}:f>`, inline: true }
                    )
                    .setTimestamp();
                
                await logChannel.send({ embeds: [logEmbed] });
            }
        }

    } catch (error) {
        console.error('[SUMMON ERROR]', error);
        await interaction.reply({ 
            content: '❌ حدث خطأ أثناء إنشاء الاستدعاء.', 
            ephemeral: true 
        });
    }
}

async function handleSummonClose(interaction) {
    const channel = interaction.channel;
    
    // Find the user who created this summon
    let userId = null;
    for (const [id, data] of activeSummons.entries()) {
        if (data.channelId === channel.id) {
            userId = id;
            break;
        }
    }

    if (!userId) {
        return interaction.reply({ 
            content: '❌ لم يتم العثور على معلومات الاستدعاء.', 
            ephemeral: true 
        });
    }

    // Notify user
    try {
        const user = await interaction.client.users.fetch(userId);
        const summonDmEmbed = new EmbedBuilder()
            .setTitle('📞 استدعاء الإدارة')
            .setDescription(`✅ تم إغلاق تذكرة/جلسة الاستدعاء الخاصة بك في سيرفر **${interaction.guild.name}**.`)
            .setColor('#2ECC71')
            .setFooter({ text: interaction.guild.name, iconURL: interaction.guild.iconURL({ dynamic: true }) ?? undefined })
            .setTimestamp();
        await user.send({ embeds: [summonDmEmbed] });
    } catch (e) {}

    // Log closure
    if (summonConfig.LOG_CHANNEL_ID) {
        const logChannel = interaction.guild.channels.cache.get(summonConfig.LOG_CHANNEL_ID);
        if (logChannel) {
            const logEmbed = new EmbedBuilder()
                .setTitle('📞 إغلاق استدعاء')
                .setDescription(`تم إغلاق الاستدعاء بواسطة: ${interaction.user}`)
                .setColor('#E74C3C')
                .addFields(
                    { name: 'القناة', value: `<#${channel.id}>`, inline: true },
                    { name: 'الوقت', value: `<t:${Math.floor(Date.now() / 1000)}:f>`, inline: true }
                )
                .setTimestamp();
            
            await logChannel.send({ embeds: [logEmbed] });
        }
    }

    // Clean up
    activeSummons.delete(userId);
    
    await interaction.reply({ content: '✅ تم إغلاق الاستدعاء.' });
    setTimeout(() => channel.delete().catch(() => {}), 2000);
}

module.exports = { 
    createSummonPanel, 
    handleSummonButton, 
    handleSummonClose 
};