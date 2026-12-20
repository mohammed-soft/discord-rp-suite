const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
const { removeTicketBan, isUserTicketBanned } = require('../systems/ticketBanSystem');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('unticketban')
        .setDescription('✅ رفع حظر التذاكر عن مستخدم')
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages)
        .addUserOption(option =>
            option.setName('user')
                .setDescription('المستخدم المراد رفع حظره')
                .setRequired(true)
        ),

    async execute(interaction) {
        const targetUser = interaction.options.getUser('user');

        const existing = isUserTicketBanned(targetUser.id);
        if (!existing.banned) {
            return interaction.reply({ content: `⚠️ المستخدم <@${targetUser.id}> ليس محظوراً من التذاكر.`, ephemeral: true });
        }

        removeTicketBan(targetUser.id);

        const embed = new EmbedBuilder()
            .setTitle('✅ تم رفع حظر التذاكر')
            .setColor('#2ECC71')
            .addFields(
                { name: 'المستخدم', value: `<@${targetUser.id}> (${targetUser.tag})`, inline: true },
                { name: 'بواسطة', value: `<@${interaction.user.id}>`, inline: true }
            )
            .setFooter({ text: 'Discord RP Suite • نظام التذاكر' })
            .setTimestamp();

        await interaction.reply({ embeds: [embed] });

        const unbanDmEmbed = new EmbedBuilder()
            .setTitle('✅ رفع حظر التذاكر')
            .setColor('#2ECC71')
            .setDescription(`تم رفع حظر التذاكر عنك في سيرفر **${interaction.guild.name}**.\n\n> يمكنك الآن استخدام نظام التذاكر والتواصل مع الإدارة مجدداً.`)
            .setFooter({ text: interaction.guild.name, iconURL: interaction.guild.iconURL({ dynamic: true }) ?? undefined })
            .setTimestamp();
        targetUser.send({ embeds: [unbanDmEmbed] }).catch(() => {});
    }
};
