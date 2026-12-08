---
title: "I Asked Four Models to Make a Pimple-Popping Game"
slug: "pimple-popping-model-comparison"
description: "I tried four pimple-popping browser games built from the same prompt. Play all four and see why I preferred the Qwen version, which cost me about eleven cents."
date: "2026-12-08"
category: "ai"
tags: ["Browser Games", "AI Build", "Qwen", "Claude", "Codex", "Gemini"]
coverImage: "/content/images/pimple-popping-four-games.webp"
draft: false
---

I enjoyed Qwen’s version the most. I could press a spot, follow the marker around its rim and lift when it reached the green arc. Once I had the timing, I wanted to try the next spot. The close-up of skin left just enough on screen for that little movement to feel natural.

My OpenRouter dashboard showed $0.11 for the day. Almost all of that activity was the Qwen game, so eleven cents is my best estimate for the build.

I wanted to see whether the oddly satisfying part of popping a pimple would survive the move to a browser. I gave each model the same opening prompt.

> “Create a website game that simulates extracting pimples from the face. Many people find it fascinating and 'zen' to do it in real life so I guess a game like this could be viral 😃”

I used Qwen4-35B-A3B through OpenRouter in OpenCode, Opus 5.5 in Claude, GPT-6.2 Astra in Codex and Gemini 4 Neon in Antigravity. Each got roughly three or four small follow-ups. After trying the four games, I asked Codex to read the code, play through the opening rounds and capture screenshots.

## Play the four games

- [Play Pimple Zen (Qwen)](/play/pimple-popping/qwen/)
- [Play Zit Zen (Claude)](/play/pimple-popping/claude/)
- [Play Soft Spot (Codex)](/play/pimple-popping/codex/)
- [Play PoreZen (Gemini)](/play/pimple-popping/gemini/)

## Qwen kept the controls on the spot

Qwen4-35B-A3B in OpenCode · via OpenRouter

Pimple Zen calls the first area a cheek. All I see of it is a warm patch of skin, a few fine hairs and ten small bumps. The pressure ring appears around the spot I’m holding, so I can watch the extraction and judge the release in the same place. I found that sparse view quite pleasant.

Qwen gets some variety out of the same control. Blackheads need a longer hold, and a cyst takes three squeezes. There are five areas to unlock and an endless mode. In the browser test, ten well-timed releases on the first cheek produced a ×10 combo and an S grade.

The main thing I’d fix is rotation on mobile. Turning the emulated phone to landscape after the first pop left five of the nine remaining spots below the screen. The canvas resized correctly. The spots kept their portrait coordinates.

![A pale marker travels around the selected spot. The green segment is the release window.](/content/images/pimple-popping-qwen-action.webp)

[Opening screen](/content/images/pimple-popping-qwen-play.webp) · [Round result](/content/images/pimple-popping-qwen-result.webp) · [Phone view](/content/images/pimple-popping-qwen-mobile.webp)

## Claude drew a face that reacts

Claude Opus 5.5 in Claude

In Zit Zen, the client’s eyes follow the pointer. When I press a spot, the camera moves in and two blue-gloved fingers squeeze from either side. Holding too long makes the client wince. Once the five spots are clear, the game gives me a cotton pad to wipe away the residue.

Claude fits the faces, gloves, pressure simulation and cleanup into a single 47 KB HTML file. I can appreciate the work that went into making the face react, but I found the cartoon features a little too childish. Zooming in on them made that more noticeable. By the time the cotton pad appeared, I would have been happy to go straight to another spot.

![The camera follows the squeeze. The ring and the client’s expression give two ways to read the pressure.](/content/images/pimple-popping-claude-action.webp)

[Opening screen](/content/images/pimple-popping-claude-play.webp) · [Round result](/content/images/pimple-popping-claude-result.webp) · [Phone view](/content/images/pimple-popping-claude-mobile.webp) · [Wiping stage](/content/images/pimple-popping-claude-wipe.webp)

## Codex made the best-looking face

GPT-6.2 Astra in Codex

Soft Spot has my favorite artwork of the four. The portrait looks like a clay figure, right down to the texture of the lavender headband. Codex used an image generator for the portrait and the three tool icons. The illustrations look like they belong together, and the face is pleasant to spend time with.

