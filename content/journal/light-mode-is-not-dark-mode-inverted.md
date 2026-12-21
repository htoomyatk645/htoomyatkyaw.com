---
title: Light mode is not dark mode, inverted
date: 2026-12-14
category: design-process
summary: How Briefly's colour rules came together, from the brand pink in May to a palette where every colour has one job.
---
Briefly's first colour decision was a single hex code. In May I picked a deep pink, #C9184A, and asked for a full system around it that would work in both light and dark mode. Six months later the app looks very different. The rules that got it there are worth writing down, because most of them came from saying no.

:::anim /media/journal/light-mode-is-not-dark-mode-inverted.html 16:9
Each colour keeps one job in both themes. The values are tuned, not inverted.
:::

## Dark mode came first, and it went black

The first build used a warm charcoal for dark mode. It was pleasant, but cover art looked muddy against it, and covers are the most colourful thing in a podcast app. By August dark mode had moved to pure black with Apple's own greys on top. The artwork got its colour back, and the interface stepped behind it.

## Light mode got its own theme

The easy way to build light mode is to flip dark mode. I tried that, and it looked like a negative. Tiles picked up colours that weren't in the palette, like dusty rose, tan and sage, which happen when you invert without deciding.

So I rewrote light mode as its own theme. It has its own surfaces, its own ink for text, and cards that sit on the background with a soft shadow instead of glass. I also set one test for both themes: every colour on screen has to trace back either to the show's cover art or to the locked brand palette. If it can't, it goes.

## Every colour gets one job

The rule that settled the most arguments was giving each brand colour a single job. Coral is for actions. Cyan is for what you follow. Purple points the way. Once colours had jobs, a lot of questions answered themselves. A heading doesn't need brand colour, because a heading doesn't do anything.

The brand gradient got the strictest rule of all: it never fills a button. Since August there have been zero gradient-filled controls in the app.

## Saying no to the trend

In July a profile redesign came back glossy, full of frosted glass and gradients. It looked current, and it didn't look like Briefly. I sent it back with a short brief: a few frosted buttons at most, almost no gradients, and follow the design system.

The same month I noticed topic pills had drifted into several different styles across the app. I replaced them all with one pill system in three variants: segment, filter and tag. There's no gradient and no brand colour, and a subtle shadow makes it work in both themes. Then every one-off pill in the codebase was deleted.

## What I took from it

A palette isn't a set of colours. It's a set of permissions. The work wasn't picking pink. It was deciding, again and again, where pink wasn't allowed.
