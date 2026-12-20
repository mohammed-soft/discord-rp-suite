const { SlashCommandBuilder } = require('discord.js');

function makeSetupAlias(name, sourcePath, description) {
    const base = require(sourcePath);
    const builder = new SlashCommandBuilder().setName(name).setDescription(description || base.data.description);
    if (base.data.default_member_permissions != null) {
        builder.setDefaultMemberPermissions(base.data.default_member_permissions);
    }
    return { data: builder, execute: base.execute };
}

module.exports = { makeSetupAlias };
