const { SlashCommandBuilder, ActionRowBuilder, ModalBuilder, TextInputBuilder, TextInputStyle } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('resign')
        .setDescription('تقديم استقالة رسمية'),
    async execute(interaction) {
        const modal = new ModalBuilder().setCustomId('hr_resign_modal').setTitle('استقالة رسمية');
        modal.addComponents(
            new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId('resign_reason').setLabel('سبب الاستقالة').setStyle(TextInputStyle.Paragraph).setRequired(true))
        );
        await interaction.showModal(modal);
    }
};
