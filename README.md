# Task Master — Kafka Edition

A full-stack **MEAN** (MongoDB, Express, Angular, Node.js) task management application with real-time updates powered by **Apache Kafka** and **WebSockets**.

> **GitHub:** [JaitraMandal/task-master-kafka](https://github.com/JaitraMandal/task-master-kafka)

---

## Table of Contents

- [Overview](#overview)
- [Architecture](#architecture)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
  - [Backend](#backend-folder)
  - [Frontend](#frontend-folder)
- [Authentication](#authentication)
- [API Reference](#api-reference)
- [Kafka Topics](#kafka-topics)
- [Data Models](#data-models)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Frontend Routes](#frontend-routes)
- [Known Limitations & TODOs](#known-limitations--todos)

---

## Overview

Task Master is a project and task management application where authenticated users can:

- Register and log in with a **JWT-based auth flow** (passwords hashed with bcrypt)
- Create, update, and delete **Tasks** with statuses (`Created`, `In Progress`, `Finished`)
- Organise tasks under **Projects** with deadlines
- Receive **real-time task updates** via a WebSocket connection (powered by Kafka consumers)
- Send **support messages** that trigger automated email responses via Nodemailer (via a Kafka mail pipeline)

---

## Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    Angular Frontend (4200)               │
│  Components ─► Services ─► HTTP API  ─► Backend         │
│         (JWT attached       └─► WebSocket (ws://3000)    │
│          via interceptor)                                │
└────────────────────────────┬────────────────────────────┘
                             │ HTTP (Bearer token) / WebSocket
┌────────────────────────────▼────────────────────────────┐
│                  Express Backend (3000)                  │
│                                                          │
│  /Api/Auth (public)                                      │
│  /Api/Task, /Api/Project (JWT-protected via middleware)  │
│  /Api/Mail (public)                                       │
│                     │                                    │
│  REST Routes ─► Controllers ─► MongoDB (Mongoose)        │
│                     │                                    │
│                     ▼                                    │
│           Kafka Producers                                │
│          ┌────────────────┐                              │
│          │  mail-events   │  task-events                 │
│          └──────┬─────────┘──────┬──────────────────────│
│                 ▼                ▼                       │
│         Mail Consumer      Task Consumer                 │
│         (Nodemailer)       (WebSocket broadcast)         │
└─────────────────────────────────────────────────────────┘
                             │
                   ┌─────────▼─────────┐
                   │  Apache Kafka      │
                   │  localhost:9092    │
                   │                   │
                   │  Topics:          │
                   │  • mail-events    │
                   │  • task-events    │
                   └───────────────────┘
```

**Real-time flow:** When a task is created or modified, the controller publishes an event to Kafka's `task-events` topic. The `kafkaTaskConsumer` picks it up and broadcasts it to all connected WebSocket clients, so the Angular UI updates instantly without polling.

**Auth flow:** On login/register, the backend issues a signed JWT which the Angular `AuthService` stores in `localStorage`. An `authInterceptor` automatically attaches it as a `Bearer` token to every outbound HTTP request, and an `authGuard` blocks navigation to protected routes (`/tasks`, `/projects`, `/contact-us`) if the token is missing or expired. On the backend, a `verifyToken` middleware guards all `/Api/Task` and `/Api/Project` routes — `/Api/Auth` and `/Api/Mail` remain open by design. The WebSocket channel itself is **not** token-checked (see [Known Limitations](#known-limitations--todos)).

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Angular 18, Angular Material, RxJS |
| Backend | Node.js, Express 5 |
| Database | MongoDB (via Mongoose 9) |
| Auth | JWT (`jsonwebtoken`), password hashing (`bcryptjs`) |
| Messaging | Apache Kafka (KafkaJS 2) |
| Real-time | WebSockets (`ws` library) |
| Email | Nodemailer (Gmail SMTP) |
| Config | dotenv |

---

## Project Structure

```
task-master-kafka/
├── backend/                    # Node.js / Express API server
│   ├── server.js               # Entry point — Express, Kafka init, WebSocket
│   ├── db.js                   # MongoDB connection via Mongoose
│   ├── .gitignore
│   ├── package.json
│   │
│   ├── constants/
│   │   └── TaskEnum.js         # Task state enum: Created(10), InProgress(20), Finished(30), None(999)
│   │
│   ├── models/                 # Mongoose schemas
│   │   ├── User.js             # User schema (username, password, projects[])
│   │   ├── Project.js          # Project schema (projectName, description, deadline)
│   │   └── Task.js             # Task schema (name, user ref, project ref, state, deadline)
│   │
│   ├── DTOs/                   # Data Transfer Objects (plain classes for safe serialisation)
│   │   ├── UserDTO.js          # Mirrors User with nested ProjectDTO[]
│   │   ├── ProjectDTO.js       # Mirrors Project fields
│   │   ├── TaskDTO.js          # Mirrors Task with nested UserDTO + ProjectDTO
│   │   └── MailInfoDTO.js      # Contact form payload (firstName, lastName, email, description)
│   │
│   ├── controllers/            # Request handlers
│   │   ├── authController.js   # GetAllUsers, RegisterUser, LoginUser — bcrypt hash + JWT issue
│   │   ├── projectController.js# GetAllProjects, AddProject, ModifyProject, DeleteProject
│   │   ├── taskController.js   # GetAllTasks, AddTask, ModifyTask, DeleteTask + Kafka produce
│   │   └── mailController.js   # SendMessage — publishes to mail-events Kafka topic
│   │
│   ├── middleware/
│   │   └── authMiddleware.js   # verifyToken — validates Bearer JWT, attaches req.userId
│   │
│   ├── routes/                 # Express routers
│   │   ├── authRouter.js       # /Api/Auth/*        (public)
│   │   ├── taskRouter.js       # /Api/Task/*        (protected — verifyToken)
│   │   ├── projectRouter.js    # /Api/Project/*     (protected — verifyToken)
│   │   └── mailRouter.js       # /Api/Mail/*        (public)
│   │
│   ├── kafka/                  # Kafka producers, consumers, and admin
│   │   ├── kafkaAdmin.js       # Creates topics on startup (mail-events, task-events)
│   │   ├── kafkaMailProducer.js# Publishes MailInfoDTO to mail-events
│   │   ├── kafkaMailConsumer.js# Consumes mail-events → sends email via Nodemailer
│   │   ├── kafkaTaskProducer.js# Publishes TaskDTO to task-events
│   │   └── kafkaTaskConsumer.js# Consumes task-events → broadcasts via WebSocket
│   │
│   └── websocket/
│       └── websocket.js        # WebSocket server init + broadcast() helper
│
└── frontend/
    └── task-master-frontend/   # Angular 18 SPA
        ├── angular.json
        ├── package.json
        ├── tsconfig.json
        │
        └── src/
            ├── main.ts
            ├── index.html
            ├── styles.css
            │
            └── app/
                ├── app.component.*     # Root component
                ├── app.config.ts       # App-level providers
                ├── app.routes.ts       # Client-side routing
                │
                ├── framework/          # Public-facing / shell components
                │   ├── components/
                │   │   ├── home-page/      # Landing page
                │   │   ├── about-us/       # About page (only fully public page besides login)
                │   │   ├── contact-us/     # Contact form (route-guarded; triggers Kafka mail pipeline)
                │   │   ├── login/          # Login + register form (single component, toggled)
                │   │   ├── header/         # Navigation header (shows login state, logout)
                │   │   ├── footer/         # Footer
                │   │   └── not-found/      # 404 page
                │   └── services/
                │       └── mail.service.ts # HTTP calls to /Api/Mail
                │
                └── user/               # Authenticated user feature area
                    ├── components/
                    │   ├── task-parent/        # Main task management view
                    │   └── project-parent/     # Project management view
                    │
                    ├── dialogs/                # Angular Material dialogs
                    │   ├── add-edit-task-dialog/    # Create / edit a task
                    │   └── add-clone-project-dialog/# Create / clone a project
                    │
                    ├── guards/
                    │   └── auth.guard.ts       # CanActivate guard — redirects to /login if not authenticated
                    │
                    ├── interceptors/
                    │   └── auth.interceptor.ts # Attaches Bearer token to outgoing HTTP requests
                    │
                    ├── models/                 # TypeScript DTOs (mirror backend DTOs)
                    │   ├── TaskDTO.ts
                    │   ├── UserDTO.ts
                    │   ├── ProjectDTO.ts
                    │   └── MailInfoDTO.ts
                    │
                    ├── constants/
                    │   └── TaskStateEnum.ts    # Mirrors backend TaskEnum
                    │
                    └── services/
                        ├── auth.service.ts     # Login/register/logout, token storage, isLoggedIn()
                        ├── task.service.ts     # HTTP calls to /Api/Task
                        ├── project.service.ts  # HTTP calls to /Api/Project
                        └── websocket.service.ts# WebSocket client (ws://localhost:3000)
```

---

## Authentication

Task Master uses stateless JWT authentication.

**Backend**
- `POST /Api/Auth/RegisterUser` hashes the password with `bcryptjs` (cost factor 8), creates the user, and returns `{ token, user }`.
- `POST /Api/Auth/LoginUser` verifies the password with `bcrypt.compare`, and returns the same `{ token, user }` shape on success.
- Tokens are signed with `JWT_SECRET` and expire after `JWT_EXPIRES_IN` (defaults to `1h`).
- `authMiddleware.js` (`verifyToken`) reads the `Authorization: Bearer <token>` header, verifies it, and attaches `req.userId` on success. It's mounted on the whole router for `/Api/Task` and `/Api/Project` via `router.use(verifyToken)`.
- `/Api/Auth` and `/Api/Mail` are intentionally left open — you need to be able to log in and contact support without already having a token.

**Frontend**
- `AuthService` stores `token` and `user` in `localStorage` after a successful login/register, and exposes `isLoggedIn()` (checks the JWT `exp` claim client-side).
- `authInterceptor` attaches the stored token to every outgoing HTTP request automatically.
- `authGuard` (a `CanActivateFn`) protects the `tasks`, `projects`, and `contact-us` routes, redirecting to `/login` if there's no valid token.
- The single `LoginComponent` (under `framework/components/login`) handles both sign-in and registration.

**Not yet covered:** the WebSocket upgrade has no token check — anyone who can reach `ws://localhost:3000` and pass the origin check can receive task broadcasts. See [Known Limitations](#known-limitations--todos).

---

## API Reference

All routes are prefixed with the base URL `http://localhost:3000`. Routes marked 🔒 require a valid `Authorization: Bearer <token>` header.

### Auth — `/Api/Auth` (public)

| Method | Endpoint | Description |
|---|---|---|
| GET | `/GetAllUsers` | Fetch all users (with populated projects) |
| POST | `/RegisterUser` | Register a new user — returns `{ token, user }` |
| POST | `/LoginUser` | Log in — returns `{ token, user }` |

### Tasks — `/Api/Task` 🔒 (all routes protected)

| Method | Endpoint | Body | Description |
|---|---|---|---|
| GET | `/GetAllTasks` | — | Fetch all tasks (user & project populated) |
| POST | `/AddTask` | `{ newTask: TaskDTO }` | Create a task; publishes to `task-events` |
| POST | `/ModifyTask` | `{ editedTask: TaskDTO }` | Update a task; publishes to `task-events` |
| POST | `/DeleteTaskByTaskId` | `{ taskId: string }` | Delete a task; publishes delete event to `task-events` |

> **Delete convention:** The consumer identifies a deletion when `task.description === "deleteThisOne"`.

### Projects — `/Api/Project` 🔒 (all routes protected)

| Method | Endpoint | Body | Description |
|---|---|---|---|
| GET | `/GetAllProjects` | — | Fetch all projects |
| POST | `/AddProject` | `{ newProject: ProjectDTO }` | Create a project |
| POST | `/ModifyProject` | `{ editedProject: ProjectDTO }` | Update a project |
| POST | `/DeleteProjectByProjectId` | `{ ProjectId: string }` | Delete a project |

### Mail — `/Api/Mail` (public)

| Method | Endpoint | Body | Description |
|---|---|---|---|
| POST | `/SendMessage` | `{ mailInfo: MailInfoDTO }` | Publish to `mail-events`; consumer sends email via Gmail |

---

## Kafka Topics

| Topic | Partitions | Producer | Consumer | Purpose |
|---|---|---|---|---|
| `mail-events` | 1 | `kafkaMailProducer` | `kafkaMailConsumer` | Sends support emails via Nodemailer |
| `task-events` | 1 | `kafkaTaskProducer` | `kafkaTaskConsumer` | Broadcasts task changes to WebSocket clients |

Both topics are created automatically on server startup via `kafkaAdmin.js` if they don't already exist. The Kafka broker is expected at `localhost:9092`.

---

## Data Models

### Task

```
_id         ObjectId
name        String
user        ObjectId  → User
project     ObjectId  → Project
description String
state       Number    (10 = Created, 20 = InProgress, 30 = Finished, 999 = None)
deadline    Date
```

### User

```
_id         ObjectId
username    String
password    String      (bcrypt hash, cost factor 8)
projects    ObjectId[]  → Project[]
```

> ⚠️ **Note:** `UserDTO` currently includes the `password` field (the bcrypt hash, not plaintext) and is nested inside `TaskDTO`. This means the hash is present in `GET /Api/Task/GetAllTasks` responses and in every WebSocket task broadcast. It should never reach the client at all — see [Known Limitations](#known-limitations--todos).

### Project

```
_id         ObjectId
projectName String
description String
deadline    Date
```

### MailInfoDTO (Contact form payload)

```
firstName   String
lastName    String
email       String
description String
```

---

## Getting Started

### Prerequisites

- Node.js v18+
- MongoDB (local or Atlas URI)
- Apache Kafka running in KRaft mode or with Zookeeper at `localhost:9092`
- Angular CLI (`npm install -g @angular/cli`)
- A Gmail account with an App Password for Nodemailer

### 1. Clone the repository

```bash
git clone https://github.com/JaitraMandal/task-master-kafka.git
cd task-master-kafka
```

### 2. Start Kafka

Make sure a Kafka broker is accessible at `localhost:9092`. For a quick local setup with Docker:

```bash
docker run -d --name kafka \
  -p 9092:9092 \
  -e KAFKA_NODE_ID=1 \
  -e KAFKA_PROCESS_ROLES=broker,controller \
  -e KAFKA_LISTENERS=PLAINTEXT://:9092,CONTROLLER://:9093 \
  -e KAFKA_ADVERTISED_LISTENERS=PLAINTEXT://localhost:9092 \
  -e KAFKA_CONTROLLER_QUORUM_VOTERS=1@localhost:9093 \
  -e KAFKA_CONTROLLER_LISTENER_NAMES=CONTROLLER \
  apache/kafka:latest
```

### 3. Set up the backend

```bash
cd backend
npm install
```

Create a `.env` file in the `backend/` directory (see [Environment Variables](#environment-variables)), then start the server:

```bash
node server.js
```

The server will start on port `3000`, connect to MongoDB, create the Kafka topics, and start the producers/consumers.

### 4. Set up the frontend

```bash
cd frontend/task-master-frontend
npm install
ng serve
```

The Angular app will be available at `http://localhost:4200`.

---

## Environment Variables

Create a `.env` file inside the `backend/` directory (note: no `.env.example` is currently checked in — see [Known Limitations](#known-limitations--todos)):

```env
# MongoDB connection string
MONGO_URI=mongodb://localhost:27017/taskmaster

# Express server port (optional, defaults to 3000)
PORT=3000

# JWT signing secret and expiry
JWT_SECRET=replace-with-a-long-random-string
JWT_EXPIRES_IN=1h

# Gmail credentials for Nodemailer (use an App Password, not your account password)
ADMIN_MAIL=your-email@gmail.com
ADMIN_PWD=your-app-password
```

> `JWT_SECRET` has no fallback in code — if it's unset, token signing/verification will fail at runtime rather than silently using a default. Always set it.

---

## Frontend Routes

| Path | Component | Guarded? | Description |
|---|---|---|---|
| `/login` | `LoginComponent` | No | Login + registration form |
| `/` or `/tasks` | `TaskParentComponent` | Yes — `authGuard` | Task management dashboard |
| `/projects` | `ProjectParentComponent` | Yes — `authGuard` | Project management dashboard |
| `/about-us` | `AboutUsComponent` | No | About page |
| `/contact-us` | `ContactUsComponent` | Yes — `authGuard` | Contact form (triggers email via Kafka) |
| `/**` | `NotFoundComponent` | No | 404 fallback |

> **Auth guard:** `authGuard` is active and redirects to `/login` whenever `AuthService.isLoggedIn()` returns `false` (no token, or an expired token per the JWT `exp` claim).

---

## Known Limitations & TODOs

**Resolved since earlier versions of this README:**
- ~~Authentication not implemented~~ — `RegisterUser`/`LoginUser` are fully implemented with bcrypt + JWT, and `/Api/Task` and `/Api/Project` are now protected by `verifyToken` middleware. The Angular `authGuard` and `authInterceptor` are wired up and active.

**Still open:**

- **WebSocket connections are not authenticated** — the REST API requires a JWT, but the WebSocket upgrade only checks `Origin` against a hardcoded whitelist (`http://localhost:4200`). Anyone who can reach the socket can receive task events.
- **Hardcoded broker address** — the Kafka broker URL (`localhost:9092`) is hardcoded in `server.js` and the task/mail controllers instead of being read from an environment variable.
- **No `.env.example`** — there's no template for the required environment variables, so a new contributor has to reverse-engineer them from `db.js`, `authController.js`, and `kafkaMailConsumer.js`. See the [Environment Variables](#environment-variables) section above for the current full list.
- **No automated tests wired up** — the backend `package.json` has no real `test` script; the frontend has Karma/Jasmine `.spec.ts` files scaffolded by the Angular CLI but largely with default boilerplate.
- **No Docker Compose, Dockerfiles, or CI/CD config in this repo** — local setup currently means running MongoDB, Kafka, the backend, and the frontend manually as separate processes.
