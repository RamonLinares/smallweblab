---
title: "Editing Real Camera Footage Locally With Antigravity, FFmpeg, and VoiceStudio"
slug: "local-ai-video-editing-workflow"
description: "Field notes from building a local Mac video editing workflow with Antigravity (Gemini 4 Neon), FFmpeg, and VoiceStudio (VoxCPM2-8bit), including the exact prompts and the snags I had to fix."
date: "2026-12-10T19:50:00+01:00"
category: "ai"
tags: ["Antigravity", "Gemini 4 Neon", "FFmpeg", "VoiceStudio", "Video Editing", "Local AI"]
coverImage: "/content/images/ai-video-editing-local-workflow-cover.jpg"
draft: false
---

[Watch the walkthrough on YouTube](https://www.youtube.com/watch?v=9h6mfwwKPjU)

<div style="position:relative;padding-bottom:56.25%;height:0;overflow:hidden;border-radius:12px;margin:1.5rem 0;">
  <iframe src="https://www.youtube.com/embed/9h6mfwwKPjU" title="Editing Real Camera Footage Locally With Antigravity, FFmpeg, and VoiceStudio" style="position:absolute;top:0;left:0;width:100%;height:100%;border:0;" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe>
</div>

I enjoy shooting video on my Sony A7 IV, but I rarely have three or four free hours at the end of a workday to assemble clips, sync voiceovers, and grade S-Log3 footage in DaVinci Resolve. I wanted to test whether an AI agent running locally on my Mac could handle the repetitive assembly work on real camera files—without relying on cloud subscriptions or synthetic text-to-video generation.

The result is a local pipeline that took a folder of raw Sony A7 IV + Blazar Talon 35mm 1.5x anamorphic clips and produced three iterative edits (`v1` through `v3`), plus the YouTube walkthrough above.

## The Local Stack

Everything runs on Apple Silicon inside a single project folder containing a `from_camera/` directory and one music track:

- **Agent harness:** Antigravity running **Gemini 4 Neon**.
- **Video engine:** **FFmpeg** (`brew install ffmpeg`, or you can ask Antigravity to install it directly). The agent writes Python scripts and FFmpeg filter graphs to inspect, grade, crop, and mix the files.
- **Local voice cloning:** **VoiceStudio** running **VoxCPM2-8bit** on the **MLX-Audio** backend. It runs locally on Apple Silicon and exposes a `voicestudio speak` CLI that the agent can call directly.

## Step 1: Inspecting Footage and Drafting a Script

Instead of scrubbing through twenty raw camera files manually, I pointed Antigravity at the project folder and used this prompt:

> Inspect every clip in from_camera/ using ffprobe, check their durations and resolutions, and draft a 40-second, 5-beat voiceover script timed to the footage.

The agent scanned the clips, identified the 5.7K open-gate and 4K B-roll lengths, and saved a beat-by-beat script. I spent about two minutes adjusting phrasing so it sounded like something I would actually say.

## Step 2: One-Time Voice Cloning and Automated Audio

In VoiceStudio, I recorded a short reference sample (around 10–15 seconds of clean speech) to save a local voice profile, then confirmed under **Settings → Models → TTS** that **MLX-Audio** and **VoxCPM2-8bit** were selected.

Rather than pasting paragraphs into the UI one by one, you can ask Antigravity in plain English:

> Use VoiceStudio with my cloned voice to generate all the audio chunks from this script and save them in my project folder.

Behind the scenes, the agent calls `voicestudio speak --voice "<profile>" --language English` chunk by chunk so the pacing stays natural and any single paragraph can be regenerated in under a minute.

## Step 3: S-Log3 Grading and First Cut (`v1`)

My A7 IV clips were recorded in flat 10-bit Sony S-Log3 with a 1.5x anamorphic lens. Rather than manually searching for and exporting a LUT from DaVinci Resolve, I asked Antigravity to generate a 33-point S-Log3 to Rec.709 `.cube` LUT in Python (`slog3_rec709_exact.cube`) and apply it through FFmpeg's `lut3d` filter alongside the 1.5x desqueeze, 9:16 crop, voiceover alignment, and ducked background music:

> Generate a 33-point Sony S-Log3 to Rec.709 .cube LUT in Python, apply it via FFmpeg lut3d, desqueeze 1.5x anamorphic, crop to 9:16, sync the voiceover chunks, duck music/track.mp3 underneath, and export v1.mp4.

![Split comparison showing raw Sony S-Log3 on the left and the auto-generated 33-point Rec.709 .cube LUT on the right](/content/images/ai-video-editing-slog3-lut-split.jpg)

Version one finished in a few minutes. It was technically complete, with clean color and audible narration, though watching it back showed the pacing was too slow.

## Step 4: Iterating With Director's Notes (`v2` and `v3`)

Once the build script existed, iterating became much faster than dragging clips on a timeline. I gave two short rounds of plain-English feedback:

- **For `v2`:** *"Version 1 feels slow. Tighten the cuts, add split-screen comparisons, and make it more dynamic."*
- **For `v3`:** *"Optimize the first 3 seconds for retention, add ambient blurred backgrounds behind the wide clips, and visually verify the exported frames."*

Having the agent extract contact sheets of the rendered MP4 and inspect them visually caught several framing and privacy issues automatically before export.

## Snags and Repairs Along the Way

A few practical issues came up while building the reel and the accompanying YouTube walkthrough:

- **VoiceStudio auto-switched engines:** After downloading another TTS model (`Qwen3-TTS-0.6B-Base-8bit`), VoiceStudio's performance profile quietly switched the active TTS backend to KittenTTS. Checking `prefs.json` and switching back to **MLX-Audio → VoxCPM2-8bit** resolved it.
- **TTS pronunciation quirks:** Roman numerals and technical acronyms caused awkward pauses or letter-by-letter reading. Writing `A7IV` read the letters `I-V`; `S-Log three` introduced a noticeable pause at the hyphen. Switching to phonetic spellings (`A7 four`, `Slog3`, `F F mpeg`)—or simplifying to `Sony camera` in the 45-second Short—cleaned up delivery.
- **Static slides and ungraded B-roll:** My first draft of the YouTube video relied on static HTML slides and reused raw S-Log3 desk clips without the LUT applied. Replacing those with real screen captures from DaVinci Resolve, Antigravity, and VoiceStudio—and passing every S-Log3 clip through `slog3_rec709_exact.cube`—made a clear difference.
- **Abrupt demo cuts:** Hard-cutting into 6-second excerpts of the finished reels felt jarring. Adding 0.45-second video and audio fade-ins/fade-outs with explicit `Clip Excerpt` labels made the transitions read cleanly.

## Where Traditional Editors Still Win

This setup does not replace DaVinci Resolve for a short film, complex keyframe animations, or shot-by-shot color matching. Where it works well is getting real footage off an SD card and into a structured, graded, repeatable edit in roughly fifteen minutes instead of leaving it unedited on a drive.
