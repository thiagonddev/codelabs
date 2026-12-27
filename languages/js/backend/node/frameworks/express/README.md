# Express

<br />

This directory contains backend experiments built with Express, TypeScript & Node.js.

<br />

Each implementation explores a specific aspect of building HTTP applications, from basic server configuration to database integration and authentication.

<br />

The projects are intentionally separated so that individual concepts can be explored without requiring a single, tightly coupled application.

<br />

## Experiments

<br />

### CommonJS

<br />

| Implementation                                                              | Description                                                                          |
| --------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| [`server/basic/`](commonjs/server/basic/)                                   | Basic Express application & HTTP server initialization.                              |
| [`server/cors/`](commonjs/server/cors/)                                     | Cross-Origin Resource Sharing configuration.                                         |
| [`server/routes/`](commonjs/server/routes/)                                 | Route organization & HTTP request handling.                                          |
| [`database/sqlite/native/`](commonjs/database/sqlite/native/)               | Express with Node.js native SQLite, including offset- and cursor-based pagination.   |
| [`database/supabase/`](commonjs/database/supabase/)                         | Express integration with Supabase/PostgreSQL through the Supabase JavaScript client. |
| [`auth/jwt/bcrypt/sqlite/native/`](commonjs/auth/jwt/bcrypt/sqlite/native/) | Authentication using JWT, bcrypt & native SQLite.                                    |

<br />

Each implementation is an independent experiment and may have its own package manifest and configuration.

<br />

## Requirements

<br />

- Node.js `26.13.1` or later.
- npm.

<br />

Individual experiments may introduce additional requirements, including environment variables or an external database project.

<br />

## Getting Started

<br />

From the repository root, install the dependencies declared by the JavaScript projects:

<br />

```bash
./scripts/js/setup.sh
```

<br />

Then, from the repository root, navigate to the implementation you want to explore.

<br />

**Ex.:**

<br />

```bash
cd languages/js/backend/node/frameworks/express/commonjs/server/basic
npm run dev
```

<br />

Other implementations can be started using their own package scripts.

<br />

Always inspect the nearest `package.json` before executing an experiment.

<br />

## Architecture & Organization

<br />

The implementations are organized by the concern being explored:

<br />

- **Server:** Application initialization & HTTP server behavior.

<br />

- **Middleware:** Cross-cutting request and response processing.

<br />

- **Routes:** Endpoint organization & request handling.

<br />

- **Database:** Persistence and database integration.

<br />

- **Authentication:** Credential handling, password hashing & token-based authentication.

<br />

This organization makes it easier to compare implementations and understand how different backend concerns interact.

<br />

### Authentication Layers

<br />

The JWT, bcrypt & native SQLite authentication experiment introduces separate layers for HTTP handling, authentication logic and database access.

<br />

Each layer has a specific responsibility:

<br />

| Layer      | File             | Responsibility                                                                           |
| ---------- | ---------------- | ---------------------------------------------------------------------------------------- |
| Routes     | `routes.cts`     | Registers authentication endpoints & applies authentication middleware.                  |
| Controller | `controller.cts` | Validates incoming requests, invokes services and maps results to HTTP responses.        |
| Service    | `services.cts`   | Implements registration, login, password hashing, JWT generation & dashboard operations. |
| Repository | `repository.cts` | Encapsulates SQLite queries and user persistence.                                        |

<br />

The request flow follows this structure:

<br />

```mermaid
flowchart TD
    httpRequest[HTTP Request] --> routes[Routes]
    routes --> controller[Controller]
    controller --> service[Service]
    service --> repository[Repository]
    repository --> database[(SQLite Database)]
```

<br />

The controller handles HTTP-specific concerns, while the service layer contains the authentication workflows and the repository is responsible for data access.

<br />

This separation keeps database queries out of the controller and allows the authentication logic to evolve independently of the HTTP interface.

<br />

The experiment uses shared authentication resources for validation, JWT handling & traffic control, while keeping its own application-specific repository and service implementations.

<br />

This architecture is specific to the authentication experiment; simpler examples intentionally retain simpler structures where additional layers would introduce unnecessary complexity.

<br />

## Database Integrations

<br />

The SQLite & Supabase implementations are separate experiments built around the same author-and-message use case.

<br />

They share relevant validation schemas and input types, but each keeps its own database access code and schema setup.

<br />

The relational model separates authors from their messages:

<br />

- `authors` stores the author's username & unique email address.

<br />

- `messages` stores each message and an `author_id` reference to `authors.id`.

