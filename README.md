# 💰 Finance Dashboard API

**Live Docs:** https://backend-finance-dashboard-7dyj.onrender.com/
**Version:** v1.0

A role-based financial records backend built with **Node.js, Express, and MongoDB**.
Supports authentication, access control, financial tracking, and analytics.


---

## Stack

| Layer | Tech |
|---|---|
| Runtime | Node.js 18+ |
| Framework | Express |
| Database | MongoDB (local) via Mongoose |
| Auth | JWT — jsonwebtoken |
| Passwords | bcryptjs |

---

## Folder Structure

```
src/
├── index.js                   ← entry point, mounts all routes
├── seed.js                    ← run once to populate demo data
├── config/
│   └── db.js                  ← mongoose.connect()
├── models/
│   ├── User.js                ← schema: name, email, role, active
│   └── Record.js              ← schema: amount, type, category, date
├── middleware/
│   ├── auth.js                ← JWT verify + role guards
│   └── validate.js            ← request body validation
├── controllers/
│   ├── authController.js
│   ├── userController.js
│   ├── recordController.js
│   └── dashboardController.js
└── routes/
    ├── auth.js
    ├── users.js
    ├── records.js
    └── dashboard.js
public/
└── api-docs.html              ← interactive API docs (open in browser)
```

---

## Local Setup

### 1. Start MongoDB

```bash
# macOS (Homebrew)
brew services start mongodb-community

# Linux
sudo systemctl start mongod

# Windows
net start MongoDB

# Verify it's running
mongosh --eval "db.runCommand({ ping: 1 })"
# should print: { ok: 1 }
```

### 2. Install dependencies

```bash
npm install
```

### 3. Environment (optional)

```bash
cp .env.example .env
# defaults:  PORT=3000   MONGO_URI=mongodb://127.0.0.1:27017/finance_dashboard
```

### 4. Seed demo data

```bash
npm run seed
```

Output:
```
MongoDB connected → mongodb://127.0.0.1:27017/finance_dashboard
Cleared existing data
Users seeded: alice, bob, carol
Records seeded: 8 entries

Seed complete ✓
  alice@demo.com  / admin123   → admin
  bob@demo.com    / analyst123 → analyst
  carol@demo.com  / viewer123  → viewer
```

### 5. Start the server

```bash
npm start
# or:
npm run dev   # auto-reload with nodemon
```

```
  Finance API  →  http://localhost:3000
  API Docs     →  http://localhost:3000/docs
```

Open **http://localhost:3000/docs** in your browser to see the full interactive API documentation.

---

## Seed Accounts

| Email | Password | Role |
|---|---|---|
| alice@demo.com | admin123 | admin |
| bob@demo.com | analyst123 | analyst |
| carol@demo.com | viewer123 | viewer |

---

## Role Permissions

| Action | Viewer | Analyst | Admin |
|---|---|---|---|
| Login / view own profile | ✅ | ✅ | ✅ |
| View records | ✅ | ✅ | ✅ |
| View dashboard | ✅ | ✅ | ✅ |
| Create records | ❌ | ✅ | ✅ |
| Edit own records | ❌ | ✅ | ✅ |
| Edit any record | ❌ | ❌ | ✅ |
| Delete records | ❌ | ❌ | ✅ |
| Manage users | ❌ | ❌ | ✅ |

---

## API Routes

### Auth
```
POST   /api/auth/login       Public — get JWT token
GET    /api/auth/me          All roles — current user info
```

### Users (admin only)
```
GET    /api/users            List all users
GET    /api/users/:id        Get one user
POST   /api/users            Create user
PATCH  /api/users/:id        Update user
DELETE /api/users/:id        Deactivate user
```

### Records
```
GET    /api/records          All roles — list (filter + paginate)
GET    /api/records/:id      All roles — single record
POST   /api/records          analyst, admin — create
PATCH  /api/records/:id      analyst (own), admin (any) — update
DELETE /api/records/:id      admin only — soft delete
```

Record filters: `?type=expense&category=rent&from=2025-01-01&to=2025-12-31&page=1&limit=10`

### Dashboard (all roles)
```
GET    /api/dashboard/summary         Total income, expenses, net balance
GET    /api/dashboard/by-category     Per-category breakdown
GET    /api/dashboard/monthly-trend   Month-over-month data
GET    /api/dashboard/recent          Last N transactions (?limit=5)
```

---

## Postman Testing — Full Walkthrough

### Setup: Create a Postman Environment

1. Open Postman → click **Environments** (top right) → **Add**
2. Name it `Finance Local`
3. Add these variables:

