const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, PermissionFlagsBits, AuditLogEvent } = require('discord.js');
const config = require('../config/config.js');
const { 
    addWarningToDatabase, 
    getUserWarningsFromDatabase, 
    removeWarningFromDatabase, 
    clearUserWarningsInDatabase 
} = require('../database/initDatabase');

const warningConfig = config.WARNING_SYSTEM || {
    ENABLED: true,
    MAX_WARNINGS: 3,
    WARN_ACTION: 'MUTE',
    MUTE_ROLE_ID: '',
    MUTE_DURATION: 3600000,
    LOG_CHANNEL_ID: 'YOUR_DISCORD_ID', // Channel: #logs-channel [Text]
    WARN_REASON_REQUIRED: true,
    AUTO_WARN_EXPIRY: 2592000000,
    DM_WARNING: true,
    DM_MESSAGE: '⚠️ لقد تلقيت تحذيراً في السيرفر.\n\nالسبب: {reason}\nعدد التحذيرات: {count}/{max}'
};

const warningsConfigFile = require('../config/warnings.config.js');
const { isStaffMember } = require('./staffSystem');

function getModeratorId(moderator) {
    if (!moderator) return 'SYSTEM';
    if (typeof moderator === 'object') {
        return moderator.id || moderator.user?.id || 'SYSTEM';
    }
    return String(moderator || 'SYSTEM');
}

async function syncWarningRoles(member, count) {
    if (!member || !member.roles) return;
    try {
        const sysConfig = warningsConfigFile.WARNING_SYSTEM || warningConfig || {};
        const isStaff = isStaffMember(member);
        
        const normalRolesMap = sysConfig.WARNING_ROLES || {
            1: "YOUR_DISCORD_ID", // Warn 1 (إنذار 1 لاعبين)
            2: "YOUR_DISCORD_ID", // Warn 2 (إنذار 2 لاعبين)
            3: "YOUR_DISCORD_ID" // Warn 3 (إنذار 3 لاعبين)
        };
        const staffRolesMap = sysConfig.STAFF_WARNING_ROLES || {
            1: "YOUR_DISCORD_ID", // Warn Staff 1 (إنذار 1 إداريين)
            2: "YOUR_DISCORD_ID", // Warn Staff 2 (إنذار 2 إداريين)
            3: "YOUR_DISCORD_ID" // Warn Staff 3 (إنذار 3 إداريين)
        };

        const activeMap = (isStaff && Object.keys(staffRolesMap).length > 0) ? staffRolesMap : normalRolesMap;
        const targetRoleId = count > 0 ? (activeMap[count] || normalRolesMap[count] || null) : null;

        const allPossibleWarnRoles = [
            ...Object.values(normalRolesMap),
            ...Object.values(staffRolesMap)
        ].filter(Boolean);

        // Remove old / other warning roles
        for (const rId of allPossibleWarnRoles) {
            if (rId !== targetRoleId && member.roles.cache.has(rId)) {
                await member.roles.remove(rId).catch(err => console.error(`[WARN ROLE REMOVE ERROR ${rId}]`, err.message));
            }
        }

        // Add the current warning role
        if (targetRoleId && !member.roles.cache.has(targetRoleId)) {
            await member.roles.add(targetRoleId).catch(err => console.error(`[WARN ROLE ADD ERROR ${targetRoleId}]`, err.message));
            console.log(`✅ [WARN SYSTEM] Added warning role ${targetRoleId} to ${member.user?.tag || member.id} (Level: ${count})`);
        }

        // Handle punishment role on reaching max warnings (for players)
        const punishmentRoleId = sysConfig.PUNISHMENT_ROLE_ID;
        const maxWarns = sysConfig.MAX_WARNINGS || 3;
        if (punishmentRoleId) {
            if (count >= maxWarns && !isStaff) {
                if (!member.roles.cache.has(punishmentRoleId)) {
                    await member.roles.add(punishmentRoleId).catch(() => {});
                }
            } else if (count < maxWarns) {
                if (member.roles.cache.has(punishmentRoleId)) {
                    await member.roles.remove(punishmentRoleId).catch(() => {});
                }
            }
        }
    } catch (err) {
        console.error('[SYNC WARNING ROLES ERROR]', err);
    }
}

const userWarnings = new Map();
const warningHistory = new Map();

