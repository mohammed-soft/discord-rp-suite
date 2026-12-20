/**
 * ══════════════════════════════════════════════════════════════════════════
 * ✈️ Discord RP Suite - نظام الترحيب والدعوات (Open Source Welcome & Invites System)
 * ══════════════════════════════════════════════════════════════════════════
 * نظام ترحيب ودعوات مفتوح المصدر 100% متكامل:
 * - تتبع روابط الدعوة وتحديد الداعي بدقة
 * - إرسال رسالة وإمبد الترحيب في روم المطار (✈𝖫𝖤𝖦𝖠𝖢𝖸-𝖠𝖨𝖱𝖯𝖮𝖱𝖳)
 * - إعطاء الرتب التلقائية (Auto-Role) فور الدخول
 * - استعادة الرتب المحفوظة في الداتابيز في حال كان العضو قد غادر سابقاً
 * - إرسال رسالة الترحيب في الخاص (DM)
 * - فحص أمان الحسابات الجديدة (عمر أقل من 7 أيام) وإرسال تنبيه في لوق الحماية
 */

const { Events, EmbedBuilder } = require('discord.js');
const channelsConfig = require('../config/channels.config.js');
const welcomeConfig = require('../config/welcome.config.js');
const CONFIG = require('../config/config.js');
const { restoreRoles } = require('../config/roles.js');
const { getPool } = require('../database/initDatabase');

// كاش لتخزين روابط الدعوات لكل سيرفر
const guildInvites = new Map();

/**
 * تحديث كاش روابط الدعوات في السيرفر
 */
async function cacheGuildInvites(guild) {
    try {
        const invites = await guild.invites.fetch();
        const codeUses = new Map();
        invites.forEach(inv => codeUses.set(inv.code, inv.uses));
        guildInvites.set(guild.id, codeUses);
    } catch (err) {
        // قد يفشل إذا لم يكن لدى البوت صلاحية Manage Server
    }
}

/**
 * تهيئة كاش الدعوات لجميع السيرفرات عند التشغيل
 */
async function cacheAllInvites(client) {
    for (const guild of client.guilds.cache.values()) {
        await cacheGuildInvites(guild);
    }
    console.log('✅ [INVITE SYSTEM] All server invites successfully cached.');
}

/**
 * محاولة استعادة رتب العضو من قاعدة البيانات إذا غادر سابقاً
 */
async function restoreSavedRoles(member) {
    try {
        const pool = getPool();
        if (!pool) return;

        const [rows] = await pool.query('SELECT saved_roles FROM leave_logs WHERE user_id = ? ORDER BY leave_time DESC LIMIT 1', [member.id]);
        if (rows && rows.length > 0 && rows[0].saved_roles) {
            await restoreRoles(member, rows[0].saved_roles);
        }
    } catch (e) {
        // غير حرج
    }
}

/**
 * إعطاء الرتبة التلقائية للعضو الجديد
 */
async function assignAutoRole(member) {
    try {
        const autoRoleId = CONFIG.ROLES?.AUTOROLE_ID || CONFIG.ROLES?.VISITOR_ROLE_ID || 'YOUR_DISCORD_ID'; // Role: Citizen / Auto-Role
        if (autoRoleId && member.guild.roles.cache.has(autoRoleId)) {
            await member.roles.add(autoRoleId).catch(() => {});
            console.log(`🏷️ [AUTO ROLE] Assigned auto-role (${autoRoleId}) to ${member.user.tag}`);
        }
    } catch (e) {
        console.error('⚠️ [AUTO ROLE ERROR]', e.message);
    }
}

/**
 * تسجيل جميع أحداث الترحيب والدعوات
 */
