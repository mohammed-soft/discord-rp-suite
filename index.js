require('dotenv').config();
const { Client, GatewayIntentBits, Collection, Partials } = require('discord.js');
const { loadEvents } = require('./src/handlers/eventHandler');
const { loadCommands } = require('./src/handlers/commandHandler');
const { initDatabase } = require('./src/database/initDatabase');


const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.GuildVoiceStates,
        GatewayIntentBits.GuildModeration,
        GatewayIntentBits.GuildInvites,
        GatewayIntentBits.GuildMessageReactions
    ],
    partials: [
        Partials.Message,
        Partials.Channel,
        Partials.Reaction,
        Partials.User,
        Partials.GuildMember
    ]
});

client.commands = new Collection();
client.commandDataArray = [];

console.log('📌 Loading event hooks...');
initDatabase();
loadCommands(client);
loadEvents(client);

// =========================================================
// REGISTER BACKGROUND SYSTEMS (AntiSpam, AntiNuke, Logs, etc.)
// =========================================================

// Anti-Spam
try {
    const { registerAntiSpam } = require('./src/systems/antiSpamSystem');
    registerAntiSpam(client);
} catch (e) { console.error('[INIT] AntiSpam missing/error', e.message); }

// Anti-Nuke
try {
    const { registerAntiNuke } = require('./src/systems/antiNukeSystem');
    registerAntiNuke(client);
} catch (e) { console.error('[INIT] AntiNuke missing/error', e.message); }

// Audit Logs (all other Discord logs)
try {
    const { registerAuditLogs } = require('./src/systems/auditLogSystem');
    registerAuditLogs(client);
} catch (e) { console.error('[INIT] AuditLogs missing/error', e.message); }

// Anti-Link (Protection)
try {
    const { registerProtectionLogs } = require('./src/systems/protectionSystem');
    registerProtectionLogs(client);
} catch (e) { console.error('[INIT] Protection missing/error', e.message); }

// Auto-Role (Save/Restore)
try {
    const { registerAutoRoleEvents: registerAutoRole } = require('./src/systems/autoRoleSystem');
    registerAutoRole(client);
} catch (e) { console.error('[INIT] AutoRole missing/error', e.message); }

// Invites & Welcome Message
try {
    const { registerInviteEvents: registerInvites } = require('./src/systems/inviteSystem');
    registerInvites(client);
} catch (e) { console.error('[INIT] Invites missing/error', e.message); }

// Config-backed runtime systems (security, voice presence, warning expiry)
try {
    const { registerConfigRuntimeSystems } = require('./src/systems/configRuntimeSystem');
    registerConfigRuntimeSystems(client);
} catch (e) { console.error('[INIT] Config runtime systems missing/error', e.message); }

// Voice System (Auto rooms, logs, activation)
try {
    const { registerVoiceEvents } = require('./src/systems/voiceSystem');
    registerVoiceEvents(client);
} catch (e) { console.error('[INIT] Voice system missing/error', e.message); }

// Warning Expiry System
try {
    const { startWarningExpiryCheck } = require('./src/systems/warningSystem');
    startWarningExpiryCheck(client);
} catch (e) { console.error('[INIT] Warning expiry system missing/error', e.message); }

// Web Dashboard System
try {
    const { startDashboard } = require('./src/dashboard/server');
    startDashboard(client);
} catch (e) { console.error('[INIT] Dashboard missing/error', e.message); }

client.on('error', (err) => {
    console.error('[CLIENT ERROR]', err?.message || err);
});

process.on('unhandledRejection', (reason) => {
    console.error('[UNHANDLED REJECTION]', reason);
});

process.on('uncaughtException', (err) => {
    console.error('[UNCAUGHT EXCEPTION]', err?.message || err);
});

let isLoggingIn = false;
async function startBot() {
    if (isLoggingIn || client.isReady()) return;
    isLoggingIn = true;

    if (process.env.TOKEN) {
        client.rest.setToken(process.env.TOKEN);
    }
    try {
        await client.login(process.env.TOKEN);
        isLoggingIn = false;
    } catch (err) {
        isLoggingIn = false;
        console.error('[AUTH ERROR] Failed to login:', err.message);
        console.log('🔄 Retrying login in 5 seconds...');
        setTimeout(startBot, 5000);
    }
}

startBot();


