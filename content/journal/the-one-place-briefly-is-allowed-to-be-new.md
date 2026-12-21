---
title: The one place Briefly is allowed to be new
date: 2026-12-12
category: design-process
summary: Most of Briefly is deliberately familiar. The honeycomb on Home is the exception, and it took me three rounds of sending it back to get right.
---
Almost everything in Briefly is meant to feel like something you've used before. The tab bar, the player and the library all borrow from the apps people already trust. I wrote about why in [Wrapping the new in the familiar](/blog/wrapping-the-new-in-the-familiar). If the audio is the new idea, the interface shouldn't ask people to learn a second one.

:::anim /media/journal/the-one-place-briefly-is-allowed-to-be-new.html 16:9
The honeycomb idea: covers swell as they reach the middle, like the Apple Watch grid.
:::

But I gave myself one exception. On Home there's a section called Jump Right In, and it's the one place Briefly is allowed to look like nothing else.

## Starting from the Apple Watch

The reference I kept coming back to was the Apple Watch app grid. It's a honeycomb of round icons that you drag in any direction, and icons swell as they reach the middle of the screen. It works because it doesn't feel like a list. You aren't scrolling past things in order. You're wandering, and whatever you land on gets bigger, as if the screen noticed you looking at it.

That was the feeling I wanted for discovery. A podcast app's home screen usually asks you to read shelves from left to right. I wanted one section that let you browse with your thumb before you'd decided what you wanted.

## What I found when I tested it

The first builds moved beautifully. Panning was smooth and the motion was right. Then I used it the way someone would on a train, and four things were wrong.

- The cover art wasn't centred inside each tile.
- The gaps between tiles were uneven, so the honeycomb looked hand-placed instead of grown.
- Zooming into a show didn't do anything. You could get a tile to fill the screen, and it still wouldn't start playing.
- A green ring around the focused tile and a visible circular border made the whole thing feel like a widget in a box.

None of those is a bug you'd catch in a code review. You catch them by holding the phone.

## Three rounds, mostly removal

I sent it back three times. The first round fixed the geometry, with true hex spacing and the grid snapping so a tile always sat in the centre. The second made zooming in commit. Once a tile is big enough and you let go, Briefly opens it in the player.

The third round was about taking things away. I asked for the circular border to become invisible, so you feel like you're moving through the grid instead of looking into a frame. I removed the coloured selection ring completely. The focused tile is now marked only by a deeper shadow, the way an object that's closer to you casts a softer, larger shadow.

## What I took from it

If you're going to break convention, break it in one place and make that place earn it. Jump Right In is the most unusual thing in the app, and it's also where I spent the most time removing decoration. The newness should come from how it moves, not from what's painted on it.
