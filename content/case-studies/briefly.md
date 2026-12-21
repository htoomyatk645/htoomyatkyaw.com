---
title: Briefly
tagline: A podcast app that plays the best 5 to 15 minutes of an episode in the host's own voice, from first research to the App Store and CarPlay.
year: 2026
tags: Product design, Interaction design, UX research, CarPlay, Brand
role: Co-founder. Product and interaction design lead, user research, brand
timeline: Mar 2026 to now. Launched Dec 9, 2026
team: 3 co-founders, plus AI coding agents
platform: iOS, CarPlay and Android (React Native)
instagram: https://www.instagram.com/brieflyhq_/
---
## The app today

:::phones Light mode, from the live app in December 2026. Every screen on this page is real, with real shows.
/media/briefly-final/light-home.jpg | Home: the Hive grid of followed shows, then Resume.
/media/briefly-final/light-player.jpg | The player: one decision, keep listening or move on.
/media/briefly-final/light-show.jpg | A show page, tinted with the show's own cover art.
/media/briefly-final/light-artifacts.jpg | Artifacts: what the episode mentions, with a real link.
:::

## In short

- **The problem:** great podcast ideas are buried inside two and three hour episodes, and people listen while their hands and eyes are busy.
- **What we built:** Briefly finds the moments worth hearing and plays them as short, real audio clips called briefs, with the full episode one tap away. It works on iPhone, in the car with Apple CarPlay, and on Android.
- **My part:** I'm the product and interaction designer. I designed every screen and its motion, ran the user research and beta interviews, designed the CarPlay experience, wrote the brand system, and run organic growth.
- **Outcome:** launched on the App Store on December 9, 2026. 50 beta users across iOS and Android, 140 downloads since launch, and 2,600+ Instagram followers with about 1.5 million views across our posts.

## What beta listeners say

