# EcoPoints Recycling Tracker

A full-stack community recycling tracker built with **Java 21 / Spring Boot 3.4** and **React 19 / TypeScript / Vite / Tailwind CSS v4**, evolved from an IBM Java console study project (preserved under [`legacy-cli/`](./legacy-cli/src)).

Register households, log sorted recycling drop-offs across 8 material streams, track CO₂ offset and **EcoTier** progression, compare districts on a live leaderboard, export CSV reports, and redeem earned **EcoPoints** for eco-friendly reward vouchers.

---

## Architecture

```mermaid
flowchart LR
    Browser["React 19 + TypeScript + Tailwind SPA"] -->|"/api/v1/*"| Proxy["Vite Dev Proxy / Nginx"]
    Proxy --> API["Spring Boot 3.4 REST API (Java 21)"]
    API --> Services["Service Layer + EcoPoints/EcoTier Domain"]
    Services --> Flyway["Flyway Migrations (V1)"]
    Services --> JPA["Spring Data JPA / Hibernate 6"]
    JPA --> DB[("H2 (Local Dev) / PostgreSQL 16 (Docker)")]
```

### Evolution from `legacy-cli/`
| Original CLI Study Project | Full-Stack Web App |
| --- | --- |
| Console `Scanner` menus & Java serialization | Versioned REST API (`/api/v1/...`) with OpenAPI / Swagger UI |
| Single `Household` & `RecyclingEvent` POJOs | Relational schema with Flyway migrations (H2 + PostgreSQL) |
| Basic material text & hardcoded totals | 8-material catalog with EcoPoints/kg & CO₂ offset rates |
| Print-only top household report | Interactive Dashboard, SVG Donut & 6-month Trend charts, Leaderboard, District breakdown |
| No rewards workflow | Rewards Store with stock tracking, `ECO-XXXX-XXXX` vouchers & redemption guards |
| No automated tests or CI | JUnit 5 unit & MockMvc integration tests, Docker Compose, GitHub Actions CI |

---

## Scoring System

### Recyclable Materials
| Code | Display Name | EcoPoints / kg | CO₂ Saved / kg |
| --- | --- | ---: | ---: |
| `ELECTRONICS` | E-Waste | 30 | 5.50 kg |
| `METAL` | Metal & Cans | 20 | 4.00 kg |
| `TEXTILES` | Textiles | 18 | 3.20 kg |
| `PLASTIC` | Plastic | 15 | 1.50 kg |
| `GLASS` | Glass | 12 | 0.30 kg |
| `PAPER` | Paper | 10 | 0.90 kg |
| `CARDBOARD` | Cardboard | 10 | 0.80 kg |
| `ORGANIC` | Organic / Compost | 8 | 0.50 kg |

### EcoTier Progression
| Tier | Label | Lifetime EcoPoints Range |
| --- | --- | --- |
| `SEEDLING` | Seedling | 0 – 199 |
| `SPROUT` | Green Sprout | 200 – 499 |
| `GUARDIAN` | Eco Guardian | 500 – 999 |
| `CHAMPION` | Planet Champion | 1,000+ |

---

## Seed Data (Development)
On first boot against an empty database (`app.seed.enabled: true`), `DataSeeder` loads realistic sample data:
- **6 households** across Greenwood, Riverside, Oakridge, and Downtown
- **23 recycling events** spanning the last 6 months (so trend charts are immediately populated)
- **6 eco rewards** with live inventory counts
- **2 sample voucher redemptions**

---

## Quick Start

### Option 1: Local Development (H2 — Zero External Setup)
**Prerequisites:** Java 21, Maven 3.9+, Node 20+

```bash
# Terminal 1 — Backend (http://localhost:8080)
make dev-backend
# or: cd backend && mvn spring-boot:run

# Terminal 2 — Frontend (http://localhost:5173)
make dev-frontend
# or: cd frontend && npm install && npm run dev
```

