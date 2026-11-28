# Work Division for Two Developers

Developer A owns everything server-side plus the admin website. Developer B owns everything on phones. Each folder has exactly one owner, so the two of you can work all day without touching the same files.

## 1. Ownership

| Area | Folder | Owner | Notes |
| --- | --- | --- | --- |
| Backend API, database, queues | `backend/` | Developer A | NestJS, Prisma schema and migrations |
| Admin and operations website | `admin/` | Developer A | React dashboard |
| API contract | `api-contract/openapi.yaml` | Developer A drafts, both approve | Single source of truth for the API |
| Local services, CI/CD, hosting | `docker-compose.yml`, `.github/`, cloud | Developer A | Staging and production |
| Customer app | `mobile/customer_app/` | Developer B | Flutter |
| Technician app | `mobile/technician_app/` | Developer B | Flutter |
| Shared mobile package | `mobile/shared/` | Developer B | Models, API client, theme, widgets |
| Designs and UX | Figma | Developer B | Tokens, wireframes, screens |
| Store releases | Google Play, TestFlight | Developer B | Listings, screenshots, builds |
| Docs and README | `docs/`, `README.md` | Both | Each updates what they change |

**Neither changes alone:** the API contract, the ticket status list, and the money fields (amounts are whole paise). A change to any of these needs a pull request that both approve.

## 2. Handoff points

These are the only moments one person waits on the other. Until the real backend is ready, Developer B builds against a mock server generated from the API contract, so the wait never blocks work.

| Week | Developer A delivers | Developer B needs it for | If late |
| --- | --- | --- | --- |
| 1 | API contract draft (auth, catalog, appliances, tickets), staging reachable | Mock server and generated API client | B starts from the draft anyway |
| 2 | OTP login on staging | Login screens against the real API | B keeps using the mock |
| 3 | Appliance and catalog endpoints, file upload | Appliance wallet, address and photo upload | B keeps using the mock |
| 4 | Ticket create and list endpoints, admin ticket list | Raise-complaint flow and ticket history | Demo uses mock data for the missing part |
| 6 | Dispatch and offer endpoints, WebSocket events | Technician offer screen, live tracking | Manual assign from admin covers the demo |
| 7 | Status transitions, start and end OTP, location updates | Job flow and live map | B tests with a scripted status feed |
| 8 | Estimate approve and reject endpoints | Estimate builder and customer review | B keeps using the mock |
| 9 | Razorpay orders and webhooks (test mode) | Payment screen | Cash flow works while this finishes |
| 11 | Notification service and device tokens | Push handling, deep links | Polling covers the demo |

| Week | Developer B delivers | Developer A needs it for |
| --- | --- | --- |
| 1 | Design tokens and the first wireframes | Admin screens reuse colours and naming |
| 4 | First complaint flow running on a phone | Phase 1 demo and API bug reports |
| 5 | Technician registration and document upload | Admin technician onboarding page |
| 8 | Full job flow without payment | Phase 2 demo and dispatch tuning |
| 15 | Release builds on TestFlight and Play internal testing | User testing with real technicians |

## 3. Developer A checklist: backend, admin, infrastructure

**Phase 0 and 1: foundation (weeks 1-4)**

- [ ] Create repositories, branch rules and the pull request template
- [ ] Docker Compose for Postgres with PostGIS, Redis and object storage
- [ ] CI pipeline that runs lint and tests on every pull request
- [ ] Staging server in an Indian cloud region
- [ ] Draft `openapi.yaml` for auth, catalog, appliances and tickets
- [ ] Prisma schema v1, migrations and seed data (appliance types, brands, services)
- [ ] OTP login with rate limits, JWT, refresh tokens and role guards
- [ ] Appliance module and signed-URL file upload
- [ ] Ticket creation, ticket event log and a single place that validates status changes
- [ ] Admin skeleton: login, layout, ticket list page

**Phase 2: dispatch and technician flow (weeks 5-8)**

- [ ] Technician profile, document upload and verification endpoints
- [ ] Admin pages for technician onboarding and approval
- [ ] Dispatch: eligibility filter, weighted score, offers with 60-second timers, reassignment
- [ ] Manual assign and reassign in admin
- [ ] Start and end OTP, WebSocket events, technician location updates
- [ ] Diagnosis and estimate endpoints with customer approve and reject

**Phase 3: money, trust, notifications (weeks 9-11)**

- [ ] Razorpay orders, webhook signature check, idempotency keys, cash-received flow
- [ ] Refund endpoint
- [ ] GST invoice PDF generation
- [ ] Reviews and the free-revisit reopen rule
- [ ] Push, SMS and WhatsApp notification service with retries

**Phase 4 and 5: operations and launch (weeks 12-16)**

