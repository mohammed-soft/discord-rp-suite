const mysql = require('mysql2/promise');
const { DATABASE } = require('../config/env');
const fs = require('fs');
const path = require('path');
const pointsFilePath = path.join(__dirname, '..', '..', 'staff_points.json');

function loadPointsFromFile() {
    try {
        if (fs.existsSync(pointsFilePath)) {
            return JSON.parse(fs.readFileSync(pointsFilePath, 'utf8'));
        }
    } catch (_) {}
    return {};
}

function savePointsToFile(data) {
    try {
        fs.writeFileSync(pointsFilePath, JSON.stringify(data, null, 2), 'utf8');
    } catch (e) {
        console.error('[DB FALLBACK] Failed to save points:', e.message);
    }
}

function handleFallbackQuery(sql, params = []) {
    const s = String(sql || '').trim();
    const sUpper = s.toUpperCase();
    const pointsData = loadPointsFromFile();

    if (sUpper.includes('STAFF_PROFILES')) {
        if (sUpper.startsWith('SELECT TOTAL_POINTS FROM STAFF_PROFILES')) {
            const userId = params[0];
            const pts = Number(pointsData[userId] ?? 0);
            return [[{ total_points: pts }], []];
        }

        if (sUpper.startsWith('SELECT') && sUpper.includes('FROM STAFF_PROFILES')) {
            const userId = params[0];
            if (userId) {
                const pts = Number(pointsData[userId] ?? 0);
                const row = {
                    user_id: String(userId),
                    username: 'Admin',
                    weekly_points: 0,
                    total_points: pts,
                    status: 'active',
                    last_activity: new Date(),
                    joined_staff_at: new Date()
                };
                return [[row], []];
            }
            const rows = Object.entries(pointsData).map(([uId, pts]) => ({
                user_id: uId,
                username: 'Admin',
                weekly_points: 0,
                total_points: Number(pts),
                status: 'active',
                last_activity: new Date(),
                joined_staff_at: new Date()
            }));
            return [rows, []];
        }

        if (sUpper.startsWith('INSERT INTO STAFF_PROFILES')) {
            const userId = params[0];
            if (userId && pointsData[userId] === undefined) {
                pointsData[userId] = 0;
                savePointsToFile(pointsData);
            }
            return [{ affectedRows: 1, insertId: 1 }, []];
        }

        if (sUpper.startsWith('UPDATE STAFF_PROFILES')) {
            if (sUpper.includes('TOTAL_POINTS = ?') || sUpper.includes('TOTAL_POINTS=?')) {
                const newPts = Number(params[0]);
                const userId = params[1];
                if (userId) {
                    pointsData[userId] = newPts;
                    savePointsToFile(pointsData);
                }
            }
            return [{ affectedRows: 1 }, []];
        }
    }

    if (sUpper.startsWith('SELECT')) {
        return [[], []];
    }
    return [{ affectedRows: 0, insertId: 0 }, []];
}

const fallbackPool = {
    async query(sql, params = []) {
        return handleFallbackQuery(sql, params);
    },
    async execute(sql, params = []) {
        return handleFallbackQuery(sql, params);
    },
    async getConnection() {
        return {
            async query(sql, params) { return handleFallbackQuery(sql, params); },
            async execute(sql, params) { return handleFallbackQuery(sql, params); },
            release() {},
            destroy() {},
            async beginTransaction() {},
            async commit() {},
            async rollback() {}
        };
    },
    async end() {}
};

let pool;

function initDatabase() {
    try {
        pool = mysql.createPool({
            host: DATABASE.host,
            user: DATABASE.user,
            password: DATABASE.password,
            database: DATABASE.database,
            port: DATABASE.port,
            charset: DATABASE.charset,
            waitForConnections: true,
            connectionLimit: 10,
            queueLimit: 0
        });
        console.log('⏳ Initializing database...');
        void initializeSchema();
    } catch (e) {
        console.log('[DATABASE ERROR] Failed to connect.');
    }
}

