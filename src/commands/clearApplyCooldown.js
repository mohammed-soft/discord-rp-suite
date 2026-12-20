const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder, MessageFlags } = require('discord.js');
const staffConfig = require('../config/staffManagement.config.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('clear_apply_cooldown')
        .setDescription('إلغاء كولداون التقديم لعضو (مسؤولو فرز التقديم + لوق)')
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageRoles)
        .addUserOption(option =>
            option.setName('member')
                .setDescription('العضو المراد إلغاء كولداون التقديم له')
                .setRequired(true)
        ),

    async execute(interaction) {
        await interaction.deferReply({ flags: [MessageFlags.Ephemeral] });

        const targetUser = interaction.options.getUser('member');
        const member = await interaction.guild.members.fetch(targetUser.id).catch(() => null);

        if (!member) {
            return interaction.editReply({ content: '❌ لم يتم العثور على هذا العضو في السيرفر.' });
        }

        // Remove temporary rejection role if member has it
        const rejectRoleId = staffConfig.STAFF_APPLICATION?.TEMPORARY_REJECTED_ROLE_ID || 'YOUR_DISCORD_ID'; // Reviewable Ban Role (رتبة باند قابلة للمراجعة)
        if (rejectRoleId && member.roles.cache.has(rejectRoleId)) {
            await member.roles.remove(rejectRoleId).catch(() => {});
        }

        const embed = new EmbedBuilder()
            .setTitle('✅ تم تصفير كولداون التقديم الإداري')
            .setColor('#2ECC71')
            .setDescription(`تم إلغاء مهلة الانتظار بنجاح للعضو <@${member.id}>، وبإمكانه الآن إعادة التقديم على الإدارة.`)
            .addFields(
                { name: 'العضو', value: `<@${member.id}> (${member.user.tag})`, inline: true },
                { name: 'بواسطة المسؤول', value: `<@${interaction.user.id}>`, inline: true }
            )
            .setFooter({ text: 'Discord RP Suite • نظام التقديم الإداري' })
            .setTimestamp();

        await interaction.editReply({ embeds: [embed] });

        // Log in staff review log channel if configured
        const logChannelId = staffConfig.STAFF_APPLICATION?.WRITTEN_LOG_CHANNEL_ID;
        if (logChannelId) {
            const logChannel = interaction.guild.channels.cache.get(logChannelId);
            if (logChannel) {
                await logChannel.send({ embeds: [embed] }).catch(() => {});
            }
        }
    }
};
