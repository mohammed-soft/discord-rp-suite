const { SlashCommandBuilder, EmbedBuilder, MessageFlags } = require('discord.js');
const { getPool } = require('../database/initDatabase');
const config = require('../config/config.js');
const fs = require('fs');
const path = require('path');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('user-info')
        .setDescription('عرض ملف ومعلومات المواطن وسجل المغادرة والرتب')
        .addUserOption(option => 
            option.setName('target')
                .setDescription('العضو المراد عرض معلوماته')
                .setRequired(true)
        ),

    async execute(interaction) {
        await interaction.deferReply({ flags: [MessageFlags.Ephemeral] });

        const targetUser = interaction.options.getUser('target');
        let leaveCount = 0;
        let leaveTime = 0;
        let savedRoles = '';

        // Check MySQL or local file fallback
        const pool = getPool();
        if (pool) {
            try {
                const [rows] = await pool.query('SELECT * FROM leave_logs WHERE user_id = ?', [targetUser.id]);
                if (rows && rows.length > 0) {
                    leaveCount = rows[0].leave_count || 0;
                    leaveTime = rows[0].leave_time ? new Date(rows[0].leave_time).getTime() : 0;
                    savedRoles = rows[0].saved_roles || '';
                }
            } catch (e) {
                // fallback to local JSON
            }
        }

        if (!leaveCount) {
            try {
                const leaveLogsFile = path.join(__dirname, '..', '..', 'data', 'leave_logs.json');
                if (fs.existsSync(leaveLogsFile)) {
                    const logs = JSON.parse(fs.readFileSync(leaveLogsFile, 'utf8'));
                    if (logs[targetUser.id]) {
                        leaveCount = logs[targetUser.id].leave_count || 0;
                        leaveTime = logs[targetUser.id].last_leave || 0;
                        savedRoles = (logs[targetUser.id].saved_roles || []).join(',');
                    }
                }
            } catch (e) {}
        }

        const serverName = config.SERVER_NAME || interaction.guild.name;
        const embedColor = config.COLORS?.PRIMARY || '#9B59B6';

        const rolesFormatted = savedRoles
            ? savedRoles.split(',').filter(Boolean).map(r => `<@&${r}>`).join(' ')
            : 'لا يوجد';

        const lastLeaveFormatted = leaveTime
            ? `<t:${Math.floor(leaveTime / 1000)}:R>`
            : 'غير مسجل';

        const embed = new EmbedBuilder()
            .setTitle(`🔍 ملف المواطن: ${targetUser.username}`)
            .setColor(embedColor)
            .setAuthor({
                name: serverName,
                iconURL: interaction.guild.iconURL({ dynamic: true })
            })
            .setThumbnail(targetUser.displayAvatarURL({ dynamic: true, size: 256 }))
            .addFields(
                { name: '📊 مرات المغادرة', value: `${leaveCount}`, inline: true },
                { name: '🕒 تاريخ آخر خروج', value: lastLeaveFormatted, inline: true },
                { name: '🎭 الرتب المحفوظة', value: rolesFormatted, inline: false }
            )
            .setFooter({
                text: serverName,
                iconURL: interaction.guild.iconURL({ dynamic: true })
            })
            .setTimestamp();

        await interaction.editReply({ embeds: [embed] });
    }
};