async function initializeSchema() {
    if (!pool) return;
    try {
        await pool.query(`CREATE TABLE IF NOT EXISTS bot_points (
            user_id VARCHAR(32) PRIMARY KEY,
            points INT NOT NULL DEFAULT 0,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        )`);
        await pool.query(`CREATE TABLE IF NOT EXISTS restored_roles (
            user_id VARCHAR(32) PRIMARY KEY,
            role_ids TEXT NOT NULL,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        )`);
        await pool.query(`CREATE TABLE IF NOT EXISTS ticket_metadata (
            channel_id VARCHAR(32) PRIMARY KEY,
            guild_id VARCHAR(32) NOT NULL,
            owner_id VARCHAR(32) NOT NULL,
            type_key VARCHAR(100) NOT NULL,
            claimed_by VARCHAR(32) NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )`);
        await pool.query(`CREATE TABLE IF NOT EXISTS activity_events (
            id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
            guild_id VARCHAR(32) NOT NULL,
            actor_id VARCHAR(32) NULL,
            subject_id VARCHAR(32) NULL,
            event_type VARCHAR(64) NOT NULL,
            metadata JSON NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            INDEX idx_activity_week (guild_id, event_type, created_at)
        )`);
        await pool.query(`CREATE TABLE IF NOT EXISTS point_history (
            id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
            guild_id VARCHAR(32) NULL,
            user_id VARCHAR(32) NOT NULL,
            actor_id VARCHAR(32) NULL,
            amount INT NOT NULL,
            reason VARCHAR(255) NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            INDEX idx_points_week (guild_id, user_id, created_at)
        )`);
        
        // New tables for enhanced systems
        await pool.query(`CREATE TABLE IF NOT EXISTS user_warnings (
            id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
            user_id VARCHAR(32) NOT NULL,
            guild_id VARCHAR(32) NOT NULL,
            reason TEXT NOT NULL,
            moderator_id VARCHAR(32) NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            expires_at TIMESTAMP NULL,
            is_active BOOLEAN DEFAULT TRUE,
            INDEX idx_user_warnings (user_id, guild_id, is_active),
            INDEX idx_expiry (expires_at)
        )`);
        
        await pool.query(`CREATE TABLE IF NOT EXISTS voice_sessions (
            id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
            user_id VARCHAR(32) NOT NULL,
            guild_id VARCHAR(32) NOT NULL,
            channel_id VARCHAR(32) NOT NULL,
            joined_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            left_at TIMESTAMP NULL,
            duration INT NULL,
            INDEX idx_user_voice (user_id, guild_id, joined_at)
        )`);
        
        await pool.query(`CREATE TABLE IF NOT EXISTS summon_requests (
            id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
            user_id VARCHAR(32) NOT NULL,
            guild_id VARCHAR(32) NOT NULL,
            channel_id VARCHAR(32) NOT NULL,
            original_channel_id VARCHAR(32) NOT NULL,
            status VARCHAR(20) DEFAULT 'pending',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            closed_at TIMESTAMP NULL,
            closed_by VARCHAR(32) NULL,
            INDEX idx_user_summon (user_id, guild_id, status)
        )`);
        
        await pool.query(`CREATE TABLE IF NOT EXISTS quiz_results (
            id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
            user_id VARCHAR(32) NOT NULL,
            guild_id VARCHAR(32) NOT NULL,
            question_id VARCHAR(100) NOT NULL,
            is_correct BOOLEAN NOT NULL,
            points_earned INT DEFAULT 0,
            answered_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            INDEX idx_user_quiz (user_id, guild_id, answered_at)
        )`);
        
        await pool.query(`CREATE TABLE IF NOT EXISTS hr_leaves (
            id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
            user_id VARCHAR(32) NOT NULL,
            guild_id VARCHAR(32) NOT NULL,
            reason TEXT NOT NULL,
            duration_days INT NOT NULL,
            starts_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            ends_at TIMESTAMP NOT NULL,
            status VARCHAR(20) DEFAULT 'active',
            approved_by VARCHAR(32) NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            INDEX idx_user_leaves (user_id, guild_id, status)
        )`);
        
        await pool.query(`CREATE TABLE IF NOT EXISTS admin_stats (
            admin_id VARCHAR(32) NOT NULL,
            guild_id VARCHAR(32) NOT NULL,
            tickets_claimed INT NOT NULL DEFAULT 0,
            tickets_closed INT NOT NULL DEFAULT 0,
            average_rating DECIMAL(4,2) NOT NULL DEFAULT 0,
            rating_count INT NOT NULL DEFAULT 0,
            last_ticket_at TIMESTAMP NULL,
            PRIMARY KEY (admin_id, guild_id)
        )`);

        await pool.query(`CREATE TABLE IF NOT EXISTS staff_applications (
            id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
            user_id VARCHAR(32) NOT NULL,
            guild_id VARCHAR(32) NOT NULL,
            full_name VARCHAR(100) NOT NULL,
            age INT NOT NULL,
            availability VARCHAR(255) NOT NULL,
            experience TEXT NOT NULL,
            motivation TEXT NOT NULL,
            status VARCHAR(20) DEFAULT 'pending',
            submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            reviewed_by VARCHAR(32) NULL,
            reviewed_at TIMESTAMP NULL,
            interview_result VARCHAR(20) NULL,
            INDEX idx_user_apps (user_id, guild_id, status)
        )`);
        
    } catch (error) {
        console.error('⚠️ Database setup warning:', error.message);
        console.log('✅ Database initialized — starting bot login...');
        pool = null; // Prevent hangs if DB is off
    }
}

