# Welcome to Samirs TurboVets Assesment

# Project Overview

TurboVets is a full-stack task management system designed to manage teams, organizations, and user roles under one roof.
It’s built with an Nx monorepo, featuring a NestJS backend and an Angular frontend, and demonstrates how to implement role-based access control (RBAC), JWT authentication, and multi-organization hierarchy — all using TypeScript end-to-end.

The goal of this project is to showcase how a modern full-stack application can be structured for scalability, security, and clarity, while still keeping things approachable for a developer test or learning exercise.
It focuses on:

Clean modular design with shared libraries (libs/data, libs/auth)

Secure, role-aware API endpoints for tasks and users

Real authentication with JWT (no mock users)

Clear API documentation via Swagger

# Architecture Overview

This project uses an Nx integrated monorepo to manage multiple apps and shared libraries.

Nx provides consistent tooling, shared build pipelines, and easy dependency management across frontend and backend.
It’s ideal for large full-stack projects that share types, validation, and logic.

#Organizations

Each user belongs to one organization.
Organizations can have child orgs (2-level hierarchy).
Owners/Admins can manage tasks across their org + child orgs.

# Setup

## 1. Clone and Install

- git clone (https://github.com/somir1/samir-turbovets.git)
- cd samir-turbovets
- npm install

## 2.Environment Variables

Create a .env file in the root directory:

- PORT=4500
- JWT_SECRET=
- JWT_EXPIRES=1d
- Database
- DB_TYPE=sqlite
- DB_NAME=dev.sqlite

## 3.Commands

To start the back end run this command - npm run start:api
To start the front end run this command - npm run start:dashboard
To start the whole app run this command - npm run start:dev

The server will start

- Backend - http://localhost:4500/api
- Frontend -

## 4. API Docs

Swagger API Docs - http://localhost:4500/api/docs

# Access Control Implementation

## Roles

| Role       | Permissions                                              |
| ---------- | -------------------------------------------------------- |
| **Owner**  | Full access to all org data (can manage admins/viewers). |
| **Admin**  | Create/edit/delete tasks within their org.               |
| **Viewer** | Read-only access to tasks in their org.                  |

## Data Model Explanation

| Entity           | Description                                                               |
| ---------------- | ------------------------------------------------------------------------- |
| **User**         | Stores credentials and role memberships.                                  |
| **Organization** | Supports 2-level hierarchy (parent/child).                                |
| **UserOrgRole**  | Joins users to organizations with assigned roles.                         |
| **Task**         | Represents user-created tasks with category, status, and org association. |
| **AuditLog**     | Records actions for accountability.                                       |

# Future Considerations

## Role & Permission Enhancements

- Role & Permission Enhancements
- Add permission table for fine-grained actions (e.g., canDelete, canApprove).

## Production-Ready Security

- Refresh token rotation & blacklisting.
- CSRF protection for frontend clients.
- Rate limiting and request signing for APIs.

## Scaling & Performance

- Migrate SQLite → PostgreSQL.
