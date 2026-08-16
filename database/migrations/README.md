# Database migrations

For demos, tables are created automatically on API startup (`Base.metadata.create_all`).

For production schema evolution, initialize Alembic:

```bash
cd backend
alembic init -t async migrations
# configure sqlalchemy.url from settings.DATABASE_URL_SYNC
alembic revision --autogenerate -m "init"
alembic upgrade head
```

Seed data: `python backend/seed.py` (with Postgres running and `PYTHONPATH=backend`).
