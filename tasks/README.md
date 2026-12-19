# Active tasks

Optional per-branch task checklists for multi-step work (keeps progress across sessions without context rot).

- **File name:** `tasks/<branch-slug>.md` (replace `/` with `-`, e.g. branch `feature/elf-loader` → `tasks/feature-elf-loader.md`).
- **Format:** short goal + `- [ ]` checklist including verification steps (`tests/host/run.py`, `idf.ps1 build`, `npm run shot`, etc.).
- **Completion:** check off `- [x]` only after verifying each item. Once every item is `[x]` and the task is done, **delete the task file** (history stays in git; no `archived/` clutter).
