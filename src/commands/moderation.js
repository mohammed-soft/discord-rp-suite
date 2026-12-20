const { SlashCommandBuilder, EmbedBuilder, PermissionsBitField } = require('discord.js');
const channelsConfig = require('../config/channels.config.js');
const config = require('../config/config.js');
const { recordActivity } = require('../database/initDatabase');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('mod')
        .setDescription('أوامر الإدارة (حظر، تحذير، فك حظر، الخ)')
        .addSubcommand(sub => sub.setName('ban').setDescription('حظر لاعب').addUserOption(opt => opt.setName('user').setDescription('اللاعب').setRequired(true)).addStringOption(opt => opt.setName('reason').setDescription('السبب').setRequired(true)))
        .addSubcommand(sub => sub.setName('warn').setDescription('تحذير لاعب').addUserOption(opt => opt.setName('user').setDescription('اللاعب').setRequired(true)).addStringOption(opt => opt.setName('reason').setDescription('السبب').setRequired(true)))
        .addSubcommand(sub => sub.setName('unban').setDescription('فك حظر لاعب').addStringOption(opt => opt.setName('userid').setDescription('آيدي اللاعب').setRequired(true)).addStringOption(opt => opt.setName('reason').setDescription('السبب').setRequired(true)))
        .addSubcommand(sub => sub.setName('mute').setDescription('إسكات لاعب').addUserOption(opt => opt.setName('user').setDescription('اللاعب').setRequired(true)).addIntegerOption(opt => opt.setName('duration').setDescription('المدة بالدقائق').setRequired(true)).addStringOption(opt => opt.setName('reason').setDescription('السبب').setRequired(true))),
    
    async execute(interaction) {
        if (!interaction.member.permissions.has(PermissionsBitField.Flags.ManageMessages)) {
            return interaction.reply({ content: '❌ لا تملك صلاحية.', ephemeral: true });
        }

        const subCmd = interaction.options.getSubcommand();
        const reason = interaction.options.getString('reason');

        async function sendLog(channelId, embed) {
            try {
                const ch = interaction.guild.channels.cache.get(channelId);
                if (ch) await ch.send({ embeds: [embed] });
            } catch(e) {}
        }

        await interaction.deferReply({ ephemeral: true });

        if (subCmd === 'ban') {
            const user = interaction.options.getUser('user');
            try {
                await interaction.guild.members.ban(user, { reason });
                const embed = new EmbedBuilder().setTitle('🔴 حظر دائم | Ban').setColor('#FF0000').addFields({ name: '👤 العضو', value: user.tag, inline: true }, { name: '👮 الإداري', value: interaction.user.tag, inline: true }, { name: '📋 السبب', value: reason, inline: false }).setTimestamp();
                await sendLog(channelsConfig.CHANNELS.BAN_LOG_CHANNEL, embed);
                try {
                    const { addPoints } = require('../systems/staffSystem');
                    const pointsConfig = require('../config/points.config.js');
                    const pts = pointsConfig.POINTS_SYSTEM?.DASHBOARD?.BAN || 5;
                    await addPoints(interaction.user.id, pts, {
                        client: interaction.client,
                        guildId: interaction.guild.id,
                        actorId: interaction.user.id,
                        reason: `حظر لاعب (<@${user.id}>)`
                    }).catch(() => {});
                } catch(e) {}
                await interaction.editReply('✅ تم حظر ' + user.tag);
            } catch (e) {
                await interaction.editReply('❌ خطأ: ' + e.message);
            }
        } 
        else if (subCmd === 'warn') {
            const user = interaction.options.getUser('user');
            const member = await interaction.guild.members.fetch(user.id).catch(() => null);
            if (!member) {
                return await interaction.editReply('❌ العضو غير موجود في السيرفر.');
            }
            const { warnUser } = require('../systems/warningSystem');
            const warnRes = await warnUser(member, reason, interaction.user, interaction.guild);
            const count = warnRes.count || 1;
            await recordActivity(interaction.guild.id, 'warning_issued', interaction.user.id, user.id, { level: count, reason }).catch(() => {});
            try {
                const { addPoints } = require('../systems/staffSystem');
                const pointsConfig = require('../config/points.config.js');
                const pts = pointsConfig.POINTS_SYSTEM?.DASHBOARD?.WARN || 2;
                await addPoints(interaction.user.id, pts, {
                    client: interaction.client,
                    guildId: interaction.guild.id,
                    actorId: interaction.user.id,
                    reason: `تحذير لاعب (<@${user.id}>)`
                }).catch(() => {});
            } catch(e) {}
            await interaction.editReply(`✅ تم إعطاء تحذير لـ <@${user.id}> بنجاح. (إجمالي التحذيرات: ${count})`);
        }
        else if (subCmd === 'unban') {
            const userId = interaction.options.getString('userid');
            try {
                await interaction.guild.members.unban(userId, reason);
                const embed = new EmbedBuilder().setTitle('✅ فك الحظر | Unban').setColor('#00FF00').addFields({ name: '🆔 آيدي', value: userId, inline: true }, { name: '👮 الإداري', value: interaction.user.tag, inline: true }, { name: '📋 السبب', value: reason, inline: false }).setTimestamp();
                await sendLog(channelsConfig.CHANNELS.BAN_LOG_CHANNEL, embed);
                await interaction.editReply('✅ تم فك الحظر عن ' + userId);
            } catch (e) {
                await interaction.editReply('❌ تعذر فك الحظر.');
            }
        }
        else if (subCmd === 'mute') {
            const user = interaction.options.getUser('user');
            const duration = interaction.options.getInteger('duration');
            try {
                const member = await interaction.guild.members.fetch(user.id);
                await member.timeout(duration * 60 * 1000, reason);
                const embed = new EmbedBuilder().setTitle('⏰ إسكات مؤقت | Timeout').setColor('#5C623C').addFields({ name: '👤 العضو', value: user.tag, inline: true }, { name: '👮 الإداري', value: interaction.user.tag, inline: true }, { name: '⏰ المدة', value: String(duration) + ' دقائق', inline: true }, { name: '📋 السبب', value: reason, inline: false }).setTimestamp();
                await sendLog(channelsConfig.CHANNELS.MUTE_LOG_CHANNEL, embed);
                await interaction.editReply('✅ تم إسكات ' + user.tag + ' لمدة ' + String(duration) + ' دقائق.');
            } catch (e) {
                await interaction.editReply('❌ خطأ: ' + e.message);
            }
        }
    }
};