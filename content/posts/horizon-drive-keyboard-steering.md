---
title: "Fixing the Keyboard Steering in Horizon Drive"
slug: "horizon-drive-keyboard-steering"
description: "In the old build, a tap of D at 150 km/h moved the car 1.7 cm to the right in Casual and 1.57 metres in Simulation. I wanted to know why."
date: "2026-12-14T15:10:00+01:00"
category: "games"
tags: ["Horizon Drive", "Browser Games", "Three.js", "Keyboard Controls", "Codex"]
coverImage: "/content/images/horizon-drive-club-lap.jpg"
draft: false
---

[Play Horizon Drive](/play/horizon-drive/) [See the handling tests](https://github.com/RamonLinares/horizon-drive/blob/1ed872172638d87bd33db855fdb9f94362e0a2ed/docs/assists.md)

When I asked Codex to improve the driving assists in Horizon Drive, it asked me which part bothered me most. My answer started with “all of it, to be honest”.

I play on the keyboard of my MacBook. Most of the time the car ran wide even though I was holding down the key to turn. Occasionally a small correction was enough to send me across the road. I’d tried all four settings and couldn’t work out why the steering varied so much.

I’d used **GPT-6.3 Astra Extra High** in Codex for [the work on loading times and the cars](/posts/horizon-drive-m4-update/). For this update Codex reworked the keyboard controls and the way each setting handles braking and steering. We started the tests on a flat stretch of ground.

## A tenth of a second on the D key

We accelerated the car to 150 km/h and held down **D** for a tenth of a second. One second after releasing the key, we measured the change in the car’s direction and how far it had moved to the right.

In Casual the car turned 0.02 degrees and moved 1.7 cm to the right. In Simulation it turned 2.20 degrees and moved 1.57 metres.

The keyboard controls in Casual were already limiting how far I could turn the wheel at speed. The code for the front wheels applied a second limit. We removed the extra restriction and changed how the steering builds up while I hold a key.

When we repeated the test, the change in direction ranged from 0.36 to 0.53 degrees across all four settings. The car moved roughly **23 to 27 cm** to the right.

There was a separate timing problem. The game calculates the movement of the car 120 times a second. If Chrome took a while to draw a frame, I could press and release a key before the game next checked whether it was down. As far as the car was concerned, I hadn’t pressed it.

The game now keeps the time of each press and release. We [replayed the same sequence of turns and braking](https://github.com/RamonLinares/horizon-drive/blob/1ed872172638d87bd33db855fdb9f94362e0a2ed/tools/assists.test.mjs) at 30, 60 and 120 frames per second, then varied the time between frames. The steering and brake readings matched at every step.

## The same bend at Ashcombe

It’s quite easy to arrive at a bend too fast with a finger on **W**. In Novice and Casual the game now looks ahead along the road and works out when to ease off the accelerator. It takes account of the slope, how sharply the road turns and how wet it is.

For these two screenshots, a browser test held down W on the approach to the same right turn at Ashcombe Grand Prix. In Novice the car was doing 132 km/h when we took the picture. The game had already cut most of the throttle and started braking for a suggested speed of 100 km/h.

![Novice approaching a right turn at 132 km/h. The display above the rev counter reads Auto Brake and shows 100 km/h.](/content/images/horizon-drive-auto-brake.jpg)

In Sport the car was doing 141 km/h. The word “Auto” has gone and the suggested speed is 120 km/h. I checked the pedal readings at that point. The accelerator was still fully down and the brake was at zero.

![Sport at the same bend with the Brake prompt, a suggested speed of 120 km/h and the accelerator bar still full.](/content/images/horizon-drive-sport-brake.jpg)

Casual applies the brakes more lightly than Novice. Both help catch a slide, and I still have to steer through the bend. In Simulation there’s no prompt, anti-lock braking, traction control or stability control. I can tap the brake key to apply a little pressure or hold it down to brake fully.

## Five circuits and a late driver

For the lap tests we took the other seven cars off the road. A script made a driving decision four times a second, then waited another fifth of a second before acting on it. It could accelerate up to 200 km/h.

With the previous build this driver completed a lap on four of the five circuits in Novice, one in Casual and none in Sport. With the new build it completed all five in each of those settings.

It failed to finish a single lap in Simulation in either build. A second driver that braked earlier, used shorter taps and aimed for a maximum of 130 km/h completed all five in the new version.

The picture at the top is from a separate run with the seven rivals back on the road. In Casual the test car went off the circuit for about a second and a half and finished its first lap of Ashcombe Club in 1:59.595. It crossed the line in eighth place, four tenths of a second behind the car in seventh.

If you’re playing on a keyboard, I’d start at [Ashcombe Club](https://ramonlinares.github.io/horizon-drive/?menu=0&circuit=ashcombe-club) and press **Esc** to select **Casual**. Once you know where the car starts to slow down, switch to Sport and try braking for the same bends yourself.
