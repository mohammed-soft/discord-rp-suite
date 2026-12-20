const { Events, EmbedBuilder } = require('discord.js');
const fs = require('fs');
const path = require('path');
const welcomeConfig = require('../config/welcome.config.js');
const channelsConfig = require('../config/channels.config.js');
const { getPool } = require('../database/initDatabase');
const { saveRoles } = require('../config/roles.js');

const leaveLogsFilePath = path.join(__dirname, '..', '..', 'data', 'leave_logs.json');

function loadLeaveLogs() {
    try {
        if (!fs.existsSync(leaveLogsFilePath)) {
            const dir = path.dirname(leaveLogsFilePath);
            if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
            fs.writeFileSync(leaveLogsFilePath, JSON.stringify({}));
            return {};
        }
        return JSON.parse(fs.readFileSync(leaveLogsFilePath, 'utf8'));
    } catch (e) {
        return {};
    }
}

function saveLeaveLogs(data) {
    try {
        const dir = path.dirname(leaveLogsFilePath);
        if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
        fs.writeFileSync(leaveLogsFilePath, JSON.stringify(data, null, 2));
    } catch (e) {}
}

/**
 * تحديث وجلب عدد مرات المغادرة والرتب المحفوظة
 */
async function recordMemberLeave(member) {
    const userId = member.id;
    const now = Date.now();

    // 1. Roles formatting
    const rawRoles = member.roles?.cache ? member.roles.cache.filter(r => r.id !== member.guild.id) : [];
    const rolesList = rawRoles.size > 0 ? Array.from(rawRoles.values()) : [];
    const rolesString = rolesList.length > 0 
        ? rolesList.map(r => `<@&${r.id}>`).join(' ') 
        : 'بدون رتب';
    const rolesToSave = rolesList.map(r => r.id).join(',');

    // 2. Local JSON storage (reliable fallback)
    const logs = loadLeaveLogs();
    const userLog = logs[userId] || { leaveCount: 0 };
    userLog.leaveCount = (userLog.leaveCount || 0) + 1;
    userLog.lastLeave = now;
    userLog.savedRoles = rolesToSave;
    logs[userId] = userLog;
    saveLeaveLogs(logs);

    let leaveCount = userLog.leaveCount;

    // 3. MySQL database update if available
    try {
        const pool = getPool();
        if (pool) {
            await pool.query(
                `INSERT INTO leave_logs (user_id, leave_count, leave_time, saved_roles)
                 VALUES (?, 1, ?, ?)
                 ON DUPLICATE KEY UPDATE leave_count = leave_count + 1, leave_time = ?, saved_roles = ?`,
                [userId, now, rolesToSave, now, rolesToSave]
            );
            const [rows] = await pool.query('SELECT leave_count FROM leave_logs WHERE user_id = ?', [userId]);
            if (rows && rows[0]?.leave_count) {
                leaveCount = rows[0].leave_count;
            }
        }
    } catch (e) {
        // DB error is non-critical because local JSON already recorded it
    }

    return {
        leaveCount,
        rolesString
    };
}

/**
 * بناء إمبد المغادرة المطابق تماماً للبوت القديم
 */
function buildLeaveEmbed(member, leaveCount, rolesString) {
    const username = member.user?.username || member.user?.tag || 'مستخدم';
    const avatarURL = member.user?.displayAvatarURL ? member.user.displayAvatarURL({ dynamic: true }) : null;
    const guildName = member.guild?.name || 'Discord RP Suite';

    return new EmbedBuilder()
        .setColor(welcomeConfig.LEAVE_COLOR || '#b9eff0')
        .setAuthor({
            name: username,
            iconURL: avatarURL || undefined
        })
        .setDescription(`👋 <@${member.id}> غادر السيرفر`)
        .addFields(
            {
                name: '📉 عدد مرات المغادرة',
                value: String(leaveCount),
                inline: true
            },
            {
                name: '🎭 الرتب السابقة',
                value: rolesString || 'بدون رتب',
                inline: false
            }
        )
        .setFooter({
            text: `${guildName} • ${welcomeConfig.LEAVE_FOOTER || 'لوق المغادرة'}`
        })
        .setTimestamp();
}

module.exports = {
    name: Events.GuildMemberRemove,
    recordMemberLeave,
    buildLeaveEmbed,

    async execute(member) {
        if (!welcomeConfig.ENABLED_LEAVE) return;

        // تحديد روم المغادرة
        const leaveChannelId = welcomeConfig.LEAVE_CHANNEL_ID 
            || channelsConfig.CHANNELS?.DEFAULT_LEAVE 
            || 'YOUR_DISCORD_ID'; // Channel: leave [Text]

        const channel = member.guild.channels.cache.get(leaveChannelId)
            || member.guild.channels.cache.find(c => c.isTextBased() && (c.name.toLowerCase() === 'leave' || c.name.includes('مغادرة')));

        if (!channel) {
            console.warn(`[MEMBER LEAVE] Leave channel not found for guild ${member.guild.name}`);
            return;
        }

        try {
            const { leaveCount, rolesString } = await recordMemberLeave(member);
            const embed = buildLeaveEmbed(member, leaveCount, rolesString);

            await channel.send({ embeds: [embed] });
            console.log(`👋 [LEAVE LOG] Sent leave log for ${member.user?.tag || member.id} (Leave count: ${leaveCount}) to #${channel.name}`);
        } catch (error) {
            console.error('[MEMBER LEAVE ERROR]', error);
        }
    }
};