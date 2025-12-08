# MedicalHub — Telemedicine SaaS Platform

Production-quality MERN + TypeScript telemedicine SaaS.

---

## Quick Start

```bash
# Backend
cd backend && cp .env.example .env   # fill in secrets
npm install
npm run dev

# Frontend
cd frontend
npm install
npm run dev
```

---

## Project Structure

```
medicalhub/
├── backend/
│   └── src/
│       ├── config/         # db, env (zod), logger, constants
│       ├── middleware/      # auth, role, validate, error
│       ├── models/         # 9 Mongoose models
│       ├── services/       # business logic layer
│       ├── controllers/    # thin Express handlers
│       ├── routes/         # Express routers
│       └── utils/          # AppError, catchAsync, jwt
└── frontend/
    └── src/
        ├── api/            # axios + typed endpoint functions
        ├── stores/         # Zustand auth store (persisted)
        ├── hooks/          # useAuth, useRole
        ├── layouts/        # AuthLayout, DashboardLayout
        ├── routes/         # AppRoutes, ProtectedRoute
        ├── components/     # shared StatCard, Sidebar, TopNav
        └── features/       # auth, patient, doctor, nurse,
                            # pharmacist, clinicAdmin, superAdmin
```

---

## Important Architectural Decisions & Next Steps

### Decisions Made

1. **Unified User model + separate profile collections** — A single `User` document holds auth fields (email, password, role, clinicId). Role-specific data lives in `PatientProfile`, `DoctorProfile`, etc. This keeps auth queries fast while allowing rich domain data per role without over-complicated discriminator inheritance.

2. **clinicId on User as the multi-tenancy anchor** — Every non-superAdmin user carries a `clinicId` on their JWT payload and document. Services always filter by `clinicId` before returning data, enforcing tenant isolation at the data layer rather than only at the route layer.

3. **Layered architecture: service ↔ controller separation** — Controllers are intentionally thin (validate → call service → respond). All business rules, conflict checks, and notification triggers live in services. This makes services independently testable without an HTTP context.

4. **Zod for both env validation and request validation** — `env.ts` exits the process on startup if required vars are missing or malformed. Route handlers use the shared `validate(schema)` middleware which produces structured field-level error messages from Zod's flatten output.

5. **JWT stateless auth with refresh-token rotation** — Access tokens are short-lived (7d configurable). Refresh tokens are used to issue new pairs. The Axios interceptor in the frontend handles 401s transparently by queuing failed requests until a new access token is obtained, then replaying them — invisible to the user.

6. **Role-based Sidebar generated from a constant map** — `NAV_ITEMS` in `Sidebar.tsx` maps each role to its nav links. The same component serves all 6 roles; the correct list is selected via `user.role` from the Zustand store. No duplicated layout components per role.

7. **ProtectedRoute redirect logic** — Unauthenticated users go to `/login` with `from` in location state (for post-login redirect). Authenticated users hitting a route outside their role are redirected to their own dashboard, not shown a 403 error page.

8. **AppError static factory methods** — `AppError.notFound()`, `.forbidden()`, `.conflict()` etc. allow concise, readable throw statements in services without remembering HTTP status codes at every callsite.

9. **Compound MongoDB indexes on hot query paths** — `appointments` has compound indexes on `(doctorId, scheduledAt, status)` and `(clinicId, scheduledAt)` to support the most common access patterns (today's queue, clinic schedule) without full collection scans.

10. **Analytics service as a pure aggregation layer** — Instead of embedding stats logic in controllers, a dedicated `analyticsService` provides per-role methods (`getDoctorStats`, `getClinicStats`, `getPlatformStats`) using MongoDB aggregation pipelines. This will be easy to move to a read-replica later.

11. **Notifications created synchronously, delivered asynchronously** — `notificationService.create()` writes the in-app notification immediately and returns. External delivery (email, SMS, WhatsApp) is commented as TODO and will plug into a job queue (BullMQ/Redis) without changing the call sites.

12. **Axios proxy via Vite dev server** — The frontend proxies `/api` to `localhost:5000` in development so there are no CORS issues locally and the same absolute paths work in production behind a reverse proxy.

---

### Next Steps (Priority Order)

- **Video integration** — Integrate Daily.co or Agora; populate `videoRoomId` / `videoRoomToken` on Consultation creation; build the in-call UI with a `VideoCallMini` floating component.
- **Payment webhooks** — Implement Paystack/Flutterwave webhook verification in `payment.service.ts`; update `Payment.status` and trigger consultation or pharmacy order status transitions.
- **BullMQ job queues** — Move email/SMS/WhatsApp notification delivery to background workers. Add appointment reminder jobs (24h and 1h before `scheduledAt`).
- **Doctor search / availability grid** — `BookAppointment.tsx` currently requires a raw doctorId. Build a doctor-search API endpoint and a date/time picker that queries the doctor's `availability` slots and booked appointments to show open slots.
- **File uploads (lab results, profile images)** — Add Multer middleware + S3/Cloudinary integration. Store file URLs on `LabTest` and `User.avatarUrl`.
- **WebSocket / SSE for real-time notifications** — Replace polling with Socket.IO or SSE for live notification badge updates and consultation join events.
- **Redis session blacklist** — On logout or password change, push the JWT `jti` to Redis with a TTL equal to the token's remaining lifetime so stolen tokens can be invalidated server-side.
- **Audit logging middleware** — Log all write operations (create/update/delete) with userId, clinicId, entityType, entityId, and diff to a dedicated `AuditLog` collection consumed by the SuperAdmin audit page.
- **Clinic onboarding flow** — SuperAdmin-initiated or self-service clinic registration with Stripe-like subscription checkout.
- **Test suite** — Add Jest + Supertest integration tests starting with auth and appointment booking; add React Testing Library tests for Login and ProtectedRoute.
