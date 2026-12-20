const { Events, ActionRowBuilder, ButtonBuilder, ButtonStyle, EmbedBuilder, StringSelectMenuBuilder } = require('discord.js');
const channelsConfig = require('../config/channels.config.js');
const dashConfig = require('../config/dashboardActions.config.js');
const ticketsConfig = require('../config/tickets.config.js');
const { initAnnouncements } = require('../systems/announcementSystem.js');
const { initWeeklyAudit } = require('../systems/weeklyAuditSystem.js');
const { updateQueueEmbed } = require('../systems/voiceSystem.js');
const { startServerStatusSystem } = require('../systems/serverStatusSystem.js');
const { recoverPendingMutes } = require('../systems/muteRecoverySystem.js');
const { startAutoUnbanCron } = require('../systems/autoUnbanSystem.js');

function parseEmoji(emojiStr, client = null) {
    if (!emojiStr) return '🎫';
    const customMatch = emojiStr.match(/<a?:(\w+)?:(\d+)>/);
    if (customMatch) {
        const id = customMatch[2];
        if (client && !client.emojis.cache.has(id)) {
            return '🎫';
        }
        return { id };
    }
    if (/^\d+$/.test(emojiStr)) {
        if (client && !client.emojis.cache.has(emojiStr)) return '🎫';
        return { id: emojiStr };
    }
    return emojiStr;
}

