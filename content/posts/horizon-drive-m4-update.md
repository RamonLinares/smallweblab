---
title: "A Faster Start and New Cars for Horizon Drive"
slug: "horizon-drive-m4-update"
description: "I used GPT-6.3 Astra Extra High to speed up Horizon Drive and redesign the cars. On my M4 MacBook, the wait after clicking Start Race fell from 9.24 to 4.38 seconds."
date: "2026-12-13T21:12:00+01:00"
category: "games"
tags: ["Horizon Drive", "Three.js", "Browser Games", "Apple M4", "GPT-6.3 Astra Extra High", "Codex", "Procedural Generation"]
coverImage: "/content/images/horizon-drive-gt.jpg"
draft: false
---

[Play Horizon Drive](/play/horizon-drive/) [View the source on GitHub](https://github.com/RamonLinares/horizon-drive)

I went back to Horizon Drive, the browser racing game I made in July, to see how it ran on my M4 MacBook. I had quite a long wait after clicking **Start Race**. When I finally got going, the picture looked soft and the game still ran slowly.

I used **GPT-6.3 Astra Extra High** in Codex for this update. It changed how the game loads a circuit and draws each frame. Once I’d tried the faster build, I asked the same model to redesign all eight cars. I particularly disliked the back of the red one, which is unfortunate given how much of a race I spend looking at it.

## What happens while I choose a circuit

One of the conditions of the [original experiment](/posts/horizon-drive/) was that the game had to generate its own scenery, cars and textures. Even with the whole game on my MacBook, Chrome had quite a bit of work to do before it could show me the road.

There are two versions of Ashcombe in the menu. The Grand Prix circuit is just over 10 km long and the Club circuit is less than half that length. They use the same valley. If I change my mind and switch from one to the other, there’s no reason to generate the mountains twice.

The game now starts preparing the landscape and surface textures in the background while I choose a circuit. It saves a copy of the last landscape in the browser just before it shapes the ground to fit the road. That lets the two Ashcombe layouts share the same starting point.

![The eight cars lined up at Ashcombe Grand Prix, with the road dropping away into the valley ahead.](/content/images/horizon-drive-gt-grid.jpg)

## Timing the wait

I used [a short Playwright test](https://github.com/RamonLinares/horizon-drive/blob/8eebf98d5a29b20de82019d50149b8df22db0959/tools/benchmark.mjs) to compare the two builds locally in Chrome. It spent 2.5 seconds on the menu with Ashcombe Grand Prix selected, clicked Start Race and timed the wait until the loading screen began to fade.

At 1920 × 1080 with the graphics set to Ultra, the two runs of the earlier version took 9.46 and 9.02 seconds. The updated version took 4.53 and 4.23 seconds. That brought the average wait down from **9.24 to 4.38 seconds**.

The two new times were closer than I expected. Chrome could reuse the saved landscape on the second run, yet the first was only three tenths of a second slower. Both runs benefited from the time spent in the menu. A direct link to a circuit skips that step, and the initial download falls outside these timings.

## Once the race starts

We moved the road and cars earlier in the drawing order so the graphics processor could skip some of the work on the ground hidden underneath them.

On High and Ultra the game was also smoothing the edges of the picture twice. We removed the second pass and adjusted the first to take account of the movement of the player’s car between frames. The game can now recover some resolution on the Retina display after a slowdown. I can still see a little shimmer on thin edges when the resolution drops.

For the driving comparison I kept the resolution fixed at 1080p. After a warm-up, the test held down **W** for 3.5 seconds. The [average across the two runs](https://github.com/RamonLinares/horizon-drive/blob/8eebf98d5a29b20de82019d50149b8df22db0959/progress.md#repeatable-test) went from 12.5 to 20.8 frames per second. That’s still fairly slow for a racing game, and a few seconds accelerating from the grid tell me very little about a complete lap.

## The back of the car

We took these two screenshots from the same position at Ashcombe. In the first picture you can see a black triangle running up the bumper almost as far as the rear lights.

![The earlier red car at Ashcombe, with a triangular black area rising from the exhausts towards the rear lights.](/content/images/horizon-drive-rear-before.jpg)

The code that applied the dark finish to the underside of the car was carrying it up the back as well. We corrected that and gave the lights a separate housing. You can also see the new split-spoke wheels, the raised rear wing and the number 08 on the door.

![The redesigned number 08 car from the same angle, with a continuous rear light, raised wing and four exhaust tips.](/content/images/horizon-drive-rear-after.jpg)

The wing looked fine in the screenshot. Under braking it lifts and tilts, and a small gap could open up between the supports and the bodywork. We fixed the mounting plates to the car and gave the supports enough travel to stay inside them.

## Cutting out the wheel arches

The other cars use a simpler version of the same model. I could see a stepped edge around the wheel arches of the turquoise car next to me. The game cut them out by removing whole sections of bodywork. The fewer sections we used, the bigger the steps became.

We changed the code to cut each section where it meets the curve of the wheel arch. That also let us use fewer triangles on the red car. In a separate check with all eight cars on the grid, the total for the scene went from 873,809 triangles to 867,405. We’d finished the driving tests before [changing the cars](https://github.com/RamonLinares/horizon-drive/commit/427a4495a60c59329b3c44803a044edb9c6f5972), so the frame rate figures above cover the earlier work.

The seven rivals share three body designs, each with its own roofline, spoiler and rear lights. The lights are particularly useful at [Thornbury Night Circuit](https://ramonlinares.github.io/horizon-drive/?circuit=thornbury-night). Once the turquoise car gets a little way ahead of me, it’s easier to recognise it by the three diagonal lights on each side than by the colour of the paint.
