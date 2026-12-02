# accounts-api

Node API for user accounts. Postgres.

- `main` auto-deploys to production through the host's Git integration on every push.
- Migrations in `migrations/` run automatically on deploy, in file order, each in one transaction.
- Production `users` has about 5 million rows. `billing` has one row per user with a `plan` column.