function registerInviteEvents(client) {
    console.log('✈️ [WELCOME SYSTEM] Registering Airport Welcome & Invite Tracker...');

    // كاش الدعوات عند بدء التشغيل
    client.on(Events.ClientReady, async () => {
        await cacheAllInvites(client);
    });

    // تحديث الكاش عند إنشاء دعوة جديدة
    client.on(Events.InviteCreate, async (invite) => {
        if (!invite.guild) return;
        const guildId = invite.guild.id;
        if (!guildInvites.has(guildId)) guildInvites.set(guildId, new Map());
        guildInvites.get(guildId).set(invite.code, invite.uses);
    });

    // إزالة الدعوة المحذوفة من الكاش
    client.on(Events.InviteDelete, async (invite) => {
        if (!invite.guild) return;
        const guildId = invite.guild.id;
        if (guildInvites.has(guildId)) {
            guildInvites.get(guildId).delete(invite.code);
        }
    });

    // ─────────────────────────────────────────────────────────────
    // حدث انضمام عضو جديد للسيرفر (GuildMemberAdd)
    // ─────────────────────────────────────────────────────────────
    client.on(Events.GuildMemberAdd, async (member) => {
        const guild = member.guild;
        console.log(`📥 [MEMBER JOIN] ${member.user.tag} (${member.id}) joined "${guild.name}" | Member #${guild.memberCount}`);

        // 1. تحديد الداعي بمقارنة عدادات الدعوات عبر getInviter المتقدم أو من خلال كاش الدعوات
        let inviter = null;
        try {
            const { getInviter } = require('../utils/inviteCache');
            const inviterId = await getInviter(member).catch(() => null);
            if (inviterId) {
                inviter = await client.users.fetch(inviterId).catch(() => null);
            }
        } catch (e) {}

        if (!inviter) {
            try {
                const newInvites = await guild.invites.fetch();
                newInvites.forEach(inv => {
                    const oldUses = cachedInvites.get(inv.code) || 0;
                    if (inv.uses > oldUses) {
                        inviter = inv.inviter;
                    }
                    cachedInvites.set(inv.code, inv.uses);
                });
                guildInvites.set(guild.id, cachedInvites);
            } catch (e) {
                // فشل جلب الدعوات
            }
        }

        // إذا لم يُعرف الداعي، يكون الفولباك هو مالك السيرفر (Owner)
        const inviterMention = inviter ? `<@${inviter.id}>` : `<@${guild.ownerId}>`;

        // 2. البحث عن روم المطار والترحيب
        const welcomeChannelId = channelsConfig.CHANNELS?.DEFAULT_WELCOME || 'YOUR_DISCORD_ID'; // Channel: ✈𝖫𝖤𝖦𝖠𝖢𝖸-𝖠𝖨𝖱𝖯𝖮𝖱𝖳 [Text]
        let welcomeChannel = guild.channels.cache.get(welcomeChannelId);
        if (!welcomeChannel) {
            welcomeChannel = await guild.channels.fetch(welcomeChannelId).catch(() => null);
        }
        if (!welcomeChannel) {
            welcomeChannel = guild.channels.cache.find(c => 
                c.isTextBased() && (c.name.includes('AIRPORT') || c.name.includes('airport') || c.name.includes('ترحيب') || c.name.includes('welcome'))
            );
        }

        // 3. إرسال رسالة الترحيب النصية البسيطة في روم المطار (بدون إمبد)
        if (welcomeChannel) {
            const welcomeText = `Welcome to Discord RP Suite <@${member.id}>!\nYou are member #${guild.memberCount}\nInvited By ${inviterMention}`;
            await welcomeChannel.send({
                content: welcomeText
            }).catch(err => console.error('[WELCOME SEND ERROR]', err.message));
        } else {
            console.error(`❌ [WELCOME ERROR] Welcome channel not found! Configured ID: ${welcomeChannelId}`);
        }

        // 4. إعطاء الرتبة التلقائية
        await assignAutoRole(member);

        // 5. استعادة الرتب السابقة إن وُجدت
        await restoreSavedRoles(member);

        // 6. إرسال رسالة الترحيب في الخاص (DM) كـ Embed
        try {
            const dmText = welcomeConfig.WELCOME_MESSAGES?.FIRST_JOIN?.message || 
                `## Welcome to Discord RP Suite\n> **We're thrilled to have you here! Stay connected, explore our community\n> and never miss any updates or announcements.✨**\n\n> **يسعدنا انضمامكم إلينا! ابقوا على تواصل، واستكشفوا مجتمعنا**\n>  **ولا تفوتوا أي تحديثات أو إعلانات.✨**`;
            const welcomeDmEmbed = new EmbedBuilder()
                .setTitle(`👋 مرحباً بك في ${guild.name}`)
                .setDescription(dmText)
                .setColor(welcomeConfig.COLOR || '#5C623C')
                .setThumbnail(guild.iconURL({ dynamic: true }) || member.user.displayAvatarURL({ dynamic: true }))
                .setFooter({ text: `${guild.name} • أهلاً وسهلاً بك`, iconURL: guild.iconURL({ dynamic: true }) ?? undefined })
                .setTimestamp();
            await member.send({ embeds: [welcomeDmEmbed] }).catch(() => {});
        } catch (e) {}

        // 7. فحص أمان الحسابات الجديدة (New Account Security Alert)
        try {
            const accountAgeDays = (Date.now() - member.user.createdTimestamp) / (1000 * 60 * 60 * 24);
            if (accountAgeDays < 7) {
                const securityChannelId = channelsConfig.LOG_CHANNELS?.SUSPICIOUS_ENTRY || channelsConfig.LOG_CHANNELS?.SECURITY_LOGS;
                let securityChannel = guild.channels.cache.get(securityChannelId);
                if (!securityChannel && securityChannelId) {
                    securityChannel = await guild.channels.fetch(securityChannelId).catch(() => null);
                }

                if (securityChannel) {
                    const alertEmbed = new EmbedBuilder()
                        .setTitle('🚨 تنبيه أمني | حساب جديد')
                        .setColor('#FFA500')
                        .setThumbnail(member.user.displayAvatarURL({ dynamic: true }))
                        .setDescription(`👤 **العضو:** <@${member.id}> (\`${member.user.tag}\`)`)
                        .addFields(
                            { name: '📝 التفاصيل', value: `عمر الحساب أقل من **7** أيام (أُنشئ منذ ${Math.floor(accountAgeDays)} يوم).`, inline: false }
                        )
                        .setFooter({ text: 'Discord RP Suite • لوق الحماية' })
                        .setTimestamp();

                    await securityChannel.send({ embeds: [alertEmbed] }).catch(() => {});
                }
            }
        } catch (e) {}
    });
}

module.exports = { registerInviteEvents };
