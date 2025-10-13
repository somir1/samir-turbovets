# Welcome to Samirs TurboVets Assesment

## Project Overview

TurboVets is a full-stack task management system built to demonstrate secure, modular architecture with real authentication and role-based access control (RBAC).

It’s structured as an Nx monorepo featuring a NestJS backend and an Angular frontend (frontend in progress).
The focus of this project is to show how a modern full-stack app can be built with:

    - Clean modular design using shared libraries (libs/data, libs/auth)
    - Secure, role-aware APIs for users, organizations, and tasks
    - Real JWT authentication (no mock users)
    - Role-based access control (RBAC) via custom guards and decorators
    - Scalable, testable architecture with TypeScript end-to-end

# Architecture Overview

The project uses an Nx integrated monorepo to keep the backend, frontend, and shared logic under one roof.

# Organizations

Each user belongs to an organization, and organizations support a simple two-level hierarchy (parent → child).
Role access is scoped by organization

| Role       | Permissions                                             |
| ---------- | ------------------------------------------------------- |
| **Owner**  | Full access to all org data; can manage admins/viewers. |
| **Admin**  | Create, edit, and delete tasks within their org.        |
| **Viewer** | Read-only access to tasks in their org.                 |

# Setup

## Clone and Install

- git clone (https://github.com/somir1/samir-turbovets.git)
- cd samir-turbovets
- npm install

## Environment Variables

Create a .env file in the root directory:

- PORT=4500
- JWT_EXPIRES=1d
- Database
- DB_TYPE=sqlite
- DB_NAME=dev.sqlite

## Commands

- To start the back end run this command - npm run start:api
- To start the front end run this command - npm run start:dashboard
- To start the whole app run this command - npm run start:dev

The server will start

- Backend - http://localhost:4500/api
- Frontend - (To be added)

# API Docs

Swagger API Docs - http://localhost:4500/api/docs

# Access Control Implementation

    - Authentication is handled through JWT tokens using Nest’s @nestjs/jwt and Passport strategy.
    - /auth/login → Logs in a seeded user (Owner, Admin, or Viewer)
    - Each API request must include a valid Bearer token.
    - Guards:
        - JwtAuthGuard verifies the token.
        - RolesGuard checks if the user has the required role.

# Future Enhancements

## Role & Permission Expansion

- Introduce an permissions for Better control (e.g. canDelete, canApprove).
- Role inheritance logic for nested orgs.

## Production Security

- JWT refresh token rotation
- CSRF protection for frontend clients
- Rate limiting and request signing for APIs

## Scaling & Performance

- Migrate from SQLite to PostgreSQL
- Add caching layer for role and org lookups
- Implement full audit logging

## Development Notes

- Had some Nx and NestJS setup issues early on mainly around TypeScript module compatibility. Once fixed, the rest slowly came together.
- Roles and authentication are real, not mocked tested via Postman.
- The frontend was put on pause to focus on a secure backend within the 8 hour limit.
- If I had more time, I would have added tests, fine tune our swagger api docs, and finalized the organization hierarchy logic to make it somewhat production ready.
- During my free time i will work on this project to get this to where I originally inteded to be.
