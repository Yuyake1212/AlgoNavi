import { CreateMLCEngine } from "https://esm.run/@mlc-ai/web-llm@0.2.89";
(() => {
  const MODEL_ID = "Qwen3-1.7B-q4f16_1-MLC";
  let engine = null, loading = false, busy = false;
  const $ = (id) => document.getElementById(id);
  const status = (message) => { if ($("localAIStatus")) $("localAIStatus").textContent = message; };
  const setProgress = (label, value) => {
    const wrap=$("localAIProgress"), bar=$("localAIProgressBar");
    if (!wrap || !bar) return;
    wrap.hidden=false; $("localAIProgressLabel").textContent=label;
    const p=Math.max(0,Math.min(100,Math.round((value||0)*100)));
    bar.value=p; $("localAIProgressValue").textContent=p+"%";
  };
  async function prepare() {
    if (engine) return engine;
    if (loading) { status("AIを準備しています。完了までお待ちください…"); return null; }
    if (!navigator.gpu) { status("このブラウザまたは端末はWebGPUに対応していません。既存の診断機能を利用してください。"); return null; }
    loading=true; status("AIモデルを読み込んでいます…");
    try {
      engine=await CreateMLCEngine(MODEL_ID,{initProgressCallback:(p)=>{setProgress(p.text||"モデルを準備中",p.progress||0);status(p.text||"モデルを準備中…");}});
      status("AIの準備ができました。問題を分析します…");
      return engine;
    } catch(error) {
      console.error("Local AI initialization failed",error);
      status("AIの準備に失敗しました。通信・空き容量・WebGPU対応を確認してください。");
      return null;
    } finally { loading=false; }
  }
  async function analyzeProblem() {
    const problem=$("diagnosisProblemText")?.value.trim()||"";
    if (!problem) { status("先に問題文を入力してください。"); $("diagnosisProblemText")?.focus(); return; }
    if (busy) return;
    const button=$("startLocalAIAnalysis"); button.disabled=true; button.textContent="AIを準備しています…";
    const active=engine||await prepare();
    if (!active) { button.disabled=false; button.textContent="この問題をAIで分析する ↗"; return; }
    busy=true; button.textContent="問題文を分析しています…";
    const answer=$("localAIAnswer"); answer.hidden=false; answer.textContent="問題文を読み取り、解法を考えています…";
    try {
      const result=await active.chat.completions.create({
        messages:[
          {role:"system",content:"あなたはAtCoderの競技プログラミングを教える日本語専門の講師です。最重要ルール：回答は最初から最後まで自然な日本語だけで書いてください。英語で回答してはいけません。一般的なアルゴリズム名・変数名・計算量記法だけ英語表記を許可します。見出しも説明も必ず日本語にしてください。問題文を最初から最後まで読み、次の順で丁寧に分析してください。1.問題の概要 2.入力・出力と制約の整理 3.制約から許される計算量 4.解法候補の比較と最適な解法 5.正当性の説明 6.時間計算量と空間計算量 7.Pythonでの実装方針 8.必要ならPythonコード例。問題文にない条件を作らず、不明点は明記してください。中学生にも分かるよう専門用語を説明してください。コードは正確性を優先してください。"},
          {role:"user",content:"次のAtCoder問題を最初から分析してください。\n\n"+problem}
        ],temperature:0.15,max_tokens:1500
      });
      answer.textContent=result.choices?.[0]?.message?.content||"回答を取得できませんでした。";
      $("localAIFollowup").hidden=false;
      status("解説が完成しました。計算量やサンプルで内容を確認してください。");
      button.textContent="もう一度AIで分析する ↗";
    } catch(error) {
      console.error("Local AI request failed",error);
      answer.textContent="回答の生成に失敗しました。少し待ってから再試行してください。";
      status("生成に失敗しました。");
      button.textContent="再試行する ↗";
    } finally { busy=false; button.disabled=false; }
  }
  async function askFollowup() {
    if (busy || !engine) return;
    const question=$("localAIQuestion")?.value.trim()||"";
    if (!question) { status("質問を入力してください。"); return; }
    busy=true; const button=$("askLocalAI"), answer=$("localAIAnswer"); button.disabled=true;
    try {
      const result=await engine.chat.completions.create({messages:[
        {role:"system",content:"あなたはAtCoderの競技プログラミングを教える講師です。必ず自然な日本語だけで回答してください。英語で回答してはいけません。中学生にも分かるように説明してください。"},
        {role:"user",content:"問題文：\n"+$("diagnosisProblemText").value+"\n\n質問："+question}
      ],temperature:0.15,max_tokens:800});
      answer.textContent += "\n\n【追加の質問】"+question+"\n"+(result.choices?.[0]?.message?.content||"回答を取得できませんでした。");
      $("localAIQuestion").value=""; status("追加の質問に回答しました。");
    } catch(error) { console.error(error); status("追加回答に失敗しました。"); }
    finally { busy=false; button.disabled=false; }
  }
  document.addEventListener("click",(event)=>{
    if (event.target.closest("#startLocalAIAnalysis")) analyzeProblem();
    if (event.target.closest("#askLocalAI")) askFollowup();
  });
  document.addEventListener("input",(event)=>{
    if (event.target.id==="diagnosisProblemText" && $("localAIAnswer")) { $("localAIAnswer").hidden=true; $("localAIFollowup").hidden=true; }
  });
  if (!navigator.gpu) document.addEventListener("DOMContentLoaded",()=>status("WebGPU非対応の可能性があります。Chrome最新版などで確認してください。"));
})();
