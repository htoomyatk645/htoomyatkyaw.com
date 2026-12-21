---
title: Bionic Redr
tagline: A Chrome extension that makes any web page easier to read, on device, without changing a word.
year: 2026
tags: Product design, Engineering, Accessibility
role: Design and build
timeline: May 2026 to now. Version 0.3
team: Solo
platform: Chrome extension. Open source, MIT
---
## In short

- **The problem:** dense web pages are tiring to read, and the tools that help usually rewrite the page or send it to a server.
- **What I built:** a Chrome extension that bolds the start of each word, surfaces the key sentences and gives dense text room to breathe, all in place and on device.
- **My part:** everything. The reading research, the interface, the pipeline and the code.
- **Outcome:** version 0.3 is on the Chrome Web Store and open source. It's used mainly by friends and family, and it makes zero network requests.

## The problem

Reading on the web asks a lot of working memory. Long paragraphs, tight spacing and no signposts mean effort goes into finding your place instead of understanding. Reader views fix this by replacing the page, which loses the site's own layout and links. AI summaries fix it by rewriting the author's words.

:::decision The line I wouldn't cross
Bionic Redr never changes the words. Every feature is styling. The author's text, links and layout stay intact, and pausing a site restores it exactly.
:::

## What the research says

- **Reading is a chain of jumps.** Skilled readers pause for roughly 200 to 250 ms, then jump about 7 to 9 letters, and take in almost nothing mid-jump (Rayner, 1998). Word anchors give each pause a clear starting point.
- **We start the next word early.** The useful window reaches further right than left, so first letters carry a lot of weight (McConkie and Rayner, 1975).
- **Tight letters crowd each other.** Extra letter spacing helped children with dyslexia read faster and more accurately (Zorzi et al., 2012).
- **Working memory is a small desk.** Effort spent finding your place is effort not spent on meaning (Sweller, 1988).

I was honest about the limits too. Independent tests of bolding word starts haven't found a reliable reading-speed gain on average. So emphasis is a dial with an Off position, and the extension leans on spacing and size controls, which rest on firmer research. The promise is comfort you can tune, not guaranteed speed.

## How it works

Every page goes through six stages inside the content script: find the readable text, split it into blocks and sentences, score which sentences matter, place the word anchors, adapt spacing to the reader's pace, and restyle through CSS variables. Scoring uses plain, explainable rules (definitions, contrasts, conclusions) instead of a model, so it's instant, private and predictable.

## The 0.3 redesign

A tool for less effort should take less effort. Version 0.2 opened with every setting in one long scroll. For 0.3 I rebuilt the panel around the four decisions a reader actually makes mid-article.

:::canvas From 30 controls to 12
frame: Version 0.2 | /media/bionic-redr/panel-v02.jpg | 1280:860
text: Mode cards, an emphasis switch, an intensity picker, three sliders and six switches, all open at once.
note: pink | 30 controls in one scroll.
frame: Version 0.3 | /media/bionic-redr/panel-v03.jpg | 800:1720
text: Anchor strength, mode, what to show and highlights. Everything else lives in a More Settings sheet.
note: green | 12 controls on the first screen.
:::

- **Fewer choices, faster decisions.** Choice time grows with the number of options (Hick's law), so the first screen keeps only what changes mid-read.
- **A dial, not a switch.** Five anchor strengths with a big readout and minus and plus buttons, because the right amount differs between people.
- **Show the effect, not the setting.** A live preview sits above the controls, so you judge by how the text feels instead of by a percentage.
- **Familiar patterns.** Switches, segmented controls and a bottom sheet follow Apple's guidelines, so nothing needs learning.

## Options I rejected

- **A popup.** It closes the moment you click the page, which made tuning impossible while reading. The settings moved into a panel that slides in beside the article and stays open.
- **A reader view.** It would have meant guessing at what the author meant. Restyling in place keeps people on their own site.
- **Three other panel designs.** I tried folding cards, an editorial look, and four Apple-style prototypes (Settings lists, Books-style tiles, Control Center modules and a single dial). The single dial shipped.
- **Overriding font size.** Sites set sizes on nested elements, and an override flattened them. CSS zoom keeps the site's own typography intact.

## Private by architecture

No accounts, no servers and no analytics. Settings, reading positions and the pace model live in Chrome's local storage and can be cleared in one tap.

## Outcome

- Version 0.3 is live on the [Chrome Web Store](https://chromewebstore.google.com/detail/bionic-redr-%E2%80%94-reading-ass/okhpoldfgbbeglanikobjioaobmgkebm), and the code is on [GitHub](https://github.com/htoomyatk645/Bionic-readr-) under the MIT licence.
- About 6,400 lines of TypeScript across 95 files, with React, Zustand, Framer Motion and Tailwind, built with esbuild.
- Try the live demo, the pipeline and the build log on the interactive [Under the Hood](/under-the-hood) page.

:::learned What I learned
Be honest about what the evidence supports. The feature people know the extension for, bolded word starts, is the one with the weakest research behind it, so I made it optional and put the effort into spacing and calm.
:::
