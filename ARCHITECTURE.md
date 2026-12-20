# Architecture Overview

**Discord RP Suite** follows a modular **Clean Architecture** layout separating Discord interaction handling, domain systems, configuration, persistence, and the web dashboard.

## Layers

1. **Presentation (`src/commands/`, `src/events/`, `src/dashboard/`)**
   - `src/commands/`: 53 slash command definitions and interaction handlers.
   - `src/events/`: Discord gateway listeners (`ready`, `interactionCreate`, `voiceStateUpdate`, `memberLeave`).
   - `src/dashboard/`: Express 5 web server (`server.js`), live configuration overrides (`overrideService.js`), and static frontend (`public/`).
2. **Dispatchers (`src/handlers/`)**
   - `commandHandler.js`: Loads and registers slash commands.
   - `eventHandler.js`: Binds Discord client event listeners.
3. **Core Domain Systems (`src/systems/`)**
   - Independent modules for Voice Activation, Voice Support Queue, Tickets, HR, Weekly Audit, Staff Points, Warnings, Auto-Unban, Anti-Nuke, Anti-Spam, and Server Announcements.
4. **Configuration (`src/config/`)**
   - Per-system configuration files loaded centrally by `src/config/config.js` and environment settings loaded by `src/config/env.js`.
5. **Persistence (`src/database/`)**
   - MySQL (`mysql2/promise`) database layer with automatic local JSON fallback for staff points and runtime state.
