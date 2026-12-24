# My-Portfolio

A full-stack portfolio built with **Java Spring Boot 3** and **React (Vite)**, backed by **Neon Serverless PostgreSQL**.

## Structure

```
backend/                        Spring Boot REST API (Java 21)
  src/main/java/com/portfolio/
    config/                     CORS, admin authentication, error responses
    controller/                 /api/portfolio, /api/admin, /api/auth, /api/health
    model/  repository/         JPA entities and repositories
    service/                    Portfolio data, sessions, login rate limiting
  src/main/resources/static/    Generated copy of the site (see below)
frontend/                       React application
  src/Portfolio.jsx             Public page
  src/Admin.jsx                 Admin page (/admin or #admin)
  src/defaultPortfolio.js       Content shown while the API is unreachable
  src/index.css, src/App.css    Design tokens and styles
  scripts/build-standalone.js   Generates the standalone pages
index.html, admin.html          Generated, opens straight from disk
```

`index.html` and `admin.html` in the root and in `backend/src/main/resources/static/` are generated.
Edit the React source, then run `npm run build:standalone` in `frontend/`.

## Run locally

Backend, on `http://localhost:8081` (PowerShell):

```powershell
cd backend
./mvnw.cmd spring-boot:run
```

Frontend, on `http://localhost:5173`:

```bash
cd frontend
npm install
npm run dev
```

To keep a local admin password, create `backend/.env.properties` (ignored by Git) containing `ADMIN_PASSWORD=your-password`.

Tests: `./mvnw.cmd test` in `backend/`.

## Configuration

Backend environment variables:

| Variable | Default | Purpose |
| --- | --- | --- |
| `ADMIN_PASSWORD` | none | Admin password, applied on every start. If unset, an existing account keeps its password and a new account gets a random one, printed in the log. |
| `ADMIN_USERNAME` | `Ayush` | Name of the admin account in the database |
| `CORS_ALLOWED_ORIGINS` | `*` | Comma-separated sites allowed to call the API |
| `H2_CONSOLE_ENABLED` | `false` | Enables `/h2-console` for local debugging |
| `SPRING_DATASOURCE_URL`, `SPRING_DATASOURCE_USERNAME`, `SPRING_DATASOURCE_PASSWORD` | in-memory H2 | Database connection |
| `PORT` | `8081` | HTTP port |

Frontend build variable: `VITE_API_BASE_URL`, the backend address when it is hosted on a different domain.

## Neon database

Use the JDBC form of the connection string:

```powershell
cd backend
$env:NEON_DATABASE_URL="jdbc:postgresql://HOST/DATABASE?sslmode=require&user=USER&password=PASSWORD"
$env:SPRING_PROFILES_ACTIVE="neon"
./mvnw.cmd spring-boot:run
```
