# linkpulse

A full-stack URL shortener with link expiration, click quotas, QR code generation, and analytics built with FastAPI and Supabase.

## Project Structure

```text
linkpulse/
├── backend/
│   ├── app/
│   │   ├── db/
│   │   │   ├── models.py  # SQLAlchemy ORM models (User, ShortLink, ClickEvent)
│   │   │   └── session.py # Async engine & session factory
│   │   ├── domain/
│   │   │   └── enums.py   # Shared domain enums
│   │   └── main.py        # FastAPI app & health endpoints
│   ├── scripts/
│   │   └── check_db.py    # Supabase connectivity & table check
│   ├── supabase/
│   │   └── migrations/
│   │       └── 0001_init.sql # Initial PostgreSQL schema
│   ├── .env.example       # Environment variable template
│   └── requirements.txt   # Python dependencies
├── docs/
│   └── uml/
│       ├── activity.puml # Activity diagram source (PlantUML)
│       ├── activity.svg  # Rendered activity diagram
│       ├── class.puml    # Class diagram source (PlantUML)
│       ├── class.svg     # Rendered class diagram
│       ├── sequence.puml # Sequence diagram source (PlantUML)
│       ├── sequence.svg  # Rendered sequence diagram
│       ├── state.puml    # State diagram source (PlantUML)
│       ├── state.svg     # Rendered state diagram
│       ├── use-case.puml # Use-case diagram source (PlantUML)
│       └── use-case.svg  # Rendered use-case diagram
└── frontend/             # Frontend application
```

## Documentation

### Use-Case Diagram

![LinkPulse Use-Case Diagram](docs/uml/use-case.svg)

Source: [docs/uml/use-case.puml](docs/uml/use-case.puml)

### State Diagram (Link Lifecycle)

![LinkPulse State Diagram](docs/uml/state.svg)

Source: [docs/uml/state.puml](docs/uml/state.puml)

### Sequence Diagram (Redirect & Async Analytics)

![LinkPulse Sequence Diagram](docs/uml/sequence.svg)

Source: [docs/uml/sequence.puml](docs/uml/sequence.puml)

### Activity Diagram (Short URL Creation & Redirection)

![LinkPulse Activity Diagram](docs/uml/activity.svg)

Source: [docs/uml/activity.puml](docs/uml/activity.puml)

### Class Diagram (Domain Model)

![LinkPulse Class Diagram](docs/uml/class.svg)

Source: [docs/uml/class.puml](docs/uml/class.puml)

## Getting Started

### Prerequisites

- Git
- Python 3.12+
- A Supabase project (PostgreSQL)

### Backend Setup

1. Clone the repository:
   ```bash
   git clone https://github.com/zadiow/linkpulse.git
   cd linkpulse
   ```
2. Create and activate a virtual environment, then install dependencies:
   ```powershell
   python -m venv backend\.venv
   backend\.venv\Scripts\python.exe -m pip install -r backend\requirements.txt
   ```
3. Run [0001_init.sql](backend/supabase/migrations/0001_init.sql) in the Supabase SQL Editor.
4. Copy `backend/.env.example` to `backend/.env` and set `DATABASE_URL` (use the Supabase **Transaction pooler** on port `6543` with `DB_USE_PGBOUNCER=true` on IPv4-only networks).
5. Verify the database connection:
   ```powershell
   backend\.venv\Scripts\python.exe backend\scripts\check_db.py
   ```
6. Start the development server:
   ```powershell
   backend\.venv\Scripts\python.exe -m uvicorn app.main:app --app-dir backend --reload
   ```
   - Liveness: `http://127.0.0.1:8000/api/v1/health`
   - DB readiness: `http://127.0.0.1:8000/api/v1/health/ready`
   - Swagger docs: `http://127.0.0.1:8000/docs`

## Contributing

Contributions are welcome. Please open an issue or submit a pull request.

## License

TBD
