# 02 — Feature Specification

## Navigation
Primary mobile navigation:
1. Home
2. Learn
3. Games
4. Explore
5. Profile

On desktop, use a left sidebar or top navigation while keeping the same information architecture.

## A. Onboarding
**Purpose:** understand the learner's starting point and set a realistic goal.

Flow:
1. Welcome to Bloomingo.
2. Choose: "I am completely new", "I know some Pinyin", "I have studied Chinese before".
3. Optional short placement quiz for returning learners.
4. Choose daily study goal: 5, 10 or 15 minutes.
5. Choose learning motivation (travel, study, work, culture or personal interest).
6. Create a local demo profile or sign in if authentication exists.

Requirements:
- Allow skipping optional questions.
- Do not lock beginners out of the foundations.
- Explain that placement is an estimate, not a formal proficiency certificate.

## B. Beginner Foundations
A dedicated "Start from zero" area with four sections:

### B1. Pinyin Studio
- Initials (声母): show pinyin, audio, mouth-position hint and example syllables.
- Finals (韵母): simple, compound and nasal finals.
- Syllable combinations: combine initials and finals where valid.
- Tones (声调): first, second, third, fourth and neutral tone.
- Tone pairs and short listening discrimination drills.
- Explain tone changes such as 一 and 不 in context in later lessons.
- Do not imply every theoretical initial-final combination is a valid syllable.

### B2. Numbers
- Numbers 0–10, 11–99, hundreds, thousands and larger units progressively.
- Listening and number recognition.
- Dates, age, phone numbers, prices and time as practical follow-up topics.
- Explain 两 versus 二 in appropriate contexts.

### B3. First Hanzi
- Basic strokes and stroke direction.
- Stroke order demonstrations.
- Beginner-friendly radicals/components.
- First high-frequency characters and simple compounds.
- Character, Pinyin, meaning, audio and example sentence shown together.

### B4. Survival Chinese
- Greetings, introductions, thanks, apologies, classroom phrases and asking for help.
- Short dialogue with audio and comprehension check.

## C. Guided Learning Path
- Display units as a journey/map.
- Each unit has learning objectives, lessons, review and a checkpoint.
- Unlock the next unit after completing required lessons and meeting a suggested mastery threshold.
- Allow review of unlocked content at any time.
- Show estimated study time, not guaranteed completion time.
- Keep a "Continue learning" action on Home.

## D. Lesson Player
Lesson types:
- Learn: concise explanation and examples.
- Listen: identify a sound, word or sentence.
- Match: pair Hanzi, Pinyin and meaning.
- Speak: record and compare, only when microphone feature is available.
- Read: understand a phrase, dialogue or short passage.
- Write: trace or reproduce a character, when writing canvas is available.
- Review: retrieval practice from previously learned content.

Lesson flow:
1. State the objective.
2. Present a small amount of new material.
3. Give a worked example.
4. Ask the learner to retrieve or apply it.
5. Give specific feedback.
6. Summarize and record progress.

## E. Vocabulary Library
- Search by Hanzi, Pinyin or Vietnamese meaning.
- Filter by level, topic and saved words.
- Each entry: simplified Hanzi, optional traditional form, Pinyin with tone marks, word class, Vietnamese meaning, audio reference, example and translation, level/source tag.
- Save difficult words.
- Add words to spaced review.
- Avoid showing unsupported or unreviewed translations as authoritative.

## F. Practice Skills
- Listening: sound/word/sentence recognition.
- Speaking: guided repetition and recording; automated scoring only if a real speech service is integrated.
- Reading: phrases, dialogues and graded passages.
- Writing: stroke order, tracing and character recall.
- Grammar: pattern explanation, examples and sentence construction.

## G. Games
See `04_GAMES_AND_REWARDS.md`. Games should reinforce content already introduced or clearly teach the target before testing it.

## H. Explore
- Themed destinations: Beijing, Shanghai, Xi'an, Chengdu, Guangzhou and other locations.
- Each destination contains short culture cards, useful phrases and a quiz.
- Clearly label cultural facts and avoid stereotypes.
- Treat the map as an educational journey, not a claim that a learner has physically visited a place.

## I. Mascot and rewards
- One original Bloomingo mascot (suggested: a small flower-inspired cat or other friendly creature).
- Mascot reacts to learning milestones and offers optional encouragement.
- Earn XP for lessons, reviews and games.
- Collect non-pay-to-win cosmetic items and habitat decorations.
- No loss of progress for missing a day.

## J. Progress dashboard
Show:
- Current path and level.
- Lessons completed.
- Skills practiced.
- Words learned and words due for review.
- Weekly learning minutes.
- Accuracy trend, with small sample-size caveat.
- Next recommended action.
- Allow learners to reset practice data only after confirmation.

## K. Profile and settings
- Display name and avatar.
- Daily goal.
- Interface language.
- Simplified/traditional character preference (traditional support may be later release).
- Sound and animation controls.
- Privacy and data controls.
