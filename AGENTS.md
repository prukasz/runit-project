# runIT — workspace rules

Multi-repo workspace (Windows and Linux) composed of three submodules and site docs:

| Path | Role | Local rules |
|---|---|---|
| `runit-esp/` | ESP32-S3 / ESP32 firmware (ESP-IDF v6.1), descriptors (`tools/descriptors/sync.*`) | `runit-esp/AGENTS.md` |
| `runit-app/` | Web / Electron app (VM engine, board link, UI kit) reading `runit-esp/dist/descriptors/` | `runit-app/AGENTS.md` |
| `runit-board/` | Hardware / PCB design | — |
| `docs/` | Project website | — |

Non-obvious platform/hardware pitfalls: `GOTCHAS.md` (max 15 bullets; remove an entry as soon as it is fixed).

## Workflow and git

- **Branches:** `main` is verified known-good (merged rarely). `dev` is the integration branch. Never commit directly to `main`.
- **Small testable tasks:** one task = one branch off `dev` (`feature/<name>`, `fix/<name>`, `refactor/<name>`) + one clean commit in the relevant submodule + tests in the same commit. Keep follow-up fixes to the same task in that single commit (do not commit per prompt).
- **Task checklists (`tasks/<branch-slug>.md`):** for multi-step tasks, create `tasks/<branch-slug>.md` (replace `/` with `-`, e.g. `tasks/feature-elf-loader.md`) with `- [ ]` acceptance and verification steps. Check off `- [x]` only after verification. Hooks block commits/completion while `- [ ]` items remain or while a 100% `[x]` file still exists — **delete the task file once the task is done** (history stays in git, no `archived/`).
- **Hooks enforce checks:** enable once after clone with `tools/setup-hooks.ps1` (Windows) or `tools/setup-hooks.sh` (Linux/macOS). Never bypass git hooks with `--no-verify`.
- **Everything in English:** code, comments, docs, descriptors and commit messages.

## Navigation and tools

- **Use LSP / code graph before grep (mandatory):** for C symbols, definitions, references, macro expansions and callers use `clangd` (backed by `runit-esp/build/compile_commands.json` or `build_host/compile_commands.json`); for TypeScript use the TS language server (`runit-app/tsconfig.json`). If a code graph (`graphify-out/`) exists, query it first for architecture/impact questions. Use grep only for literal strings, comments or JSON.

## Engineering rules

- **Design in progress:** firmware, descriptors and app change together in one change. No backward compatibility, legacy aliases or pre-release versioning (only `SYS_ACTIONS_FIRMWARE_VERSION` is bumped when stored frames change meaning).
- **Never guess:** when requirements, hardware behavior, registers or schemas are unclear, ask first.
- **No leftovers or double defs:** when replacing an API, macro or constant, remove the old one and update all callers in the same change. No `#define OLD NEW` aliases or commented-out dead code.
- **Docs follow code:** update stale docs in the same change; describe current state only (no history or changelogs).
- **Unit tests are FIRST** (fast, independent, repeatable, self-validating, timely): no `sleep`, `vTaskDelay`, `setTimeout` or real clocks in unit tests (`host_idle()`/`host_ms()` in C, fake timers in JS). Logic changes come with tests.
- **Short command timeouts:** run targeted suites and builds rather than blind long-running commands.
