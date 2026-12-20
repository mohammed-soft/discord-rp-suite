const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const restoreCmd = require('./restoreRoles');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('return_roles')
        .setDescription('إعادة رتب عضو محفوظة')
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageRoles)
        .addUserOption(o => o.setName('user').setDescription('العضو').setRequired(true)),
    execute: restoreCmd.execute
};
