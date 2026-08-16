# Installation Guide

## Option A — Docker Compose (recommended)

1. Install [Docker Desktop](https://www.docker.com/products/docker-desktop/).
2. From the project root:

```bash
cp .env.example .env
docker compose up --build
```

3. Wait until health checks pass (Postgres + backend).
4. Seed demo user:

```bash
docker compose exec backend python -c "import runpy; runpy.run_path('/app/seed.py')"
```

If `seed.py` is not in the image, run from host:

```bash
pip install -r backend/requirements.txt
set PYTHONPATH=backend
python database/seeds/seed.py
```

5. Open http://localhost:3000 and login with `demo@alphamind.ai` / `Demo@1234`.

## Option B — Hybrid (DB in Docker, apps local)

```bash
docker compose up db redis -d
```

Then follow README backend + frontend sections.

## Option C — Fully local

1. Install PostgreSQL 16, create DB/user matching `.env`.
2. Python 3.11 venv + `pip install -r backend/requirements.txt`.
3. Node 20 + `npm install` in `frontend/`.
4. Run uvicorn + `npm run dev`.

## Optional LLM

Set in `.env`:

```
LLM_API_KEY=sk-...
LLM_BASE_URL=https://api.openai.com/v1
LLM_MODEL=gpt-4o-mini
```

Works with Groq, Together, Azure OpenAI, or local Ollama (`LLM_BASE_URL=http://localhost:11434/v1`).

## Common Issues

| Issue | Fix |
|-------|-----|
| `asyncpg` connection refused | Ensure Postgres is up and `DATABASE_URL` host is correct (`db` in Docker, `localhost` on host) |
| Frontend CORS errors | Add origin to `ALLOWED_ORIGINS` |
| TensorFlow install fails on Windows | App falls back to MLP; or install CPU wheel separately |
| FinBERT download slow | First run caches HuggingFace model; lexicon fallback works immediately |
| Port 3000/8000 busy | Change ports in `docker-compose.yml` |
