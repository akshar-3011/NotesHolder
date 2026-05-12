## Repo status

This repository currently has no source files or configuration committed (no README, manifest files, or source folders were found). The instructions below are written to help an AI coding agent quickly bootstrap and then operate productively once the repo is populated.

## What to do first (automatic discovery)
- Look for language/project manifests in this order: `package.json`, `pyproject.toml`, `requirements.txt`, `Pipfile`, `setup.py`, `go.mod`, `pom.xml`, `build.gradle`, `Cargo.toml`. If any are present, infer the language/toolchain and run the standard install/test commands for that ecosystem.
- Fallback checks: `src/`, `cmd/`, `app/`, `main.go`, `server.js`, `Dockerfile`, `Makefile`, `.github/workflows/`, `tests/`, `pytest.ini`.
- If no manifests or sources exist, open an interactive question to the maintainer asking for the project type and preferred build/test commands before making changes.

## How to run builds & tests (detect & run)
- Node: run `npm ci` (or `pnpm install`/`yarn install` if a lockfile or workspace indicates it), then `npm test` if `test` script exists.
- Python: create a venv, `pip install -r requirements.txt` or `pip install .` if a setup/pyproject exists, then `pytest -q` if `tests/` or `pytest.ini` present.
- Go: `go test ./...` in repo root if `go.mod` present.
- Java/Maven: `mvn -q -DskipTests=false test` if `pom.xml` present.
- If a `Makefile` exists, run `make help` then the sensible `make test` or `make build` targets.

Run tests and linters when present and report back PASS/FAIL. If a build step fails due to missing secrets or environment, report the exact failing command and error output and avoid committing credentials.

## Project-specific conventions to look for (examples)
- Configuration-over-code: look for `config/*.yaml`, `settings.py`, or `env.example` files that indicate runtime configuration is externalized.
- Service layout: prefer `src/` or `cmd/<service>/` for entrypoints. If you find `cmd/` (Go-style) or `services/` (polyrepo-style), treat directories as separate deployable services.
- Tests: some repos put tests next to modules (`module/test_*.py`) or under `tests/`. Use the repository's pattern when creating new tests.

## Making edits (rules for safe, minimal changes)
- Preserve existing style and folder layout. Do not reformat large files or rename directories without explicit instruction.
- Small, focused commits only. Each PR should include a short description and a single logical change (fix, feature, test).
- Run the repository's tests and linters locally (or via CI) for any change. If CI config exists under `.github/workflows/`, prefer using the same commands the workflow uses.

## Integration and external dependencies
- If CI references external services (Secrets, Docker registries, cloud providers) in `.github/workflows/*` or `deploy/*`, do not change workflow secrets or hardcode credentials—ask the maintainer.
- For external APIs, prefer creating mocks or fixtures under `tests/fixtures` and update the test suite accordingly.

## If you create or update this file
- Merge and preserve any existing instructions. If you detect a previously committed `.github/copilot-instructions.md`, keep its concrete examples and only add missing discovery steps.

## When stuck or repo is empty
- Ask the maintainer for: project language, build/test commands, any required environment variables or secrets, and the preferred branch/PR workflow.

---
If you'd like, I can (a) tailor this file to a specific language or framework once you add source files, or (b) create an initial README and sample CI workflow to help bootstrap the project. Which should I do next?
