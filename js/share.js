/* シェア画像（3サイズ）を作る。入れるのはタイプ名とひとことだけ。回答や相談内容は入れない。 */
(function (w, d) {
  var M = w.MEQ, C = M.config, F = '"Zen Kaku Gothic New","Hiragino Sans",sans-serif';
  var SIZES = M.shareSizes = {
    story: { w: 1080, h: 1920, label: "ストーリーズ" },
    feed: { w: 1080, h: 1350, label: "フィード" },
    square: { w: 1080, h: 1080, label: "正方形" }
  };
  M.quizUrl = function () { return M.isUrl(C.siteUrl) ? C.siteUrl.replace(/\/+$/, "") + "/shindan.html" : ""; };

  function load(id) { return new Promise(function (ok, ng) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = ng; i.src = M.shareImages[id]; }); }
  function starAt(x, cx, cy, r, color) {
    x.save(); x.translate(cx, cy); x.scale(r / 10, r / 10); x.fillStyle = color;
    x.fill(new Path2D("M0-10C1.6-3 3-1.6 10 0 3 1.6 1.6 3 0 10-1.6 3-3 1.6-10 0-3-1.6-1.6-3 0-10Z")); x.restore();
  }
  function text(x, s, cx, y, size, weight, color, max) {
    x.font = weight + " " + size + "px " + F; 
    while (max && x.measureText(s).width > max && size > 24) { size -= 2; x.font = weight + " " + size + "px " + F; }
    x.fillStyle = color; x.textAlign = "center"; x.textBaseline = "alphabetic"; x.fillText(s, cx, y);
  }

  /* view: {title, catch, sub, types:[主役のタイプ]} */
  M.drawShare = async function (view, format) {
    var S = SIZES[format], W = S.w, H = S.h, t = view.types[0], soft = view.soft || t.soft, color = view.color || t.color, ink = view.ink || t.ink;
    try { await Promise.all([d.fonts.load("900 60px " + F, view.title), d.fonts.load("700 40px " + F, view.catch + view.sub + "私の強みタイプは無料診断"), d.fonts.load('700 80px "Outfit"', "meq")]); } catch (e) {}
    var imgs = await Promise.all(view.types.map(function (a) { return load(a.id); }));
    var c = d.createElement("canvas"); c.width = W; c.height = H; var x = c.getContext("2d");
    x.fillStyle = soft; x.fillRect(0, 0, W, H);
    var k = format === "story" ? 1 : 0, sq = format === "square";
    var top = k ? 250 : sq ? 84 : 110;                 // ロゴの位置（ストーリーズは上下のボタンをよける）
    var base = H - (k ? 470 : sq ? 190 : 250);         // キャラの足元
    var size = k ? 800 : sq ? 450 : 620;
    // 丘
    x.fillStyle = color; x.globalAlpha = .35; x.beginPath(); x.ellipse(W * .2, base + 330, W * .75, 400, 0, 0, 7); x.fill();
    x.globalAlpha = .62; x.beginPath(); x.ellipse(W * .62, base + 360, W * .95, 400, 0, 0, 7); x.fill(); x.globalAlpha = 1;
    [[.1, .2, 16], [.9, .16, 22], [.16, .44, 12], [.87, .47, 14], [.06, .6, 18], [.95, .62, 11]].forEach(function (s) { starAt(x, W * s[0], H * s[1], s[2] * 1.4, "#fff"); });
    // ロゴ
    x.font = '700 92px "Outfit",' + F; x.textAlign = "left"; x.textBaseline = "alphabetic"; x.fillStyle = "#5B4F86";
    var lw = x.measureText("meq").width - 10; x.fillText("meq", W / 2 - lw / 2 - 16, top + 24); starAt(x, W / 2 + lw / 2 + 14, top + 10, 17, "#F2C94C");
    // 文字。タイプが3つ以上なら、2つずつ改行して大きいまま見せる
    var y = top + (sq ? 100 : 140), big = view.names.length > 2 ? (sq ? 74 : 92) : (sq ? 96 : 112), lines = [];
    if (view.names.length < 3) lines = [view.title];
    else for (var j = 0; j < view.names.length; j += 2) lines.push(view.names.slice(j, j + 2).join(" × ") + (j + 2 < view.names.length ? " ×" : ""));
    text(x, view.lead, W / 2, y, 42, 700, "#3A3842");
    y += 12;
    lines.forEach(function (l) { y += big * (lines.length > 1 ? 1.16 : 1); text(x, l, W / 2, y, big, 900, ink, W - 120); });
    y += sq ? 62 : 78; text(x, view.catch, W / 2, y, 42, 700, "#3A3842", W - 140);
    if (view.sub) { y += sq ? 56 : 66; text(x, view.sub, W / 2, y, 34, 700, ink, W - 140); }
    // キャラ。空いている高さに合わせて1段か2段に並べる
    var n = imgs.length, foot = base + 46, room = foot - y - 24, best = { s: 0 };
    [1, 2].forEach(function (r) { var per = Math.ceil(n / r), z = Math.min((W - 60) / per, room / r, size); if (z > best.s) best = { s: z, per: per, rows: r }; });
    imgs.forEach(function (im, i) {
      var row = Math.floor(i / best.per), inRow = Math.min(best.per, n - row * best.per);
      x.drawImage(im, W / 2 - best.s * inRow / 2 + best.s * (i % best.per), foot - best.s * (best.rows - row), best.s, best.s);
    });
    // 下の案内
    var fy = H - (k ? 300 : sq ? 62 : 92), url = M.quizUrl().replace(/^https:\/\//, "");
    x.fillStyle = "#fff"; x.beginPath(); x.roundRect(W / 2 - 400, fy - 52, 800, 84, 42); x.fill();
    text(x, url || "MEQの無料診断｜あなたは何タイプ？", W / 2, fy + 4, 34, 700, "#3A3842", 740);
    return new Promise(function (ok) { c.toBlob(ok, "image/png"); });
  };
})(window, document);
