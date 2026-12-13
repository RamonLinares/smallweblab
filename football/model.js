/* The same functions run during the replay and in the visitor's browser. */
(function (root) {
  'use strict';
  function features(h, a, game) {
    const gap = k => h[k] - a[k];
    const mean = k => (h[k] + a[k]) / 2;
    const rank = -gap('rank'), elo = gap('elo') / 100, left = mean('left');
    const early = left / (2 * (game.size - 1)), late = Math.max(0, (11 - left) / 10);
    const {km, climb} = game, segunda = +(game.size === 22);
    const x = {
      segunda, rank_adv: rank, rank_abs: Math.abs(rank), rank_level: mean('rank'),
      new_club: Math.abs(gap('same')), left, games_in_hand: gap('left'),
      rank_late: rank*(1-early), unfamiliar_early: early*gap('outside'),
      early_up: early*gap('up'), early_down: early*gap('down'), early_previous: early*gap('prev_gd'),
      final_ten: late, final_rank: late*rank, abs_ppg: Math.abs(gap('ppg')),
      late_bottom: late*gap('bottom'), late_top: late*gap('near_top'), late_six: late*gap('near_six'),
      late_safe: late*gap('near_safe'), late_crowded: late*gap('neighbours'),
      safe_distance: late*Math.tanh(gap('margin_safe')/4), both_near_safety: late*h.near_safe*a.near_safe,
      same_race: late*(Math.abs(gap('points'))<=3), late_both_near_six: late*h.near_six*a.near_six,
      elo100: elo, abs_elo: Math.abs(elo), division_elo: segunda*elo, head_to_head: game.h2h,
      abs_gd: Math.abs(gap('gd')), tough_finish: late*gap('to_play'), rank_schedule: rank*gap('past_opponents'),
      trip_km: km, nearby: +(km<=50), remote: +(km>=1000), climb, altitude_abs: Math.abs(climb),
      travel_recovery: km*Math.max(0,6-a.rest), short_recovery: +(h.rest<5)-+(a.rest<5),
      abs_quality: Math.abs(gap('dominance'))
    };
    for (const k of ('same up down outside streak top5 prev_gd prev_relative points ppg margin_safe margin_top6 margin_top2 bottom neighbours near_six near_safe near_top attack defence gd gf recent_gd venue_gd narrow_pts draw_rate gd_volatility past_opponents to_play strong_left recent_opp schedule_elo home_balance prior_km rest shot on_target corner dominance').split(' ')) x[k+'_edge'] = gap(k);
    for (const k of 'same streak prev_gd attack defence gf draw_rate gd_volatility shot on_target'.split(' ')) x[k+'_mean'] = mean(k);
    return x;
  }
  function softmax(v) {
    const max = Math.max(...v), e = v.map(x => Math.exp(x-max)), total = e.reduce((x,y)=>x+y);
    if (!Number.isFinite(total)) throw new Error('Missing forecast inputs');
    return e.map(x => x/total);
  }
  function predict(weights,x) {
    const {beta,constant,keys} = weights;
    return softmax(constant.map((b,j)=>keys.reduce((s,k,i)=>s+x[k]*beta[i][j],b)));
  }
  function calibrated(marks, z, prices, opening = prices) {
    const [mu,scale,w] = marks;
    const ratio = p => Math.log(Math.max(.001,p[0])/Math.max(.001,p[2]));
    const lr = ratio(prices);
    const values = [lr,Math.log(Math.max(.001,prices[1])/(1-prices[1])),Math.abs(lr),z[0],z[1],lr-ratio(opening),...z.slice(2)];
    const inputs = values.map((v,i)=>Math.min(4,Math.max(-4,(v-mu[i])/scale[i]))).concat(1);
    return softmax(prices.map((p,j)=>inputs.reduce((s,v,i)=>s+v*w[i][j],Math.log(Math.max(.0001,p)))));
  }
  const api = {features,predict,calibrated};
  if (typeof module !== 'undefined') module.exports = api;
  else root.JornadaModel = api;
})(globalThis);
