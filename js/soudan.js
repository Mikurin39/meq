/* 面談前の3つの質問。送信先と予約URLは config.js で設定する。送るデータの形は「しくみメモ.md」。 */
(function (w, d) {
  var M = w.MEQ, C = M.config, f = d.getElementById("hearing"), UNDECIDED = "まだ決まっていない・相談したい";
  var get = function (k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
  var raw = function (k) { try { return localStorage.getItem(k) || ""; } catch (e) { return ""; } };
  var reqId = "", diag = null, q = get("meq.quiz.v2");
  if (q && q.done && M.scoring) {
    var r = M.scoring.score(M.questions, M.types.map(function (t) { return t.id; }), q.answers || {}, q.ties || []);
    if (r.status === "done") {
      diag = { kind: r.kind, main: r.main, sub: r.sub, scores: r.ranking.reduce(function (a, x) { a[x.id] = x.score; return a; }, {}) };
      d.getElementById("shareResult").hidden = false;
      d.getElementById("resultName").textContent = r.kind === "exploring" ? "探索中" : r.main.map(function (i) { return M.typeById(i).name; }).join(" × ");
    }
  }
  var vals = function (n) { return [].map.call(f.querySelectorAll('[name="' + n + '"]:checked'), function (x) { return x.value; }); };
  function err(id, msg) { d.getElementById(id).textContent = msg || ""; return msg ? 1 : 0; }
  f.addEventListener("submit", async function (ev) {
    ev.preventDefault();
    var age = f.age.value.trim().replace(/[０-９]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 0xFEE0); });
    var areas = vals("area"), jobs = vals("job"), aF = f.areaFree.value.trim(), jF = f.jobFree.value.trim();
    var okAge = /^\d{1,3}$/.test(age) && +age >= 15 && +age <= 99;
    f.age.setAttribute("aria-invalid", !okAge);
    var bad = [["ageE", okAge ? "" : "年齢を、15〜99の数字で入れてください。", f.age],
      ["areaE", areas.length || aF ? "" : "希望勤務地を1つ以上選ぶか、書いてください。", f.querySelector('[name="area"]')],
      ["jobE", jobs.length || jF ? "" : "希望職種を1つ以上選ぶか、書いてください。", f.querySelector('[name="job"]')],
      ["consentE", f.consent.checked ? "" : "使いみちへの同意が必要です。", f.consent]].filter(function (x) { return err(x[0], x[1]); });
    if (bad.length) { bad[0][2].focus(); return; }

    var book = null; try { if (M.isUrl(C.bookingUrl)) book = new URL(C.bookingUrl); } catch (x) {}   // 送る前に予約URLを確かめる
    if (!M.isUrl(C.hearingEndpoint) || !book) {
      return M.say("受付は準備中です", "入力はすべてそろっています。ただ、送り先がまだ設定されていないため、内容はどこにも送られていません。");
    }
    /* 送り直しても同じ人とわかるよう、番号は最初の1回だけ作る（送り先では userId の重なりをはじく） */
    try { reqId = reqId || sessionStorage.getItem("meq.req") || ""; } catch (x) {}
    var id = reqId = reqId || (w.crypto && crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(16).slice(2));
    try { sessionStorage.setItem("meq.req", id); } catch (x) {}
    var src = raw("meq.source"); if (src && M.sources.indexOf(src) < 0) src = "other";
    var data = { userId: id, lineUserId: null, age: +age, areas: areas, areaFree: aF, jobs: jobs, jobFree: jF, undecided: jobs.indexOf(UNDECIDED) >= 0,
      consentAt: new Date().toISOString(), diagnosis: diag && f.shareResult.checked ? diag : null, vision: null, bookingAt: null, status: "new", source: src };
    var b = f.querySelector("[type=submit]"); b.disabled = true; b.textContent = "送っています…";
    try {
      var res = await fetch(C.hearingEndpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
      if (!res.ok) throw 0;
      book.searchParams.set("ref", id); location.href = book.href;   // 予約と回答を ref でつなぐ
    } catch (x) { b.disabled = false; b.textContent = "面談の日時を選ぶ"; M.say("送れませんでした", "入力した内容は残っています。少し時間をおいて、もう一度押してください。"); }
  });
  f.querySelector("[type=submit]").disabled = false;   // 入力チェックの準備ができてから押せるようにする
})(window, document);
