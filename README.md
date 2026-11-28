# Appliance Service App

A platform where customers raise home appliance complaints, book verified technicians, track jobs live, approve estimates, pay and keep a history of their appliances. It has three parts: a customer app, a technician app and an admin web dashboard, all served by one backend API.

> Status: project setup. The folders and commands below describe the planned structure; create each part as described in "Getting started".

## Tech stack

| Part | Technology |
| --- | --- |
| Customer and technician apps | Flutter (Dart), Riverpod |
| Backend API | NestJS (Node.js 20, TypeScript), Prisma |
| Database | PostgreSQL 16 with PostGIS |
| Cache and queues | Redis with BullMQ |
| Admin dashboard | React, Vite, TypeScript, Ant Design |
| Storage | S3-compatible object storage |
| Payments, maps, messaging | Razorpay, Google Maps Platform, Firebase Cloud Messaging, SMS and WhatsApp providers |
| CI/CD | GitHub Actions, Docker |

## Repository structure

```
.
├── backend/             # NestJS API, Prisma schema and migrations
├── admin/               # React admin and operations dashboard
├── mobile/
│   ├── customer_app/    # Flutter customer app
│   ├── technician_app/  # Flutter technician app
│   └── shared/          # Shared Dart package: models, API client, theme, widgets
├── api-contract/        # openapi.yaml, the single source of truth for the API
├── docs/                # Design document, WORK_DIVISION, decisions, runbooks
├── .github/             # CI/CD workflows and the pull request template
├── docker-compose.yml   # Local Postgres (PostGIS), Redis, object storage
├── .env.example         # Backend and local services (copy to .env)
└── README.md
```

Each part has its own environment template, because each reads its configuration differently:

```
.env.example             # backend and Docker Compose
admin/.env.example       # admin dashboard (Vite, only VITE_ variables)
mobile/env.example.json  # both Flutter apps (passed with --dart-define-from-file)
```

## Prerequisites

- Git
- Node.js 20 LTS and npm (or pnpm)
- Flutter SDK (stable channel) and Android Studio; Xcode on macOS for iOS
- Docker and Docker Compose

## Getting started

1. Clone the repository and copy the environment templates you need:
   ```bash
   git clone <your-repo-url>
   cd appliance-service-app
   cp .env.example .env                                  # Developer A (backend)
   cp admin/.env.example admin/.env                      # Developer A (admin)
   mkdir -p mobile/env && cp mobile/env.example.json mobile/env/dev.json   # Developer B
   ```
   Fill in the copies with your own values. Never commit them.

2. Start local services (Postgres with PostGIS, Redis, object storage):
   ```bash
   docker compose up -d
   ```

3. Backend:
   ```bash
   cd backend
   npm install
   npx prisma migrate dev
   npm run start:dev
   ```

4. Admin dashboard:
   ```bash
   cd admin
   npm install
   npm run dev
   ```

5. Mock server (Developer B, until the real endpoint is on staging):
   ```bash
   npx @stoplight/prism-cli mock api-contract/openapi.yaml
   ```
   Point `API_BASE_URL` in `mobile/env/dev.json` at the mock (Prism listens on port 4010 by default).

6. Mobile apps (run each from its own folder):
   ```bash
   cd mobile/customer_app
   flutter pub get
   flutter run --dart-define-from-file=../env/dev.json
   ```
   Do the same in `mobile/technician_app`.

If a command above does not exist yet, it is created when that part is scaffolded (for example `nest new backend`, `npm create vite@latest admin`, `flutter create customer_app`).

## Environment variables

| File | Used by | Contains |
| --- | --- | --- |
| `.env` | Backend and Docker Compose (Developer A) | Database, Redis, JWT, SMS and WhatsApp, Razorpay secrets, Maps server key, storage, Firebase service account, dispatch settings, invoice details |
| `admin/.env` | Admin dashboard (Developer A) | `VITE_` variables only. Everything with that prefix is visible in the browser, so never put secrets here |
| `mobile/env/*.json` | Both Flutter apps (Developer B) | API base URL, public Razorpay key id, Maps keys for the app. Values are compiled into the app, so treat them as public and restrict the keys in the Google and Razorpay dashboards |

