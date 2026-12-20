const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const fs = require('fs');
const path = require('path');
const staffConfig = require('../config/staffManagement.config.js');
const auditConfig = require('../config/audit.config.js');
const { getPool } = require('../database/initDatabase');

const staffProfilesPath = path.join(__dirname, '..', '..', 'data', 'staff_profiles.json');
const staffPointsPath = path.join(__dirname, '..', '..', 'staff_points.json');

function loadLocalProfiles() {
    try {
        if (!fs.existsSync(staffProfilesPath)) return {};
        return JSON.parse(fs.readFileSync(staffProfilesPath, 'utf8'));
    } catch (e) {
        return {};
    }
}

function loadCOMMUNITYPoints() {
    try {
        if (!fs.existsSync(staffPointsPath)) return {};
        return JSON.parse(fs.readFileSync(staffPointsPath, 'utf8'));
    } catch (e) {
        return {};
    }
}

function saveLocalProfiles(data) {
    try {
        const dir = path.dirname(staffProfilesPath);
        if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
        fs.writeFileSync(staffProfilesPath, JSON.stringify(data, null, 2));
    } catch (e) {}
}

module.exports = {
    data: new SlashCommandBuilder()
        .setName('points')
        .setDescription('⭐ عرض نقاط وملف الإداري (حسابك أو إداري آخر)')
        .addUserOption(opt =>
            opt.setName('user')
                .setDescription('الإداري المراد الاستعلام عن نقاطه (اختياري)')
                .setRequired(false)
        ),

    async execute(interaction) {
        await interaction.deferReply();

        const targetUser = interaction.options.getUser('user') || interaction.user;
        const guild = interaction.guild;
        const targetMember = guild ? await guild.members.fetch(targetUser.id).catch(() => null) : null;

        // جلب بيانات الإداري من قاعدة البيانات أو التخزين المحلي
        const pool = getPool();
        let profile = null;

        if (pool) {
            try {
                const [rows] = await pool.query('SELECT * FROM staff_profiles WHERE user_id = ?', [targetUser.id]);
                if (rows && rows.length > 0) {
                    profile = rows[0];
                }
            } catch (e) {}
        }

        if (!profile) {
            const localProfiles = loadLocalProfiles();
            const COMMUNITYPoints = loadCOMMUNITYPoints();
            profile = localProfiles[targetUser.id] || {
                user_id: targetUser.id,
                username: targetUser.username,
                weekly_points: COMMUNITYPoints[targetUser.id] || 0,
                total_points: COMMUNITYPoints[targetUser.id] || 0,
                strikes_count: 0,
                last_activity: null
            };
        }

        const weeklyPoints = Number(profile.weekly_points) || 0;
        const totalPoints = Number(profile.total_points) || 0;
        const strikesCount = Number(profile.strikes_count) || 0;
        const lastActivity = profile.last_activity || profile.updated_at || null;

        // حساب التارجت الأسبوعي
        const target = auditConfig.WEEKLY_AUDIT?.WEEKLY_TARGET || 30;
        const isTargetReached = weeklyPoints >= target;
        const remainingWeekly = Math.max(0, target - weeklyPoints);

        // حساب شريط التقدم (10 مربعات)
        const percent = Math.min(100, Math.floor((weeklyPoints / target) * 100));
        const greenBoxes = Math.min(10, Math.floor(percent / 10));
        const whiteBoxes = Math.max(0, 10 - greenBoxes);
        const progressBar = '🟩'.repeat(greenBoxes) + '⬜'.repeat(whiteBoxes);

        // حالة الهدف الأسبوعي
        const targetStatus = isTargetReached 
            ? '✅ حققت التارجت! عمل رائع.' 
            : `⏳ متبقي: ${remainingWeekly} نقطة`;

        // حساب الرتبة التالية
        const ranks = staffConfig.STAFF_MANAGEMENT?.RANKS_HIERARCHY || [];
        // تصفية وترتيب الرتب تصاعدياً حسب النقاط المطلوبة
        const sortedRanks = [...ranks]
            .filter(r => r.requiredPoints > 0 && r.requiredPoints < 100000000)
            .sort((a, b) => a.requiredPoints - b.requiredPoints);

        let nextRank = null;
        for (const rank of sortedRanks) {
            if (rank.requiredPoints > totalPoints) {
                nextRank = rank;
                break;
            }
        }

        let nextRankText = '';
        if (nextRank) {
            const pointsNeeded = nextRank.requiredPoints - totalPoints;
            nextRankText = `| 🎖️ | ${nextRank.name} | ⏳ ${pointsNeeded} نقطة متبقية`;
        } else {
            nextRankText = '✅ كل الرتب محققة! أنت بالفعل في أعلى مستوى.';
        }

        // الإنذارات
        const maxStrikes = 3;
        const redStrikes = '🔴'.repeat(Math.min(maxStrikes, strikesCount));
        const whiteStrikes = '⚪'.repeat(Math.max(0, maxStrikes - strikesCount));
        const strikesDisplay = `${strikesCount}/${maxStrikes} ${redStrikes}${whiteStrikes}`;

        // آخر نشاط
        let lastActivityDisplay = 'لا يوجد';
        if (lastActivity) {
            const ts = Math.floor(new Date(lastActivity).getTime() / 1000);
            if (!isNaN(ts) && ts > 0) {
                lastActivityDisplay = `<t:${ts}:R>`;
            }
        }

        // اللون: أخضر إذا تم تحقيق التارجت، برتقالي إذا لم يتحقق
        const embedColor = isTargetReached ? '#2ecc71' : '#e67e22';

        const embed = new EmbedBuilder()
            .setColor(embedColor)
            .setAuthor({
                name: `الملف الإداري | ${targetUser.username}`,
                iconURL: targetUser.displayAvatarURL({ dynamic: true })
            })
            .setThumbnail(targetUser.displayAvatarURL({ dynamic: true, size: 256 }))
            .setDescription(
                `🏆 **الرصيد الكلي التراكمي**\n` +
                `**${totalPoints}** نقطة\n\n` +
                `🎯 **الرتبة التالية:**\n` +
                `${nextRankText}\n\n` +
                `────────────────────────\n\n` +
                `📅 **هذا الأسبوع:**\n` +
                `🎯 الهدف: ${weeklyPoints} / ${target} نقطة\n` +
                `${progressBar} ${percent}%\n` +
                `${targetStatus}\n\n` +
                `⚠️ **الإنذارات:** ${strikesDisplay}\n\n` +
                `*آخر نشاط:* ${lastActivityDisplay}`
            )
            .setFooter({
                text: `${guild?.name || 'Discord RP Suite'} • الإدارة`
            })
            .setTimestamp();

        await interaction.editReply({ embeds: [embed] });
    }
};
