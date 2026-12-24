/* ヘッダー・フッター・LINEボタンなど、全ページ共通の部品 */
(function (w, d) {
  var M = w.MEQ, C = M.config, page = d.body.dataset.page || "";
  var esc = M.esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); };
  var isUrl = M.isUrl = function (u) { return /^https:\/\//.test(u || ""); };
  var draft = M.draft = function (t) { return C.showDraftMarks ? ' <span class="draft">' + (t || "確認中") + "</span>" : ""; };
  var star = '<svg viewBox="-10 -10 20 20" aria-hidden="true"><path d="M0-10C1.6-3 3-1.6 10 0 3 1.6 1.6 3 0 10-1.6 3-3 1.6-10 0-3-1.6-1.6-3 0-10Z" fill="#F2C94C"/></svg>';
  M.star = star;
  var chat = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 3C6.5 3 2 6.6 2 11c0 3.9 3.5 7.200 8.300 7.900.3.1.8.2.9.5.1.300 0 .7 0 1l-.1.900c0 .300-.2 1 .9.600 1.100-.500 5.900-3.500 8.100-6C21.400 14.200 22 12.700 22 11c0-4.400-4.500-8-10-8Z"/></svg>';
  var home = page === "top" ? "" : "index.html";
  var logo = '<a class="logo" href="' + (home || "#top") + '" aria-label="MEQ（ミーク）トップへ">meq' + star + "</a>";

  var head = d.createElement("header"); head.className = "head";
  head.innerHTML = '<div class="in">' + logo +
    '<button class="menu-btn" aria-label="メニュー" aria-expanded="false" aria-controls="nav"><i></i><i></i></button>' +
    '<nav id="nav" aria-label="メインメニュー"><a href="' + home + '#about">MEQとは</a><a href="' + 'tsuyomi.html">強み診断</a><a href="' + home + '#flow">キャリア相談</a><a href="' + home + '#coach">コーチ紹介</a><a href="' + home + '#faq">よくある質問</a></nav>' +
    '<a class="btn line small" data-line="header" href="#">' + chat + "LINEで無料相談</a></div>";
  d.body.prepend(head);
  var mb = head.querySelector(".menu-btn"), nav = head.querySelector("nav");
  function menu(open) { nav.classList.toggle("open", open); mb.setAttribute("aria-expanded", open); d.body.style.overflow = open ? "hidden" : "";
    [].forEach.call(d.body.children, function (x) { if (x !== head && x.tagName !== "DIALOG" && x.tagName !== "SCRIPT") x.inert = open; });
    if (open) nav.querySelector("a").focus(); }
  mb.onclick = function () { menu(!nav.classList.contains("open")); };
  nav.onclick = function (e) { var a = e.target.closest("a"); if (!a) return;
    menu(false);
    var to = a.hash && a.pathname === location.pathname && d.getElementById(a.hash.slice(1));   // 同じページの中なら、移動先から読めるようにする
    if (to) { to.tabIndex = -1; to.focus({ preventScroll: true }); } };
  d.addEventListener("keydown", function (e) { if (e.key === "Escape" && nav.classList.contains("open")) { menu(false); mb.focus(); } });
  w.addEventListener("resize", function () { if (w.innerWidth > 1020 && nav.classList.contains("open")) menu(false); });

  var sns = (isUrl(C.instagramUrl) ? '<li><a href="' + esc(C.instagramUrl) + '">Instagram</a></li>' : C.showDraftMarks ? "<li>Instagram" + draft("準備中") + "</li>" : "") +
            (isUrl(C.threadsUrl) ? '<li><a href="' + esc(C.threadsUrl) + '">Threads</a></li>' : C.showDraftMarks ? "<li>Threads" + draft("準備中") + "</li>" : "");
  var foot = d.createElement("footer"); foot.className = "foot";
  foot.innerHTML = '<div class="wrap"><div class="cols"><div>' + logo +
    '<p style="margin-top:12px">自分を知る。未来を選ぶ。</p></div><ul><li><a href="' + home + '#about">サービス概要</a></li><li><a href="privacy.html">プライバシーポリシー</a></li><li><a href="terms.html">利用規約</a></li>' + sns + "</ul></div>" +
    '<p class="fine">運営者：' + (C.operator ? esc(C.operator) : draft("準備中")) + "　お問い合わせ：" + (C.contact ? esc(C.contact) : draft("準備中")) +
    (C.serviceBy ? "<br>" + esc(C.serviceBy) : "") +
    (C.jobLicense ? "<br>有料職業紹介事業 許可番号：" + esc(C.jobLicense) : "") +
    "<br>強みタイプ診断は、自己理解のための独自のツールです。科学的に検証された心理検査ではなく、仕事の向き不向きを保証するものでもありません。</p><p class=\"fine\">© MEQ</p></div>";
  d.body.append(foot);

  if (page === "top") {
    d.body.classList.add("has-bar");
    var bar = d.createElement("div"); bar.className = "bar off";
    bar.innerHTML = '<a href="tsuyomi.html">無料で強み診断</a><a data-line="bar" href="#">' + chat + "LINEで相談</a>";
    d.body.append(bar);
    var hero = d.querySelector(".hero .btns"), fin = d.querySelector(".final"), seen = new Set();
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { e.isIntersecting ? seen.add(e.target) : seen.delete(e.target); });
      bar.classList.toggle("off", seen.size > 0);
    });
    io.observe(hero); io.observe(fin);
  }

  var dlg = d.createElement("dialog");
  dlg.setAttribute("aria-labelledby", "dlgT");
  dlg.innerHTML = '<h2 id="dlgT"></h2><p></p><button class="btn main small">とじる</button>';
  d.body.append(dlg);
  dlg.querySelector("button").onclick = function () { dlg.close(); };
  M.say = function (title, text) { dlg.querySelector("h2").textContent = title; dlg.querySelector("p").textContent = text; dlg.showModal(); };

  /* data-line を付けたリンクは、全部ここで公式LINEにつながる */
  M.wireLine = function (root) {
    root.querySelectorAll("[data-line]").forEach(function (a) {
      if (a.dataset.wired) return; a.dataset.wired = 1;
      if (!a.querySelector("svg")) a.insertAdjacentHTML("afterbegin", chat);
      if (isUrl(C.lineUrl)) { a.href = C.lineUrl; a.target = "_blank"; a.rel = "noopener"; }
      a.addEventListener("click", function (e) {
        M.track("consult_click", { place: a.dataset.line });
        if (!isUrl(C.lineUrl)) { e.preventDefault(); M.say("公式LINEは準備中です", "もう少しお待ちください。準備ができたら、このボタンからそのまま相談できます。"); }
      });
    });
  };
  M.wireLine(d);
  M.track("page_view", { page: page });
})(window, document);
