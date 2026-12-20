const { SlashCommandBuilder, EmbedBuilder, PermissionsBitField } = require('discord.js');
const rapConfig = require('../config/removeAdminPerm.config.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('remove_admin_perm')
        .setDescription('سحب صلاحية Administrator من جميع الرتب'),
    async execute(interaction) {
        // 1. Whitelist Check
        const isWhitelistedUser = rapConfig.WHITELIST.USER_IDS.includes(interaction.user.id);
        const isWhitelistedRole = interaction.member.roles.cache.some(r => rapConfig.WHITELIST.ROLE_IDS.includes(r.id));
        
        if (!isWhitelistedUser && !isWhitelistedRole) {
            return interaction.reply({ content: rapConfig.MESSAGES.PERMISSION_DENIED, ephemeral: true });
        }
        
        if (rapConfig.SETTINGS.REQUIRE_EXECUTOR_ADMIN && !interaction.member.permissions.has(PermissionsBitField.Flags.Administrator)) {
            return interaction.reply({ content: rapConfig.MESSAGES.PERMISSION_DENIED, ephemeral: true });
        }

        await interaction.deferReply({ ephemeral: true });
        
        let removedCount = 0;
        let skippedCount = 0;
        const botRolePosition = interaction.guild.members.me.roles.highest.position;

        for (const [roleId, role] of interaction.guild.roles.cache) {
            if (role.permissions.has(PermissionsBitField.Flags.Administrator)) {
                
                if (rapConfig.SETTINGS.SKIP_MANAGED_ROLES && role.managed) {
                    skippedCount++;
                    continue;
                }
                if (rapConfig.SETTINGS.SKIP_HIGHER_ROLES && role.position >= botRolePosition) {
                    skippedCount++;
                    continue;
                }
                
                try {
                    const newPerms = role.permissions.remove(PermissionsBitField.Flags.Administrator);
                    await role.setPermissions(newPerms);
                    removedCount++;
                } catch (e) {
                    skippedCount++;
                }
            }
        }

        const embed = new EmbedBuilder()
            .setTitle('🔐 تحديث الصلاحيات')
            .setColor(removedCount > 0 ? rapConfig.COLORS.SUCCESS : rapConfig.COLORS.WARNING)
            .setDescription(removedCount > 0 ? rapConfig.MESSAGES.SUCCESS : rapConfig.MESSAGES.NO_ADMIN_ROLES_FOUND)
            .addFields(
                { name: '✅ الرتب المعدلة', value: `${removedCount}`, inline: true },
                { name: '⚠️ الرتب المتخطاة', value: `${skippedCount}`, inline: true }
            );

        await interaction.editReply({ embeds: [embed] });
    }
};
