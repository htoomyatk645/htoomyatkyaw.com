---
title: Directing the build, not just the design
date: 2026-12-16
category: design-process
summary: Most of Briefly's code was written by AI agents. Here is how I kept the product looking like the thing I designed.
---
Most of Briefly's code was written by AI coding agents. People sometimes hear that and assume the design took care of itself. It was closer to the opposite. When something else writes the code, the design has to be written down precisely enough that it survives being built by someone who wasn't in the room.

:::anim /media/journal/directing-the-build-not-just-the-design.html 16:9
Figma on the left, the build on the right. Every gap gets a ruling until the two match.
:::

## Figma first, then the build, then the gap

My loop started in Figma. I designed the screen myself, the player in May for example, with its four actions beside the artwork: Shop, Save, playback speed and audio output. Then an agent built it, and I put the two side by side.

The first player build had the structure right and the details wrong. Icons floated over the title instead of lining up with the artwork. Spacing drifted. I didn't accept "close enough". I listed each misalignment and had it rebuilt against the exact Figma frame, with the Figma and Mobbin connections open so the agent could check its own work against the source.

## From prompts to rulings

Early on I wrote long prompts. I'd describe how an interaction should feel, sometimes in the voice of designers I admire, to push for a level of polish. That helped, but prompts are one-off. The same question would come back a week later in a different screen.

So the prompts turned into rulings. Every design decision got written down once as a numbered rule: the gradient never fills a button, touch targets are at least 44pt, brand colour stays out of headings. A ruling doesn't need to be argued again. An agent working on Settings in October follows the same rule as the one that worked on Home in July.

## Done means something specific

Two habits did more for quality than anything else.

- **Every issue defines "done" before any code is written.** "Fix the mini player" isn't an issue. "The mini player hides behind a small notch while browsing and opens with one tap" is.
- **An agent never grades its own work.** A script, a second agent or I close every issue. Between June and October that came to 117 tracked design issues and 846 commits.

## What I took from it

Working with agents made me a better designer, because it removed my favourite excuse. When a build came back wrong, it was almost always because I hadn't said what right was. Writing it down was the design work.