- Both schemas define the author-to-message relationship with `ON DELETE CASCADE`.

<br />

The SQLite table definitions & queries are maintained in [`shared/database/sqlite/configs/schema/`](../../shared/database/sqlite/configs/schema/).

<br />

The Supabase project schema is recorded in the [tracked migration](../../shared/database/supabase/configs/supabase/migrations/20261226202331_remote_schema.sql).

<br />

### SQLite Pagination

<br />

The native SQLite experiment includes two ways to paginate the messages collection.

<br />

| Strategy | Example request               | Main response metadata                                                        |
| -------- | ----------------------------- | ----------------------------------------------------------------------------- |
| Offset   | `GET /offset?page=1&limit=20` | `page`, `limit`, `totalItems`, `totalPages`, `hasNextPage`, `hasPreviousPage` |
| Cursor   | `GET /cursor?limit=20`        | `limit`, `hasNextPage`, `nextCursor`                                          |

<br />

The offset endpoint accepts `page` and `limit`.

<br />

The defaults are page `1` and limit `10`; the maximum limit is `100`.

<br />

It calculates the offset from the requested page and also retrieves the total number of messages.

<br />

A request for a page beyond the available pages returns a not-found response.

<br />

The cursor endpoint accepts an optional `cursor` ID and a `limit`.

<br />

It orders messages by ascending ID, requests one additional row to determine whether another page exists and returns at most the requested number of messages.

<br />

When another page is available, `nextCursor` is the ID of the last message returned; otherwise, it is `null`.

<br />

The SQL statements are defined in [`user.message.schema.ts`](../../shared/database/sqlite/configs/schema/user.message.schema.ts), while the request parameter schemas are in [`user.message.validation.ts`](../../shared/database/user.message.validation.ts).

<br />

The corresponding handlers & repository are kept under `commonjs/database/sqlite/native/src/pagination/`.

<br />

## Dependencies

<br />

The Express integration declares Express and its TypeScript declarations in its package manifest.

<br />

Individual experiments may declare additional dependencies closer to the implementation that requires them.

<br />

**Ex.:**

<br />

- `express` provides the HTTP application framework.

<br />

- `bcrypt` handles password hashing in authentication experiments.

<br />

- `jsonwebtoken` provides JWT creation & verification.

<br />

- Node.js `node:sqlite` provides native SQLite database access.

<br />

- `@supabase/supabase-js` provides the Supabase client used by the PostgreSQL integration.

<br />

The Node.js backend package also provides shared middleware dependencies such as `cors` & `helmet`.

<br />

The native SQLite experiments do not require a separate SQLite npm driver.

<br />

Before changing a dependency, inspect the package manifest that owns it.

<br />

## Shared Resources

<br />

Some implementations reuse modules from [`../../shared/`](../../shared/README.md).

<br />

These resources may include:

<br />

- Authentication middleware & related types.
- Database schemas, validation and types.
- Server configuration & initialization helpers.
- Rate-limiting and request-slowdown utilities.

<br />

Shared modules are optional building blocks.

<br />

Their use depends on whether they provide a meaningful benefit to the implementation being explored.

<br />

## HTTP Requests & Testing

<br />

Where available, `.rest` files provide examples of HTTP requests that can be executed manually using a compatible REST client.

<br />

Automated HTTP tests are maintained separately under [`languages/js/tests/`](../../../../tests/README.md).

<br />

The test suite uses:

<br />

- **Jest** for test execution & assertions.
- **SWC** through `@swc/jest` for TypeScript transformation.
- **Supertest** for HTTP-level application testing.

<br />

The tests focus on observable application behavior rather than implementation details.

<br />

See the [Testing Guide](../../../../tests/README.md) for setup and execution instructions.

<br />

## Configuration & Security

<br />

Some implementations rely on environment variables for server configuration, database connections or authentication.

<br />

The Supabase example reads `SUPABASE_URL` & `SUPABASE_KEY`; its template is maintained in [`shared/database/supabase/configs/.env.example`](../../shared/database/supabase/configs/.env.example).

<br />

Review each experiment's package scripts and environment templates before running it.

<br />

> [!CAUTION]
>
> These implementations are educational examples, not production-ready authentication or security solutions.
>
> Never commit real credentials or private keys.
>
> Use local environment files for actual secrets & keep them out of version control.
>
> The JWT development example currently loads a tracked `.env.example` file containing a disposable sample secret.
>
> Do not put a real secret in that file; change the local execution configuration to load a separate ignored environment file before using real credentials.
