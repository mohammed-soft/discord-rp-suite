const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder, MessageFlags, ChannelType } = require('discord.js');
const { createTicketPanel } = require('../systems/ticketSystem');
const { isAuthorizedStaff } = require('../utils/permissions');
const { getAdminTicketStats, getPool } = require('../database/initDatabase');
const CONFIG = require('../config/config.js');

async function ensureSend(channel, interaction) {
    const me = channel.guild.members.me || await channel.guild.members.fetchMe().catch(() => null);
    const perms = me ? channel.permissionsFor(me) : null;
    if (!perms?.has(['ViewChannel', 'SendMessages', 'EmbedLinks'])) {
        await interaction.editReply(`❌ البوت لا يملك صلاحية الإرسال في <#${channel.id}>`);
        return false;
    }
    return true;
}

module.exports = {
    data: new SlashCommandBuilder()
        .setName('ticket')
        .setDescription('إدارة نظام التذاكر')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
        .addSubcommand(s => s.setName('panel').setDescription('إنشاء لوحة التذاكر في القناة الحالية'))
        .addSubcommand(s => s.setName('send').setDescription('إرسال بانل التذاكر في قناة محددة')
            .addChannelOption(o => o.setName('channel').setDescription('القناة').addChannelTypes(ChannelType.GuildText, ChannelType.GuildAnnouncement).setRequired(false)))
        .addSubcommand(s => s.setName('stats').setDescription('عرض إحصائيات تذاكر إداري')
            .addUserOption(o => o.setName('admin').setDescription('الإداري'))),
    async execute(interaction) {
        await interaction.deferReply({ flags: MessageFlags.Ephemeral }).catch(() => {});
        if (!isAuthorizedStaff(interaction)) {
            return interaction.editReply('❌ **عذراً، هذا الأمر مخصص للإدارة فقط!**');
        }
        const sub = interaction.options.getSubcommand();
        if (sub === 'panel') {
            if (!(await ensureSend(interaction.channel, interaction))) return;
            await createTicketPanel(interaction.channel);
            return interaction.editReply('✅ تم إرسال لوحة التذاكر بنجاح!');
        }
        if (sub === 'send') {
            const channel = interaction.options.getChannel('channel') || interaction.channel;
            if (!channel?.isTextBased()) return interaction.editReply('❌ يجب تحديد قناة نصية.');
            if (!(await ensureSend(channel, interaction))) return;
            await createTicketPanel(channel);
            return interaction.editReply(`✅ تم إرسال بانل التذاكر في <#${channel.id}>!`);
        }
        if (sub === 'stats') {
            if (!getPool()) return interaction.editReply('❌ قاعدة البيانات غير متاحة حالياً.');
            const admin = interaction.options.getUser('admin') || interaction.user;
            const stats = await getAdminTicketStats(interaction.guild.id, admin.id);
            if (!stats) return interaction.editReply('❌ لا توجد إحصائيات مسجلة لهذا الإداري حتى الآن!');
            const embed = new EmbedBuilder()
                .setColor(0x5865f2)
                .setTitle(`📊 إحصائيات التذاكر | ${admin.username}`)
                .setThumbnail(admin.displayAvatarURL({ forceStatic: false }))
                .addFields(
                    { name: '🙋‍♂️ تذاكر مستلمة', value: `\`${stats.tickets_claimed ?? 0}\``, inline: true },
                    { name: '🔒 تذاكر مغلقة', value: `\`${stats.tickets_closed ?? 0}\``, inline: true },
                    { name: '⭐ تقييم الأداء', value: `\`${stats.average_rating ? Number(stats.average_rating).toFixed(2) : '0.00'}/5.00\``, inline: true },
                    { name: '📈 إجمالي التقييمات', value: `\`${stats.rating_count ?? 0}\``, inline: true },
                    { name: '⏱️ آخر نشاط', value: stats.last_ticket_at ? `<t:${Math.floor(new Date(stats.last_ticket_at).getTime() / 1000)}:R>` : 'لا يوجد', inline: true }
                )
                .setFooter({ text: (CONFIG.VALUES_EXTENDED?.SERVER_NAME || CONFIG.SERVER_NAME || interaction.guild.name) + ' • نظام الإحصائيات' })
                .setTimestamp();
            return interaction.editReply({ embeds: [embed] });
        }
    }
};
