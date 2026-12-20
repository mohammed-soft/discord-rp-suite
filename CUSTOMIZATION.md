# Quick Customization Guide

All private Discord IDs, custom server emojis, server names, and secrets have been stripped from this repository so you can configure and deploy it on any Discord server in minutes.

---

## 1. Environment Variables & Secrets
Copy `.env.example` to `.env` and fill in:
- `TOKEN` — Discord bot token from the Discord Developer Portal
- `CLIENT_ID` — Bot Application ID
- `GUILD_ID` — Target Discord Server ID
- `OWNER_ID` — Bot Owner User ID
- `SESSION_SECRET` & `DASHBOARD_PASSWORD` — Web dashboard authentication secrets
- `DB_*` — MySQL credentials (optional; local fallback is supported)

---

## 2. Replacing `"YOUR_DISCORD_ID"` Placeholders
Every `"YOUR_DISCORD_ID"` placeholder inside `src/config/` marks a Discord Channel ID, Role ID, or Category ID for your server.

### Fastest Ways to Configure:
1. **Automatic (Recommended):** Start the bot and run **`/setup`** in Discord or open the **Web Dashboard** to bind channels and roles interactively without editing code.
2. **Manual:** Update the relevant module in `src/config/`:
   - `src/config/channels.config.js` — Logging and alert channels
   - `src/config/activation.config.js` — Voice activation channels and roles
   - `src/config/voice.config.js` — Voice support queue and alert channels
   - `src/config/tickets.config.js` — Ticket categories, log channels, and support roles
   - `src/config/staffManagement.config.js` — Staff hierarchy and interview roles
   - `src/config/emojis.config.js` — All UI emojis (standard Unicode by default; swap in custom server emojis if desired)
   - `src/config/colors.config.js` — Unified embed colors

---

## 3. How to Copy Discord IDs
1. Open Discord: **User Settings → Advanced → Enable Developer Mode**.
2. Right-click any server, channel, role, or user and click **Copy ID**.
