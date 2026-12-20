const { Events, ModalBuilder, TextInputBuilder, TextInputStyle, ActionRowBuilder, EmbedBuilder } = require('discord.js');
const config = require('../config/config.js');
const { addPoints } = require('../systems/staffSystem');
const dashConfig = config.DASHBOARD_ACTIONS;
const channelsConfig = config;
const pointsConfig = config;
const hrConfig = config;
const rulesConfig = require('../config/rules.config.js');
const { recordActivity } = require('../database/initDatabase');

// Systems
const { handleTicketSelect, handleTicketModal, handleTicketButton, handleTicketTransfer, closeTicket } = require('../systems/ticketSystem');
const { handleHRButton, handleHRModal } = require('../systems/hrSystem');
const { handleSuggestionButton, handleSuggestionModal } = require('../systems/suggestionSystem');
const { handleActivationButton, handleActivationModal, handleVoiceActivationButton, handleVoiceActivationModal } = require('../systems/activationSystem');
const { handleManageAdminButtons, handleManageAdminModals } = require('../systems/manageAdminSystem');
const manageAdmin = require('../commands/manage_admin');
const { handleFeedbackButtons } = require('../systems/feedbackSystem');
const { handleStaffAppButton, handleStaffAppModal, handleVoiceInterviewButton, handleVoiceInterviewModal } = require('../systems/staffSystem');
const { handleSupportSessionEnd } = require('./voiceStateUpdate');
const { handleCallupButton, handleCallupModal, handleCallupEnd } = require('../systems/callupSystem');
const { handleSummonButton, handleSummonClose } = require('../systems/summonSystem');
const { handleVoiceActivationButton: handleVoicePullButton } = require('../systems/voiceSystem');
const { handleAuditDashboardInteraction } = require('../systems/weeklyAuditSystem');
const { handleDashboardButton, handleDashboardModal } = require('../systems/dashboardActionsSystem');

