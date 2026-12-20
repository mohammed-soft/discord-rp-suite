# Discord RP Suite

A modular Discord server management and Roleplay community bot built with **Node.js** and **Discord.js v14** following **Clean Architecture**, paired with a built-in **Express Web Dashboard** for managing channels, roles, permissions, and systems without restarting the bot.

---

## Key Features

- **Voice Activation 2.0:** Real-time activation room monitoring, 3-attempt lifecycle with 24-hour cooldowns, in-room 6-question scoring rubric, and automatic message cleanup when sessions end.
- **Smart Voice Support Queue:** Automated queue routing to available staff channels, ready-room countdowns, 5-minute wait/overtime alerts, and post-session feedback surveys.
- **Staff Management, HR & Weekly Audit:** Staff interview workflow, automated points tracking, scheduled weekly audits (`/audit`), and leave/resignation management (`/hr`).
- **Advanced Ticket System:** Multi-category ticket panels, HTML transcript exports, and temporary/permanent ticket bans.
- **Security & Moderation:** Anti-Nuke, Anti-Spam, Anti-Link protection, and centralized moderation action logs.
- **Built-in Web Dashboard (`src/dashboard`):** Session-authenticated Express web interface (`express-session`) for toggling modules, editing configurations, and browsing staff/member directories.

---

## Project Structure

```text
discord-rp-suite/
├── index.js                # Main entry point (bot, systems, and web dashboard)
├── deploy-commands.js      # Registers slash commands with Discord API
├── .env.example            # Environment variables template (no secrets)
├── CUSTOMIZATION.md        # Fast setup and ID/emoji customization guide
└── src/
    ├── commands/           # 53 Discord slash commands
    ├── config/             # Modular system, channel, role, color, and emoji configs
    ├── dashboard/          # Express server and web dashboard UI
    ├── database/           # MySQL connection layer with local JSON fallback
    ├── events/             # Discord event listeners
    ├── handlers/           # Command and event loaders
    ├── systems/            # Core business logic and background systems
    └── utils/              # Shared helpers and utilities
```

---

## Requirements

- **Node.js** `v18+` (`v20 LTS` or newer recommended)
- A Discord Bot application from the [Discord Developer Portal](https://discord.com/developers/applications) with the following Privileged Gateway Intents enabled:
  - `Presence Intent`
  - `Server Members Intent`
  - `Message Content Intent`
- **MySQL** (optional; local JSON fallback is supported for core features)

---

## Installation & Usage

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env` and fill in your credentials:
```bash
cp .env.example .env
```
Required values in `.env`:
- `TOKEN`: Your Discord bot token
- `CLIENT_ID`, `GUILD_ID`, `OWNER_ID`: Your application, server, and owner Discord IDs
- `SESSION_SECRET` & `DASHBOARD_PASSWORD`: Strong secret and password for the web dashboard

### 3. Configure Channels, Roles & Emojis
- All server-specific IDs in `src/config/` are set to `"YOUR_DISCORD_ID"` placeholders for privacy.
- See **[CUSTOMIZATION.md](./CUSTOMIZATION.md)** for a quick file-by-file map, or use the **`/setup`** slash command / **Web Dashboard** to bind your server channels and roles automatically.

### 4. Register Slash Commands
```bash
node deploy-commands.js
```

### 5. Run the Bot & Web Dashboard
```bash
node index.js
```
For production with **PM2**:
```bash
npm install -g pm2
pm2 start index.js --name "discord-rp-suite"
```

---

## Core Slash Commands

| Command | Description |
| :--- | :--- |
| `/setup` | Interactive setup panel to bind channels, roles, and systems |
| `/admin_dashboard` | Moderation & administrative action panel |
| `/audit` | Weekly staff activity audit and points overview |
| `/staff` / `/points` | Staff profile lookup and points management |
| `/hr` / `/request-leave` | Staff leave requests and resignations |
| `/ticket` / `/ticketban` | Ticket panel management and ticket bans |
| `/open` | Server status announcements (open, closed, maintenance) |

---

## Additional Documentation

- **[CUSTOMIZATION.md](./CUSTOMIZATION.md)** — Quick guide for replacing placeholders and customizing the bot
- **[ARCHITECTURE.md](./ARCHITECTURE.md)** — Layered Clean Architecture overview
- **[CONFIG_GUIDE.md](./CONFIG_GUIDE.md)** — Configuration modules reference
- **[SECURITY.md](./SECURITY.md)** — Security practices and privacy checklist
- **[CONTRIBUTING.md](./CONTRIBUTING.md)** — Development and contribution guidelines
- **[CHANGELOG.md](./CHANGELOG.md)** — Version history

---

## Privacy & Security

- **Never commit** `.env`, `data/`, `logs/`, or `dashboard-data/` (all excluded in `.gitignore`).
- Always set a strong `SESSION_SECRET` and `DASHBOARD_PASSWORD` before exposing the dashboard.
