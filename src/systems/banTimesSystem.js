const { EmbedBuilder } = require('discord.js');
const banConfig = require('../config/ban.config.js');
const config = require('../config/config.js');

function buildBanTimesEmbeds(guild) {
    const banList = banConfig.BAN_TIMES_LIST || {};
    const entries = Object.entries(banList);
    if (entries.length === 0) return [];

    const embeds = [];
    const serverName = config.SERVER_NAME || guild?.name || 'Discord RP Suite';
    const serverIcon = guild?.iconURL({ dynamic: true, size: 256 });
    const color = '#5C623C';

    const chunkSize = 20; // 20 fields per embed
    for (let i = 0; i < entries.length; i += chunkSize) {
        const chunk = entries.slice(i, i + chunkSize);
        const page = Math.floor(i / chunkSize) + 1;
        const totalPages = Math.ceil(entries.length / chunkSize);

        const embed = new EmbedBuilder()
            .setAuthor({
                name: `${serverName} • لائحة العقوبات ومدد الحظر`,
                iconURL: serverIcon
            })
            .setTitle(i === 0 ? '⚖️ جدول مدد الحظر والعقوبات الرسمية' : `⚖️ جدول مدد الحظر (صفحة ${page}/${totalPages})`)
            .setColor(color)
            .setFooter({
                text: `${serverName} • صفحة ${page} من ${totalPages}`,
                iconURL: serverIcon
            })
            .setTimestamp();

        if (i === 0) {
            embed.setDescription('> ⚠️ يرجى الالتزام بكافة بنود وقوانين الرول بلاي لضمان بيئة لعب عادلة وممتعة للجميع.');
        }

        for (const [violation, penalty] of chunk) {
            embed.addFields({
                name: `📌 ${violation}`,
                value: `> ${penalty}`,
                inline: false
            });
        }

        embeds.push(embed);
    }

    return embeds;
}

module.exports = {
    buildBanTimesEmbeds
};