module.exports = {
    name: Events.InteractionCreate,
    async execute(interaction) {
        if (interaction.isChatInputCommand()) {
            console.log(`⚡ [SLASH COMMAND] ${interaction.user.tag} used /${interaction.commandName} in #${interaction.channel?.name || "DM"}`);
            const command = interaction.client.commands.get(interaction.commandName);
            if (!command) return;
            try {
                await command.execute(interaction);
            } catch (error) {
                console.error('COMMAND ERROR:', error);
                if (interaction.replied || interaction.deferred) {
                    await interaction.followUp({ content: 'حدث خطأ ❌', ephemeral: true }).catch(() => {});
                } else {
                    await interaction.reply({ content: 'حدث خطأ ❌', ephemeral: true }).catch(() => {});
                }
            }
            return;
        }

        if (interaction.isChannelSelectMenu() || interaction.isRoleSelectMenu()) {
            if (interaction.customId.startsWith('setup_')) {
                const { handleSetupSelect } = require('../commands/setup');
                return await handleSetupSelect(interaction);
            }
            if (interaction.customId.startsWith('open_')) {
                const { handleOpenSelect } = require('../commands/open');
                return await handleOpenSelect(interaction);
            }
        }

        if (interaction.isStringSelectMenu()) {
            console.log(`📋 [SELECT MENU] ${interaction.user.tag} selected "${interaction.values?.[0]}" on "${interaction.customId}"`);
            
            if (interaction.customId.startsWith('select_qr_')) {
                const qrConfig = require('../config/quickReplies.templates.js');
                const selectedKey = interaction.values[0].replace('qr_', '');
                const replyData = qrConfig[selectedKey];
                
                if (replyData && replyData.message) {
                    await interaction.channel.send({ content: replyData.message });
                    await interaction.update({ content: '✅ تم إرسال الرد السريع.', components: [] });
                } else {
                    await interaction.update({ content: '❌ الرد غير متوفر.', components: [] });
                }
                return;
            }

            if (interaction.customId === 'select_ticket') {
                return await handleTicketSelect(interaction);
            }
            if (interaction.customId === 'ticket_transfer_select') {
                return await handleTicketTransfer(interaction);
            }
            const currentRulesConfig = require('../config/rules.config.js');
            if (interaction.customId === (currentRulesConfig.selectMenu?.customId || 'rules_category_select')) {
                const category = currentRulesConfig.categories?.find(item => item.id === interaction.values[0]);
                if (!category) return interaction.reply({ content: '❌ فئة القوانين غير موجودة.', ephemeral: true });
                const embed = new EmbedBuilder().setTitle(category.embed.title).setColor(category.embed.color || '#5C623C').setDescription(category.embed.description || ' ');
                if (category.embed.fields) embed.addFields(category.embed.fields);
                if (category.embed.footer) embed.setFooter(category.embed.footer);
                if (category.embed.timestamp) embed.setTimestamp();
                return interaction.reply({ embeds: [embed], ephemeral: true });
            }
        }

        if (interaction.isButton()) {
            console.log(`[🔵 InteractionCreate] نوع: Button | CustomID: ${interaction.customId} | User: ${interaction.user.username} (${interaction.user.id})`);
            try {
                // Setup Command Buttons
                if (interaction.customId.startsWith('setup_')) {
                    const { handleSetupButton } = require('../commands/setup');
                    return await handleSetupButton(interaction);
                }
                // Open Command Buttons
                if (interaction.customId.startsWith('open_btn_')) {
                    const { handleOpenButton } = require('../commands/open');
                    return await handleOpenButton(interaction);
                }
                // Callup Button
                if (interaction.customId === 'callup_start') {
                    if (await handleCallupButton(interaction)) return;
                }
                if (interaction.customId.startsWith('callup_end_')) {
                    if (await handleCallupEnd(interaction)) return;
                }

                // Support Voice Session End
                if (await handleSupportSessionEnd(interaction)) return;

                // Panels Deployment Buttons
                if (interaction.customId === 'ctrl_send_panels') {
                    return interaction.reply({ content: 'يمكنك استخدام أوامر الإرسال المخصصة (مثل /setup_tickets, /setup_hr, إلخ) لتنزيل اللوحات بأماكنها المحددة.', ephemeral: true });
                }
                if (interaction.customId === 'ctrl_reload_config') {
                    return interaction.reply({ content: '✅ تم إعادة تحميل الإعدادات (نظرياً).', ephemeral: true });
                }

                // Ticket Buttons
                if (interaction.customId.startsWith('ticket_') && interaction.customId !== 'ticket_transfer_select') {
                    return await handleTicketButton(interaction);
                }

                // HR Buttons
                const hrButtonIds = Object.values(hrConfig.HR_DASHBOARD?.BUTTONS || {}).map(button => button.CUSTOM_ID).filter(Boolean);
                if (interaction.customId.startsWith('hr_') || interaction.customId.startsWith('btn_') || hrButtonIds.includes(interaction.customId)) {
                    return await handleHRButton(interaction);
                }

                // Feedback Buttons
                if (interaction.customId.startsWith('rate_')) {
                    await handleFeedbackButtons(interaction);
                    return;
                }

                // Manage Admin Buttons
                if (interaction.customId.startsWith('manage_admin_')) {
                    await manageAdmin.handleButton(interaction);
                    return;
                }
                if (interaction.customId.startsWith('ma_')) {
                    await handleManageAdminButtons(interaction);
                    return;
                }

                // Staff App Buttons
                if (interaction.customId === 'staff_apply_btn' || interaction.customId === 'apply_staff' || interaction.customId.startsWith('written_')) {
                    await handleStaffAppButton(interaction);
                    return;
                }
                if (interaction.customId.startsWith('vi_')) {
                    await handleVoiceInterviewButton(interaction);
                    return;
                }

                // Suggestion Buttons
                if (interaction.customId.startsWith('suggest_')) {
                    return await handleSuggestionButton(interaction);
                }

                // Audit Dashboard Buttons
                if (interaction.customId.startsWith('audit_')) {
                    return await handleAuditDashboardInteraction(interaction);
                }

                // Activation Buttons
                if (interaction.customId.startsWith('act_') || interaction.customId.startsWith('apply_') || interaction.customId.startsWith('vc_act_')) {
                    await handleActivationButton(interaction);
                    return;
                }
                if (interaction.customId.startsWith('voice_act_pull_')) {
                    await handleVoicePullButton(interaction);
                    return;
                }

                // Summon Buttons
                if (interaction.customId === 'summon_request') {
                    await handleSummonButton(interaction);
                    return;
                }
                if (interaction.customId === 'summon_close') {
                    await handleSummonClose(interaction);
                    return;
                }

                // Dashboard Actions Buttons
                if (interaction.customId.startsWith('dash_')) {
                    if (await handleDashboardButton(interaction)) return;
                }

                // Voice Activation Buttons
                if (interaction.customId.startsWith('voice_act_pull_')) {
                    await handleVoiceActivationButton(interaction);
                    return;
                }
            } catch (err) {
                console.error('[BUTTON ERROR]', err);
                if (!interaction.replied && !interaction.deferred) {
                    await interaction.reply({ content: 'حدث خطأ أثناء معالجة الزر ❌', ephemeral: true }).catch(() => {});
                }
            }
            return;
        }

        if (interaction.isModalSubmit()) {
            console.log(`[🟣 InteractionCreate] نوع: Modal | CustomID: ${interaction.customId} | User: ${interaction.user.username} (${interaction.user.id})`);
            try {
            
            // Activation Modals
            if (interaction.customId === 'activation_modal' || interaction.customId.startsWith('act_') || interaction.customId.startsWith('vc_act_')) {
                return await handleActivationModal(interaction);
            }

            // Ticket close modal
            if (interaction.customId === 'ticket_close_modal') {
                return await closeTicket(interaction);
            }
            if (interaction.customId === 'callup_modal') {
                return await handleCallupModal(interaction);
            }
            if (interaction.customId.startsWith('ticket_form_')) {
                return await handleTicketModal(interaction);
            }

            // HR Modals
            if (interaction.customId.startsWith('hr_')) {
                return await handleHRModal(interaction);
            }
            
            
            
            // Manage Admin Modals
            if (interaction.customId.startsWith('manage_admin_modal_')) {
                await manageAdmin.handleModal(interaction);
                return;
            }
            if (interaction.customId.startsWith('ma_modal_pts_') || interaction.customId.startsWith('ma_fire_modal_')) {
                await handleManageAdminModals(interaction);
                return;
            }

            // Staff App Modals
            if (interaction.customId === 'staff_app_modal' || interaction.customId.startsWith('written_reject_modal_') || interaction.customId.startsWith('vi_reject_modal_') || interaction.customId.startsWith('vi_accept_modal_')) {
                await handleStaffAppModal(interaction);
                await handleVoiceInterviewModal(interaction);
                return;
            }

            // Suggestion Modals
            if (interaction.customId.startsWith('suggest_')) {
                return await handleSuggestionModal(interaction);
            }

            // Admin Dashboard Modals
            if (interaction.customId.startsWith('dash_')) {
                return await handleDashboardModal(interaction);
            }

            // Open System Modals
            if (interaction.customId.startsWith('open_modal_')) {
                const { handleOpenModal } = require('../commands/open');
                return await handleOpenModal(interaction);
            }

            // Setup System Modals
            if (interaction.customId.startsWith('setup_modal_')) {
                const { handleSetupModal } = require('../commands/setup');
                return await handleSetupModal(interaction);
            }
        } catch (modalErr) {
            console.error("[MODAL ERROR]", modalErr);
            if (!interaction.replied && !interaction.deferred) {
                await interaction.reply({ content: "حدث خطأ أثناء معالجة النموذج ❌", ephemeral: true }).catch(() => {});
            }
        }
        return;
    }
    }
};
