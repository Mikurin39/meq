/* 計測の入口。dataLayer に積むだけで、外へは何も送らない（GA4 などは後からつなぐ）。
   名前・メール・自由記述は渡せないよう、送ってよい項目だけを通す。 */
(function (w) {
  w.MEQ = w.MEQ || {};
  var ALLOW = { page: 1, place: 1, question: 1, format: 1 };   // 診断の結果（タイプ）も計測には入れない
  w.MEQ.track = function (event, params) {
    var clean = { event: "meq_" + event };
    Object.keys(params || {}).forEach(function (k) { if (ALLOW[k]) clean[k] = params[k]; });
    (w.dataLayer = w.dataLayer || []).push(clean);
  };
  /* 流入経路（?utm_source=instagram など）を最初の1回だけ覚える */
  try {
    var s = new URLSearchParams(location.search).get("utm_source");
    var known = w.MEQ.sources = ["instagram", "threads", "line", "x", "tiktok", "youtube"];   // 決まった名前だけ。ほかは other
    if (s && !localStorage.getItem("meq.source")) localStorage.setItem("meq.source", known.indexOf(s.toLowerCase()) >= 0 ? s.toLowerCase() : "other");
  } catch (e) {}
})(window);
