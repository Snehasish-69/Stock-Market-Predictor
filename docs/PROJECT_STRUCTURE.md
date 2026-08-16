# Project Structure

```
STOCK PILOT/
├── README.md
├── .env / .env.example
├── docker-compose.yml
├── frontend/                 # Next.js 15 + Tailwind SaaS UI
│   ├── src/app/              # Routes (landing, auth, dashboard modules)
│   ├── src/components/       # UI, charts, layout, dashboard widgets
│   ├── src/lib/              # API client, auth helpers, utils
│   ├── src/stores/           # Zustand auth store
│   └── Dockerfile
├── backend/                  # FastAPI application
│   ├── app/
│   │   ├── api/v1/endpoints/ # REST controllers
│   │   ├── core/             # Config, JWT, deps, logging
│   │   ├── db/               # Async SQLAlchemy session
│   │   ├── models/           # ORM entities
│   │   ├── schemas/          # Pydantic DTOs
│   │   └── services/         # Domain + ML services
│   ├── seed.py
│   ├── tests/
│   ├── requirements.txt
│   ├── requirements-lite.txt
│   └── Dockerfile
├── ml/
│   ├── data/                 # Sample OHLCV CSVs + generator
│   ├── features/             # Feature engineering
│   ├── training/             # Model training & comparison
│   └── models/               # Artifacts / metrics JSON
├── database/
│   ├── seeds/
│   └── migrations/
├── docker/
└── docs/
    ├── INSTALLATION.md
    ├── api/API.md
    └── architecture/
        ├── ARCHITECTURE.md
        └── ER.md
```