Server secrets (Razorpay secret, webhook secret, Firebase service account, SMS keys) stay in the backend `.env` only. The mobile apps get push configuration from `google-services.json` and `GoogleService-Info.plist`, which each developer keeps locally and CI receives as secrets.

## Working as a team of two

Each folder has exactly one owner. The full task checklists and week-by-week handoffs are in `docs/WORK_DIVISION.md`.

| Area | Folder | Owner |
| --- | --- | --- |
| Backend API, database, queues | `backend/` | Developer A |
| Admin and operations website | `admin/` | Developer A |
| API contract | `api-contract/openapi.yaml` | Developer A drafts, both approve |
| Local services, CI/CD, hosting | `docker-compose.yml`, `.github/`, cloud | Developer A |
| Customer app | `mobile/customer_app/` | Developer B |
| Technician app | `mobile/technician_app/` | Developer B |
| Shared mobile package | `mobile/shared/` | Developer B |
| Designs and UX | Figma | Developer B |
| Store releases | Google Play, TestFlight | Developer B |
| Docs and README | `docs/`, `README.md` | Both |

**Neither changes alone:** the API contract, the ticket status list and the money fields (amounts are whole paise). A change to any of these needs a pull request that both approve.

Rules:

1. **Contract first.** Change `api-contract/openapi.yaml` in a pull request that both approve before writing code that depends on it.
2. **One owner per folder.** Only the owner commits to a folder directly. The other person suggests changes through a pull request or a comment.
3. **Mock server.** Mobile work uses a mock server generated from the contract until the backend module is on staging.
4. **Branches.** Create short-lived branches from `main`: `feature/<name>`, `fix/<name>`, `chore/<name>`. Merge within a few days. Do not push directly to `main`.
5. **Pull requests.** Every PR is reviewed by the other developer within one working day. `main` must always be deployable, and Developer A deploys each finished backend module to staging the same day, with seed data.
6. **Commits.** Use clear messages in the form `type: short summary`, for example `feat: add OTP login endpoint`.
7. **Definition of done.** Works on staging, tests pass, error cases handled, text localized (Malayalam, English, Hindi), no secrets in code.
8. **One shared task board.** Every task has one owner and one status. Anything not on the board does not exist.

Weekly rhythm:

| When | What | Time |
| --- | --- | --- |
| Daily | Check-in: done yesterday, doing today, blocked on | 10 minutes |
| Monday | Plan the week and agree which handoffs land | 30 minutes |
| Friday | Demo, then run both real apps against staging together | 1 hour |

## Testing

```bash
# Backend
cd backend && npm test

# Admin
cd admin && npm test

# Flutter apps and shared package
cd mobile/customer_app && flutter test
cd mobile/technician_app && flutter test
cd mobile/shared && flutter test
```

Payments are tested in Razorpay test mode only. Test on at least one low-end Android phone before every release.

## Environments

| Environment | Purpose | Deploys |
| --- | --- | --- |
| Local | Daily development | Manual |
| Staging | Integration, demos, UAT, test payments | Automatic on merge to `main` |
| Production | Live users and payments | Manual approval after staging checks |

## Security notes

- Never commit secrets, keys, keystores, `google-services.json`, `GoogleService-Info.plist` or `.env` files. Use a secrets manager in staging and production.
- Customer addresses, phone numbers and ID documents are personal data under India's DPDP Act. Do not log them or copy production data to local machines.
- Verify payment webhook signatures; never trust the app to report payment success.

## Roadmap

- **MVP (about 16 weeks):** one pilot city, 2 to 3 appliance categories, customer and technician apps, admin dashboard, dispatch, estimates, payments, ratings.
- **Phase 2:** automated dispatch tuning, AMC plans, WhatsApp updates, technician payouts, offline mode.
- **Phase 3:** AI fault triage, repair-or-replace advisor, family or landlord mode, more cities.

Full design, database, API and week-by-week plan: see `docs/`.

## License

To be decided. Until a license is added, all rights are reserved.
