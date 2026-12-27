# 🏨 Hotel Reservation Management System

A production-ready RESTful API for a hotel front-desk management system. Built with Node.js, Express, MongoDB, and Mongoose, featuring JWT authentication, role-based access control (RBAC), and a strong focus on real-world business logic (Date Overlap, Transactions, State Transitions).

---

## 📑 Table of Contents

- [Tech Stack](#-tech-stack)
- [Prerequisites](#-prerequisites)
- [Getting Started](#-getting-started)
  - [1. Clone the Repository](#1-clone-the-repository)
  - [2. Install Dependencies](#2-install-dependencies)
  - [3. Configure Environment Variables](#3-configure-environment-variables)
  - [4. Setup MongoDB Replica Set](#4-setup-mongodb-replica-set)
  - [5. Seed the Admin Account](#5-seed-the-admin-account)
  - [6. Run the Server](#6-run-the-server)
- [Project Structure](#-project-structure)
- [API Endpoints](#-api-endpoints)
- [Roles & Permissions](#-roles--permissions)
- [Key Technical Decisions](#-key-technical-decisions)
- [Running Tests](#-running-tests)
- [Notes](#-notes)
- [Author](#-author)

---

## 🛠 Tech Stack

- **Runtime:** Node.js (ES Modules)
- **Framework:** Express.js 5
- **Database:** MongoDB (Replica Set for Transactions) + Mongoose
- **Auth:** JWT (Access + Refresh Tokens)
- **Validation:** Joi (Body, Params, Query, Env)
- **Security:** bcrypt, httpOnly cookies
- **Testing:** Jest + Supertest (planned)

---

## 📋 Prerequisites

- Node.js 18+
- MongoDB 8.x (with Replica Set for Transactions)
- Git

---

## 🚀 Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/HusseinMhamed/hotel-reservation-api
cd hotel-reception
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env` file in the root directory:

```env
NODE_ENV=development
PORT=7000
CONNECT_DATABASE="mongodb://127.0.0.1:27017,127.0.0.1:27018,127.0.0.1:27019/hotel_db?replicaSet=rs0"
ACCESS_TOKEN_SECRET=your_super_secret_access_key
REFRESH_TOKEN_SECRET=your_super_secret_refresh_key
ACCESS_TOKEN_EXPIRES_IN=15m
REFRESH_TOKEN_EXPIRES_IN=7d
SEED_ADMIN_NAME="Super Admin"
SEED_ADMIN_EMAIL="admin@hotel.com"
SEED_ADMIN_PASSWORD="AdminPassword123!"
```

> **Note:** The `CONNECT_DATABASE` uses a Replica Set (3 nodes) because MongoDB Transactions require it.

### 4. Setup MongoDB Replica Set

> **Why?** MongoDB Transactions require a Replica Set. A Standalone instance does not support Transactions.

#### Step 1: Create data directories

```bash
mkdir D:\data\rs1
mkdir D:\data\rs2
mkdir D:\data\rs3
```

#### Step 2: Create 3 config files

Create the following files in `D:\data\`:

**`rs1.conf`**

```yaml
storage:
  dbPath: D:\data\rs1
net:
  port: 27017
  bindIp: 127.0.0.1
replication:
  replSetName: "rs0"
```

**`rs2.conf`**

```yaml
storage:
  dbPath: D:\data\rs2
net:
  port: 27018
  bindIp: 127.0.0.1
replication:
  replSetName: "rs0"
```

**`rs3.conf`**

```yaml
storage:
  dbPath: D:\data\rs3
net:
  port: 27019
  bindIp: 127.0.0.1
replication:
  replSetName: "rs0"
```

#### Step 3: Stop any existing MongoDB service

```bash
net stop MongoDB
```

#### Step 4: Start the 3 nodes (open 3 separate terminals)

```bash
mongod --config D:\data\rs1.conf
mongod --config D:\data\rs2.conf
mongod --config D:\data\rs3.conf
```

Keep these terminals open while working.

#### Step 5: Initiate the Replica Set

```bash
mongosh --port 27017
```

```javascript
rs.initiate({
  _id: "rs0",
  members: [
    { _id: 0, host: "127.0.0.1:27017" },
    { _id: 1, host: "127.0.0.1:27018" },
    { _id: 2, host: "127.0.0.1:27019" }
  ]
})
```

#### Step 6: Verify the status

```javascript
rs.status()
```

Expected: 1 PRIMARY + 2 SECONDARY.

#### Step 7: Exit mongosh

```javascript
exit
```

> **Important:** `rs.initiate` only needs to be done once. The configuration is saved in the data directory. On subsequent runs, you only need to start the 3 `mongod` processes.

### 5. Seed the Admin Account

```bash
npm run seed
```

Creates the first Admin account using the `SEED_ADMIN_*` environment variables.

### 6. Run the Server

```bash
npm run dev
```

The server starts on `http://localhost:7000`.

---

## 📁 Project Structure

```text
src/
├── config/
│   ├── database.js          # MongoDB connection
│   └── env.js               # Environment validation (Joi)
├── middleware/
│   ├── allowTo.js           # RBAC middleware
│   ├── globalValidator.js   # Joi validation middleware
│   └── verifyJWT.js         # JWT authentication
├── models/
│   ├── guest.js
│   ├── reservation.js
│   ├── room.js
│   └── user.js
├── modules/
│   ├── auth/                # Login, Me, Change Password
│   ├── guest/               # Guest CRUD
│   ├── reservation/         # Reservation CRUD + State Transitions
│   ├── room/                # Room CRUD + Availability
│   └── user/                # Staff CRUD (Admin only)
├── scripts/
│   └── seedAdmin.js         # Seed first Admin
├── util/
│   ├── AppError.js
│   ├── asyncHandler.js
│   └── globalErrorHandler.js
└── validators/
    ├── auth.validator.js
    ├── common.validator.js
    ├── guest.validator.js
    ├── reservation.validator.js
    ├── roomValidator.js
    └── user.validator.js
```

---

## 📡 API Endpoints

**Base URL:** `http://localhost:7000/api/v1`

### Auth

| Method | Endpoint                | Access            |
|--------|-------------------------|-------------------|
| POST   | `/auth/login`           | Public            |
| GET    | `/auth/me`              | Any Authenticated |
| PATCH  | `/auth/change-password` | Any Authenticated |

### Users (Staff)

| Method | Endpoint          | Access |
|--------|-------------------|--------|
| POST   | `/users`          | Admin  |
| GET    | `/users`          | Admin  |
| PATCH  | `/users/:id`      | Admin  |
| PATCH  | `/users/:id/status` | Admin |

### Rooms

| Method | Endpoint               | Access                          |
|--------|------------------------|---------------------------------|
| POST   | `/rooms`               | Admin, Manager                  |
| GET    | `/rooms`               | Admin, Manager, Receptionist    |
| GET    | `/rooms/availability`  | Admin, Manager, Receptionist    |
| GET    | `/rooms/:id`           | Admin, Manager, Receptionist    |
| PATCH  | `/rooms/:id`           | Admin, Manager                  |
| PATCH  | `/rooms/:id/status`    | Admin, Manager                  |
| DELETE | `/rooms/:id`           | Admin                           |

### Guests

| Method | Endpoint      | Access                          |
|--------|---------------|---------------------------------|
| POST   | `/guests`     | Admin, Receptionist             |
| GET    | `/guests`     | Admin, Manager, Receptionist    |
| GET    | `/guests/:id` | Admin, Manager, Receptionist    |
| PATCH  | `/guests/:id` | Admin, Receptionist             |
| DELETE | `/guests/:id` | Admin                           |

### Reservations

| Method | Endpoint                        | Access                          |
|--------|---------------------------------|---------------------------------|
| POST   | `/reservations`                 | Admin, Receptionist             |
| GET    | `/reservations`                 | Admin, Manager, Receptionist    |
| GET    | `/reservations/:id`             | Admin, Manager, Receptionist    |
| PATCH  | `/reservations/:id`             | Admin, Receptionist             |
| PATCH  | `/reservations/:id/check-in`    | Admin, Receptionist             |
| PATCH  | `/reservations/:id/check-out`   | Admin, Receptionist             |
| PATCH  | `/reservations/:id/cancel`      | Admin, Manager, Receptionist    |

---

## 🔐 Roles & Permissions

| Feature                       | Admin | Manager | Receptionist |
|-------------------------------|:-----:|:-------:|:------------:|
| Manage staff accounts         | ✅    | ❌      | ❌           |
| Manage rooms                  | ✅    | ✅      | ❌           |
| View rooms / availability     | ✅    | ✅      | ✅           |
| Manage guests                 | ✅    | ❌      | ✅           |
| Create / update reservations  | ✅    | ❌      | ✅           |
| Check-in / check-out          | ✅    | ❌      | ✅           |
| Cancel reservations           | ✅    | ✅      | ✅           |

---

## 🧠 Key Technical Decisions

- **Transactions:** Used in `createReservation` and `updateReservation` to prevent double-booking (requires a Replica Set).
- **Date Overlap Logic:** Check-out is exclusive (`[checkIn, checkOut)`), so adjacent reservations are allowed.
- **State Transitions:** Reservation status: `confirmed` → `checked_in` → `checked_out` (or `cancelled`).
- **No Public Signup:** The first Admin is created via `seedAdmin.js`. Only an Admin can create staff accounts.
- **Error Handling:** Centralized `globalErrorHandler` handles Mongoose errors (`CastError`, `ValidationError`, `Duplicate Key`) with consistent response envelopes.
- **Response Envelope:** All responses follow `{ success, message, data }` or `{ success, message, errors }`.

---

## 🧪 Running Tests

```bash
npm test
```

(Planned: Jest + Supertest integration tests)

---

## 📝 Notes

- **Environment Variables:** All secrets are in `.env` (not committed).
- **Git:** `.env`, `node_modules`, and data directories (`data/`) are gitignored.
- **Replica Set:** The 3 `mongod` processes must be running for Transactions to work. On every machine restart, start them again.
- **Backup:** Do not delete `D:\data\rs1`, `rs2`, `rs3` unless you want to reset the database.

---

## 👤 Author

**Hussein Mohamed**

- GitHub: [@HusseinMhamed](https://github.com/HusseinMhamed)
- Email: husseinmohamed1999hm@gmail.com
