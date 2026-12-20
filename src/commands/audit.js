const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const { runManualAudit, buildAuditStats } = require('../systems/weeklyAuditSystem.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('audit')
        .setDescription('⚖️ نظام التدقيق والمحاسبة الإدارية العالمية')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
        .addSubcommand(sub =>
            sub.setName('run')
                .setDescription('إرسال لوحة المحاسبة والتدقيق الفخمة إلى روم الاعتماد')
        )
        .addSubcommand(sub =>
            sub.setName('stats')
                .setDescription('عرض مؤشرات ونسب الالتزام الإداري الفورية')
        )
        .addSubcommand(sub =>
            sub.setName('underperformers')
                .setDescription('عرض كشف مباشر بجميع الإداريين المقصرين والمستحقين للمحاسبة')
        ),

    async execute(interaction) {
        await interaction.deferReply({ ephemeral: true });

        const subcommand = interaction.options.getSubcommand();

        if (subcommand === 'run') {
            const res = await runManualAudit(interaction.client);
            return await interaction.editReply({ content: res.message });
        }

        if (subcommand === 'stats') {
            const stats = await buildAuditStats(interaction.guild);
            const totalUnder = stats.criticalUnderperformers.length + stats.underperformers.length;
            const totalGood = stats.achieved.length + stats.topPerformers.length;

            const embed = new EmbedBuilder()
                .setTitle('📊 مؤشرات الالتزام والأداء الإداري')
                .setColor(totalUnder > 0 ? '#E67E22' : '#2ECC71')
                .addFields(
                    { name: '👥 إجمالي الطاقم الخاضع للتقييم', value: `\`${stats.totalEvaluated}\` إداري`, inline: true },
                    { name: '📈 نسبة الالتزام العام', value: `\`${stats.commitmentRate}%\``, inline: true },
                    { name: '🟢 الملتزمون بالهدف', value: `\`${totalGood}\` إداري`, inline: true },
                    { name: '🚨 المقصرون (حرج)', value: `\`${stats.criticalUnderperformers.length}\` إداري`, inline: true },
                    { name: '⚠️ المقصرون (دون الهدف)', value: `\`${stats.underperformers.length}\` إداري`, inline: true },
                    { name: '🌴 المجازون والمستثنون', value: `\`${stats.onLeave.length + stats.exempt.length}\``, inline: true }
                )
                .setFooter({ text: `${interaction.guild.name} • Audit System` })
                .setTimestamp();

            return await interaction.editReply({ embeds: [embed] });
        }

        if (subcommand === 'underperformers') {
            const stats = await buildAuditStats(interaction.guild);
            const allUnder = [...stats.criticalUnderperformers, ...stats.underperformers];

            if (allUnder.length === 0) {
                return await interaction.editReply({
                    content: '🌟 **رائع! لا يوجد أي إداري مقصر حالياً، جميع الطاقم ملتزم بالأهداف المطلوبة.**'
                });
            }

            const lines = allUnder.map((s, idx) => {
                const isCrit = s.weekly <= 0 || s.percentage < 25;
                const icon = isCrit ? '🔴' : '🟠';
                const tag = isCrit ? '`[حرج جداً - صفر نقاط]`' : '`[دون التارجت]`';
                return `**#${idx + 1}** ${icon} <@${s.userId}> (${s.displayName}) • **${s.rankName}** ${tag}\n└ النقاط: \`${s.weekly}/${s.target}\` (${s.percentage}%) • الإجمالي: \`${s.total}\` • الإنذارات: \`${s.strikes}\``;
            });

            const embed = new EmbedBuilder()
                .setTitle(`🚨 كشف الإداريين غير الملتزمين (${allUnder.length} إداري)`)
                .setColor('#E74C3C')
                .setDescription(lines.join('\n\n').slice(0, 4000))
                .setFooter({ text: 'استخدم /audit run لإرسال لوحة التحكم والمحاسبة الفورية' })
                .setTimestamp();

            return await interaction.editReply({ embeds: [embed] });
        }
    }
};