:::quotes From the reviews on [getbriefly.co](https://getbriefly.co), written by our beta listeners. Names, photos and star ratings as they appear there.
Mary | Beta listener | 4.5 | /media/briefly-final/reviews/mary.jpg | Briefly helps me stay up to date and learn more from cool podcasts especially when I'm too busy to listen to a full episode
Pransh | Beta listener | 5 | /media/briefly-final/reviews/pransh.jpg | Helps me find podcasts I like easily and finds recommendations fast and accurately.
William | Beta listener | 4.5 | /media/briefly-final/reviews/william.jpg | It does a good job of personalizing podcasts for me!
AH | Beta listener | 5 | /media/briefly-final/reviews/ah.jpg | Gets me the info I want, quick and on point.
Vaishali | Beta listener | 5 | /media/briefly-final/reviews/vaishali.jpg | It is great way to stay up … with today current events, socio- economic developments, as well as new age technologies in a brief … manner
Zakaria | Beta listener | 5 | /media/briefly-final/reviews/zakaria.jpg | It has every podcast I need
:::

Mary's line is the brief I designed for: people who are too busy for the full episode. Pransh and William are talking about the recommendations, which I reworked after I found the feed felt the same every week. Vaishali and Zakaria point at range: current events, tech and the shows people already follow, all in one place.

## How I design

I study Cognitive and Brain Science, and three ideas from it run through every Briefly screen.

- **Attention is borrowed.** People listen while they drive, cook or commute. A screen has to work with the attention that's left over, and in the car it has to work at a glance.
- **Working memory is small.** Each screen gets one decision. On the player it's "keep listening, or move on?" Everything else is quieter than that choice.
- **Prediction builds trust.** Familiar patterns and clear feedback mean people always know what just happened and what happens next. The newness lives in the audio, not in learning the app.

AI coding agents wrote most of Briefly's code. The design judgment was mine: I set the rules, reviewed every build against my design, and sent it back when it was wrong. The tabs below show those calls, with the reason for each.

## Design decisions

:::tabs Briefly design decisions
== Research | cyan
### How I learn from people

During the beta I recruited and interviewed our 50 testers across iOS and Android. My main method is a think-aloud session: I hand someone the app, ask them to say what they're thinking as they use it, and don't answer their questions until the end. The questions they ask me are the most useful part, because each one marks a spot where the design didn't explain itself.

Three findings shaped the product:

- **People wanted the real voice.** The pause before an answer and the laugh are part of why they listen. That ruled out AI-voiced recaps.
- **Hands and eyes are busy.** Any step that needs reading or precise tapping gets skipped, so controls are large and the main actions work by feel.
- **Nothing new to learn.** Anything unfamiliar slowed people down, so the one new idea had to live inside patterns they already knew.

:::decision The line we wouldn't cross
Briefly never changes what people said. We clip real audio and never rewrite or re-voice it. That one rule settled a lot of design debates before they started.
:::

### One tester, one feature

A tester told me he liked to listen to one show at a time, but swiping to skip a brief kept throwing him into a different show. He'd swipe up out of muscle memory. Before any code was written, I asked for a plan, then designed the answer myself: press and hold the show's name under the cover to lock in to that show. It's in the Interaction tab.

### Research before pixels

Before I design a pattern Briefly hasn't used before, I collect how shipped apps solve it on Mobbin, then have several versions prototyped and pick or combine. The show page had eight prototypes, the context sheet three, and the Home Screen widgets a set for both iPhone and Android before I chose one.

:::phones
/media/briefly-final/light-discover.jpg | Discover: Brief of the Week, then topics that adapt to what you play.
/media/briefly-final/light-library.jpg | Library: saved briefs grouped by show, with what each brief mentions.
:::

== Interaction | yellow
### The Hive: tap to listen

The honeycomb grid on Home is the one place Briefly is allowed to be new. I modelled it on the Apple Watch app grid: it pans in every direction and tiles grow as they near the centre. Testing it myself, I found the art was off-centre and the spacing uneven, and sent it back three times. I removed the border and the coloured ring, so the focused tile is marked only by a deeper shadow.

The first tap transition zoomed the cover to full screen, and I rejected it. My spec: the surroundings fade, the cover travels to where it belongs on the player, and the controls are already there when it lands, with one haptic on the tap. It shipped as a 0.3 second slide, down from about 0.9 seconds that looked like loading. The app also starts fetching the moment your finger touches the tile. More in [The one place Briefly is allowed to be new](/blog/the-one-place-briefly-is-allowed-to-be-new).

### Lock in to a show

This came from the beta tester in the Research tab. I took the idea from Opal's commit button: you press and hold the show pill under the cover. A fill grows across the pill while the haptics build, and after 0.95 seconds you're locked in. Swiping then plays other parts of the same episode instead of jumping to a new show. Hold again to leave. The fill colour comes from the show's cover, picked so it stands out on both the light and dark backgrounds. A small lock icon appears in the Dynamic Island for a few seconds to confirm it. I also added it to the app tour, so people know it exists.

### Search in one motion

The first search animation expanded the bar and then slid the page in. That's two actions, and it felt that way. I asked for one swing: the "Search" title is gone, the bar sits where the title was, and it opens with a subtle spring.

### The player and the mini player

I designed the player in Figma first. When the first build drifted from my frame, I listed every misalignment and had it rebuilt against the Figma node. Speed runs from 0.5x to 2x in steps of 0.1, and the numbers line up with the slider. The mini player stays visible on every screen, so you can pause without going back to the player, and it tucks into a small notch while you browse.

:::phones
/media/briefly-final/light-show-briefs.jpg | The show header snaps into a compact bar as you scroll.
/media/briefly-final/light-show-episodes.jpg | Episodes, each with the briefs cut from it.
/media/briefly-final/light-journal.jpg | Journal: save a quote with the clip it came from.
:::

### The show page

I had eight different prototypes made, then assembled my own version: shelves for Start here, New briefs and Most played, plus Episodes, Artifacts and About tabs. The hero is a blurred version of the show's own cover. I cut the episode counts, the release cadence and the numbers on the tabs, because none of them helped anyone decide what to play. The full story is in [Eight show pages and the one we kept](/blog/eight-show-pages-and-the-one-we-kept).

### Artifacts

The first Artifacts button took a keyword from the transcript and opened a Google search. It sent people out of the app to a result that was often wrong. I redesigned it to list the actual articles, tools, products and links mentioned in the episode, each with a real preview and a direct link. I also removed sponsored links from the app entirely: Artifacts show what the episode mentions, not who paid.

### Context and transcript

When the old context pop-up came back as a wall of information that didn't guide anyone, I asked for three researched prototypes and rebuilt it as a sheet with four plain tabs: Summary, People, Mentioned and Notes. Tapping the summary opens the full summary of the brief, not the transcript and not just its lead-in. The transcript follows the audio sentence by sentence, with a highlight you can turn off.

:::phones
/media/briefly-final/light-context.jpg | Context, light: a full summary first, then People, Mentioned and Notes.
/media/briefly-final/dark-context.jpg | The same sheet in dark mode.
/media/briefly-final/dark-transcript.jpg | The transcript follows the audio, sentence by sentence.
:::

== CarPlay | pink
### Designing for the drive

Commuting and driving are when people listen most, so CarPlay was part of the plan from September. In a car the rules change. The driver gets a glance, not attention. Apple supplies the templates, so the design lives in the content: what each row says, in what order, and how few taps it takes to start listening.

:::car Real screens from Xcode's CarPlay Simulator, running Briefly on my iPhone. Push start, then pick a tab.
home: /media/briefly-carplay/carplay-home.jpg
tap: 6.3% 50%
loading: /media/briefly-carplay/loading.jpg
For You | /media/briefly-carplay/for-you.jpg
Following | /media/briefly-carplay/following.jpg
Recent | /media/briefly-carplay/recent.jpg
Library | /media/briefly-carplay/library.jpg
Now Playing | /media/briefly-carplay/now-playing.jpg
:::

My principles for the car:

- **Glanceable.** Every row reads in one look. The brief length comes first ("5 min · The Diary Of A CEO"), so a long show name can't push it off the screen.
- **One tap to sound.** A "Play For You" row at the top starts your personal queue straight away.
- **Short titles, cut cleanly.** Car titles stop at 32 characters and break at a word, never mid-word.
- **Honest controls.** If a control can't show the truth, it's hidden until it can. The speed button showed "0x" while audio played, so I had it hidden until a native fix could show the real speed.
- **Voice first.** "Play with Siri" sits in the list, so the driver doesn't have to touch the screen at all.

:::flow
September: plan the car experience around the commute
October 23: CarPlay v1 is live in TestFlight, and I turn on v2 with four tabs
*October 29: I test in a real car. The screen blurs, then the app crashes
November 1: reports of lag and missing audio, checked against real sessions
*November 22: I photograph it on a car head unit and run a UX audit
November 23: build 88 ships every fix from the audit
:::

### Testing in a real car

The simulator said CarPlay worked. My car said otherwise: the screen blurred and the app crashed. The cause was a library storing the ID of the car's own Now Playing screen, which doesn't exist. Alongside the fix, I asked for a "Loading…" screen, so the car never sits on a blur while the app starts. Simulator runs cost real money on rented Macs, so I had every run batch its checks instead of spending one run per question.

When drivers reported lag and briefs that didn't play, I asked to see the real CarPlay sessions in our analytics before anyone guessed at a fix, and had CarPlay events added so we could follow a drive from start to finish. That traced one cause: the phone's feed autoplay could replace the brief the car had just started.

### The audit, and what changed

On November 22 I photographed Briefly on a car head unit and had it audited against Apple's CarPlay guidelines. CarPlay worked: lists loaded with real cover art and a tap started playback. But the five findings were all glance problems, and I took each one:

| What the driver saw | What I changed |
| --- | --- |
| Long show names pushed the brief length off the screen | Length first on every row |
| Titles cut off after about 30 characters, mid-word | 32-character car titles that break at a word |
| The Now Playing third line was cut in the middle | A short third line that fits |
| The speed button said "0x" while audio played | Hidden at first, then a real speed in build 88 |
| No one-tap way to start listening | "Play For You" and "Play with Siri" rows |

Build 88 also brought back 15 second skip-back and Save on the car's Now Playing screen. Its new native code compiled on the first try.

== Onboarding | green
### The tour that talks like a text thread

After onboarding, a live tour shows people the Hive, the mini player, swiping on the feed, sharing and Artifacts. The first version had eleven steps, gradient rings, a progress bar and lively motion. I cut it to seven, removed the ring and the progress bar, replaced "Next" with the arrow from our icon library, and changed "Skip tour" to "Skip". It reads like a text thread: Briefly's mascot walks you around the app while texting you.

Then I watched people use it. Many didn't realise they were in a tour, and the text blended into the background, so the bubbles felt sudden and in the way. My redesign:

- The bubbles became coloured message bubbles, so they read as the tour talking.
- The first action is done for you, once. Then you try it yourself.
- The circle that marks where to press got a colour and a line of text telling you to press it.
- Text arrives gently instead of popping in. When a later version felt "spazzy", I sent it back until every bubble moved smoothly.

I also ended onboarding with a short "Enjoying so far?" that opens Apple's own review prompt, instead of a custom form. The full teardown is in [The tour that talks like a text thread](/blog/one-screen-one-decision).

:::decision Most good design work is removal
The tour got better every time I cut something that taught nothing. The same went for the app: I had the tooltips and instructional text removed everywhere, because they cluttered the screen and the screens should explain themselves.
:::

== Visual system | violet
### Rules that keep it calm

- **Colour by job.** Coral acts, cyan follows, purple points the way. Brand colour stays off headings, and since August no button is filled with a gradient.
- **Restraint with effects.** When a profile redesign came back glossy, I sent it back: a few frosted buttons at most, and almost no gradients. When the Artifacts sheet came back as frosted glass, I asked for a solid sheet in both themes.
- **Light mode is its own theme.** I rejected light mode as an inverted dark mode. It got its own surfaces and ink. Switching themes used to take about a second and a half, so I had it made instant and set to follow the phone by default. More in [Light mode is not dark mode inverted](/blog/light-mode-is-not-dark-mode-inverted).
- **One pill for the whole app.** Topic pills had drifted into several styles. I replaced them with one system in three variants: segment, filter and tag.
- **One icon library.** When thin arrows and a plus and minus from outside our icon set crept in, I had them replaced, so every icon has the same weight.
- **Type for reading.** The display face, Goodly, is for headings. Where it made Artifacts hard to read, titles and body text moved to Onest.
- **Cover art is never cropped.** Some show covers came out cut off or off-centre. Instead of cropping, the cover's own edge colour is extended so the art sits whole in its frame, for every show added later too.

### Accessibility by default

Designing for people who are distracted, tired or in noisy places made the app better for everyone. Touch targets are at least 44pt, motion runs on interruptible springs, and layouts were checked at large text and Zoom so cards never overlap.

### One app, two themes

Light mode got its own surfaces and ink. Cover art and the coral actions stay the same in both, so the content looks the same wherever you are.

:::phones
/media/briefly-final/light-home.jpg | Home, light.
/media/briefly-final/dark-home.jpg | Home, dark: pure black with iOS greys.
/media/briefly-final/light-show.jpg | A show page, light. The hero is tinted from the cover.
/media/briefly-final/dark-show.jpg | The same show in dark mode.
:::

:::phones
/media/briefly-final/dark-discover-picks.jpg | Briefly Picks: one coral action per card, Play all.
/media/briefly-final/dark-profile.jpg | Profile: favourite shows, then posts and reposts.
/media/briefly-final/light-settings.jpg | Settings: Light, Dark or System, widgets and the app tour.
:::

== My calls vs. the agents | yellow
### What the agents built, and what I decided

AI coding agents built most of Briefly from my written design rules. Every design decision is a numbered ruling, every issue has a check that defines "done" before any code is written, and an agent never grades its own work. Speed came from the agents. Judgment didn't. Here are some of the times I overruled what came back.

| Moment | What came back | What I decided |
| --- | --- | --- |
| Tapping a show in the Hive | The cover zoomed to full screen | The cover travels to its place on the player, the rest fades, one haptic. 0.9 s became 0.3 s |
| The app tour | Eleven steps, gradient ring, progress bar, busy motion | Seven steps as a text thread, no ring or bar, "Skip" |
| Search | Two motions, one after the other | One swing, with the bar where the title was |
| Artifacts | A Google search, placeholder icons, frosted glass | The real things the episode mentions, real previews, a solid sheet |
| Widgets | Resume first for up to 72 hours, and listener counts once 25 people played a brief | Fresh picks from followed shows first, and no numbers at all where they don't help |
| A light mode icon | Changed without anyone asking | Reverted. Nothing on screen changes without a reason |
| CarPlay crash | The simulator said it worked | I tested in a real car, found the crash, and required a loading screen |

I wrote about how I direct the agents in [Directing the build, not just the design](/blog/directing-the-build-not-just-the-design). The [Making of Briefly](/making-of-briefly) guide shows the rules, the tech stack and every screen at each stage.
:::

## Who did what

Briefly is built by three co-founders: Mudasir, Avi and me. This page is about my part.

- **Mine:** the product and interaction design of every screen and its motion, the CarPlay experience, the user research and beta interviews, the design spec and the rulings the agents follow, the brand book, and Instagram.
- **Shared:** the AI pipeline that finds briefs and the recommendation engine, which I co-built.

## Design, from first build to launch

:::canvas Home, June to December
frame: June: first build | /media/briefly/s1-home-dark.jpg | 390:844
text: The first build used placeholder tiles, a warm charcoal dark mode and a serif display face. It worked, but people couldn't tell at a glance what was playable.
note: pink | Placeholder monogram tiles made every show look the same.
frame: August: design pass | /media/briefly/s2-home-dark.jpg | 390:844
text: In August dark mode moved to pure black with iOS greys, cover art replaced the placeholders, and colour was rationed by job: coral acts, cyan follows, purple points the way.
note: yellow | Rule: the brand gradient never fills a button. Since August there are zero gradient-filled controls.
frame: October: beta build | /media/briefly/s3-home-dark.jpg | 390:844
text: The beta build after a 43-finding UI review. The Hive grid on Home uses cover art everywhere, and brand colour stays out of headings.
note: green | 846 commits and 117 tracked design issues between June and October.
pin: 50,30 | The Hive: the honeycomb discovery grid.
frame: December: live app | /media/briefly-final/light-home.jpg | 660:1435
text: The live app in light mode, with real shows. The Hive fades tiles at the edges so the centre stays the focus, and Resume sits right under it.
note: cyan | Light mode has its own surfaces and ink, not inverted dark mode.
:::

## Brand guidelines

I wrote The Briefly Look, the brand book that covers voice, logo, colour, type, icons and imagery. Its first edition called Briefly a summary product. Edition 2.0 rewrote the language once the product became real audio: "brief" instead of "summary", "in the host's own voice" instead of "AI-generated". The full book, with the palette, type and logo rules, is at [The Briefly Look](/the-briefly-look).

## Outcome

- Launched on the App Store on December 9, 2026, with CarPlay support.
- 50 beta users across iOS and Android before launch, and 140 downloads since.
- 2,600+ followers on [Instagram](https://www.instagram.com/brieflyhq_/) and about 1.5 million views across our posts, all organic.
- Get it on [iPhone](https://apps.apple.com/us/app/briefly-all-things-podcasts/id6801266106) or [Android](https://play.google.com/store/apps/details?id=net.briefly.app), or visit [getbriefly.co](https://getbriefly.co).

:::learned What I learned
Pick the one thing your product will not do, and say it out loud early. Test where people actually use it, even if that means sitting in a car. And most good design work is removal.
:::
