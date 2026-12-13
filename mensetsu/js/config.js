/* ここだけ書きかえれば、サイト全体に反映されます。"" のままの所は「準備中」と出ます。 */
(function (r) {
  r.MEQ = r.MEQ || {};
  r.MEQ.config = {
    lineUrl: "",      // MEQ公式LINEの友だち追加URL（例 https://lin.ee/xxxx）。公開の OK が出てから入れる
    meqSiteUrl: "",   // MEQ 本体サイトのURL
    privacyUrl: "",   // プライバシーポリシーのURL
    operator: "",     // 運営者名
    coach: "MEQのコーチ"
  };
})(typeof window !== "undefined" ? window : globalThis);
