# Contributing Guidelines

1. Fork the repository and create a feature branch (`git checkout -b feature/your-feature`).
2. Follow the existing Clean Architecture layout:
   - Slash commands go in `src/commands/`
   - Business logic goes in `src/systems/`
   - Configurable IDs/options go in `src/config/` using `"YOUR_DISCORD_ID"` placeholders
3. **Never commit** `.env`, real Discord tokens, real server/channel/role IDs, or runtime JSON/log files.
4. Verify JavaScript syntax before committing (`node --check index.js`).
5. Open a Pull Request describing your changes clearly.
