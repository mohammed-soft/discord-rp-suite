const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
const { endLeave } = require('../systems/hrSystem');
const fs = require('fs');
const path = require('path');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('end-leave')
        .setDescription('طلب أو تنفيذ إنهاء الإجازة الإدارية الحالية')
        .addStringOption(option =>
            option.setName('reason')
                .setDescription('سبب طلب إنهاء الإجازة')
                .setRequired(true)
                .setMaxLength(500)
        )
        .addUserOption(option =>
            option.setName('user')
                .setDescription('الإداري المراد إنهاء إجازته (اختياري - مخصص لمسؤولي الإدارة)')
                .setRequired(false)
        ),

    async execute(interaction) {
        const reason = interaction.options.getString('reason');
        const targetUser = interaction.options.getUser('user') || interaction.user;

        // Check if user has active leave
        const leavesFile = path.join(__dirname, '..', '..', 'active_leaves.json');
        let leaves = {};
        try {
            if (fs.existsSync(leavesFile)) leaves = JSON.parse(fs.readFileSync(leavesFile, 'utf8'));
        } catch (e) {}

        const leaveInfo = leaves[targetUser.id];
        if (!leaveInfo) {
            return interaction.reply({
                content: `❌ ${targetUser.id === interaction.user.id ? 'ليس لديك إجازة نشطة حالياً.' : `المستخدم <@${targetUser.id}> ليس لديه إجازة نشطة حالياً.`}`,
                ephemeral: true
            });
        }

        // If target is someone else, check permissions
        if (targetUser.id !== interaction.user.id && !interaction.member.permissions.has(PermissionFlagsBits.ManageRoles)) {
            return interaction.reply({
                content: '❌ ليس لديك صلاحية إنهاء إجازة إداري آخر.',
                ephemeral: true
            });
        }

        await endLeave(interaction.client, targetUser.id, interaction.guild.id, reason);

        const embed = new EmbedBuilder()
            .setTitle('✅ تم إنهاء الإجازة الإدارية')
            .setColor('#2ECC71')
            .addFields(
                { name: 'الإداري', value: `<@${targetUser.id}>`, inline: true },
                { name: 'المنفذ', value: `<@${interaction.user.id}>`, inline: true },
                { name: 'سبب الإنهاء', value: reason, inline: false }
            )
            .setFooter({ text: 'Discord RP Suite • شؤون الإدارة' })
            .setTimestamp();

        await interaction.reply({ embeds: [embed] });
    }
};