async function changePoints(userId, amount) {
    const d = loadPointsFromFile();
    d[userId] = (Number(d[userId]) || 0) + Number(amount);
    savePointsToFile(d);
    if (pool) {
        try {
            await pool.execute(
                'INSERT INTO bot_points (user_id, points) VALUES (?, ?) ON DUPLICATE KEY UPDATE points = points + VALUES(points)',
                [userId, amount]
            );
        } catch (e) {}
    }
    return true;
}

async function writePoints(userId, newPoints) {
    const val = Number(newPoints) || 0;
    const d = loadPointsFromFile();
    d[userId] = val;
    savePointsToFile(d);
    if (pool) {
        try {
            await pool.execute(
                'INSERT INTO bot_points (user_id, points) VALUES (?, ?) ON DUPLICATE KEY UPDATE points = VALUES(points)',
                [userId, val]
            );
        } catch (e) {}
    }
    return true;
}

async function readPoints(userId) {
    const d = loadPointsFromFile();
    if (d[userId] !== undefined) return Number(d[userId]) || 0;
    if (pool) {
        try {
            const [rows] = await pool.execute('SELECT points FROM bot_points WHERE user_id = ?', [userId]);
            if (rows && rows[0] && rows[0].points !== undefined) return Number(rows[0].points) || 0;
        } catch (e) {}
    }
    return 0;
}

async function saveRolesForUser(userId, roleIds) {
    if (!pool) return false;
    await pool.execute(
        'INSERT INTO restored_roles (user_id, role_ids) VALUES (?, ?) ON DUPLICATE KEY UPDATE role_ids = VALUES(role_ids)',
        [userId, roleIds]
    );
    return true;
}

async function readRolesForUser(userId) {
    if (!pool) return null;
    const [rows] = await pool.execute('SELECT role_ids FROM restored_roles WHERE user_id = ?', [userId]);
    return rows[0]?.role_ids || null;
}

async function saveRolesToDatabase(userId, roles) {
    const rolesStr = Array.isArray(roles) ? roles.join(',') : String(roles || '');
    return saveRolesForUser(userId, rolesStr);
}

async function getRestoredRolesFromDatabase(userId) {
    const data = await readRolesForUser(userId);
    if (!data) return null;
    return typeof data === 'string' ? data.split(',').filter(Boolean) : data;
}

async function saveTicketMetadata(channelId, guildId, ownerId, typeKey, claimedBy = null) {
    if (!pool) return false;
    await pool.execute(
        `INSERT INTO ticket_metadata (channel_id, guild_id, owner_id, type_key, claimed_by)
         VALUES (?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE type_key = VALUES(type_key), claimed_by = VALUES(claimed_by)`,
        [channelId, guildId, ownerId, typeKey, claimedBy]
    );
    return true;
}

async function recordActivity(guildId, eventType, actorId = null, subjectId = null, metadata = {}) {
    if (!pool) return false;
    await pool.execute(
        'INSERT INTO activity_events (guild_id, actor_id, subject_id, event_type, metadata) VALUES (?, ?, ?, ?, ?)',
        [guildId, actorId, subjectId, eventType, JSON.stringify(metadata)]
    );
    return true;
}

async function getWeeklyActivity(guildId, startDate = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)) {
    if (!pool) return [];
    const [rows] = await pool.execute(
        `SELECT event_type, COUNT(*) AS total
         FROM activity_events
         WHERE guild_id = ? AND created_at >= ?
         GROUP BY event_type
         ORDER BY total DESC`,
        [guildId, startDate]
    );
    return rows;
}

