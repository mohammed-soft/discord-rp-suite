const { SlashCommandBuilder, ActionRowBuilder, ModalBuilder, TextInputBuilder, TextInputStyle } = require('discord.js');
const hrConfig = require('../config/hrDashboard.config.js');
const auditConfig = require('../config/audit.config.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('request-leave')
        .setDescription('تقديم طلب إجازة إدارية'),
    async execute(interaction) {
        const leaveRoleId = auditConfig.WEEKLY_AUDIT?.LEAVE_ROLE_ID || hrConfig.HR_DASHBOARD?.LEAVE_SETTINGS?.LEAVE_ROLE_ID;
        if (leaveRoleId && interaction.member.roles.cache.has(leaveRoleId)) {
            return interaction.reply({ content: hrConfig.HR_DASHBOARD?.MESSAGES?.ALREADY_ON_LEAVE || '❌ أنت في إجازة بالفعل.', ephemeral: true });
        }
        const leaveCfg = hrConfig.HR_DASHBOARD?.LEAVE_SETTINGS || {};
        const modal = new ModalBuilder().setCustomId('hr_leave_modal').setTitle('طلب إجازة');
        modal.addComponents(
            new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId('leave_reason').setLabel('سبب الإجازة').setStyle(TextInputStyle.Paragraph).setRequired(true)),
            new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId('leave_duration').setLabel(`المدة (أيام) ${leaveCfg.MIN_DURATION_DAYS || 1}-${leaveCfg.MAX_DURATION_DAYS || 365}`).setStyle(TextInputStyle.Short).setRequired(true))
        );
        await interaction.showModal(modal);
    }
};
