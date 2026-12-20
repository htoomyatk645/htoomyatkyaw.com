---
title: Briefly
tagline: A podcast app that plays the best 5 to 15 minutes of an episode in the host's own voice, from first research to the App Store.
year: 2026
tags: Product design, UX research, Brand
role: Co-founder. Product and UI/UX design lead, user research, brand
timeline: Mar 2026 to now. Launched Dec 9, 2026
team: 3 co-founders, plus AI coding agents
platform: iOS and Android (React Native)
---
## In short

- **The problem:** great podcast ideas are buried inside two and three hour episodes, and people listen while their hands and eyes are busy.
- **What we built:** Briefly finds the moments worth hearing and plays them as short, real audio clips called briefs, with the full episode one tap away.
- **My part:** I lead product and UI/UX design, ran the user research and interviews, wrote the brand system, and run organic growth.
- **Outcome:** launched on the App Store on December 9, 2026. 50 beta users across iOS and Android, 140 downloads since launch, and 2,600+ Instagram followers with about 1.5 million views across our posts.

## Who did what

Briefly is built by three co-founders: Mudasir, Avi and me. Most of the code was written by AI coding agents working from written rules, with every change reviewed by a person. This page is about my part.

- **Mine:** the product and interaction design of every screen, the user research and beta interviews, the design spec and the design rulings the agents follow, the brand book, and Instagram.
- **Shared:** the AI pipeline that finds briefs and the recommendation engine, which I co-built.

## The problem

People listen to podcasts while they commute, cook or drive. The best ideas in an episode are often a few minutes long, but they sit inside hours of conversation, and finding them means scrubbing through audio you can't see.

Most tools that shorten podcasts turn them into text or into an AI voice reading a summary. A summary asks you to trust that the tool understood the speaker, and a synthetic voice loses the person. When I tried AI-voiced recaps myself, they felt creepy.

## Research

During the beta I recruited and interviewed our 50 testers across iOS and Android, and watched people use the app while thinking aloud. Three things shaped the product:

- People wanted the real voice. The pause before an answer and the laugh are part of why they listen.
- Hands and eyes are busy when people listen, so any step that needs reading or precise tapping gets skipped.
- People didn't need a new kind of interface. Anything unfamiliar slowed them down, so the new idea had to live inside patterns they already knew.

:::decision The line we wouldn't cross
Briefly never changes what people said. We clip real audio and never rewrite or re-voice it. That one rule settled a lot of design debates before they started.
:::

## Options I rejected

- **Written summaries.** Fast to build, but they ask for the one kind of attention listeners don't have, and they lose the voice.
- **AI-voiced recaps.** Expensive to run, and a robotic voice undercuts the trust that real audio builds. We pivoted away early.
- **A novel, gesture-heavy interface.** I kept the interface deliberately familiar, so the newness lives in the audio and not in learning the app. I wrote about this in [Wrapping the new in the familiar](/blog/wrapping-the-new-in-the-familiar).
- **An eleven-step onboarding tour.** I cut it to seven steps that read like a text thread, after watching people lose track of it. The full teardown is in [The tour that talks like a text thread](/blog/one-screen-one-decision).

## Design, from first build to launch

:::canvas Home, June to October
frame: June: first build | /media/briefly/s1-home-dark.jpg | 390:844
text: The first build used placeholder tiles, a warm charcoal dark mode and a serif display face. It worked, but people couldn't tell at a glance what was playable.
note: pink | Placeholder monogram tiles made every show look the same.
frame: August: design pass | /media/briefly/s2-home-dark.jpg | 390:844
text: In August dark mode moved to pure black with iOS greys, real cover art replaced the placeholders, and colour was rationed by job: coral acts, cyan follows, purple points the way.
note: yellow | Rule: the brand gradient never fills a button. Since August there are zero gradient-filled controls.
frame: October: launch build | /media/briefly/s3-home-dark.jpg | 390:844
text: The launch build after a 43-finding UI review. The Hive grid on Home uses real artwork everywhere, and brand colour stays out of headings.
note: green | 846 commits and 117 tracked design issues between June and October.
pin: 50,30 | The Hive: the honeycomb discovery grid.
frame: The player | /media/briefly/s3-now-dark.jpg | 390:844
text: The player is built for busy hands: large touch targets of at least 44pt, CarPlay support, and the full episode one tap away.
note: cyan | Every interaction gives clear feedback, so people know what is playing and why.
:::

## Accessibility by default

Designing for people who are distracted, tired or in noisy places made the app better for everyone. Touch targets are at least 44pt, motion runs on interruptible springs, and the tab bar is solid instead of translucent after it read too dark over artwork in light mode.

## Working with AI agents

I direct the coding agents and review their work. The system is simple: every design decision is written down as a numbered ruling, every issue has a check that defines "done" before any code is written, and an agent never grades its own work. A script, a second agent or a person closes every issue. The [Making of Briefly](/making-of-briefly) guide shows the rules, the tech stack and every screen at each stage.

## Brand guidelines

I wrote The Briefly Look, the brand book that covers voice, logo, colour, type, icons and imagery. Its first edition called Briefly a summary product. Edition 2.0 rewrote the language once the product became real audio: "brief" instead of "summary", "in the host's own voice" instead of "AI-generated".

:::phones The full brand book, with the palette, type and logo rules, is at [The Briefly Look](/the-briefly-look).
/media/briefly/s3-discover-light.jpg | Discover, light mode: coral acts, cyan follows.
/media/briefly/s3-show-light.jpg | A show page: real cover art, brand colour only on actions.
/media/briefly/s3-library-dark.jpg | Library, dark mode: pure black with iOS greys.
:::

## Outcome

- Launched on the App Store on December 9, 2026.
- 50 beta users across iOS and Android before launch, and 140 downloads since.
- 2,600+ Instagram followers and about 1.5 million views across our posts, all organic.

:::learned What I learned
Pick the one thing your product will not do, and say it out loud early. And most good design work is removal: the tour got better every time I cut something that taught nothing.
:::
