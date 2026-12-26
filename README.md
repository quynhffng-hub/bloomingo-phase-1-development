# Bloomingo — Project Documentation

**Tagline:** Learn Chinese, Bloom Every Day  
**Product:** Responsive web app for learning Mandarin Chinese from absolute beginner to advanced.  
**Primary audience:** Vietnamese-speaking learners; content explanations initially in Vietnamese.  
**Product principle:** Teach in small, structured steps; practice immediately; reward consistency without making rewards more important than learning.

## What is included
- `CLAUDE.md`: persistent instructions for Claude Code.
- `docs/01_PRODUCT_OVERVIEW.md`: product vision, audience, differentiators.
- `docs/02_FEATURE_SPEC.md`: detailed feature requirements and user flows.
- `docs/03_CURRICULUM.md`: beginner-to-advanced learning roadmap.
- `docs/04_GAMES_AND_REWARDS.md`: mini-game rules and progression.
- `docs/05_UI_UX_GUIDE.md`: visual system and screen guidance.
- `docs/06_TECHNICAL_SPEC.md`: suggested architecture, data model, implementation plan.
- `docs/07_ACCEPTANCE_TESTS.md`: definition of done and QA checklist.
- `docs/08_CONTENT_GUIDELINES.md`: content quality, language and audio rules.
- `data/hsk1_sample.json`: sample lesson vocabulary data.
- `data/pinyin_initials_finals.json`: starter Pinyin reference data.
- `data/numbers_zh_vi.json`: beginner number data.
- `PROJECT_STATUS.md`: project status template.

## Important scope note
Chinese does not use an alphabet in the same way Vietnamese or English does. Bloomingo's beginner "alphabet" section should teach **Pinyin initials (声母), finals (韵母), and tones (声调)**, then introduce Hanzi (汉字), strokes and radicals. Use simplified Chinese by default, with traditional characters as an optional future setting.

## Recommended build sequence
1. Build app shell, navigation and design tokens.
2. Build onboarding and beginner foundations: Pinyin, tones, numbers and first characters.
3. Build learning path, lesson player and progress tracking.
4. Add vocabulary review and flashcards.
5. Add mini-games and rewards.
6. Add listening, speaking, reading and writing practice.
7. Add cultural exploration and advanced levels.
8. Add accounts, cloud sync and AI features only after core learning flows work.

## How to use with Claude
1. Put this folder at the root of the project.
2. Start Claude Code in that folder.
3. Ask Claude to read `CLAUDE.md` and only the documentation needed for the current task.
4. Build one module at a time. Do not ask it to implement the entire product in one prompt.
