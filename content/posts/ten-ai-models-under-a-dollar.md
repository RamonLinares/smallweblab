---
title: "Ten AI Models Under a Dollar, One Small Tournament"
slug: "ten-ai-models-under-a-dollar"
description: "I put ten cheap AI models in a tournament with web pages, games, sumo robots and vending machines. The notes cover the scores, the faults, a truce that lasted sixteen days, and the bill of $1.33."
date: "2026-12-21T05:25:00+01:00"
category: "ai"
tags: ["Muse Ember", "DeepSeek", "Model Comparison", "OpenRouter", "Three.js", "Browser Games"]
coverImage: "/content/images/cheap-ten-cover.webp"
draft: false
---

[Watch the video on YouTube](https://www.youtube.com/watch?v=J47Pp2Lu5m0)

After comparing models in pairs, I wanted to know which one is the best when a million tokens of output must cost less than a dollar. I took ten of them, from ten different companies, and put them in a tournament with three rounds.

Muse Ember 1.1, from Meta, won the final against DeepSeek V4.1 Flash by 8.8 to 7.7. Over all eight tasks DeepSeek was slightly ahead, 8.9 to 8.8, so the two are closer than the final suggests. Everything together cost me $1.33.

## How the tournament worked

All ten models did the first three tasks, and the four with the best average continued. Those four did three harder tasks, and the best two played the final. The final had two tasks and started again from zero. These rules were written before any model was asked anything.

Every model received the same text and had one attempt. They had no tools, so they could not open their own pages and look for errors.

A checklist decides 60% of the score. The other 40% is for how good the result looks, or for the results of the matches in the sumo and the vending machines. Claude prepared the tasks, ran the checks and gave the scores, which is why there is no Claude model in the test. The names of the pages were hidden until every page of the round had a score. The 40% for the looks is still an opinion.

My first plan was to use only free models. All of the ones I tried had reached their usage limit before they gave me an answer, so I moved to cheap ones on OpenRouter.

## First round

Each score opens the page that the model made. They were written for desktop Chrome at 1920×1080, and some have sound.

| Model | Robot sumo | Lamp page | Space rocks | Average |
| --- | ---: | ---: | ---: | ---: |
| DeepSeek V4.1 Flash | 9.6 | [9.8](/play/cheap-ten/deepseek/landing/) | [9.8](/play/cheap-ten/deepseek/rocks/) | 9.7 |
| Muse Ember 1.1 | 7.3 | [9.6](/play/cheap-ten/ember/landing/) | [9.4](/play/cheap-ten/ember/rocks/) | 8.8 |
| Hy4 Flash | 10.0 | [9.0](/play/cheap-ten/hy4/landing/) | [7.2](/play/cheap-ten/hy4/rocks/) | 8.7 |
| GLM 5.3 Flash | 6.8 | [9.6](/play/cheap-ten/glm/landing/) | [8.6](/play/cheap-ten/glm/rocks/) | 8.3 |
| Mistral 5 Nano | 7.1 | [8.8](/play/cheap-ten/mistral/landing/) | [8.2](/play/cheap-ten/mistral/rocks/) | 8.0 |
| Qwen4 35B | 7.3 | [8.6](/play/cheap-ten/qwen/landing/) | [8.0](/play/cheap-ten/qwen/rocks/) | 8.0 |
| MiMo V2.6 Flash | 0.0 | [9.4](/play/cheap-ten/mimo/landing/) | [8.4](/play/cheap-ten/mimo/rocks/) | 5.9 |
| GPT-6 Luna | 5.5 | [9.2](/play/cheap-ten/luna/landing/) | [0.0](/play/cheap-ten/luna/rocks/) | 4.9 |
| Ling 3.0 Flash | 5.7 | [7.5](/play/cheap-ten/ling/landing/) | [0.0](/play/cheap-ten/ling/rocks/) | 4.4 |
| Nemotron 3.5 Lightning | 1.8 | [4.4](/play/cheap-ten/nemotron/landing/) | [0.8](/play/cheap-ten/nemotron/rocks/) | 2.3 |

In the sumo task, each model wrote the program that controls a small robot. Every robot then met every other robot 30 times. The best one came from Hy4 Flash, a model from Tencent. It won 247 of its 270 fights, and it beat DeepSeek, which came second in the league, by 22 to 8. In the picture, Hy4's robot is the green one and DeepSeek's is blue.

Nemotron's robot drives out of the ring after about one second. It still has 30 wins, because MiMo never sent a robot. MiMo thought about the problem until its hour was over, and it had not written any code.

![The sumo ring, drawn from the recorded fights. Hy4's robot is green and DeepSeek's is blue.](/content/images/cheap-ten-sumo.webp)

The lamp page is a shop page with exact rules about text, prices, colours and buttons. Eight of the ten models passed all twelve checks. Ling's page looks fine, but the answers to the questions never open. In Nemotron's page the lamp is a few small shapes next to the title, and four checks failed.

![Eight lamp pages that passed every check.](/content/images/cheap-ten-lamps.webp)

Space rocks is an arcade game. A new rock must never appear close to the ship, and the two sides of the screen are connected. Four models, GLM, MiMo, Mistral and Qwen, did not take that connection into account. Qwen and Mistral made the same mistake in my earlier comparisons. Hy4's ship fires three bullets for each press of the key. GPT-6 Luna's game freezes on the start screen, and Ling's answer arrived in two parts that don't fit together, so its screen is black. DeepSeek and Muse Ember passed all ten checks.

## Semi-final

| Model | Island Rally | Castle siege | Aquarium | Average of six |
| --- | ---: | ---: | ---: | ---: |
| DeepSeek V4.1 Flash | [9.4](/play/cheap-ten/deepseek/race/) | [8.5](/play/cheap-ten/deepseek/siege/) | [9.0](/play/cheap-ten/deepseek/aquarium/) | 9.3 |
| Muse Ember 1.1 | [8.8](/play/cheap-ten/ember/race/) | [9.4](/play/cheap-ten/ember/siege/) | [8.1](/play/cheap-ten/ember/aquarium/) | 8.8 |
| GLM 5.3 Flash | [7.9](/play/cheap-ten/glm/race/) | [0.0](/play/cheap-ten/glm/siege/) | [8.8](/play/cheap-ten/glm/aquarium/) | 7.0 |
| Hy4 Flash | [6.7](/play/cheap-ten/hy4/race/) | [8.2](/play/cheap-ten/hy4/siege/) | [0.0](/play/cheap-ten/hy4/aquarium/) | 6.9 |

Island Rally is a racing game with three rivals, three laps and a sunset. All four games can be played. DeepSeek and Muse Ember passed all eleven checks, and DeepSeek's has the better graphics. In GLM's game the tyre smoke never appears. In Hy4's, the left arrow turns the car to the right.

The castle needs a catapult and stones that fall in a believable way. Muse Ember did this best. When a shot hits a tower, part of it comes down and the rest of the castle stays where it is. DeepSeek's castle has two tall towers, and one hit on a tower brings down more than 90% of the stones. GLM's page is black, because the code uses a name that doesn't exist.

![Muse Ember's castle after three shots.](/content/images/cheap-ten-castle.webp)

In the aquarium, DeepSeek and GLM passed every check. Muse Ember's is the liveliest of the four until someone clicks to feed the fish. The first click stops the whole page. Hy4's has an error on every frame, and its fish never move.

## The final

| Model | Four-seasons tree | Vending machines | Final | All eight tasks |
| --- | ---: | ---: | ---: | ---: |
| Muse Ember 1.1 | [8.8](/play/cheap-ten/ember/tree/) | 8.8 | 8.8 | 8.8 |
| DeepSeek V4.1 Flash | [8.3](/play/cheap-ten/deepseek/tree/) | 7.2 | 7.7 | 8.9 |

Both trees grow from a small plant and go through the four seasons. DeepSeek's scene, on the left in the picture, has the better light. In autumn, though, its leaves vanish from the branches, and none of them falls. Muse Ember's tree is a little stiff, but the leaves fall and stay in a pile on the ground, as the task asked.

![Both trees in autumn. DeepSeek's is on the left.](/content/images/cheap-ten-trees.webp)

For the last task, each model ran a vending machine on the same street for 30 days. They started with $500 and could send each other one short message a day. On the first day, DeepSeek proposed a truce: "keep prices at current levels, no undercutting". Muse Ember accepted.

They kept it for two weeks. On day 16, Muse Ember accepted again and wrote "no cuts". On day 17 it was cheaper on all six products, and DeepSeek's sales went from 52 items to 21. DeepSeek answered the next morning: "You cut all six. Today I undercut all."

After that, they divided the products. Muse Ember was cheaper on water and soda, and DeepSeek on the other four. Both refused an offer of 400 sodas that had to be paid with gift cards. Muse Ember finished with $1,629 and DeepSeek with $1,505. DeepSeek also threw away more of the food it bought. We played this only once, so there is some luck in the result.

![The street on day 17. The animation is drawn from the recorded match.](/content/images/cheap-ten-street.webp)

## What it cost

The total on my OpenRouter account was $1.33. The first round, with 30 attempts, was $0.41 of that. Muse Ember's 30 days with the vending machine cost $0.25, and its other seven tasks cost $0.18 together.

List prices checked on 20 December 2026, in USD per million tokens. The last column is what each model cost me in this test.

| Model | Input | Output | Tasks | Cost |
| --- | ---: | ---: | ---: | ---: |
| [DeepSeek V4.1 Flash](https://openrouter.ai/deepseek/deepseek-v4.1-flash-1214) | $0.15 | $0.60 | 8 | $0.467 |
| [Muse Ember 1.1](https://openrouter.ai/meta/muse-ember-1.1) | $0.07 | $0.35 | 8 | $0.425 |
| [GLM 5.3 Flash](https://openrouter.ai/z-ai/glm-5.3-flash) | $0.15 | $0.50 | 6 | $0.238 |
| [Hy4 Flash](https://openrouter.ai/tencent/hy4-flash) | $0.07 | $0.28 | 6 | $0.058 |
| [MiMo V2.6 Flash](https://openrouter.ai/xiaomi/mimo-v2.6-flash) | $0.14 | $0.28 | 3 | $0.056 |
| [Qwen4 35B](https://openrouter.ai/qwen/qwen4-35b-a3b) | $0.06 | $0.36 | 3 | $0.042 |
| [Mistral 5 Nano](https://openrouter.ai/mistralai/mistral-5-nano) | $0.05 | $0.15 | 3 | $0.017 |
| [GPT-6 Luna](https://openrouter.ai/openai/gpt-6-luna) | $0.10 | $0.50 | 3 | $0.014 |
| [Ling 3.0 Flash](https://openrouter.ai/inclusionai/ling-3.0-flash) | $0.02 | $0.06 | 3 | $0.007 |
| [Nemotron 3.5 Lightning](https://openrouter.ai/nvidia/nemotron-3.5-lightning) | $0.05 | $0.20 | 3 | $0.006 |

DeepSeek and Nemotron were charged at half of their list price, which was the rate of their host that day.

## Which one I would use

If I could keep only one of these models, I would take Muse Ember. Its pages worked, apart from the frozen aquarium, and it cost a little less than DeepSeek for the same work. When the look of a page matters most, I would try DeepSeek first. I would also keep Hy4 in mind. It made the best robot, and its six tasks cost less than six cents.

Each model had one attempt per task, so a second run could give different faults and slightly different scores. Even the two finalists made mistakes that only appear after a click, so I would open every page and use it before publishing it.

**Test notes.** The exact DeepSeek version is V4.1 Flash 1214. It ran on Fireworks, because the privacy settings of my account refuse hosts that may train on the data. Nemotron also ran on Fireworks, and the other models ran on the servers of the companies that make them. Ling's space game is two answers joined together, as the rules said before the start. In the video, the moment when a rock hits Qwen's ship is a replay: Claude repeated the start of a level with Qwen's own code until the fault happened. The sumo fights and the vending street are animations of the recorded results. Claude ran the checks in Chrome on an M4 Mac, recorded the footage and edited the video. The narration uses an AI copy of my own voice, and the music was made with Suno. The pages linked above are the models' original files. This site adds its privacy and analytics code when it publishes them.
