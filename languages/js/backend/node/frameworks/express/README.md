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
| [`server/routes/`](commonjs/server/routes/)                                 | Route organization and HTTP request handling.              |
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

Then, from the repository root, navigate to the implementation you want to explore. For example:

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

## Dependencies

<br />

The Express integration declares Express and its TypeScript declarations in its package manifest.

<br />

Individual experiments may declare additional dependencies closer to the implementation that requires them.

<br />

For example:

<br />

- `express` provides the HTTP application framework.

<br />

- `bcrypt` handles password hashing in authentication experiments.

<br />

- `jsonwebtoken` provides JWT creation and verification.

<br />

- Node.js `node:sqlite` provides native SQLite database access.

<br />

The Node.js backend package also provides shared middleware dependencies such as `cors` and `helmet`.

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
- Server configuration and initialization helpers.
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

- **Jest** for test execution and assertions.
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
