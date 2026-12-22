/* 診断の質問（8問・選ぶだけ）。どの質問も6タイプの選択肢を1つずつ持つ。type は types.js の id とそろえる。 */
(function (root) {
  root.MEQ = root.MEQ || {};
  root.MEQ.questions = [
    { id: "q1", text: "気づくと夢中になっているのは？", options: {
      creator: "何かを作ったり、工夫したりしているとき", pioneer: "初めてのことを試しているとき", connector: "人とじっくり話しているとき",
      strategist: "予定や段取りを考えているとき", researcher: "気になることを調べているとき", leader: "みんなで目標に向かっているとき" } },
    { id: "q2", text: "まわりの人から、よく言われるのは？", options: {
      creator: "発想がおもしろいね", pioneer: "行動が早いね", connector: "話しやすいね",
      strategist: "段取りがいいね", researcher: "くわしいね", leader: "頼りになるね" } },
    { id: "q3", text: "チームの仕事で、任されるとうれしいのは？", options: {
      creator: "アイデアを出す役", pioneer: "最初に試してみる役", connector: "みんなの話を聞いてつなぐ役",
      strategist: "進め方を決める役", researcher: "情報を集めて分析する役", leader: "全体を引っぱる役" } },
    { id: "q4", text: "仕事で困ったとき、まずどうする？", options: {
      creator: "別のやり方を考える", pioneer: "とりあえず動いてみる", connector: "まわりの人に相談する",
      strategist: "何が問題かを整理する", researcher: "原因を調べる", leader: "協力してくれる人を集める" } },
    { id: "q5", text: "今の仕事で、いちばんモヤモヤするのは？", options: {
      creator: "自分のアイデアを試せない", pioneer: "新しいことに挑戦する機会がない", connector: "一人の作業ばかりで、人と関われない",
      strategist: "方針がころころ変わる", researcher: "考える時間がなく、急かされる", leader: "自分で決められることがない" } },
    { id: "q6", text: "仕事で「楽しい」と感じるのは？", options: {
      creator: "自分の工夫が形になったとき", pioneer: "初めてのことがうまくいったとき", connector: "「ありがとう」と言われたとき",
      strategist: "計画どおりに進んだとき", researcher: "「なるほど！」とわかったとき", leader: "みんなでやりきったとき" } },
    { id: "q7", text: "休みの日、気づくとしているのは？", options: {
      creator: "料理や写真など、何かを作っている", pioneer: "行ったことのない場所へ出かけている", connector: "友だちと会って話している",
      strategist: "次の予定や計画を立てている", researcher: "動画や本で、気になることを調べている", leader: "人を集めて、イベントや遊びを企画している" } },
    { id: "q8", text: "言われて、いちばんうれしいのは？", options: {
      creator: "「その発想はなかった」", pioneer: "「よく最初にやってみたね」", connector: "「話せてよかった」",
      strategist: "「おかげで整理できた」", researcher: "「そこまで調べたの？」", leader: "「ついてきてよかった」" } }
  ];

  /* 1位が同点のときだけ出す追加質問（最大2問・全部で10問まで）。同点になったタイプの選択肢だけを表示する。 */
  root.MEQ.tieQuestions = [
    { id: "x1", text: "これまでで、いちばんがんばれたのはどんなとき？", options: {
      creator: "自分のアイデアで何かを作ったとき", pioneer: "だれもやったことのないことに挑んだとき", connector: "だれかを支えたとき",
      strategist: "計画を立てて、そのとおりにやりきったとき", researcher: "わからないことを、とことん調べたとき", leader: "仲間を引っぱって目標を達成したとき" } },
    { id: "x2", text: "5年後、どんな自分でいたい？", options: {
      creator: "自分の作ったもので、人を喜ばせている", pioneer: "新しいことに挑戦し続けている", connector: "人の役に立って、頼られている",
      strategist: "計画どおりに、着実にステップアップしている", researcher: "ひとつの分野で、くわしい人になっている", leader: "チームをまとめる立場になっている" } }
  ];
})(typeof window !== "undefined" ? window : globalThis);
