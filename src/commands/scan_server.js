const { SlashCommandBuilder, PermissionsBitField, ChannelType } = require('discord.js');
const fs = require('fs');
const path = require('path');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('scan_server')
        .setDescription('فحص كامل السيرفر واستخراج أسماء الأقسام والرومات وأيدياتها (خاص بالإدارة)')
        .setDefaultMemberPermissions(PermissionsBitField.Flags.Administrator),
    
    async execute(interaction) {
        await interaction.deferReply({ ephemeral: true });

        const guild = interaction.guild;
        const channels = guild.channels.cache;

        let output = '📌 **تقرير السيرفر (Server Structure)**\n';
        output += '**اسم السيرفر:** ' + guild.name + '\n';
        output += '**عدد القنوات الكلي:** ' + channels.size + '\n\n';

        const categories = channels.filter(c => c.type === ChannelType.GuildCategory).sort((a, b) => a.position - b.position);
        
        let fileContent = '=== Server Structure: ' + guild.name + ' ===\n\n';

        categories.forEach(category => {
            output += '📁 **' + category.name + '** [' + category.id + ']\n';
            fileContent += '[Category] ' + category.name + ' (ID: ' + category.id + ')\n';

            const children = channels.filter(c => c.parentId === category.id).sort((a, b) => a.position - b.position);
            children.forEach(child => {
                const typeIcon = child.type === ChannelType.GuildVoice ? '🔊' : '💬';
                output += '  ├─ ' + typeIcon + ' ' + child.name + ' [' + child.id + ']\n';
                fileContent += '    -> [' + (child.type === ChannelType.GuildVoice ? 'Voice' : 'Text') + '] ' + child.name + ' (ID: ' + child.id + ')\n';
            });
            output += '\n';
            fileContent += '\n';
        });

        const dumpPath = path.join(__dirname, '..', '..', 'server_structure.txt');
        fs.writeFileSync(dumpPath, fileContent, 'utf8');

        if (output.length > 2000) {
            await interaction.editReply({ content: '✅ تم استخراج البيانات بنجاح في السيرفر المحلي. (ملف server_structure.txt)' });
            await interaction.followUp({ content: output.substring(0, 1900) + '...', ephemeral: true });
        } else {
            await interaction.editReply({ content: output });
        }
    }
};
