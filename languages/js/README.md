# JavaScript & TypeScript

<br />

This directory contains the JavaScript and TypeScript experiments, backend implementations, shared tooling & automated tests developed throughout the repository.

<br />

Rather than being a single application, it brings together independent projects and focused experiments that explore different aspects of the JavaScript ecosystem.

<br />

## Requirements

<br />

- Node.js `26.13.1` or later
- npm

<br />

The minimum Node.js version follows the `engines.node` requirement declared in the package manifests.

<br />

## Getting Started

<br />

From the repository root, preview & run the dependency setup script:

<br />

```bash
./scripts/js/setup.sh --dry-run
./scripts/js/setup.sh
```

<br />

The first command previews the packages that would be processed, while the second installs dependencies in packages that declare them.

<br />

The script recursively discovers `package.json` files under this directory, skips packages without declared dependencies & reports individual failures in its final summary.

<br />

See [Scripts](../../scripts/README.md) for more information about its behavior and options.

<br />

After installing dependencies, navigate to this directory:

<br />

```bash
cd languages/js
```

<br />

Unless stated otherwise, the npm commands documented below should be executed from `languages/js`.

<br />

## Directory Structure

<br />

| Directory / File                          | Description                                                                   |
| ----------------------------------------- | ----------------------------------------------------------------------------- |
| [`backend/node/`](backend/node/README.md) | Node.js runtime concepts, Express implementations & shared backend resources. |
| [`tests/`](tests/README.md)               | Automated tests, Jest configuration and Supertest integrations.               |
| [`package.json`](package.json)            | Root package manifest, Zod runtime dependency and shared development tooling. |
| [`tsconfig.json`](tsconfig.json)          | Shared TypeScript compiler configuration.                                     |
| [`jest.config.ts`](jest.config.ts)        | Jest configuration, transformation, resolution & coverage.                    |
| [`jest.resolver.ts`](jest.resolver.ts)    | Custom module resolver for CommonJS TypeScript experiments.                   |
| [`.swcrc`](.swcrc)                        | SWC transformation configuration.                                             |
| [`eslint.config.ts`](eslint.config.ts)    | ESLint flat configuration.                                                    |
| [`.fallowrc.json`](.fallowrc.json)        | Fallow configuration for dead-code analysis.                                  |
| [`.syncpackrc.json`](.syncpackrc.json)    | Syncpack configuration for dependency consistency.                            |
| [`.husky/`](.husky/)                      | Git hooks for staged-file processing and commit-message validation.           |

<br />

Individual experiments may contain their own package manifests, lockfiles & configuration files.

<br />

## Dependency Management

<br />

This directory is not configured as a single npm workspace.

<br />

Instead, the root `package.json` provides shared development tooling and the Zod runtime dependency, while individual projects declare additional dependencies in their own manifests.

<br />

This keeps each experiment responsible for its own dependencies and allows implementations to evolve independently without imposing unnecessary requirements on unrelated projects.

<br />

The root package manifest provides shared tooling, including:

<br />

- Jest & Jest's TypeScript transformation through SWC;
- TypeScript and Node.js/Jest type definitions;
- `tsx` for TypeScript execution;
- Fallow for dead-code analysis;
- Syncpack for dependency consistency;
- ESLint & Prettier for code-quality checks and formatting;
- Husky, lint-staged, Commitizen and Commitlint for Git workflow automation.

<br />

When adding a dependency, prefer declaring it in the package that actually owns & uses it.

<br />

## TypeScript

<br />

The shared TypeScript configuration uses Node.js-aware module semantics.

<br />

| Option             | Value      |
| ------------------ | ---------- |
| `target`           | `ES2025`   |
| `module`           | `NodeNext` |
| `moduleResolution` | `NodeNext` |
| `strict`           | `true`     |
| `noEmit`           | `true`     |
| `isolatedModules`  | `true`     |
| `esModuleInterop`  | `true`     |

<br />

The configuration is intentionally strict and does not generate JavaScript output.

<br />

Run the type checker from `languages/js`:

<br />

```bash
npm run typecheck
```

<br />

Individual experiments may provide additional compiler configurations when their requirements differ.

<br />

## Testing

<br />

The test suite uses Jest with `@swc/jest` to transform TypeScript test files.

<br />

The custom resolver handles the repository's CommonJS TypeScript source convention, allowing relative `.cjs` specifiers to resolve to their corresponding `.cts` files when appropriate.

<br />

Run the following commands from `languages/js`:

<br />

```bash
npm test
npm run test:watch
npm run test:coverage
```

<br />

See the [Testing Guide](tests/README.md) for the test organization, transformation pipeline and module-resolution behavior.

<br />

## Code Quality & Git Workflow

<br />

The root package also provides tools for formatting, lint configuration checks and standardizing the Git workflow.

<br />

| Tool                  | Purpose                                                       |
| --------------------- | ------------------------------------------------------------- |
| ESLint                | Staged JavaScript linting & ESLint configuration checks.      |
| Prettier              | Formatting source files, configuration and documentation.     |
| Husky                 | Managing Git hooks.                                           |
| lint-staged           | Running configured checks against staged files.               |
| Commitizen (`cz-git`) | Assisting with Conventional Commit messages.                  |
| Commitlint            | Validating commit messages against the configured convention. |

<br />

Useful commands:

<br />

```bash
npm run format
npm run format:check
npm run lint:config
npm run lint:fix
npm run commit
```

<br />

The current `lint:config` and `lint:fix` scripts target `eslint.config.ts`; they are not repository-wide lint commands.

<br />

The pre-commit hook runs lint-staged, which applies ESLint + Prettier to staged JavaScript files and Prettier to the configured TypeScript, JSON, Markdown & other supported files.

<br />

The commit-msg hook runs Commitlint to validate the commit message.

<br />

## Development Utilities

<br />

The root package also includes Fallow for identifying dead code and Syncpack for keeping dependency declarations consistent.

<br />

### Fallow

<br />

Run dead-code analysis from `languages/js`:

<br />

```bash
npm run fallow:dead
```

<br />

Fallow analyzes the configured workspaces to identify unused dependencies, exports, files & other dead-code findings.

<br />

Its behavior and enabled rules are maintained in [`.fallowrc.json`](.fallowrc.json).

<br />

### Syncpack

<br />

Run dependency consistency checks & formatting:

<br />

```bash
npm run sync:lint
npm run sync:format
npm run sync:fix
```

<br />

Syncpack helps keep dependency declarations consistent across the independent JavaScript projects.

<br />

These tools complement each other & help maintain the repository as its experiments grow.
