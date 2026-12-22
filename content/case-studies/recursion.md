---
title: Recursion
tagline: A study app that turns lecture slides into flashcards and schedules the review, so what you learn in class is still there at the exam.
year: 2026
tags: Product design, Brand, Cognitive science
role: Product and brand designer
timeline: 2026, four days
announceLabel: Launch note
announce: I developed and shipped Recursion in four days.
team: Solo, with Claude as the deck builder
platform: iPhone, iPad and Mac
---
## In short

- **The problem:** students re-read slides because making good flashcards takes longer than the lecture did, and they review on the wrong days.
- **What I designed:** send your lecture slides, Claude builds a deck of cards and diagrams, and Recursion schedules each card with a spaced-repetition model (FSRS) so you review it just before you would forget it.
- **My part:** the product flow, every screen across iPhone, iPad and Mac in two versions, the brand system, and the splash motion.
- **Where it is:** shipped after four days of development.

## The problem

Re-reading feels productive but barely helps memory. Two of the most reliable findings in learning science are that pulling an answer out of memory (active recall) beats looking at it again, and that spacing reviews out beats cramming. Flashcards do both, but only if someone makes them, and making good cards from a 40-slide lecture is an evening of work.

So the job was never "another flashcard app". It was to remove the two costs that stop students from studying the way the research says works: writing the cards, and deciding when to review them.

:::decision The product in one line
Bring the material you already have. Recursion does the rest: Claude writes the cards, and the schedule decides what is due today.
:::

## How it works

1. **Send lecture slides.** Students give Claude the material they already use.
2. **Create a deck.** Claude builds cards, and keeps the slide's diagram with the answer, through Recursion's MCP connection.
3. **Review on schedule.** FSRS orders the cards, and one daily reminder supports a routine.

## Research: patterns worth borrowing

Before drawing anything I collected screens from shipped iOS apps on Mobbin, grouped by the Recursion flow each one informs. I borrowed structure and interaction, never visuals.

- **Splash and welcome:** a wordmark on a solid brand colour, one promise, one sentence, one button. Welcome shows once.
- **Sign in:** one dominant Apple button in a bottom sheet with a plain legal line.
- **Daily reminder:** a pre-permission screen with a time chip, and "Set later" always visible, so asking for notifications never feels like a trap.
- **Review:** a counter at the top, one large card, undo at the bottom left, and tap-to-reveal inside the card.
- **Today:** one "Daily review" hero with a single Start action, and a compact streak that stays calm, not gamified.

:::image /media/recursion/mobbin-review.jpg
The review references: Quizlet's counter and single card, its tilted exit for rating feedback, and Deepstash's tap-to-reveal.
:::

## Wireframes

I started with conceptual layouts for each device, one job per device: daily review on iPhone, visual cards on iPad, and the deck library on Mac.

:::canvas From wireframe to v2
frame: Wireframes | /media/recursion/wireframes.jpg | 878:702
text: Conceptual layouts: iPhone for the daily review, iPad for visual cards, Mac for the deck library. Native, focused and uncluttered.
note: yellow | One device, one job. The Mac is where decks get organised, the phone is where they get reviewed.
frame: v1 onboarding | /media/recursion/v1-onboarding.jpg | 3000:833
text: v1 onboarding, eight screens: static launch screen, splash, welcome, Sign in with Apple, how it works, create a class, connect Claude, and a daily reminder.
note: pink | v1 only offered Sign in with Apple. v2 adds Google, so students without an Apple account aren't locked out.
frame: v1 Today | /media/recursion/v1-today.jpg | 402:874
text: v1 put the number first: 24 cards due today, with the time it will take, and one Start review button.
pin: 50,27 | One number, one estimate, one action.
frame: v1 Review | /media/recursion/v1-answer.jpg | 402:874
text: v1 review: the question, the answer, a short explanation, and four ratings that show the next interval from FSRS.
note: cyan | The slide diagram was only a placeholder box here. In v2 it became the real slide.
pin: 50,92 | Again, Hard, Good, Easy, each with its next review time.
frame: v2 splash | /media/recursion/splash.html | 402:874
text: The v2 splash, "Cognitive Unfold", coded from my Figma motion spec. The three bands unfold one after another, the R locks in, then the wordmark wipes in from the left. 1.3 seconds in total.
note: cyan | No tagline, sound or progress bar, and it never holds an app that is ready. With reduced motion on, the finished lockup shows at once.
frame: v2 Today | /media/recursion/v2-today.jpg | 402:874
text: v2 greets you by name, shows sync status and a quiet week of streak dots, and turns decks into cards with the real slide thumbnail.
note: green | The streak became seven small dots instead of a flame and a count. Calm, not gamified.
frame: v2 Review | /media/recursion/v2-answer.jpg | 402:874
text: v2 puts the actual slide diagram inside the answer, with a caption, and makes the rating buttons filled and easier to hit.
pin: 50,52 | The real slide, so the card connects back to the lecture.
:::

