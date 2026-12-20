const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder, MessageFlags } = require('discord.js');
const fs = require('fs');
const path = require('path');

const notesFile = path.join(__dirname, '..', '..', 'data', 'user_notes.json');

function loadNotes() {
    try {
        if (!fs.existsSync(notesFile)) {
            const dir = path.dirname(notesFile);
            if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
            fs.writeFileSync(notesFile, JSON.stringify({}));
            return {};
        }
        return JSON.parse(fs.readFileSync(notesFile, 'utf8'));
    } catch (e) {
        return {};
    }
}

function saveNotes(data) {
    try {
        const dir = path.dirname(notesFile);
        if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
        fs.writeFileSync(notesFile, JSON.stringify(data, null, 2));
    } catch (e) {}
}

module.exports = {
    data: new SlashCommandBuilder()
        .setName('note')
        .setDescription('📝 نظام تسجيل واستعراض الملاحظات الإدارية')
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages)
        .addSubcommand(sub =>
            sub.setName('add')
                .setDescription('إضافة ملاحظة على لاعب أو إداري')
                .addUserOption(opt =>
                    opt.setName('user')
                        .setDescription('الشخص المراد تسجيل ملاحظة عليه')
                        .setRequired(true)
                )
                .addStringOption(opt =>
                    opt.setName('note')
                        .setDescription('نص الملاحظة')
                        .setRequired(true)
                )
                .addBooleanOption(opt =>
                    opt.setName('notify_user')
                        .setDescription('إشعار المستخدم في الخاص بالملاحظة؟ (الافتراضي: لا)')
                        .setRequired(false)
                )
        )
        .addSubcommand(sub =>
            sub.setName('view')
                .setDescription('استعراض كافة الملاحظات المسجلة على شخص')
                .addUserOption(opt =>
                    opt.setName('user')
                        .setDescription('الشخص المراد عرض ملاحظاته')
                        .setRequired(true)
                )
        ),

    async execute(interaction) {
        const subcommand = interaction.options.getSubcommand();
        const targetUser = interaction.options.getUser('user');
        const notes = loadNotes();

        if (subcommand === 'add') {
            await interaction.deferReply({ flags: [MessageFlags.Ephemeral] });
            const noteText = interaction.options.getString('note');
            const notifyUser = interaction.options.getBoolean('notify_user') || false;

            if (!notes[targetUser.id]) notes[targetUser.id] = [];
            notes[targetUser.id].push({
                note: noteText,
                adminId: interaction.user.id,
                adminTag: interaction.user.tag,
                date: new Date().toISOString()
            });
            saveNotes(notes);

            if (notifyUser) {
                const noteDmEmbed = new EmbedBuilder()
                    .setTitle('📝 ملاحظة إدارية جديدة')
                    .setColor('#5C623C')
                    .setDescription(`تم تسجيل ملاحظة إدارية في ملفك لدى سيرفر **${interaction.guild.name}**:\n\n> 📝 ${noteText}`)
                    .setFooter({ text: interaction.guild.name, iconURL: interaction.guild.iconURL({ dynamic: true }) ?? undefined })
                    .setTimestamp();
                targetUser.send({ embeds: [noteDmEmbed] }).catch(() => {});
            }

            const embed = new EmbedBuilder()
                .setTitle('📝 تم تسجيل الملاحظة بنجاح')
                .setColor('#5C623C')
                .addFields(
                    { name: 'الشخص', value: `<@${targetUser.id}>`, inline: true },
                    { name: 'بواسطة', value: `<@${interaction.user.id}>`, inline: true },
                    { name: 'الملاحظة', value: noteText, inline: false },
                    { name: 'إشعار الخاص', value: notifyUser ? '✅ تم الإرسال' : '❌ خاص للإدارة فقط', inline: true }
                )
                .setTimestamp();

            return interaction.editReply({ embeds: [embed] });
        }

        if (subcommand === 'view') {
            await interaction.deferReply({ flags: [MessageFlags.Ephemeral] });
            const userNotes = notes[targetUser.id] || [];

            if (userNotes.length === 0) {
                return interaction.editReply({ content: `ℹ️ لا توجد أي ملاحظات مسجلة على <@${targetUser.id}>.` });
            }

            const embed = new EmbedBuilder()
                .setTitle(`📝 سجل الملاحظات | ${targetUser.tag}`)
                .setColor('#5C623C')
                .setDescription(`إجمالي الملاحظات المسجلة: **${userNotes.length}**`)
                .setThumbnail(targetUser.displayAvatarURL({ dynamic: true }))
                .setTimestamp();

            userNotes.slice(0, 15).forEach((n, idx) => {
                const time = `<t:${Math.floor(new Date(n.date).getTime() / 1000)}:R>`;
                embed.addFields({
                    name: `ملاحظة #${idx + 1} (${time})`,
                    value: `> ${n.note}\n> 👮 مسجل بواسطة: <@${n.adminId}>`,
                    inline: false
                });
            });

            return interaction.editReply({ embeds: [embed] });
        }
    }
};
