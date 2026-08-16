# Docker helpers for AlphaMind AI

Primary compose file lives at the repository root:

```bash
docker compose up --build
```

Services: `db` (Postgres 16), `redis`, `backend` (FastAPI), `frontend` (Next.js).

After first boot:

```bash
docker compose exec backend python seed.py
```