async function getUserWarnings(userId, guildId) {
    try {
        const dbWarnings = await getUserWarningsFromDatabase(userId, guildId);
        if (Array.isArray(dbWarnings) && dbWarnings.length > 0) {
            return dbWarnings.map(w => ({
                id: w.id,
                reason: w.reason,
                moderatorId: w.moderator_id,
                guildId: w.guild_id,
                timestamp: w.created_at ? new Date(w.created_at).getTime() : Date.now()
            }));
        }
    } catch (e) {
        console.error('[DATABASE ERROR] getting warnings:', e.message);
    }
    
    if (!userWarnings.has(userId)) {
        userWarnings.set(userId, []);
    }
    return userWarnings.get(userId);
}

async function getWarningCount(userId, guildId) {
    try {
        const dbWarnings = await getUserWarningsFromDatabase(userId, guildId);
        if (Array.isArray(dbWarnings)) {
            return dbWarnings.length;
        }
    } catch (e) {
        console.error('[DATABASE ERROR] getting warning count:', e.message);
    }
    const mem = userWarnings.get(userId) || [];
    return mem.length;
}

async function addWarning(userId, reason, moderatorId, guildId) {
    const safeModeratorId = getModeratorId(moderatorId);
    const warningId = Date.now();
    const warning = {
        id: warningId,
        reason,
        moderatorId: safeModeratorId,
        guildId,
        timestamp: Date.now()
    };
    
    // Add to database
    try {
        const autoExpiry = warningsConfigFile.WARNING_SYSTEM?.AUTO_WARN_EXPIRY || warningConfig.AUTO_WARN_EXPIRY || (30 * 24 * 60 * 60 * 1000);
        const expiresAt = new Date(Date.now() + autoExpiry);
        await addWarningToDatabase(userId, guildId, reason, safeModeratorId, expiresAt);
    } catch (e) {
        console.error('[DATABASE ERROR] adding warning:', e.message);
        const warnings = userWarnings.get(userId) || [];
        warnings.push(warning);
        userWarnings.set(userId, warnings);
    }
    
    if (!warningHistory.has(userId)) {
        warningHistory.set(userId, []);
    }
    warningHistory.get(userId).push(warning);
    
    const count = await getWarningCount(userId, guildId);
    return count;
}

async function removeWarning(userId, warningId, guildId) {
    try {
        await removeWarningFromDatabase(warningId);
    } catch (e) {
        console.error('[DATABASE ERROR] removing warning:', e.message);
        const warnings = userWarnings.get(userId) || [];
        const index = warnings.findIndex(w => w.id === warningId);
        if (index !== -1) {
            warnings.splice(index, 1);
            userWarnings.set(userId, warnings);
            return true;
        }
        return false;
    }
    return true;
}

async function clearWarnings(userId, guildId) {
    try {
        await clearUserWarningsInDatabase(userId, guildId);
    } catch (e) {
        console.error('[DATABASE ERROR] clearing warnings:', e.message);
    }
    userWarnings.set(userId, []);
}

async function checkWarningThreshold(member, count) {
    const maxWarns = warningsConfigFile.WARNING_SYSTEM?.MAX_WARNINGS || warningConfig.MAX_WARNINGS || 3;
    if (count >= maxWarns) {
        const guild = member.guild;
        
        switch (warningConfig.WARN_ACTION) {
            case 'MUTE':
                if (warningConfig.MUTE_ROLE_ID) {
                    await member.roles.add(warningConfig.MUTE_ROLE_ID).catch(() => {});
                    setTimeout(async () => {
                        try {
                            const currentMember = await guild.members.fetch(member.id).catch(() => null);
                            if (currentMember && currentMember.roles.cache.has(warningConfig.MUTE_ROLE_ID)) {
                                await currentMember.roles.remove(warningConfig.MUTE_ROLE_ID).catch(() => {});
                            }
                        } catch (e) {}
                    }, warningConfig.MUTE_DURATION || 3600000);
                }
                break;
                
            case 'KICK':
                await member.kick('تجاوز الحد الأقصى للتحذيرات').catch(() => {});
                break;
                
            case 'BAN':
                await member.ban({ reason: 'تجاوز الحد الأقصى للتحذيرات' });
                break;
        }
        
        return true;
    }
    return false;
}

