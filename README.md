## Mini Buyer Lead Intake App

Next.js (App Router) + Prisma + SQLite demo to capture, list, edit and import/export buyer leads with Zod validation and simple auth.

### Tech

- Next.js App Router, React 19, TypeScript
- Prisma ORM + SQLite (via `prisma/dev.db`) with migrations
- Zod for validation (client + server parity)
- Simple demo auth using `x-user-email` request header (falls back to `DEMO_USER_EMAIL` or `demo@example.com`).

---

## Local setup

1. Install dependencies

```bash
npm i
```

2. Configure env

```bash
copy .env.example .env  # if present; otherwise set DATABASE_URL to file:./prisma/dev.db
```

3. Prisma generate + migrate (creates SQLite file and schema)

```bash
npx prisma generate
npx prisma migrate deploy
# or to reapply locally from migrations:
# npx prisma migrate reset --skip-seed --force
```

4. Run dev server

```bash
npm run dev
# http://localhost:3000
```

5. Optional: Inspect DB in Prisma Studio

```bash
npx prisma studio
```

6. Optional: Seed data via CSV

```bash
# Use the sample file and import from the UI
open http://localhost:3000/buyers/import
# pick fixtures/buyers_sample.csv and Import
```

7. Tests

```bash
npm test
```

---

## App walkthrough

### How to use (step-by-step)

1. Login / identify the current user

   - In dev, no action needed: the app uses `DEMO_USER_EMAIL` (or `demo@example.com`) automatically.
   - To act as a specific user, set the header on requests (Postman/Hoppscotch) or via a proxy:
     - `x-user-email: you@example.com`
   - The first time an email is seen, a `User` record is auto-created.

2. Create a lead

   - Go to `/buyers/new` and fill: `fullName, phone, city, propertyType, bhk (if Apartment/Villa), purpose, budgetMin, budgetMax, timeline, source, notes, tags`.
   - Client-side validation mirrors server rules (Zod). Submit to create.
   - Result: a `Buyer` is created with `ownerId` set to your user, plus a `BuyerHistory` entry with `action: "create"`.

3. Browse and search leads

   - Visit `/buyers` for the paginated list (10 per page) sorted by `updatedAt desc`.
   - Use the filter row to set: `city, propertyType, status, timeline` (URL-sync).
   - Type in the search box to find by `fullName | phone | email` (debounced).
   - Use the pager at the bottom to navigate pages.

4. View and edit a lead

   - Click "View / Edit" on a row to open `/buyers/[id]`.
   - Update fields as needed and Save.
   - Concurrency: if someone else updated the record, you’ll get a friendly “Record changed, please refresh” message.
   - Ownership: you can only edit/delete leads you own; others are read-only (403 from API).

5. Import leads from CSV

   - Open `/buyers/import` and select a file with the header:
     - `fullName,email,phone,city,propertyType,bhk,purpose,budgetMin,budgetMax,timeline,source,notes,tags,status`
   - Max 200 rows. Each row is validated; errors are shown by row number. Only valid rows are inserted in one transaction.
   - A sample file is provided: `fixtures/buyers_sample.csv`.

6. Export the current view to CSV

   - On `/buyers`, click "Export CSV" to download the filtered, searched, and sorted set.

7. Quick API checks (optional)

   - Create (POST): `/api/buyers`
   - Get/Update/Delete (GET/PATCH/DELETE): `/api/buyers/:id`
   - Export (GET): `/api/buyers/export` with same query params as the list
   - Import (POST FormData): `/api/buyers/import`

8. Where validation, ownership, and history live
   - Validation: `src/validation/buyer.ts` (reused by create/update/import).
   - Ownership and concurrency checks: API routes under `src/app/api/buyers`.
   - History: `BuyerHistory` row on create and on update (field-by-field diff).

### Create Lead – `/buyers/new`

- Fields: fullName, email, phone, city, propertyType, bhk (conditional for Apartment/Villa), purpose, budgetMin, budgetMax, timeline, source, notes, tags[]
- Validation: Zod on client and server
- On submit: `ownerId` is current user; `BuyerHistory` entry is written with `action: "create"` and a snapshot of created fields

### List & Search – `/buyers`

- SSR with true pagination (size 10) and default sort by `updatedAt desc`
- URL-synced filters: `city, propertyType, status, timeline`
- Debounced search: `fullName | phone | email`
- Export CSV of the current filtered list via `/api/buyers/export`

### View & Edit – `/buyers/[id]`

- Edit with same validation; optimistic concurrency via hidden `updatedAt`
- Ownership enforced on server; non-owners get 403
- History shows last 5 changes from `BuyerHistory`

### Import – `/buyers/import`

- CSV (max 200 rows) with header:
  `fullName,email,phone,city,propertyType,bhk,purpose,budgetMin,budgetMax,timeline,source,notes,tags,status`
- Validates each row; aggregates errors (row + message)
- Inserts only valid rows in a single transaction

---

## Authorization model (demo)

