# FlowOps – Enterprise Business Operations & Workflow Management SaaS

> **One Platform. Complete Operational Control.**

FlowOps is a production-grade, multi-tenant Business Operations SaaS platform engineered to manage employees, cross-functional squads, project lifecycles, interactive Kanban workflows, automated business rules, real-time WebSocket notifications, and transparent operational analytics.

---

## 🏛 Architecture Overview

FlowOps is built as a high-performance TypeScript monorepo powered by Turborepo and npm workspaces:

```text
flowops/
├── apps/
│   ├── web/                     # Next.js 14 App Router, Tailwind CSS, Recharts, Framer Motion
│   │   ├── src/
│   │   │   ├── app/             # Marketing landing, auth, dashboard, modules
│   │   │   ├── components/      # Sidebar, TopNav, GlobalSearchModal, Layout
│   │   │   ├── lib/             # API client, AuthContext, SocketContext
│   │   └── package.json
│   ├── api/                     # Node.js, Express, TypeScript, Socket.IO, BullMQ
│   │   ├── src/
│   │   │   ├── routes/          # RESTful v1 versioned endpoints
│   │   │   ├── controllers/     # Controller layer with request handlers
│   │   │   ├── services/        # Business logic & Workflow Automation Engine
│   │   │   ├── middleware/      # Auth, Tenant isolation, RBAC, Validation, Audit
│   │   │   ├── sockets/         # Socket.IO authenticated org/user rooms
│   │   │   ├── docs/            # OpenAPI 3.0 Specification
│   │   │   └── __tests__/       # RBAC & Tenant isolation test suite
│   │   └── package.json
├── packages/
│   ├── database/                # PostgreSQL schema with Prisma ORM & rich seed script
│   ├── shared/                  # Zod validation schemas, types, RBAC matrices
│   └── ui/                      # Common styling utilities & helpers
├── docker-compose.yml           # PostgreSQL 16, Redis 7, API, and Web containers
├── .env.example                 # Comprehensive environment variable documentation
└── README.md
```

---

## 🔐 Multi-Tenancy & Security Model

1. **Strict Tenant Isolation**:
   - Every request is guarded by `requireTenant` middleware.
   - All database queries and operations enforce `where: { organizationId }` scoping.
   - Cross-tenant tampering (modifying IDs in headers/payloads) is strictly rejected with `403 FORBIDDEN`.

2. **Role-Based Access Control (RBAC)**:
   - **Super Admin**: Platform-wide visibility and organization supervision.
   - **Org Admin**: Full control over members, team structure, workflow rules, and audit logs.
   - **Manager**: Squad leadership, project assignments, task reviews, and department metrics.
   - **Employee**: Task progress execution, checklist subtasks, and personal performance.

3. **Enterprise Audit Trail**:
   - Privileged operations automatically append immutable records to the `AuditLog` table with actor, IP address, user agent, and timestamp.

---

## ⚡ Workflow Automation Engine

FlowOps features a native rule-based automation engine based on:

$$\text{Trigger} \longrightarrow \text{Conditions} \longrightarrow \text{Actions}$$

- **Triggers**: `TASK_STATUS_CHANGED`, `TASK_CREATED`, `TASK_ASSIGNED`, `TASK_OVERDUE`, `PROJECT_COMPLETED`.
- **Conditions**: Filter by field, comparison operator (`equals`, `not_equals`, `contains`, `in`, `greater_than`), and target value.
- **Actions**: Real-time Socket.IO notifications to assignees, automatic management alerts, task status updates, and audit logging.
- **Latency & Failure Logging**: Every execution records execution duration in milliseconds, payload, and status in `WorkflowExecution`.

---

## 🧪 Demo Test Accounts

The included database seed script generates realistic enterprise data across two organizations (*Acme Enterprise Corp* and *Nexus Technologies*):

| Role | Name | Email | Password |
| :--- | :--- | :--- | :--- |
| **Super Admin** | Elena Rostova | `superadmin@flowops.internal` | `Password123!` |
| **Org Admin** | Alex Vance | `alex.vance@acme.com` | `Password123!` |
| **Manager** | Sarah Connor | `sarah.connor@acme.com` | `Password123!` |
| **Employee** | Marcus Brody | `marcus.brody@acme.com` | `Password123!` |

> **Tip:** The `/login` page features **1-Click Instant Demo Login buttons** to immediately explore any role without typing.

---

## 🚀 Quickstart Guide

### 1. Prerequisites
- Node.js >= 20.x
- Docker & Docker Compose (for PostgreSQL and Redis)

### 2. Environment Setup
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```

### 3. Start Database and Cache
```bash
docker compose up postgres redis -d
```

### 4. Install Dependencies & Generate Prisma Client
```bash
npm install
npm run db:generate
npm run db:migrate
npm run db:seed
```

### 5. Start Development Servers
```bash
npm run dev
```
- **Web App**: [http://localhost:3000](http://localhost:3000)
- **API Server**: [http://localhost:4000](http://localhost:4000)
- **OpenAPI / Swagger Documentation**: [http://localhost:4000/api-docs](http://localhost:4000/api-docs)
- **Health Check**: [http://localhost:4000/health](http://localhost:4000/health)

### 6. Full Docker Compose Deployment
To run the entire stack (Postgres, Redis, API, and Frontend) in Docker:
```bash
docker compose up -d
```

---

## 📊 Transparent Productivity Metric Formula

FlowOps avoids arbitrary or biased employee grading scores. The team productivity metric displayed on the dashboard is calculated as:

$$\text{Productivity Score} = 0.6 \times \text{Task Completion Rate} + 0.4 \times \max\left(0, 100 - \frac{\text{Overdue Tasks}}{\text{Pending Tasks}} \times 100\right)$$

This provides transparent, formulaic visibility into deliverable completion velocity and on-time compliance.
