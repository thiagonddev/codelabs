# Testing

<br />

This directory contains automated tests for the JavaScript & Node.js experiments.

<br />

The current testing setup combines Jest, SWC, TypeScript and Supertest to provide a consistent environment for testing TypeScript implementations and HTTP applications.

<br />

## Technology Stack

<br />

| Technology                                      | Responsibility                                 |
| ----------------------------------------------- | ---------------------------------------------- |
| [Jest](https://jestjs.io/)                      | Test runner, assertions & coverage reporting.  |
| [SWC](https://swc.rs/)                          | TypeScript transformation through `@swc/jest`. |
| [TypeScript](https://www.typescriptlang.org/)   | Static type checking.                          |
| [Supertest](https://github.com/ladjs/supertest) | HTTP-level testing of application instances.   |
| [Node.js](https://nodejs.org/)                  | Test execution environment.                    |

<br />

## Getting Started

<br />

From the repository root, install dependencies:

<br />

```bash
./scripts/js/setup.sh
```

<br />

Then navigate to `languages/js`:

<br />

```bash
cd languages/js
```

<br />

Run the test suite:

<br />

```bash
npm test
```

<br />

## Available Commands

<br />

Execute these commands from `languages/js`:

<br />

| Command                 | Description                                           |
| ----------------------- | ----------------------------------------------------- |
| `npm test`              | Runs the complete Jest test suite.                    |
| `npm run test:watch`    | Runs Jest in watch mode.                              |
| `npm run test:coverage` | Executes tests & generates coverage reports.          |
| `npm run typecheck`     | Runs the TypeScript compiler without emitting output. |

<br />

Coverage reports are generated under `tests/jest/coverage`.

<br />

The configured reporters include terminal summaries, HTML and JSON output.

<br />

## Test Organization

<br />

Tests are organized according to the implementation they exercise.

<br />

```text
tests/
└── jest/
    └── backend/
        └── supertest/
            └── frameworks/
                └── express/
                    ├── server/
                    │   ├── basic/
                    │   └── routes/
                    └── database/
                        └── sqlite/
                            └── native/
```

<br />

The current suite includes tests for:

<br />

| Area                 | Focus                                        |
| -------------------- | -------------------------------------------- |
| Express basic server | Basic application behavior & HTTP responses. |
| Express routes       | Route handling and request behavior.         |
| Native SQLite        | Database-backed HTTP endpoints.              |

<br />

Supertest allows requests to be sent directly to application instances, avoiding the need to manage a separate running server for each test.

<br />

## Dependency Ownership

<br />

Testing dependencies are distributed according to their responsibilities.

<br />

The root `languages/js/package.json` declares Jest, SWC, TypeScript and their supporting development dependencies.

<br />

Supertest and its type declarations are declared separately in:

<br />

[`tests/jest/backend/supertest/package.json`](jest/backend/supertest/package.json).

<br />

This keeps HTTP-testing dependencies close to the test area that uses them.

<br />

## Jest Configuration

<br />

The Jest configuration is maintained in:

<br />

- [`jest.config.ts`](../jest.config.ts)
- [`.swcrc`](../.swcrc)
- [`jest.resolver.ts`](../jest.resolver.ts)

<br />

### TypeScript Transformation

<br />

The test suite uses `@swc/jest` to transform TypeScript files before Jest executes them.

<br />

The Jest configuration applies the transform to:

<br />

- `.ts`
- `.cts`

<br />

SWC is configured through `.swcrc`.

<br />

Its current configuration:

<br />

- Parses TypeScript syntax.
- Disables TSX parsing.
- Targets ES2024.
- Generates source maps.
- Transforms modules to CommonJS.

<br />

Type checking is handled separately by the TypeScript compiler.

<br />

This separation keeps the transformation pipeline lightweight without making SWC responsible for TypeScript's semantic type checking.

<br />

### Custom Module Resolver

<br />

The repository includes a custom Jest resolver to support its CommonJS TypeScript experiments.

<br />

The source/runtime extension convention is:

<br />

| Purpose                 | Extension |
| ----------------------- | --------- |
| TypeScript source       | `.cts`    |
| CommonJS runtime import | `.cjs`    |

<br />

For example, a TypeScript source file may import another module using its runtime extension:

<br />

```ts
import { something } from './module.cjs';
```

<br />

However, the corresponding source file may be:

<br />

```text
module.cts
```

<br />

The custom resolver bridges this difference during Jest execution.

<br />

Its behavior is deliberately narrow:

<br />

1. Checks whether the request is relative (`./` or `../`).

<br />

2. Checks whether the importing file's directory is inside Jest's configured `rootDir`.

<br />

3. Excludes importing files located inside `node_modules`.

<br />

4. Checks whether the request ends in `.cjs`.

<br />

5. Looks for the corresponding `.cts` source file relative to the importing file's directory.

<br />

6. Uses that source file when it exists.

<br />

7. Delegates all other requests to Jest's default resolver.

<br />

This preserves the `.cjs` import convention while allowing Jest to execute the corresponding TypeScript source.

<br />

The resolver does not globally rewrite module specifiers or alter normal package resolution. Its `rootDir` check applies to the importing file's directory; it does not separately constrain the resolved `.cts` target to remain inside `rootDir`.

<br />

## Writing Tests

<br />

When adding tests, follow these principles:

<br />

- Organize tests according to the implementation they cover.

<br />

- Prefer descriptive test names that communicate the expected behavior.

<br />

- Test observable behavior rather than internal implementation details.

<br />

- Use Supertest for HTTP application testing.

<br />

- Keep test-specific dependencies within the appropriate package boundary.

<br />

- Avoid introducing unnecessary mocks when the real implementation can be exercised safely.

<br />

A test should explain what the implementation is expected to do and provide confidence that it continues to behave that way.

<br />

## Troubleshooting

### Jest cannot resolve a `.cjs` import

<br />

Check the following:

<br />

1. Confirm that the corresponding `.cts` source file exists.

<br />

2. Confirm that the import is relative.

<br />

3. Confirm that the importing file's directory is inside Jest's configured `rootDir` and is not inside `node_modules`.

<br />

4. Confirm that the custom resolver is configured in `jest.config.ts`.

<br />

After changing resolver or transformation configuration, clear Jest's cache:

<br />

```bash
npx jest --clearCache
```

<br />

Then rerun the affected test.

<br />

### TypeScript errors

<br />

Run the type checker from `languages/js`:

<br />

```bash
npm run typecheck
```

<br />

Remember that SWC transforms TypeScript but does not replace semantic type checking.
