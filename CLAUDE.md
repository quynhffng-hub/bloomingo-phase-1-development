# CLAUDE.md — Bloomingo

## Project mission
Build Bloomingo, a friendly, game-based Mandarin Chinese learning web app for Vietnamese-speaking learners, from absolute beginner to advanced.

## Source of truth
- Product scope: `docs/01_PRODUCT_OVERVIEW.md`
- Features and user flows: `docs/02_FEATURE_SPEC.md`
- Curriculum: `docs/03_CURRICULUM.md`
- Games and reward rules: `docs/04_GAMES_AND_REWARDS.md`
- UI and design: `docs/05_UI_UX_GUIDE.md`
- Architecture and data: `docs/06_TECHNICAL_SPEC.md`
- Acceptance criteria: `docs/07_ACCEPTANCE_TESTS.md`
- Content standards: `docs/08_CONTENT_GUIDELINES.md`
- Current progress: `PROJECT_STATUS.md`

Read only the files relevant to the task. Do not repeatedly reread all documentation.

## Required working rules
1. Before coding, inspect the existing project structure and identify the relevant files.
2. Implement one module at a time; do not rewrite unrelated working modules.
3. Reuse existing components, styles, utilities and data structures.
4. Do not create duplicate components or competing design systems.
5. Keep UI, learning content and business logic separated.
6. Use typed, validated data structures where practical.
7. Do not fabricate Chinese pronunciations, translations, HSK labels or example sentences. Flag uncertain content for review.
8. Every visible control must work. If a feature is not implemented, show a clear disabled/coming-soon state rather than a fake interaction.
9. Make layouts responsive and accessible: keyboard support, visible focus, sufficient contrast, readable type.
10. Include loading, empty, error and success states.
11. Add or update tests for important learning logic and progress calculations.
12. After each task, report briefly: files changed, features completed, tests run, known issues and next step.
13. Update `PROJECT_STATUS.md` after completing a module.
14. Keep explanations concise. Do not dump large unchanged files into chat.
15. Ask a question only when a missing decision blocks implementation; otherwise choose a sensible, documented default.

## Efficiency rules
(Complements the rules above; reuse and file-scope rules are already covered by rule 3 and the "Read only the files relevant" note.)
- Read `PROJECT_STATUS.md` before starting each task.
- Do not scan or reread the whole source tree either — open only the source files the request directly touches.
- Do not re-verify completed features unless the current change affects them.
- Batch related changes into a single implementation pass.
- Run only the tests needed for the change.
- After each task, update `PROJECT_STATUS.md` with a short entry, not a long report.

## Technical defaults
- Build a responsive web app first.
- Prefer TypeScript and reusable components.
- Keep curriculum content in structured JSON or TypeScript data files, not hardcoded into page components.
- Keep progress data behind a repository/service layer so local storage can later be replaced by a backend.
- Start with local demo data and local persistence. Do not claim cloud sync or AI speech assessment unless actually integrated.
- Keep API keys and secrets out of client code and source control.

## Definition of done
A module is done only when its main flow works end-to-end, responsive states are checked, data is validated, key edge cases are handled, and acceptance criteria in `docs/07_ACCEPTANCE_TESTS.md` are met.
