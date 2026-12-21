---
title: "The best AI my M4 Macbook Air can run, against GPT-6.3"
slug: "best-ai-my-laptop-can-run"
description: "I tried three open models small enough for a MacBook Air with 24 GB on the same 3D game, gave them four kinds of help, and compared the best one with GPT-6.3 Astra's single answer. The notes cover the scores, the faults, the costs and a run on the laptop itself."
date: "2026-12-21T19:50:00+01:00"
category: "ai"
tags: ["Gemma 4", "Ministral", "Qwen3.5", "GPT-6.3 Astra", "Local Models", "Ollama", "Three.js", "Browser Games"]
coverImage: "/content/images/laptop-ladder-cover.webp"
draft: false
---

[Watch the video on YouTube](https://www.youtube.com/watch?v=um6glN9PMOU)

I wanted to know how good a model can be when it has to run on my own laptop, a MacBook Air M4 with 24 GB of memory. The test was one 3D game, Space Rocks 3D, written as a single HTML file with three.js. GPT-6.3 Astra made it in one attempt and scored 9.6 out of 10. The best laptop model, Gemma 4 26B, reached 5.1, and only after four kinds of help.

## Choosing the models

The Air gives its graphics chip about 16 to 18 GB of the 24 GB, so I set a limit before choosing: the usual 4-bit download of the model on Ollama could be at most 17 GB. I took one model from each of three sizes:

- **Qwen3.5 9B**, the smallest.
- **Ministral 14B**, from Mistral, a 9.1 GB download.
- **Gemma 4 26B**, from Google, the biggest that fits, a 16 GB download. It has 26 billion parameters, but only about 4 billion are used for each word.

Newer 27B models from Qwen exist, but every 4-bit download of them is 18 to 19 GB, so they did not pass the limit.

For the scored runs I used the same models in the cloud, at the precision their hosts serve: Qwen on DeepInfra in bf16, Ministral on Mistral's own servers and Gemma on Google's. That kept the runs fast enough to finish in a day and gave each model its best chance. At the end, I also ran Gemma on the laptop itself, which I describe below.

## The task and the scoring

Every model received the same text. It asks for a ship that turns, thrusts and fires, lumpy rocks that break into smaller ones, a sun, stars and a planet, waves, lives, a score and sounds. It also has a trap: a new rock must never appear close to the ship, and that includes the edges, because the two sides of the screen are connected.

Eleven checks decide 60% of the score. The other 40% is for how good the game looks. Claude prepared the task, ran the checks and gave the scores, with the pages hidden behind letters until every page in the group had a score. The checks for controls, waves and the trap were done by a script that presses real keys and reads the state of the game.

## One shot

| Model | One shot |
| --- | ---: |
| GPT-6.3 Astra | [9.6](/play/laptop-ladder/astra/one-shot/) |
| Ministral 14B | [3.0](/play/laptop-ladder/ministral/one-shot/) |
| Gemma 4 26B | [0.4](/play/laptop-ladder/gemma/one-shot/) |
| Qwen3.5 9B | [0.2](/play/laptop-ladder/qwen/one-shot/) |

Each score opens the page that the model made. They were written for desktop Chrome at 1920×1080, and some have sound.

With one attempt and no tools, Astra passed all eleven checks. Its game has lit low-poly rocks, a large blue planet, sparks, and it ran at 60 frames a second with eleven rocks on screen. The answer took 4.8 minutes.

Ministral's page is the only laptop model's page that shows a scene: a title with a high score over a blue planet and a very small ship. The ship cannot fire, and wave 1 has a single rock. Gemma's page is a neon title box that never starts, because of errors when it loads. Qwen's page stops at line 654 of 684, on `const starField = camera.up.new THREE.Vector3();`, which is not valid JavaScript. One broken line is enough to stop the whole page.

## Four kinds of help

Astra had its one attempt, and the three small models then had four kinds of help, one at a time. Each stage was still a single attempt, and no stage was run again because its result was bad.

1. **Small steps.** The game was built in five steps: the scene, the ship, the rocks, the rules, and the effects.
2. **Tools.** The same five steps, with tools to edit the file and to open the page in Chrome. The model got back the errors and a screenshot.
3. **A notebook.** Every step started a fresh conversation, with a short notes file that the model wrote for its next step.
4. **Tests.** Like the notebook, plus a command that ran six of the automatic checks and said which ones failed. This stage ran three times, and the run that passed the most checks counts.

The limit was 40 tool calls or 60 minutes for each step.

| Model | One shot | Small steps | Tools | Notebook | Tests |
| --- | ---: | ---: | ---: | ---: | ---: |
| Qwen3.5 9B | [0.2](/play/laptop-ladder/qwen/one-shot/) | [0.2](/play/laptop-ladder/qwen/steps/) | [0.9](/play/laptop-ladder/qwen/eyes/) | [0.1](/play/laptop-ladder/qwen/notebook/) | [0.2](/play/laptop-ladder/qwen/tests/) |
| Ministral 14B | [3.0](/play/laptop-ladder/ministral/one-shot/) | [2.8](/play/laptop-ladder/ministral/steps/) | [0.2](/play/laptop-ladder/ministral/eyes/) | [3.4](/play/laptop-ladder/ministral/notebook/) | [2.4](/play/laptop-ladder/ministral/tests/) |
| Gemma 4 26B | [0.4](/play/laptop-ladder/gemma/one-shot/) | [0.4](/play/laptop-ladder/gemma/steps/) | [5.1](/play/laptop-ladder/gemma/eyes/) | [3.8](/play/laptop-ladder/gemma/notebook/) | [5.1](/play/laptop-ladder/gemma/tests/) |

Small steps did not help any of the three. Tools are where Gemma changed. With the screenshots and the errors in front of it, it made the first playable game of the test: a neon title with a high score, a tilted grid, a blue planet, stars, and spiky grey rocks that split into smaller ones with debris. The score goes up when a rock is hit. The ship, though, is a small cyan dot that is hard to see, its thrust is too weak, the rocks do not wrap around the edges, and there is no camera shake. In steps 4 and 5 of that stage, Gemma used all 40 tool calls and the file came out unchanged, because its edits kept missing the text they were meant to replace.

![Gemma 4 26B's game from the tests stage. The ship is the small dot in the middle.](/content/images/laptop-ladder-gemma.webp)

Ministral went the other way. Its best result without tools was the best of the three laptop models, and the tools stage broke its file with a syntax error, so that page scored 0.2. From small steps on, its pages show a real 3D scene, a blue planet with a ring and lumpy coloured rocks, but there is no game around it: no bullets, no wrap-around, and rocks appear next to the ship.

Qwen3.5 9B never drew a ship or a rock in any of the 26 files it produced. In the notebook stage it wrote confident notes, such as "Large rocks → 2 medium rocks + 12 debris pieces", while the screen was black. In the tests stage, its file opened without errors after step 3. In step 4 it gave the size of the ship's flame a Chinese name and left out the space after `var`: `var满身 = ...`. 满身 means "covered all over". The browser reads `var满身` as a single name that was never defined, and the game stops. In step 5 it got two of the six checks to pass for a moment, and then broke the file again in a different place.

## The rematch

For the rematch, the last stage of each laptop model was set against Astra's one shot, decided before any score was known. Both pages were hidden as A and B.

![The four ships, with the rematch scores. Qwen3.5 9B never drew one.](/content/images/laptop-ladder-ships.webp)

Gemma's page passed 6 of the 11 checks and Astra's passed all 11, for 5.1 against 9.6. The test script never managed to lose all three lives in Gemma's game, so its game-over screen could not be checked.

## What it cost

List prices checked on 21 December 2026, in USD per million tokens. The last column is what all five stages cost for each model.

| Model | Host | Input | Output | Cost |
| --- | --- | ---: | ---: | ---: |
| Qwen3.5 9B | DeepInfra | $0.10 | $0.15 | $3.74 |
| Gemma 4 26B | Google | $0.15 | $0.60 | $3.24 |
| Ministral 14B | Mistral | $0.20 | $0.20 | $0.92 |
| GPT-6.3 Astra | ChatGPT plan | | | $0.58 |

Astra's cost is its list price; it actually ran on my ChatGPT plan. The help cost more than the answer: Qwen's training cost more than six times Astra's single answer, and it still scored 0.2. Most of that went on tool steps, where the whole conversation is sent again with every call. Gemma was also slow with tools. Its tools stage took 93 minutes over five steps, and each tests run took 30 to 49 minutes.

## On the laptop

At the end I ran Gemma 4 26B on the Air itself, with Ollama's default 4-bit download, the same prompt, no tools and one attempt. My usual apps stayed open. This run is not scored, and it is not the same build of the model as the one in the cloud.

![Activity Monitor at the end of the laptop run. Ollama uses 15.8 GB.](/content/images/laptop-ladder-laptop.webp)

It took 9 minutes and 44 seconds and wrote about 25 tokens a second. More than half of what it wrote was thinking, before the first line of code. Ollama used 15.8 GB, and the memory pressure went from green to yellow. The swap on the disk was already 5.7 GB before the run and was about 11 GB during it. The Air has no fan.

[The page](/play/laptop-ladder/gemma/laptop/) opens without errors. It has a large blue planet, stars, grey low-poly rocks and a tiny ship that is hard to see against the planet. Enter starts the game, and the score went up to 120 in ten seconds of play.

## Which one I would use

On a laptop like mine, I would take Gemma 4 26B and give it tools. Without tools it made only a title screen, and with them it was the only one of the three to make a game. Without tools, Ministral 14B was the best of the three. The 9B model did not build this 3D game in any stage.

What I take from this test is that the small models are improving, but a MacBook Air cannot yet replace a large model like Astra or Claude Opus for this kind of work. The best result here was about half of Astra's, after much more time and help. Each model had one attempt per stage, so another run could give different faults and slightly different scores.

**Test notes.** The scored runs of the three laptop models used the cloud copies named above, through OpenRouter. The test script plays the game with its own aiming, so it is not perfectly repeatable: Gemma's tests run 3 passed all six automatic checks twice during its own work, and the run that was chosen passed four of six when it was scored. While scoring, Claude found a fault in that script: rocks without a position passed the trap check. Scoring used a corrected copy, and the models kept the original; no score changed because of it. The first one-shot group was not fully blind, because the run log showed the file sizes before the pages were hidden; both of those scores rest mostly on checks a machine ran. One network call failed (Ministral, tests run 3, step 5) and was repeated from the same file. In the laptop run, Ollama's word wrap broke words in the terminal recording, so Claude rebuilt the exact text from the terminal's own commands; the model's code was not edited. Before this test, Qwen4 35B ran the first two stages, but it does not fit the Air and was left out. Claude ran the checks in Chrome on the same M4 Mac, recorded the footage and edited the video. The narration uses an AI copy of my own voice, and the music was made with Suno. The pages linked above are the models' original files. This site adds its privacy and analytics code when it publishes them.
