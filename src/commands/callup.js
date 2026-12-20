const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { executeCallup } = require('../systems/callupSystem');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('callup')
        .setDescription('استدعاء لاعب إلى روم الانتظار')
        .setDefaultMemberPermissions(PermissionFlagsBits.MoveMembers)
        .addUserOption(option => option.setName('user').setDescription('اللاعب المستهدف').setRequired(true))
        .addStringOption(option => option.setName('reason').setDescription('سبب الاستدعاء').setRequired(true)),
    async execute(interaction) {
        await executeCallup(interaction, interaction.options.getUser('user').id, interaction.options.getString('reason'));
    },
};
