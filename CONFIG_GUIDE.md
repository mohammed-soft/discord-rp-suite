# Configuration Guide

All configurable values are organized into modular files under `src/config/`.

## Key Configuration Files

| File | Purpose |
| :--- | :--- |
| `src/config/env.js` | Loads environment variables (`TOKEN`, `CLIENT_ID`, `OWNER_ID`, `DB_*`) from `.env` |
| `src/config/config.js` | Central aggregator importing all sub-configs |
| `src/config/channels.config.js` | Log, audit, security, voice, and moderation channel IDs |
| `src/config/activation.config.js` | Voice activation channels, cooldowns, and applicant/whitelist roles |
| `src/config/voice.config.js` | Voice support queue, ready room, and alert thresholds |
| `src/config/tickets.config.js` | Ticket categories, claim/close behavior, and transcript channels |
| `src/config/staffManagement.config.js` | Staff hierarchy, interview rooms, and management roles |
| `src/config/protection.config.js` | Anti-Nuke, Anti-Spam, and Anti-Link thresholds |
| `src/config/colors.config.js` | Embed color palette |
| `src/config/emojis.config.js` | Standard Unicode emojis used across embeds and buttons |

## Live Updates
Use `/setup` inside Discord or the built-in Express Web Dashboard (`src/dashboard/`) to override channel and role bindings without restarting the bot.
