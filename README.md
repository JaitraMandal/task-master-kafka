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
- [API Reference](#api-reference)
- [Kafka Topics](#kafka-topics)
- [Data Models](#data-models)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Known Limitations & TODOs](#known-limitations--todos)

---

## Overview

Task Master is a project and task management application where users can:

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
│                         └─► WebSocket (ws://3000)        │
└────────────────────────────┬────────────────────────────┘
                             │ HTTP / WebSocket
┌────────────────────────────▼────────────────────────────┐
│                  Express Backend (3000)                  │
│                                                          │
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

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Angular 18, Angular Material, RxJS |
| Backend | Node.js, Express 5 |
| Database | MongoDB (via Mongoose 9) |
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
│   │   ├── authController.js   # GetAllUsers, RegisterUser (stub), LoginUser (stub)
│   │   ├── projectController.js# GetAllProjects, AddProject, ModifyProject, DeleteProject
│   │   ├── taskController.js   # GetAllTasks, AddTask, ModifyTask, DeleteTask + Kafka produce
│   │   └── mailController.js   # SendMessage — publishes to mail-events Kafka topic
│   │
│   ├── routes/                 # Express routers
│   │   ├── authRouter.js       # /Api/Auth/*
│   │   ├── taskRouter.js       # /Api/Task/*
│   │   ├── projectRouter.js    # /Api/Project/*
│   │   └── mailRouter.js       # /Api/Mail/*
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
                │   │   ├── about-us/       # About page
                │   │   ├── contact-us/     # Contact form (triggers Kafka mail pipeline)
                │   │   ├── header/         # Navigation header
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
                        ├── auth.service.ts     # HTTP calls to /Api/Auth
                        ├── task.service.ts     # HTTP calls to /Api/Task
                        ├── project.service.ts  # HTTP calls to /Api/Project
                        └── websocket.service.ts# WebSocket client (ws://localhost:3000)
```

---

## API Reference

All routes are prefixed with the base URL `http://localhost:3000`.

### Auth — `/Api/Auth`

| Method | Endpoint | Description |
|---|---|---|
| GET | `/GetAllUsers` | Fetch all users (with populated projects) |
| POST | `/RegisterUser` | Register a new user *(stub — not yet implemented)* |
| POST | `/LoginUser` | Log in *(stub — not yet implemented)* |

### Tasks — `/Api/Task`

| Method | Endpoint | Body | Description |
|---|---|---|---|
| GET | `/GetAllTasks` | — | Fetch all tasks (user & project populated) |
| POST | `/AddTask` | `{ newTask: TaskDTO }` | Create a task; publishes to `task-events` |
| POST | `/ModifyTask` | `{ editedTask: TaskDTO }` | Update a task; publishes to `task-events` |
| POST | `/DeleteTaskByTaskId` | `{ taskId: string }` | Delete a task; publishes delete event to `task-events` |

> **Delete convention:** The consumer identifies a deletion when `task.description === "deleteThisOne"`.

### Projects — `/Api/Project`

| Method | Endpoint | Body | Description |
|---|---|---|---|
| GET | `/GetAllProjects` | — | Fetch all projects |
| POST | `/AddProject` | `{ newProject: ProjectDTO }` | Create a project |
| POST | `/ModifyProject` | `{ editedProject: ProjectDTO }` | Update a project |
| POST | `/DeleteProjectByProjectId` | `{ ProjectId: string }` | Delete a project |

### Mail — `/Api/Mail`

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
password    String
projects    ObjectId[]  → Project[]
```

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

Create a `.env` file inside the `backend/` directory:

```env
# MongoDB connection string
MONGO_URI=mongodb://localhost:27017/taskmaster

# Express server port (optional, defaults to 3000)
PORT=3000

# Gmail credentials for Nodemailer (use an App Password, not your account password)
ADMIN_MAIL=your-email@gmail.com
ADMIN_PWD=your-app-password
```

---

## Frontend Routes

| Path | Component | Description |
|---|---|---|
| `/` or `/tasks` | `TaskParentComponent` | Task management dashboard |
| `/projects` | `ProjectParentComponent` | Project management dashboard |
| `/about-us` | `AboutUsComponent` | About page |
| `/contact-us` | `ContactUsComponent` | Contact form (triggers email via Kafka) |
| `/**` | `NotFoundComponent` | 404 fallback |

> **Auth guard:** Route guards are scaffolded but not yet active — all routes are currently accessible without login.

---

## Known Limitations & TODOs

- **Authentication not implemented** — `RegisterUser` and `LoginUser` controller methods are stubs. Route guards are in place but empty.
- **No JWT / session management** — all endpoints are currently unprotected.
- **Hardcoded broker address** — the Kafka broker URL (`localhost:9092`) is hardcoded in `server.js` and the task/mail controllers. This should be moved to environment variables.
- **WebSocket origin whitelist** — currently only allows `http://localhost:4200`. Update for production deployments.
- **Delete convention** — task deletions are signalled to the WebSocket consumer using `description === "deleteThisOne"`. A dedicated `eventType` field would be more robust.
- **No Docker Compose** — a `docker-compose.yml` combining MongoDB, Kafka, the backend, and the frontend would simplify local setup significantly.