- Web App: `http://localhost:5173`
- Swagger UI: `http://localhost:8080/swagger-ui.html` (also proxied at `http://localhost:5173/swagger-ui/index.html`)
- OpenAPI JSON: `http://localhost:8080/v3/api-docs`
- Health Check: `http://localhost:8080/actuator/health`

### Option 2: Docker Compose (PostgreSQL 16 + Spring Boot + Nginx)
```bash
make docker-up
# or: docker compose up --build -d
```

- Web App (Nginx + reverse proxy): `http://localhost:3000`
- Backend API: `http://localhost:8080`
- Stop containers: `make docker-down`

---

## REST API Summary

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/v1/materials` | List recyclable materials with EcoPoints & CO₂ rates |
| `GET` | `/api/v1/households` | List/filter/sort households (`search`, `district`, `sortBy`) |
| `GET` | `/api/v1/households/{id}` | Household profile with event & redemption history |
| `POST` | `/api/v1/households` | Register a household (auto-generates code if omitted) |
| `PUT` | `/api/v1/households/{id}` | Update household profile |
| `DELETE` | `/api/v1/households/{id}` | Delete household and associated records |
| `GET` | `/api/v1/events` | Filter events (`householdId`, `material`, `fromDate`, `toDate`) |
| `POST` | `/api/v1/events` | Log a recycling drop-off & award EcoPoints |
| `DELETE` | `/api/v1/events/{id}` | Undo event (returns `409` if points were already redeemed) |
| `GET` | `/api/v1/reports/summary` | Community KPIs, leaderboard, district/material stats & 6-month trend |
| `GET` | `/api/v1/reports/export/households.csv` | Download households report CSV |
| `GET` | `/api/v1/reports/export/events.csv` | Download recycling events report CSV |
| `GET` | `/api/v1/rewards` | List active reward items |
| `GET` | `/api/v1/rewards/redemptions` | List recent voucher redemptions (`householdId` optional) |
| `POST` | `/api/v1/rewards/{id}/redeem` | Redeem points for a reward (`422` if insufficient points) |

---

## Testing & Verification

```bash
# Backend unit & MockMvc integration tests (in-memory H2)
cd backend && mvn clean test

# Frontend TypeScript check & production build
cd frontend && npm run build

# Both via Make
make test && make build
```

---

## Project Layout

```text
.
├── .github/workflows/ci.yml   # GitHub Actions (backend tests + frontend build)
├── backend/                   # Java 21, Spring Boot 3.4, Flyway, JPA, Swagger
│   ├── src/main/java/com/ecopoints/tracker/
│   │   ├── config/            # CORS, OpenAPI, DataSeeder
│   │   ├── controller/        # REST controllers (/api/v1/*)
│   │   ├── dto/               # Request/response records
│   │   ├── exception/         # GlobalExceptionHandler & custom errors
│   │   ├── model/             # Entities, MaterialType, EcoTier
│   │   ├── repository/        # Spring Data JPA repositories
│   │   └── service/           # Business logic & CSV export
│   ├── src/main/resources/db/migration/V1__init_schema.sql
│   └── Dockerfile
├── frontend/                  # React 19, TypeScript, Vite 6, Tailwind CSS v4
│   ├── src/api/client.ts      # Typed REST client
│   ├── src/components/        # Layout, EcoBadges, HouseholdModal, LogEventModal
│   ├── src/pages/             # Dashboard, Households, Detail, Activity, Leaderboard, Rewards
│   ├── nginx.conf
│   └── Dockerfile
├── legacy-cli/src/            # Original IBM Java CLI study project
├── docker-compose.yml         # PostgreSQL 16 + backend + frontend
├── Makefile                   # Common dev, test, build & Docker targets
└── README.md
```

## Community dashboard

The material chart supports keyboard selection and keeps the chosen material visible after the pointer leaves. The V2 Flyway migration adds optimistic locking to household balances and reward stock. Conflicting changes return HTTP 409 so the client can reload current balances. To use a different backend in development, set `API_TARGET` before running the frontend.
