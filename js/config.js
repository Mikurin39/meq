/* ============================================================
   MEQ 設定ファイル
   ここだけ書きかえれば、サイト全体に反映されます。
   「""」のままの所は「準備中」として表示されます。
   ============================================================ */
(function (root) {
  root.MEQ = root.MEQ || {};
  root.MEQ.config = {
    /* --- リンク --- */
    lineUrl: "",        // MEQ公式LINEの友だち追加URL（例 https://lin.ee/xxxx）
    bookingUrl: "",     // 面談予約ページのURL（予約カレンダー）
    hearingEndpoint: "",// 事前ヒアリングの送信先URL（https のみ）
    siteUrl: "https://mikurin39.github.io/meq/",        // 公開したサイトのURL（例 https://meq.example）。シェア画像とURLコピーに使う
    instagramUrl: "",
    threadsUrl: "",

    /* --- 公開前の確認 --- */
    showDraftMarks: true, // true の間は、未確定の所に「確認中」の印が出る。確認がすんだら false

    /* --- コーチ紹介（空の項目は「準備中」と出る） --- */
    coach: {
      name: "かずき",
      photo: "",          // 例 "images/kazuki.jpg"（縦長 900x1200 くらい）
      career: "Bリーグ関連のサポート業務を経験。現在はコーチングに携わっています。",
      license: "",        // 保有資格
      style: "体やパフォーマンスについての知識を活かしながら、目標の決め方や、毎日の行動の変え方を一緒に考えます。",
      thought: "",        // キャリア支援への思い
      message: ""         // ユーザーへのメッセージ
    },

    /* --- 料金・対応範囲（よくある質問に出る） --- */
    priceText: "才能診断と、はじめてのキャリア相談は無料です。その先に料金がかかる場合は、始める前に必ずお伝えします。",

    /* --- 運営者 --- */
    operator: "",       // 運営者名
    contact: "",        // お問い合わせ先
    jobLicense: ""      // 有料職業紹介の許可番号。許可がある場合だけ入れる（空なら何も出ない）
  };
})(typeof window !== "undefined" ? window : globalThis);
