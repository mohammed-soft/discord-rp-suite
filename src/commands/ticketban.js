const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
const { addTicketBan, isUserTicketBanned } = require('../systems/ticketBanSystem');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('ticketban')
        .setDescription('🚫 حظر مستخدم من استخدام نظام التذاكر')
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages)
        .addUserOption(option =>
            option.setName('user')
                .setDescription('المستخدم المراد حظره')
                .setRequired(true)
        )
        .addStringOption(option =>
            option.setName('reason')
                .setDescription('سبب الحظر')
                .setRequired(false)
        ),

    async execute(interaction) {
        const targetUser = interaction.options.getUser('user');
        const reason = interaction.options.getString('reason') || 'مخالفة نظام التذاكر';

        if (targetUser.id === interaction.user.id) {
            return interaction.reply({ content: '❌ لا يمكنك حظر نفسك من التذاكر.', ephemeral: true });
        }

        const existing = isUserTicketBanned(targetUser.id);
        if (existing.banned) {
            return interaction.reply({ content: `⚠️ المستخدم <@${targetUser.id}> محظور مسبقاً من التذاكر.`, ephemeral: true });
        }

        addTicketBan(targetUser.id, interaction.user.id, reason);

        const embed = new EmbedBuilder()
            .setTitle('🚫 تم حظر مستخدم من التذاكر')
            .setColor('#E74C3C')
            .addFields(
                { name: 'المستخدم', value: `<@${targetUser.id}> (${targetUser.tag})`, inline: true },
                { name: 'بواسطة', value: `<@${interaction.user.id}>`, inline: true },
                { name: 'السبب', value: reason, inline: false }
            )
            .setFooter({ text: 'Discord RP Suite • نظام التذاكر' })
            .setTimestamp();

        await interaction.reply({ embeds: [embed] });

        // Send DM to user if possible
        const banDmEmbed = new EmbedBuilder()
            .setTitle('🚫 حظر من نظام التذاكر')
            .setColor('#E74C3C')
            .setDescription(`لقد تم حظرك من فتح التذاكر في سيرفر **${interaction.guild.name}**.\n\n> 📋 **السبب:** ${reason}`)
            .setFooter({ text: interaction.guild.name, iconURL: interaction.guild.iconURL({ dynamic: true }) ?? undefined })
            .setTimestamp();
        targetUser.send({ embeds: [banDmEmbed] }).catch(() => {});
    }
};
