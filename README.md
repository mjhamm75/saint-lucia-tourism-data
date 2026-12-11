# Saint Lucia Tourism Data Platform

A school project (Computer Systems Engineering). Accommodation establishments in Saint Lucia file one **Return** per month with their occupancy, guest, revenue and staff figures. The Ministry of Tourism reviews each Return and sees island-wide statistics built only from accepted data. Businesses get their own trends back, compared with an anonymised **Benchmark**.

All establishments, people and figures in the demo data are fictional.

## Project layout

| Folder | What it is |
| --- | --- |
| `backend/` | Java 21 · Spring Boot · Maven · H2 database. All business rules live here. |
| `frontend/` | Next.js · TypeScript · shadcn/ui · Tailwind. Screens only; it calls the backend through `/api`. |
| `GLOSSARY.md` | The domain terms used everywhere (Establishment, Return, Reporting Period, Flag, Benchmark, ...). |
| `docs/PRD.md` | The product requirements: problem, user stories, decisions, scope. |
| `docs/adr/` | Short records of the main design decisions and why they were made. |

## Running it

You need **Java 21** and **Node.js 20+**. Maven is not needed; the backend ships with the Maven wrapper.

### Frontend only, with mock data

```bash
cd frontend
cp .env.example .env.local     # NEXT_PUBLIC_USE_MOCKS=true
npm install
npm run dev
```

Open http://localhost:3000 and use a demo account button on the login page (any password works in mock mode).

### Full app (backend + frontend)

```bash
# terminal 1
cd backend
./mvnw spring-boot:run          # http://localhost:8080

# terminal 2
cd frontend
echo "NEXT_PUBLIC_USE_MOCKS=false" > .env.local
npm install
npm run dev                     # http://localhost:3000, forwards /api to the backend
```

### Tests

```bash
cd backend && ./mvnw test       # JUnit domain tests (and API tests)
cd frontend && npm run lint && npx tsc --noEmit
```

## Status

- Done: domain model and rules with unit tests (Return lifecycle, hard rules, Flags, Due Dates); login and roles; every frontend screen, working against mock data.
- In progress: backend API endpoints, seed data and API tests.
