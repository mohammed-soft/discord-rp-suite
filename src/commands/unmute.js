const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
const config = require('../config/config.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('unmute')
        .setDescription('فك ميوت عن عضو')
        .addUserOption(option =>
            option.setName('user')
                .setDescription('العضو المراد فك ميوت عنه')
                .setRequired(true))
        .addStringOption(option =>
            option.setName('reason')
                .setDescription('سبب فك الميوت')
                .setRequired(false))
        .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers),

    async execute(interaction) {
        const user = interaction.options.getUser('user');
        const reason = interaction.options.getString('reason') || 'لم يتم تحديد سبب';
        const member = await interaction.guild.members.fetch(user.id).catch(() => null);

        if (!member) {
            return interaction.reply({ content: '❌ لم يتم العثور على العضو.', ephemeral: true });
        }

        const muteRoleId = config.WARNINGS_ENHANCED?.MUTE_ROLE_ID || config.PROTECTION?.MUTE_ROLE_ID;
        if (!muteRoleId) {
            return interaction.reply({ content: '❌ لم يتم تكوين رتبة الميوت.', ephemeral: true });
        }

        if (!member.roles.cache.has(muteRoleId)) {
            return interaction.reply({ content: '❌ هذا العضو ليس لديه ميوت.', ephemeral: true });
        }

        await interaction.deferReply();

        try {
            await member.roles.remove(muteRoleId);
            
            const { clearActiveMute } = require('../systems/muteRecoverySystem');
            clearActiveMute(interaction.guild.id, user.id);
            
            const embed = new EmbedBuilder()
                .setTitle('🔓 فك ميوت')
                .setColor('#2ECC71')
                .addFields(
                    { name: 'العضو', value: `<@${user.id}>`, inline: true },
                    { name: 'السبب', value: reason, inline: true },
                    { name: 'المسؤول', value: `<@${interaction.user.id}>`, inline: true }
                )
                .setTimestamp();

            await interaction.editReply({ embeds: [embed] });

            try {
                const dmEmbed = new EmbedBuilder()
                    .setTitle('🔓 فك ميوت | Unmute')
                    .setDescription(`✅ تم فك الميوت عنك في سيرفر **${interaction.guild.name}**.\n\n**السبب:** ${reason}`)
                    .setColor('#2ECC71')
                    .setFooter({ text: interaction.guild.name, iconURL: interaction.guild.iconURL({ dynamic: true }) ?? undefined })
                    .setTimestamp();
                await user.send({ embeds: [dmEmbed] });
            } catch (e) {}

        } catch (error) {
            await interaction.editReply({ content: '❌ حدث خطأ أثناء فك الميوت.' });
        }
    }
};