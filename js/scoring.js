/* 診断の計算だけを行う（画面のことは何も知らない）。tests/scoring.test.js で確かめる。 */
(function (root) {
  root.MEQ = root.MEQ || {};
  var RULES = {
    flatTopMax: 2,   // 1位が2票以下で、4つ以上のタイプが並んだら「探索中」（ばらばら）
    maxTieQuestions: 2
  };
  function display(count, total) { return Math.round(count / total * 100); }

  /* answers: {質問id: タイプid}、tieAnswers: [{id, pick: タイプid または "same"}] */
  function score(questions, typeIds, answers, tieAnswers) {
    tieAnswers = tieAnswers || [];
    var missing = questions.filter(function (q) { return typeIds.indexOf(answers[q.id]) < 0; }).map(function (q) { return q.id; });
    if (missing.length) return { status: "incomplete", missing: missing };

    var raw = {};
    typeIds.forEach(function (t) { raw[t] = 0; });
    questions.forEach(function (q) { raw[answers[q.id]]++; });
    var ranking = typeIds.map(function (t) { return { id: t, raw: raw[t], score: display(raw[t], questions.length) }; })
      .sort(function (a, b) { return b.raw - a.raw; });
    var top = ranking[0].raw, base = { ranking: ranking };
    var tied = ranking.filter(function (r) { return r.raw === top; }).map(function (r) { return r.id; });

    if (top <= RULES.flatTopMax && tied.length >= 4) {
      return Object.assign(base, { status: "done", kind: "exploring", reason: "flat", main: [], sub: [] });
    }
    var main = tied;
    if (tied.length > 1) {
      var used = tieAnswers.slice(0, RULES.maxTieQuestions), votes = {}, best = 0;
      used.forEach(function (a) { if (tied.indexOf(a.pick) >= 0) votes[a.pick] = (votes[a.pick] || 0) + 1; });
      tied.forEach(function (t) { best = Math.max(best, votes[t] || 0); });
      var lead = best ? tied.filter(function (t) { return votes[t] === best; }) : tied;
      if (lead.length === 1) main = lead;
      else if (used.length < RULES.maxTieQuestions) {
        return Object.assign(base, { status: "tie", tied: tied, nextTieIndex: used.length });
      } // 2問聞いても決まらなければ、同点のまま複合タイプ
    }
    var rest = ranking.filter(function (r) { return main.indexOf(r.id) < 0 && r.raw > 0; });
    var sub = main.length > 1 || !rest.length ? [] : rest.filter(function (r) { return r.raw === rest[0].raw; }).map(function (r) { return r.id; });
    return Object.assign(base, { status: "done", kind: main.length > 1 ? "composite" : "single", main: main, sub: sub });
  }

  function shuffle(list, rand) {
    var a = list.slice(), r = rand || Math.random;
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  root.MEQ.scoring = { score: score, display: display, shuffle: shuffle, RULES: RULES };
})(typeof window !== "undefined" ? window : globalThis);
