---
title: "Adding Cinema and Still-Photography Tools to a 2016 Lumix G80"
slug: "lumix-g80-cinema-features"
description: "Field notes from adding cinema video and still-photography tools to a Panasonic Lumix DMC-G80 across four AI models (GPT-Astra 6.3, Qwen 35B-A3B, DeepSeek V4 Pro, and Gemini 4 Neon), validated in an emulator and on my own body."
date: "2026-12-18T17:00:00+01:00"
category: "lab"
tags: ["Lumix G80", "Micro Four Thirds", "Cameras", "Video", "Photography", "Antigravity", "Gemini 4 Neon", "Codex", "OpenCode"]
coverImage: "/content/images/lumix-g80-lab-cover.webp"
draft: false
---

> **Scope note:** This post documents personal experiments performed on a camera I own. No firmware files, patches, cryptographic details, memory maps, or step-by-step modification instructions are published here or elsewhere. All camera menu and overlay screenshots in this article come from a local emulator used to verify changes before testing on hardware.

I still shoot with a Panasonic Lumix DMC-G80, the European version of the G85 released in 2016. It has a comfortable grip, solid 5-axis stabilization, weather sealing, and a 16-megapixel Micro Four Thirds sensor, but Panasonic reserved most of its video-monitoring and cinema features for the pricier GH series. Out of the box, the G80 caps European recordings at 29 minutes and 59 seconds, omits V-Log L, shutter angle, synchro scan, open-gate 4:3 recording, anamorphic desqueeze, waveform and vectorscope monitoring, and automated focus pulls.

Over the past week, I ran a lab project to see how many of those missing cinema and photography tools the G80's own processor and display hardware could realistically run. Some features turned out to be dormant capabilities shared across Panasonic's camera family. Others had to be built as new real-time overlays and camera routines. Several ideas failed on real hardware and were dropped.

## Four models across three harnesses

The project did not stay on a single AI model or coding harness. Each stage ran into either a policy boundary or a natural handoff point:

1. **OpenAI GPT-Astra 6.3 in Codex** started the work. It built the early local Mac emulator tooling and helped explore the camera's menus and recording tables in simulation. Once the sessions moved closer to running changes on the camera itself, Codex stopped with a cybersecurity-risk block asking to apply for OpenAI's Daybreak access.

![OpenAI Codex warning flagging the session for possible cybersecurity risk and pointing to Daybreak access](/content/images/lumix-g80-gpt-astra-63-flag.webp)

2. **Qwen 35B-A3B in OpenCode** took over after the Codex block and solved the hardware bring-up step, making it possible to actually load and test builds on the physical G80 instead of staying simulator-only.
3. **DeepSeek V4 Pro in OpenCode** implemented the first on-camera features in the same harness: removing the European 29m59s recording limit, unlocking V-Log L (replacing a flat placeholder curve with a real V-Log L tone curve), and starting the first attempt at Open-Gate 4:3.
4. **Gemini 4 Neon in Antigravity** handled the rest of the build across two long sessions. In the first session, it fixed Open-Gate 4:3, added the `3328×2496` 24p mode, built 10-bit CinemaDNG RAW video (`Rec Format -> DNG`) along with the macOS companion converter (`Lumix RAW to DNG`), and documented the project state for future sessions. In the second session, it built the entire monitoring, cinema-control, focus-pull, and still-photography toolset—ARRI False Color, Luma Waveform, RGB Parade, Chroma Vectorscope, V-Log View Assist with SD-card `.cube` LUTs, Anamorphic Desqueeze, Frame Guides and Red Rec Frame Tally, Shutter Angle, Synchro Scan, Luminance Level, Master Pedestal, HDMI Rec Output, Level Shot, Automated A↔B Focus Pull, and 16 MP Electronic Live ND—while also testing and cutting the features that did not hold up on hardware.

## Testing in an emulator before touching the camera

Iterating directly on a camera body is slow and risky. Every menu change, button mapping, or live-view overlay was verified first in a local camera emulator paired with automated unit tests. That let us boot the full camera UI on a Mac, step through menus, simulate button presses and live-view frames, and inspect rendered screenshots before trying a build on the physical G80.

Even with that safety net, real hardware always uncovered things an emulator could not reproduce: sensor readout cadence, lens motor timing, card-write behavior under 4K load, and subtle interactions between stock camera modes. Almost every feature below went through at least one round of real-camera testing and repair.

## Recording formats: no time limit, V-Log L, Open-Gate 4:3, and 10-bit RAW

The first pass focused on recording formats and image profiles:

