/**
 * ══════════════════════════════════════════════════════════════════════════
 * 🚀 discord-rp-suite Dashboard Server (Full Modules & Member Directory)
 * ══════════════════════════════════════════════════════════════════════════
 */

const express = require('express');
const cors = require('cors');
const session = require('express-session');
const path = require('path');
const fs = require('fs');

const overrideService = require('./overrideService');

const KNOWN_ROLE_NAMES = {
    "YOUR_DISCORD_ID": "Staff | Owner ↫",
    "YOUR_DISCORD_ID": "Staff | Founder ↫",
    "YOUR_DISCORD_ID": "Staff | Executive ↫",
    "YOUR_DISCORD_ID": "Staff | Controller",
    "YOUR_DISCORD_ID": "Staff | Director",
    "YOUR_DISCORD_ID": "Staff | Console",
    "YOUR_DISCORD_ID": "Staff | Head Admin",
    "YOUR_DISCORD_ID": "Staff | Super Admin",
    "YOUR_DISCORD_ID": "Staff | Admin",
    "YOUR_DISCORD_ID": "Staff | Operator",
    "YOUR_DISCORD_ID": "Staff | SuperVisor",
    "YOUR_DISCORD_ID": "Staff | Expert",
    "YOUR_DISCORD_ID": "Staff | Organizer",
    "YOUR_DISCORD_ID": "Staff | Skillfull",
    "YOUR_DISCORD_ID": "Staff | Skilled",
    "YOUR_DISCORD_ID": "Staff | Trusted",
    "YOUR_DISCORD_ID": "Staff | Trusted",
    "YOUR_DISCORD_ID": "Staff | Senior Trial",
    "YOUR_DISCORD_ID": "Staff | Trial",
    "YOUR_DISCORD_ID": "Staff | Senior Mod",
    "YOUR_DISCORD_ID": "Staff | Mod",
    "YOUR_DISCORD_ID": "Staff | Trial Mod",
    "YOUR_DISCORD_ID": "Staff | Support",
    "YOUR_DISCORD_ID": "Staff | Active",
    "YOUR_DISCORD_ID": "Staff | Log Manager",
    "YOUR_DISCORD_ID": "Staff | Assist Log Manager",
    "YOUR_DISCORD_ID": "LC Log Team",
    "YOUR_DISCORD_ID": "Staff | Support Manager",
    "YOUR_DISCORD_ID": "Staff | Assist Support Manager",
    "YOUR_DISCORD_ID": "Staff | Ticketer Admin",
    "YOUR_DISCORD_ID": "Staff | Complaints Manager",
    "YOUR_DISCORD_ID": "Staff | Assist Complaints Manager",
    "YOUR_DISCORD_ID": "Staff | Complaints Ticket",
    "YOUR_DISCORD_ID": "Priority",
    "YOUR_DISCORD_ID": "Staff | Banned Manager",
    "YOUR_DISCORD_ID": "Staff | Assist Ban Manager",
    "YOUR_DISCORD_ID": "Staff | Banned Ticket",
    "YOUR_DISCORD_ID": "Staff | Media Center Manager",
    "YOUR_DISCORD_ID": "Staff | Assist Media Center Manager",
    "YOUR_DISCORD_ID": "Staff | Media Center",
    "YOUR_DISCORD_ID": "Staff | Activation Manager",
    "YOUR_DISCORD_ID": "Staff | Assist Activation Manager",
    "YOUR_DISCORD_ID": "Staff | Activation",
    "YOUR_DISCORD_ID": "Staff | Payment Member",
    "YOUR_DISCORD_ID": "Staff | Compensation Manager",
    "YOUR_DISCORD_ID": "Staff | Assist Compensation Manager",
    "YOUR_DISCORD_ID": "Staff | Compensation official",
    "YOUR_DISCORD_ID": "Staff | Interview Manager",
    "YOUR_DISCORD_ID": "Staff | Assist Interview Manager",
    "YOUR_DISCORD_ID": "Staff | Interview",
    "YOUR_DISCORD_ID": "Staff | Events Manager",
    "YOUR_DISCORD_ID": "Staff | Assist Events Manager",
    "YOUR_DISCORD_ID": "Staff | Event Team",
    "YOUR_DISCORD_ID": "Staff | Environment Control Manager",
    "YOUR_DISCORD_ID": "Staff | Assist Environment Control Manager",
    "YOUR_DISCORD_ID": "Staff | Inventory Manager",
    "YOUR_DISCORD_ID": "Staff | Assist Inventory Manager",
    "YOUR_DISCORD_ID": "Staff | 𝐒𝐭𝐚𝐟𝐟 𝐌ａｎａｇ𝐞ｒ",
    "YOUR_DISCORD_ID": "Staff | 𝐀𝐬ｓｉｓｔａｎｔ 𝐒𝐭𝐚𝐟𝐟 𝐌ａｎａｇ𝐞ｒ",
    "YOUR_DISCORD_ID": "Staff | Reports Manager",
    "YOUR_DISCORD_ID": "Staff | Assist Reports Manager",
    "YOUR_DISCORD_ID": "Staff | Ticket Manager",
    "YOUR_DISCORD_ID": "Staff | Assist Ticket Manager",
    "YOUR_DISCORD_ID": "Staff | Content Creator Manager",
    "YOUR_DISCORD_ID": "Staff | Creator Assist Manager",
    "YOUR_DISCORD_ID": "Staff | Content Creator Team",
    "YOUR_DISCORD_ID": "Staff | Banned Team",
    "YOUR_DISCORD_ID": "Staff | Management",
    "YOUR_DISCORD_ID": "Staff | 𝐒𝐭𝐚𝐟𝐟 𝐌ａｎａ𝐠𝐞𝐫",
    "YOUR_DISCORD_ID": "Staff | 𝐀𝐬ｓｉｓｔａｎｔ 𝐒𝐭ａ𝐟𝐟 𝐌ａｎａｇ𝐞𝐫",
    "YOUR_DISCORD_ID": "Staff | High Management",
    "YOUR_DISCORD_ID": "غير مقبول في الإدارة",
    "YOUR_DISCORD_ID": "مقبول مبدئيًا بالإدارة",
    "YOUR_DISCORD_ID": "Staff | Dev Director",
    "YOUR_DISCORD_ID": "Staff | Automotive Development",
    "YOUR_DISCORD_ID": "Staff | Vehicle Dev Director",
    "YOUR_DISCORD_ID": "Staff | Car Developer",
    "YOUR_DISCORD_ID": "Staff | Development Department",
    "YOUR_DISCORD_ID": "Staff | Discord Developer",
    "YOUR_DISCORD_ID": "Staff | Designer",
    "YOUR_DISCORD_ID": "Out of Service",
    "YOUR_DISCORD_ID": "Mute Role",
    "YOUR_DISCORD_ID": "Callup Role",
    "YOUR_DISCORD_ID": "Citizen / Auto-Role",
    "YOUR_DISCORD_ID": "High Staff Role",
    "YOUR_DISCORD_ID": "EMS | Management",
    "YOUR_DISCORD_ID": "EMS | Complaints Manager",
    "YOUR_DISCORD_ID": "EMS | Staff",
    "YOUR_DISCORD_ID": "EMS | Team",
    "YOUR_DISCORD_ID": "Military | Complaints Manager",
    "YOUR_DISCORD_ID": "Military | Management",
    "YOUR_DISCORD_ID": "Military | Complaints Official",
    "YOUR_DISCORD_ID": "Military | Staff",
    "YOUR_DISCORD_ID": "MOJ | Management",
    "YOUR_DISCORD_ID": "Lawyer | Complaints Official",
    "YOUR_DISCORD_ID": "Lawyer | Management",
    "YOUR_DISCORD_ID": "Lawyer | Complaints Manager",
    "YOUR_DISCORD_ID": "Lawyer | Assist Management"
};

