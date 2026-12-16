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

const libraryExtra=[
{id:"bit",name:"ビット全探索",level:"intermediate",tag:"組合せ・部分集合",complexity:"O(2^N × N)",search:"bit 全探索 部分集合 bit全探索",summary:"各要素を選ぶ・選ばないの全パターンを調べる。",use:"Nが小さく、部分集合や選択パターンをすべて試したいとき。",idea:"整数maskの各ビットを1つの要素に対応させる。bitが1なら選択、0なら不選択と考える。",steps:["0から2^N−1までmaskを動かす","各bitを確認して選んだ要素を集める","条件を満たすか、値を更新する"],complex:"パターン数は2^N。各パターンをN個確認するならO(N・2^N)。",pitfalls:"Nが大きいと急激に増える。Nがおよそ20前後までか、制約と定数倍を確認する。",code:"n = 3\\na = [2, 5, 7]\\n\\nfor mask in range(1 << n):\\n    chosen = []\\n    for i in range(n):\\n        if mask >> i & 1:\\n            chosen.append(a[i])\\n    print(chosen)",check:"N=3のとき、部分集合はいくつある？",answer:"2^3 = 8通り。空集合も含む。"},
{id:"perm",name:"順列全探索",level:"intermediate",tag:"並べ替え・全探索",complexity:"O(N! × N)",search:"順列 permutations itertools 全探索 並べ替え",summary:"要素の並べ方をすべて試し、最適な順番を探す。",use:"訪問順・処理順など、順番そのものが答えに影響し、Nが小さいとき。",idea:"itertools.permutationsで全ての並びを生成し、それぞれを評価する。",steps:["順列を1つ生成する","その順番でシミュレーション・評価する","最小値や最大値を更新する"],complex:"N!通り。各順列の評価にNかかるならO(N!・N)。",pitfalls:"N=10でも約362万通り。Nが少し増えるだけで現実的でなくなる。",code:"from itertools import permutations\\n\\na = [2, 5, 7]\\nfor p in permutations(a):\\n    print(p)",check:"N=4の順列は何通り？",answer:"4! = 24通り。"},
{id:"twoptr",name:"尺取り法（Two Pointers）",level:"intermediate",tag:"数列・区間",complexity:"O(N)",search:"尺取り法 two pointers sliding window しゃくとり",summary:"区間の左端・右端を動かし、条件を満たす連続区間を効率よく調べる。",use:"正の数の列で、区間和がK以下など、右端を伸ばすと条件が単調に変化する問題。",idea:"右端を進めて条件を満たし、条件を超えたら左端を進める。左右のポインタは基本的に後戻りしない。",steps:["右端を1つ進めて要素を追加","条件を満たさなくなったら左端を進める","各左端・右端で答えを更新"],complex:"左右のポインタはそれぞれ最大N回進むためO(N)。",pitfalls:"負の数がある区間和では単調性が崩れ、通常の尺取り法は使えないことが多い。",code:"a = [2, 1, 3, 2, 1]\\nK = 5\\nleft = 0\\ntotal = 0\\nans = 0\\n\\nfor right in range(len(a)):\\n    total += a[right]\\n    while total > K:\\n        total -= a[left]\\n        left += 1\\n    ans = max(ans, right - left + 1)\\n\\nprint(ans)",check:"右端を進めたあと条件を超えたら、どちらを動かす？",answer:"左端を進めて、条件を満たすまで区間を縮める。"},
{id:"imos",name:"いもす法",level:"intermediate",tag:"区間更新",complexity:"O(N + Q)",search:"imos いもす法 imos法 区間加算",summary:"区間への加算を差分配列に記録し、最後に累積して復元する。",use:"たくさんの区間[l, r)に加算し、全位置の最終値を知りたいとき。",idea:"区間の開始位置に+v、終了位置に−vを記録。最後に左から累積和を取る。",steps:["差分配列を0で初期化","各区間でdiff[l]+=v、diff[r]-=v","累積和を取って各位置の値を復元"],complex:"区間更新O(1)、復元O(N)。合計O(N+Q)。",pitfalls:"右端を含まない半開区間[l,r)で考えると実装しやすい。配列はN+1要素用意する。",code:"n = 5\\ndiff = [0] * (n + 1)\\n\\n# [1, 4) に +3\\ndiff[1] += 3\\ndiff[4] -= 3\\n\\na = []\\nnow = 0\\nfor i in range(n):\\n    now += diff[i]\\n    a.append(now)\\nprint(a)  # [0, 3, 3, 3, 0]",check:"区間の終了位置rで引く理由は？",answer:"r以降には加算の影響を残さないため。"},
{id:"compress",name:"座標圧縮",level:"intermediate",tag:"数列・座標",complexity:"O(N log N)",search:"座標圧縮 coordinate compression 座標",summary:"大きな値を、大小関係を保った小さな連番に置き換える。",use:"値が最大10^9など大きいが、登場する値の種類は少ないとき。",idea:"値を重複なくソートし、何番目かを対応づける。",steps:["値を集めてソート・重複削除","値から順位への辞書を作る","元の値を順位に置き換える"],complex:"ソートが支配的でO(N log N)。変換は平均O(1)ずつ。",pitfalls:"元の値の差は失われる。大小関係や等しいかどうかは保たれる。",code:"a = [1000000000, 10, 50]\\nvals = sorted(set(a))\\nrank = {v: i for i, v in enumerate(vals)}\\nb = [rank[x] for x in a]\\nprint(b)",check:"座標圧縮後も保たれるものは？",answer:"大小関係と同じ値かどうか。数値の差そのものは保たれない。"},
{id:"heap",name:"優先度付きキュー（Heap）",level:"intermediate",tag:"データ構造",complexity:"追加・取り出し O(log N)",search:"heap priority queue heapq 優先度付きキュー",summary:"常に最小（または最大）の要素を効率よく取り出せるデータ構造。",use:"現在の最小コストを繰り返し選ぶ、上位K個を管理するなど。",idea:"Pythonのheapqは最小ヒープ。heappushで追加、heappopで最小値を取り出す。",steps:["heapを空で用意","必要な値をpush","最小値をpopして処理"],complex:"追加・取り出しはO(log N)、最小値の参照はO(1)。",pitfalls:"Python標準heapqは最小ヒープ。最大値を扱うときは符号を反転する方法がよく使われる。",code:"import heapq\\nh = []\\nfor x in [5, 2, 8, 1]:\\n    heapq.heappush(h, x)\\n\\nwhile h:\\n    print(heapq.heappop(h))",check:"heapq.heappopで取り出されるのは？",answer:"現在の最小値。"},
{id:"dijkstra",name:"ダイクストラ法",level:"advanced",tag:"グラフ・最短経路",complexity:"O((V + E) log V)",search:"dijkstra ダイクストラ 最短経路 重み付きグラフ",summary:"辺の重みが非負のグラフで、始点から各頂点への最短距離を求める。",use:"移動コストが場所ごとに異なる最短経路。",idea:"暫定距離が最小の頂点から確定し、その頂点から行ける先の距離を更新する。heapで最小距離を選ぶ。",steps:["距離をINF、始点だけ0にする","heapから最小距離の候補を取り出す","古い候補なら捨て、隣接頂点の距離を緩和する"],complex:"heapを使う実装でO((V+E) log V)程度。",pitfalls:"負の重みがある場合は使えない。全辺の重みが1ならBFSの方が簡単。",code:"import heapq\\nINF = 10**18\\ng = [[(1, 2), (2, 5)], [(2, 1)], []]\\nd = [INF] * 3\\nd[0] = 0\\nh = [(0, 0)]\\nwhile h:\\n    cost, v = heapq.heappop(h)\\n    if cost != d[v]:\\n        continue\\n    for to, w in g[v]:\\n        nd = cost + w\\n        if nd < d[to]:\\n            d[to] = nd\\n            heapq.heappush(h, (nd, to))\\nprint(d)",check:"ダイクストラ法で扱えない辺の重みは？",answer:"負の重み。"},
{id:"topo",name:"トポロジカルソート",level:"advanced",tag:"有向グラフ",complexity:"O(V + E)",search:"topological sort トポロジカルソート DAG 順序",summary:"有向非巡回グラフ（DAG）で、すべての辺の向きを守る頂点順を求める。",use:"タスクの依存関係、先に終える必要がある作業の順序決め。",idea:"入次数0の頂点から取り出し、その頂点から出る辺を削除する。",steps:["各頂点の入次数を数える","入次数0をqueueに入れる","取り出した頂点を答えに追加し、隣の入次数を減らす"],complex:"各頂点・辺を定数回処理するためO(V+E)。",pitfalls:"答えに入った頂点数がV未満なら、有向サイクルがありトポロジカル順序は存在しない。",code:"from collections import deque\\ng = [[1, 2], [3], [3], []]\\nindeg = [0, 1, 1, 2]\\nq = deque(i for i, x in enumerate(indeg) if x == 0)\\norder = []\\nwhile q:\\n    v = q.popleft()\\n    order.append(v)\\n    for to in g[v]:\\n        indeg[to] -= 1\\n        if indeg[to] == 0:\\n            q.append(to)\\nprint(order)",check:"トポロジカルソートが存在するグラフの条件は？",answer:"有向非巡回グラフ（DAG）。"},
{id:"fenwick",name:"Fenwick Tree（BIT）",level:"advanced",tag:"データ構造・区間",complexity:"更新・区間和 O(log N)",search:"Fenwick Tree BIT Binary Indexed Tree フェニック",summary:"一点更新と区間和クエリを高速に処理するデータ構造。",use:"数列の値を変更しながら、区間和や転倒数などを求めたいとき。",idea:"添字の最下位bitが表す範囲を使って、部分和を木構造で管理する。",steps:["1-indexedの配列bitを用意","add(i,x)で位置iにxを加算","sum(r)で先頭r個の和を取得し、区間[l,r)はsum(r)-sum(l)"],complex:"更新・取得ともO(log N)、構築はO(N log N)の簡単な実装が多い。",pitfalls:"典型実装は1-indexed。区間[l,r)と1-indexedの対応を丁寧に確認する。",code:"class BIT:\\n    def __init__(self, n):\\n        self.n = n\\n        self.bit = [0] * (n + 1)\\n    def add(self, i, x):\\n        i += 1\\n        while i <= self.n:\\n            self.bit[i] += x\\n            i += i & -i\\n    def sum(self, r):\\n        s = 0\\n        while r > 0:\\n            s += self.bit[r]\\n            r -= r & -r\\n        return s\\n    def range_sum(self, l, r):\\n        return self.sum(r) - self.sum(l)",check:"区間[l,r)の和はどう求める？",answer:"sum(r) - sum(l)。"},
{id:"lis",name:"最長増加部分列（LIS）",level:"advanced",tag:"DP・数列",complexity:"O(N log N)",search:"LIS longest increasing subsequence 最長増加部分列",summary:"順番を保ったまま取り出せる、最も長い増加部分列の長さを求める。",use:"数列の中から、添字の順番を守って値が増える部分列を探す問題。",idea:"tails[i]を「長さi+1の増加部分列の末尾として実現できる最小値」として管理する。",steps:["tailsを空にする","各xについてbisect_leftで置き換える位置を探す","末尾なら追加、そうでなければその位置をxに置き換える"],complex:"各要素で二分探索するためO(N log N)。",pitfalls:"この方法のtails自体は必ずしも実際の部分列ではない。長さを求める方法で、復元には追加情報が必要。",code:"from bisect import bisect_left\\na = [3, 1, 2, 5, 4]\\ntails = []\\nfor x in a:\\n    i = bisect_left(tails, x)\\n    if i == len(tails):\\n        tails.append(x)\\n    else:\\n        tails[i] = x\\nprint(len(tails))",check:"厳密増加ではなく非減少の長さを求める場合、何を使う？",answer:"bisect_leftではなくbisect_rightを使う。"},
{id:"mod",name:"組合せ・二項係数",level:"intermediate",tag:"数学・数え上げ",complexity:"前計算 O(N)、各クエリ O(1)",search:"組合せ nCr combination mod 二項係数",summary:"N個からR個を選ぶ方法の数を、階乗と逆元で高速に求める。",use:"選び方の数を数え、答えを大きな素数で割った余りで出す問題。",idea:"nCr = n! / (r!(n-r)!)。mod上では割り算の代わりに逆元を掛ける。",steps:["階乗factと逆階乗invfactを前計算","invfactをフェルマーの小定理で求める","fact[n] * invfact[r] * invfact[n-r] を計算"],complex:"前計算O(N)、各nCrの取得O(1)。",pitfalls:"通常は法が素数で、Nが法より小さい範囲など前提を確認する。Pythonではpow(x, MOD-2, MOD)で逆元を求められる。",code:"MOD = 998244353\\nN = 10**5\\nfact = [1] * (N + 1)\\nfor i in range(1, N + 1):\\n    fact[i] = fact[i - 1] * i % MOD\\ninvfact = [1] * (N + 1)\\ninvfact[N] = pow(fact[N], MOD - 2, MOD)\\nfor i in range(N, 0, -1):\\n    invfact[i - 1] = invfact[i] * i % MOD\\ndef nCr(n, r):\\n    if r < 0 or r > n:\\n        return 0\\n    return fact[n] * invfact[r] % MOD * invfact[n-r] % MOD",check:"mod上の割り算をそのまま使えない理由は？",answer:"余りの世界では通常の割り算が定義できないため、逆元を掛ける。"},
{id:"grid",name:"グリッド探索",level:"intermediate",tag:"グラフ・二次元",complexity:"O(H × W)",search:"グリッド 探索 grid maze 迷路",summary:"上下左右などの移動をグラフとして扱い、マス目を探索する。",use:"迷路、連結領域、到達可能なマス数、最短手数など。",idea:"各マスを頂点、移動可能な隣接マスを辺と考える。到達判定にはvisitedを使う。",steps:["開始位置をqueueまたはstackへ","取り出したマスの隣接4方向を確認","範囲内・通行可能・未訪問なら追加"],complex:"各マスを高々1回訪問すればO(HW)。",pitfalls:"行・列の順番、範囲チェック、visitedの更新タイミングに注意。最短手数ならBFSを使う。",code:"from collections import deque\\ngrid = [\"..#\", \"...\", \"#..\"]\\nH, W = len(grid), len(grid[0])\\nd = [[-1] * W for _ in range(H)]\\nq = deque([(0, 0)])\\nd[0][0] = 0\\nfor_loop = 0\\nwhile q:\\n    y, x = q.popleft()\\n    for dy, dx in [(1,0),(-1,0),(0,1),(0,-1)]:\\n        ny, nx = y+dy, x+dx\\n        if 0 <= ny < H and 0 <= nx < W and grid[ny][nx] != \"#\" and d[ny][nx] == -1:\\n            d[ny][nx] = d[y][x] + 1\\n            q.append((ny, nx))\\nprint(d)",check:"迷路で最短手数を求めるときの基本は？",answer:"各移動コストが同じならBFS。"},
{id:"dp1d",name:"一次元DP",level:"advanced",tag:"動的計画法",complexity:"O(状態数 × 遷移数)",search:"一次元DP 動的計画法 dp 1d",summary:"状態を順番に更新し、過去の結果から現在の答えを作る。",use:"階段の上り方、部分和、最小コストなど、最後の選択から前の状態へ分解できる問題。",idea:"dp[i]が何を表すかを日本語で定義し、初期値と遷移式を決める。",steps:["状態dp[i]の意味を定義","初期状態を設定","遷移式で小さい状態から順に更新"],complex:"状態数N、各状態の遷移が定数個ならO(N)。",pitfalls:"dpの意味・初期値・ループ順を曖昧にしない。配列外参照や二重カウントに注意。",code:"n = 5\\ndp = [0] * (n + 1)\\ndp[0] = 1\\nfor i in range(1, n + 1):\\n    dp[i] += dp[i - 1]\\n    if i >= 2:\\n        dp[i] += dp[i - 2]\\nprint(dp[n])",check:"DPを考えるとき、最初に明確にすることは？",answer:"dp[i]が何を表すかという状態の定義。"},
{id:"twodp",name:"二次元DP・ナップサック",level:"advanced",tag:"動的計画法",complexity:"O(N × W)",search:"二次元DP ナップサック 0-1 knapsack",summary:"品物を選ぶか選ばないかを、個数と容量など2つの状態で管理する。",use:"各品物を高々1回使い、容量W以内で価値を最大化する典型問題。",idea:"dp[i][w]を「最初のi個から重さw以下で得られる最大価値」として、選ばない・選ぶの2通りを比較する。",steps:["dpを初期化","各品物について容量を更新","選ぶ場合と選ばない場合の最大を取る"],complex:"品物N個、容量WならO(NW)。",pitfalls:"1次元配列に圧縮する場合、0/1ナップサックは容量を大きい方から回す。逆だと同じ品物を複数回使ってしまう。",code:"N, W = 3, 7\\nitems = [(3, 4), (4, 5), (2, 3)]\\ndp = [0] * (W + 1)\\nfor weight, value in items:\\n    for w in range(W, weight - 1, -1):\\n        dp[w] = max(dp[w], dp[w-weight] + value)\\nprint(dp[W])",check:"0/1ナップサックを1次元DPで実装するとき、容量を回す向きは？",answer:"大きい方から小さい方へ。"},
{id:"binaryanswer",name:"答えで二分探索",level:"advanced",tag:"二分探索・最適化",complexity:"O(log 範囲 × 判定コスト)",search:"答えで二分探索 binary search on answer 最適化",summary:"答えの候補を固定したときの可否が単調なら、境界を二分探索する。",use:"最大値の最小化、最小値の最大化など、答えを直接求めにくい最適化問題。",idea:"「X以下で実現可能？」のような判定関数を作り、true/falseの境界を探す。",steps:["答えの範囲と単調性を見つける","実現可能かを判定する関数を作る","trueとfalseを保ちながら境界を狭める"],complex:"判定がO(F)なら全体O(F log R)。Rは答えの探索範囲。",pitfalls:"単調性がないと使えない。境界の初期値、while条件、midの丸めに注意。",code:"def ok(x):\\n    # x以下で条件を満たせるか判定\\n    return x >= 7\\n\\nng, ok_value = -1, 100\\nwhile ok_value - ng > 1:\\n    mid = (ng + ok_value) // 2\\n    if ok(mid):\\n        ok_value = mid\\n    else:\\n        ng = mid\\nprint(ok_value)",check:"答えで二分探索するために必要な性質は？",answer:"判定結果が候補値に対して単調に変化すること。"},
{id:"sieve",name:"エラトステネスの篩",level:"intermediate",tag:"数学・前計算",complexity:"O(N log log N)",search:"エラトステネス 篩 sieve 素数",summary:"N以下の素数をまとめて高速に列挙する。",use:"素数判定を何度も行う、素数一覧が必要な問題。",idea:"最初は全て素数候補とし、見つかった素数の倍数を合成数として消す。",steps:["2以上を素数候補にする","pがまだ候補ならpの倍数を消す","p*pから消し始め、最後まで繰り返す"],complex:"O(N log log N)、メモリO(N)。",pitfalls:"p*pがNを超えたらそのpから消す必要はない。0と1は素数ではない。",code:"N = 30\\nis_prime = [True] * (N + 1)\\nis_prime[0] = is_prime[1] = False\\nfor p in range(2, int(N**0.5) + 1):\\n    if is_prime[p]:\\n        for x in range(p*p, N+1, p):\\n            is_prime[x] = False\\nprint([i for i in range(N+1) if is_prime[i]])",check:"pの倍数を消すとき、p*pから始めてよい理由は？",answer:"pより小さい素因数を持つ倍数は、それ以前の段階ですでに消されているため。"},
{id:"greedy",name:"貪欲法",level:"intermediate",tag:"最適化",complexity:"問題による（ソート後 O(N log N) など）",search:"貪欲法 greedy 最適化",summary:"その時点で最善と思える選択を積み重ねる。",use:"区間スケジューリングなど、局所的な選択が全体最適につながることを証明できる問題。",idea:"選択基準を決め、選んだ後に残りの問題を小さくする。",steps:["何を基準に選ぶか決める","その基準で選択する","その選択が最適解を壊さないことを考える"],complex:"ソートを使う典型例ではO(N log N)。",pitfalls:"「一番大きいものから」など直感だけでは不十分。交換 argumentなどで正しさを説明できるか確認する。",code:"intervals = [(1, 3), (2, 4), (3, 5), (0, 2)]\\nintervals.sort(key=lambda x: x[1])\\nlast = -1\\nans = 0\\nfor l, r in intervals:\\n    if l >= last:\\n        ans += 1\\n        last = r\\nprint(ans)",check:"貪欲法で必ず確認すべきことは？",answer:"その場の選択を積み重ねても全体最適になる根拠。"}
];
const libraryDetails={
"全探索":{use:"候補が少ない問題で、条件を満たすものを漏れなく調べる。",idea:"候補を1つずつ列挙し、条件判定を行う。二重ループなら全ての組を調べられる。",steps:["候補の範囲を決める","for文などで全候補を列挙","条件を満たすか判定して答えを更新"],complex:"候補数×1候補あたりの判定コスト。二重ループはO(N²)。",pitfalls:"制約から候補数を計算する。全探索は正しいが、間に合うとは限らない。",code:"a = [3, 8, 2, 6]\\nans = 0\\nfor x in a:\\n    if x % 2 == 0:\\n        ans += 1\\nprint(ans)",check:"全探索を選ぶ前に何を確認する？",answer:"候補数と、1候補を調べるコスト。"},
"ソート":{use:"大小関係を使う、隣同士を比較する、重複をまとめるとき。",idea:"Pythonのlist.sort()やsorted()で昇順に並べる。",steps:["何をキーに並べるか決める","sorted()またはsort()を使う","並び替え後の隣接関係などを利用する"],complex:"比較ソートはO(N log N)。",pitfalls:"sort()は元のリストを変更し、戻り値はNone。sorted()は新しいリストを返す。",code:"a = [5, 1, 4, 1, 3]\\na.sort()\\nprint(a)\\nprint(sorted(a, reverse=True))",check:"元のリストを変更せずにソートする関数は？",answer:"sorted(a)。"},
"累積和":{use:"静的な数列に対して、区間和を何度も求める。",idea:"累積和S[i]を先頭i個の合計と定義する。区間[l,r)の和はS[r]-S[l]。",steps:["S[0]=0を用意","S[i+1]=S[i]+a[i]で構築","各クエリをS[r]-S[l]で答える"],complex:"構築O(N)、各区間クエリO(1)。",pitfalls:"区間を[l,r)で統一すると境界ミスが減る。更新が頻繁ならFenwick Treeなどを検討。",code:"a = [2, 4, 1, 7]\\nS = [0]\\nfor x in a:\\n    S.append(S[-1] + x)\\n# index 1,2,3 の合計\\nprint(S[4] - S[1])",check:"区間[l,r)の和を表す式は？",answer:"S[r] - S[l]。"},
"二分探索":{use:"ソート済み配列で値の位置や境界を探す。",idea:"探索範囲を毎回半分にする。Pythonではbisect_left / bisect_rightが便利。",steps:["配列が昇順か確認","中央と比較して探索範囲を半分にする","境界を返す。Pythonではbisectを利用できる"],complex:"O(log N)。",pitfalls:"通常の二分探索は単調性が必要。bisect_leftは値以上の最初、bisect_rightは値より大きい最初の位置。",code:"from bisect import bisect_left, bisect_right\\na = [1, 2, 2, 2, 5, 8]\\nx = 2\\nprint(bisect_left(a, x))   # 1\\nprint(bisect_right(a, x))  # 4",check:"bisect_leftは何の位置を返す？",answer:"x以上となる最初の位置。"},
"DFS":{use:"連結成分、到達可能性、木の探索、全探索的な経路探索。",idea:"未訪問の隣接頂点へ進み、行けるところまで深く探索する。",steps:["開始頂点を訪問済みにする","隣接する未訪問頂点へ進む","戻りながら探索を続ける"],complex:"隣接リストならO(V+E)。",pitfalls:"Pythonの再帰DFSは深さが大きいと再帰上限に注意。stackを使う反復実装も有効。",code:"g = [[1, 2], [0, 3], [0], [1]]\\nseen = [False] * 4\\nstack = [0]\\nseen[0] = True\\nwhile stack:\\n    v = stack.pop()\\n    for to in g[v]:\\n        if not seen[to]:\\n            seen[to] = True\\n            stack.append(to)\\nprint(seen)",check:"DFSで訪問済み管理をする理由は？",answer:"同じ頂点を何度も探索したり、無限に行き来したりするのを防ぐため。"},
"BFS":{use:"辺の重みが全て同じグラフで、最短距離・最小手数を求める。",idea:"queueを使い、始点から距離1、距離2…の順に探索する。",steps:["始点の距離を0にしてqueueへ","先頭を取り出し隣接頂点を見る","未訪問なら距離+1で登録してqueueへ"],complex:"O(V+E)。",pitfalls:"queueはcollections.dequeを使う。list.pop(0)は遅い。",code:"from collections import deque\\ng = [[1, 2], [0, 3], [0], [1]]\\nd = [-1] * 4\\nd[0] = 0\\nq = deque([0])\\nwhile q:\\n    v = q.popleft()\\n    for to in g[v]:\\n        if d[to] == -1:\\n            d[to] = d[v] + 1\\n            q.append(to)\\nprint(d)",check:"重みが全て1のグラフで最短距離を求める定番は？",answer:"BFS。"},
"動的計画法（DP）":{use:"最適化や数え上げで、同じ部分問題を何度も解く構造があるとき。",idea:"状態を定義し、小さな状態から遷移式で大きな状態を作る。",steps:["dpの意味を明確にする","初期値を決める","遷移式と処理順を決める"],complex:"状態数×1状態あたりの遷移数。",pitfalls:"状態の意味が曖昧なままコードを書かない。初期値と境界条件を手計算で確認する。",code:"# 階段を1段または2段で上る方法\\nn = 5\\ndp = [0] * (n + 1)\\ndp[0] = 1\\nfor i in range(1, n + 1):\\n    dp[i] += dp[i - 1]\\n    if i >= 2:\\n        dp[i] += dp[i - 2]\\nprint(dp[n])",check:"DPで最初に定義するものは？",answer:"dp[i]などの状態が何を表すか。"},
"Union-Find":{use:"辺の追加に伴う連結判定、グループ数、同じ集合かどうかを管理する。",idea:"各グループを根(root)で表し、経路圧縮とunion by sizeで高速化する。",steps:["各頂点を別々の集合として初期化","findで根を調べる","unionで2つの集合を併合する"],complex:"経路圧縮＋サイズ併合で償却ほぼO(1)（正確には逆Ackermann関数）。",pitfalls:"グループの代表番号は固定ではない。根同士を併合し、findを通して比較する。",code:"class UnionFind:\\n    def __init__(self, n):\\n        self.p = [-1] * n\\n    def find(self, x):\\n        if self.p[x] < 0:\\n            return x\\n        self.p[x] = self.find(self.p[x])\\n        return self.p[x]\\n    def unite(self, a, b):\\n        a, b = self.find(a), self.find(b)\\n        if a == b: return False\\n        if self.p[a] > self.p[b]: a, b = b, a\\n        self.p[a] += self.p[b]\\n        self.p[b] = a\\n        return True",check:"同じグループかどうかは何を比較する？",answer:"find(a)とfind(b)の結果。"}
};
function safeLibraryText(v){return String(v??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));}
function renderPythonCode(source){const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));const normalized=String(source??"").replace(/\\n/g,"\n").replace(/\\t/g,"    ");const token=/#[^\n]*|"""[\s\S]*?"""|'''[\s\S]*?'''|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\b(?:and|as|assert|async|await|break|class|continue|def|del|elif|else|except|False|finally|for|from|global|if|import|in|is|lambda|nonlocal|not|or|pass|raise|return|True|try|while|with|yield)\b|\b(?:print|input|int|str|float|list|dict|set|tuple|len|range|sum|min|max|sorted|enumerate|zip|map|filter|abs|all|any|open|super)\b|\b\d+(?:\.\d+)?\b|(?:==|!=|<=|>=|\+=|-=|\*=|\/=|\*\*|\/|[+*%=<>-])/g;return normalized.split("\n").map((line,i)=>{let out="",last=0,m;token.lastIndex=0;while((m=token.exec(line))){out+=esc(line.slice(last,m.index));const t=m[0],cls=t.startsWith("#")?"py-comment":/^["']/.test(t)?"py-string":/^(?:and|as|assert|async|await|break|class|continue|del|elif|else|except|False|finally|for|from|global|if|import|in|is|lambda|nonlocal|not|or|pass|raise|return|True|try|while|with|yield)$/.test(t)?"py-keyword":/^(?:print|input|int|str|float|list|dict|set|tuple|len|range|sum|min|max|sorted|enumerate|zip|map|filter|abs|all|any|open|super)$/.test(t)?"py-builtin":/^\d/.test(t)?"py-number":"py-operator";out+='<span class="'+cls+'">'+esc(t)+"</span>";last=token.lastIndex;}out+=esc(line.slice(last))||" ";return '<span class="code-line"><span class="code-line-number">'+(i+1)+'</span><span class="code-line-content">'+out+"</span></span>";}).join("");}
const libraryGrid=$("#algorithmGrid");
libraryExtra.forEach((a,i)=>{const card=document.createElement("article");card.className="algorithm-card";card.dataset.level=a.level;card.dataset.search=a.search+" "+a.name+" "+a.tag;card.dataset.libraryId=a.id;card.tabIndex=0;card.setAttribute("role","button");card.setAttribute("aria-label",a.name+"の解説を開く");card.innerHTML='<div class="algo-card-top"><span class="level-tag '+a.level+'">'+(a.level==="intermediate"?"初級〜中級":"上級")+'</span><span class="algo-number">A—'+String(i+9).padStart(2,"0")+'</span></div><h3>'+a.name+'</h3><p>'+a.summary+'</p><div class="algo-meta"><span>'+a.tag+'</span><span>'+a.complexity+'</span></div><span class="library-card-open">解説を見る →</span>';libraryGrid.append(card);});
const libraryDialog=document.createElement("dialog");libraryDialog.className="library-dialog";libraryDialog.id="libraryDialog";libraryDialog.innerHTML='<div class="library-dialog-head"><div><span class="mini-label">ALGORITHM GUIDE</span><span class="library-dialog-level" id="libraryLevel"></span><h2 id="libraryTitle"></h2><p id="librarySummary"></p></div><button type="button" class="dialog-close" id="libraryClose" aria-label="閉じる">×</button></div><div class="library-dialog-body" id="libraryDetailBody"></div>';document.body.append(libraryDialog);
function openLibraryDetail(card){const title=card.querySelector("h3")?.textContent||"";const extra=libraryExtra.find(a=>a.id===card.dataset.libraryId);const d=extra||libraryDetails[title];if(!d){toast("この項目の解説は準備中です。");return;}const level=card.dataset.level==="beginner"?"入門":card.dataset.level==="intermediate"?"初級〜中級":"上級";$("#libraryLevel").textContent=level+" · "+(extra?.tag||"基本アルゴリズム");$("#libraryTitle").textContent=title;$("#librarySummary").textContent=extra?.summary||card.querySelector("p")?.textContent||"";const steps=d.steps||[];$("#libraryDetailBody").innerHTML='<section class="library-detail-section"><h3>どんなときに使う？</h3><p>'+safeLibraryText(d.use)+'</p></section><section class="library-detail-section"><h3>基本の考え方</h3><p>'+safeLibraryText(d.idea)+'</p></section>'+(steps.length?'<section class="library-detail-section"><h3>手順</h3><ol>'+steps.map(x=>'<li>'+safeLibraryText(x)+'</li>').join("")+'</ol></section>':'')+'<section class="library-detail-section"><h3>計算量</h3><p>'+safeLibraryText(d.complex)+'</p><div class="library-complexity">'+safeLibraryText(extra?.complexity||card.querySelector(".algo-meta span:last-child")?.textContent||"")+'</div></section><section class="library-detail-section"><h3>実装例（Python 3）</h3><pre class="library-code"><code>'+renderPythonCode(d.code)+'</code></pre><button type="button" class="button button-secondary library-copy" id="libraryCopy">コードをコピー</button></section><section class="library-detail-section library-warning"><h3>よくある注意点</h3><p>'+safeLibraryText(d.pitfalls)+'</p></section><details class="library-check"><summary>理解度チェック：考えてみよう</summary><p>'+safeLibraryText(d.check)+'</p><button type="button" id="libraryShowAnswer" class="text-button">答えを見る</button><p id="libraryAnswer" hidden>'+safeLibraryText(d.answer)+'</p></details>';$("#libraryCopy",libraryDialog)?.addEventListener("click",()=>{if(!navigator.clipboard?.writeText){toast("この環境ではコピーできません。");return;}navigator.clipboard.writeText(d.code).then(()=>toast("コードをコピーしました。")).catch(()=>toast("コピーできませんでした。"));});$("#libraryShowAnswer",libraryDialog)?.addEventListener("click",()=>{$("#libraryAnswer",libraryDialog).hidden=false;});try{libraryDialog.showModal();}catch(error){libraryDialog.setAttribute('open','');libraryDialog.style.display='block';}}
$$(".algorithm-card",libraryGrid).forEach(card=>{
  const openCard=()=>{try{openLibraryDetail(card);}catch(error){console.error("[AlgoNavi] Library detail error:",error);toast("解説を開けませんでした。ページを再読み込みしてください。");}};
  card.addEventListener("click",openCard);
  card.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();openCard();}});
});
$("#libraryClose").addEventListener("click",()=>libraryDialog.close());libraryDialog.addEventListener("click",e=>{if(e.target===libraryDialog)libraryDialog.close();});

