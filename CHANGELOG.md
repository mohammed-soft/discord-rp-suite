# Changelog

## v2.1.0
- **Voice Activation 2.0:** Added live 5-room monitor, 3-attempt lifecycle with 24-hour cooldowns, in-room 6-question scoring rubric, and automatic prompt cleanup on room exit.
- **Smart Voice Support:** Added 5-minute queue wait and overtime alerts, plus safe feedback routing when sessions are closed by staff.
- **Web Dashboard:** Integrated Express 5 web dashboard with session authentication and live configuration overrides.

## v2.0.0
- **Clean Architecture Refactor:** Separated codebase into `commands`, `events`, `handlers`, `systems`, `config`, `database`, and `utils` layers.
- **Interactive `/setup` Suite:** Added centralized configuration and two-way sync.
- **Centralized Moderation Logs:** Unified punishment and security logging.

## v1.0.0
- Initial release with core moderation, ticket, staff points, and roleplay server management systems.
