const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { createSuggestionsPanel } = require('../systems/suggestionSystem.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('suggestions')
        .setDescription('إرسال لوحة الاقتراحات في القناة (Send the suggestions panel)')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

    async execute(interaction) {
        await interaction.deferReply({ ephemeral: true }).catch(() => {});
        try {
            await createSuggestionsPanel(interaction.channel);
            await interaction.editReply('✅ تم إرسال لوحة الاقتراحات بنجاح!');
        } catch (error) {
            console.error('[SUGGESTIONS COMMAND ERROR]', error);
            await interaction.editReply('❌ حدث خطأ أثناء إرسال لوحة الاقتراحات: ' + error.message).catch(() => {});
        }
    }
};