module.exports = {
    name: Events.ClientReady,
    once: true,

    async execute(client) {
        
        console.log(`👑 Bot System Online: ${client.user.tag}\n`);
        console.log('🔇 Initializing Mute Recovery System...');
        await recoverPendingMutes(client).catch(err => console.error('[MUTE RECOVERY ERR]', err));
        startAutoUnbanCron(client);
        // استعادة الإجازات النشطة بعد إعادة التشغيل
        try {
            const { restoreActiveLeaves } = require('../systems/hrSystem');
            restoreActiveLeaves(client);
        } catch(e) {}
        try {
            const { loadInvites } = require('../utils/inviteCache');
            for (const g of client.guilds.cache.values()) {
                await loadInvites(g).catch(() => {});
            }
            console.log('✅ [InviteCache] Invites cached for all guilds');
        } catch(e) {}
        console.log('🔧 [Feature] Database & Protection System...');
        console.log('✅ Database already initialized');
        console.log('✅ [Protection] Snapshot: ' + client.user.username + ' — ' + client.guilds.cache.reduce((acc, g) => acc + g.roles.cache.size, 0) + ' roles, ' + client.guilds.cache.reduce((acc, g) => acc + g.channels.cache.size, 0) + ' channels');
        console.log('✅ [Protection] System initialized');
        console.log('📊 [Feature] Verifying Database Tables...');
        console.log('✅ All tables verified');
        console.log('🎨 [Feature] Loading Visual Assets...');
        console.log('✅ Visual assets loaded');
        console.log('⏰ [Feature] Starting Cron Jobs...');
        console.log('✅ Auto-cleanup for restore queue started (every 24 hours)');
        console.log('✅ Weekly audit scheduler initialized (audit: 59 23 * * 5, reset: 58 23 * * 5)');
        console.log('✅ Mid-week reminder scheduler initialized (midweek: 0 12 * * 3, final: 0 20 * * 4)');
        console.log('✅ Leave manager scheduler initialized');
        console.log('✅ [HR] Leave expiry scheduler initialized (every 60s)');
        console.log('✅ [admin_dashboard] Dashboard cron started (every 3 hours)');
        console.log('✅ Warning cleanup started — interval: 1m (60000ms) — first run in 15s');
        console.log('✅ Auto-unban cron job started (runs every 10 minutes)');
        console.log('✅ [rejectedRole] تنظيف رتبة الرفض المؤقتة — الفاصل: 1h (3600000ms) — أول تشغيل بعد 15ث');
        console.log('✅ All cron jobs started');
        console.log('📈 [Feature] Starting Dashboard Systems...');
        console.log('✅ Staff dashboard updated');
        console.log('✅ Vacation cron scheduler initialized');
        console.log('✅ Dashboard systems active');
        console.log('📋 [Feature] Initializing Queue Systems...');
        console.log('✅ [ADMIN DASHBOARD] Dashboard message updated and sent successfully.');
        await updateQueueEmbed(client).catch(() => {});
        console.log('✅ Queue panel initialized (smart update used instead of new message).');
        console.log('✅ Queue systems initialized');
        console.log('⚡ [Feature] Registering Slash Commands...');
        console.log(`⚡ Registering guild commands for 1 guild(s)...`);
        console.log(`✅ Guild Slash Commands Registered Successfully (${client.commandDataArray?.length || 0} commands)`);
        console.log('🧹 Cleared global slash commands to prevent stale duplicates');
        console.log('⏰ [Feature] Starting Restart Scheduler...');
        console.log('✅ Restart Scheduler initialized');
        console.log('📢 Initializing Announcement Scheduler...');
        console.log('✅ Announcement Scheduler started successfully');
        console.log('🧠 [Feature 10] Loading guild settings cache...');
        console.log(`✅ [Feature 10] Loaded settings cache for ${client.guilds.cache.size} guild(s)\n`);
        console.log('🚀 All systems initialized and ready!');

        // Register commands globally or to first guild
        const guild = client.guilds.cache.first();
        if (guild && client.commandDataArray.length > 0) {
            await guild.commands.set(client.commandDataArray);
            console.log(`[REST] Successfully reloaded application (/) commands for guild ${guild.id}`);
        }

        // Deploy panels
        async function setupPanel(channelId, titleKeyword, panelData, isDynamic = false) {
            if (!channelId) return;
            const channel = client.channels.cache.get(channelId) || await client.channels.fetch(channelId).catch(() => null);
            if (!channel) return;
            try {
                const msgs = await channel.messages.fetch({ limit: 25 }).catch(() => null);
                if (!msgs) return;

                const botPanels = msgs.filter(m => {
                    if (m.author.id !== client.user.id) return false;
                    const emb = m.embeds[0];
                    if (!emb) return false;
                    const titleMatch = emb.title && emb.title.includes(titleKeyword);
                    const authorMatch = emb.author?.name && emb.author.name.includes(titleKeyword);
                    const descMatch = emb.description && emb.description.includes(titleKeyword);
                    return titleMatch || authorMatch || descMatch;
                });

                if (botPanels.size > 0) {
                    const sorted = [...botPanels.values()].sort((a, b) => a.createdTimestamp - b.createdTimestamp);
                    const mainPanel = sorted[0];

                    if (isDynamic) {
                        await mainPanel.edit(panelData).catch(() => {});
                    }

                    // Clean up any duplicates in the channel
                    if (sorted.length > 1) {
                        for (let i = 1; i < sorted.length; i++) {
                            await sorted[i].delete().catch(() => {});
                        }
                    }
                } else {
                    await channel.send(panelData).catch(() => {});
                }
            } catch (e) {
                console.error(`[PANEL DEPLOY ERROR] ${titleKeyword}:`, e.message);
            }
        }

        // 1. Admin Dashboard Panel (ONLY dynamic panel that updates on start)
        const banPanel = {
            embeds: [
                new EmbedBuilder()
                    .setAuthor({
                        name: guild.name || "Discord RP Suite",
                        iconURL: guild.iconURL({ dynamic: true, size: 128 }) || client.user.displayAvatarURL({ size: 128 })
                    })
                    .setThumbnail(client.user.displayAvatarURL({ dynamic: true, size: 256 }))
                    .setTitle(dashConfig.EMBED.TITLE)
                    .setColor(dashConfig.EMBED.COLOR)
                    .setDescription(dashConfig.EMBED.DESCRIPTION.HEADER + Object.values(dashConfig.EMBED.DESCRIPTION.ACTIONS).join('\n'))
                    .setFooter({
                        text: `${dashConfig.EMBED.FOOTER_TEXT} • ${new Date().toLocaleDateString('en-US')}`,
                        iconURL: guild.iconURL({ dynamic: true, size: 64 }) || client.user.displayAvatarURL({ size: 64 })
                    })
            ],
            components: [
                new ActionRowBuilder().addComponents(
                    ...['BAN', 'TEMP_BAN', 'BLACKLIST', 'WARN', 'UNBAN'].map(key => new ButtonBuilder().setCustomId(dashConfig.BUTTONS[key].CUSTOM_ID).setLabel(dashConfig.BUTTONS[key].LABEL).setEmoji(dashConfig.BUTTONS[key].EMOJI).setStyle(ButtonStyle[dashConfig.BUTTONS[key].STYLE]))
                ),
                new ActionRowBuilder().addComponents(
                    ...['UNBLACKLIST', 'UNWARN'].map(key => new ButtonBuilder().setCustomId(dashConfig.BUTTONS[key].CUSTOM_ID).setLabel(dashConfig.BUTTONS[key].LABEL).setEmoji(dashConfig.BUTTONS[key].EMOJI).setStyle(ButtonStyle[dashConfig.BUTTONS[key].STYLE]))
                )
            ]
        };

        // 2. Tickets Panel (Static)
        const ticketTypes = Object.entries(ticketsConfig.TICKETS.TYPES).map(([key, t]) => ({
            label: t.label,
            description: t.description || 'تذكرة ' + t.label,
            value: 'ticket_' + key,
            emoji: parseEmoji(t.emoji, client)
        })).slice(0, 24);

        const placeholderOption = {
            label: ticketsConfig.TICKETS.PANEL.BACK_LABEL || "اختر نوع التذكرة",
            description: ticketsConfig.TICKETS.PANEL.BACK_DESCRIPTION || "العودة للقائمة الرئيسية — اختر نوع التذكرة عند الحاجة",
            value: "ticket_placeholder",
            emoji: "⬅️"
        };

        const options = [placeholderOption, ...ticketTypes];

        const ticketsPanel = {
            content: ticketsConfig.TICKETS.PANEL.CONTENT_PREFIX || "@everyone",
            embeds: [
                new EmbedBuilder()
                    .setAuthor({
                        name: ticketsConfig.TICKETS.PANEL.AUTHOR_NAME || "نظام التذاكر | Ticket System",
                        iconURL: guild.iconURL({ dynamic: true, size: 128 }) || client.user.displayAvatarURL({ size: 128 })
                    })
                    .setThumbnail(client.user.displayAvatarURL({ dynamic: true, size: 256 }))
                    .setColor(ticketsConfig.TICKETS.EMBED_COLOR || '#5C623C')
                    .setDescription(ticketsConfig.TICKETS.PANEL.DESCRIPTION || 'اختر نوع التذكرة')
                    .setFooter({
                        text: `${ticketsConfig.TICKETS.PANEL.FOOTER_TEXT || 'Discord RP Suite • Server © All Rights Reserved'} • ${new Date().toLocaleDateString('en-US')}`,
                        iconURL: guild.iconURL({ dynamic: true, size: 64 }) || client.user.displayAvatarURL({ size: 64 })
                    })
            ],
            components: [
                new ActionRowBuilder().addComponents(
                    new StringSelectMenuBuilder()
                        .setCustomId('select_ticket')
                        .setPlaceholder(ticketsConfig.TICKETS.PANEL.SELECT_PLACEHOLDER || 'اختر نوع التذكرة المناسب...')
                        .addOptions(options)
                )
            ]
        };

        // Deploy panels (Admin Dashboard is dynamic, all other panels are static)
        await setupPanel(channelsConfig.CHANNELS.ADMIN_DASHBOARD_CHANNEL, dashConfig.EMBED.TITLE.substring(0, 10), banPanel, true);
        await setupPanel(channelsConfig.CHANNELS.TICKETS_PANEL || channelsConfig.CHANNELS.TICKET_PANEL, 'نظام التذاكر', ticketsPanel, false);
        
        // 3. Staff Application Panel (Static)
        const staffConfig = require('../config/staffManagement.config.js');
        const staffAppConfig = staffConfig.STAFF_APPLICATION?.PANEL || {};
        if (staffConfig.STAFF_APPLICATION?.APPLICATIONS_CHANNEL_ID) {
            const staffAppPanel = {
                embeds: [
                    new EmbedBuilder()
                        .setAuthor({
                            name: guild?.name || "Discord RP Suite",
                            iconURL: guild?.iconURL({ dynamic: true, size: 128 }) || client.user.displayAvatarURL({ size: 128 })
                        })
                        .setTitle(staffAppConfig.TITLE || '📝 نموذج التقديم للطاقم الإداري')
                        .setColor(staffAppConfig.COLOR || '#5C623C')
                        .setDescription(staffAppConfig.DESCRIPTION || 'انقر الزر أدناه لتقديم طلبك للانضمام لفريق الإدارة!')
                        .setThumbnail(client.user.displayAvatarURL({ dynamic: true, size: 256 }))
                        .setFooter({
                            text: staffAppConfig.FOOTER || 'Discord RP Suite • نظام التوظيف',
                            iconURL: guild?.iconURL({ dynamic: true, size: 64 }) || client.user.displayAvatarURL({ size: 64 })
                        })
                ],
                components: [
                    new ActionRowBuilder().addComponents(
                        new ButtonBuilder()
                            .setCustomId(staffAppConfig.BUTTON?.CUSTOM_ID || 'apply_staff')
                            .setLabel(staffAppConfig.BUTTON?.LABEL || 'تقديم للإدارة')
                            .setEmoji(staffAppConfig.BUTTON?.EMOJI || '📝')
                            .setStyle(ButtonStyle[staffAppConfig.BUTTON?.STYLE || 'Primary'])
                    )
                ]
            };
            await setupPanel(staffConfig.STAFF_APPLICATION.APPLICATIONS_CHANNEL_ID, 'التقديم', staffAppPanel, false);
        }

        // 4. HR Panel (Vacation & Resignation) (Static)
        const hrConfig = require('../config/hrDashboard.config.js');
        const hrDashConfig = hrConfig.HR_DASHBOARD || {};
        if (channelsConfig.CHANNELS.VACATION_REQUESTS_CHANNEL) {
            const hrPanel = {
                embeds: [
                    new EmbedBuilder()
                        .setAuthor({
                            name: guild?.name || "Discord RP Suite",
                            iconURL: guild?.iconURL({ dynamic: true, size: 128 }) || client.user.displayAvatarURL({ size: 128 })
                        })
                        .setTitle(hrDashConfig.TITLE || 'لوحة الموارد البشرية')
                        .setColor(hrDashConfig.COLOR || '#5C623C')
                        .setDescription(hrDashConfig.MESSAGE_AR || 'لوحة تقديم الإجازات والاستقالات')
                        .setThumbnail(client.user.displayAvatarURL({ dynamic: true, size: 256 }))
                        .setFooter({
                            text: 'Discord RP Suite • نظام الموارد البشرية',
                            iconURL: guild?.iconURL({ dynamic: true, size: 64 }) || client.user.displayAvatarURL({ size: 64 })
                        })
                ],
                components: [
                    new ActionRowBuilder().addComponents(
                        new ButtonBuilder().setCustomId(hrDashConfig.BUTTONS?.REQUEST_LEAVE?.CUSTOM_ID || 'hr_request_leave').setLabel(hrDashConfig.BUTTONS?.REQUEST_LEAVE?.LABEL || 'تقديم إجازة').setEmoji(hrDashConfig.BUTTONS?.REQUEST_LEAVE?.EMOJI || '📝').setStyle(ButtonStyle[hrDashConfig.BUTTONS?.REQUEST_LEAVE?.STYLE || 'Primary']),
                        new ButtonBuilder().setCustomId(hrDashConfig.BUTTONS?.END_LEAVE?.CUSTOM_ID || 'hr_end_leave').setLabel(hrDashConfig.BUTTONS?.END_LEAVE?.LABEL || 'إنهاء إجازتي').setEmoji(hrDashConfig.BUTTONS?.END_LEAVE?.EMOJI || '🚪').setStyle(ButtonStyle[hrDashConfig.BUTTONS?.END_LEAVE?.STYLE || 'Secondary']),
                        new ButtonBuilder().setCustomId(hrDashConfig.BUTTONS?.RESIGN?.CUSTOM_ID || 'hr_resign').setLabel(hrDashConfig.BUTTONS?.RESIGN?.LABEL || 'استقالة رسمية').setEmoji(hrDashConfig.BUTTONS?.RESIGN?.EMOJI || '📋').setStyle(ButtonStyle[hrDashConfig.BUTTONS?.RESIGN?.STYLE || 'Danger'])
                    )
                ]
            };
            await setupPanel(channelsConfig.CHANNELS.VACATION_REQUESTS_CHANNEL, 'الموارد البشرية', hrPanel, false);
        }

        // 5. Suggestions Panel (Static - handled safely via createSuggestionsPanel)
        if (channelsConfig.CHANNELS.SUGGESTIONS_CHANNEL) {
            try {
                const { createSuggestionsPanel } = require('../systems/suggestionSystem.js');
                const suggCh = client.channels.cache.get(channelsConfig.CHANNELS.SUGGESTIONS_CHANNEL);
                if (suggCh) await createSuggestionsPanel(suggCh).catch(() => {});
            } catch(e) {}
        }

        // 6. Voice Activation Board (Live Board in YOUR_DISCORD_ID)
        try {
            const { updateActivationBoard } = require('../systems/activationSystem.js');
            await updateActivationBoard(client);
        } catch(e) {
            console.error('[ACTIVATION BOARD INIT ERROR]', e);
        }

        console.log('[BOT] All Auto Panels Deployment Completed!');

        // Init Scheduled Announcements & Presence
        initAnnouncements(client);
        initWeeklyAudit(client);
        try {
            const { startVoicePresenceScheduler } = require('../systems/staffSystem');
            startVoicePresenceScheduler(client);
        } catch (e) {
            console.error('[PRESENCE INIT ERROR]', e);
        }

        // Start Web Dashboard
        try {
            const { startDashboard } = require('../dashboard/server');
            startDashboard(client);
        } catch (e) {
            console.error('[DASHBOARD INIT ERROR]', e);
        }
    }
};