async function getActivityEvents(guildId, eventType = null, limit = 25) {
    if (!pool) return [];
    const safeLimit = Math.min(Math.max(Number(limit) || 25, 1), 100);
    if (eventType) {
        const [rows] = await pool.execute(
            'SELECT * FROM activity_events WHERE guild_id = ? AND event_type = ? ORDER BY created_at DESC LIMIT ?',
            [guildId, eventType, safeLimit]
        );
        return rows;
    }
    const [rows] = await pool.execute(
        'SELECT * FROM activity_events WHERE guild_id = ? ORDER BY created_at DESC LIMIT ?',
        [guildId, safeLimit]
    );
    return rows;
}

async function recordPointChange(guildId, userId, actorId, amount, reason) {
    if (!pool) return false;
    await pool.execute(
        'INSERT INTO point_history (guild_id, user_id, actor_id, amount, reason) VALUES (?, ?, ?, ?, ?)',
        [guildId, userId, actorId, amount, reason]
    );
    return true;
}

async function getPointSummary(guildId, userId) {
    if (!pool) return null;
    const [rows] = await pool.execute(
        `SELECT COALESCE(SUM(amount), 0) AS total,
                COALESCE(SUM(CASE WHEN created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY) THEN amount ELSE 0 END), 0) AS weekly
         FROM point_history WHERE guild_id = ? AND user_id = ?`,
        [guildId, userId]
    );
    return { total: Number(rows[0]?.total || 0), weekly: Number(rows[0]?.weekly || 0) };
}

// Warning functions
async function addWarningToDatabase(userId, guildId, reason, moderatorId, expiresAt = null) {
    if (!pool) return false;
    await pool.execute(
        'INSERT INTO user_warnings (user_id, guild_id, reason, moderator_id, expires_at) VALUES (?, ?, ?, ?, ?)',
        [userId, guildId, reason, moderatorId, expiresAt]
    );
    return true;
}

async function getUserWarningsFromDatabase(userId, guildId) {
    if (!pool) return [];
    const [rows] = await pool.execute(
        'SELECT * FROM user_warnings WHERE user_id = ? AND guild_id = ? AND is_active = TRUE ORDER BY created_at DESC',
        [userId, guildId]
    );
    return rows;
}

async function removeWarningFromDatabase(warningId) {
    if (!pool) return false;
    await pool.execute('UPDATE user_warnings SET is_active = FALSE WHERE id = ?', [warningId]);
    return true;
}

async function clearUserWarningsInDatabase(userId, guildId) {
    if (!pool) return false;
    await pool.execute('UPDATE user_warnings SET is_active = FALSE WHERE user_id = ? AND guild_id = ?', [userId, guildId]);
    return true;
}

// Voice session functions
async function startVoiceSession(userId, guildId, channelId) {
    if (!pool) return false;
    await pool.execute(
        'INSERT INTO voice_sessions (user_id, guild_id, channel_id, joined_at) VALUES (?, ?, ?, NOW())',
        [userId, guildId, channelId]
    );
    return true;
}

async function endVoiceSession(userId, guildId, channelId) {
    if (!pool) return false;
    await pool.execute(
        'UPDATE voice_sessions SET left_at = NOW(), duration = TIMESTAMPDIFF(SECOND, joined_at, NOW()) WHERE user_id = ? AND guild_id = ? AND channel_id = ? AND left_at IS NULL',
        [userId, guildId, channelId]
    );
    return true;
}

// Summon request functions
async function createSummonRequest(userId, guildId, channelId, originalChannelId) {
    if (!pool) return false;
    const [result] = await pool.execute(
        'INSERT INTO summon_requests (user_id, guild_id, channel_id, original_channel_id) VALUES (?, ?, ?, ?)',
        [userId, guildId, channelId, originalChannelId]
    );
    return result.insertId;
}

async function closeSummonRequest(requestId, closedBy) {
    if (!pool) return false;
    await pool.execute(
        'UPDATE summon_requests SET status = "closed", closed_at = NOW(), closed_by = ? WHERE id = ?',
        [closedBy, requestId]
    );
    return true;
}