async function warnUser(member, reason, moderator, guild) {
    const sysConfig = warningsConfigFile.WARNING_SYSTEM || warningConfig;
    if (sysConfig.ENABLED === false) return { success: false, message: 'نظام التحذيرات معطل' };

    if (!reason && sysConfig.WARN_REASON_REQUIRED) {
        return { success: false, message: 'يجب تحديد سبب التحذير' };
    }

    const userId = member.id;
    const moderatorId = getModeratorId(moderator);
    const guildId = guild.id;

    const count = await addWarning(userId, reason, moderatorId, guildId);
    
    // Synchronize warning roles on the member
    await syncWarningRoles(member, count);

    // Send DM to user
    if (sysConfig.DM_WARNING !== false) {
        try {
            const maxWarns = sysConfig.MAX_WARNINGS || 3;
            const dmMessage = (sysConfig.DM_MESSAGE || '⚠️ لقد تلقيت تحذيراً في السيرفر.\n\nالسبب: {reason}\nعدد التحذيرات: {count}/{max}')
                .replace('{reason}', reason || 'لا يوجد')
                .replace('{count}', count)
                .replace('{max}', maxWarns);
            
            const warnDmEmbed = new EmbedBuilder()
                .setTitle('⚠️ تحذير رسمي | Warning')
                .setDescription(dmMessage)
                .setColor(config.COLORS?.WARN || '#F39C12')
                .addFields(
                    { name: 'السبب', value: reason || 'لا يوجد', inline: true },
                    { name: 'عدد التحذيرات', value: `${count}/${maxWarns}`, inline: true }
                )
                .setFooter({ text: member.guild.name, iconURL: member.guild.iconURL({ dynamic: true }) ?? undefined })
                .setTimestamp();

            await member.send({ embeds: [warnDmEmbed] }).catch(() => {});
        } catch (e) {
            console.error('[WARN DM ERROR]', e.message);
        }
    }

    // Check threshold
    const actionTaken = await checkWarningThreshold(member, count);

    // Log warning
    const logChannelId = sysConfig.LOG_CHANNEL_ID || config.CHANNELS?.WARNINGS_LOG_CHANNEL;
    if (logChannelId) {
        const logChannel = guild.channels.cache.get(logChannelId) || await guild.channels.fetch(logChannelId).catch(() => null);
        if (logChannel && logChannel.isTextBased()) {
            const maxWarns = sysConfig.MAX_WARNINGS || 3;
            const embed = new EmbedBuilder()
                .setTitle('⚠️ تحذير جديد')
                .setColor('#F1C40F')
                .addFields(
                    { name: 'المستخدم', value: `<@${userId}>`, inline: true },
                    { name: 'السبب', value: reason || 'لا يوجد', inline: true },
                    { name: 'العدد', value: `${count}/${maxWarns}`, inline: true },
                    { name: 'المسؤول', value: `<@${moderatorId}>`, inline: true }
                )
                .setTimestamp();

            if (actionTaken) {
                embed.addFields({ 
                    name: '🚨 إجراء تلقائي', 
                    value: sysConfig.WARN_ACTION || 'MUTE', 
                    inline: false 
                });
            }

            await logChannel.send({ embeds: [embed] }).catch(() => {});
        }
    }

    return { 
        success: true, 
        message: `تم تحذير المستخدم بنجاح. التحذيرات: ${count}/${sysConfig.MAX_WARNINGS || 3}`,
        count,
        actionTaken
    };
}

async function unwarnUser(member, warningId, moderator, guild) {
    const sysConfig = warningsConfigFile.WARNING_SYSTEM || warningConfig;
    if (sysConfig.ENABLED === false) return { success: false, message: 'نظام التحذيرات معطل' };

    const userId = member.id;
    const guildId = guild.id;
    const moderatorId = getModeratorId(moderator);
    const removed = await removeWarning(userId, warningId, guildId);

    if (!removed) {
        return { success: false, message: 'لم يتم العثور على التحذير' };
    }

    const count = await getWarningCount(userId, guildId);

    // Synchronize warning roles on the member
    await syncWarningRoles(member, count);

    // Log unwarn
    const logChannelId = sysConfig.LOG_CHANNEL_ID || config.CHANNELS?.WARNINGS_LOG_CHANNEL;
    if (logChannelId) {
        const logChannel = guild.channels.cache.get(logChannelId) || await guild.channels.fetch(logChannelId).catch(() => null);
        if (logChannel && logChannel.isTextBased()) {
            const maxWarns = sysConfig.MAX_WARNINGS || 3;
            const embed = new EmbedBuilder()
                .setTitle('✅ إزالة تحذير')
                .setColor('#2ECC71')
                .addFields(
                    { name: 'المستخدم', value: `<@${userId}>`, inline: true },
                    { name: 'العدد الحالي', value: `${count}/${maxWarns}`, inline: true },
                    { name: 'المسؤول', value: `<@${moderatorId}>`, inline: true }
                )
                .setTimestamp();

            await logChannel.send({ embeds: [embed] }).catch(() => {});
        }
    }

    return { 
        success: true, 
        message: `تم إزالة التحذير بنجاح. التحذيرات الحالية: ${count}/${sysConfig.MAX_WARNINGS || 3}`,
        count
    };
}

