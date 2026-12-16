import { CreateMLCEngine } from "https://esm.run/@mlc-ai/web-llm@0.2.89";

(() => {
  const MODEL_ID = "Qwen3-0.6B-q4f16_1-MLC";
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
    if(engine || loading) return engine;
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
  async function ask() {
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
          {role:"system",content:"あなたはAtCoder初心者から中級者を支援する日本語の競技プログラミング講師です。問題文に書かれていない制約や条件を作らないでください。不明点は不明と明記してください。必ず、1.問題の要点 2.制約から考える計算量 3.候補となるアルゴリズムと選ぶ理由 4.正当性の考え方 5.計算量 6.実装時の注意点、の順で簡潔に説明してください。解法が断定できない場合は複数候補を示してください。コードを求められた場合のみコードを出し、必ずサンプルで検証するよう促してください。"},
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
      if(button) button.disabled=!engine;
    }
  }
  document.addEventListener("click",(event)=>{
    if(event.target.closest("#loadLocalAI")) prepare();
    if(event.target.closest("#askLocalAI")) ask();
  });
  document.addEventListener("input",(event)=>{
    if(event.target.id==="diagnosisProblemText" && $("localAIAnswer")) $("localAIAnswer").hidden=true;
  });
  document.addEventListener("DOMContentLoaded",()=>{
    if(!navigator.gpu) status("WebGPU非対応の可能性があります。Chrome最新版などで確認してください。");
  });
})();
