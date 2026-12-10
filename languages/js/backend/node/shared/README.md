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

The authentication resources provide validation, JWT handling, database schemas & traffic-control middleware.

<br />

- `types.ts` defines authentication database-schema, controller and validation types.

<br />

- `validation.schema.ts` contains Zod schemas for validating registration & login data.

<br />

- `validation.ts` provides a helper for validating user data against the corresponding schema.

<br />

- `database/sqlite/native/schema.ts` defines the SQLite users table & prepared-statement queries used by the authentication experiment.

<br />

- `jwt/middleware.ts` contains Express middleware for validating Bearer tokens and attaching the authenticated user ID to the request.

<br />

- `jwt/secret.ts` validates & retrieves the `JWT_SECRET` environment variable.

<br />

- `rate.limit.middleware.ts` configures rate-limiting and request-slowdown middleware for authentication endpoints.

<br />

The JWT integration uses `jsonwebtoken`, declared in its corresponding package directory.

<br />

The authentication resources are shared building blocks rather than a complete authentication framework.

<br />

### Database

**Path:** [`database/`](database/)

<br />

The database resources cover SQLite, Supabase and reusable validation & type definitions.

<br />

- `types.ts` defines the base database schema type.

<br />

- `validation.ts` provides a Zod schema for validating usernames & email addresses.

<br />

- `user.message.validation.ts` defines validation schemas for message input and complete message records.

<br />

- `user.message.types.ts` contains the message input, repository & controller types.

<br />

- `sqlite/schema.ts` contains the SQLite table definition for message records.

<br />

- `sqlite/user.message.schema.ts` defines prepared-statement queries for listing, inserting & deleting messages.

<br />

- `sqlite/user.message.types.ts` defines the message database schema and its query types.

<br />

- `boot.ts` initializes a database using Node.js's built-in `node:sqlite` API & executes the supplied table definition.

<br />

The Supabase integration is maintained separately:

<br />

- `supabase/db.ts` creates a Supabase client after validating `SUPABASE_URL` & `SUPABASE_KEY`.

<br />

- `supabase/types.ts` provides the Supabase client type.

<br />

- `supabase/configs/.env.example` documents the required environment-variable names.

<br />

The SQLite & Supabase integrations are separate examples.

<br />

A project should use the schema and data-access approach appropriate to its experiment.

<br />

### Server

**Path:** [`server/`](server/)

<br />

The server resources provide basic configuration and Express initialization.

<br />

- `port.ts` reads & validates `PORT`, falling back to port `3000` when the value is invalid.

<br />

- `express/boot.ts` starts an Express application on the validated port.

<br />

- `configs/.env.example` provides the default port variable.

<br />

- `configs/api.rest` contains example HTTP requests for the basic server.

<br />

### Traffic Control

<br />

The traffic-control resources provide reusable rate-limiting & request-slowdown configuration.

<br />

- `rate.limit.ts` creates rate-limit and request-slowdown middleware using `express-rate-limit` + `express-slow-down`.

<br />

- `rate.limit.types.ts` defines the configuration & middleware types.

<br />

- `auth/rate.limit.middleware.ts` configures separate traffic limits for registration, login and authenticated dashboard requests.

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

The committed JWT example currently contains a weak sample value.
It is suitable only for disposable local testing & must never be used as a production secret.

<br />

The JWT development package currently loads the tracked `.env.example` files directly through its `dev` script.

<br />

Before using a real secret, change the local execution configuration to load a separate ignored `.env` file & keep that file out of source control.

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
