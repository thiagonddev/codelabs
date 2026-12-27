# Node.js

<br />

> Exploring Node.js, backend development and the technologies that bring them together.

<br />

This directory contains focused experiments exploring Node.js fundamentals, backend frameworks, integrations & reusable resources.

<br />

The objective is to understand how things work by implementing them, experimenting with different approaches and examining the trade-offs behind technical decisions.

<br />

## Explore

<br />

| Directory                                             | Description                                                                                                       |
| ----------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| [`concepts/`](concepts/)                              | Node.js fundamentals, native APIs, CommonJS & backend concepts.                                                   |
| [`frameworks/express/`](frameworks/express/README.md) | Express applications, middleware, routing, SQLite pagination, Supabase/PostgreSQL integration and authentication. |
| [`shared/`](shared/README.md)                         | Reusable backend types, schemas, middleware & utilities.                                                          |

<br />

Each experiment is independent and may have its own dependencies, package manifest, configuration and execution commands.

<br />

## Requirements

<br />

- Node.js `26.13.1` or later.
- npm.

<br />

The minimum Node.js version follows the `engines.node` requirement in this directory's `package.json`.

<br />

## Dependency Management

<br />

Dependencies are intentionally distributed across package boundaries.

<br />

The Node.js backend package provides shared dependencies such as:

<br />

| Package       | Purpose                                   |
| ------------- | ----------------------------------------- |
| `cors`        | Cross-Origin Resource Sharing middleware. |
| `helmet`      | HTTP security headers.                    |
| `@types/cors` | TypeScript declarations for CORS.         |
| `@types/node` | TypeScript declarations for Node.js APIs. |

<br />

Framework integrations and individual experiments may declare their own dependencies.

<br />

Ex.:

<br />

> The Express integration declares Express, while authentication experiments may declare additional packages such as `bcrypt` and `jsonwebtoken`.

<br />

The shared backend resources also declare dependencies for traffic limiting & slowdown middleware.

<br />

Zod is declared by the root JavaScript package and is used by shared validation schemas.

<br />

The native SQLite examples use Node.js's built-in `node:sqlite` API rather than an external SQLite driver.

<br />

From the repository root, install dependencies throughout the JavaScript projects with:

<br />

```bash
./scripts/js/setup.sh
```

<br />

See the [JavaScript & TypeScript guide](../../README.md) for details about dependency ownership and TypeScript configuration.

<br />

## Concepts

<br />

The `concepts/` directory explores Node.js without requiring a framework for every implementation.

<br />

Current areas of exploration include:

<br />

- **HTTP:** Creating servers and handling requests using native Node.js APIs.
- **Routing:** Understanding request paths and HTTP routing.
- **Operating System:** Exploring system information through `node:os`.
- **SQLite:** Working with the native `node:sqlite` API.
- **Supabase:** Exploring integration with the Supabase JavaScript client.

<br />

These examples provide a foundation for understanding the runtime and the abstractions built on top of it.

<br />

## Frameworks

<br />

The [`frameworks/express/`](frameworks/express/README.md) directory explores backend development using Express.

<br />

Its implementations cover:

<br />

- Application & server initialization.
- Middleware configuration, including CORS and security headers.
- HTTP routing.
- Native SQLite integration, including offset-based & cursor-based pagination.
- Supabase/PostgreSQL integration through the Supabase JavaScript client.
- Authentication using password hashing and JWT.

<br />

Each implementation focuses on a particular concern rather than combining everything into one application.

<br />

## Shared Resources

<br />

The [`shared/`](shared/README.md) directory contains reusable building blocks for backend experiments.

<br />

These include authentication middleware and types, Zod validation schemas, database initialization and schemas, SQLite and Supabase integrations, server configuration & traffic-control utilities such as rate limiting and request slowdown.

<br />

Shared resources are intended to reduce duplication where reuse makes sense, not to force every experiment into the same architecture.

<br />

An experiment can retain its own implementation when doing so makes the underlying concept easier to understand.

<br />

## TypeScript & Module Systems

<br />

The shared TypeScript configuration uses Node.js-aware module semantics:

<br />

- `module: "NodeNext"`
- `moduleResolution: "NodeNext"`
- `strict: true`
- `noEmit: true`

<br />

The experiments also explore CommonJS & ECMAScript module interoperability.

<br />

In particular, CommonJS TypeScript implementations use `.cts` source files and corresponding `.cjs` runtime import specifiers where appropriate.

<br />

This follows Node.js module-resolution conventions while allowing TypeScript source files to be tested through the JavaScript directory's custom Jest resolver.

<br />

For the complete configuration & testing details, see the [JavaScript & TypeScript guide](../../README.md) and [Testing Guide](../../tests/README.md).

<br />

## Running an Experiment

<br />

Most runnable examples provide a local `dev` script.

To run one:

1. Navigate to the experiment's directory.
2. Inspect its `package.json`.
3. Confirm that its dependencies have been installed.
4. Configure any required environment variables or external services.
5. Execute the command provided by its package scripts.

<br />

For example, from the repository root:

<br />

```bash
cd languages/js/backend/node/frameworks/express/commonjs/server/basic
npm run dev
```

<br />

Commands should be executed from the directory containing the relevant package manifest.

<br />

Do not assume that a command or environment file used by one experiment applies to another.

<br />

## Security & Scope

<br />

Authentication, password hashing, JWT & database examples are educational experiments.

<br />

They are intended to explore concepts, implementation techniques and architectural decisions — not to represent complete, production-ready systems.

<br />

Never commit real credentials, access tokens or private configuration.

<br />

Treat tracked `.env.example` files as templates containing disposable sample values.

<br />

Keep actual secrets in local, ignored environment files, and check each experiment's `dev` script to see which environment files it loads.
