/* トップページの中身のうち、データから作る部分 */
(function (w, d) {
  var M = w.MEQ, C = M.config, e = M.esc;
  d.getElementById("typeCards").innerHTML = M.types.map(function (t) {
    return '<li class="tcard" style="background:' + t.soft + '"><img src="images/type-' + t.id + '.webp" alt="" width="520" height="520" loading="lazy"><p class="en" style="color:' + t.ink + '">' + t.en +
      "</p><h3>" + e(t.name) + "</h3><p>" + e(t.catch) + '</p><p class="tags" style="color:' + t.ink + '">' + t.strengths.map(e).join("・") + "</p></li>";
  }).join("");

  /* 未来から逆算する例。増やす・変えるときはここ */
  var roads = [
    ["将来、起業したい", ["事業企画", "顧客理解", "マーケティング", "収益設計", "チーム運営"], ["新規事業開発", "事業企画", "スタートアップの事業推進"]],
    ["自分の商品やブランドを作りたい", ["市場調査", "商品企画", "顧客分析", "販売戦略"], ["商品企画", "D2C事業", "ブランドマーケティング"]],
    ["人の可能性を広げる仕事がしたい", ["傾聴", "課題発見", "育成", "目標設定"], ["人材育成", "教育", "キャリア支援", "カスタマーサクセス"]],
    ["場所に縛られず自由に働きたい", ["専門スキル", "顧客獲得", "オンラインでの業務遂行"], ["Webマーケティング", "デザイン", "エンジニア", "コンテンツ制作"]]
  ];
  var li = function (a) { return "<ul>" + a.map(function (x) { return "<li>" + e(x) + "</li>"; }).join("") + "</ul>"; };
  d.getElementById("roads").innerHTML = roads.map(function (r) {
    return '<li class="road"><h3>' + e(r[0]) + "</h3><dl><div><dt>積んでおきたい経験</dt><dd>" + li(r[1]) + '</dd></div><div><dt>たとえば、こんな仕事</dt><dd class="jobs">' + li(r[2]) + "</dd></div></dl></li>";
  }).join("");

  var c = C.coach;
  d.getElementById("coachPhoto").innerHTML = c.photo
    ? '<div class="photo"><img src="' + e(c.photo) + '" alt="コーチの' + e(c.name) + '"></div>'
    : '<div class="ph">' + M.star + "<span>写真は準備中です</span></div>";
  d.getElementById("coachName").textContent = c.name;
  var br = function (t) { return e(t).replace(/\n/g, "<br>"); };
  var cases = (c.cases || []).map(function (k) {
    return '<li><p class="who">' + e(k.who) + '</p><p class="want">' + e(k.want) + '</p><p class="res">' + e(k.result) + "</p></li>";
  }).join("");
  d.getElementById("coachInfo").innerHTML = [["経歴", c.career && br(c.career)], ["保有資格", c.license && br(c.license)], ["コーチングの特徴", c.style && br(c.style)], ["キャリア支援実績", cases && '<ul class="cases">' + cases + '</ul><p class="note">個人の例です。同じ結果を約束するものではありません。</p>'], ["あなたへの思い", c.message && br(c.message)]].map(function (r) {
    return r[1] ? "<div><dt>" + r[0] + "</dt><dd>" + r[1] + "</dd></div>" : "";
  }).join("");
  d.getElementById("price").innerHTML = e(C.priceText);
})(window, document);