- Any logged-in user (resolved from `x-user-email` header or fallback) can read lists and items
- Users can edit/delete only their own `Buyer` records (`ownerId` check)
- Optional admin role could bypass ownership (not required for the assignment)

---

## Credentials-based auth (register/login)

This app also supports simple email+password auth for local testing.

Prerequisite (only once): make sure your DB has the new `User.passwordHash` column.

```bash
npx prisma migrate dev --name add_password_hash
# or
npx prisma migrate deploy
```

Endpoints & pages:

- Register page: `/register` → calls `POST /api/auth/register`
  - Body: `{ email, name?, password }`
  - Stores a bcrypt `passwordHash` for the user
- Login page: `/login` → calls `POST /api/auth/login`
  - Body: `{ email, password }`
  - On success, sets cookies: `demo-email` and `demo-role` (used by middleware/auth helper)
- Profile page: `/profile` → `GET/PATCH /api/me` (user can update their own `name`)

How it ties into requests:

- `src/middleware.ts` forwards `demo-email`/`demo-role` cookies as headers (e.g. `x-user-email`) to API/pages under `/buyers` and `/api/*`.
- `getCurrentUser()` (`src/lib/auth.ts`) uses header or cookie to `upsert` the `User` on every request and returns the current user. This guarantees `ownerId` for newly created buyers.

Notes:

- To “logout” in this demo, clear the `demo-email`/`demo-role` cookies (DevTools → Application → Cookies) or sign in with another user.
- The home page (`/`) includes quick buttons to act as User/Admin using header/cookie-based demo auth.

---

## Rate limiting

- Basic in-memory token bucket per-IP for create/update endpoints

---

## Buyer history – how it’s maintained

- Create: after `Buyer` insert, a `BuyerHistory` record is inserted with `action: "create"` and the created fields snapshot
- Update: server validates ownership and concurrency, computes field-level diff, updates `Buyer`, writes `BuyerHistory` with `action: "update"` and `{ field: {old, new} }`
- Delete: buyer is deleted; historical entries remain for audit

### UML Class Diagram

```mermaid
classDiagram
  class User {
    id: uuid
    email: string
    name: string?
    role: USER|ADMIN
  }

  class Buyer {
    id: uuid
    fullName: string
    email: string?
    phone: string
    city: City
    propertyType: PropertyType
    bhk: BHK?
    purpose: Purpose
    budgetMin: int?
    budgetMax: int?
    timeline: Timeline
    source: Source
    status: Status = New
    notes: string?
    tags: string?
    ownerId: uuid
    updatedAt: DateTime
  }

  class BuyerHistory {
    id: uuid
    buyerId: uuid
    changedBy: uuid
    changedAt: DateTime
    diff: Json
  }

  User "1" --> "many" Buyer : owns
  User "1" --> "many" BuyerHistory : changedBy
  Buyer "1" --> "many" BuyerHistory : has
```

### Create Flow

```mermaid
sequenceDiagram
  actor U as User
  participant C as /buyers/new (Client)
  participant API as POST /api/buyers
  participant V as Zod Validation
  participant RL as Rate Limit
  participant A as getCurrentUser()
  participant DB as Prisma

  U->>C: Fill form + submit
  C->>API: JSON payload
  API->>RL: throttle per IP
  RL-->>API: ok
  API->>V: validate + enum mapping
  V-->>API: valid
  API->>A: resolve current user
  API->>DB: create Buyer(data, ownerId)
  DB-->>API: Buyer{id, ...}
  API->>DB: insert BuyerHistory(action=create, fields=snapshot)
  DB-->>API: History{id}
  API-->>C: { id }
  C->>U: Redirect to /buyers/{id}
```

### Edit Flow (Concurrency + History)

```mermaid
sequenceDiagram
  actor U as User
  participant P as /buyers/[id] (SSR)
  participant C as EditForm (Client)
  participant API as PATCH /api/buyers/[id]
  participant V as Zod Validation
  participant RL as Rate Limit
  participant A as getCurrentUser()
  participant DB as Prisma

  U->>P: Open page
  P->>DB: fetch Buyer + 5 history
  DB-->>P: row + history
  P-->>C: render form (hidden updatedAt)
  U->>C: Save changes
  C->>API: JSON(payload + updatedAt)
  API->>RL: throttle
  RL-->>API: ok
  API->>A: resolve user
  API->>DB: fetch current Buyer
  DB-->>API: current row
  API->>API: check owner + updatedAt
  API->>V: validate
  V-->>API: valid
  API->>API: compute diff
  API->>DB: update Buyer
  DB-->>API: updated row
  API->>DB: insert BuyerHistory(action=update, fields=diff)
  DB-->>API: History{id}
  API-->>C: { id }
  C->>U: Reload/Success
```

---

## Useful commands

Prisma

```bash
npx prisma generate            # (re)generate client
npx prisma migrate dev         # create new migration from schema changes
npx prisma migrate deploy      # apply existing migrations
npx prisma studio              # open DB viewer
```

Dev/build

```bash
npm run dev
npm run build && npm start
npm run lint
npm test
```

Headers for demo auth

```
x-user-email: you@example.com
```