let filter="all";const cards=$$(".algorithm-card");cards.forEach(c=>{c.tabIndex=0;c.setAttribute("role","button");c.setAttribute("aria-label",(c.querySelector("h3")?.textContent||"アルゴリズム")+"の解説を開く");if(!c.querySelector(".library-card-open")){const link=document.createElement("span");link.className="library-card-open";link.textContent="解説を見る →";c.append(link);}});function filterAlgorithms(){const q=$("#algorithmSearch").value.trim().toLowerCase();let count=0;cards.forEach(c=>{const ok=(filter==="all"||c.dataset.level===filter)&&(!q||(c.dataset.search+" "+c.textContent).toLowerCase().includes(q));c.hidden=!ok;if(ok)count++;});$("#emptyState").hidden=count!==0;}
$("#algorithmSearch").addEventListener("input",filterAlgorithms);$$("#filterChips button").forEach(b=>b.addEventListener("click",()=>{filter=b.dataset.filter;$$("#filterChips button").forEach(x=>x.classList.toggle("active",x===b));filterAlgorithms();}));
const diagnosisRoot=$("#diagnosisWorkspace");
const diagnosisState={mode:"questions",answers:{n:"unknown",data:"unknown",goal:"unknown",queries:"unknown",sorted:"unknown",graph:"unknown"},text:""};
const diagnosisOptions={
 n:[["100","N ≤ 100 程度"],["2000","N ≤ 2,000 程度"],["100000","N ≤ 2×10⁵ 程度"],["500000","N ≤ 5×10⁵ 程度"],["1000000","N ≤ 10⁶ 程度"],["1000000000","N が非常に大きい / 数値の範囲が大きい"],["unknown","まだ分からない"]],
 data:[["sequence","数列・配列"],["grid","マス目・二次元グリッド"],["graph","頂点と辺・経路"],["string","文字列"],["set","集合・重複の管理"],["unknown","まだ分からない"]],
 goal:[["count","個数・通り数を数える"],["range","区間の合計・条件を調べる"],["search","存在判定・位置を探す"],["shortest","最短距離・最短手数"],["minops","最小の操作回数"],["optimize","最大値・最小値を求める"],["connect","つながり・グループを調べる"],["unknown","まだ分からない"]],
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
 const a={n:"unknown",data:"unknown",goal:"unknown",queries:"unknown",sorted:"unknown",graph:"unknown",pattern:"unknown"};
 const raw=String(text||"");
 const constraint=(raw.match(/制約[\s\S]*?(?=入力|出力|サンプル|$)/i)||[])[0]||raw;
 const normalized=constraint.replace(/\\times/g,"×").replace(/\\le/g,"≤").replace(/\\ge/g,"≥").replace(/[,$＄]/g,"").replace(/\s+/g," ");
 const candidates=[];const addNum=v=>{const n=Number(String(v).replace(/,/g,""));if(Number.isFinite(n)&&n>0)candidates.push(n);};
 for(const m of normalized.matchAll(/(?:N|長さ|要素数|頂点数|クエリ数|Q)\s*(?:≤|<=|以下|は最大|最大)?\s*(\d+(?:\.\d+)?)\s*(?:×|x|＊|\*)\s*10\s*\^?\s*(\d+)/gi))addNum(Number(m[1])*10**Number(m[2]));
 for(const m of normalized.matchAll(/(?:N|長さ|要素数|頂点数|クエリ数|Q)\s*(?:≤|<=|以下|は最大|最大)\s*([0-9,]+)/gi))addNum(m[1]);
 if(candidates.length){const max=Math.max(...candidates);a.n=max<=100?"100":max<=2000?"2000":max<=200000?"100000":max<=500000?"500000":max<=1000000?"1000000":"1000000000";}
 if(/頂点|辺|グラフ|連結|経路|木構造/.test(raw))a.data="graph";
 else if(/マス目|格子|縦.{0,8}横|二次元/.test(raw))a.data="grid";
 else if(/文字列|英小文字|英大文字|0 および 1|0 と 1/.test(raw))a.data="string";
 else if(/数列|配列|整数列|要素/.test(raw))a.data="sequence";
 else if(/集合|重複/.test(raw))a.data="set";
 if(/最短距離|最短経路|最小距離|最短時間/.test(raw))a.goal="shortest";
 else if(/連結|同じグループ|つなが/.test(raw))a.goal="connect";
 else if(/区間.{0,12}(合計|和)|部分列.{0,8}和|range sum/i.test(raw))a.goal="range";
 else if(/何通り|通り数|個数を数え|数え上げ/.test(raw))a.goal="count";
 else if(/最小操作回数|操作回数の最小|最小.{0,8}回数|必要な操作.{0,8}最小|最小.{0,8}回の操作/.test(raw))a.goal="minops";
 else if(/最大.{0,8}最小|最小値|最大値|最大化|最小化|最適/.test(raw))a.goal="optimize";
 else if(/存在するか|見つけ|判定/.test(raw))a.goal="search";
 if(/q\s*回|クエリ|問い合わせ|各クエリ/.test(raw))a.queries="many";
 if(/昇順|降順|ソート済み|単調増加|単調減少|単調性/.test(raw))a.sorted="yes";
 if(/重みなし|辺の重みはすべて1|各辺の長さは1/.test(raw))a.graph="unweighted";
 if(/重み付き|辺の重み|コスト/.test(raw))a.graph="weighted";
 if(/0\s*(?:および|と)\s*1|二値|二進|白と黒|赤と青/.test(raw))a.pattern="binary";
 if(/すべての?\s*1.{0,30}(?:連続|ひとかたまり)|1.{0,20}ひとかたまり|連続した.{0,12}1|連続する.{0,12}1/.test(raw))a.pattern="ones-block";
 if(/入れ替え|入れ換え|swap|交換する/.test(raw))a.pattern=a.pattern==="ones-block"?"binary-block":a.pattern;
 if(/区間.{0,20}(最大|最小)|連続.{0,20}(最大|最小)|長さ.{0,20}固定/.test(raw))a.pattern="fixed-window";
 if(a.data==="string"&&a.pattern==="binary-block"&&/ひとかたまり|連続/.test(raw))a.pattern="ones-block";
 return a;
}
function rankAlgorithms(a){
 const n=a.n==="unknown"?Infinity:Number(a.n);
 const keys=["brute","sort","prefix","window","binary","dfs","bfs","dp","dsu","heap","greedy","frequency"];
 const scores=Object.fromEntries(keys.map(k=>[k,0]));const why=Object.fromEntries(keys.map(k=>[k,[]]));
 const add=(k,s,r)=>{scores[k]+=s;if(r&&!why[k].includes(r))why[k].push(r);};
 if(n<=100){add("brute",5,"N が小さいため、全探索を検討できます。");add("dp",1,"状態数が小さければ DP も候補です。");}
 else if(n<=2000)add("brute",2,"制約次第で二重ループなどを検討できます。");
 if((a.data==="sequence"||a.data==="string")&&a.sorted==="yes")add("sort",2,"並び順を利用するため、ソートや整列済みデータの活用が候補です。");
 if(a.goal==="range")add("prefix",6,"区間の合計・和を扱うなら累積和が有力です。");
 if(a.queries==="many"){add("prefix",a.goal==="range"?2:1,"クエリが多いため、前計算で高速化できないか検討します。");add("binary",2,"各クエリで境界を探す構造なら二分探索も候補です。");}
 if(a.sorted==="yes")add("binary",6,"ソート済み・単調性がある条件は二分探索と相性が良いです。");
 if(a.goal==="search"){add("binary",a.sorted==="yes"?2:0,"順序や単調性が使える場合に二分探索を検討します。");add("brute",1,"制約が小さければ直接調べる方法もあります。");}
 if(a.data==="graph"){add("dfs",4,"頂点・辺の関係をたどる問題なので DFS が候補です。");add("dsu",a.goal==="connect"?7:1,"連結性やグループの統合を扱うなら Union-Find が有力です。");if(a.goal==="shortest"){if(a.graph==="unweighted")add("bfs",8,"重みなしグラフの最短距離には BFS が基本です。");else if(a.graph==="weighted")add("heap",7,"辺の重みが非負ならダイクストラ法が候補です。");}}
 if(a.data==="grid"){if(a.goal==="shortest")add("bfs",7,"各移動のコストが同じグリッド上の最短手数には BFS が適しています。");if(a.goal==="connect")add("dfs",6,"隣接マスをたどって連結領域を調べるなら DFS が候補です。");}
 if(a.goal==="shortest"&&a.data!=="graph"&&a.data!=="grid")add("bfs",1,"状態を頂点とみなせる場合に限り BFS が候補です。");
 if(a.goal==="optimize"||a.goal==="count")add("dp",2,"部分問題に分解できる場合は DP が候補です。");
 if(a.goal==="connect")add("dsu",7,"グループの統合・同じ集合かの判定には Union-Find が適しています。");
 if(a.data==="sequence"&&a.goal==="range")add("prefix",2,"配列の区間和なら累積和で前処理後 O(1) にできます。");
 if(a.pattern==="ones-block"||a.pattern==="binary-block") {add("window",12,"1 の個数を k とすると、長さ k の区間に含まれる 0 の最小個数を調べればよい構造です。");add("brute",-2,"各区間を毎回数え直す O(N²) ではなく、窓を1つずつずらして更新します。");}
 if(a.pattern==="fixed-window")add("window",8,"固定長の連続区間をずらしながら値を更新するため、スライディングウィンドウが候補です。");
 if(a.pattern==="binary"&&a.goal==="count")add("frequency",5,"値の種類や出現回数を数える問題なら頻度管理が候補です。");
 if(a.goal==="minops"&&a.pattern!=="ones-block")add("greedy",2,"操作1回で改善できる量や最適な操作順序を考える必要があります。");
 if(a.goal==="optimize"&&a.sorted==="yes")add("greedy",2,"並び順・選択順が最適性に関係するなら貪欲法を検討します。");
 if(n>=100000&&Number.isFinite(n))add("brute",-5,"N が大きいため、単純な O(N²) は避けたい規模です。");
 const names={brute:["全探索","O(N) / O(N²) など"],sort:["ソート","O(N log N)"],prefix:["累積和","前処理 O(N)、区間和 O(1)"],window:["固定長スライディングウィンドウ","O(N)"],binary:["二分探索","O(log N)"],dfs:["DFS（深さ優先探索）","O(V + E)"],bfs:["BFS（幅優先探索）","O(V + E)"],dp:["動的計画法（DP）","状態数 × 1状態あたりの遷移"],dsu:["Union-Find","ほぼ O(1) / 操作（償却）"],heap:["ダイクストラ法","O((V + E) log V)"],greedy:["貪欲法","通常 O(N)〜O(N log N)"],frequency:["頻度配列・ハッシュ集計","O(N) 期待"]};
 return keys.map(k=>({key:k,name:names[k][0],complexity:names[k][1],score:scores[k],reasons:why[k]})).filter(x=>x.score>0).sort((x,y)=>y.score-x.score).slice(0,5);
}
function renderDiagnosis(a,intro){
 const results=rankAlgorithms(a) ,nlabel=({100:"N ≤ 100",2000:"N ≤ 2,000",100000:"N ≤ 2×10⁵",500000:"N ≤ 5×10⁵",1000000:"N ≤ 10⁶",1000000000:"非常に大きい"})[a.n]||"未確定";
 const rawN=({100:100,2000:2000,100000:200000,500000:500000,1000000:1000000,1000000000:1000000000})[a.n];
 const fmtOps=v=>{if(!Number.isFinite(v))return "非常に大きい";if(v>=1e12)return (v/1e12).toFixed(1)+"兆";if(v>=1e8)return (v/1e8).toFixed(1)+"億";return Math.round(v).toLocaleString("ja-JP");};
 const complexityRows=rawN?[
  ["O(N)",rawN,rawN<=1e7?"◎":rawN<=1e8?"○":"△"],
  ["O(N log N)",rawN*Math.log2(rawN),rawN*Math.log2(rawN)<=1e7?"◎":rawN*Math.log2(rawN)<=1e8?"○":"△"],
  ["O(N²)",rawN*rawN,rawN*rawN<=1e7?"○":rawN*rawN<=1e8?"△":"×"],
  ["O(2ᴺ)",rawN<=50?Math.pow(2,rawN):Infinity,rawN<=20?"△":"×"]
 ].map(([label,ops,judge])=>'<div class="complexity-row"><b>'+label+'</b><span>約 '+fmtOps(ops)+' 回</span><strong class="complexity-'+(judge==="◎"?"good":judge==="○"?"maybe":judge==="△"?"caution":"bad")+'">'+judge+'</strong></div>').join(""):'<div class="complexity-unknown">N の規模が未確定のため、具体的な回数は計算できません。問題文の制約を確認してください。</div>';
 const complexityPanel='<section class="complexity-panel"><div class="complexity-heading"><div><span class="mini-label">COMPLEXITY ESTIMATOR</span><h4>計算量の目安</h4></div><span>'+nlabel+'</span></div><div class="complexity-rows">'+complexityRows+'</div><p>回数は代表値 N を使った概算です。◎ 比較的余裕あり / ○ 候補 / △ 要検討 / × 厳しい可能性。Python・C++、制限時間、実装内容によって変わるため、最終判断には問題の制約全体を確認してください。</p></section>';
 const result=$("#diagnosisResults");result.innerHTML='<div class="diagnosis-result-head"><div><div class="eyebrow">ANALYSIS RESULT</div><h3>考えられる解法候補</h3><p>'+intro+'</p></div><button type="button" class="text-button" id="diagnosisAgain">条件を修正 ↻</button></div><div class="diagnosis-summary"><span><small>INPUT SIZE</small><b>'+nlabel+'</b></span><span><small>DATA</small><b>'+({sequence:"数列",grid:"グリッド",graph:"グラフ",string:"文字列",set:"集合",unknown:"未確定"}[a.data]||"未確定")+'</b></span><span><small>GOAL</small><b>'+({count:"数え上げ",range:"区間処理",search:"探索",shortest:"最短距離",minops:"最小操作回数",optimize:"最適化",connect:"連結性",unknown:"未確定"}[a.goal]||"未確定")+'</b></span></div>'+complexityPanel+results.map((r,i)=>'<article class="diagnosis-result-card"><div class="diagnosis-result-rank">0'+(i+1)+'</div><div class="diagnosis-result-main"><div class="diagnosis-result-title"><h4>'+r.name+'</h4><span>'+r.complexity+'</span></div><ul>'+r.reasons.slice(0,3).map(reason=>'<li>'+reason+'</li>').join("")+'</ul></div><span class="diagnosis-score">根拠 '+r.score+'</span></article>').join("")+(results.length?"":'<div class="diagnosis-no-result">まだ条件が足りません。質問に回答するか、問題文に制約・求める内容を追加してください。</div>')+'<div class="diagnosis-caveat">これは入力条件から候補を絞るルールベース診断です。問題の詳細な構造や隠れた制約までは完全に判断できません。候補の中から、正当性と計算量を問題に照らして確認してください。</div>';
 $("#diagnosisAgain").addEventListener("click",()=>{diagnosisRoot.querySelector("#diagnosisResults").innerHTML="";diagnosisRoot.scrollIntoView({behavior:"smooth",block:"start"});});
}
$("#questionMode").addEventListener("click",()=>{diagnosisState.mode="questions";diagnosisForm();});
$("#textMode").addEventListener("click",()=>{diagnosisState.mode="text";diagnosisForm();});
function esc(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function renderChart(h){const el=$("#ratingChart");if(!h.length){el.innerHTML='<div class="chart-empty">レーティング履歴がありません。</div>';return;}const w=760,H=220,p=24,vals=h.map(x=>Number(x.NewRating??0)).filter(Number.isFinite),min=Math.min(0,...vals),max=Math.max(400,...vals),x=i=>p+i*(w-2*p)/Math.max(1,h.length-1),y=v=>H-p-(v-min)/(max-min||1)*(H-2*p),pts=h.map((v,i)=>x(i)+","+y(Number(v.NewRating??0))).join(" ");el.innerHTML='<svg viewBox="0 0 '+w+' '+H+'" role="img" aria-label="レーティング推移"><polyline points="'+pts+'" fill="none" stroke="#b6ef43" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>'+h.map((v,i)=>'<g><circle class="rating-hit" data-index="'+i+'" cx="'+x(i)+'" cy="'+y(Number(v.NewRating??0))+'" r="11" fill="transparent" tabindex="0" role="button" aria-label="'+esc(v.ContestName||v.ContestScreenName||"コンテスト")+'、レーティング '+esc(v.NewRating??"不明")+'"/><circle cx="'+x(i)+'" cy="'+y(Number(v.NewRating??0))+'" r="3.5" fill="#b6ef43" pointer-events="none"/></g>').join("")+'</svg><div class="chart-axis"><span>'+esc(h[0].EndTime||"")+'</span><span>'+esc(h[h.length-1].EndTime||"")+'</span></div><div class="rating-tooltip" id="ratingTooltip" role="tooltip" hidden></div>';const tip=$("#ratingTooltip",el),show=(index,clientX,clientY)=>{const v=h[index];if(!v)return;const rawDate=String(v.EndTime||"");const parsed=Date.parse(rawDate);const date=Number.isNaN(parsed)?rawDate:new Date(parsed).toLocaleString("ja-JP");const old=Number(v.OldRating),next=Number(v.NewRating),delta=Number.isFinite(old)&&Number.isFinite(next)?(next-old>=0?"+":"")+(next-old):"—";tip.innerHTML='<b>'+esc(v.ContestName||v.ContestScreenName||"コンテスト")+'</b><span>'+esc(date)+'</span><strong>'+esc(v.NewRating??"—")+' <small>rating</small></strong><span>変動：'+esc(delta)+'　｜　順位：'+esc(v.Place??"—")+'</span>'+(v.Performance!=null?'<span>パフォーマンス：'+esc(v.Performance)+'</span>':"");tip.hidden=false;const rect=el.getBoundingClientRect(),left=Math.max(8,Math.min(rect.width-220,clientX-rect.left+12)),top=Math.max(6,Math.min(rect.height-100,clientY-rect.top-12));tip.style.left=left+"px";tip.style.top=top+"px";};el.querySelectorAll(".rating-hit").forEach(point=>{const showFromEvent=e=>{const rect=el.getBoundingClientRect();show(Number(point.dataset.index),e.clientX||rect.left+Number(point.getAttribute("cx"))/w*rect.width,e.clientY||rect.top+Number(point.getAttribute("cy"))/H*rect.height);};point.addEventListener("pointerenter",showFromEvent);point.addEventListener("pointermove",showFromEvent);point.addEventListener("pointerleave",()=>{tip.hidden=true;});point.addEventListener("focus",showFromEvent);point.addEventListener("blur",()=>{tip.hidden=true;});});}
async function fetchJsonWithTimeout(url,ms=15000){
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),ms);
 try{
  const response=await fetch(url,{signal:controller.signal,cache:"no-store",mode:"cors"});
  if(!response.ok)throw new Error("HTTP "+response.status+" ("+new URL(url).hostname+")");
  return await response.json();
 }catch(error){
  if(error.name==="AbortError")throw new Error("通信がタイムアウトしました ("+new URL(url).hostname+")");
  if(error instanceof TypeError)throw new Error("通信できませんでした。ネットワークまたはAPI側の接続制限を確認してください ("+new URL(url).hostname+")");
  throw error;
 }finally{clearTimeout(timer);}
}
function atcoderStatus(message,kind=""){
 let el=$("#atcoderConnectionStatus");
 if(!el){
  el=document.createElement("p");el.id="atcoderConnectionStatus";el.className="atcoder-connection-status";
  $(".connect-form")?.insertAdjacentElement("afterend",el);
 }
 el.textContent=message;el.dataset.state=kind;
}
async function loadAtcoder(u,force=false){
 const key="algonavi-atcoder-data-v2-"+u,c=localStorage.getItem(key);
 if(c&&!force){
  try{const d=JSON.parse(c);if(Date.now()-d.savedAt<900000){render(d);atcoderStatus("接続済み："+u+"（保存データを表示中）","success");return;}}catch{}
 }
 $("#submissionNote").textContent="取得中…";
 $("#ratingChart").innerHTML='<div class="chart-empty">AtCoderからデータを取得しています…</div>';
 $("#contestList").innerHTML='<div class="chart-empty">コンテスト履歴を取得しています…</div>';
 atcoderStatus("接続中："+u+" …");
 const encoded=encodeURIComponent(u);
 try{
  let history,lastError;
  const historyUrls=["https://kenkoooo.com/atcoder/proxy/users/"+encoded+"/history/json"];
  for(const url of historyUrls){
   try{const data=await fetchJsonWithTimeout(url);if(!Array.isArray(data))throw new Error("履歴データの形式が不正です");history=data;break;}
   catch(e){lastError=e;console.warn("[AlgoNavi] AtCoder history endpoint failed:",url,e);}
  }
  if(!history)throw new Error(lastError?.message||"AtCoderの公開履歴を取得できませんでした。ユーザー名を確認してください。");
  let submissions=[],submissionError="";
  try{
   await new Promise(ok=>setTimeout(ok,1100));
   const from=Math.floor(Date.now()/1000-90*86400);
   const data=await fetchJsonWithTimeout("https://kenkoooo.com/atcoder/atcoder-api/v3/user/submissions?user="+encoded+"&from_second="+from,18000);
   if(!Array.isArray(data))throw new Error("提出データの形式が不正です");
   submissions=data;
  }catch(e){submissionError=e.message||"提出データを取得できませんでした";console.warn("[AlgoNavi] Submission data unavailable:",e);}
  const ac=submissions.filter(s=>s.result==="AC"),unique=new Set(ac.map(s=>s.problem_id));
  const d={history,submissions:submissions.length,acCount:submissionError?null:unique.size,submissionError,savedAt:Date.now()};
  localStorage.setItem(key,JSON.stringify(d));
  render(d);
  atcoderStatus(submissionError?"レーティング履歴は取得できました。提出データのみ取得失敗："+submissionError:"連携成功："+u+" の公開データを取得しました。","success");
 }catch(e){
  const message=e.message||"データ取得に失敗しました。";
  $("#submissionNote").textContent="取得できませんでした";
  $("#ratingChart").innerHTML='<div class="chart-empty">'+esc(message)+'<br>ユーザー名と通信環境を確認して再試行してください。</div>';
  $("#contestList").innerHTML='<div class="chart-empty">コンテスト履歴を表示できません。</div>';
  atcoderStatus("連携失敗："+message,"error");
  toast("AtCoder連携に失敗しました。");
 }
}
function render(d){
 const h=d.history||[],last=h[h.length-1]||{},ratings=h.map(x=>Number(x.NewRating??0)).filter(Number.isFinite);
 $("#currentRating").textContent=last.NewRating??"—";
 $("#highestRating").textContent=ratings.length?Math.max(...ratings):"—";
 $("#contestCount").textContent=h.length;
 $("#acCount").textContent=d.acCount===null?"—":(d.acCount??"—");
 $("#recentAc").textContent=d.acCount===null?"—":(d.acCount??"—");
 $("#ratingRank").textContent=last.Place?"最終順位 "+last.Place:(h.length?"AtCoderレーティング履歴":"連携済み・Ratedコンテスト参加履歴なし");
 $("#submissionNote").textContent=d.submissionError?"提出データを取得できません："+d.submissionError:(d.submissions??0)+"件の提出を確認";
 $("#difficultyStats").textContent=d.submissionError?"未取得":"集計準備中";
 $("#lastSynced").textContent=new Date(d.savedAt).toLocaleString("ja-JP");
 renderChart(h);
 $("#contestList").innerHTML=h.slice(-8).reverse().map(x=>'<div class="contest-row"><div><b>'+esc(x.ContestName||x.ContestScreenName||"Contest")+'</b><small>'+esc(x.EndTime||"")+'</small></div><strong>'+esc(x.NewRating??"—")+'</strong></div>').join("")||(h.length===0?'<div class="chart-empty">連携済みです。Ratedコンテストの参加履歴はまだありません。</div>':'<div class="chart-empty">コンテスト履歴がありません。</div>');
}
function connectAtcoder(){const u=$("#atcoderUsername").value.trim();if(!u){toast("AtCoderユーザー名を入力してください。");return;}if(!/^[A-Za-z0-9_]{1,32}$/.test(u)){toast("ユーザー名の形式を確認してください。");return;}localStorage.setItem("algonavi-atcoder",u);changed();loadAtcoder(u,true);}
$("#saveAtcoder").addEventListener("click",connectAtcoder);$("#refreshAtcoder").addEventListener("click",()=>{const u=$("#atcoderUsername").value.trim();if(u)loadAtcoder(u,true);});
function loadSavedAtcoder(){const u=localStorage.getItem("algonavi-atcoder");if(u){$("#atcoderUsername").value=u;loadAtcoder(u);}}
window.addEventListener("algonavi:cloud-loaded",()=>{if(localStorage.getItem("algonavi-theme")==="dark")document.body.classList.add("dark");else document.body.classList.remove("dark");code.value=localStorage.getItem("algonavi-code")||code.value;stdin.value=localStorage.getItem("algonavi-stdin")||stdin.value;loadSavedAtcoder();});
const initial=location.hash.slice(1);showPage(pageNames[initial]?initial:"diagnosis",false);loadSavedAtcoder();
})();