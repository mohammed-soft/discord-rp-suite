const fs = require('fs');
const path = require('path');

const bansFilePath = path.join(__dirname, '../../data/ticket_bans.json');

function loadBans() {
    try {
        if (!fs.existsSync(bansFilePath)) {
            const dir = path.dirname(bansFilePath);
            if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
            fs.writeFileSync(bansFilePath, JSON.stringify({}));
            return {};
        }
        return JSON.parse(fs.readFileSync(bansFilePath, 'utf8'));
    } catch (e) {
        console.error('[TICKET BANS LOAD ERROR]', e);
        return {};
    }
}

function saveBans(data) {
    try {
        const dir = path.dirname(bansFilePath);
        if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
        fs.writeFileSync(bansFilePath, JSON.stringify(data, null, 2));
    } catch (e) {
        console.error('[TICKET BANS SAVE ERROR]', e);
    }
}

function isUserTicketBanned(userId) {
    const bans = loadBans();
    if (bans[userId]) {
        return { banned: true, ...bans[userId] };
    }
    return { banned: false };
}

function addTicketBan(userId, adminId, reason = 'لا يوجد سبب') {
    const bans = loadBans();
    bans[userId] = {
        adminId,
        reason,
        bannedAt: new Date().toISOString()
    };
    saveBans(bans);
    return true;
}

function removeTicketBan(userId) {
    const bans = loadBans();
    if (!bans[userId]) return false;
    delete bans[userId];
    saveBans(bans);
    return true;
}

module.exports = {
    isUserTicketBanned,
    addTicketBan,
    removeTicketBan
};
