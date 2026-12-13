/* 診断の計算だけを行う（画面のことは何も知らない）。tests/scoring.test.js で確かめる。 */
(function (root) {
  root.MEQ = root.MEQ || {};
  var RULES = {
    min: 4, max: 20,
    lowMaxRaw: 10,   // いちばん高いタイプでもこの点以下なら「探索中」
    flatSpreadRaw: 2,// 1位と最下位の差がこの点以下なら「探索中・複合型」
    maxTieQuestions: 3
  };
  function display(raw) { return Math.round((raw - RULES.min) / (RULES.max - RULES.min) * 100); }

  /* answers: {質問id: 1〜5}、tieAnswers: [{id, pick: タイプid または "same"}] */
  function score(questions, typeIds, answers, tieAnswers) {
    tieAnswers = tieAnswers || [];
    var missing = questions.filter(function (q) {
      var v = answers[q.id];
      return !(Number.isInteger(v) && v >= 1 && v <= 5);
    }).map(function (q) { return q.id; });
    if (missing.length) return { status: "incomplete", missing: missing };

    var raw = {};
    typeIds.forEach(function (t) { raw[t] = 0; });
    questions.forEach(function (q) { raw[q.type] += answers[q.id]; });
    var ranking = typeIds.map(function (t) { return { id: t, raw: raw[t], score: display(raw[t]) }; })
      .sort(function (a, b) { return b.raw - a.raw; });
    var top = ranking[0].raw, low = ranking[ranking.length - 1].raw;
    var base = { ranking: ranking };

    if (top <= RULES.lowMaxRaw || top - low <= RULES.flatSpreadRaw) {
      return Object.assign(base, { status: "done", kind: "exploring",
        reason: top <= RULES.lowMaxRaw ? "low" : "flat", main: [], sub: [] });
    }

    var tied = ranking.filter(function (r) { return r.raw === top; }).map(function (r) { return r.id; });
    var main = tied;
    if (tied.length > 1) {
      var used = tieAnswers.slice(0, RULES.maxTieQuestions), votes = {}, best = 0;
      used.forEach(function (a) { if (tied.indexOf(a.pick) >= 0) votes[a.pick] = (votes[a.pick] || 0) + 1; });
      tied.forEach(function (t) { best = Math.max(best, votes[t] || 0); });
      var lead = best ? tied.filter(function (t) { return votes[t] === best; }) : tied;
      if (lead.length === 1) main = lead;
      else if (used.length < RULES.maxTieQuestions) {
        return Object.assign(base, { status: "tie", tied: tied, nextTieIndex: used.length });
      } // 3問聞いても決まらなければ、同点のまま複合タイプ
    }
    var rest = ranking.filter(function (r) { return main.indexOf(r.id) < 0; });
    var sub = main.length > 1 ? [] : rest.filter(function (r) { return r.raw === rest[0].raw; }).map(function (r) { return r.id; });
    return Object.assign(base, { status: "done", kind: main.length > 1 ? "composite" : "single", main: main, sub: sub });
  }

  function shuffle(list, rand) {
    var a = list.slice(), r = rand || Math.random;
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  root.MEQ.scoring = { score: score, display: display, shuffle: shuffle, RULES: RULES };
})(typeof window !== "undefined" ? window : globalThis);