| Variable | Initial Value |
|---|---|
| base_url | http://localhost:3000 |
| token | (leave empty for now) |

4. Select this environment from the top-right dropdown before testing

---

### Step 1 — Login as Admin

**Method:** POST  
**URL:** `{{base_url}}/api/auth/login`  
**Headers:** `Content-Type: application/json`  
**Body (raw JSON):**
```json
{
  "email": "alice@demo.com",
  "password": "admin123"
}
```

**What to do with the response:**  
Copy the `token` value → go to your Environment → paste it as the value of `token` → Save

---

### Step 2 — Set Authorization on all other requests

In every request from here on:
- Tab: **Authorization**
- Type: **Bearer Token**
- Token: `{{token}}`

---

### Step 3 — Test all routes in order

#### ✅ Auth

```
GET  {{base_url}}/api/auth/me
```
Should return the logged-in user's info (no body needed).

---

#### ✅ Dashboard (as admin — alice)

```
GET  {{base_url}}/api/dashboard/summary
GET  {{base_url}}/api/dashboard/monthly-trend
GET  {{base_url}}/api/dashboard/by-category
GET  {{base_url}}/api/dashboard/recent?limit=5
```

All return 200 with aggregated data from MongoDB.

---

#### ✅ List records

```
GET  {{base_url}}/api/records
GET  {{base_url}}/api/records?type=expense
GET  {{base_url}}/api/records?type=income&from=2025-01-01&to=2025-12-31
GET  {{base_url}}/api/records?category=salary
GET  {{base_url}}/api/records?page=1&limit=5
```

---

#### ✅ Create a record (as alice/admin)

```
POST  {{base_url}}/api/records
Content-Type: application/json

{
  "amount": 15000,
  "type": "income",
  "category": "bonus",
  "date": "2025-04-10",
  "notes": "Q1 performance bonus"
}
```

Expected: **201** with the new record. Copy the `_id` for the next tests.

---

#### ✅ Get, update, delete that record

```
GET    {{base_url}}/api/records/<id from above>

PATCH  {{base_url}}/api/records/<id>
Body: { "notes": "Updated note", "amount": 18000 }

DELETE {{base_url}}/api/records/<id>
```

---

#### ✅ User management (admin only)

```
GET  {{base_url}}/api/users

POST  {{base_url}}/api/users
Body:
{
  "name": "Test User",
  "email": "test@demo.com",
  "password": "test1234",
  "role": "analyst"
}
```

Copy the new user's `_id`, then:

```
PATCH   {{base_url}}/api/users/<id>
Body: { "role": "viewer" }

DELETE  {{base_url}}/api/users/<id>
```

---

#### 🚫 Test role enforcement (screenshot this!)

Login as Carol (viewer):
```
POST  {{base_url}}/api/auth/login
Body: { "email": "carol@demo.com", "password": "viewer123" }
```

Update the `token` environment variable with Carol's token.

Now try to create a record:
```
POST  {{base_url}}/api/records
Body: { "amount": 100, "type": "income", "category": "test", "date": "2025-04-01" }
```

**Expected: 403**
```json
{
  "error": "Access denied. Required role(s): analyst, admin"
}
```

Also try accessing user management:
```
GET  {{base_url}}/api/users
```
**Expected: 403**

---

#### 🚫 Test validation errors

```
POST  {{base_url}}/api/records
Body: { "amount": -50, "type": "cash", "date": "April 1st" }
```

**Expected: 400**
```json
{
  "error": "Validation failed",
  "details": [
    "amount must be a positive number",
    "type must be one of: income, expense",
    "category is required and must be a non-empty string",
    "date must be in YYYY-MM-DD format"
  ]
}
```

---

## Design Decisions

**MongoDB + Mongoose**  
Schemas enforce data shape at the app layer. The `date` field is stored as `YYYY-MM-DD` string — makes range filtering with `$gte/$lte` clean without timezone issues.

**Soft deletes**  
Records get `deleted: true`, users get `active: false`. Nothing is ever hard-deleted, which preserves the audit trail.

**MongoDB Aggregation Pipeline for dashboard**  
Dashboard endpoints use `$group` + `$project` instead of pulling records into memory. Stays fast even at scale.

**Role checks on the route, not in controllers**  
`router.use(adminOnly)` declares the permission where the route is defined. Controllers stay focused on data logic only.

**Analyst scope enforcement**  
Analysts can edit only records they created — enforced by comparing `record.createdBy` to `req.user._id` inside the controller.