## Options I rejected

- **A tagline on the splash screen.** The splash shows only the mark and wordmark. The promise lives on the welcome screen, which is shown once.
- **Gamified streaks.** Flames and counters punish a missed day. A row of seven dots shows the habit without the guilt.
- **Asking for notifications cold.** The system prompt only appears after a screen that explains the reminder, with "Set later" one tap away.
- **Gradients behind study content.** Gradients are for brand moments. Cards and reading surfaces stay solid so nothing competes with the text.
- **A single Quiz screen.** v1 had one Quiz tab. v2 splits it into multiple choice and true or false, because they test different kinds of recall.

## Progress you can see

:::phones
/media/recursion/v2-splash.jpg | The Cognitive Unfold splash: the mark unfolds in 1.3 seconds, then the wordmark is revealed.
/media/recursion/v2-progress.jpg | v2 Progress, including the memory map of what is strong and what is fading.
:::

## Brand guidelines

I built the Recursion brand system in Figma: mark, type, colour, gradients, logo assets, voice and usage rules.

:::anim /media/recursion/splash.html 16:9
The "Cognitive Unfold" splash, coded from my Figma motion spec: the three bands unfold one after another, the R locks in, then the wordmark wipes in from the left. 1.3 seconds in total.
:::

:::canvas Recursion brand system
frame: Identity | /media/recursion/brand-identity.jpg | 878:614
text: "Learn it. Keep it." Intelligent recall for the way you study.
frame: The Loop R | /media/recursion/brand-logo.jpg | 878:614
text: The mark is an R built from stacked bands: repeated learning, connected knowledge, forward progress. Primary, Cobalt, Reverse and Outline versions.
frame: Typography | /media/recursion/brand-type.jpg | 878:614
text: Sora for distinctive brand geometry, Manrope for comfortable reading, and IBM Plex Mono for study data like due counts and streaks.
frame: Colour | /media/recursion/brand-color.jpg | 878:614
text: Cobalt Recall: vivid blue, deep ink and a crisp white foundation. Calm, not clinical.
frame: Gradients | /media/recursion/brand-gradients.jpg | 878:614
text: Four gradients for brand moments only. Green and amber are reserved for study feedback.
note: yellow | Semantic colour means one thing: how well you remembered.
frame: Voice | /media/recursion/brand-voice.jpg | 878:702
text: Clear, reassuring, intelligent, never preachy. A personal study companion, not another productivity platform.
:::

:::image /media/recursion/motion.jpg
Motion identity, Cognitive Unfold: the bands unfold with a 90 ms stagger, the wordmark follows with a masked reveal, and people who prefer reduced motion see the final lockup straight away.
:::

:::learned What I learned
The science told me what to build: recall and spacing. The interface's job was to get out of the way of both, so most of my decisions were about removing steps between a student and their next card.
:::

## Full brand book

:::book /the-recursion-look | /media/looks/recursion.jpg | The Recursion Look
Ten folders to pull out, from the logo to the motion spec, and a deck that quizzes you on the brand.
:::
