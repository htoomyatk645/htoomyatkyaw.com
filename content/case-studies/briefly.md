---
title: Briefly
tagline: A podcast app that plays the best 5 to 15 minutes of an episode in the host's own voice, from first research to the App Store.
year: 2026
tags: Product design, UX research, Brand
role: Co-founder. Product and UI/UX design lead, user research, brand
timeline: Mar 2026 to now. Launched Dec 9, 2026
team: 3 co-founders, plus AI coding agents
platform: iOS and Android (React Native)
instagram: https://www.instagram.com/brieflyhq_/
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

My design calls are on the record. I designed screens in Figma first, then had agents build them, compared the build against my frame, and wrote the corrections. The examples below come from my own design logs between May and November 2026.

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
- **Liquid glass and gradients everywhere.** When a profile redesign came back glossy, I sent it back: a few frosted buttons at most, and almost no gradients. The design system decides, not the trend.
- **A Google search behind the Artifacts button.** It was quick to build, but it sent people out of the app to a result that was often wrong. It was replaced by the real list of what the episode mentions.
- **An eleven-step onboarding tour.** I cut it to seven steps that read like a text thread, after watching people lose track of it. The full teardown is in [The tour that talks like a text thread](/blog/one-screen-one-decision).

## Calls I made, and why

- **The player, May.** I designed the player in Figma myself and gave it four actions next to the artwork: Shop for products mentioned in the episode, Save to the library, playback speed from 0.5x to 2x, and audio output. When the first build drifted from my frame, I listed every misalignment and had it rebuilt against the Figma node instead of accepting "close enough".
- **Jump Right In, May to July.** The honeycomb grid on Home is the one place Briefly is allowed to be new. I modelled it on the Apple Watch app grid: it pans in every direction and tiles grow as they near the centre. Testing it myself, I found the cover art was off-centre, the spacing between tiles was uneven, and zooming into a show didn't start playing it. I sent it back three times. Then I removed the visible circular border and the coloured selection ring, so the focused tile is marked only by a deeper shadow.
- **Light mode as its own theme, July.** I rejected light mode as an inverted dark mode. It got its own surfaces and ink, and every colour on screen had to trace back to cover art or to the locked palette.
- **A mini player that gets out of the way, July.** I researched how music and podcast apps handle the mini player, then sketched a small notch that stays tucked away while people browse and opens with one tap.
- **One pill for the whole app, July.** Topic pills had drifted into several styles. I replaced them with one system in three variants: segment, filter and tag. It has no gradients and no brand colour, and a subtle shadow so it works in both themes.
- **Artifacts, August.** The first version of the Artifacts button took a keyword from the transcript and opened a Google search. I redesigned it to list the actual articles, papers, products and links mentioned in the episode, each savable to the library. I priced the options and checked the legal side before choosing the simplest build.
- **The show page, November.** I had eight different prototypes made and a mix-and-match board, then assembled my own version. It has shelves (Start here, New briefs, Most played), an Episodes tab, an Artifacts tab and host cards for shows with more than one host. The hero is a blurred version of the show's own cover art, and it snaps into a compact header as you scroll. I cut the episode counts, the release cadence and the numbers on the tabs, because none of them helped anyone decide what to play.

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
- 2,600+ followers on [Instagram](https://www.instagram.com/brieflyhq_/) and about 1.5 million views across our posts, all organic.
- Get it on [iPhone](https://apps.apple.com/us/app/briefly-all-things-podcasts/id6801266106) or [Android](https://play.google.com/store/apps/details?id=net.briefly.app), or visit [getbriefly.co](https://getbriefly.co).

:::learned What I learned
Pick the one thing your product will not do, and say it out loud early. And most good design work is removal: the tour got better every time I cut something that taught nothing.
:::
