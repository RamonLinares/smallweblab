---
title: "How Often Can I Predict a Spanish Football Result?"
slug: "predicting-spanish-football"
description: "I collected 65,115 Primera and Segunda División results, tried to beat a very simple prediction and built Jornada so you can check every pick."
date: "2026-12-13T16:30:00+01:00"
category: "lab"
tags: ["Football", "La Liga", "Machine Learning", "JavaScript", "Codex"]
coverImage: "/content/images/jornada-football.png"
draft: false
---

[Open Jornada and try the match predictor](/football/) [Compare the models](#benchmarks)

When the first figures came back at around 52%, I had a question for Codex. How close could I get by putting a 1 in every box of the Quiniela?

In Spain, a 1 means the home team wins, an X means a draw and a 2 means the visitors win. I had asked for one prediction per match and set a target of 80%. It seemed worth finding out how much work the model was actually doing.

Across the 2,507 matches I used for the test, the home team won 1,143 times. That gave me **45.59%** without even looking at the names of the clubs. There were 661 draws and 703 away wins.

## Starting with the results

My first request was for a spreadsheet with every Primera División result since the league began. I wanted the season, jornada, both teams and the goals they scored. I then asked for the old Quiniela coupons. Quite a few of the gaps in those coupons involved Segunda División, so we went back and built the same file for the second division.

By then I was more interested in the two league files. Together they contained 65,115 records going back to 1928–29. You can [open the first Primera jornada](/football/#results/1/1928/1/-1) and see Real Madrid beating CE Europa 5–0. Barcelona played Racing de Santander two days later.

I used Codex to write the collection and checking scripts. We compared records from BDFutbol, RSSSF, LaLiga and Football-Data, and checked individual cases against newspaper and club reports. We kept 56 exceptional results in the archive and left them out of the training targets.

One detail that took some work was deciding when a result could enter a club’s record. Rayo Vallecano and Athletic Club started a match on 10 October 2026 and finished it on 9 December. If I sort the spreadsheet by kickoff and add the final 0–5 score straight away, every prediction I make for those teams in November benefits from information I wouldn’t have had.

## What I knew before kickoff

For each match we reconstructed the table using results completed before that day. I wanted to know where the teams stood, how often they won at home or away, whether they had changed divisions and how many games they had left. We added recent opponents, rest days, travel estimates, shots and corners where the records allowed it.

We finished fitting the models with results through 4 June 2023. We also set aside the first 368 matches of the following season. The three-year comparison runs from 13 December 2023 through 12 December 2026. A team’s form can change during those three years, while the fitted weights stay fixed.

I was surprised by how quickly the first neural networks finished training. I asked to see the gradients. One of the smaller networks had 4,870 parameters and ran through 62,184 matches ten times. Its training loss went from 1.0369 to 0.9993. I’ve included the training runs in [the research section](/football/#research), where you can change the year, network and random seed.

The neural network combined with an Elo rating got 1,249 results right. A simpler logistic model using 88 inputs got 1,280 right, or **51.06%**. That gave me 137 more correct picks than choosing the home side every time. I used that model for the main calculator because I can try any pairing without finding odds for a match that may never take place.

![The match predictor compares home and away records and shows a probability for each outcome.](/content/images/jornada-predictor.png)

## Trying to find the missing draws

I thought we might gain quite a few hits by concentrating on draws. The model using pre-match odds got 1,306 results right, or 52.09%, but it only picked 39 of the 661 draws correctly.

We trained separate models for the two divisions and made them more willing to choose X. One version found 118 draws. When I counted the home and away wins it had given up, the total had fallen to 1,248.

We also looked at favourites losing, changes of coach, injuries and the strength of the expected starting eleven. The lineup experiment was the one I found most useful. With enough previous team sheets to make a comparison, repeating the last eleven gave us 8.19 correct names per team. Our fitted version managed 8.28. Adding that information to the odds-based forecast changed eleven picks. Two became correct, five became wrong and the other four were still wrong.

The highest figure I saw was 52.53% from a combination of division-specific rules and coaching changes. Ten of its eleven extra hits came in one season. By that point I had looked at the same three years many times. I’d want to record predictions on new fixtures before drawing much from that difference.

<h2 id="benchmarks">How Jornada compares with other forecasts</h2>

I found a match where three models managed to cover all three boxes. For Getafe against Rayo Vallecano on 19 October, [LaLiga2026](https://github.com/amozaffari/LaLiga2026/blob/fe74a83a1d16f01dc3d0621dae7164c029ba23e9/history/match_predictions.csv) picked Getafe, [FootInsights](https://footinsights.com/data/) picked Rayo and [Jornada](/football/#results/1/2026/9/166) picked the draw. It finished 1–1. Jornada gave the draw just 36.3%.

I matched the home and away teams in each archive, checked kickoff times against Football-Data and took the last 1X2 forecast each project had recorded before kickoff. That gave me 153 Primera matches from 16 August 2026 and 126 Segunda matches from 25 September, both through 12 December. I left out the suspended Rayo–Athletic fixture because the dates referred to different parts of the game.

<table class="jornada-benchmark">
<caption>Correct picks on the same fixtures</caption>
<thead><tr><th scope="col">Forecast</th><th scope="col">Primera <small>153 games</small></th><th scope="col">Segunda <small>126 games</small></th></tr></thead>
<tbody>
<tr><th scope="row">Always home</th><td>62 <small>40.52%</small></td><td>62 <small>49.21%</small></td></tr>
<tr><th scope="row">FootInsights</th><td>80 <small>52.29%</small></td><td>69 <small>54.76%</small></td></tr>
<tr><th scope="row">LaLiga2026</th><td>81 <small>52.94%</small></td><td><small>No coverage</small></td></tr>
<tr><th scope="row">Jornada <small>Without odds</small></th><td>81 <small>52.94%</small></td><td>71 <small>56.35%</small></td></tr>
<tr><th scope="row">Jornada <small>With odds</small></th><td>86 <small>56.21%</small></td><td>67 <small>53.17%</small></td></tr>
</tbody>
</table>

**Jornada without odds and FootInsights agreed on 251 of the 279 games.** Of the 28 where they differed, Jornada was right 11 times, FootInsights eight times and both missed nine. That left Jornada on 152 correct picks (54.48%) and FootInsights on 149 (53.41%). The draws made the difference. Jornada found seven of the 73 draws and FootInsights found one.

In Primera, Jornada without odds and [LaLiga2026](https://github.com/amozaffari/LaLiga2026) tied at 81 correct picks despite disagreeing on 11 games. Adding odds to Jornada gained five hits in Primera and cost four in Segunda.

I wouldn’t read much into the three-match lead over FootInsights. When I resampled the 18 weeks of fixtures 10,000 times, the middle 95% of the differences ranged from 2.0 percentage points behind to 3.9 ahead. The other projects recorded their forecasts before kickoff. I reconstructed Jornada’s afterwards using earlier match data, and I’d already examined this period while testing models.

I could make a longer comparison using [Football-Data’s average closing odds](https://www.football-data.co.uk/spainm.php). Of the original 2,507 matches, 2,491 had closing prices. Picking the shortest average price gave me 1,292 correct (51.87%). I broke seven ties in 1, X, 2 order. On those same games Jornada got 1,277 (51.26%) without odds and 1,303 (52.31%) with them. The odds-assisted model used those prices as an input, so the adjustment was worth 11 extra hits in this test.

[Download the 279-match comparison (CSV)](/football/benchmarks-2026-12-12.csv). I used the [FootInsights settled predictions](https://doi.org/10.5281/zenodo.23471483) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) and checked the [LaLiga2026 forecast history](https://github.com/amozaffari/LaLiga2026/commits/main/history/match_predictions.csv) one commit at a time. The file links to the source records for each match.

## Putting the calculator in the browser

I wanted the tool to run on Small Web Lab as a static page. We used the fitted coefficients from the original Python experiments and rewrote the calculations in JavaScript. The browser builds the inputs for the selected teams, applies the weights and turns the three scores into probabilities.

We replayed the historical forecasts to check the port. The first odds-assisted prediction was almost three percentage points off. One input was in the wrong place. The calculation needed the difference in rest days. After that repair the football model reproduced every one of its 2,507 picks. The odds calculation matched the 2,504 games with prices, and the archive keeps the original history-only forecasts for the other three.

[Try Real Madrid at home to Barcelona](/football/#predict/4-9) and use the arrows between the teams to swap the venue. With the 12 December snapshot, Barcelona’s chance of winning goes from 37.7% away to 65.1% at home. You can also [browse Segunda División](/football/#results/2/2026/0/-1), open a result and download the figures available before the match.

I used a generated image for the stadium. The badges come from LaLiga’s [Primera](https://www.laliga.com/laliga-easports/clubes) and [Segunda](https://www.laliga.com/laliga-hypermotion/clubes) club directories. I kept them off the old tables because a club’s current badge can be quite different from the one it wore that season.

I left the confidence filter on the research page because it answers my original question about 80%. Select the odds-assisted reference and set the minimum confidence to 70%. The success rate goes up to 82.73%, with 182 correct picks. The other number to look at is 220. That’s how many of the 2,507 matches survived the filter. I still had 2,287 empty boxes to fill.

[Explore the results, standings and forecasts in Jornada](/football/)