The controls are carefully built too. Two fingers can pinch inward on a touchscreen. The mouse can push from one side, and Space works on a focused spot. A magnified inset shows what the fingertips would otherwise cover. In the reload test, a forehead spot left 42% cleared came back at exactly 42%. Of the four, this is the face I’d use in a screenshot of the game. When playing, I still preferred Qwen’s straightforward press and release.

![A magnified inset shows the emerging plug and how much of this spot has cleared.](/content/images/pimple-popping-codex-action.webp)

[Opening screen](/content/images/pimple-popping-codex-play.webp) · [Round result](/content/images/pimple-popping-codex-result.webp) · [Phone view](/content/images/pimple-popping-codex-mobile.webp)

## Gemini built a spa session

Gemini 4 Neon in Antigravity

PoreZen opens on a nose with a cluster of small pores. The vacuum can clear several in a sweep. A sealed cheek spot takes a different sequence. It opens with the lancet, produces a ribbon under pressure, and can take a star patch afterwards. The ribbon is made of connected points that move as it grows. The first test session ended with a before-and-after view and a receipt for 20 pores, one patch and a 23.8 mm ribbon.

This was the version where the extra steps got in my way most. On a phone I was looking between the instructions, the tool dock and the face to work out what to do next. I had much the same reaction to the face as I did in Claude’s version. The childlike drawing put me off, particularly at the scale it occupies on a small screen.

![After the lancet opens a sealed cheek spot, squeezing feeds a ribbon onto the skin.](/content/images/pimple-popping-gemini-action.webp)

[Opening screen](/content/images/pimple-popping-gemini-play.webp) · [Round result](/content/images/pimple-popping-gemini-result.webp) · [Phone view](/content/images/pimple-popping-gemini-mobile.webp)

## What I could measure about cost

OpenRouter recorded 89 requests, 9.73 million tokens and a 93.5% cache hit rate that day. That last figure helps explain the small bill. The coding session repeatedly sent context that the provider could serve from cache. I only have the daily total, so there’s a little uncertainty in attributing the full eleven cents to the game.

![OpenRouter dashboard showing 11 cents spent, 89 requests, 9.73 million tokens, a 93.5 percent cache hit rate and a blended rate of one cent per million.](/content/images/pimple-popping-openrouter-day.webp)

My OpenRouter activity on 8 December. The dashboard rounds the blended rate to $0.01 per million tokens.

Public text API rates checked 8 December 2026. USD per million tokens, standard uncached input and output.

| Model | Input | Output | Public parameter count | Price source |
| --- | ---: | ---: | --- | --- |
| Claude Opus 5.5 | $4 | $20 | Unverified | [Anthropic](https://www.anthropic.com/claude/opus) |
| GPT-6.2 Astra | $8 | $40 | Unverified | [OpenAI](https://developers.openai.com/api/docs/models/gpt-6.2-astra) |
| Qwen4-35B-A3B | $0.039 | $0.29 | 35B total, 3B active per token | [OpenRouter](https://openrouter.ai/qwen/qwen4-35b-a3b) |
| Gemini 4 Neon | $3 | $15 | Unverified | [Google](https://blog.google/innovation-and-ai/models-and-research/gemini-models/introducing-gemini-4-neon/) |

Qwen is the one model here for which I could verify the size. It has 35 billion parameters in total and activates about 3 billion per token. Its row shows OpenRouter’s starting rate. Individual providers can charge more. For the other three I have published API rates and no comparable session bills or verified parameter counts. The Codex build also used image generation, which the text rates don’t cover. [Qwen model card](https://huggingface.co/Qwen/Qwen4-35B-A3B) · [OpenRouter provider rates](https://openrouter.ai/qwen/qwen4-35b-a3b)

## Which version I’d keep working on

I’d keep Qwen’s version and fix the spots that disappear when the phone turns. Codex made the face I liked looking at most, but playing Qwen convinced me that a full face was optional for this particular idea. What I wanted from the next spot was a slightly different feel under pressure. Qwen could give me that with a longer hold and the same small green arc.

**Test notes.** Codex ran each original build locally in Chrome 158, captured the desktop at 1440 × 900 and tested touch in an emulated 390 × 844 phone viewport. The automated runs used game state to locate spots and time inputs. The scores above come from those runs.

**Build sizes.** The shipped HTML, CSS and JavaScript totaled 47.1 KB for Claude, 61.5 KB for Codex, 71.3 KB for Qwen and 138.4 KB for Gemini, measured in decimal KB before compression. Including the bundled font, artwork and font license brought the Codex build to 765.8 KB. Claude loads an external display font.
