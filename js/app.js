(() => {
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const pageNames={diagnosis:"アルゴリズム診断",editor:"コード実行",library:"アルゴリズム学習",profile:"AtCoder実績"};
function toast(m){const n=document.createElement("div");n.className="toast";n.textContent=m;document.body.append(n);setTimeout(()=>n.remove(),3200);}
function changed(){window.dispatchEvent(new CustomEvent("algonavi:local-change"));}
function showPage(name,updateUrl=true){if(!pageNames[name])return;$$(".page").forEach(p=>p.classList.toggle("active",p.id==="page-"+name));$$(".nav-item").forEach(b=>{const active=b.dataset.page===name;b.classList.toggle("active",active);b.setAttribute("aria-current",active?"page":"false");});$("#currentCrumb").textContent=pageNames[name];$("#sidebar").classList.remove("open");if(updateUrl&&location.hash!=="#"+name)history.pushState({page:name},"","#"+name);window.scrollTo({top:0,behavior:"smooth"});}
$$("[data-page]").forEach(b=>b.addEventListener("click",()=>showPage(b.dataset.page)));
$$("[data-goto]").forEach(b=>b.addEventListener("click",()=>document.getElementById(b.dataset.goto)?.scrollIntoView({behavior:"smooth"})));
$("#mobileMenu")?.addEventListener("click",()=>$("#sidebar").classList.toggle("open"));
window.addEventListener("popstate",()=>{const name=location.hash.slice(1);showPage(pageNames[name]?name:"diagnosis",false);});
if(localStorage.getItem("algonavi-theme")==="dark")document.body.classList.add("dark");
$("#themeToggle")?.addEventListener("click",()=>{document.body.classList.toggle("dark");localStorage.setItem("algonavi-theme",document.body.classList.contains("dark")?"dark":"light");changed();});
const code=$("#codeInput"),stdin=$("#stdinInput");if(localStorage.getItem("algonavi-code"))code.value=localStorage.getItem("algonavi-code");if(localStorage.getItem("algonavi-stdin")!==null)stdin.value=localStorage.getItem("algonavi-stdin");const savedLanguage=localStorage.getItem("algonavi-language")||"python";$("#languageSelect").value="python";if(savedLanguage==="cpp")localStorage.setItem("algonavi-language","python");
code.addEventListener("input",()=>{localStorage.setItem("algonavi-code",code.value);changed();});stdin.addEventListener("input",()=>{localStorage.setItem("algonavi-stdin",stdin.value);changed();});
const templates={python:"n = int(input())\na = list(map(int, input().split()))\n\nprint(sum(a))",cpp:"#include <bits/stdc++.h>\nusing namespace std;\nint main(){\n int n; cin>>n; long long s=0;\n for(int i=0;i<n;i++){long long x;cin>>x;s+=x;}\n cout<<s<<endl;\n}"};
if(savedLanguage==="cpp"){code.value=templates.python;localStorage.setItem("algonavi-code",code.value);localStorage.setItem("algonavi-language","python");}
$("#languageSelect").addEventListener("change",()=>{const l=$("#languageSelect").value;if(l!=="python"){toast("C++の実行環境は次の開発段階で追加します。");$("#languageSelect").value="python";return;}$("#languageHint").textContent="Python 3 · 標準入力 input() 対応";if(!code.value.trim())code.value=templates.python;localStorage.setItem("algonavi-code",code.value);localStorage.setItem("algonavi-language","python");changed();});
let filter="all";const cards=$$(".algorithm-card");function filterAlgorithms(){const q=$("#algorithmSearch").value.trim().toLowerCase();let count=0;cards.forEach(c=>{const ok=(filter==="all"||c.dataset.level===filter)&&(!q||(c.dataset.search+" "+c.textContent).toLowerCase().includes(q));c.hidden=!ok;if(ok)count++;});$("#emptyState").hidden=count!==0;}
$("#algorithmSearch").addEventListener("input",filterAlgorithms);$$("#filterChips button").forEach(b=>b.addEventListener("click",()=>{filter=b.dataset.filter;$$("#filterChips button").forEach(x=>x.classList.toggle("active",x===b));filterAlgorithms();}));
const diagnosisRoot=$("#diagnosisWorkspace");
const diagnosisState={mode:"questions",answers:{n:"unknown",data:"unknown",goal:"unknown",queries:"unknown",sorted:"unknown",graph:"unknown"},text:""};
const diagnosisOptions={
 n:[["100","N ≤ 100 程度"],["2000","N ≤ 2,000 程度"],["100000","N ≤ 2×10⁵ 程度"],["1000000000","N が非常に大きい / 数値の範囲が大きい"],["unknown","まだ分からない"]],
 data:[["sequence","数列・配列"],["grid","マス目・二次元グリッド"],["graph","頂点と辺・経路"],["string","文字列"],["set","集合・重複の管理"],["unknown","まだ分からない"]],
 goal:[["count","個数・通り数を数える"],["range","区間の合計・条件を調べる"],["search","存在判定・位置を探す"],["shortest","最短手数・最短距離"],["optimize","最大値・最小値を求める"],["connect","つながり・グループを調べる"],["unknown","まだ分からない"]],
 queries:[["one","クエリは1回 / 少ない"],["many","同じ種類のクエリを何度も処理する"],["unknown","まだ分からない"]],
 sorted:[["yes","ソート済み / 単調性がある"],["no","順不同"],["unknown","分からない"]],
 graph:[["unweighted","辺の重みがすべて同じ"],["weighted","辺にコスト・重みがある"],["unknown","グラフかどうか分からない"]]
};
function diagnosisForm(){
 const q=(key,title,desc)=>'<fieldset class="diagnosis-field"><legend>'+title+'</legend><p>'+desc+'</p><div class="diagnosis-options">'+diagnosisOptions[key].map(([v,t])=>'<label class="diagnosis-option"><input type="radio" name="diag-'+key+'" value="'+v+'" '+(diagnosisState.answers[key]===v?'checked':'')+'><span>'+t+'</span></label>').join("")+'</div></fieldset>';
 const head='<div class="diagnosis-work-head"><div><div class="eyebrow">DIAGNOSIS WORKSPACE</div><h2>問題文から、解法までAIと考える。</h2><p>問題文を貼り付けるだけ。制約の整理から解法の説明までAIがまとめて行います。</p></div><button class="diagnosis-close" type="button" aria-label="閉じる">×</button></div>';
 const textView='<div class="diagnosis-text-view"><label for="diagnosisProblemText">AtCoderの問題文</label><textarea id="diagnosisProblemText" rows="11" placeholder="問題文・入力形式・制約・出力形式をまとめて貼り付けてください。">'+escapeHtml(diagnosisState.text)+'</textarea><div class="diagnosis-text-hint">問題文をそのまま貼り付けてください。AIが内容を読み取り、解法を順番に説明します。</div><section class="local-ai-panel" aria-label="ローカルAI講師"><div class="local-ai-head"><div><span class="mini-label">LOCAL AI TUTOR</span><h3>AI解説</h3><p>端末内でAIを実行します。API料金はかかりません。</p></div><span class="local-ai-badge">ON-DEVICE</span></div><div class="local-ai-actions"><button type="button" class="button button-primary" id="prepareLocalAI">① AIを準備する</button><span id="localAIStatus" role="status">最初にAIモデルを読み込みます。問題文はまだ送信されません。</span></div><div class="local-ai-submit"><p>AIの準備が完了したら、問題文を送信できます。</p><button type="button" class="button button-primary" id="startLocalAIAnalysis" disabled>② 問題文をAIに送信する ↗</button></div><div class="local-ai-progress" id="localAIProgress" hidden><div><span id="localAIProgressLabel">準備中</span><b id="localAIProgressValue">0%</b></div><progress id="localAIProgressBar" max="100" value="0"></progress></div><div id="localAIAnswer" class="local-ai-answer" aria-live="polite" hidden></div><div class="local-ai-followup" id="localAIFollowup" hidden><label for="localAIQuestion">解説について追加で質問する</label><div class="local-ai-followup-row"><input id="localAIQuestion" type="text" maxlength="500" placeholder="例：この計算量になる理由を詳しく教えて"><button type="button" class="button button-secondary" id="askLocalAI">送信</button></div></div><p class="local-ai-note">小型のローカルAIなので、難しい問題では誤答する場合があります。計算量やサンプルで必ず確認してください。</p></section></div>';
 const questions='<div class="diagnosis-question-view"><div class="diagnosis-fields">'+q("n","01 / 入力サイズ・制約","最も大きい N や要素数の目安を選んでください。")+q("data","02 / データの形","問題で扱うデータはどれに近いですか？")+q("goal","03 / 求めたいもの","最終的に何を求める問題ですか？")+q("queries","04 / 処理回数","同じ形式の問い合わせを何度も行いますか？")+q("sorted","05 / 並び・単調性","データが整列済み、または条件に単調性がありますか？")+q("graph","06 / グラフの特徴","グラフ問題の場合、辺の重みはありますか？")+'</div><button type="button" class="button button-primary diagnosis-run" id="runQuestionDiagnosis">この条件で診断する ↗</button></div>';
 diagnosisRoot.innerHTML=head+(diagnosisState.mode==="questions"?'<div class="diagnosis-mode-tabs"><button type="button" data-dmode="text">問題文からAI分析</button><button type="button" data-dmode="questions" class="active">質問に答える</button></div>'+questions:'<div class="diagnosis-mode-tabs"><button type="button" data-dmode="text" class="active">問題文からAI分析</button><button type="button" data-dmode="questions">質問に答える</button></div>'+textView)+'<div id="diagnosisResults" class="diagnosis-results" aria-live="polite"></div>';
 diagnosisRoot.hidden=false;
 diagnosisRoot.scrollIntoView({behavior:"smooth",block:"start"});
 diagnosisRoot.querySelector(".diagnosis-close").addEventListener("click",()=>{diagnosisRoot.hidden=true;});
 diagnosisRoot.querySelectorAll("[data-dmode]").forEach(b=>b.addEventListener("click",()=>{diagnosisState.mode=b.dataset.dmode;diagnosisForm();}));
 diagnosisRoot.querySelectorAll('input[type="radio"]').forEach(input=>input.addEventListener("change",()=>{diagnosisState.answers[input.name.replace("diag-","")]=input.value;}));
 $("#runQuestionDiagnosis")?.addEventListener("click",()=>renderDiagnosis(diagnosisState.answers,"質問への回答をもとに候補を整理しました。"));
}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function analyzeProblemText(text){
 const a={n:"unknown",data:"unknown",goal:"unknown",queries:"unknown",sorted:"unknown",graph:"unknown"};const t=text.toLowerCase();
 const nums=[...text.matchAll(/(?:n|長さ|要素数|頂点数|クエリ数|q)\s*[≤<=：:]?\s*(?:10\^?(\d+)|([0-9,]+)\s*[×x＊*]\s*10\^?(\d+)|([0-9,]+))/gi)];
 let max=0;for(const m of nums){const v=m[2]?Number(m[2].replace(/,/g,""))*10**Number(m[3]):m[4]?Number(m[4].replace(/,/g,"")):m[1]?10**Number(m[1]):0;max=Math.max(max,v);}
 if(max>0)a.n=max<=100?"100":max<=2000?"2000":max<=1000000?"100000":"1000000000";
 if(/頂点|辺|グラフ|連結|経路|木構造/.test(text))a.data="graph";
 else if(/マス目|格子|縦.*横|二次元/.test(text))a.data="grid";
 else if(/文字列|英小文字|文字.?列/.test(text))a.data="string";
 else if(/数列|配列|整数列|要素/.test(text))a.data="sequence";
 if(/最短距離|最短経路|最小.?手数|何手/.test(text))a.goal="shortest";
 else if(/連結|同じグループ|つなが/.test(text))a.goal="connect";
 else if(/区間.*(合計|和)|部分列.*和|range sum/.test(t))a.goal="range";
 else if(/何通り|通り数|個数を数え|数え上げ/.test(text))a.goal="count";
 else if(/最大.*最小|最小値|最大値|最適/.test(text))a.goal="optimize";
 else if(/存在するか|見つけ|判定/.test(text))a.goal="search";
 if(/q\s*回|クエリ|問い合わせ|各クエリ/.test(text))a.queries="many";
 if(/昇順|降順|ソート済み|単調増加|単調減少/.test(text))a.sorted="yes";
 if(/重みなし|辺の重みはすべて1|各辺の長さは1/.test(text))a.graph="unweighted";
 if(/重み付き|辺の重み|コスト/.test(text))a.graph="weighted";
 return a;
}
function rankAlgorithms(a){
 const n=a.n==="100"?100:a.n==="2000"?2000:a.n==="100000"?200000:a.n==="1000000000"?1e9:Infinity;
 const scores={brute:0,sort:0,prefix:0,binary:0,dfs:0,bfs:0,dp:0,dsu:0,heap:0};
 const why={brute:[],sort:[],prefix:[],binary:[],dfs:[],bfs:[],dp:[],dsu:[],heap:[]};
 const add=(k,s,r)=>{scores[k]+=s;if(r)why[k].push(r);};
 if(n<=100){add("brute",4,"N が小さい場合、全探索を検討できます。");add("dp",1,"小さな状態を使うDPも候補です。");}
 if(n<=2000)add("brute",n<=100?1:0,"二重ループなどは実際の操作回数を確認して判断します。");
 if(a.data==="sequence"||a.data==="string"){add("sort",2,"並べ替えると条件判定や探索が簡単になる可能性があります。");}
 if(a.goal==="range"){add("prefix",5,"区間の合計・和なら累積和が有力です。");}
 if(a.queries==="many"){add("prefix",a.goal==="range"?2:1,"クエリが多い場合は前計算で1回あたりの処理を軽くできないか考えます。");add("binary",2,"クエリごとに探索するなら二分探索も候補です。");}
 if(a.sorted==="yes"){add("binary",5,"ソート済み・単調性がある条件は二分探索と相性が良いです。");}
 if(a.goal==="search"){add("binary",a.sorted==="yes"?2:0,"順序や単調性が使えるなら二分探索を検討します。");add("brute",1,"制約が小さければ直接調べる方法もあります。");}
 if(a.data==="graph"){add("dfs",4,"頂点・辺の関係をたどるならDFSが候補です。");add("dsu",a.goal==="connect"?5:2,"連結性やグループの統合を扱うならUnion-Findが有力です。");if(a.goal==="shortest"){if(a.graph==="unweighted")add("bfs",7,"重みなしグラフの最短距離にはBFSが基本です。");else add("heap",5,"重み付きで辺のコストが非負ならダイクストラ法を検討します。");}}
 if(a.data==="grid"){add("bfs",3,"マス目の移動・最短手数ならBFSが候補です。");add("dfs",3,"到達可能範囲や連結領域ならDFSが候補です。");}
 if(a.goal==="shortest"&&a.data!=="graph"){add("bfs",3,"各移動コストが同じならBFSで最短手数を求められます。");}
 if(a.goal==="optimize"||a.goal==="count"){add("dp",4,"選択の組合せや部分問題に分けられるならDPを検討します。");}
 if(a.goal==="connect"){add("dsu",5,"グループの統合・同じ集合かの判定にはUnion-Findが適しています。");}
 if(a.data==="sequence"&&a.goal==="range")add("prefix",2,"配列の区間和を何度も求める場合、累積和なら前処理後 O(1) です。");
 if(n>=100000&&Number.isFinite(n))add("brute",-3,"N が大きいため、単純な O(N²) は避けたい規模です。");
 const names={brute:["全探索","O(N) / O(N²) など"],sort:["ソート","O(N log N)"],prefix:["累積和","前処理 O(N)、区間和 O(1)"],binary:["二分探索","O(log N)"],dfs:["DFS（深さ優先探索）","O(V + E)"],bfs:["BFS（幅優先探索）","O(V + E)"],dp:["動的計画法（DP）","状態数 × 1状態あたりの遷移"],dsu:["Union-Find","ほぼ O(1) / 操作（償却）"],heap:["ダイクストラ法","O((V + E) log V)"]};
 return Object.keys(scores).map(k=>({key:k,name:names[k][0],complexity:names[k][1],score:scores[k],reasons:why[k]})).filter(x=>x.score>0).sort((x,y)=>y.score-x.score).slice(0,5);
}
function renderDiagnosis(a,intro){
 const results=rankAlgorithms(a) ,nlabel=({100:"N ≤ 100",2000:"N ≤ 2,000",100000:"N ≤ 2×10⁵",1000000000:"大きい / 未確定"})[a.n]||"未確定";
 const rawN=({100:100,2000:2000,100000:200000,1000000000:1000000000})[a.n];
 const fmtOps=v=>{if(!Number.isFinite(v))return "非常に大きい";if(v>=1e12)return (v/1e12).toFixed(1)+"兆";if(v>=1e8)return (v/1e8).toFixed(1)+"億";return Math.round(v).toLocaleString("ja-JP");};
 const complexityRows=rawN?[
  ["O(N)",rawN,rawN<=1e7?"◎":rawN<=1e8?"○":"△"],
  ["O(N log N)",rawN*Math.log2(rawN),rawN*Math.log2(rawN)<=1e7?"◎":rawN*Math.log2(rawN)<=1e8?"○":"△"],
  ["O(N²)",rawN*rawN,rawN*rawN<=1e7?"○":rawN*rawN<=1e8?"△":"×"],
  ["O(2ᴺ)",rawN<=50?Math.pow(2,rawN):Infinity,rawN<=20?"△":"×"]
 ].map(([label,ops,judge])=>'<div class="complexity-row"><b>'+label+'</b><span>約 '+fmtOps(ops)+' 回</span><strong class="complexity-'+(judge==="◎"?"good":judge==="○"?"maybe":judge==="△"?"caution":"bad")+'">'+judge+'</strong></div>').join(""):'<div class="complexity-unknown">N の規模が未確定のため、具体的な回数は計算できません。問題文の制約を確認してください。</div>';
 const complexityPanel='<section class="complexity-panel"><div class="complexity-heading"><div><span class="mini-label">COMPLEXITY ESTIMATOR</span><h4>計算量の目安</h4></div><span>'+nlabel+'</span></div><div class="complexity-rows">'+complexityRows+'</div><p>回数は代表値 N を使った概算です。◎ 比較的余裕あり / ○ 候補 / △ 要検討 / × 厳しい可能性。Python・C++、制限時間、実装内容によって変わるため、最終判断には問題の制約全体を確認してください。</p></section>';
 const result=$("#diagnosisResults");result.innerHTML='<div class="diagnosis-result-head"><div><div class="eyebrow">ANALYSIS RESULT</div><h3>考えられる解法候補</h3><p>'+intro+'</p></div><button type="button" class="text-button" id="diagnosisAgain">条件を修正 ↻</button></div><div class="diagnosis-summary"><span><small>INPUT SIZE</small><b>'+nlabel+'</b></span><span><small>DATA</small><b>'+({sequence:"数列",grid:"グリッド",graph:"グラフ",string:"文字列",set:"集合",unknown:"未確定"}[a.data]||"未確定")+'</b></span><span><small>GOAL</small><b>'+({count:"数え上げ",range:"区間処理",search:"探索",shortest:"最短距離",optimize:"最適化",connect:"連結性",unknown:"未確定"}[a.goal]||"未確定")+'</b></span></div>'+complexityPanel+results.map((r,i)=>'<article class="diagnosis-result-card"><div class="diagnosis-result-rank">0'+(i+1)+'</div><div class="diagnosis-result-main"><div class="diagnosis-result-title"><h4>'+r.name+'</h4><span>'+r.complexity+'</span></div><ul>'+r.reasons.slice(0,3).map(reason=>'<li>'+reason+'</li>').join("")+'</ul></div><span class="diagnosis-score">候補 '+r.score+'</span></article>').join("")+(results.length?"":'<div class="diagnosis-no-result">まだ条件が足りません。質問に回答するか、問題文に制約・求める内容を追加してください。</div>')+'<div class="diagnosis-caveat">これは入力条件から候補を絞るルールベース診断です。問題の詳細な構造や隠れた制約までは完全に判断できません。候補の中から、正当性と計算量を問題に照らして確認してください。</div>';
 $("#diagnosisAgain").addEventListener("click",()=>{diagnosisRoot.querySelector("#diagnosisResults").innerHTML="";diagnosisRoot.scrollIntoView({behavior:"smooth",block:"start"});});
}
$("#questionMode").addEventListener("click",()=>{diagnosisState.mode="questions";diagnosisForm();});
$("#textMode").addEventListener("click",()=>{diagnosisState.mode="text";diagnosisForm();});
function esc(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function renderChart(h){const el=$("#ratingChart");if(!h.length){el.innerHTML='<div class="chart-empty">レーティング履歴がありません。</div>';return;}const w=760,H=220,p=24,vals=h.map(x=>Number(x.NewRating??0)).filter(Number.isFinite),min=Math.min(0,...vals),max=Math.max(400,...vals),x=i=>p+i*(w-2*p)/Math.max(1,vals.length-1),y=v=>H-p-(v-min)/(max-min||1)*(H-2*p),pts=h.map((v,i)=>x(i)+","+y(Number(v.NewRating??0))).join(" ");el.innerHTML='<svg viewBox="0 0 '+w+' '+H+'" role="img" aria-label="レーティング推移"><polyline points="'+pts+'" fill="none" stroke="#b6ef43" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>'+h.map((v,i)=>'<circle cx="'+x(i)+'" cy="'+y(Number(v.NewRating??0))+'" r="3" fill="#b6ef43"/>').join("")+'</svg><div class="chart-axis"><span>'+esc(h[0].EndTime||"")+'</span><span>'+esc(h[h.length-1].EndTime||"")+'</span></div>';}
async function loadAtcoder(u,force=false){const key="algonavi-atcoder-data-"+u,c=localStorage.getItem(key);if(c&&!force){try{const d=JSON.parse(c);if(Date.now()-d.savedAt<900000){render(d);return;}}catch{}}
$("#submissionNote").textContent="取得中…";$("#ratingChart").innerHTML='<div class="chart-empty">AtCoderからデータを取得しています…</div>';
try{const r=await fetch("https://atcoder.jp/users/"+encodeURIComponent(u)+"/history/json");if(!r.ok)throw new Error("ユーザーが見つからないか、履歴を取得できません。");const history=await r.json();if(!Array.isArray(history))throw new Error("履歴データの形式が違います。");let submissions=[];try{await new Promise(ok=>setTimeout(ok,1100));const from=Math.floor(Date.now()/1000-90*86400),sr=await fetch("https://kenkoooo.com/atcoder/atcoder-api/v3/user/submissions?user="+encodeURIComponent(u)+"&from_second="+from);if(sr.ok)submissions=await sr.json();}catch(e){console.warn(e);}const ac=submissions.filter(s=>s.result==="AC"),unique=new Set(ac.map(s=>s.problem_id));const d={history,submissions:submissions.length,acCount:unique.size,savedAt:Date.now()};localStorage.setItem(key,JSON.stringify(d));render(d);}catch(e){$("#submissionNote").textContent="取得できませんでした";$("#ratingChart").innerHTML='<div class="chart-empty">'+esc(e.message||"データ取得に失敗しました。")+'<br>時間をおいて再試行してください。</div>';toast("AtCoderデータの取得に失敗しました。");}}
function render(d){const h=d.history||[],last=h[h.length-1]||{},ratings=h.map(x=>Number(x.NewRating??0)).filter(Number.isFinite);$("#currentRating").textContent=last.NewRating??"—";$("#highestRating").textContent=ratings.length?Math.max(...ratings):"—";$("#contestCount").textContent=h.length;$("#acCount").textContent=d.acCount??"—";$("#recentAc").textContent=d.acCount??"—";$("#ratingRank").textContent=last.Place?"最終順位 "+last.Place:"AtCoderレーティング履歴";$("#submissionNote").textContent=(d.submissions??0)+"件の提出を確認";$("#difficultyStats").textContent="今後拡張";$("#lastSynced").textContent=new Date(d.savedAt).toLocaleString("ja-JP");renderChart(h);$("#contestList").innerHTML=h.slice(-8).reverse().map(x=>'<div class="contest-row"><div><b>'+esc(x.ContestName||x.ContestScreenName||"Contest")+'</b><small>'+esc(x.EndTime||"")+'</small></div><strong>'+esc(x.NewRating??"—")+'</strong></div>').join("")||'<div class="chart-empty">コンテスト履歴がありません。</div>';}
function connectAtcoder(){const u=$("#atcoderUsername").value.trim();if(!u){toast("AtCoderユーザー名を入力してください。");return;}if(!/^[A-Za-z0-9_]{1,32}$/.test(u)){toast("ユーザー名の形式を確認してください。");return;}localStorage.setItem("algonavi-atcoder",u);changed();loadAtcoder(u,true);}
$("#saveAtcoder").addEventListener("click",connectAtcoder);$("#refreshAtcoder").addEventListener("click",()=>{const u=$("#atcoderUsername").value.trim();if(u)loadAtcoder(u,true);});
function loadSavedAtcoder(){const u=localStorage.getItem("algonavi-atcoder");if(u){$("#atcoderUsername").value=u;loadAtcoder(u);}}
window.addEventListener("algonavi:cloud-loaded",()=>{if(localStorage.getItem("algonavi-theme")==="dark")document.body.classList.add("dark");else document.body.classList.remove("dark");code.value=localStorage.getItem("algonavi-code")||code.value;stdin.value=localStorage.getItem("algonavi-stdin")||stdin.value;loadSavedAtcoder();});
const initial=location.hash.slice(1);showPage(pageNames[initial]?initial:"diagnosis",false);loadSavedAtcoder();
})();