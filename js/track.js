/* 計測（Googleアナリティクス4）。測定IDは config.js の gaId。空なら何も送らない。
   送るのは「どの項目を・何秒見たか」「どのボタンを押したか」「どこで離れたか」だけ。
   名前・メール・自由記述・診断の答えと結果は送らない。 */
(function (w, d) {
  var M = w.MEQ = w.MEQ || {}, ID = (M.config || {}).gaId || "";
  var on = /^G-[A-Z0-9]+$/.test(ID) && location.hostname === "meq-career.com";   // 手元で開いたときは送らない

  /* ボタンの番号。増やすときは、最後に次の番号で足す（番号を付けかえると、前の数字とくらべられなくなる） */
  var BUTTONS = [
    ['.hero a[href="tsuyomi.html"]', "01 上部 無料で強み診断"],
    [".hero [data-line]", "02 上部 LINEで無料キャリア相談"],
    ['.types a.btn[href="tsuyomi.html"]', "03 強みタイプ 無料で強みタイプ診断"],
    [".band [data-line]", "04 中ほど 自分に合うキャリアを相談"],
    [".coach [data-line]", "05 コーチ紹介 LINEで無料キャリア相談"],
    [".flow [data-line]", "06 利用の流れ LINEで無料キャリア相談"],
    ['.final a[href="tsuyomi.html"]', "07 最後 無料で強み診断"],
    [".final [data-line]", "08 最後 キャリア相談を予約"],
    [".head [data-line]", "09 画面の一番上 LINEで無料相談"],
    ['.bar a[href="tsuyomi.html"]', "10 スマホ下の固定 無料で強み診断"],
    [".bar [data-line]", "11 スマホ下の固定 LINEで相談"],
    ['[data-line="short_result"]', "12 1分診断の結果 LINEで無料相談"],
    ['[data-line="result"]', "13 8問診断の結果 LINEで相談"],
    ['.types a[href="shindan.html"]', "14 強みタイプ 8問の診断へ"],
    ['.faq a[href="tsuyomi.html"]', "15 よくある質問 強み診断へ"],
    ['#nav a[href="tsuyomi.html"]', "16 メニュー 強み診断"],
    ['.again a[href="shindan.html"]', "17 1分診断の結果 8問の診断へ"]
  ];
  /* トップページの項目。上から順 */
  var SECTIONS = [
    [".hero", "01 トップ"], [".worry", "02 こんなこと思っていませんか"], [".trap", "03 条件だけで選ぶと"], [".about", "04 MEQとは"],
    [".compare", "05 ほかのサービスとのちがい"], [".types", "06 強みタイプ"], ["#roads", "07 必要な経験"], [".band", "08 中ほどの相談ボタン"],
    [".feat", "09 大切にしている4つのこと"], [".coach", "10 コーチ紹介"], [".flow", "11 利用の流れ"], [".faq", "12 よくある質問"], [".final", "13 最後のよびかけ"]
  ];
  var ALLOW = { page: 1, question: 1, format: 1, button: 1, section: 1, seconds: 1 };   // ここにない項目は送らない
  var SKIP = { page_view: 1, quiz_step: 1, consult_click: 1 };                                             // GA が自分で数えるもの・下の計測と重なるもの

  w.dataLayer = w.dataLayer || [];
  function gtag() { w.dataLayer.push(arguments); }
  M.track = function (event, params) {
    if (!on || SKIP[event]) return;
    var clean = {};
    Object.keys(params || {}).forEach(function (k) { if (ALLOW[k]) clean[k] = params[k]; });
    gtag("event", event, clean);
  };
  if (on) {
    gtag("js", new Date());
    gtag("config", ID, { allow_google_signals: false, allow_ad_personalization_signals: false });
    var s = d.createElement("script"); s.async = true; s.src = "https://www.googletagmanager.com/gtag/js?id=" + ID; d.head.append(s);
  }

  /* ---- ボタン ---- */
  var linkAt = 0;
  d.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a[href]"); if (!a) return;
    if ((a.getAttribute("href") || "")[0] !== "#") linkAt = Date.now();
    var b = BUTTONS.find(function (x) { return a.matches(x[0]); });
    if (!b) return;
    M.track("button_click", { button: b[1], section: now() || "" });
    if (a.dataset.line) M.track("line_click", { button: b[1] });          // LINE へ進んだ分だけの数
  }, true);

  /* ---- 項目ごとの滞在時間と、離れた場所 ---- */
  var page = d.body.dataset.page || "", app = d.getElementById("app"), els = null;
  var quiz = /tsuyomi/.test(location.pathname) ? "1分診断 " : "8問診断 ";
  /* いま画面のまん中にある項目 */
  function now() {
    if (page === "top") {
      els = els || SECTIONS.map(function (x) { var n = d.querySelector(x[0]); return n && [n.closest("section"), x[1]]; }).filter(Boolean);
      var mid = w.innerHeight / 2, hit = els.find(function (x) { var r = x[0].getBoundingClientRect(); return r.top <= mid && r.bottom > mid; });
      return hit ? hit[1] : els.length && els[els.length - 1][0].getBoundingClientRect().bottom <= mid ? "14 ページの一番下" : "";
    }
    if (!app) return "ページ全体";
    if (app.classList.contains("is-intro")) return quiz + "はじめの画面";
    if (app.classList.contains("is-result")) return quiz + "結果";
    if (app.classList.contains("is-ask")) { var n = app.querySelector(".prog b"); return quiz + (n ? "質問" + n.textContent : "質問8"); }
    return "";
  }
  var cur = "", ms = 0, last = Date.now(), active = last, seen = {}, left = false, need = page === "top" ? 1000 : 0;   // トップは1秒以上とまった項目だけ「見た」とする
  function send() { var sec = Math.round(ms / 1000); if (cur && sec > 0) M.track("section_time", { section: cur, seconds: sec }); ms = 0; }
  function tick() {
    var t = Date.now(), dt = Math.min(t - last, 1000); last = t;
    if (d.hidden) return;
    var s = now();
    if (s !== cur) { send(); cur = s; }
    if (t - active < 60000) ms += dt;                       // 60秒さわっていない間は数えない
    if (cur && !seen[cur] && ms >= need) { seen[cur] = 1; M.track("section_view", { section: cur }); }
  }
  ["scroll", "pointermove", "pointerdown", "touchstart", "keydown"].forEach(function (n) { w.addEventListener(n, function () { active = Date.now(); }, { passive: true, capture: true }); });
  setInterval(tick, 200);
  function away() {
    send();
    if (!left && cur) { left = true; if (Date.now() - linkAt > 3000) M.track("page_leave", { section: cur }); }   // ボタンやリンクで進んだときは「離れた」に数えない
  }
  d.addEventListener("visibilitychange", function () { if (d.hidden) away(); else { left = false; last = active = Date.now(); } });   // もどってきた人は、次に離れた場所も送る
  w.addEventListener("pagehide", away);

  /* 流入経路（?utm_source=instagram など）を最初の1回だけ覚える */
  try {
    var src = new URLSearchParams(location.search).get("utm_source");
    var known = M.sources = ["instagram", "threads", "line", "x", "tiktok", "youtube"];   // 決まった名前だけ。ほかは other
    if (src && !localStorage.getItem("meq.source")) localStorage.setItem("meq.source", known.indexOf(src.toLowerCase()) >= 0 ? src.toLowerCase() : "other");
  } catch (e) {}
})(window, document);
