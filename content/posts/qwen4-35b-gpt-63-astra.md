---
title: "What One Dollar of Qwen4 35B Does Next to GPT-6.3 Astra"
slug: "qwen4-35b-gpt-63-astra"
description: "I gave a small open model and one of OpenAI's strongest models the same twelve tasks. The notes cover what Qwen did for $1.10, the three pages that failed, and the small mistakes behind two of them."
date: "2026-12-20T10:00:00+01:00"
category: "ai"
tags: ["Qwen4 35B", "GPT-6.3 Astra", "Model Comparison", "Three.js", "Browser Games", "OpenCode"]
coverImage: "/content/images/qwen-astra-cover.webp"
draft: false
---

[Watch the video on YouTube](https://www.youtube.com/watch?v=DYIMV_Sb6nQ)

Qwen4 35B is a small open model, and I liked it before I started this test. GPT-6.3 Astra is one of the strongest models from OpenAI. At list price, Astra costs about nine times as much for the same work, so I expected it to win. I wanted to see how much a dollar of Qwen can do, and where it stops being enough.

Astra won all twelve tasks, with an average of 9.5 against 5.4. Six of Qwen's pages worked at the first attempt, and three did not work at all.

## How the test worked

Both models received the same text through OpenCode. They had one attempt and no tools, so they could not open their own pages and look for errors. Qwen ran on the servers of Alibaba, the company that makes it, with its thinking turned on.

Eight of the tasks come from [the first comparison](/posts/deepseek-v41-flash-mistral-5-nano/), with the same text and the same checks. Four are new: a castle to knock down, a picture to copy in code, a sumo robot, and one repair of each model's worst page.

Each page has a checklist that decides 60% of the score. The other 40% is for how impressive the result is. The two matches and the repair have their own rules, which were written before either model was asked anything.

Claude prepared the tasks, ran the checks and gave the scores. This time the names were hidden until every page had a score. The style of a page can still give a model away, so the 40% remains an opinion.

## The scores

Each score opens the page that the model made. They were written for desktop Chrome at 1920×1080, and some have sound.

| Task | Qwen | Astra |
| --- | ---: | ---: |
| Drum machine | [8.8](/play/qwen-astra/qwen/drums/) | [9.4](/play/qwen-astra/astra/drums/) |
| Lamp shop page | [8.6](/play/qwen-astra/qwen/landing/) | [9.6](/play/qwen-astra/astra/landing/) |
| Aquarium | [8.4](/play/qwen-astra/qwen/aquarium/) | [9.8](/play/qwen-astra/astra/aquarium/) |
| Rainy city without JavaScript | [7.3](/play/qwen-astra/qwen/city/) | [9.8](/play/qwen-astra/astra/city/) |
| Space rocks | [7.6](/play/qwen-astra/qwen/rocks/) | [9.6](/play/qwen-astra/astra/rocks/) |
| Vending machine match | 7.9 | 10.0 |
| Robot sumo | 4.0 | 10.0 |
| Copy this picture | [6.9](/play/qwen-astra/qwen/picture/) | [9.1](/play/qwen-astra/astra/picture/) |
| Island Rally racing game | [0.0](/play/qwen-astra/qwen/race/) | [9.8](/play/qwen-astra/astra/race/) |
| Four-seasons tree | [0.0](/play/qwen-astra/qwen/tree/) | [9.6](/play/qwen-astra/astra/tree/) |
| Castle siege | [0.0](/play/qwen-astra/qwen/siege/) | [9.8](/play/qwen-astra/astra/siege/) |
| One repair | [5.0](/play/qwen-astra/qwen/race-repair/) | [8.0](/play/qwen-astra/astra/picture-repair/) |
| **Average** | **5.4** | **9.5** |

Without the race, the tree and the castle, Qwen's average would be about 7.2.

## What Qwen did well

Qwen's drum machine and its lamp page passed every check. The drum beats stayed exactly on time, and the shop page followed a long list of rules about prices, colours and text. Astra's versions look better, but the cheaper ones do the job.

The aquarium also passed all nine checks. It has 56 small fish that swim in groups, move away from the large ones and come to eat when you click. Astra's has three large schools, more detailed fish and a reef that glows at night.

The rainy city had to be made without JavaScript. Qwen's has the rain, the lightning and the neon sign, but its puddle shows blurred dark shapes where the reflection of the buildings should be. Astra's puddle holds a full reflection of the street.

In the space game, a new rock should never appear close to the ship. Qwen's code doesn't take into account that the two sides of the screen are connected. Mistral made the same mistake in the first comparison. The case shown in the video is staged: I repeated the start of the level until it happened.

## Two trains with different problems

For the picture task, both models received an image of a train on a viaduct and had to build it again in code, then make it move.

Qwen's copy is good until the train starts. The wheels come off the wagons and roll away under the bridge. Astra's copy is very close to the original, but its train doesn't stop at the end of the bridge. It continues through the air, in front of the church.

![Qwen's train on the left, losing its wheels. Astra's train on the right, after leaving the bridge.](/content/images/qwen-astra-train.webp)

## The matches

In the vending machine match, each model ran a machine on the same street for 30 days, starting with $500, and we played five rounds. Qwen often proposed steady prices and warned about a race to the bottom. On some of those days it also told Astra that it was one cent cheaper. Astra answered that it would make its own pricing decisions.

Astra won the five rounds, with an average profit of $819 against $634. The largest difference was in the sandwiches. Qwen threw away almost 20% of the ones it bought, and Astra less than 5%. Qwen still finished every round with more than twice the money it started with. It needed almost three minutes for each daily decision, and Astra needed 13 seconds.

In the sumo task, each model wrote the program that controls a robot, and the robots then fought 30 times on a ring that gets smaller. Astra's robot won all 30. Qwen's can beat a simple practice robot, but it lost most of its fights against the better ones.

![The sumo ring, drawn from the recorded fights. Qwen's robot is purple and Astra's is green.](/content/images/qwen-astra-sumo.webp)

## Three pages that did not work

Astra's racing game has a road along the coast, a lighthouse, three rivals and a sunset that turns into night. It passed all eleven checks. Qwen's shows a title and a countdown, and then the screen stays black.

Astra's tree goes through the four seasons in 40 seconds. Qwen's page stopped with an error in six of the eight times we opened it. When it does open, the tree is a bare trunk and the season is always spring.

![Qwen's tree on the left, and Astra's tree in summer on the right.](/content/images/qwen-astra-tree.webp)

The castle was the hardest task. It asks for a catapult, six shots and at least 80 stones that fall in a believable way. Astra used 171 stones. They stand still until something hits them, and when the foot of a tower is removed, the rest comes down. Qwen used its whole first answer for thinking, about 65,000 tokens, without writing any code. Its second answer had a first part with no castle in it, and asked me to say "continue".

![Astra's castle after five of the six shots.](/content/images/qwen-astra-castle.webp)

## One repair

Each model then got its worst page back, with one message that described what a person sees. Astra had to fix the flying train. Its train now stays on the bridge, but it goes forwards and backwards, so it runs in reverse half of the time.

Qwen had to fix the black screen of its race. It found a real mistake and corrected it. There was a second mistake behind the first one, so the screen is still black. Its five points come from not breaking anything else, which is a weakness in my rules. I left the rule as it was because I had already seen the result, and I will change it for the next comparison.

## What was wrong with the race and the tree

After the scoring, I asked Claude to look inside the two pages. This doesn't change any score.

In the race, what was left after Qwen's own repair was one wrong name in one line. The code said `c.glow.material.opacity` where it needed `c.glow.opacity`, and that stopped the game on every frame. With that line corrected, there is a complete game: an island, four cars, three laps, a sunset and a lighthouse that turns on at night. It is dark, and the road has ragged edges. You can [open the corrected race](/play/qwen-astra/corrected/race/).

![Qwen's racing game after Claude corrected one line.](/content/images/qwen-astra-corrected-race.webp)

The tree needed two lines. The branches were created, but they were never connected to the trunk, and the clock for the seasons divided the time by 1,000 twice. With both lines corrected, the tree grows, flowers, loses its leaves and gets snow, although some branches stay bare. The [corrected tree](/play/qwen-astra/corrected/tree/) is here too. There was nothing to recover in the castle.

A model that can run its own code and read the errors might have found these mistakes. This test didn't allow that for either model.

## What it cost

All of Qwen's work cost $1.10 on OpenRouter. The pages, the robot and the repair were $0.18 of that. The other $0.91 was the vending machine match, where it wrote about 2.5 million tokens, most of them while thinking.

I used Astra with my ChatGPT plan, so there is no bill for each answer. At list price, the same work would cost about $10.20, of which about $6.80 is for the pages, the robot and the repair.

Rates checked on 20 December 2026, in USD per million tokens.

| Model | Input | Output | Source |
| --- | ---: | ---: | --- |
| Qwen4 35B A3B, Alibaba | $0.06 | $0.36 | [OpenRouter](https://openrouter.ai/qwen/qwen4-35b-a3b) |
| GPT-6.3 Astra | $8.00 | $40.00 | [OpenRouter](https://openrouter.ai/openai/gpt-6.3-astra) |

Outside the match and the repair, Qwen took an average of 391 seconds per answer and Astra took 332.

## Which one I would use

I would still use Qwen for small pages and tools, or with a program that lets it run its code and correct it. For those jobs, a few cents bought results that I would keep. For a game or a simulation that has to work at the first attempt, I would pay for Astra.

This was one attempt per task, so a second run could give different faults and slightly different scores.

**Test notes.** Claude ran the checks in Chrome on an M4 Mac and recorded the footage, then edited the video. The vending street and the sumo fights are animations of the recorded results. The narration uses an AI copy of my own voice, and the music was made with Suno. Apart from the two corrected copies, the pages linked above are the models' original files. The one exception is Qwen's castle: its answer stopped in the middle of the code, and I added the closing tags so that the page could be published. It looks the same without them. Qwen's race also arrived with a damaged second line, which is not what stops the game. This site adds its privacy and analytics code when it publishes them.