// Quiz result functions
async function recordQuizResult(userId, guildId, questionId, isCorrect, pointsEarned) {
    if (!pool) return false;
    await pool.execute(
        'INSERT INTO quiz_results (user_id, guild_id, question_id, is_correct, points_earned) VALUES (?, ?, ?, ?, ?)',
        [userId, guildId, questionId, isCorrect, pointsEarned]
    );
    return true;
}

async function getUserQuizStats(userId, guildId) {
    if (!pool) return null;
    const [rows] = await pool.execute(
        'SELECT COUNT(*) as total, SUM(CASE WHEN is_correct = TRUE THEN 1 ELSE 0 END) as correct, SUM(points_earned) as total_points FROM quiz_results WHERE user_id = ? AND guild_id = ?',
        [userId, guildId]
    );
    return rows[0] || { total: 0, correct: 0, total_points: 0 };
}

// HR leave functions
async function createHRLeave(userId, guildId, reason, durationDays, endsAt) {
    if (!pool) return false;
    const [result] = await pool.execute(
        'INSERT INTO hr_leaves (user_id, guild_id, reason, duration_days, ends_at) VALUES (?, ?, ?, ?, ?)',
        [userId, guildId, reason, durationDays, endsAt]
    );
    return result.insertId;
}

async function approveHRLeave(leaveId, approvedBy) {
    if (!pool) return false;
    await pool.execute(
        'UPDATE hr_leaves SET status = "approved", approved_by = ? WHERE id = ?',
        [approvedBy, leaveId]
    );
    return true;
}

async function endHRLeave(userId, guildId) {
    if (!pool) return false;
    await pool.execute(
        'UPDATE hr_leaves SET status = "completed" WHERE user_id = ? AND guild_id = ? AND status = "active"',
        [userId, guildId]
    );
    return true;
}

// Staff application functions
async function createStaffApplication(userId, guildId, fullName, age, availability, experience, motivation) {
    if (!pool) return false;
    const [result] = await pool.execute(
        'INSERT INTO staff_applications (user_id, guild_id, full_name, age, availability, experience, motivation) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [userId, guildId, fullName, age, availability, experience, motivation]
    );
    return result.insertId;
}

async function updateStaffApplicationStatus(appId, status, reviewedBy = null) {
    if (!pool) return false;
    await pool.execute(
        'UPDATE staff_applications SET status = ?, reviewed_by = ?, reviewed_at = NOW() WHERE id = ?',
        [status, reviewedBy, appId]
    );
    return true;
}

async function setInterviewResult(appId, result) {
    if (!pool) return false;
    await pool.execute(
        'UPDATE staff_applications SET interview_result = ? WHERE id = ?',
        [result, appId]
    );
    return true;
}

function getPool() {
    return pool || fallbackPool;
}

async function bumpAdminStat(guildId, adminId, field) {
    if (!pool || !['tickets_claimed', 'tickets_closed'].includes(field)) return;
    await pool.execute(
        `INSERT INTO admin_stats (admin_id, guild_id, ${field}, last_ticket_at)
         VALUES (?, ?, 1, NOW())
         ON DUPLICATE KEY UPDATE ${field} = ${field} + 1, last_ticket_at = NOW()`,
        [adminId, guildId]
    ).catch(() => {});
}

async function getAdminTicketStats(guildId, adminId) {
    if (!pool) return null;
    const [rows] = await pool.execute(
        'SELECT * FROM admin_stats WHERE admin_id = ? AND guild_id = ?',
        [adminId, guildId]
    );
    return rows[0] || null;
}

module.exports = { 
    initDatabase, 
    getPool, 
    changePoints, 
    writePoints,
    readPoints, 
    saveRolesForUser, 
    readRolesForUser, 
    saveRolesToDatabase,
    getRestoredRolesFromDatabase,
    saveTicketMetadata, 
    recordActivity, 
    getWeeklyActivity, 
    getActivityEvents, 
    recordPointChange, 
    getPointSummary,
    addWarningToDatabase,
    getUserWarningsFromDatabase,
    removeWarningFromDatabase,
    clearUserWarningsInDatabase,
    startVoiceSession,
    endVoiceSession,
    createSummonRequest,
    closeSummonRequest,
    recordQuizResult,
    getUserQuizStats,
    createHRLeave,
    approveHRLeave,
    endHRLeave,
    createStaffApplication,
    updateStaffApplicationStatus,
    setInterviewResult,
    bumpAdminStat,
    getAdminTicketStats
};
