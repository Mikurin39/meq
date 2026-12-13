(function (w, d) {
  "use strict";
  var M = w.MEQ, C = M.config, P = M.prompts, Q = M.questions, KEY = "meq-prep-v1";
  var main = d.getElementById("main");
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); };
  var isUrl = function (u) { return /^https:\/\//.test(u || ""); };
  var hl = function (t) { return esc(t).replace(/\[\[/g, '<b class="mark">').replace(/\]\]/g, "</b>"); };

  /* ---------- この端末だけに残すメモ ---------- */
  var EMPTY = function () { return { memo: { future: "", company: "", connect: "", report: "" }, at: { future: 0, company: 0, connect: 0 }, target: {}, cards: {}, f: { state: "vague", mode: "basic", stage: "first", count: "5", depth: "easy" }, checks: {} }; };
  var S = EMPTY(), canSave = true;
  function load() { S = EMPTY(); try { var o = JSON.parse(w.localStorage.getItem(KEY) || "{}"); ["memo", "at", "target", "cards", "f", "checks"].forEach(function (k) { if (o[k] && typeof o[k] === "object") Object.assign(S[k], o[k]); }); } catch (e) { canSave = false; } }
  function save() { try { w.localStorage.setItem(KEY, JSON.stringify(S)); canSave = true; } catch (e) { canSave = false; } return canSave; }
  load();
  function words(t) { return (t || "").replace(/^.*覚えるキーワード[^\n：:]*[：:]?/gm, "").split(/[\n、,，→／\/]+/).map(function (x) { return x.replace(/^[\s・\-*●①-⑩]+|^\s*\d+[.．)）]\s*/g, "").replace(/[「」*#]/g, "").trim(); }).filter(Boolean).slice(0, 6); }
  M.words = words;
  function cardOf(id) { return S.cards[id] || { kws: "", one: "" }; }
  function cardCount() { return Q.filter(function (q) { return words(cardOf(q.id).kws).length; }).length; }

  /* ---------- 共通の部品 ---------- */
  var tt;
  function toast(t) { var e = d.getElementById("toast"); e.textContent = t; e.classList.add("on"); clearTimeout(tt); tt = setTimeout(function () { e.classList.remove("on"); }, 2800); }
  function copy(t, msg) {
    function old() { var a = d.createElement("textarea"); a.value = t; a.style.cssText = "position:fixed;top:0;opacity:0"; d.body.appendChild(a); a.select(); var ok = false; try { ok = d.execCommand("copy"); } catch (e) {} a.remove(); return ok; }
    var done = function (ok) { toast(ok ? msg || "コピーしました。AIに貼って送ってください" : "コピーできませんでした。「中身を見る」から選んでコピーしてください"); };
    if (navigator.clipboard && w.isSecureContext) navigator.clipboard.writeText(t).then(function () { done(true); }, function () { done(old()); }); else done(old());
  }
  function lineBtn(text, cls) { return isUrl(C.lineUrl) ? '<a class="btn line ' + (cls || "") + '" target="_blank" rel="noopener" href="' + esc(C.lineUrl) + '">' + text + "</a>" : '<span class="btn ' + (cls || "") + '" aria-disabled="true">LINE相談は準備中</span>'; }
  var builders = {};
  function promptBox(id, label, build, need, must) {   // must：メモがないと使えないプロンプト
    builders[id] = { build: build, need: need || [], must: must };
    return '<div class="prompt" data-prompt="' + id + '"><p class="warn" data-warn hidden></p><div class="btns"><button class="btn" type="button" data-copy="' + id + '">' + label + '</button></div>' +
      (id === "report" ? "" : '<p class="open"><span>AIを開く</span><a href="https://claude.ai/new" target="_blank" rel="noopener">Claude</a><a href="https://gemini.google.com/app" target="_blank" rel="noopener">Gemini</a><a href="https://chatgpt.com/" target="_blank" rel="noopener">ChatGPT</a></p>') +
      "<details><summary>プロンプトの中身を見る</summary><pre tabindex=\"0\"></pre></details></div>";
  }
  var NAMES = { future: ["未来メモ", "#self"], company: ["企業メモ", "#company"], connect: ["つなぐメモ", "#company"] };
  /* 応募先や元のメモがあとから変わったメモは、確かめるまでプロンプトに入れない */
  function stale(k) {
    if (k === "future" || !S.memo[k] || !S.memo[k].trim()) return "";
    var t = S.target[k] || {}, diff = function (a, b) { return (a || "").trim() !== (b || "").trim(); };
    if (t.name && (diff(t.name, S.f.name) || diff(t.role, S.f.role))) return NAMES[k][0] + "は「" + t.name + (t.role ? "・" + t.role : "") + "」の時のものです。";
    if (k === "connect" && Math.max(S.at.future, S.at.company) > S.at.connect) return "つなぐメモを作ったあとに、元のメモが変わっています。";
    return "";
  }
  function has(k) { return !!S.memo[k].trim() && !stale(k); }
  function use() { return { future: S.memo.future, company: has("company") ? S.memo.company : "", connect: has("connect") ? S.memo.connect : "" }; }
  function missing(x) { return (typeof x.need === "function" ? x.need() : x.need).filter(function (k) { return !S.memo[k].trim(); }); }
  function must(x) { return typeof x.must === "function" ? x.must() : x.must ? (typeof x.need === "function" ? x.need() : x.need) : []; }
  function blocked(x) { return must(x).filter(function (k) { return !has(k); }); }
  function refresh() {
    main.querySelectorAll("[data-prompt]").forEach(function (b) {
      var x = builders[b.dataset.prompt]; b.querySelector("pre").textContent = x.build();
      var miss = missing(x), stop = blocked(x), e = b.querySelector("[data-warn]"), need = typeof x.need === "function" ? x.need() : x.need;
      var link = function (ks) { return ks.map(function (k) { return '<a href="' + NAMES[k][1] + '">' + NAMES[k][0] + "</a>"; }).join("と"); };
      var empty = stop.filter(function (k) { return !S.memo[k].trim(); });
      var msg = empty.length ? link(empty) + "を先に貼ると、コピーできます。" : miss.length ? link(miss) + "がまだ空です。先に作ると、答えが1本の線でつながります。このままでも始められます。" : "";
      var old = need.filter(stale).map(function (k) { return esc(stale(k)) + "今はプロンプトに入れていません。" + '<a href="' + NAMES[k][1] + '">作り直す</a>か、<button type="button" class="text-btn" data-keep="' + k + '">このまま使う</button>'; }).join("<br>");
      e.hidden = !(msg || old); e.innerHTML = msg + (msg && old ? "<br>" : "") + old;
      b.querySelector("[data-copy]").setAttribute("aria-disabled", stop.length ? "true" : "false");
    });
  }
  function memoBox(k, label, hint) {
    return '<div class="field"><label for="m-' + k + '">' + label + '</label><textarea id="m-' + k + '" data-memo="' + k + '" aria-describedby="s-' + k + '" placeholder="' + esc(hint) + '">' + esc(S.memo[k]) + '</textarea><p class="state" id="s-' + k + '" aria-live="polite">' + memoState(k) + "</p></div>";
  }
  function memoState(k) { return S.memo[k].trim() ? (canSave ? (k === "report" ? "この端末に保存しました。" : "この端末に保存しました。次のプロンプトに自動で入ります。") : "このブラウザでは保存できません。ページを閉じると消えます。") : k === "report" ? "貼ると、下の提出文に入ります。" : "貼ると、次のプロンプトに自動で入ります。"; }
  function step(n, title, body) { return '<section class="step"><h2><span class="n">' + n + "</span>" + title + '</h2><div class="body">' + body + "</div></section>"; }
  function head(no, title, lead, img) { return '<div class="ph"><div class="wrap"><div><p class="no">' + no + "</p><h1>" + title + '</h1><p class="lead">' + lead + '</p></div><img src="images/' + img + '.webp" alt="" width="210" height="210"></div></div>'; }
  function next(text, href, label) { return '<div class="next"><p>' + text + '</p><a class="btn" href="' + href + '">' + label + "</a></div>"; }
  function checks(id, list) { var v = S.checks[id] || []; return '<div class="checks">' + list.map(function (t, i) { return '<label><input type="checkbox" data-check="' + id + '" value="' + i + '"' + (v.indexOf(i) >= 0 ? " checked" : "") + "><span>" + t + "</span></label>"; }).join("") + "</div>"; }
  function seg(name, title, list) { return '<fieldset class="field"><legend>' + title + '</legend><div class="seg">' + list.map(function (o) { return '<label><input type="radio" name="' + name + '" data-f="' + name + '" value="' + o[0] + '"' + (S.f[name] === o[0] ? " checked" : "") + "><span>" + o[1] + "</span></label>"; }).join("") + "</div></fieldset>"; }
  function input(name, title, ph, area) { var v = S.f[name] || ""; return '<div class="field"><label for="f-' + name + '">' + title + "</label>" + (area ? '<textarea class="low" id="f-' + name + '" data-f="' + name + '" placeholder="' + ph + '">' + esc(v) + "</textarea>" : '<input type="text" id="f-' + name + '" data-f="' + name + '" placeholder="' + ph + '" value="' + esc(v) + '">') + "</div>"; }
  var secText = function (s) { return s < 60 ? "約" + s + "秒" : "約1分"; };

  /* ---------- ホーム ---------- */
  var CHIPS = [["自己紹介が長い", "自己紹介"], ["転職理由が不満っぽい", "転職理由"], ["志望理由がどこでも言える", "志望理由"], ["やりたいことが決まっていない", "決まっていない"], ["独立したいと言っていい？", "独立"], ["実績に数字がない", "数字がない"], ["逆質問が思いつかない", "逆質問"]];
  function pHome() {
    var n = cardCount();
    return '<section class="hero"><picture><source media="(max-width:800px)" srcset="images/hero-tall.webp"><img src="images/hero-wide.webp" width="1536" height="1024" alt="" fetchpriority="high"></picture><div class="copy"><div class="wrap"><h1><span class="mark">なりたい自分</span>から、<br>面接の答えをつくる。</h1><p class="lead">5年後・10年後から逆算して、面接の準備を進めます。将来がまだ決まっていなくても、一緒に考えるところから始められます。</p><div class="btns"><a class="btn" href="#self">自己分析からはじめる</a></div></div></div></section>' +

    '<section class="sec"><div class="wrap"><h2>進め方は4つ</h2><div class="route">' +
      [["self", "自己分析", "AIと話して、将来どうなりたいかを本音まで掘ります。できるものは「未来メモ」。", S.memo.future.trim() ? "未来メモがあります" : ""],
       ["company", "企業分析", "会社を調べて、なりたい姿に近づけるかを確かめます。「御社だからこそ」も、ここで見つけます。", S.memo.company.trim() ? "企業メモがあります" : ""],
       ["questions", "想定質問", "よく聞かれる10問の答えを短く作り、覚えるのは3〜5個のキーワードだけにします。", n ? n + "問のキーワードがあります" : ""],
       ["mock", "模擬面接・提出", "面接官役のAIと練習します。結果をまとめて、コーチに見てもらいます。", S.memo.report.trim() ? "レポートがあります" : ""]]
      .map(function (x, i) { return '<a href="#' + x[0] + '"><span class="n">' + (i + 1) + "</span><h3>" + x[1] + "</h3><p>" + x[2] + "</p>" + (x[3] ? '<span class="st">' + x[3] + "</span>" : "") + "</a>"; }).join("") + "</div></div></section>" +

    '<section class="sec mist"><div class="wrap"><h2>面接の答えは、1本の線でつながる</h2><p class="lead">答えを1問ずつ別々に作ると、話が食いちがいます。将来から考えると、どの質問の答えも1つの話になります。</p><ol class="thread">' +
      [["将来", "作った人が値段を決められる、食のブランドを作りたい。"], ["足りないもの", "商品を一から企画した経験がない。"], ["今していること", "月1回、マルシェで農家さんのジャムを売っている。"], ["御社で経験できること", "1つの商品を、企画から販売まで担当できる。"], ["御社だからこそ", "担当者が毎月、畑に通っている。調べた3社の中で、ここだけだった。"], ["役に立てること", "30店の営業で聞いてきた、売り場の声。"]]
      .map(function (x, i) { return '<li><span class="n">' + (i + 1) + "</span><b>" + x[0] + "</b><p>" + x[1] + "</p></li>"; }).join("") + '</ol><p class="note" style="margin-top:24px">例は架空の人（食品メーカーの営業・5年目）です。</p></div></section>' +

    '<section class="sec"><div class="wrap"><h2>困っていることから探す</h2><div class="finder"><label for="find">キーワード</label><input type="text" id="find" placeholder="例：自己紹介が長い" autocomplete="off"><div class="chips">' + CHIPS.map(function (c) { return '<button type="button" class="chip" data-find="' + c[1] + '">' + c[0] + "</button>"; }).join("") + '</div><div class="found" id="found" aria-live="polite"></div></div></div></section>' +

    '<section class="sec blue"><div class="wrap two"><div><h2>AIの使い方</h2><p class="lead">プロンプトは、AIへのお願い文のことです。Claude・Gemini・ChatGPT のどれでも使えます。</p><ol class="how"><li><span>プロンプトの「コピー」を押します。</span></li><li><span>AIを開いて、新しい会話に貼って送ります。</span></li><li><span>AIの質問に、1つずつ答えます。声で入力すると、本音が出やすく、面接の練習にもなります。</span></li><li><span>最後に出たメモを、このサイトに貼ります。次のプロンプトに自動で入ります。</span></li></ol></div>' +
      '<div><h2>AIに入れないもの</h2><ul class="dont" style="margin-top:20px"><li>名前・住所・電話番号・メールアドレス・生年月日</li><li>上司や同僚、お客さんの名前</li><li>会社の社外秘の情報</li></ul><p class="lead">会社名を出したくない時は「大手食品会社」のように言いかえます。AIの答えはまちがうこともあるので、会社の情報は公式サイトでも確かめてください。</p><p class="lead">このサイトに書いたメモは、今使っているブラウザの中に残り、MEQには送られません。コピーしてAIやLINEに貼った分は、そのサービスに送られます。共有のパソコンでは、使い終わったら消してください。</p><button type="button" class="text-btn" data-clear>この端末のメモを全部消す</button></div></div></section>' +

    '<section class="final"><img src="images/night.webp" alt="" loading="lazy" width="1536" height="1024"><div class="in wrap"><h2>将来のことは、<br>人と話すと見えてくることもあります。</h2><p class="lead">AIとの対話で止まってしまったら、コーチと一緒に考えられます。</p><div class="btns">' + lineBtn("LINEで相談する") + "</div></div></section>";
  }
  function find(t) {
    var e = d.getElementById("found"); t = t.trim(); if (!t) { e.innerHTML = ""; return; }
    var ks = t.toLowerCase().split(/\s+/), hit = Q.filter(function (q) { var all = (q.title + q.ask + q.words + q.pit.join("")).toLowerCase(); return ks.every(function (k) { return all.indexOf(k) >= 0; }) || q.words.split(" ").some(function (x) { return x.length > 1 && t.indexOf(x) >= 0; }); });
    var out = hit.map(function (q) { return '<a href="#q-' + q.id + '">' + q.title + "：" + q.ask + "</a>"; });
    if (/決まっていない|やりたい|将来|わからない|本音|自己分析/.test(t)) out.unshift('<a href="#self">自己分析：まだ決まっていない人は、一緒に考えるところから</a>');
    if (/企業|会社|御社|志望/.test(t)) out.push('<a href="#company">企業分析：御社だからこその理由を見つける</a>');
    e.innerHTML = out.join("") || '<p>見つかりませんでした。<a href="#questions">質問の一覧</a>から選んでください。</p>';
  }

  /* ---------- 1 自己分析 ---------- */
  function pSelf() {
    return head("1 自己分析", "将来、本当はどうなりたい？", "ここが、会社選びと面接の土台です。過去の経歴からではなく、5年後・10年後の自分から考えます。", "type-pioneer") +
    '<section class="sec"><div class="narrow"><h2>入口の言葉で、止まらない</h2><p class="lead">「1000万円稼ぎたい」と聞くと、自分もそうかもしれないと思います。でも、まわりから借りてきた目標だと、転職したあとにまたブレます。なぜを重ねて、自分だけの理由を見つけます。</p>' +
    '<ol class="talk">' + [["me", "年収1000万円になりたいです。"], ["ai", "1000万円になると、毎日の何が変わりますか。"], ["me", "お金の心配をせずに、好きな仕事を選べると思います。"], ["ai", "お金の心配がなくなった次の月曜日、何の仕事をしていますか。"], ["me", "…地元の食べ物を売っているかも。祖父が畑をやめたのが、ずっと引っかかっていて。"], ["ai", "畑のことで、何がいちばん引っかかっていますか。"], ["me core", "おいしいのに、値段を自分で決められなかったこと。そこを変えたいんだと思います。"]]
      .map(function (x) { return '<li class="' + x[0] + '"><span class="who">' + (x[0] === "ai" ? "AI" : "わたし") + "</span>" + x[1] + "</li>"; }).join("") + '</ol><p class="note" style="margin-top:16px">会話は架空の例です。お金や独立が目標でも、かまいません。確かめたうえで自分で選んだなら、それが本音です。</p></div></section>' +

    '<section class="sec mist"><div class="narrow work">' +
    step(1, "今の気持ちに近いものを選ぶ", '<p>選んだ答えに合わせて、AIの聞き方が変わります。</p><fieldset class="opts"><legend class="skip">今の気持ち</legend>' +
      [["none", "まだ決まっていない", "いやな未来や、うらやましい人の話から一緒に考えます"], ["vague", "なんとなくある", "気になる言葉を集めて、形にしていきます"], ["decided", "ある程度決まっている", "本音かどうかを、一緒に確かめます"]]
      .map(function (o) { return '<label><input type="radio" name="state" data-f="state" value="' + o[0] + '"' + (S.f.state === o[0] ? " checked" : "") + "><span><b>" + o[1] + "</b><small>" + o[2] + "</small></span></label>"; }).join("") + "</fieldset>" +
      input("free", "今考えていること（書かなくても大丈夫です）", "例：このまま今の会社にいていいのか不安。人に教えるのは好き。", true)) +
    step(2, "プロンプトをAIに貼って、話す", '<p>AIが1つずつ質問します。「わからない」「今日はここまで」と言っても大丈夫です。</p>' +
      promptBox("self", "自己分析のプロンプトをコピー", function () { return P.self({ state: S.f.state, free: S.f.free }); }) +
      '<h3 style="margin-top:28px">AIと話すこと</h3><ol class="parts">' + [["10年後と5年後の景色", "ふつうの平日に、どこで、だれと、何をしていたいか"], ["なぜを重ねる", "聞き方を変えながら、自分だけの理由を見つける"], ["借りてきた目標か確かめる", "今の自分が選び直しても、それがほしいか"], ["未来から逆算する", "5年後・3年後・1年後と、今足りないもの。そこから転職の軸"], ["今とつなぐ", "もうやっていることと、将来に使える経験"]]
      .map(function (x, i) { return '<li><span class="n">' + (i + 1) + "</span><b>" + x[0] + "</b><span>" + x[1] + "</span></li>"; }).join("") + "</ol>") +
    step(3, "できた「未来メモ」を貼る", memoBox("future", "未来メモ", "AIが最後に出した「■未来メモ」を、ここに貼ってください") + '<h3 style="margin-top:20px">本音チェック</h3>' +
      checks("self", ["今の自分が選び直しても、それがほしい", "「みんなが言っているから」ではない理由がある", "自分にしか話せない場面や人が出てくる", "そこへ向かう地味な毎日も、やっていいと思える", "声に出して読んで、むずがゆい言葉がない"]) +
      '<p class="note" style="margin-top:8px">チェックがつかない所は、同じ会話で「ここをもう少し掘りたい」と送ってください。</p>') +
    step(4, "3日ほど置いて、読み返す", "<p>気持ちは日によって変わります。時間を置いても残った言葉が、軸になります。</p>" + promptBox("recheck", "読み返すプロンプトをコピー", function () { return P.recheck(S.memo); }, ["future"], true)) +
    next("なりたい姿が見えたら、<br>近づける会社か調べます。", "#company", "企業分析へ") + "</div></section>";
  }

  /* ---------- 2 企業分析 ---------- */
  function pCompany() {
    return head("2 企業分析", "この会社で、なりたい自分に近づける？", "会社のよい所を集めるだけでは、志望理由になりません。自分の将来と重なる所を見つけます。", "type-researcher") +
    '<section class="sec"><div class="narrow work">' +
    step(1, "応募先を入れる", input("name", "会社名", "例：株式会社〇〇") + input("role", "職種", "例：商品企画") + input("job", "求人票の文章", "求人票の仕事内容と、求める人の所を貼ります", true)) +
    step(2, "プロンプトをAIに貼って、調べる", "<p>Webで調べられるAIを使ってください。出どころのURLがつくので、大事な所は自分でも開いて確かめます。</p>" + promptBox("company", "企業分析のプロンプトをコピー", function () { return P.company({ name: S.f.name, role: S.f.role, job: S.f.job }, S.memo); }, ["future"]) +
      '<h3 style="margin-top:28px">AIが調べること</h3><ol class="parts">' + [["お金のもらい方", "だれに、何を売っているか"], ["これから", "力を入れることと、困っていそうなこと"], ["ほかの会社とのちがい", "同じ業界の2社と比べる"], ["仕事の中身", "毎日やること、任される範囲、求められる力"], ["自分の将来との重なり", "足りないものが身につくか。合わない所も書く"]]
      .map(function (x, i) { return '<li><span class="n">' + (i + 1) + "</span><b>" + x[0] + "</b><span>" + x[1] + "</span></li>"; }).join("") + "</ol>") +
    step(3, "できた「企業メモ」を貼る", memoBox("company", "企業メモ", "AIが最後に出した「■企業メモ」を、ここに貼ってください")) +
    step(4, "未来と会社を、1本の線でつなぐ", '<p>「将来こうなりたい。だから今これをしている。御社ではそれを経験できる」の形にします。志望理由の芯になります。</p><div class="ex"><h3>「御社だからこそ」のテスト</h3><p>会社名を、ほかの会社に入れかえて読みます。それでも通じたら、まだ弱い理由です。</p><dl class="info"><div><dt>通じてしまう</dt><dd>食を通じて社会に貢献する理念に共感しました。</dd></div><div><dt>通じない</dt><dd>作り手の声を聞いて商品を作りたい。だから、担当者が毎月、畑に通う御社で働きたいです。</dd></div></dl></div>' +
      promptBox("connect", "つなぐプロンプトをコピー", function () { return P.connect(use()); }, ["future", "company"], true) + memoBox("connect", "つなぐメモ", "AIが最後に出した「■つなぐメモ」を、ここに貼ってください")) +
    next("線がつながったら、<br>質問の答えを短く作ります。", "#questions", "想定質問へ") + "</div></section>";
  }

  /* ---------- 3 想定質問 ---------- */
  function pQuestions() {
    return head("3 想定質問", "覚えるのは、キーワードだけ", "1分で話せるのは250〜300字くらいです。長い文章は覚えにくく、聞くほうも疲れます。短く作って、残りは深掘りされた時に話します。", "type-strategist") +
    '<section class="sec"><div class="narrow">' + M.groups.map(function (g) {
      return '<div class="qg"><h2>' + g[1] + '</h2><p class="lead">' + g[2] + '</p><div class="qlist">' + Q.filter(function (q) { return q.g === g[0]; }).map(function (q) {
        return '<a href="#q-' + q.id + '"><b>' + q.title + '</b><span class="a">' + q.ask + '</span><span class="t">' + secText(q.sec) + (words(cardOf(q.id).kws).length ? '<span class="ok">キーワードあり</span>' : "") + "</span></a>"; }).join("") + "</div></div>"; }).join("") +
    '<p class="note" style="margin-top:20px">時間はMEQの目安です。1分の字数は<a href="https://tenshoku.mynavi.jp/knowhow/mensetsu/guide/26/" target="_blank" rel="noopener">マイナビ転職</a>、志望理由の長さは<a href="https://www.jac-recruitment.jp/market/knowhow/interview/interview-motivation/" target="_blank" rel="noopener">JAC Recruitment</a>の記事を参考にしました。面接官から長さを言われた時は、それに合わせます。</p>' +
    '<div class="btns"><a class="btn ghost" href="#cards">キーワード帳を見る</a></div>' + next("キーワードだけで話せたら、<br>通しで練習します。", "#mock", "模擬面接へ") + "</div></section>";
  }
  function pQ(q) {
    var i = Q.indexOf(q), c = cardOf(q.id), len = M.plain(q.ex.text).length, need = q.mats.filter(function (k) { return k !== "resume"; });
    return '<div class="ph q"><div class="wrap"><div><a class="back" href="#questions">想定質問の一覧</a><h1>' + q.title + '</h1><p class="ask">「' + q.ask + "」</p><p>話す長さは" + secText(q.sec) + "（" + q.max + "字まで）</p></div></div></div>" +
    '<section class="sec"><div class="narrow work">' +
    step(1, "答えの形を知る", '<dl class="info"><div><dt>知りたいこと</dt><dd>' + q.intent + '</dd></div><div><dt>話す順番</dt><dd><ol class="form">' + q.form.map(function (f) { return "<li><b>" + f[0] + "</b><span>" + f[1] + "</span></li>"; }).join("") + "</ol></dd></div><div><dt>よくある失敗</dt><dd><ul>" + q.pit.map(function (x) { return "<li>" + x + "</li>"; }).join("") + "</ul></dd></div></dl>" +
      '<div class="ex"><h3>覚えるキーワード</h3><ul class="kw">' + q.ex.kws.map(function (k) { return "<li>" + k + "</li>"; }).join("") + '</ul><h3>ひとことで言うと</h3><p class="one">' + q.ex.one + '</p><h3>話す時の例（' + len + "字・約" + Math.round(len / 275 * 60) + '秒）</h3><p class="full" id="full">' + hl(q.ex.text) + '</p><div class="btns"><button type="button" class="btn ghost small" data-hide aria-pressed="false">キーワードだけ残す</button></div><p class="note" style="margin-top:12px">架空の人の例です。形だけ借りて、中身は自分の話にします。</p></div>') +
    step(2, "AIと一緒に、短く作る", "<p>本文のほかに、覚えるキーワードと、ひとことの要約も出ます。</p>" + promptBox("q", "この質問のプロンプトをコピー", function () { return P.answer(q, use()); }, need)) +
    step(3, "キーワードだけで話す", '<div class="field"><label for="c-kws">覚えるキーワード（1行に1つ・6個まで）</label><textarea class="low" id="c-kws" data-card="kws" placeholder="' + esc(q.ex.kws.slice(0, 3).join("\n")) + '">' + esc(c.kws) + '</textarea></div><div class="field"><label for="c-one">ひとことで言うと</label><input type="text" id="c-one" data-card="one" placeholder="' + esc(q.ex.one) + '" value="' + esc(c.one) + '"></div><div class="train" id="train"></div>') +
    step(4, "たしかめる", checks("q-" + q.id, q.check) + '<h3 style="margin-top:22px">聞かれそうな深掘り</h3><ul class="info">' + q.deep.map(function (x) { return '<li style="padding:11px 0;border-bottom:2px solid var(--line)">' + x + "</li>"; }).join("") + "</ul>") +
    '<nav class="pager" aria-label="前後の質問">' + (i ? '<a href="#q-' + Q[i - 1].id + '">前：' + Q[i - 1].title + "</a>" : "<span></span>") + (i < Q.length - 1 ? '<a href="#q-' + Q[i + 1].id + '">次：' + Q[i + 1].title + "</a>" : '<a href="#mock">次：模擬面接</a>') + "</nav></div></section>";
  }
  var T = { on: false, t0: 0, id: 0 };
  function stopTimer() { clearInterval(T.id); T.on = false; }
  function drawTrain(q) {
    stopTimer(); var e = d.getElementById("train"); if (!e) return; var c = cardOf(q.id), k = words(c.kws), mine = k.length > 0;
    e.innerHTML = "<p>" + (mine ? "「" + q.ask + "」" : "自分のキーワードを入れると、ここに出ます。例で試せます。") + "</p><ol>" + (mine ? k : q.ex.kws).map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + '</ol><p class="one">' + esc(mine ? c.one : q.ex.one) + '</p><p class="sec-n" id="tn">0秒</p><p class="msg" id="tm" role="status">目安は' + secText(q.sec) + 'です</p><div class="btns"><button type="button" class="btn yellow" data-timer>話しはじめる</button></div>';
  }
  function timer(q, b) {
    var n = d.getElementById("tn"), m = d.getElementById("tm"), now = function () { return Math.round((Date.now() - T.t0) / 1000); };
    if (!T.on) { T.on = true; T.t0 = Date.now(); b.textContent = "話し終わった"; n.textContent = "0秒"; m.textContent = "声に出して話してください"; T.id = setInterval(function () { n.textContent = now() + "秒"; }, 250); return; }
    var s = now(); stopTimer(); n.textContent = s + "秒"; b.textContent = "もう一度話す";
    m.textContent = s > q.sec * 1.25 ? "少し長めです。キーワードを1つ減らして、もう一度話してみましょう。" : s < q.sec * 0.4 ? "短めです。理由か場面を1つ足せます。" : "ちょうどよい長さです。";
  }
  function pCards() {
    var list = Q.filter(function (q) { return words(cardOf(q.id).kws).length || cardOf(q.id).one; });
    return '<div class="ph q"><div class="wrap"><div><a class="back" href="#questions">想定質問の一覧</a><h1>キーワード帳</h1><p class="lead">面接の直前は、ここだけ見れば大丈夫です。</p></div></div></div><section class="sec"><div class="narrow">' +
      (list.length ? '<div class="cards">' + list.map(function (q) { var c = cardOf(q.id); return '<article><h3><a href="#q-' + q.id + '">' + q.title + '</a></h3><ul class="kw">' + words(c.kws).map(function (k) { return "<li>" + esc(k) + "</li>"; }).join("") + "</ul><p>" + esc(c.one) + "</p></article>"; }).join("") + '</div><div class="btns"><button type="button" class="btn ghost" data-print>印刷する</button></div>' : '<p>まだキーワードがありません。質問を1つ選んで作ると、ここに並びます。</p><div class="btns"><a class="btn" href="#q-future">「将来どうなりたいか」から作る</a></div>') + "</div></section>";
  }

  /* ---------- 4 模擬面接・提出 ---------- */
  function reportText() {
    var f = S.f; return ["【模擬面接の提出】", "ニックネーム：" + (f.nick || ""), "応募先・職種（言える範囲で）：" + (f.target || ""), "コーチに聞きたいこと：" + (f.ask || ""), "", S.memo.report.trim()].join("\n");
  }
  function pMock() {
    return head("4 模擬面接・提出", "声に出して、通しで話す", "AIが面接官になります。答えが将来から志望理由まで、1本の線でつながっているかを見ます。", "type-connector") +
    '<section class="sec"><div class="narrow work">' +
    step(1, "面接を選ぶ", seg("mode", "応募先", [["basic", "決まっていない"], ["company", "企業メモの会社"]]) + seg("stage", "面接の段階", [["first", "一次（人事）"], ["second", "二次（現場）"], ["last", "最終（役員）"]]) + seg("count", "質問の数", [["3", "3問"], ["5", "5問"], ["8", "8問"]]) + seg("depth", "深掘り", [["easy", "やさしめ"], ["hard", "本番に近い"]])) +
    step(2, "プロンプトをAIに貼って、答える", "<p>音声入力で話すのがおすすめです。長すぎる答えにも気づけます。</p>" + promptBox("mock", "模擬面接のプロンプトをコピー", function () { return P.mock(S.f, use()); }, function () { return S.f.mode === "company" ? ["future", "company", "connect"] : ["future"]; }, function () { return S.f.mode === "company" ? ["company"] : []; }) +
      '<h3 style="margin-top:28px">AIが見る5つのこと</h3><ol class="parts">' + [["長さ", "質問ごとの目安に収まっているか"], ["結論が先か", "最初の1文で答えているか"], ["1本の線", "将来から志望理由まで、つながっているか"], ["御社だからこそ", "ほかの会社でも通じる話になっていないか"], ["本音に聞こえるか", "借りてきた言葉になっていないか"]]
      .map(function (x, i) { return '<li><span class="n">' + (i + 1) + "</span><b>" + x[0] + "</b><span>" + x[1] + "</span></li>"; }).join("") + "</ol>") +
    step(3, "レポートにまとめる", "<p>模擬面接が終わったら、<b>同じ会話の中に</b>貼ってください。</p>" + promptBox("report", "レポートのプロンプトをコピー", function () { return P.report(); }) + memoBox("report", "模擬面接レポート", "AIが出した「■模擬面接レポート」を、ここに貼ってください")) +
    step(4, "コーチに提出する", "<p>AIは、声や表情を見られません。最後は人に見てもらいます。</p>" + input("nick", "ニックネーム", "LINEの名前など") + input("target", "応募先・職種（言える範囲で）", "例：食品会社の商品企画") + input("ask", "コーチに聞きたいこと", "例：志望理由がまだ弱い気がする", true) +
      '<div class="btns"><button type="button" class="btn" data-submit>提出する文章をコピー</button>' + lineBtn("LINEを開いて送る") + '</div><p class="state" id="subMsg" role="status"></p><p class="note">' + (isUrl(C.lineUrl) ? "コピーした文章を、LINEのトークに貼って送ります。" : "LINEでの提出は準備中です。文章のコピーはできます。") + '送る前に、名前や会社の秘密が入っていないか見てください。</p>') +
    '<div class="next"><p>直す所が見つかったら、<br>その質問だけ作り直します。</p><a class="btn" href="#questions">想定質問にもどる</a></div></div></section>';
  }

  /* ---------- 画面の切りかえ ---------- */
  var NAV = [["home", "ホーム", "はじめに"], ["self", "自己分析", "1 未来"], ["company", "企業分析", "2 会社"], ["questions", "想定質問", "3 答え"], ["mock", "模擬面接", "4 練習・提出"]];
  var PAGES = { home: pHome, self: pSelf, company: pCompany, questions: pQuestions, mock: pMock, cards: pCards }, cur = null, first = true;
  function route() {
    var h = location.hash.slice(1) || "home";
    if (h === "main-content") return;
    var q = /^q-/.test(h) && Q.filter(function (x) { return "q-" + x.id === h; })[0];
    stopTimer(); builders = {}; cur = q || null;
    if (!q && !Object.prototype.hasOwnProperty.call(PAGES, h)) h = "home";
    main.innerHTML = q ? pQ(q) : PAGES[h]();
    var tab = q || h === "cards" ? "questions" : h;
    d.getElementById("nav").innerHTML = NAV.map(function (n) { return '<a href="#' + n[0] + '"' + (n[0] === tab ? ' aria-current="page"' : "") + ">" + n[1] + "<small>" + n[2] + "</small></a>"; }).join("");
    if (q) drawTrain(q); refresh();
    d.title = (h === "home" ? "" : main.querySelector("h1").textContent + "｜") + "MEQ Career 面接準備";
    if (!first) { w.scrollTo(0, 0); main.focus({ preventScroll: true }); } first = false;
  }
  w.addEventListener("hashchange", route);
  d.getElementById("skip").onclick = function (e) { e.preventDefault(); main.focus(); };
  main.addEventListener("input", function (e) {
    var t = e.target, x = t.dataset;
    if (x.memo) { S.memo[x.memo] = t.value; if (x.memo in S.at) S.at[x.memo] = Date.now(); if (x.memo === "company" || x.memo === "connect") S.target[x.memo] = { name: S.f.name || "", role: S.f.role || "" }; save(); d.getElementById("s-" + x.memo).textContent = memoState(x.memo); refresh(); }
    else if (x.f) { S.f[x.f] = t.value; save(); refresh(); }
    else if (x.card) { var c = S.cards[cur.id] = cardOf(cur.id); c[x.card] = t.value; if (!save()) toast("このブラウザでは保存できません。閉じると消えます"); drawTrain(cur); }
    else if (x.check) { S.checks[x.check] = [].map.call(main.querySelectorAll('[data-check="' + x.check + '"]:checked'), function (i) { return +i.value; }); save(); }
    else if (t.id === "find") find(t.value);
  });
  main.addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return; var x = b.dataset;
    if (x.keep) { S.at[x.keep] = Date.now(); S.target[x.keep] = { name: S.f.name || "", role: S.f.role || "" }; save(); refresh(); toast(NAMES[x.keep][0] + "をそのまま使います"); }
    else if (x.copy) { var bl = blocked(builders[x.copy]); if (bl.length) toast("先に「" + bl.map(function (k) { return NAMES[k][0]; }).join("」と「") + "」を貼ってください"); else copy(builders[x.copy].build(), x.copy === "report" ? "コピーしました。模擬面接と同じ会話にもどって貼ってください" : ""); }
    else if (x.find) { d.getElementById("find").value = b.textContent; find(x.find); }
    else if ("hide" in x) { var on = d.getElementById("full").classList.toggle("hide"); b.setAttribute("aria-pressed", on); b.textContent = on ? "全部の文を見る" : "キーワードだけ残す"; }
    else if ("timer" in x) timer(cur, b);
    else if ("print" in x) w.print();
    else if ("submit" in x) { if (!S.memo.report.trim()) { d.getElementById("subMsg").textContent = "先に、3のレポートを貼ってください。"; return; } d.getElementById("subMsg").textContent = ""; copy(reportText(), isUrl(C.lineUrl) ? "コピーしました。LINEに貼って送ってください" : "コピーしました。LINEでの提出は準備中です"); }
    else if ("clear" in x) { if (w.confirm("この端末に残したメモとキーワードを、全部消します。元にはもどせません。消しますか？")) { var ok = true; try { w.localStorage.removeItem(KEY); ok = w.localStorage.getItem(KEY) === null; } catch (err) { ok = false; } S = EMPTY(); route(); toast(ok ? "全部消しました" : "消せませんでした。ブラウザの設定から、サイトのデータを消してください"); } }
  });
  d.getElementById("headLine").innerHTML = lineBtn("LINEで相談", "small");
  d.getElementById("footInfo").innerHTML = "運営者：" + (C.operator ? esc(C.operator) : "準備中") + (isUrl(C.privacyUrl) ? '　<a href="' + esc(C.privacyUrl) + '">プライバシーポリシー</a>' : "") + (isUrl(C.meqSiteUrl) ? '　<a href="' + esc(C.meqSiteUrl) + '">MEQのサイト</a>' : "");
  route();
})(window, document);
