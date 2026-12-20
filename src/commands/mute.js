const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
const config = require('../config/config.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('mute')
        .setDescription('إعطاء ميوت لعضو')
        .addUserOption(option =>
            option.setName('user')
                .setDescription('العضو المراد إعطاؤه ميوت')
                .setRequired(true))
        .addStringOption(option =>
            option.setName('reason')
                .setDescription('سبب الميوت')
                .setRequired(false))
        .addIntegerOption(option =>
            option.setName('duration')
                .setDescription('مدة الميوت بالدقائق')
                .setRequired(false))
        .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers),

    async execute(interaction) {
        const user = interaction.options.getUser('user');
        const reason = interaction.options.getString('reason') || 'لم يتم تحديد سبب';
        const duration = interaction.options.getInteger('duration') || 60;
        const member = await interaction.guild.members.fetch(user.id).catch(() => null);

        if (!member) {
            return interaction.reply({ content: '❌ لم يتم العثور على العضو.', ephemeral: true });
        }

        if (member.id === interaction.user.id) {
            return interaction.reply({ content: '❌ لا يمكنك إعطاء نفسك ميوت.', ephemeral: true });
        }

        if (member.roles.highest.position >= interaction.member.roles.highest.position) {
            return interaction.reply({ content: '❌ لا يمكنك إعطاء ميوت لشخص لديه رتبة أعلى أو مساوية لرتبتك.', ephemeral: true });
        }

        const muteRoleId = config.WARNINGS_ENHANCED?.MUTE_ROLE_ID || config.PROTECTION?.MUTE_ROLE_ID;
        if (!muteRoleId) {
            return interaction.reply({ content: '❌ لم يتم تكوين رتبة الميوت.', ephemeral: true });
        }

        await interaction.deferReply();

        try {
            await member.roles.add(muteRoleId);
            
            const embed = new EmbedBuilder()
                .setTitle('🔇 إعطاء ميوت')
                .setColor('#E74C3C')
                .addFields(
                    { name: 'العضو', value: `<@${user.id}>`, inline: true },
                    { name: 'السبب', value: reason, inline: true },
                    { name: 'المدة', value: `${duration} دقيقة`, inline: true },
                    { name: 'المسؤول', value: `<@${interaction.user.id}>`, inline: true }
                )
                .setTimestamp();

            await interaction.editReply({ embeds: [embed] });

            // Persistent auto unmute
            const { registerActiveMute } = require('../systems/muteRecoverySystem');
            registerActiveMute(interaction.client, interaction.guild.id, user.id, duration, reason, interaction.user.id);

        } catch (error) {
            await interaction.editReply({ content: '❌ حدث خطأ أثناء إعطاء الميوت.' });
        }
    }
};