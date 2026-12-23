---
title: "Which AI animates a picture best? Four models and a koi pond"
slug: "koi-pond-picture-to-life"
description: "Claude Opus 5.6, GPT-6.3 Astra, Gemini 4 Neon and Kimi K3.1 Pro got one picture of a koi pond and had to rebuild it as a moving web page. The notes cover both rounds, the scores, the mistakes and the costs, and all eight pages are here to open."
date: "2026-12-23T04:37:00+01:00"
category: "ai"
tags: ["Claude Opus 5.6", "GPT-6.3 Astra", "Gemini 4 Neon", "Kimi K3.1 Pro", "Model Comparison", "Three.js", "WebGL"]
coverImage: "/content/images/koi-pond-cover.webp"
draft: false
---

[Watch the video on YouTube](https://www.youtube.com/watch?v=LSNogtS4_dM)

I gave four AI models the same picture of a koi pond, and asked them to rebuild it as a web page that moves. They could only use code, and the picture itself could not be in the file. The models were Claude Opus 5.6, GPT-6.3 Astra, Gemini 4 Neon and Kimi K3.1 Pro.

The picture is not a photo. I made it with Nano Banana 3 in Gemini. It shows ten koi, three groups of lily pads, a wooden bridge and a lot of pebbles.

![The picture that every model got. It was made with Nano Banana 3 in Gemini.](/content/images/koi-pond-picture.webp)

## How the test worked

There were two rounds. In the first one, each model had one attempt and could not see its result. In the second one, it got the original picture again, with a screenshot of its own page. It had to name the biggest differences, and then correct them, also in one attempt.

Each page has a score out of 10. Ten checks with a yes or no decide 60% of it, for example whether the fish bend when they swim, or whether they stay under the lily pads. The other 40% is for how real the page looks.

Claude prepared the test, and a Claude model is also one of the players. The scores come from Claude Sonnet 5.6. It saw the pages with letters and no names, and it was not told that a Claude model took part. It is still a Claude judge with a Claude player, so I also chose my own favourite before I knew the names.

## The scores

Each score opens the page as the model wrote it. They were made for desktop Chrome at 1920×1080, and they need a few seconds to start.

| Model | Round one | Round two |
| --- | ---: | ---: |
| Claude Opus 5.6 | [8.5](/play/koi-pond/opus/round1/) | [8.7](/play/koi-pond/opus/round2/) |
| GPT-6.3 Astra | [0.0](/play/koi-pond/astra/round1/) | [8.4](/play/koi-pond/astra/round2/) |
| Kimi K3.1 Pro | [6.7](/play/koi-pond/kimi/round1/) | [7.7](/play/koi-pond/kimi/round2/) |
| Gemini 4 Neon | [6.0](/play/koi-pond/neon/round1/) | [7.0](/play/koi-pond/neon/round2/) |

Opus and Astra are very close in the second round. Both passed all ten checks, and the difference comes only from how real the pages look. I would not read much into 0.3 points.

My own favourite is the [first page from Opus](/play/koi-pond/opus/round1/), before its corrections.

## Round one

![Round one: Kimi and Neon above, Opus and Astra below. Astra's page is black.](/content/images/koi-pond-round-one.webp)

Kimi put the bridge and the leaves in the right place, but eight of its ten fish are completely white. In Neon's page the fish have colours, but two large pieces of grass lie on the water, and the bridge is almost black.

Opus was very close to the picture from the start. Its colours are too yellow, and there are big white spots in the water on the left.

Astra's page is black. One setting for the shadows of the fish is written with two different precisions in two parts of the code. The browser does not accept that, so it draws nothing. A page that shows nothing gets zero points.

## Round two

![Round two, in the same order: Kimi, Neon, Opus and Astra.](/content/images/koi-pond-round-two.webp)

All four models found real faults in their own pages. Kimi wrote that "the koi lost most of their red and black markings", and the markings came back. Neon removed the grass, which it called "rectangular green bank slabs overlapping the pond", and gave the bridge the colour of wood.

Opus wrote that its stones were "lumpy, orange and high-contrast". It corrected five things, and it added that it could not run the page, so it had not checked the result.

Astra wrote: "The screenshot is entirely black". It corrected the error and wrote most of the page again. It also added a simpler version of the scene, in case the first one fails again. Its score went from 0 to 8.4.

## Small differences

Three of the pages run at 60 pictures per second on my MacBook Air M4. Neon's first page ran at 50, and after the corrections it was down to 34.

In the second page from Opus the fish are very slow at the beginning. It did this on purpose, so that the page looks like the picture when it opens.

The water under the bridge is dark in the picture, with a little blue sky in it. Opus gets very close to that. Astra has the blue sky too, but it looks like a piece of blue paper.

## The other three pictures

The pond was one of four pictures. I also gave the models a café window in the rain, a coffee machine and a lighthouse. These are the scores after the second round:

| Model | Café window | Koi pond | Coffee machine | Lighthouse | Average |
| --- | ---: | ---: | ---: | ---: | ---: |
| GPT-6.3 Astra | 9.0 | 8.4 | 8.7 | 7.8 | 8.47 |
| Claude Opus 5.6 | 8.4 | 8.7 | 8.0 | 8.4 | 8.38 |
| Gemini 4 Neon | 7.5 | 7.0 | 6.6 | 4.1 | 6.30 |
| Kimi K3.1 Pro | 0.0 | 7.7 | 6.3 | 3.4 | 4.35 |

With all four pictures, Astra is a little ahead of Opus.

I don't agree with many of these numbers. For me, only the pond is good enough, and the other three pictures look bad in the pages of all four models. The checks explain a part of this. A page can have every object in the right place, pass all ten checks, and still not look real. In the next visual test, how real a page looks will count for more. That is also why the video is only about the pond.

## What it cost

| Model | List price, input / output | Tokens written | Cost at list price |
| --- | ---: | ---: | ---: |
| Claude Opus 5.6 | $4 / $20 | 408,006 | $10.39 |
| GPT-6.3 Astra | $8 / $40 | 178,228 | $8.14 |
| Gemini 4 Neon | $3 / $15 | 460,190 | $7.96 |
| Kimi K3.1 Pro | $2 / $10 | 286,480 | $3.32 |

List prices are in USD per million tokens. The table counts all eight answers of each model, for the four pictures. I paid for Neon and Kimi through OpenRouter. Opus and Astra ran on my normal plans.

## The limits of this test

This was one picture with one attempt in each round, so a second run could give another order. Astra's black page shows how much can depend on one small error.

The conditions were also not exactly the same. Opus ran in Claude Code, which compressed the picture more than the others got it: the same size in pixels, but a smaller file. The other three ran in OpenCode. All of them used the default thinking setting and had no tools.

One answer was repeated. Neon's second café page got a wrong screenshot because of a mistake in Claude's script, so it was asked again with the right one. Two other long answers from Neon, the first café and the first coffee machine, reached their limit, and OpenCode asked it to go on. These three answers were not for the pond.

**Test notes.** The scores were planned to be mine. After the answers came in, I asked Claude to do it, so new Claude Sonnet 5.6 conversations judged the lettered pages. Two judges looked at every picture, and a third one decided the 6 of 256 checks where they differed. After the names were opened, Claude found that the judges had missed one note about the coffee machine. That check was asked again without names, four pages gained a point, and the order did not change. Two of the checks, for errors and speed, were measured by a program. Claude also edited the video and helped with this article. The narration uses an AI copy of my own voice, and the music was made with Suno. The pages linked above are the models' original files. This site adds its privacy and analytics code when it publishes them.