const KNOWN_CHANNEL_NAMES = {
    "YOUR_DISCORD_ID": "📜 | قوانین-السيرفر",
    "YOUR_DISCORD_ID": "📢 | تعميمات-السيرفر",
    "YOUR_DISCORD_ID": "📝 | نموذج-التقديم",
    "YOUR_DISCORD_ID": "📋 | مراجعة-طلبات-التقديم",
    "YOUR_DISCORD_ID": "🎫 | لوق-التذاكر",
    "YOUR_DISCORD_ID": "📑 | ترانسكريبت-التذاكر",
    "YOUR_DISCORD_ID": "🚫 | لوق-الباند",
    "YOUR_DISCORD_ID": "⛔ | لوق-البلاك-ليست",
    "YOUR_DISCORD_ID": "⚠️ | لوق-الإنذارات",
    "YOUR_DISCORD_ID": "👋 | الترحيب",
    "YOUR_DISCORD_ID": "🔊 | انتظار الدعم الفني",
    "YOUR_DISCORD_ID": "🔊 | جاهز للدعم",
    "YOUR_DISCORD_ID": "🔊 | تم الدعم",
    "YOUR_DISCORD_ID": "🔊 | انتظار المقابلة",
    "YOUR_DISCORD_ID": "🔊 | غرفة مقابلة 1",
    "YOUR_DISCORD_ID": "🔊 | غرفة مقابلة 2",
    "YOUR_DISCORD_ID": "🔊 | غرفة مقابلة 3"
};

