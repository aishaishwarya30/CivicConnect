# CivicConnect — Real-Time Public Complaint and Civic Issue Tracking System

Java Full Stack project using:
- Frontend: HTML, CSS, JavaScript
- Backend: Java Spring Boot
- Database: MySQL

## Repository structure

### `frontend/`
Static web UI (no framework required).
- `index.html`: entry page
- `pages/`: additional pages (e.g., login, dashboard)
- `css/`, `js/`: styles and scripts
- `api/`: client-side API wrappers
- `components/`: reusable UI snippets
- `assets/`: images/icons

### `backend/`
Spring Boot application.
- `src/main/java/com/civicconnect/`: application code
- `src/main/resources/application.properties`: configuration
- `src/main/resources/db/migration/`: SQL migrations (optional: Flyway)

### `database/`
Database scripts.
- `migrations/`: schema changes
- `seed/`: seed/test data

### `docs/`
Architecture, API docs, screenshots.

### `scripts/`
Helper scripts for dev/setup.

## Next steps (typical)
1. Create Spring Boot project files in `backend/` (Maven/Gradle).
2. Configure MySQL connection in `backend/src/main/resources/application.properties`.
3. Build UI pages in `frontend/` and connect to backend REST APIs.

