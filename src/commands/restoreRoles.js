const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
const { readRolesForUser } = require('../database/initDatabase');
const config = require('../config/config.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('restore_roles')
        .setDescription('استرجاع رتب عضو محفوظة')
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageRoles)
        .addUserOption(o => o.setName('user').setDescription('العضو').setRequired(true)),
    async execute(interaction) {
        const user = interaction.options.getUser('user', true);
        const member = await interaction.guild.members.fetch(user.id).catch(() => null);
        if (!member) return interaction.reply({ content: '❌ العضو غير موجود.', ephemeral: true });
        const saved = await readRolesForUser(user.id);
        if (!saved) return interaction.reply({ content: '❌ لا توجد رتب محفوظة.', ephemeral: true });
        const roleIds = saved.split(',').filter(id => id && interaction.guild.roles.cache.has(id));
        if (!roleIds.length) return interaction.reply({ content: '❌ الرتب المحفوظة غير صالحة.', ephemeral: true });
        await member.roles.add(roleIds).catch(() => null);
        if (config.ROLES?.NOTIFY_ON_RESTORE) {
            const restoreEmbed = new EmbedBuilder()
                .setTitle('✅ استرجاع الرتب')
                .setDescription(config.ROLES.RESTORE_MESSAGE || 'تم استرجاع رتبك المحفوظة بنجاح!')
                .setColor('#2ECC71')
                .setFooter({ text: interaction.guild.name, iconURL: interaction.guild.iconURL({ dynamic: true }) ?? undefined })
                .setTimestamp();
            await member.send({ embeds: [restoreEmbed] }).catch(() => {});
        }
        await interaction.reply({ content: `✅ تم استرجاع ${roleIds.length} رتبة لـ ${user}.`, ephemeral: true });
    }
};
