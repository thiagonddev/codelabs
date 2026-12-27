# Shared Backend Resources

<br />

This directory contains types, schemas & helpers that can be reused by related Node.js backend experiments.

<br />

The modules are grouped by responsibility.

<br />

They are available for experiments that benefit from a common implementation, but reuse is not mandatory.

<br />

## Modules

<br />

### Authentication

**Path:** [`auth/`](auth/)

<br />

The authentication resources provide validation schemas, JWT handling, a SQLite schema & traffic-control middleware.

<br />

- [`auth/types.ts`](auth/types.ts) defines the authentication database-schema, controller and validation types.

<br />

- [`auth/validation.schema.ts`](auth/validation.schema.ts) contains Zod schemas for registration & login data.

    <br />

    It builds on the shared base user schema in [`database/validation.ts`](database/validation.ts).

<br />

- [`auth/database/sqlite/native/schema.ts`](auth/database/sqlite/native/schema.ts) defines the SQLite users table and its authentication queries.

<br />

- [`auth/jwt/middleware.ts`](auth/jwt/middleware.ts) contains Express middleware for validating Bearer tokens & attaching the authenticated user ID to the request.

<br />

- [`auth/jwt/secret.ts`](auth/jwt/secret.ts) validates and retrieves the `JWT_SECRET` environment variable.

<br />

- [`auth/rate.limit.middleware.ts`](auth/rate.limit.middleware.ts) configures rate-limiting & request-slowdown middleware for authentication endpoints.

<br />

The generic Zod validation helper is maintained separately in [`validation.ts`](validation.ts).

<br />

It accepts a Zod schema, returns a discriminated success/failure result and preserves each issue's path in the corresponding error entry.

<br />

The JWT integration uses `jsonwebtoken`, declared in its corresponding package directory.

<br />

These modules are shared building blocks rather than a complete authentication framework.

<br />

### Database

**Path:** [`database/`](database/)

<br />

The database resources cover shared message-domain types and validation, native SQLite & Supabase/PostgreSQL integrations.

<br />

- [`database/types.ts`](database/types.ts) defines the base database-schema shape.

<br />

- [`database/validation.ts`](database/validation.ts) defines the base Zod schema for usernames & email addresses.

<br />

- [`database/user.message.validation.ts`](database/user.message.validation.ts) defines validation schemas for message input, message IDs & offset/cursor pagination parameters.

<br />

- [`database/user.message.types.ts`](database/user.message.types.ts) contains inferred input types, controller contracts, pagination parameter types & the generic `UserMessageRepository<T>` contract.

<br />

#### Native SQLite

<br />

- [`database/sqlite/configs/boot.ts`](database/sqlite/configs/boot.ts) initializes a database using Node.js's built-in `node:sqlite` API and executes the supplied table definition.

<br />

- [`database/sqlite/configs/schema/schema.ts`](database/sqlite/configs/schema/schema.ts) defines the normalized `authors` & `messages` tables and their foreign-key relationship.

<br />

- [`database/sqlite/configs/schema/user.message.schema.ts`](database/sqlite/configs/schema/user.message.schema.ts) defines the message-related SQL queries, including offset- and cursor-pagination queries.

<br />

- [`database/sqlite/configs/schema/user.message.schema.types.ts`](database/sqlite/configs/schema/user.message.schema.types.ts) describes the schema & query contract.

<br />

- [`database/sqlite/user.message.types.ts`](database/sqlite/user.message.types.ts) supplies SQLite-specific return types for the generic repository contract and defines the pagination repository and factory types.

<br />

The SQLite repository maps its operations to the return values of Node.js prepared-statement methods such as `.all()` and `.get()`.

<br />

This keeps the operation contract reusable while allowing the implementation to retain database-specific result types.

<br />

#### Supabase

<br />

The Supabase integration is maintained separately from the native SQLite implementation:

<br />

- [`database/supabase/configs/db.ts`](database/supabase/configs/db.ts) creates the Supabase client after validating `SUPABASE_URL` & `SUPABASE_KEY`.

<br />

- [`database/supabase/types.ts`](database/supabase/types.ts) provides the Supabase client type.

<br />

- [`database/supabase/configs/.env.example`](database/supabase/configs/.env.example) documents the required environment-variable names.

