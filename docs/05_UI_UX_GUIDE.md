# 05 — UI/UX and Visual Guide

## Brand personality
Bloomingo should feel cheerful, encouraging, calm and curious. Avoid a childish interface that makes older learners feel excluded.

## Visual direction
- Soft pastel palette with clear contrast.
- Warm cream background, gentle pink, mint, lavender and sky-blue accents.
- Rounded cards and friendly illustrations.
- Subtle flower/garden motifs used sparingly.
- Clear typography; prioritize readability over decoration.
- Use motion for feedback and delight, with reduced-motion support.

## Suggested design tokens
Treat these as starting values and validate contrast:
- Background: `#FFF9F2`
- Surface: `#FFFFFF`
- Primary: `#E89AB8`
- Secondary: `#A9DCCB`
- Accent: `#AFA4E8`
- Text: `#34313A`
- Muted text: `#716B78`
- Success: `#4D9B78`
- Warning: `#D99A42`

Do not use pale pastel text on pale backgrounds. Body text must remain high contrast.

## Mascot
Suggested concept: a small, original flower-inspired companion creature. It can wear seasonal accessories and react to milestones. Do not imitate a recognizable copyrighted character or existing app mascot.

## Core screens
1. Welcome/onboarding.
2. Home dashboard: continue learning, daily goal, mascot and quick actions.
3. Learning journey: staged path with locked/unlocked states.
4. Foundations hub: Pinyin, tones, numbers and first Hanzi.
5. Lesson player: one task at a time, progress indicator and clear feedback.
6. Games hub: game cards with learning objective and estimated duration.
7. Vocabulary detail: Hanzi, Pinyin, meaning, audio and examples.
8. Explore map: cultural destinations and themed learning activities.
9. Profile/progress: achievements, weekly activity and settings.

## UX requirements
- Mobile-first layout; support narrow screens.
- Primary actions should be visually obvious.
- Avoid overcrowded home screens.
- Keep a consistent back-navigation pattern.
- Use progress labels alongside color.
- Provide captions/text alternatives for audio where practical.
- Provide keyboard navigation and visible focus.
- Support reduced motion.
- Confirm destructive actions such as resetting progress.
- Use friendly, specific feedback (e.g. explain the tone or grammar point).

## Example home hierarchy
1. Greeting and mascot.
2. Continue learning card.
3. Daily mission progress.
4. Current learning journey.
5. Quick practice: Pinyin, numbers, vocabulary.
6. Recommended game.
7. Weekly progress.
