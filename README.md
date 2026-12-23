# linkpulse

A full-stack URL shortener with link expiration, click quotas, QR code generation, and analytics built with FastAPI and Supabase.

## Project Structure

```text
linkpulse/
├── backend/              # FastAPI backend service / API
├── docs/
│   └── uml/
│       ├── use-case.puml # Use-case diagram source (PlantUML)
│       └── use-case.svg  # Rendered use-case diagram
└── frontend/             # Frontend application
```

## Documentation

### Use-Case Diagram

![LinkPulse Use-Case Diagram](docs/uml/use-case.svg)

Source: [docs/uml/use-case.puml](docs/uml/use-case.puml)

## Getting Started

### Prerequisites

- Git
- Runtime and package manager for your chosen backend and frontend stacks

### Setup

1. Clone the repository:
   ```bash
   git clone https://github.com/zadiow/linkpulse.git
   cd linkpulse
   ```
2. Configure environment variables (copy any `.env.example` files to `.env` once added).
3. Install dependencies and start the `backend/` and `frontend/` apps according to their respective setup instructions.

## Contributing

Contributions are welcome. Please open an issue or submit a pull request.

## License

TBD