async function clearUserWarnings(member, moderator, guild) {
    const sysConfig = warningsConfigFile.WARNING_SYSTEM || warningConfig;
    if (sysConfig.ENABLED === false) return { success: false, message: 'نظام التحذيرات معطل' };

    const userId = member.id;
    const guildId = guild.id;
    const moderatorId = getModeratorId(moderator);
    const oldCount = await getWarningCount(userId, guildId);
    await clearWarnings(userId, guildId);

    // Synchronize warning roles (remove all)
    await syncWarningRoles(member, 0);

    // Log clear
    const logChannelId = sysConfig.LOG_CHANNEL_ID || config.CHANNELS?.WARNINGS_LOG_CHANNEL;
    if (logChannelId) {
        const logChannel = guild.channels.cache.get(logChannelId) || await guild.channels.fetch(logChannelId).catch(() => null);
        if (logChannel && logChannel.isTextBased()) {
            const embed = new EmbedBuilder()
                .setTitle('🗑️ مسح التحذيرات')
                .setColor('#E74C3C')
                .addFields(
                    { name: 'المستخدم', value: `<@${userId}>`, inline: true },
                    { name: 'العدد السابق', value: oldCount.toString(), inline: true },
                    { name: 'المسؤول', value: `<@${moderatorId}>`, inline: true }
                )
                .setTimestamp();

            await logChannel.send({ embeds: [embed] }).catch(() => {});
        }
    }

    return { 
        success: true, 
        message: `تم مسح جميع تحذيرات المستخدم بنجاح. (${oldCount} تحذير)`,
        oldCount
    };
}

async function getUserWarningEmbed(userId, guild) {
    const warnings = await getUserWarnings(userId, guild.id);
    const count = warnings.length;

    const embed = new EmbedBuilder()
        .setTitle('⚠️ سجل التحذيرات')
        .setDescription(`المستخدم: <@${userId}>\nعدد التحذيرات: ${count}/${warningConfig.MAX_WARNINGS}`)
        .setColor('#F1C40F')
        .setTimestamp();

    if (warnings.length > 0) {
        const warningList = warnings.map((w, i) => 
            `**${i + 1}.** ${w.reason}\n└ بواسطة: <@${w.moderatorId}> - <t:${Math.floor(w.timestamp / 1000)}:f>`
        ).join('\n\n');
        
        embed.addFields({ name: 'التحذيرات', value: warningList.substring(0, 1024) });
    } else {
        embed.addFields({ name: 'الحالة', value: 'لا توجد تحذيرات', inline: false });
    }

    return embed;
}

// Auto-expiry check (run daily)
function startWarningExpiryCheck(client) {
    setInterval(async () => {
        const now = Date.now();
        const expiryTime = warningConfig.AUTO_WARN_EXPIRY;

        for (const [userId, warnings] of userWarnings.entries()) {
            const activeWarnings = warnings.filter(w => now - w.timestamp < expiryTime);
            
            if (activeWarnings.length !== warnings.length) {
                userWarnings.set(userId, activeWarnings);
                
                // Log expiry
                if (warningConfig.LOG_CHANNEL_ID) {
                    const guild = client.guilds.cache.first();
                    if (guild) {
                        const logChannel = guild.channels.cache.get(warningConfig.LOG_CHANNEL_ID);
                        if (logChannel) {
                            const embed = new EmbedBuilder()
                                .setTitle('⏰ انتهاء صلاحية التحذيرات')
                                .setDescription(`انتهت صلاحية ${warnings.length - activeWarnings.length} تحذير للمستخدم <@${userId}>`)
                                .setColor('#F39C12')
                                .setTimestamp();
                            
                            await logChannel.send({ embeds: [embed] });
                        }
                    }
                }
            }
        }
    }, 86400000); // Check every 24 hours
}

module.exports = {
    warnUser,
    unwarnUser,
    clearUserWarnings,
    getUserWarningEmbed,
    getWarningCount,
    getUserWarnings,
    startWarningExpiryCheck
};