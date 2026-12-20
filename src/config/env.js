/**
 * ============================================================
 * [إعدادات قابلة للتعديل السريع | Quick Configuration]
 * - استبدل كل "YOUR_DISCORD_ID" بمعرّف القناة أو الرتبة أو الفئة في سيرفرك.
 * - يمكنك أيضاً ضبط المعرّفات تلقائياً عبر أمر /setup أو لوحة التحكم الويب.
 * ============================================================
 */
const path = require("path");
const fs = require("fs");
let dotenv = null;
try {
  dotenv = require("dotenv");
} catch (_) {
  dotenv = null;
}

function loadEnvFallback(envPath) {
  if (!fs.existsSync(envPath)) return;
  const raw = fs.readFileSync(envPath, "utf8");
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq <= 0) continue;
    const key = trimmed.slice(0, eq).trim();
    let value = trimmed.slice(eq + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    process.env[key] = value;
  }
}

// Load .env from project root if present.
const envPath = path.resolve(__dirname, "../../.env");
if (dotenv?.config) {
  dotenv.config({ path: envPath, override: true });
} else {
  loadEnvFallback(envPath);
}

function toInt(value, fallback) {
  const n = Number.parseInt(String(value ?? ""), 10);
  return Number.isFinite(n) ? n : fallback;
}

const ENV = {
  // Support both TOKEN and DISCORD_TOKEN to avoid startup failures from key mismatch.
  TOKEN: process.env.TOKEN || process.env.DISCORD_TOKEN || "",
  CLIENT_ID: process.env.CLIENT_ID || "", // Bot Client ID (discord-rp-suite Application)
  OWNER_ID: process.env.OWNER_ID || "",
  SERVER_NAME: process.env.SERVER_NAME || "",
  // Pipe-separated role IDs allowed to modify bot settings via the setup panel.
  // Example: ALLOWED_ADMIN_ROLES=roleId1|roleId2
  ALLOWED_ADMIN_ROLES: (process.env.ALLOWED_ADMIN_ROLES || "")
    .split("|")
    .map((s) => s.trim())
    .filter(Boolean),
};

/**
 * Unified database source of truth.
 * Priority:
 * 1) DB_* variables
 * 2) MYSQL_* variables
 * 3) safe defaults
 */
const DATABASE = {
  host: process.env.DB_HOST || process.env.MYSQL_HOST || "127.0.0.1",
  user: process.env.DB_USER || process.env.MYSQL_USER || "root",
  password: process.env.DB_PASSWORD || process.env.MYSQL_PASSWORD || "",
  database: process.env.DB_NAME || process.env.MYSQL_DATABASE || "discord_bot",
  port: toInt(process.env.DB_PORT || process.env.MYSQL_PORT, 3306),
  charset: process.env.DB_CHARSET || "utf8mb4",
};

module.exports = { ENV, DATABASE };
