# KSBSA Mobile App — Agent Instructions

Before changing anything in this folder, read `.agents/skills/ksbsa-mobile-app/SKILL.md` and the reference files it links (`references/design-system.md`, `screens.md`, `sheets-and-shell.md`, `quiz-module.md`, `downloads-accounts.md`, `qa-checklist.md`). They are the app's complete, portable design and engineering rules.

## Non-negotiables

- Work only inside this app folder (the standalone Vite + React app root, `apps/consumer/web/` in the shared workspace). Never edit the web portal `src/`/`worker/` or the sibling `../../admin/` app from a main-app task. All references must stay relative — no absolute drive paths.
- Follow the constitution in `SKILL.md`: clean interfaces, clean near-white/dark canvas, one grey tile shade (`--tile #F6F7F9` light / `#171A20` dark), one accent (`--blue #004AAD` / `#2F6FE0`), `--blue-tint` for state only, ink icons (colour only for real state), `ICON_SIZE = 20` / `ICON_STROKE = 2.2`, rounded and soft edges applied universally (pill/circle controls, soft radius scale), 20px gutter + 14px row inset with barely-visible dividers, no tautologies / fillers / eyebrows, back = previous page, 4-tab bar (Home, Library, Quizzes, Profile — Past Questions comes from Home), 5-question exam pages, profile is the student account with inline settings (Appearance: System / Light / Dark A / Dark B — System and Dark A are our own; Dark B is the admin desk's dark palette).
- Use the real tokens from `src/design/tokens.css` — never a literal placeholder hex from a brief, never a new "close" grey.
- **Living rules (compulsory, every detail):** as soon as you learn anything new — a user correction, rejection, preference, even a passing remark — write it into `.agents/skills/ksbsa-mobile-app/` (principles in `SKILL.md` / `references/design-system.md`; every micro-value, label, string, threshold, key and rejected idea in `references/detail-register.md`; plus `DESIGN.md` / `README.md` when behaviour or facts change), bump the skill version and add a `Rules changelog` line **before** finishing. The six themes in the skill are examples, not the list — no detail is too small to record. A task is not done until the rules files are up to date.

## Commands

```bash
# from this folder (the app root)
npm install        # deps declared in package.json
npm run dev        # http://127.0.0.1:5174
npm run typecheck
npm run build
```