- **Removed the 29m59s recording limit** on the European body so long interviews and continuous takes do not stop at half an hour.
- **V-Log L picture profile**, tuned with a tone curve matching Panasonic's later Micro Four Thirds bodies. On the G80, internal MP4 recording stays 8-bit because of the internal video encoder path, so V-Log L is most useful when exposed carefully or paired with external monitoring tools.
- **Open-Gate 4:3 24p (`3328×2496` at 100 Mbps)** directly inside the native `Rec Quality` menu. Using the full 4:3 sensor height is especially practical with anamorphic lenses, where standard 16:9 crops throw away vertical resolution.
- **10-bit CinemaDNG RAW video (`Rec Format -> DNG`)**, including a 2.40:1 widescreen 24p mode, paired with a small macOS companion utility (`Lumix RAW to DNG`) to convert captured clips into standard DNG sequences for grading.

![Emulator screenshots showing Open-Gate 4:3 24p 100Mbps in the Lumix G80 Rec Quality menu and DNG added beside AVCHD and MP4 in Rec Format](/content/images/lumix-g80-opengate-dng.webp)

The RAW video path needed a careful cleanup after early real-world clips. On two test clips recorded with V-Log L active, the first frame came out corrupted and the colors looked unusually contrasty. Tracing those files showed stale pipeline state carrying over into the first frame and contrast processing being applied where it should not have been; cleaning those flags resolved both issues.

## Cinema controls from higher-tier Lumix bodies

Once the recording modes were stable, we looked at video controls that Panasonic normally reserves for GH-series bodies and wired them into the G80's Creative Video menu:

- **Shutter Angle (`SS/Gain Operation`)** with `ANGLE/ISO` and `SEC/dB` modes, defaulting to `180°` and supporting standard 24p, 30p, and 60p angle steps (including `172.8°` for 24p under 50 Hz lighting).
- **Synchro Scan** for fine shutter-speed adjustment to eliminate LED and monitor flicker, also assignable to a physical Fn button.
- **Luminance Level** (`16–235`, `0–255`, `16–255`), **Master Pedestal Level**, and **HDMI Rec Output** controls.
- **Level Shot** for Full HD recording, which trades off E-Stabilization while active to keep the horizon level.

![Emulator screenshots of the Lumix G80 Creative Video menu with SS/Gain Operation set to ANGLE/ISO, Synchro Scan, Luminance Level 16-235, Master Pedestal Level, and HDMI Rec Output](/content/images/lumix-g80-cinema-suite.webp)

Integrating these controls into the native menu system produced two memorable UI bugs along the way. One version scrambled the Cinema menu layout when too many items collided on the same page; fixing the menu paging restored normal navigation. Earlier, I also noticed that the Setup (wrench) menu background had turned pure black compared with the dark gray used by the other tabs—a subtle palette mismatch introduced a couple of builds earlier that was easy to spot once side-by-side with the other menus and straightforward to fix once located.

## Live monitoring: Multi-LUT View Assist, anamorphic desqueeze, False Color, and scopes

Shooting V-Log L or anamorphic lenses on a small camera screen without monitoring aids involves a lot of guesswork. A large part of the project went into building live preview tools that run directly on the camera's display pipeline without altering the recorded file.

### V-Log View Assist and Anamorphic Desqueeze

**V-Log View Assist** applies a real-time display LUT to the live preview at full frame rate while leaving recorded V-Log L footage untouched. The submenu offers built-in looks—`Rec.709`, Kodak `2383`, `TealOrg`, and `Noir`—plus an `SD.cube` option that reads custom `.cube` LUT files directly from the SD card. It can also be toggled from a physical Fn button. Two real-camera adjustments were needed after the first working build: the initial `Rec.709` viewing curve looked too flat and lacked contrast, and menus had to be excluded from the LUT transform so on-screen text stayed readable.

**Anamorphic Desqueeze** stretches the live preview on both the rear LCD and the EVF with presets for `1.33x`, `1.5x`, `1.66x`, `1.8x`, and `2.0x`. I included `1.66x` specifically for my own lens setup, alongside selectable **Frame Guides** (`2.40:1`, `9:16`, `1:1`, and standard cinema ratios with line, 50% mask, or black-bar overlays) and a **Red Rec Frame** border while recording.

![Emulator screenshots of the custom monitoring submenus showing V-Log View Assist LUT presets on the left and Anamorphic desqueeze factors from 1.33x to 1.8x on the right](/content/images/lumix-g80-monitoring-menus.webp)

### False Color, Waveform, RGB Parade, and Vectorscope

For exposure and color checks, we built a suite of live overlays that can be toggled or cycled via an Fn button even while recording:

- **ARRI-style False Color** calibrated separately for Rec.709 and V-Log L, preserving the camera's native status icons on top of the exposure map.
- **Luma Waveform**, **RGB Parade**, and a **Chroma Vectorscope** complete with an orange skin-tone I-line and color targets.

