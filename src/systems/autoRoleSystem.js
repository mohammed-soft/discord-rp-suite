const { Events, EmbedBuilder } = require('discord.js');
const fs = require('fs');
const path = require('path');
const config = require('../config/config.js');
const { saveRoles } = require('../config/roles.js');
const { saveRolesForUser, readRolesForUser } = require('../database/initDatabase');

const dbPath = path.join(__dirname, '..', '..', 'user_roles.json');

function saveUserRoles(userId, rolesString) {
    void saveRolesForUser(userId, rolesString).catch(error => console.error('[DATABASE] Could not save roles:', error.message));
    let data = {};
    if (fs.existsSync(dbPath)) {
        try { data = JSON.parse(fs.readFileSync(dbPath, 'utf8')); } catch(e){}
    }
    data[userId] = rolesString;
    fs.writeFileSync(dbPath, JSON.stringify(data, null, 2));
}

async function getUserRoles(userId) {
    const databaseRoles = await readRolesForUser(userId).catch(() => null);
    if (databaseRoles !== null) return databaseRoles;
    if (fs.existsSync(dbPath)) {
        try { 
            const data = JSON.parse(fs.readFileSync(dbPath, 'utf8'));
            return data[userId];
        } catch(e){}
    }
    return null;
}

function registerAutoRoleEvents(client) {
    client.on(Events.GuildMemberRemove, async (member) => {
        const rolesString = saveRoles(member);
        if (rolesString) {
            saveUserRoles(member.id, rolesString);
        }
    });

    client.on(Events.GuildMemberAdd, async (member) => {
        // 1. Give Auto Role (Visitor)
        if (config.ROLES && config.ROLES.AUTOROLE_ID) {
            await member.roles.add(config.ROLES.AUTOROLE_ID).catch(console.error);
        }

        // 2. Auto Restore Roles
        if (config.ROLES && config.ROLES.AUTO_RESTORE) {
            const savedRoles = await getUserRoles(member.id);
            if (savedRoles) {
                const roleIds = savedRoles.split(',').filter(r => r);
                const validRoles = [];
                for (const rId of roleIds) {
                    if (member.guild.roles.cache.has(rId)) validRoles.push(rId);
                }
                
                if (validRoles.length > 0) {
                    await member.roles.add(validRoles).catch(console.error);
                    
                    if (config.ROLES.NOTIFY_ON_RESTORE) {
                        try {
                            const restoreDmEmbed = new EmbedBuilder()
                                .setTitle('✅ استرجاع الرتب السابقة')
                                .setDescription(config.ROLES.RESTORE_MESSAGE || 'تم استرجاع رتبك السابقة بنجاح!')
                                .setColor('#2ECC71')
                                .setFooter({ text: member.guild.name, iconURL: member.guild.iconURL({ dynamic: true }) ?? undefined })
                                .setTimestamp();
                            await member.send({ embeds: [restoreDmEmbed] });
                        } catch(e) {}
                    }
                }
            }
        }
    });
}

module.exports = { registerAutoRoleEvents };
