# Security & Privacy Policy

- **Secrets Management:** Store `TOKEN`, `SESSION_SECRET`, `DASHBOARD_PASSWORD`, and database credentials exclusively in `.env` (gitignored).
- **Dashboard Protection:** Never run the web dashboard in production without setting strong `SESSION_SECRET` and `DASHBOARD_PASSWORD` values in `.env`.
- **Runtime Data:** Keep `data/`, `logs/`, `dashboard-data/`, and runtime `.json` state files excluded from version control.
- **Token Compromise:** If a Discord bot token is ever exposed, regenerate it immediately in the Discord Developer Portal.
