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

| Implementation                                                              | Description                                                |
| --------------------------------------------------------------------------- | ---------------------------------------------------------- |
| [`server/basic/`](commonjs/server/basic/)                                   | Basic Express application & HTTP server initialization.    |
| [`server/cors/`](commonjs/server/cors/)                                     | Cross-Origin Resource Sharing configuration.               |
| [`server/routes/`](commonjs/server/routes/)                                 | Route organization & HTTP request handling.                |
| [`database/sqlite/native/`](commonjs/database/sqlite/native/)               | Express application integrated with Node.js native SQLite. |
| [`auth/jwt/bcrypt/sqlite/native/`](commonjs/auth/jwt/bcrypt/sqlite/native/) | Authentication using JWT, bcrypt & native SQLite.          |

<br />

Each implementation is an independent experiment and may have its own package manifest and configuration.

<br />

## Requirements

<br />

- Node.js `26.13.1` or later.
- npm.

<br />

Individual experiments may introduce additional requirements.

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

Review each experiment's package scripts & environment templates before running it.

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