- [ ] Admin: live ticket board, reassign, cancel, refund, service menu and pricing, disputes, staff roles
- [ ] Daily reports and CSV export
- [ ] Security review: rate limits, permission audit, load test of key endpoints
- [ ] Backups with a tested restore
- [ ] Production environment, monitoring, alerts and an incident runbook
- [ ] Pilot support: watch dashboards and hot-fix backend issues

## 4. Developer B checklist: customer app, technician app, shared package

**Phase 0 and 1: foundation (weeks 1-4)**

- [ ] Flutter workspace with `customer_app`, `technician_app` and `shared`
- [ ] Design tokens, Material 3 theme and shared widgets
- [ ] Figma wireframes for the complaint flow, then the top 10 screens
- [ ] Mock server (Prism) running from `openapi.yaml`, and a generated API client
- [ ] Localization files for Malayalam, English and Hindi
- [ ] Splash, language choice, phone and OTP screens
- [ ] Home screen, add and edit appliance, warranty countdown
- [ ] Address picker with Google Maps
- [ ] Raise-complaint flow: appliance, fault, photos or video, slot, price summary
- [ ] Ticket history screen

**Phase 2: dispatch and technician flow (weeks 5-8)**

- [ ] Technician app: login, profile, document upload, online toggle, background location
- [ ] Job offer screen with countdown, accept and decline
- [ ] Customer tracking screen with timeline, technician card and live map
- [ ] Job detail with navigation hand-off and start job with OTP
- [ ] Diagnosis checklist, photos and estimate builder
- [ ] Customer estimate review with approve and reject
- [ ] Complete job with after photos and end OTP

**Phase 3: money, trust, notifications (weeks 9-11)**

- [ ] Payment screen (UPI, card, cash) and payment status handling
- [ ] Invoice viewer and download
- [ ] Rating and review, reopen ticket flow
- [ ] Technician earnings screen
- [ ] Push handling, deep links, notification inbox and permission prompts

**Phase 4 and 5: resilience and launch (weeks 12-16)**

- [ ] Offline queue for technician photos and checklists, retries with idempotency keys
- [ ] Empty and error states, accessibility pass, low-end phone performance pass
- [ ] Help and complaints screen, crash reporting
- [ ] Full regression on low, mid and high-end devices
- [ ] Store listings, privacy policy links, TestFlight and Play internal testing
- [ ] Pilot support: hot-fix apps and collect user feedback

## 5. Working agreements

These rules are what let two people work at the same time without blocking each other.

1. **Contract first.** Change `api-contract/openapi.yaml` in a pull request that both approve before writing code that depends on the change.
2. **One owner per folder.** Only the owner commits to a folder directly. The other person suggests changes through a pull request or a comment.
3. **Short branches.** Branch from `main` as `feature/<name>`, `fix/<name>` or `chore/<name>`. Merge within a few days. Never push directly to `main`.
4. **Review within one working day.** The other developer reviews every pull request. A waiting review is a stopped teammate.
5. **Always deployable `main`.** Developer A deploys each finished backend module to staging the same day, with seed data.
6. **Done means done.** It works on staging, tests pass, error cases are handled, text is localized and no secrets are in code.
7. **One shared task board.** Every task has one owner and one status. Anything not on the board does not exist.

**Weekly rhythm**

| When | What | Time |
| --- | --- | --- |
| Daily | Check-in: done yesterday, doing today, blocked on | 10 minutes |
| Monday | Plan the week and agree which handoffs land | 30 minutes |
| Friday | Demo, then run both real apps against staging together | 1 hour |

## 6. When one person is blocked or ahead

The plan assumes the two workloads stay roughly even. They will not, so use these rules.

| Situation | What to do |
| --- | --- |
| Waiting on the other person's endpoint | Build against the mock server, and tell them in the daily check-in what you need and by when. |
| The contract is wrong or unclear | Open a contract pull request the same day instead of working around it in code. |
| You finish your week early | Take the next unblocked task from the board, write tests for the other side's boundary code, or review pull requests. |
| One of you is sick or away | The other takes only the tasks on the critical path (login, tickets, dispatch, payments) and pauses the rest. |
| Scope grows | Add the feature only by removing another. Check the cut list below. |
| Backend is far behind | Developer B builds the next screens with mock data and keeps the demo working. |
| Mobile is far behind | Developer A builds admin and operations tools, which also strengthens the manual fallback. |

**If you fall behind, cut in this order:** WhatsApp templates (push and SMS are enough for the pilot), the reopen-ticket screen (support can reopen from admin), reports beyond the daily CSV, the detailed technician earnings screen, and offline support beyond photo and checklist queues.

**Never cut:** start and end OTP, estimate approval, photo evidence, payment webhook verification, role checks, and backups with a tested restore.