<br />

- [`database/supabase/configs/supabase/config.jsonc`](database/supabase/configs/supabase/config.jsonc) contains the local Supabase CLI project configuration.

<br />

- [`database/supabase/configs/supabase/migrations/20261226202331_remote_schema.sql`](database/supabase/configs/supabase/migrations/20261226202331_remote_schema.sql) records the PostgreSQL table definitions, constraints, foreign key & migration-level permissions.

<br />

The SQLite & Supabase integrations are separate examples.

<br />

A project should use the schema & data-access approach appropriate to its experiment.

<br />

#### Data Model

<br />

Both database examples use a normalized author/message relationship:

<br />

```mermaid
erDiagram
    AUTHORS ||--o{ MESSAGES : writes
    AUTHORS {
        integer id PK
        string username
        string email UK
    }
    MESSAGES {
        integer id PK
        integer author_id FK
        string message
    }
```

<br />

`authors.email` is unique.

<br />

Each message stores an `author_id` foreign key instead of duplicating the author's username or email.

<br />

Both schemas define `ON DELETE CASCADE` for the relationship.

<br />

The Supabase migration also adds a `created_at` timestamp to each table and uses `bigint` identity columns; the native SQLite schema uses integer primary keys.

<br />

Consult the respective schema files for the exact database-specific definitions.

<br />

### Server

**Path:** [`server/`](server/)

<br />

The server resources provide basic configuration & Express initialization.

<br />

- [`server/port.ts`](server/port.ts) reads and validates `PORT`, falling back to port `3000` when the value is invalid.

<br />

- [`server/express/boot.ts`](server/express/boot.ts) starts an Express application on the validated port.

<br />

- [`server/configs/.env.example`](server/configs/.env.example) provides the default port variable.

<br />

- [`server/configs/api.rest`](server/configs/api.rest) contains example HTTP requests for the basic server.

<br />

### Traffic Control

<br />

The traffic-control resources provide reusable rate-limiting & request-slowdown configuration.

<br />

- [`rate.limit.ts`](rate.limit.ts) creates rate-limit and request-slowdown middleware using `express-rate-limit` + `express-slow-down`.

<br />

- [`rate.limit.types.ts`](rate.limit.types.ts) defines the configuration & middleware types.

<br />

- [`auth/rate.limit.middleware.ts`](auth/rate.limit.middleware.ts) configures separate traffic limits for registration, login and authenticated dashboard requests.

<br />

The corresponding dependencies are declared in the shared backend package.

<br />

## Environment Configuration

<br />

The current examples use these environment-variable names:

<br />

| Variable       | Used for                   | Example location                                                                   |
| -------------- | -------------------------- | ---------------------------------------------------------------------------------- |
| `PORT`         | Express server port        | [`server/configs/.env.example`](server/configs/.env.example)                       |
| `JWT_SECRET`   | JWT signing & verification | [`auth/jwt/configs/.env.example`](auth/jwt/configs/.env.example)                   |
| `SUPABASE_URL` | Supabase project URL       | [`database/supabase/configs/.env.example`](database/supabase/configs/.env.example) |
| `SUPABASE_KEY` | Supabase API key           | [`database/supabase/configs/.env.example`](database/supabase/configs/.env.example) |

<br />

These files document configuration shape; they are not places to store real credentials.

<br />

The committed JWT example currently contains a weak sample value; it is suitable only for disposable local testing and must never be used as a production secret.

<br />

The JWT development package currently loads the tracked `.env.example` files directly through its `dev` script.

<br />

Before using a real secret, change the local execution configuration to load a separate ignored `.env` file and keep that file out of source control.

<br />

For Supabase, use a project URL and an appropriate key for the experiment.

<br />

Never commit service-role keys or other privileged credentials.

<br />

## Reuse Guidelines

<br />

- Import only the modules an experiment actually needs.

<br />

- Keep experiment-specific schemas & behavior close to the experiment unless multiple consumers genuinely share them.

<br />

- Avoid turning this directory into a general-purpose framework.

<br />

- Keep environment-variable requirements documented & validate required values at startup.

<br />

- Update this guide when a shared module's public interface or configuration changes.

<br />

These resources support learning experiments & have not been independently reviewed as a production-ready backend foundation.
