# Cloud-Based Self-Expiring Data Governance Platform

A production-ready monorepo for a governance platform using React (Vite) and NestJS, managed by Turborepo.

## Structure

- `apps/frontend`: React + Vite + Tailwind CSS
- `apps/backend`: NestJS + Prisma + PostgreSQL
- `packages/shared-types`: Shared DTOs and Enums
- `packages/eslint-config`: Shared ESLint configuration
- `packages/ts-config`: Shared TypeScript configuration

## Prerequisites

- Node.js 18+
- Docker & Docker Compose

## Getting Started

1.  **Install Dependencies**
    ```bash
    npm install
    ```

2.  **Start Infrastructure (Postgres, Redis)**
    ```bash
    cd docker
    docker-compose up -d postgres redis
    ```

3.  **Setup Database**
    ```bash
    cd apps/backend
    npx prisma generate
    npx prisma migrate dev --name init
    ```

4.  **Run Development Server**
    ```bash
    # From root
    npm run dev
    ```

## Build

```bash
npm run build
```

## Docker

To run the entire stack in Docker:

```bash
cd docker
docker-compose up --build
```

## Architecture

- **Frontend**: Clean Architecture with separated Services, Store, and Components.
- **Backend**: Modular NestJS architecture with strict DTO validation.
- **Shared**: Type safety across the stack using `shared-types`.
