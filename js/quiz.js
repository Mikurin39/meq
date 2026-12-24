/* 診断の画面。計算は scoring.js、文は questions.js と types.js。 */
(function (w, d) {
  var M = w.MEQ, S = M.scoring, Q = M.questions, T = M.types, ids = T.map(function (t) { return t.id; });
  var app = d.getElementById("app"), KEY = "meq.quiz.v2", calm = w.matchMedia("(prefers-reduced-motion:reduce)").matches;
  var e = M.esc, byId = {}; Q.forEach(function (q) { byId[q.id] = q; });
  var st;

  function fresh() { var opt = {}; Q.forEach(function (q) { opt[q.id] = S.shuffle(ids); }); return { order: S.shuffle(Q).map(function (q) { return q.id; }), opt: opt, answers: {}, i: 0, ties: [], done: false }; }
  var canSave = true;
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (x) { canSave = false; } }
  function restore() {
    try {
      var s = JSON.parse(localStorage.getItem(KEY));
      if (!s || !Array.isArray(s.order) || s.order.length !== Q.length || new Set(s.order).size !== Q.length || !s.order.every(function (i) { return byId[i]; })) return null;
      if (!s.answers || !s.opt || !Array.isArray(s.ties) || !(s.i >= 0 && s.i < Q.length)) return null;
      if (!Q.every(function (q) { return Array.isArray(s.opt[q.id]) && s.opt[q.id].length === ids.length; })) return null;
      return s;
    } catch (x) { return null; }
  }
  function result() { return S.score(Q, ids, st.answers, st.ties); }
  function show(html, cls) {
    app.className = "quiz " + (cls || ""); app.innerHTML = html; w.scrollTo(0, 0);
    var h = app.querySelector("[data-focus]"); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
  }
  function on(sel, fn) { var b = app.querySelector(sel); if (b) b.onclick = fn; }

  /* ---- はじめ ---- */
  function intro() {
    var n = st ? Object.keys(st.answers).length : 0, mid = st && !st.done && n > 0, all = mid && n === Q.length;
    show('<div class="narrow intro"><ul class="six" aria-hidden="true">' + T.map(function (t) { return '<li style="background:' + t.soft + '"><img src="images/type-' + t.id + '.webp" alt="" width="520" height="520"></li>'; }).join("") + "</ul>" +
      "<h1>あなたの強みは？</h1><p class=\"lead\">自然と夢中になれることや、無意識に発揮している強み。8つの質問に、いちばん近いものを選ぶだけで、あなたの強みタイプがわかります。近いタイプが並んだときだけ、あと最大2問お聞きします。</p>" +
      (mid ? '<button class="btn main" id="go">' + (all ? "あと少し。続きから答える" : "続きから答える（" + n + "問まで回答ずみ）") + "</button><button class=\"link\" id=\"re\">最初からやり直す</button>"
           : '<button class="btn main" id="go">診断をはじめる</button>') +
      '<ul class="facts"><li>約3分・8問</li><li>登録なし・無料</li>' + (canSave ? "<li>途中でとじても続きから</li>" : "") + '</ul>' +
      '<p class="note">MEQ独自の、自分を知るための診断です。科学的に検証された心理検査ではなく、仕事の向き不向きを保証するものでもありません。</p></div>', "is-intro");
    on("#go", function () { if (!mid) { st = fresh(); save(); M.track("quiz_start"); } all && st.i === Q.length - 1 ? finish() : ask(); });
    on("#re", function () { st = fresh(); save(); M.track("quiz_start"); ask(); });
  }

  /* ---- 質問 ---- */
  function bar(pct, label) {
    return '<div class="prog"><div class="track-line" role="progressbar" aria-label="進みぐあい" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + Math.round(pct) + '"><i style="width:' + pct + '%"></i><span class="goal">' + M.star + "</span></div><p>" + label + "</p></div>";
  }
  function ask() {
    var q = byId[st.order[st.i]], cur = st.answers[q.id], busy = false;
    show('<div class="narrow ask">' + bar(st.i / Q.length * 100, "<b>" + (st.i + 1) + "</b> / " + Q.length) +
      '<h1 data-focus>' + e(q.text) + '</h1><p class="note">いちばん近いものを、1つ選んでください。</p><div class="opts pick" role="group" aria-label="いちばん近いもの">' +
      st.opt[q.id].map(function (t) { return '<button data-v="' + t + '" aria-pressed="' + (cur === t) + '">' + e(q.options[t]) + "</button>"; }).join("") +
      '</div><div class="nav2">' + (st.i ? '<button class="link" id="back">← 前の質問</button>' : '<a class="link" href="index.html">← やめる</a>') + (cur ? '<button class="link" id="next">次へ →</button>' : "") + "</div></div>", "is-ask");
    M.track("quiz_step", { question: st.i + 1 });
    function go() { if (st.i < Q.length - 1) { st.i++; save(); ask(); } else finish(); }
    app.querySelectorAll(".opts button").forEach(function (b) {
      b.onclick = function () {
        if (busy) return; busy = true;           // 連打で質問を飛ばさない
        if (st.answers[q.id] !== b.dataset.v) st.ties = [];
        st.answers[q.id] = b.dataset.v; save();
        app.querySelectorAll(".opts button").forEach(function (o) { o.setAttribute("aria-pressed", o === b); });
        setTimeout(go, calm ? 0 : 220);
      };
    });
    on("#back", function () { if (!busy) { busy = true; st.i--; save(); ask(); } });
    on("#next", function () { if (!busy) { busy = true; go(); } });
  }

  /* ---- 同点のときの追加質問 ---- */
  function askTie(r) {
    var q = M.tieQuestions[r.nextTieIndex], busy = false;
    show('<div class="narrow ask">' + bar(100, "追加の質問 " + (r.nextTieIndex + 1) + " / 最大2") + '<p class="note">近いタイプが見つかりました。もう少しだけ教えてください。</p><h1 data-focus>' + e(q.text) + '</h1><div class="opts">' +
      r.tied.map(function (t) { return '<button data-v="' + t + '">' + e(q.options[t]) + "</button>"; }).join("") + '<button data-v="same">どれも同じくらい</button></div><div class="nav2"><button class="link" id="back">← 前の質問</button></div></div>', "is-ask");
    app.querySelectorAll(".opts button").forEach(function (b) { b.onclick = function () { if (busy) return; busy = true; st.ties.push({ id: q.id, pick: b.dataset.v }); save(); finish(); }; });
    on("#back", function () { if (st.ties.length) { st.ties.pop(); save(); finish(); } else { st.i = Q.length - 1; save(); ask(); } });
  }

  function finish() {
    var r = result();
    if (r.status === "incomplete") { st.i = st.order.indexOf(st.order.find(function (i) { return r.missing.indexOf(i) >= 0; })); save(); return ask(); }
    if (r.status === "tie") return askTie(r);
    st.done = true; save();
    M.track("quiz_complete");
    reveal(r);
  }

  /* ---- 見つかるまでの演出 ---- */
  function reveal(r) {
    var v = view(r);
    show('<div class="reveal"><div class="ring" aria-hidden="true">' + T.map(function (t, i) { return '<img src="images/type-' + t.id + '.webp" alt="" style="--i:' + i + '" class="' + (r.main.indexOf(t.id) >= 0 ? "hit" : "") + '">'; }).join("") + "</div>" +
      '<p role="status" data-focus>あなたの回答から、<br>強みのヒントを探しています……</p></div>', "is-reveal");
    var p = app.querySelector("p"), over = false;
    function end() { if (!over) { over = true; paint(r, v); } }
    setTimeout(function () { if (over) return; app.classList.add("found"); p.innerHTML = r.kind === "exploring" ? "ヒントが見つかりました！" : "あなたの強みタイプが<br>見つかりました！"; }, calm ? 500 : 2100);
    setTimeout(end, calm ? 1100 : 3700);
    app.querySelector(".reveal").onclick = end;
  }

  /* ---- 結果の言葉 ---- */
  function names(a, sep) { return a.map(function (i) { return M.typeById(i).name; }).join(sep || " × "); }
  function view(r) {
    if (r.kind === "exploring") {
      return { title: "探索中", names: ["探索中"], catch: "いろいろな方向に、興味がある人。", sub: "", types: r.ranking.filter(function (x) { return x.raw >= r.ranking[2].raw; }).map(function (x) { return M.typeById(x.id); }), soft: "#E9E4F6", color: "#B9AEDC", ink: "#5B4F86", lead: "私の診断結果は",
        feature: "今回の回答では、6つのタイプの差があまり出ませんでした。いくつかの方向に、同じくらい興味がある傾向です。" };
    }
    var m = r.main.map(M.typeById), t = m[0];
    if (r.kind === "composite") return { title: names(r.main), names: m.map(function (x) { return x.name; }), catch: m.length === 2 ? "ふたつの力を、あわせ持つ人。" : "いくつもの力を、あわせ持つ人。", sub: "", types: m, lead: "私の強みタイプは", feature: "同じくらい強い傾向が、" + m.length + "つ出ました。場面によって使い分けているのかもしれません。" };
    return { title: t.name, names: [t.name], catch: t.catch, sub: r.sub.length && r.sub.length < 3 ? "サブタイプ：" + names(r.sub, "・") : "", types: [t], lead: "私の強みタイプは", feature: t.feature };
  }

  /* いちばん多く選んだタイプが外側まで届く。点線は、6タイプに均等に答えたときの位置（ほかの人の平均ではない） */
  function radar(r) {
    var R = 100, top = r.ranking[0].raw, avg = Q.length / ids.length, far = function (n) { return .2 + .8 * n / top; };
    var o = ids.map(function (id, i) { var a = -Math.PI / 2 + i * Math.PI / 3, n = r.ranking.find(function (x) { return x.id === id; }).raw; return { t: M.typeById(id), k: far(n), up: n > avg, c: Math.cos(a), n: Math.sin(a) }; });
    var poly = function (f) { return o.map(function (p) { var k = R * f(p); return (p.c * k).toFixed(1) + "," + (p.n * k).toFixed(1); }).join(" "); };
    return '<svg class="radar" viewBox="-204 -140 408 280" role="img" aria-label="あなたの答えの平均より強く出たタイプは、' + o.filter(function (p) { return p.up; }).map(function (p) { return p.t.name; }).join("、") + '">' +
      '<polygon points="' + poly(function () { return 1; }) + '" fill="#fff" stroke="#CFC7E4"/>' +
      '<polygon points="' + poly(function (p) { return p.k; }) + '" fill="#5B4F86" fill-opacity=".35" stroke="#5B4F86" stroke-width="3" stroke-linejoin="round"/>' +
      '<polygon class="avg" points="' + poly(function () { return far(avg); }) + '" fill="none" stroke="#2E2A3F" stroke-width="1.5" stroke-dasharray="4 4"/>' +
      o.map(function (p) { return '<circle cx="' + p.c * R * p.k + '" cy="' + p.n * R * p.k + '" r="' + (p.up ? 7 : 4.5) + '" fill="' + p.t.color + '" stroke="#fff" stroke-width="1.5"/>'; }).join("") +
      o.map(function (p) { var x = p.c * 114, y = p.n * 118, an = Math.abs(p.c) < .1 ? "middle" : p.c > 0 ? "start" : "end"; return '<text class="' + (p.up ? "up" : "") + '" x="' + x + '" y="' + (y + (p.n < -.9 ? 2 : p.n > .9 ? 8 : 4)) + '" text-anchor="' + an + '">' + p.t.name + "</text>"; }).join("") + "</svg>" +
      '<p class="radar-key"><span><i class="you"></i>あなた</span><span><i class="mid"></i>あなたの答えの平均</span></p>';
  }

  function detail(t, many) {
    var ul = function (a) { return "<ul>" + a.map(function (x) { return "<li>" + e(x) + "</li>"; }).join("") + "</ul>"; };
    return (many ? '<h2 class="sub-h" style="color:' + t.ink + '">' + t.name + "の傾向</h2><p>" + e(t.feature) + "</p>" : "") +
      '<div class="pairs"><section style="background:' + t.soft + '"><h3>活かしやすい強み</h3>' + ul(t.strengths) + '</section><section style="background:' + t.soft + '"><h3>熱中しやすい活動</h3>' + ul(t.activities) + "</section></div>" +
      '<dl class="env"><div><dt>力を発揮しやすい環境</dt><dd>' + e(t.goodEnv) + "では、力を発揮しやすいかもしれません。</dd></div><div><dt>苦手に感じるかもしれない環境</dt><dd>" + e(t.hardEnv) + "では、力を出しにくいと感じる場合があります。</dd></div>" +
      "<div><dt>仕事の候補</dt><dd><b>" + t.jobs.map(e).join("、") + "</b><br>同じ職種名でも、中身は会社によってちがいます。調べるきっかけとして使ってください。</dd></div><div><dt>これから伸ばせるスキル</dt><dd>" + t.skills.map(e).join("、") + "</dd></div></dl>";
  }

  /* ---- 結果ページ ---- */
  function paint(r, v) {
    var ex = r.kind === "exploring", main = r.main.map(M.typeById), t = v.types[0];
    var asks = ex ? ["時間を忘れてしまうのは、何をしているときですか？", "子どものころ、夢中だったことは何ですか？", "だれかに「ありがとう」と言われて、うれしかったのはいつですか？"]
                  : main.reduce(function (a, m) { return a.concat(m.ask); }, []).slice(0, 4).concat(["5年後、どんな毎日を送っていたいですか？"]);
    show('<section class="res-top" style="background:' + (v.soft || t.soft) + '"><div class="narrow"><p>' + (ex ? "今回の結果は" : "あなたの強みタイプは") + '</p><h1 data-focus style="color:' + (v.ink || t.ink) + '">' + v.names.map(function (x, i) { return '<span class="nb">' + e(x) + (i < v.names.length - 1 ? " ×" : "") + "</span>"; }).join(" ") + "</h1>" +
      '<p class="catch">' + e(v.catch) + '</p><div class="who n' + v.types.length + '">' + v.types.map(function (x) { return '<img src="images/type-' + x.id + '.webp" alt="' + x.name + 'のキャラクター" width="520" height="520">'; }).join("") + "</div>" +
      "<p class=\"feature\">" + e(v.feature) + "</p>" + (v.sub ? '<p class="subtype">サブタイプ ' + r.sub.map(function (i) { return '<b class="nb">' + M.typeById(i).name + "</b>"; }).join("・") + "</p>" : "") + "</div></section>" +
      '<div class="narrow res">' +
      '<section><h2>6つのタイプのバランス</h2>' + radar(r) + '<p class="note">点線より外に出ているところが、あなたの強みです。点線は、あなたの答えを6つのタイプに均等に分けたときの位置です。能力の高さや、ほかの人との比較ではありません。仕事の向き不向きを決めるものでもないので、自分を知るヒントとして使ってください。</p></section>' +
      (ex ? '<section><h2>' + (v.types.length === 6 ? "6つのタイプの傾向" : "いま近いタイプ") + "</h2><p>気になるタイプから開いて、読んでみてください。</p>" + v.types.map(function (x) { return '<details class="near" style="background:' + x.soft + '"><summary><span><b style="color:' + x.ink + '">' + x.name + "</b>" + e(x.catch) + '</span><span class="pm" aria-hidden="true"></span></summary><div><p>' + e(x.feature) + "</p>" + detail(x) + "</div></details>"; }).join("") + "</section>"
          : "<section>" + (main.length > 1 ? "" : "<h2>" + e(t.name) + "の力が出るとき</h2>") + main.map(function (m) { return detail(m, main.length > 1); }).join("") + "</section>") +
      '<section><h2>もっと自分を知るための質問</h2><ol class="asks">' + asks.map(function (x) { return "<li>" + e(x) + "</li>"; }).join("") + "</ol></section>" +
      "</div>" +
      '<section class="share"><div class="narrow"><h2>結果をシェアする</h2><div class="fmt" role="group" aria-label="画像の大きさ">' + Object.keys(M.shareSizes).map(function (k, i) { return '<button data-f="' + k + '" aria-pressed="' + !i + '">' + M.shareSizes[k].label + "</button>"; }).join("") +
      '</div><div class="pv"><img id="pv" alt="シェア用の画像（' + e(v.title) + '）"></div><div class="btns"><button class="btn main" id="sh">シェアする</button><button class="btn ghost" id="dl">画像を保存</button><button class="btn ghost" id="cp">URLをコピー</button></div><p class="note" id="shMsg" role="status">保存できないときは、画像を長押しして保存してください。回答の中身は画像に入りません。</p></div></section>' +
      '<section class="consult"><div class="narrow"><h2>あなたの強みを、<br>未来につなげよう。</h2><p class="lead">' + (ex ? "まだ一つに決まらないのは、悪いことではありません。話しながらだと、見つかりやすくなります。" : "診断で見つけた強みのヒントを、実際の仕事にどう活かすか。") + '将来のビジョンや今の悩みを整理しながら、あなたに合った仕事や経験を一緒に考えます。</p><a class="btn line" data-line="result" href="#">診断結果をもとに相談する</a><p class="note">転職するか決まっていなくても大丈夫です。診断結果は、あなたが見せたいときだけ伝えてください。</p></div></section>' +
      '<p class="center again"><button class="link" id="again">もう一度診断する</button></p>', "is-result");
    M.wireLine(app);
    on("#again", function () { st = fresh(); save(); intro(); });
    share(r, v);
  }

  function share(r, v) {
    var blob = null, fmt = "story", pv = d.getElementById("pv"), msg = d.getElementById("shMsg"), token = 0;
    var words = r.kind === "exploring" ? "私の診断結果は「探索中」でした！あなたは何タイプ？ #MEQ診断" : "私の強みタイプは" + v.title + "でした！あなたは何タイプ？ #MEQ診断";
    async function make() {
      var my = ++token; blob = null;
      try { var b = await M.drawShare(v, fmt); if (my !== token) return; blob = b; if (pv.src) URL.revokeObjectURL(pv.src); pv.src = URL.createObjectURL(b); pv.className = fmt; }
      catch (x) { if (my === token) msg.textContent = "画像を作れませんでした。ページを開き直してみてください。"; }
    }
    var file = function () { return new File([blob], "meq-" + fmt + ".png", { type: "image/png" }); };
    function dl() { if (!blob) return; var a = d.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "meq-" + fmt + ".png"; d.body.append(a); a.click(); a.remove(); M.track("share", { format: fmt + "_save" }); }
    app.querySelectorAll(".fmt button").forEach(function (b) { b.onclick = function () { fmt = b.dataset.f; app.querySelectorAll(".fmt button").forEach(function (o) { o.setAttribute("aria-pressed", o === b); }); make(); }; });
    on("#dl", dl);
    on("#cp", function () {
      var u = M.quizUrl();
      if (!u) return M.say("URLは準備中です", "サイトを公開すると、ここから診断のURLをコピーできます。");
      navigator.clipboard.writeText(u).then(function () { msg.textContent = "URLをコピーしました。"; M.track("share", { format: "url" }); }, function () { msg.textContent = "コピーできませんでした。URL：" + u; });
    });
    on("#sh", async function () {
      if (!blob) return;
      var data = { text: words + (M.quizUrl() ? " " + M.quizUrl() : ""), files: [file()] }, ok = false;
      try { ok = !!(navigator.share && navigator.canShare && navigator.canShare(data)); } catch (x) {}
      if (!ok) { msg.textContent = "このブラウザでは、画像を直接シェアできません。「画像を保存」から投稿してください。"; return; }
      try { await navigator.share(data); M.track("share", { format: fmt }); }
      catch (x) { if (x.name !== "AbortError") msg.textContent = "共有の画面を出せませんでした。「画像を保存」から投稿してください。"; }
    });
    make();
  }

  try { localStorage.setItem("meq.test", "1"); localStorage.removeItem("meq.test"); } catch (x) { canSave = false; }
  st = restore();
  var r0 = st && st.done ? result() : null;
  if (r0 && r0.status === "done") paint(r0, view(r0)); else intro();
})(window, document);
