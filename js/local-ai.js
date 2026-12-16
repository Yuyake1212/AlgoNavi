import { CreateMLCEngine } from "https://esm.run/@mlc-ai/web-llm@0.2.89";

(() => {
  const MODEL_ID = "Qwen3-1.7B-q4f16_1-MLC";
  let engine = null;
  let loading = false;
  let busy = false;
  const $ = (id) => document.getElementById(id);
  const status = (message) => { const el=$("localAIStatus"); if(el) el.textContent=message; };
  const setProgress = (label, value) => {
    const wrap=$("localAIProgress"), bar=$("localAIProgressBar"), val=$("localAIProgressValue"), text=$("localAIProgressLabel");
    if(!wrap||!bar||!val||!text) return;
    wrap.hidden=false; text.textContent=label; const p=Math.max(0,Math.min(100,Math.round((value||0)*100)));
    bar.value=p; val.textContent=p+"%";
  };
  async function prepare() {
    if(engine) return engine;\n    if(loading) { status("AIを準備しています。完了までお待ちください…"); return null; }
    if(!navigator.gpu) {
      status("このブラウザまたは端末はWebGPUに対応していません。既存の診断機能を利用してください。");
      return null;
    }
    loading=true;
    const button=$("loadLocalAI"); if(button) button.disabled=true;
    status("AIエンジンを読み込んでいます…");
    try {
      engine=await CreateMLCEngine(MODEL_ID,{
        initProgressCallback:(p)=>{
          setProgress(p.text||"モデルを準備中",p.progress||0);
          status(p.text||"モデルを準備中…");
        }
      });
      status("AIの準備ができました。問題文を入力して相談できます。");
      if($("askLocalAI")) $("askLocalAI").disabled=false;
      if(button) button.textContent="AI準備完了";
      return engine;
    } catch(error) {
      console.error("Local AI initialization failed",error);
      status("AIの準備に失敗しました。通信・空き容量・WebGPU対応を確認して再試行してください。");
      if(button) button.disabled=false;
      return null;
    } finally { loading=false; }
  }
  async function diagnosisTextAndAnalyze() {\n    const problem=$("diagnosisProblemText")?.value.trim()||"";\n    if(!problem) { status("先に問題文を入力してください。"); $("diagnosisProblemText")?.focus(); return; }\n    const button=$("startLocalAIAnalysis"); if(button) button.disabled=true;\n    const active=engine||await prepare();\n    if(!active) { if(button) button.disabled=false; return; }\n    if(button) button.textContent="分析を実行中…";\n    await ask(true);\n    if(button) { button.disabled=false; button.textContent="もう一度AIで分析する ↗"; }\n  }\n  async function ask(isInitial=false) {
    if(busy) return;
    const problem=$("diagnosisProblemText")?.value.trim()||"";
    const question=$("localAIQuestion")?.value.trim()||"";
    if(!problem) { status("先に問題文を入力してください。"); $("diagnosisProblemText")?.focus(); return; }
    const active=engine||await prepare();
    if(!active) return;
    busy=true;
    const button=$("askLocalAI"), answer=$("localAIAnswer");
    if(button) button.disabled=true;
    if(answer) { answer.hidden=false; answer.textContent="解法を考えています…"; }
    status("AIが問題文を分析しています…");
    try {
      const result=await active.chat.completions.create({
        messages:[
          {role:"system",content:"あなたはAtCoderの競技プログラミングを教える日本語専門の講師です。最重要ルール：回答は最初から最後まで自然な日本語だけで書いてください。英語で回答してはいけません。アルゴリズム名・変数名・計算量記法など一般的な技術用語だけ英語表記を許可します。ユーザーが英語を指定しない限り、見出しも説明も必ず日本語にしてください。問題文を最初から最後まで読み、以下の順で丁寧に分析してください。1.問題の概要を自分の言葉で説明 2.入力・出力と制約の整理 3.制約から許される計算量を考える 4.考えられる解法を比較し最適な解法を選ぶ 5.その解法が正しい理由を説明 6.計算量とメモリ量 7.Pythonでの実装方針 8.必要ならPythonコード例。問題文にない条件を捏造せず、不明な点は明記してください。コードは正確性を優先し、問題文から確定できない場合は断定しないでください。中学生にも理解できるよう、専門用語は初出時に説明してください。"},
          {role:"user",content:"次のAtCoder問題を分析してください。\n\n"+problem+"\n\n追加の質問："+(question||"特になし")}
        ],
        temperature:0.25,
        max_tokens:850
      });
      const content=result.choices?.[0]?.message?.content||"回答を取得できませんでした。";
      if(answer) answer.textContent=content;
      status("回答ができました。内容は必ず自分でも検証してください。");
    } catch(error) {
      console.error("Local AI request failed",error);
      if(answer) answer.textContent="回答の生成に失敗しました。少し待ってから再試行してください。";
      status("生成に失敗しました。");
    } finally {
      busy=false;
      if(button) button.disabled=false;
    }
  }
  document.addEventListener("click",(event)=>{
    if(event.target.closest("#loadLocalAI")) prepare();
    if(event.target.closest("#askLocalAI")) ask();
  });
  document.addEventListener("input",(event)=>{
    if(event.target.id==="diagnosisProblemText" && $("localAIAnswer")) { $("localAIAnswer").hidden=true; if($("localAIFollowup")) $("localAIFollowup").hidden=true; }
  });
  document.addEventListener("DOMContentLoaded",()=>{
    if(!navigator.gpu) status("WebGPU非対応の可能性があります。Chrome最新版などで確認してください。");
  });
})();
