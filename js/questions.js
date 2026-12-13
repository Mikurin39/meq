/* 診断の質問。文を変えるときはここだけ。type は types.js の id とそろえる。各タイプ4問ずつ。 */
(function (root) {
  root.MEQ = root.MEQ || {};
  root.MEQ.questions = [
    { id: "cr1", type: "creator", text: "何もない状態から新しいものを作ることが好きだ。" },
    { id: "cr2", type: "creator", text: "アイデアを形にする作業に夢中になることがある。" },
    { id: "cr3", type: "creator", text: "自分なりの表現や工夫を加えることが好きだ。" },
    { id: "cr4", type: "creator", text: "既存のものをもっと魅力的にできないか考えることが多い。" },
    { id: "pi1", type: "pioneer", text: "経験したことのないことにも挑戦したくなる。" },
    { id: "pi2", type: "pioneer", text: "前例がないことにワクワクする。" },
    { id: "pi3", type: "pioneer", text: "完璧な準備ができていなくても、まず試してみることが好きだ。" },
    { id: "pi4", type: "pioneer", text: "新しい可能性や機会を見つけることが好きだ。" },
    { id: "co1", type: "connector", text: "人の相談に乗ることが好きだ。" },
    { id: "co2", type: "connector", text: "相手の気持ちや考えを理解しようとする。" },
    { id: "co3", type: "connector", text: "人と人をつなぐことに喜びを感じる。" },
    { id: "co4", type: "connector", text: "誰かの成長をサポートすることが好きだ。" },
    { id: "st1", type: "strategist", text: "目標から逆算して計画を立てることが好きだ。" },
    { id: "st2", type: "strategist", text: "複雑な課題を整理することが得意だと感じる。" },
    { id: "st3", type: "strategist", text: "どうすればより効率的に成果を出せるか考える。" },
    { id: "st4", type: "strategist", text: "複数の選択肢を比較して判断することが好きだ。" },
    { id: "re1", type: "researcher", text: "気になったことは納得するまで調べたくなる。" },
    { id: "re2", type: "researcher", text: "物事の仕組みや原因を理解することが好きだ。" },
    { id: "re3", type: "researcher", text: "データや事実をもとに考えることが好きだ。" },
    { id: "re4", type: "researcher", text: "一つのテーマを深く掘り下げることに楽しさを感じる。" },
    { id: "le1", type: "leader", text: "チームで目標を達成することに喜びを感じる。" },
    { id: "le2", type: "leader", text: "周囲を巻き込んで物事を進めることが好きだ。" },
    { id: "le3", type: "leader", text: "必要な場面では自分が意思決定を担いたい。" },
    { id: "le4", type: "leader", text: "メンバーの役割を整理し、全体を前に進めることが好きだ。" }
  ];

  root.MEQ.choices = [
    { value: 1, label: "まったく当てはまらない" },
    { value: 2, label: "あまり当てはまらない" },
    { value: 3, label: "どちらともいえない" },
    { value: 4, label: "やや当てはまる" },
    { value: 5, label: "とても当てはまる" }
  ];

  /* 1位が同点のときだけ出す追加質問（最大3問）。同点になったタイプの選択肢だけを表示する。 */
  root.MEQ.tieQuestions = [
    { id: "x1", text: "休みが1日ふえました。いちばんしたいのは？", options: {
      creator: "何かをつくる", pioneer: "行ったことのない場所へ行く", connector: "会いたい人とゆっくり話す",
      strategist: "これからの計画を立てる", researcher: "気になっていたことを調べる", leader: "仲間を集めて何かをする" } },
    { id: "x2", text: "新しいプロジェクトが始まります。まかされたいのは？", options: {
      creator: "アイデアを形にする", pioneer: "だれもやっていない部分を試す", connector: "メンバーの話を聞いてつなぐ",
      strategist: "進め方を組み立てる", researcher: "必要な情報を集めて分析する", leader: "全体を引っぱる" } },
    { id: "x3", text: "言われていちばんうれしいのは？", options: {
      creator: "「その発想はなかった」", pioneer: "「よく最初にやってみたね」", connector: "「話せてよかった」",
      strategist: "「おかげで整理できた」", researcher: "「そこまで調べたの？」", leader: "「ついてきてよかった」" } }
  ];
})(typeof window !== "undefined" ? window : globalThis);