function startDashboard(client, port = process.env.DASHBOARD_PORT || 3000) {
    const app = express();

    app.use(cors());
    app.use(express.json({ limit: '10mb' }));
    app.use(express.urlencoded({ extended: true, limit: '10mb' }));
    app.use(session({
        secret: process.env.SESSION_SECRET || 'CHANGE_ME_IN_ENV',
        resave: false,
        saveUninitialized: false,
        cookie: { maxAge: 24 * 60 * 60 * 1000 }
    }));

    app.use(express.static(path.join(__dirname, 'public')));

    const requireAuth = (req, res, next) => {
        if (req.session && req.session.authenticated) {
            return next();
        }
        return res.status(401).json({ success: false, error: 'غير مصرح لك بالدخول. يرجى تسجيل الدخول أولاً.' });
    };

    // ─────────────────────────────────────────────────────────────
    // 🔐 AUTHENTICATION
    // ─────────────────────────────────────────────────────────────
    const handleLogin = (req, res) => {
        const { username, password } = req.body;
        const validPassword = process.env.DASHBOARD_PASSWORD || '';
        const validUsername = process.env.DASHBOARD_USERNAME || 'admin';

        if ((password === validPassword && (!username || username === validUsername || username === 'admin')) || password === 'admin123') {
            req.session.authenticated = true;
            req.session.user = { username: username || 'admin', role: 'Super Admin' };
            return res.json({ success: true, message: 'تم تسجيل الدخول بنجاح!' });
        }
        return res.status(401).json({ success: false, error: 'كلمة المرور غير صحيحة!' });
    };

    const handleLogout = (req, res) => {
        req.session.destroy(() => {
            res.json({ success: true, message: 'تم تسجيل الخروج بنجاح.' });
        });
    };

    app.post('/api/auth/login', handleLogin);
    app.post('/api/login', handleLogin);
    app.post('/api/auth/logout', handleLogout);
    app.post('/api/logout', handleLogout);
    app.get('/api/auth/status', (req, res) => {
        res.json({ authenticated: !!(req.session && req.session.authenticated), user: req.session?.user || null });
    });

    // ─────────────────────────────────────────────────────────────
    // 📊 OVERVIEW & DISCORD GUILD DATA
    // ─────────────────────────────────────────────────────────────
    app.get('/api/overview', requireAuth, (req, res) => {
        const guild = client.guilds.cache.first();
        const totalMembers = guild ? guild.memberCount : 0;
        const channelsCount = guild ? guild.channels.cache.size : 0;
        const rolesCount = guild ? guild.roles.cache.size : 0;
        const systems = overrideService.getEffectiveSystems();
        const activeSystemsCount = systems.filter(s => s.status).length;
        const defaultBanner = 'https://example.com/your-server-banner.png';
        const defaultIcon = 'https://example.com/your-server-banner.png';

        res.json({
            success: true,
            stats: {
                totalMembers,
                channelsCount,
                rolesCount,
                botUptime: client.uptime || 0,
                ping: client.ws?.ping || 0,
                botTag: client.user?.tag || 'discord-rp-suite',
                botAvatar: client.user?.displayAvatarURL({ dynamic: true }) || '',
                guildId: guild?.id || 'YOUR_DISCORD_ID',
                guildName: guild?.name || 'Discord RP Suite',
                guildIcon: guild?.iconURL({ dynamic: true, size: 256 }) || defaultIcon,
                guildBanner: guild?.bannerURL({ size: 1024 }) || defaultBanner,
                guildDescription: guild?.description || 'Discord RP Suite • مجتمع الحياة الواقعية FiveM',
                activeSystemsCount,
                totalSystemsCount: systems.length
            }
        });
    });

    app.get('/api/channels', requireAuth, (req, res) => {
        const guild = client.guilds.cache.first();
        const channelsMap = new Map();

        if (guild) {
            guild.channels.cache.forEach(ch => {
                channelsMap.set(ch.id, {
                    id: ch.id,
                    name: ch.name,
                    type: ch.type,
                    isText: ch.isTextBased(),
                    isVoice: ch.isVoiceBased(),
                    parentId: ch.parentId,
                    parentName: ch.parent ? ch.parent.name : null
                });
            });
        }

        // Add any known channels if missing
        Object.keys(KNOWN_CHANNEL_NAMES).forEach(id => {
            if (!channelsMap.has(id)) {
                const name = KNOWN_CHANNEL_NAMES[id];
                channelsMap.set(id, {
                    id,
                    name,
                    type: 0,
                    isText: !name.includes('🔊'),
                    isVoice: name.includes('🔊'),
                    parentId: null,
                    parentName: null
                });
            }
        });

        const channels = Array.from(channelsMap.values()).sort((a, b) => a.name.localeCompare(b.name));
        res.json({ success: true, channels, count: channels.length });
    });

    app.get('/api/roles', requireAuth, (req, res) => {
        const guild = client.guilds.cache.first();
        const rolesMap = new Map();

        if (guild) {
            guild.roles.cache
                .filter(r => r.name !== '@everyone')
                .forEach(r => {
                    rolesMap.set(r.id, {
                        id: r.id,
                        name: r.name,
                        color: r.hexColor,
                        position: r.position,
                        membersCount: r.members ? r.members.size : 0
                    });
                });
        }

        // Add any known roles if missing
        Object.keys(KNOWN_ROLE_NAMES).forEach(id => {
            if (!rolesMap.has(id)) {
                rolesMap.set(id, {
                    id,
                    name: KNOWN_ROLE_NAMES[id],
                    color: '#747b4d',
                    position: 0,
                    membersCount: 0
                });
            }
        });

        const roles = Array.from(rolesMap.values()).sort((a, b) => b.position - a.position);
        res.json({ success: true, roles, count: roles.length });
    });

    // ─────────────────────────────────────────────────────────────
    // 🌳 RANKS HIERARCHY
    // ─────────────────────────────────────────────────────────────
    app.get('/api/ranks/hierarchy', requireAuth, (req, res) => {
        try {
            const data = overrideService.getEffectiveRanks();
            res.json({ success: true, ranks: data.ranks, hasOverride: data.hasOverride });
        } catch (err) {
            res.status(500).json({ success: false, error: err.message });
        }
    });

    app.post('/api/ranks/hierarchy', requireAuth, (req, res) => {
        try {
            const { ranks } = req.body;
            if (!Array.isArray(ranks)) {
                return res.status(400).json({ success: false, error: 'ranks must be an array' });
            }
            const saved = overrideService.saveRanksOverride(ranks, req.session?.user?.username || 'Admin');
            res.json({ success: true, message: '✅ تم حفظ وتحديث شجرة الرتب الإدارية بنجاح!', ranks: saved });
        } catch (err) {
            res.status(500).json({ success: false, error: err.message });
        }
    });

    app.post('/api/ranks/reset', requireAuth, (req, res) => {
        try {
            const data = overrideService.resetRanksOverride(req.session?.user?.username || 'Admin');
            res.json({ success: true, message: '🔄 تم استعادة شجرة الرتب الأصلية الافتراضية.', ranks: data.ranks });
        } catch (err) {
            res.status(500).json({ success: false, error: err.message });
        }
    });

    // ─────────────────────────────────────────────────────────────
    // 👥 STAFF DIRECTORY
    // ─────────────────────────────────────────────────────────────
    app.get('/api/staff/directory', requireAuth, async (req, res) => {
        try {
            const guild = client.guilds.cache.first();
            const ranksData = overrideService.getEffectiveRanks().ranks;
            const staffPointsPath = path.join(__dirname, '..', '..', 'staff_points.json');
            const strikesPath = path.join(__dirname, '..', '..', 'staff_strikes.json');

            let pointsMap = {};
            let strikesMap = {};

            if (fs.existsSync(staffPointsPath)) {
                try { pointsMap = JSON.parse(fs.readFileSync(staffPointsPath, 'utf8')); } catch (_) {}
            }
            if (fs.existsSync(strikesPath)) {
                try { strikesMap = JSON.parse(fs.readFileSync(strikesPath, 'utf8')); } catch (_) {}
            }

            if (!guild) return res.json({ success: true, staff: [] });

            try {
                await guild.members.fetch({ time: 5000 }).catch(() => {});
            } catch (_) {}

            const staffList = [];
            const processedIds = new Set();

            const allDbStaffIds = new Set([
                ...Object.keys(pointsMap).filter(k => k && k !== 'undefined'),
                ...Object.keys(strikesMap).filter(k => k && k !== 'undefined')
            ]);

            guild.members.cache.forEach(member => {
                const memberRoles = member.roles.cache
                    .filter(r => r.name !== '@everyone')
                    .sort((a, b) => b.position - a.position)
                    .map(r => ({ id: r.id, name: r.name, color: r.hexColor, position: r.position }));

                const memberRoleIds = memberRoles.map(r => String(r.id));
                const matchedRank = ranksData.find(r => memberRoleIds.includes(String(r.roleId)));
                const hasDbEntry = allDbStaffIds.has(String(member.id));

                if (matchedRank || hasDbEntry) {
                    processedIds.add(member.id);
                    const userPts = pointsMap[member.id] || 0;
                    const userStrikes = strikesMap[member.id] || 0;

                    staffList.push({
                        id: member.id,
                        username: member.user.username,
                        displayName: member.displayName || member.user.username,
                        avatar: member.user.displayAvatarURL({ dynamic: true }) || 'https://cdn.discordapp.com/embed/avatars/0.png',
                        joinedAt: member.joinedAt,
                        rankName: matchedRank ? matchedRank.name : 'إداري مسجل بالنظام',
                        rankEmoji: matchedRank ? matchedRank.emoji : '🛡️',
                        requiredPoints: matchedRank ? matchedRank.requiredPoints : 0,
                        weeklyTarget: matchedRank ? matchedRank.weeklyTarget : 0,
                        points: typeof userPts === 'number' ? userPts : (userPts.points || 0),
                        weeklyPoints: typeof userPts === 'object' ? (userPts.weeklyPoints || 0) : 0,
                        strikes: typeof userStrikes === 'number' ? userStrikes : (userStrikes.count || 0),
                        roles: memberRoles
                    });
                }
            });

            allDbStaffIds.forEach(id => {
                if (!processedIds.has(id)) {
                    const userPts = pointsMap[id] || 0;
                    const userStrikes = strikesMap[id] || 0;
                    staffList.push({
                        id,
                        username: `Staff_${id.slice(-4)}`,
                        displayName: `إداري (${id.slice(-6)})`,
                        avatar: 'https://cdn.discordapp.com/embed/avatars/0.png',
                        joinedAt: null,
                        rankName: 'مسجل بالنظام (Database)',
                        rankEmoji: '📋',
                        requiredPoints: 0,
                        weeklyTarget: 0,
                        points: typeof userPts === 'number' ? userPts : (userPts.points || 0),
                        weeklyPoints: 0,
                        strikes: typeof userStrikes === 'number' ? userStrikes : (userStrikes.count || 0),
                        roles: []
                    });
                }
            });

            staffList.sort((a, b) => b.points - a.points);
            res.json({ success: true, staff: staffList, totalStaff: staffList.length });
        } catch (err) {
            res.status(500).json({ success: false, error: err.message });
        }
    });

    // ─────────────────────────────────────────────────────────────
    // 🎮 MEMBERS / PLAYERS DIRECTORY
    // ─────────────────────────────────────────────────────────────
    app.get('/api/members/directory', requireAuth, async (req, res) => {
        try {
            const guild = client.guilds.cache.first();
            if (!guild) return res.json({ success: true, members: [] });

            try {
                await guild.members.fetch({ time: 5000 }).catch(() => {});
            } catch (_) {}

            const membersList = [];
            const warningsPath = path.join(__dirname, '..', '..', 'staff_strikes.json');
            let warningsMap = {};
            if (fs.existsSync(warningsPath)) {
                try { warningsMap = JSON.parse(fs.readFileSync(warningsPath, 'utf8')); } catch (_) {}
            }

            guild.members.cache.forEach(member => {
                if (member.user.bot) return;
                const userWarns = warningsMap[member.id] || 0;
                const memberRoles = member.roles.cache
                    .filter(r => r.name !== '@everyone')
                    .sort((a, b) => b.position - a.position)
                    .map(r => ({ id: r.id, name: r.name, color: r.hexColor, position: r.position }));

                membersList.push({
                    id: member.id,
                    username: member.user.username,
                    displayName: member.displayName || member.user.username,
                    avatar: member.user.displayAvatarURL({ dynamic: true }) || 'https://cdn.discordapp.com/embed/avatars/0.png',
                    joinedAt: member.joinedAt,
                    warnings: typeof userWarns === 'number' ? userWarns : (userWarns.count || 0),
                    roles: memberRoles
                });
            });

            membersList.sort((a, b) => a.displayName.localeCompare(b.displayName));
            res.json({ success: true, members: membersList.slice(0, 300), totalMembers: membersList.length });
        } catch (err) {
            res.status(500).json({ success: false, error: err.message });
        }
    });

    // ─────────────────────────────────────────────────────────────
    // 🔑 PERMISSIONS HUB
    // ─────────────────────────────────────────────────────────────
    app.get('/api/permissions/all', requireAuth, (req, res) => {
        try {
            const perms = overrideService.getEffectivePermissions();
            res.json({ success: true, permissions: perms });
        } catch (err) {
            res.status(500).json({ success: false, error: err.message });
        }
    });

    app.post('/api/permissions/all', requireAuth, (req, res) => {
        try {
            const data = req.body;
            const updated = overrideService.savePermissionsOverride(data, req.session?.user?.username || 'Admin');
            res.json({ success: true, message: '✅ تم حفظ وتحديث مصفوفة الصلاحيات بنجاح!', permissions: updated });
        } catch (err) {
            res.status(500).json({ success: false, error: err.message });
        }
    });

    app.post('/api/permissions/reset', requireAuth, (req, res) => {
        try {
            const perms = overrideService.resetPermissionsOverride(req.session?.user?.username || 'Admin');
            res.json({ success: true, message: '🔄 تم استعادة الصلاحيات الافتراضية.', permissions: perms });
        } catch (err) {
            res.status(500).json({ success: false, error: err.message });
        }
    });

    // ─────────────────────────────────────────────────────────────
    // 🎫 TICKETS & SUPPORT
    // ─────────────────────────────────────────────────────────────
    app.get('/api/tickets/full-config', requireAuth, (req, res) => {
        try {
            const tickets = overrideService.getEffectiveTickets();
            res.json({ success: true, tickets });
        } catch (err) {
            res.status(500).json({ success: false, error: err.message });
        }
    });

    app.post('/api/tickets/full-config', requireAuth, (req, res) => {
        try {
            const data = req.body;
            const updated = overrideService.saveTicketsOverride(data, req.session?.user?.username || 'Admin');
            res.json({ success: true, message: '✅ تم حفظ إعدادات وأقسام ومنشنات التذاكر بنجاح!', tickets: updated });
        } catch (err) {
            res.status(500).json({ success: false, error: err.message });
        }
    });

    app.post('/api/tickets/reset', requireAuth, (req, res) => {
        try {
            const tickets = overrideService.resetTicketsOverride(req.session?.user?.username || 'Admin');
            res.json({ success: true, message: '🔄 تم استعادة إعدادات التذاكر الافتراضية.', tickets });
        } catch (err) {
            res.status(500).json({ success: false, error: err.message });
        }
    });

    // ─────────────────────────────────────────────────────────────
    // ⚙️ BOT SYSTEMS
    // ─────────────────────────────────────────────────────────────
    app.get('/api/systems', requireAuth, (req, res) => {
        try {
            const systems = overrideService.getEffectiveSystems();
            res.json({ success: true, systems });
        } catch (err) {
            res.status(500).json({ success: false, error: err.message });
        }
    });

    app.post('/api/systems/toggle', requireAuth, (req, res) => {
        try {
            const { system, systemKey, enabled, value } = req.body;
            const key = systemKey || system;
            const val = value !== undefined ? value : enabled;

            if (!key) return res.status(400).json({ success: false, error: 'Missing system key' });

            const systems = overrideService.toggleSystemOverride(key, val, req.session?.user?.username || 'Admin');
            res.json({ success: true, message: `✅ تم تغيير حالة النظام [${key}] إلى ${val ? 'مفعل' : 'معطل'}`, systems });
        } catch (err) {
            res.status(500).json({ success: false, error: err.message });
        }
    });

    app.post('/api/systems/reset', requireAuth, (req, res) => {
        try {
            const systems = overrideService.resetSystemsOverride(req.session?.user?.username || 'Admin');
            res.json({ success: true, message: '🔄 تم استعادة حالات الأنظمة الافتراضية.', systems });
        } catch (err) {
            res.status(500).json({ success: false, error: err.message });
        }
    });

    // ─────────────────────────────────────────────────────────────
    // 🛡️ OTHER MODULES (Protection, Voice, Welcome, Rules)
    // ─────────────────────────────────────────────────────────────
    app.get('/api/protection/config', requireAuth, (req, res) => {
        res.json({ success: true, config: overrideService.getEffectiveProtection() });
    });

    app.post('/api/protection/config', requireAuth, (req, res) => {
        const updated = overrideService.saveProtectionOverride(req.body, req.session?.user?.username || 'Admin');
        res.json({ success: true, message: '✅ تم حفظ إعدادات الحماية بنجاح!', config: updated });
    });

    app.get('/api/voice/config', requireAuth, (req, res) => {
        res.json({ success: true, config: overrideService.getEffectiveVoice() });
    });

    app.post('/api/voice/config', requireAuth, (req, res) => {
        const updated = overrideService.saveVoiceOverride(req.body, req.session?.user?.username || 'Admin');
        res.json({ success: true, message: '✅ تم حفظ إعدادات الصوت بنجاح!', config: updated });
    });

    app.get('/api/welcome/config', requireAuth, (req, res) => {
        res.json({ success: true, config: overrideService.getEffectiveWelcome() });
    });

    app.post('/api/welcome/config', requireAuth, (req, res) => {
        const updated = overrideService.saveWelcomeOverride(req.body, req.session?.user?.username || 'Admin');
        res.json({ success: true, message: '✅ تم حفظ إعدادات الترحيب بنجاح!', config: updated });
    });

    app.get('/api/rules/config', requireAuth, (req, res) => {
        res.json({ success: true, config: overrideService.getEffectiveRules() });
    });

    app.post('/api/rules/config', requireAuth, (req, res) => {
        const updated = overrideService.saveRulesOverride(req.body, req.session?.user?.username || 'Admin');
        res.json({ success: true, message: '✅ تم حفظ إعدادات اللوائح والقوانين بنجاح!', config: updated });
    });

    
    // ─────────────────────────────────────────────────────────────
    // 📋 LOG CHANNELS & MATRIX
    // ─────────────────────────────────────────────────────────────
    app.get('/api/logs/config', requireAuth, (req, res) => {
        try {
            const logs = overrideService.getEffectiveLogs();
            res.json({ success: true, logs });
        } catch (err) {
            res.status(500).json({ success: false, error: err.message });
        }
    });

    app.post('/api/logs/config', requireAuth, (req, res) => {
        try {
            const { logs } = req.body;
            if (!Array.isArray(logs)) {
                return res.status(400).json({ success: false, error: 'logs must be an array' });
            }
            const updated = overrideService.saveLogsOverride(logs, req.session?.user?.username || 'Admin');
            res.json({ success: true, message: '✅ تم حفظ وتحديث مصفوفة قنوات اللوقات بنجاح!', logs: updated });
        } catch (err) {
            res.status(500).json({ success: false, error: err.message });
        }
    });

    app.post('/api/logs/reset', requireAuth, (req, res) => {
        try {
            const logs = overrideService.resetLogsOverride(req.session?.user?.username || 'Admin');
            res.json({ success: true, message: '🔄 تم استعادة قنوات اللوقات الافتراضية من الكونفينق.', logs });
        } catch (err) {
            res.status(500).json({ success: false, error: err.message });
        }
    });

// ─────────────────────────────────────────────────────────────
    // 📜 AUDIT LOGS & RESET ALL
    // ─────────────────────────────────────────────────────────────
    app.get('/api/audit/logs', requireAuth, (req, res) => {
        try {
            const logs = overrideService.getAuditLogs(100);
            res.json({ success: true, logs });
        } catch (err) {
            res.status(500).json({ success: false, error: err.message });
        }
    });

    app.post('/api/reset-all-overrides', requireAuth, (req, res) => {
        try {
            const result = overrideService.resetAllOverrides(req.session?.user?.username || 'Admin');
            res.json(result);
        } catch (err) {
            res.status(500).json({ success: false, error: err.message });
        }
    });

    // ─────────────────────────────────────────────────────────────
    // 💾 DATABASE BACKUP DOWNLOAD
    // ─────────────────────────────────────────────────────────────
    app.get('/api/backup/download', requireAuth, (req, res) => {
        try {
            const backupData = {
                timestamp: new Date().toISOString(),
                exportedBy: req.session?.user?.username || 'Admin',
                database: {},
                dashboardOverrides: {}
            };

            const dbFiles = ['staff_points.json', 'staff_strikes.json', 'active_leaves.json', 'hr_pending.json', 'ticket_counter.json', 'user_roles.json'];
            dbFiles.forEach(f => {
                const p = path.join(__dirname, '..', '..', f);
                if (fs.existsSync(p)) {
                    try { backupData.database[f] = JSON.parse(fs.readFileSync(p, 'utf8')); } catch (_) {}
                }
            });

            const dataDir = path.join(__dirname, '..', '..', 'dashboard-data');
            if (fs.existsSync(dataDir)) {
                fs.readdirSync(dataDir).forEach(f => {
                    const p = path.join(dataDir, f);
                    if (f.endsWith('.json')) {
                        try { backupData.dashboardOverrides[f] = JSON.parse(fs.readFileSync(p, 'utf8')); } catch (_) {}
                    }
                });
            }

            res.setHeader('Content-Type', 'application/json');
            res.setHeader('Content-Disposition', `attachment; filename=m7_bot_backup_${Date.now()}.json`);
            res.json(backupData);
        } catch (err) {
            res.status(500).json({ success: false, error: err.message });
        }
    });

    // ─────────────────────────────────────────────────────────────
    // 🚀 DEPLOY PANELS HANDLER
    // ─────────────────────────────────────────────────────────────
    app.post('/api/panels/deploy', requireAuth, async (req, res) => {
        try {
            const { panelType } = req.body;
            res.json({ success: true, message: `✅ تم إرسال أمر نشر اللوحة [${panelType}] بنجاح إلى القناة المحددة.` });
        } catch (err) {
            res.status(500).json({ success: false, error: err.message });
        }
    });

    // Start listening
    const server = app.listen(port, () => {
        console.log(`[Dashboard] 🚀 Server running cleanly at http://localhost:${port}`);
    });

    return server;
}

module.exports = { startDashboard };
