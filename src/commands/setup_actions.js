const { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, PermissionFlagsBits } = require('discord.js');
const dashConfig = require('../config/dashboardActions.config.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('setup_actions')
        .setDescription('🛡️ إرسال لوحة الإجراءات الإدارية في الروم الحالي')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

    async execute(interaction) {
        await interaction.deferReply({ ephemeral: true });

        const guild = interaction.guild;
        const client = interaction.client;

        const embed = new EmbedBuilder()
            .setAuthor({
                name: guild.name || "Discord RP Suite",
                iconURL: guild.iconURL({ dynamic: true, size: 128 }) || client.user.displayAvatarURL({ size: 128 })
            })
            .setThumbnail(client.user.displayAvatarURL({ dynamic: true, size: 256 }))
            .setTitle(dashConfig.EMBED.TITLE)
            .setColor(dashConfig.EMBED.COLOR || '#5C623C')
            .setDescription(dashConfig.EMBED.DESCRIPTION.HEADER + Object.values(dashConfig.EMBED.DESCRIPTION.ACTIONS).join('\n'))
            .setFooter({
                text: `${dashConfig.EMBED.FOOTER_TEXT} • ${new Date().toLocaleDateString('en-US')}`,
                iconURL: guild.iconURL({ dynamic: true, size: 64 }) || client.user.displayAvatarURL({ size: 64 })
            })
            .setTimestamp();

        const row1 = new ActionRowBuilder().addComponents(
            new ButtonBuilder().setCustomId(dashConfig.BUTTONS.BAN.CUSTOM_ID).setLabel(dashConfig.BUTTONS.BAN.LABEL).setEmoji(dashConfig.BUTTONS.BAN.EMOJI).setStyle(ButtonStyle[dashConfig.BUTTONS.BAN.STYLE] || ButtonStyle.Danger),
            new ButtonBuilder().setCustomId(dashConfig.BUTTONS.TEMP_BAN.CUSTOM_ID).setLabel(dashConfig.BUTTONS.TEMP_BAN.LABEL).setEmoji(dashConfig.BUTTONS.TEMP_BAN.EMOJI).setStyle(ButtonStyle[dashConfig.BUTTONS.TEMP_BAN.STYLE] || ButtonStyle.Danger),
            new ButtonBuilder().setCustomId(dashConfig.BUTTONS.BLACKLIST.CUSTOM_ID).setLabel(dashConfig.BUTTONS.BLACKLIST.LABEL).setEmoji(dashConfig.BUTTONS.BLACKLIST.EMOJI).setStyle(ButtonStyle[dashConfig.BUTTONS.BLACKLIST.STYLE] || ButtonStyle.Danger),
            new ButtonBuilder().setCustomId(dashConfig.BUTTONS.WARN.CUSTOM_ID).setLabel(dashConfig.BUTTONS.WARN.LABEL).setEmoji(dashConfig.BUTTONS.WARN.EMOJI).setStyle(ButtonStyle[dashConfig.BUTTONS.WARN.STYLE] || ButtonStyle.Secondary)
        );

        const row2 = new ActionRowBuilder().addComponents(
            new ButtonBuilder().setCustomId(dashConfig.BUTTONS.UNBAN.CUSTOM_ID).setLabel(dashConfig.BUTTONS.UNBAN.LABEL).setEmoji(dashConfig.BUTTONS.UNBAN.EMOJI).setStyle(ButtonStyle[dashConfig.BUTTONS.UNBAN.STYLE] || ButtonStyle.Success),
            new ButtonBuilder().setCustomId(dashConfig.BUTTONS.UNBLACKLIST.CUSTOM_ID).setLabel(dashConfig.BUTTONS.UNBLACKLIST.LABEL).setEmoji(dashConfig.BUTTONS.UNBLACKLIST.EMOJI).setStyle(ButtonStyle[dashConfig.BUTTONS.UNBLACKLIST.STYLE] || ButtonStyle.Success),
            new ButtonBuilder().setCustomId(dashConfig.BUTTONS.UNWARN.CUSTOM_ID).setLabel(dashConfig.BUTTONS.UNWARN.LABEL).setEmoji(dashConfig.BUTTONS.UNWARN.EMOJI).setStyle(ButtonStyle[dashConfig.BUTTONS.UNWARN.STYLE] || ButtonStyle.Primary)
        );

        await interaction.channel.send({ embeds: [embed], components: [row1, row2] });
        await interaction.editReply({ content: '✅ تم إرسال لوحة الإجراءات الإدارية بنجاح!' });
    }
};
