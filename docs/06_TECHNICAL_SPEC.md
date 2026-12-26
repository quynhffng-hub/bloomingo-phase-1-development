# 06 — Technical Specification

## 1. Implementation strategy
Build a web MVP first. Choose a simple, maintainable stack and avoid premature infrastructure.

Suggested stack:
- Frontend: React + TypeScript.
- Build tool: Vite or an equivalent modern framework.
- Styling: CSS modules, Tailwind or an existing consistent styling system.
- Routing: lightweight client-side router.
- Validation: Zod or equivalent schema validation.
- Initial persistence: localStorage or IndexedDB through a repository abstraction.
- Later backend: Supabase or another managed backend for authentication and cloud data.
- Audio: licensed/recorded audio assets or a vetted text-to-speech provider; do not assume browser speech synthesis gives reliable Mandarin teaching audio.

Claude should inspect the existing repository before choosing or changing the stack.

## 2. Suggested folder structure
```text
src/
  app/
    App.tsx
    routes.tsx
  components/
    Button/
    Card/
    Progress/
    AudioPlayer/
    Lesson/
  features/
    onboarding/
    foundations/
      pinyin/
      tones/
      numbers/
      hanzi/
    learning-path/
    vocabulary/
    practice/
    games/
    explore/
    profile/
  data/
    pinyin/
    vocabulary/
    curriculum/
    games/
  services/
    progress/
    audio/
    review/
  hooks/
  styles/
  types/
  utils/
public/
  audio/
  images/
```

## 3. Core data entities

### LearnerProfile
- id
- displayName
- interfaceLanguage
- dailyGoalMinutes
- currentStage
- createdAt
- preferences

### CurriculumUnit
- id
- stageId
- title
- description
- order
- prerequisiteUnitIds
- lessonIds

### Lesson
- id
- unitId
- title
- objective
- lessonType
- contentItemIds
- estimatedMinutes
- requiredActivities

### VocabularyItem
- id
- simplified
- traditional (optional)
- pinyin
- meaningVi
- partOfSpeech (optional)
- exampleZh
- examplePinyin
- exampleVi
- audioPath (optional)
- level
- tags

### LearningProgress
- learnerId
- lessonId
- status
- attempts
- bestScore
- lastPracticedAt
- completedAt

### ReviewItem
- learnerId
- contentItemId
- dueAt
- interval
- ease or confidence
- lastResult

### GameSession
- id
- learnerId
- gameId
- score
- durationSeconds
- contentIds
- completedAt

### Reward
- id
- learnerId
- rewardType
- amount
- reason
- createdAt

## 4. Data and content rules
- Keep learning content in data files, separate from UI.
- Validate data on load.
- Use stable IDs.
- Store Pinyin with tone marks consistently.
- Keep audio paths optional until actual audio assets exist.
- Track source and review status for production content.
- Do not store API secrets in frontend code.
- Avoid sending personal learner data to third-party AI services without clear consent.

## 5. Progress logic
- Lesson completion should be based on required activities, not merely opening a screen.
- Store attempts and latest/best scores.
- Use a simple review schedule initially (for example, next day, then several days later, adjusted by answer quality).
- Keep the review scheduler replaceable.
- XP is separate from mastery and should not determine language proficiency.

## 6. Privacy and security
- MVP may use local-only demo profiles.
- Clearly explain what is stored locally.
- If accounts/cloud sync are added, use secure authentication and server-side authorization.
- Do not collect unnecessary personal information.
- Microphone access must be opt-in and clearly explained.
- Provide data deletion/reset controls.
- Never expose private API keys in the browser bundle.

## 7. Suggested implementation milestones
Milestone 1: project shell, responsive layout, navigation, design tokens.
Milestone 2: onboarding and local learner profile.
Milestone 3: Pinyin, tones, numbers and first Hanzi modules.
Milestone 4: curriculum map, lesson player and progress.
Milestone 5: vocabulary library and review.
Milestone 6: first three mini-games.
Milestone 7: profile, dashboard and polish.
Milestone 8: audio, writing canvas and later backend integrations.
