const { SlashCommandBuilder, ActionRowBuilder, StringSelectMenuBuilder, PermissionsBitField } = require('discord.js');
const qrConfig = require('../config/quickReplies.templates.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('qr')
        .setDescription('إرسال رد سريع في التذكرة (خاص بالإدارة)')
        .setDefaultMemberPermissions(PermissionsBitField.Flags.ManageMessages),
    async execute(interaction) {
        const keys = Object.keys(qrConfig);
        if (keys.length === 0) return interaction.reply({ content: 'لا توجد ردود سريعة مبرمجة.', ephemeral: true });

        // Split into chunks of 25 (Discord dropdown limit)
        const chunks = [];
        for (let i = 0; i < keys.length; i += 25) {
            chunks.push(keys.slice(i, i + 25));
        }

        const rows = [];
        chunks.forEach((chunk, index) => {
            const options = chunk.map(k => {
                const item = qrConfig[k];
                return {
                    label: (item.label || k).substring(0, 100),
                    description: (item.description || 'رد سريع').substring(0, 100),
                    value: 'qr_' + k
                };
            });

            const selectMenu = new StringSelectMenuBuilder()
                .setCustomId(`select_qr_${index}`)
                .setPlaceholder(`اختر رداً سريعاً (القائمة ${index + 1})`)
                .addOptions(options);
            
            rows.push(new ActionRowBuilder().addComponents(selectMenu));
        });

        await interaction.reply({ content: 'اختر الرد السريع الذي تود إرساله في هذه التذكرة:', components: rows, ephemeral: true });
    }
};