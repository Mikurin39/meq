/* 1分の強み診断（6問・選ぶだけ）。タイプの文は types.js、詳しい版（8問＋追加最大2問）は quiz.js。 */
(function (w, d) {
  var M = w.MEQ, T = M.types, e = M.esc, app = d.getElementById("app"), calm = w.matchMedia("(prefers-reduced-motion:reduce)").matches;
  /* どの質問も、6タイプの選択肢を1つずつ持つ（片寄らないように） */
  var Q = [
    { text: "つい夢中になるのは？", o: { creator: "何かを作る", pioneer: "新しいことを試す", connector: "人と話す", strategist: "計画を立てる", researcher: "じっくり調べる", leader: "みんなで目標を追う" } },
    { text: "人からよく言われるのは？", o: { creator: "発想がおもしろい", pioneer: "行動が早い", connector: "話しやすい", strategist: "段取りがいい", researcher: "くわしいね", leader: "頼りになる" } },
    { text: "チームで任されたいのは？", o: { creator: "アイデアを出す", pioneer: "最初にやってみる", connector: "みんなの話を聞く", strategist: "進め方を決める", researcher: "情報を集める", leader: "全体を引っぱる" } },
    { text: "困ったとき、まずどうする？", o: { creator: "別のやり方を考える", pioneer: "とりあえず動く", connector: "だれかに話す", strategist: "問題を整理する", researcher: "原因を調べる", leader: "協力してくれる人を集める" } },
    { text: "言われてうれしいのは？", o: { creator: "その発想はなかった", pioneer: "よくやってみたね", connector: "話せてよかった", strategist: "おかげで整理できた", researcher: "そこまで調べたの？", leader: "ついてきてよかった" } },
    { text: "仕事で味わいたいのは？", o: { creator: "形になるうれしさ", pioneer: "初めてのワクワク", connector: "ありがとうの言葉", strategist: "思いどおりに進む感じ", researcher: "なるほど！の瞬間", leader: "みんなでやりきる達成感" } }
  ];
  var EASY = { "PM": "プロジェクトの進行役", "UXリサーチ": "使いやすさの調査" };   // むずかしい職種名の言いかえ
  var i = 0, picks = [], order = [];

  function show(html, cls) { app.className = "quiz " + cls; app.innerHTML = html; w.scrollTo(0, 0); var h = app.querySelector("[data-focus]"); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } }
  function on(sel, fn) { var b = app.querySelector(sel); if (b) b.onclick = fn; }
  function start() { i = 0; picks = []; order = Q.map(function () { return M.scoring.shuffle(T.map(function (t) { return t.id; })); }); M.track("short_start"); ask(); }

  /* いちばん多く選んだタイプ。全部ばらばら（1回ずつ）なら「探索中」 */
  function score(p) {
    var n = {}, top = 0; p.forEach(function (t) { n[t] = (n[t] || 0) + 1; top = Math.max(top, n[t]); });
    return top < 2 ? [] : T.map(function (t) { return t.id; }).filter(function (t) { return n[t] === top; });
  }
  M.shortDiag = { questions: Q, score: score };

  function intro() {
    show('<div class="narrow intro"><ul class="six" aria-hidden="true">' + T.map(function (t) { return '<li style="background:' + t.soft + '"><img src="images/type-' + t.id + '.webp" alt="" width="520" height="520"></li>'; }).join("") + "</ul>" +
      '<h1>1分でサクッと<br>強み診断</h1><p class="lead">6つの質問に、直感で答えるだけ。あなたの強みのヒントが見つかります。</p><button class="btn main" id="go">診断をはじめる</button>' +
      '<ul class="facts"><li>6問・約1分</li><li>登録なし・無料</li></ul><p class="note">MEQ独自の、自分を知るための診断です。科学的に検証された心理検査ではなく、仕事の向き不向きを保証するものでもありません。</p></div>', "is-intro");
    on("#go", start);
  }
  function ask() {
    var q = Q[i], busy = false, pct = i / Q.length * 100;
    show('<div class="narrow ask"><div class="prog"><div class="track-line" role="progressbar" aria-label="進みぐあい" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + Math.round(pct) + '"><i style="width:' + pct + '%"></i><span class="goal">' + M.star + "</span></div><p><b>" + (i + 1) + "</b> / " + Q.length + "</p></div>" +
      "<h1 data-focus>" + e(q.text) + '</h1><div class="opts" role="group" aria-label="近いものを1つ選ぶ">' + order[i].map(function (t) { return '<button data-v="' + t + '" aria-pressed="' + (picks[i] === t) + '">' + e(q.o[t]) + "</button>"; }).join("") +
      '</div><div class="nav2">' + (i ? '<button class="link" id="back">← 前の質問</button>' : '<a class="link" href="index.html">← やめる</a>') + "</div></div>", "is-ask");
    app.querySelectorAll(".opts button").forEach(function (b) { b.onclick = function () {
      if (busy) return; busy = true; picks[i] = b.dataset.v;                       // 連打で質問を飛ばさない
      app.querySelectorAll(".opts button").forEach(function (o) { o.setAttribute("aria-pressed", o === b); });
      setTimeout(function () { if (i < Q.length - 1) { i++; ask(); } else paint(score(picks)); }, calm ? 0 : 220);
    }; });
    on("#back", function () { if (!busy) { busy = true; i--; ask(); } });
  }
  function li(a) { return "<ul>" + a.map(function (x) { return "<li>" + e(x) + "</li>"; }).join("") + "</ul>"; }
  function paint(main) {
    M.track("short_complete");
    var ts = main.map(M.typeById), ex = !ts.length, t = ts[0];
    show('<section class="res-top" style="background:' + (ex ? "#E9E4F6" : t.soft) + '"><div class="narrow"><p>' + (ex ? "今回の結果は" : "あなたの強みタイプは") + '</p><h1 data-focus style="color:' + (ex ? "#5B4F86" : t.ink) + '">' + (ex ? "いろいろ型" : ts.map(function (x, k) { return '<span class="nb">' + x.name + (k < ts.length - 1 ? " ×" : "") + "</span>"; }).join(" ")) + '</h1><p class="catch">' +
      e(ex ? "いろいろな方向に、力を出せる人。" : ts.length > 1 ? "いくつかの力を、あわせ持つ人。" : t.catch) + '</p><div class="who n' + (ex ? 6 : ts.length) + '">' + (ex ? T : ts).map(function (x) { return '<img src="images/type-' + x.id + '.webp" alt="' + x.name + 'のキャラクター" width="520" height="520">'; }).join("") + "</div>" +
      (ex ? '<p class="feature">答えが6つのタイプに分かれました。話しながらだと、軸が見つかりやすくなります。</p>' : ts.length > 1 ? "" : '<p class="feature">' + e(t.feature) + "</p>") + "</div></section>" +
      '<div class="narrow res">' + ts.map(function (x, k) { return "<section>" + (ts.length > 1 ? '<h2 class="sub-h" style="color:' + x.ink + '">' + x.name + "の強み</h2><p>" + e(x.feature) + "</p>" : "<h2>あなたの強みのヒント</h2>") +
        '<div class="pairs"><section style="background:' + x.soft + '"><h3>活かしやすい強み</h3>' + li(x.strengths) + '</section><section style="background:' + x.soft + '"><h3>これから伸ばせる力</h3>' + li(x.skills) + '</section></div><dl class="env"><div><dt>仕事の例</dt><dd><b>' + x.jobs.map(function (j) { return e(EASY[j] || j); }).join("、") + "</b>" + (k ? "" : "<br>同じ職種名でも、中身は会社によってちがいます。調べるきっかけとして使ってください。") + "</dd></div></dl></section>"; }).join("") +
      '<p class="note" style="padding:20px 0 32px">6問だけの、かんたんな診断です。自分を知るヒントとして使ってください。</p></div>' +
      '<section class="consult"><div class="narrow"><h2>' + (ex ? "話しながら、<br>強みを見つけよう。" : "その強みを、<br>なりたい自分につなげよう。") + '</h2><p class="lead">これからどうなりたいか。そのために何が足りないか。どんな仕事なら身につくか。一緒に考えます。</p><a class="btn line" data-line="short_result" href="#">LINEで無料相談する</a><p class="note">転職するか決まっていなくても大丈夫です。</p></div></section>' +
      '<p class="center again"><a class="link" href="shindan.html">もっとくわしく診断する</a>　<button class="link" id="again">もう一度やる</button></p>', "is-result");
    M.wireLine(app); on("#again", intro);
  }
  intro();
})(window, document);
