# Repository Scripts

<br />

This directory contains utility scripts designed to simplify repository maintenance, dependency setup & project inspection.

<br />

The scripts are intentionally self-contained and focus on automating repetitive tasks without introducing unnecessary tooling dependencies.

<br />

## Available Scripts

<br />

| Script | Description |
| --- | --- |
| [`filetree.sh`](filetree.sh) | Generates a structured directory tree of a target directory. |
| [`js/setup.sh`](js/setup.sh) | Discovers JavaScript package manifests and installs their declared dependencies. |

<br />

## JavaScript Dependency Setup

<br />

The setup script automates dependency installation across the independent JavaScript and TypeScript projects.

<br />

### Usage

<br />

Run from the repository root:

<br />

```bash
./scripts/js/setup.sh
```

<br />

Preview the operations without installing anything:

<br />

```bash
./scripts/js/setup.sh --dry-run
```

<br />

Display available options:

<br />

```bash
./scripts/js/setup.sh --help
```

<br />

### Behavior

<br />

The script:

<br />

1. Discovers `package.json` files recursively under `languages/js`.

<br />

2. Excludes `node_modules` & `.git` directories.

<br />

3. Uses Node.js to parse each package manifest.

<br />

4. Detects declared dependencies across `dependencies`, `devDependencies`, `optionalDependencies` and `peerDependencies`.

<br />

5. Runs `npm install` in packages that declare dependencies.

<br />

6. Skips packages without declared dependencies.

<br />

7. Continues processing when an individual installation fails.

<br />

8. Displays a summary of discovered, processed, installed (or marked as `would install` in dry-run mode), skipped & failed packages.

<br />

### Options

<br />

| Option | Description |
| --- | --- |
| `--dry-run` | Preview installation operations without executing npm. |
| `--help`, `-h` | Display usage information. |

<br />

### Requirements

- Node.js.
- npm for actual dependency installation.

<br />

Node.js is also required in dry-run mode because it parses package manifests.

<br />

### Exit Status

<br />

| Status | Meaning |
| --- | --- |
| `0` | Setup (or dry-run) completed successfully. |
| `1` | Package installation, manifest parsing, temporary-file creation or package discovery failed. |
| `2` | Invalid arguments, missing prerequisites or invalid search directory. |

<br />

The script does not stop after an individual installation failure.

<br />

Instead, it processes the remaining packages and reports the failures in its final summary.

<br />

> [!NOTE]
>
> `npm install` may create or update package lockfiles.
>
> Review your working tree after running the script.

<br />

## Directory Tree Generator

<br />

`filetree.sh` generates a readable representation of a directory's structure.

<br />

It can be used to inspect the repository, document project organization or create a snapshot of a particular directory.

<br />

### Basic Usage

<br />

Generate a tree for the current directory:

<br />

```bash
./scripts/filetree.sh
```

<br />

Inspect a specific directory:

<br />

```bash
./scripts/filetree.sh languages/js
```

<br />

By default, the generated output is saved as `filetree.txt` inside the selected target directory.

<br />

### Options

<br />

| Option | Description |
| --- | --- |
| `-o`, `--output FILE` | Specify an output file. Use `-` to print to standard output. |
| `-L`, `--depth LEVEL` | Limit the displayed directory depth. |
| `-a`, `--all` | Include hidden files & directories. |
| `-d`, `--dirs-only` | Display directories only. |
| `--dirs-first` | List directories before files. |
| `-A`, `--ascii` | Use ASCII tree connectors. |
| `-I`, `--ignore PATTERN` | Exclude entries whose names match a shell-style pattern; paths are not matched. |
| `--no-default-excludes` | Disable the built-in exclusion list. |
| `--no-report` | Omit directory and file totals. |
| `-h`, `--help` | Display usage information. |

<br />

### Examples

Generate a tree including hidden entries:

```bash
./scripts/filetree.sh --all
```

<br />

Limit the output to three directory levels:

```bash
./scripts/filetree.sh --depth 3
```

<br />

Display directories only:

```bash
./scripts/filetree.sh --dirs-only
```

<br />

List directories before files:

```bash
./scripts/filetree.sh --dirs-first
```

<br />

Exclude log files:

```bash
./scripts/filetree.sh --ignore '*.log'
```

<br />

Use ASCII connectors:

```bash
./scripts/filetree.sh --ascii
```

<br />

Print the generated tree directly to the terminal:

```bash
./scripts/filetree.sh --output - languages/js
```

<br />

Save the output to a custom location:

```bash
./scripts/filetree.sh --output /tmp/project-tree.txt .
```

<br />

Combine multiple options:

```bash
./scripts/filetree.sh \
  --all \
  --dirs-first \
  --depth 4 \
  --ignore '*.log' \
  languages/js
```

<br />

### Default Exclusions

<br />

The script automatically excludes common generated, dependency & version-control directories, including:

<br />

- `.git`, `.svn` and `.hg`
- `node_modules`
- `dist` & `build`
- `coverage`
- `.next`, `.nuxt` and `.output`
- `.turbo` & `.cache`
- `.venv` and `__pycache__`
- `target`
- `filetree.txt`

<br />

Additional patterns can be supplied through `--ignore`.

<br />

Use `--no-default-excludes` when you need to inspect entries normally excluded by default.

<br />

### Implementation Details

<br />

The script:

<br />

- Requires Bash 3.2 or later.

<br />

- Does not depend on the external `tree` utility.

<br />

- Does not follow directory symlinks.

<br />

- Uses deterministic filename ordering.

<br />

- Supports custom output destinations.

<br />

- Replaces existing output files atomically after successful generation.

<br />

- Reports unreadable directories & returns a non-zero exit status when necessary.

<br />

## Design Principles

<br />

These utilities follow a few straightforward principles:

<br />

- **Portability:** Avoid unnecessary external dependencies.

<br />

- **Safety:** Validate arguments & handle failures explicitly.

<br />

- **Transparency:** Report what the scripts are doing and summarize their results.

<br />

- **Maintainability:** Keep each script focused on a clearly defined responsibility.

<br />

The scripts are convenience tools, not substitutes for reviewing changes, inspecting package manifests or understanding the operations being performed.