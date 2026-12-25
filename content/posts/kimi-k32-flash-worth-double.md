---
title: "Kimi K3.2 Flash vs DeepSeek V4.1 Flash vs Mistral 5 Flash: is Kimi worth double?"
slug: "kimi-k32-flash-worth-double"
description: "Three flash models grew a tree, built a helicopter rescue game and programmed fighting robots, first mostly without tools and then with them. You can play the three games and open all the trees here. The notes cover the scores, the costs and the limits of the test."
date: "2026-12-25T13:43:00+01:00"
category: "ai"
tags: ["Kimi K3.2 Flash", "DeepSeek V4.1 Flash", "Mistral 5 Flash", "Flash Models", "Benchmarks", "Three.js"]
coverImage: "/content/images/flash-trio-cover.webp"
draft: false
---

[Watch the video on YouTube](https://www.youtube.com/watch?v=29LQKY754BU)

Kimi K3.2 Flash costs $1.20 per million written tokens. DeepSeek V4.1 Flash and Mistral 5 Flash cost $0.60. Before I saw any result, I bet that Kimi would win. All three got the same three jobs: a tree that goes through four seasons, a helicopter rescue game, and a program for a robot that fights the other two.

I lost the bet. DeepSeek won the first round. I then added a second round in which the models could also test their tree and their robot, and Mistral won that one. Kimi made the best game, and with tools it also made the best tree.

## Play the games

These are the final versions, as the models wrote them. This site only adds its privacy button and visitor statistics. They need a computer with a keyboard, and they are heavy for an old laptop.

- [Play Kimi's game](/play/flash-trio/kimi/game/)
- [Play DeepSeek's game](/play/flash-trio/deepseek/game/)
- [Play Mistral's game](/play/flash-trio/mistral/game/)

| Key | What it does |
| --- | --- |
| Enter | Start |
| Up and Down arrows | Fly forwards and backwards |
| Left and Right arrows | Turn |
| W and S | Climb and descend |
| E and Q | Let the rope out and pull it in |
| C | Look down along the rope, and back |
| R | Start again after the end |

If the privacy notice of this site is open, answer it first. Until then it catches the Enter key.

Keep the hook within two metres of a hiker for one second, and the hiker holds on. Then fly back and put the hiker down gently on the landing pad. The rope can be up to 40 metres long, and a long rope helps to stay away from the rock.

The rescue is very hard. We tested the games with a program that only presses the keys. It saved every hiker at least once in every game, but it saved all three on one tank only once, in Kimi's game, in 26 flights. In DeepSeek's and Mistral's games it never saved more than two, in 19 flights each. A person may do better or worse than this program. If you win, I would like to know.

## See the trees

| Model | Round one, no tools | Round two, with tools |
| --- | --- | --- |
| Kimi | [Black page](/play/flash-trio/kimi/tree-round1/) | [Tree](/play/flash-trio/kimi/tree-round2/) |
| DeepSeek | [Tree](/play/flash-trio/deepseek/tree-round1/) | [Tree](/play/flash-trio/deepseek/tree-round2/) |
| Mistral | [Tree](/play/flash-trio/mistral/tree-round1/) | [Tree](/play/flash-trio/mistral/tree-round2/) |

Kimi's first page is black, and that is not a problem with your browser. The page stops with an error before it draws the tree. I left it as it is.

![The trees of round one above, and round two below: Kimi, DeepSeek and Mistral.](/content/images/flash-trio-trees.webp)

## The result

Round one:

| Model | Tree | Game | Robots | Final |
| --- | ---: | ---: | ---: | ---: |
| DeepSeek V4.1 Flash | 7.9 | 7.3 | 10 | 8.40 |
| Mistral 5 Flash | 6.7 | 6.6 | 6.43 | 6.58 |
| Kimi K3.2 Flash | 0 | 8.2 | 5 | 4.40 |

Round two, with tools in every test:

| Model | Tree | Game | Robots | Final |
| --- | ---: | ---: | ---: | ---: |
| Mistral 5 Flash | 7.45 | 6.6 | 10 | 8.02 |
| Kimi K3.2 Flash | 8.35 | 8.2 | 0 | 5.52 |
| DeepSeek V4.1 Flash | 7.75 | 7.3 | 0 | 5.02 |

The final score is the average of the three tests. The game had tools from the start, so it was not repeated, and its score counts in both rounds.

Before the first run I wrote down one rule: Kimi is worth double only if it has the best final score and also wins at least two of the three tests. In round one it won one test. In round two it won two, but it did not have the best final score. By that rule the answer is no in both rounds.

## The tree

This is the prompt from my first episode: one tree goes through four seasons in forty seconds, and every seed grows a different tree.

In round one, nobody could open the page. Kimi made a small object with functions for random numbers, and then used the whole object as a function in three places. The browser stops with "rng is not a function", so there is nothing to score. Mistral's seasons work well, but I noticed that its trees have more branches on the right. We grew 200 of them, and all 200 were heavier on the right.

In round two, every model got its own page back and could look at it up to twelve times. Nobody told the models what we had seen. Kimi saw the error after 11 seconds, corrected it, and then worked for 40 minutes. For me its tree is clearly the best one. It is fuller and more realistic, it moves, and the snow is great. Mistral found the problem with the branches by itself, and in its new version 99 of 200 trees are heavier on the right. DeepSeek's tree got more blossom, and its score stayed about the same.

## The helicopter game

In this test the models could open their game, look at it and correct it from the start, up to twelve times. We filmed the first version that each model looked at and the final version, with the same keys.

![Before on the left, after on the right: Kimi, DeepSeek and Mistral.](/content/images/flash-trio-before-after.webp)

In Kimi's first version the helicopter did not react to the keys, because its position was not a number. In DeepSeek's first version the helicopter could already fly, but the mountain was brown and blurry. In Mistral's first version the rope flew around like a loose wire. All three found and corrected these problems without help.

Kimi used all twelve looks and almost 39 minutes. DeepSeek used twelve looks and 18 minutes, and Mistral nine looks and less than 13 minutes.

I chose my favourite without knowing the names, and it was DeepSeek's game. The judges preferred Kimi's. One reason is the view down along the rope: in the other two games the helicopter covers what is right below it.

## The robots

Each model wrote the program of a robot, and all three robots went into one ring for sixty fights. The last one inside wins. After twelve seconds the ring starts to shrink.

| Wins, of 60 | Round one | Round two |
| --- | ---: | ---: |
| DeepSeek | 28 | 0 |
| Mistral | 18 | 60 |
| Kimi | 14 | 0 |

In round two each model could practise twelve times against simple robots. Mistral watched a fight and saw that its robot left the safe centre and got hit. It changed the plan. The new robot drives to the centre, stays there and turns to face the others, and it won all sixty fights.

![The end of a fight in round two. Mistral's orange robot holds the centre.](/content/images/flash-trio-robots.webp)

Our ring rewards this plan, because it shrinks until there is room for only one robot. A very simple test robot by Claude, which only drives to the centre and stops, won 36 of 60 fights against the same two rivals. It was not scored.

This test decides the table of round two. With only the tree and the game, the scores would be 8.28 for Kimi, 7.53 for DeepSeek and 7.03 for Mistral.

The programs are here as the models wrote them:

| Model | Round one | Round two |
| --- | --- | --- |
| Kimi | [Program](/play/flash-trio/robots/kimi-round1.txt) | [Program](/play/flash-trio/robots/kimi-round2.txt) |
| DeepSeek | [Program](/play/flash-trio/robots/deepseek-round1.txt) | [Program](/play/flash-trio/robots/deepseek-round2.txt) |
| Mistral | [Program](/play/flash-trio/robots/mistral-round1.txt) | [Program](/play/flash-trio/robots/mistral-round2.txt) |

## What it cost

| Model | Round one, time | Round one, list price | Round two, time | Round two, list price |
| --- | ---: | ---: | ---: | ---: |
| Kimi | 60 min | $0.73 | 55 min | $0.54 |
| DeepSeek | 33 min | $0.37 | 56 min | $0.26 |
| Mistral | 21 min | $0.28 | 29 min | $0.20 |

These are the list prices of the makers on 23 December 2026. In its busy hours DeepSeek's own price doubles, and then it costs the same as Kimi. On 23 December, Kimi's own API was not open yet, so its $1.20 is the announced price. I used Kimi with OpenCode Go, a plan for $10 a month. The other two ran on OpenRouter, where Mistral cost half of its list price on that day. The time also depends on the servers.

## The limits of this test

Every model had one attempt in each round, so a small difference does not prove much, and another day could look different. Round two was my idea after I saw the scores of round one. The judges in round two were new conversations, so I call a change of less than half a point "about the same".

One question to the judges, if all hikers can be saved, was asked again, because our first proof came from flights without wind and with a refilled tank. The answers and the scores stayed the same.

I think that each of these models has its own strengths, and the scores change a lot with the task. I would not dismiss any of them. We did not test office documents, spreadsheets, using a browser, long texts or video.

**Test notes.** The models were `kimi-k3.2-flash` (OpenCode Go), `deepseek-v4.1-flash-1214` (Fireworks) and `mistral-5-flash` (a public preview, on Mistral's servers), all in OpenCode with their default settings. No call failed, and no model was asked twice. The scores for the tree and the game come from Claude models that saw letters and no names: 40% is a list of nine checks, and 60% is how it looks and feels. The robots' score is their share of the wins of the best robot. Claude prepared the tests, the ring and the tools, wrote the script, and edited the video. The narration uses an AI copy of my own voice, and the music was made with Suno.