![Emulator screenshots showing V-Log L False Color over live view on the left and the Chroma Vectorscope, Focus Pull bar, and Live ND badge on the right](/content/images/lumix-g80-scopes-overlays.webp)

Every scope had practical teething problems on real hardware. The first waveform overlay flickered noticeably on the monitor until we added temporal median smoothing across frames; that eliminated most of the blinking and made exposure changes easy to read. The first vectorscope build drew a clean reticle with no chroma trace inside it until its color sampling path was wired properly. On the UI side, the word "Waveform" slightly overflowed the sides of the submenu dropdown until the label width was trimmed.

## Automated Focus Pull and 16 MP Electronic Live ND

After the video monitoring suite settled down, I wanted two features that change how the camera feels in day-to-day shooting: one for video and one for still photography.

### Automated A↔B Focus Pull

Micro Four Thirds lenses are focus-by-wire, which makes repeatable manual focus pulls awkward by hand, but well suited to camera-driven lens control. The **Focus Pull** tool lets you assign the feature to any Fn button, mark focus points `A` and `B`, and rack smoothly between them with selectable **Slow**, **Med**, and **Fast** ease-out curves. It auto-detects focus direction across lenses and shows a progress track on the monitor.

Real-camera testing caught three usability issues immediately:

1. If the camera lever was accidentally left in autofocus mode instead of manual focus, the first build failed with an unclear state transition. I ran into this myself on my first test; adding an explicit AF-mode guard made the behavior predictable.
2. The first on-screen status labels were too small to read comfortably on the rear monitor, so we enlarged the overlay text and track bar.
3. The custom Fn button initially lacked an icon and reset back to `Preview` after powering the camera off and on. Wiring persistence and adding a custom `[A-B]` vector icon to the Fn button map fixed both.

### 16 MP Electronic Live ND (ND2 to ND64)

For still photography, I wanted to see whether the G80 could replicate the electronic ND filter found on Olympus and OM System bodies—combining multiple exposures in-camera to blur moving water or clouds without screwing physical ND glass onto the lens.

The working implementation offers **ND2 through ND64** (blending 2 to 64 full-resolution 16-megapixel frames) through the camera's multi-frame blending pipeline with equal weighting, producing both **12-bit RAW** and **16 MP JPEG** outputs. An on-screen progress bar tracks shot count (`ND16 0/16` up to completion) and stays visible even during shutter blackout between frames.

Testing Live ND on real hardware also caught an unexpected interaction with a stock camera setting. During one test, the camera took a single frame, left a blinking red write indicator on a black screen, and required a battery pull. A quick photo of the camera's status screen revealed that the stock **HDR** mode was turned on and was colliding with the multi-exposure pipeline. Adding an automatic guard that disables stock HDR whenever Live ND is active prevented the freeze completely.

## What did not make the cut

Not every idea survived contact with real hardware. Keeping the camera reliable mattered more than keeping an impressive-sounding menu item, so we removed features that proved unstable or underwhelming:

- **4K High-Bitrate MP4:** Higher bitrates worked in Full HD, but both 4K and Open-Gate 4:3 froze when stopping recording and required removing the battery. Rather than leave a toggle that could ruin a shoot, we dropped high-bitrate MP4 completely.
- **Handheld 16 MP Live ND Alignment:** Once tripod Live ND worked, I tested whether we could align frames on the fly for handheld long exposures. We built an experimental alignment pass and tracked down several real-hardware bugs, including a memory-pool limit and a finishing-state race. Even after those were fixed, the G80's ~1.5 to 2 frames-per-second capture cadence during multi-frame still accumulation—combined with the lack of rotational roll correction—meant handheld blends still looked noticeably soft compared with a tripod or braced shot. We removed the handheld aligner and kept Live ND as a clean 16 MP tripod RAW+JPEG mode while keeping the HDR guard and blackout-persistent HUD.
- **Internal 10-bit V-Log L Video:** The internal MP4 encoder path on the G80 remains 8-bit. When 10-bit depth is needed, the DNG RAW video mode is the path to use.

## Closing notes

The main surprise of the project was how much practical capability a 2016 Micro Four Thirds body still had in reserve. Without changing any hardware, the G80 now has Open-Gate 4:3 24p, 10-bit DNG video, V-Log L with real-time SD-card `.cube` View Assist, `1.66x` anamorphic desqueeze, shutter angle and synchro scan, ARRI False Color, waveform, RGB parade, vectorscope, automated A↔B focus pulls, and 16 MP tripod Live ND.

Validating UI and overlay changes inside an emulator first kept development fast, while real-camera testing forced honest decisions about what to keep and what to cut. Most of the value came from finishing the small details—fixing palette mismatches, stopping waveform flicker, guarding against stock HDR conflicts, and making custom Fn icons survive a reboot—so the camera behaves like a dependable tool when you pick it up to shoot.
