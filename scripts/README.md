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
| [`git/rebase.sh`](git/rebase.sh) | Safely rebases selected local branches onto a chosen base branch. |
| [`js/setup.sh`](js/setup.sh) | Discovers JavaScript package manifests & installs their declared dependencies. |

<br />

## JavaScript Dependency Setup

<br />

The setup script automates dependency installation across the independent JavaScript & TypeScript projects.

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

4. Detects declared dependencies across `dependencies`, `devDependencies`, `optionalDependencies` & `peerDependencies`.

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

<br />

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

Instead, it processes the remaining packages & reports the failures in its final summary.

<br />

> [!NOTE]
>
> `npm install` may create or update package lockfiles.
>
> Review your working tree after running the script.

<br />

## Git Branch Rebase

<br />

`git/rebase.sh` automates rebasing local branches onto a selected base branch.

<br />

It supports branch filtering, upstream synchronization, unpublished commit preservation, optional pushing & recovery mechanisms.

<br />

By default, the script processes all local branches except the selected base branch.

<br />

### Basic Usage

<br />

From the repository root, preview the rebase operations:

<br />

```bash
./scripts/git/rebase.sh --dry-run
```

<br />

Execute the rebase operations:

<br />

```bash
./scripts/git/rebase.sh
```

<br />

The default target is `origin/master`.

<br />

The script fetches the selected remote before evaluating the branches.

<br />

### Branch Selection

<br />

By default, all local branches except the base branch are considered.

<br />

Use `--pattern` to restrict processing to specific branch names or groups:

<br />

```bash
./scripts/git/rebase.sh --pattern 'feature/*'
```

<br />

Multiple patterns can be supplied:

<br />

```bash
./scripts/git/rebase.sh \
  --pattern 'feature/*' \
  --pattern 'bugfix/*'
```

<br />

### Target Remote & Base Branch

<br />

The remote and base branch can be customized:

<br />

```bash
./scripts/git/rebase.sh \
  --remote upstream \
  --base main
```

<br />

By default, the script uses the selected remote's base branch.

<br />

Use `--local-base` to rebase onto a local branch instead:

<br />

```bash
./scripts/git/rebase.sh --local-base --base main
```

<br />

### Unpublished Commits

<br />

The script distinguishes between published commits & local-only commits.

<br />

When a branch has a configured upstream, its published history is rebased onto the selected base before its local-only commits are replayed.

<br />

By default, local-only commits are preserved locally.

<br />

Use `--skip-unpushed` to exclude branches containing local-only commits or branches whose upstream status cannot be verified:

<br />

```bash
./scripts/git/rebase.sh --skip-unpushed --dry-run
```

<br />

This option is useful when only branches without unpublished commits should be processed.

<br />

### Optional Push

<br />

The script never pushes changes by default.

<br />

Use `--push` to explicitly enable pushing the rebased published history to each branch's configured upstream:

<br />

```bash
./scripts/git/rebase.sh --push
```

<br />

The push operation:

<br />

- Uses `--force-with-lease` to protect against unexpected remote changes.

<br />

- Pushes only the rebased published history.

<br />

- Keeps local-only commits out of the push.

<br />

- Preserves the local-only commits locally after the published history is updated.

<br />

Combining `--push` & `--skip-unpushed` restricts pushing to branches without local-only commits.

<br />

A push requires a verifiable upstream. Branches without one are not pushed.

<br />

> [!CAUTION]
>
> Rebasing rewrites commit history.
>
> Review the dry-run output before executing operations, especially when working with branches shared by other contributors.
>
> Only use `--push` when updating the corresponding remote branch is intentional.

<br />

### Options

<br />

| Option | Description |
| --- | --- |
| `-r`, `--remote NAME` | Select the remote providing the base branch (_default_: `origin`). |
| `-b`, `--base NAME` | Select the base branch (_default_: `master`). |
| `--local-base` | Use the local base branch instead of the remote-tracking branch. |
| `-p`, `--pattern GLOB` | Include branches matching a Bash glob pattern. Can be repeated. |
| `--skip-unpushed` | Skip branches with local-only commits or unverifiable upstream status. |
| `--push` | Push rebased published history to configured upstreams. |
| `-n`, `--dry-run` | Fetch & display the plan without rebasing or pushing. |
| `-y`, `--yes` | Skip the final confirmation prompt. |
| `-h`, `--help` | Display usage information. |

<br />

### Safety & Recovery

<br />

The script includes several safeguards:

<br />

- Skips branches with uncommitted changes or Git operations already in progress.

<br />

- Skips divergent local & upstream histories for manual reconciliation.

<br />

- Uses temporary worktrees when necessary to avoid interfering with other checked-out branches.

<br />

- Aborts failed rebases instead of leaving branches in an incomplete rebase state.

<br />

- Creates recovery references before rewriting local branch history.

<br />

- Uses atomic reference updates to avoid overwriting branches that change during processing.

<br />

- Uses explicit force-with-lease protection when pushing.

<br />

The final summary reports successfully rebased, skipped, failed & partially completed operations.

<br />

Recovery references are retained when an operation cannot safely complete cleanup, allowing the affected history to be inspected or recovered.

<br />

### Requirements

<br />

- Bash `4.3` or later.

<br />

- Git with support for `git rebase --rebase-merges`.

<br />

- A valid Git working tree.

<br />

- The selected remote must exist and be fetchable, including when using `--local-base`.

<br />

The script fetches remote references before processing branches.

<br />

A dry run does not perform rebases or pushes, but it still fetches the selected remote.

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
| `-I`, `--ignore PATTERN`, `--exclude PATTERN` | Exclude entries whose names match a shell-style pattern; paths are not matched. |
| `--no-default-excludes` | Disable the built-in exclusion list. |
| `--no-report` | Omit directory & file totals. |
| `-h`, `--help` | Display usage information. |

<br />

### Examples

<br />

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

- `.git`, `.svn` & `.hg`
- `node_modules`
- `dist` & `build`
- `coverage`
- `.next`, `.nuxt` & `.output`
- `.turbo`, `.cache` and `.parcel-cache`
- `.vite` & `.svelte-kit`
- `.venv` and `venv`
- `__pycache__`
- `.pytest_cache`, `.mypy_cache` & `.ruff_cache`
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

- Requires Bash `3.2` or later.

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