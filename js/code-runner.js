const $ = (s) => document.querySelector(s);
const runButton = $("#runCode");
const codeInput = $("#codeInput");
const stdinInput = $("#stdinInput");
const output = $("#codeOutput");
const placeholder = $("#outputPlaceholder");
const status = document.querySelector(".output-status");
let worker = null;
let ready = false;
let running = false;
let timeoutId = null;

function setStatus(text, kind=""){
  status.textContent = text;
  status.className = "output-status" + (kind ? " is-" + kind : "");
}
function showOutput(text){
  placeholder.hidden = true;
  output.hidden = false;
  output.textContent = text;
}
function createWorker(){
  if(worker) worker.terminate();
  worker = new Worker(new URL("./python-worker.js", import.meta.url), {type:"module"});
  ready = false;
  worker.onmessage = (event) => {
    const data = event.data || {};
    if(data.type === "ready"){
      ready = true;
      setStatus("準備完了", "success");
      runButton.disabled = false;
      runButton.textContent = "▶ 実行";
      if(running) execute();
    }else if(data.type === "fatal"){
      running = false;
      runButton.disabled = false;
      runButton.textContent = "▶ 実行";
      setStatus("読み込み失敗", "error");
      showOutput("Python実行環境を読み込めませんでした。\n" + data.message + "\n\nネットワーク接続を確認して、もう一度実行してください。");
    }else if(data.type === "result" || data.type === "error"){
      clearTimeout(timeoutId);
      running = false;
      runButton.disabled = false;
      runButton.textContent = "▶ 実行";
      if(data.type === "result"){
        setStatus("実行完了", "success");
        showOutput(data.output);
      }else{
        setStatus("実行エラー", "error");
        showOutput(data.output || data.message || "実行中にエラーが発生しました。");
      }
    }
  };
  worker.onerror = (event) => {
    clearTimeout(timeoutId);
    running = false;
    ready = false;
    runButton.disabled = false;
    runButton.textContent = "▶ 実行";
    setStatus("実行環境エラー", "error");
    showOutput(event.message || "Python実行環境でエラーが発生しました。");
  };
  return worker;
}
function execute(){
  if(!ready || !worker) return;
  running = true;
  runButton.disabled = true;
  runButton.textContent = "実行中…";
  setStatus("実行中", "running");
  showOutput("Pythonコードを実行しています…");
  timeoutId = setTimeout(() => {
    if(worker) worker.terminate();
    worker = null;
    ready = false;
    running = false;
    runButton.disabled = false;
    runButton.textContent = "▶ 実行";
    setStatus("タイムアウト", "error");
    showOutput("実行時間が10秒を超えたため停止しました。\n無限ループや処理量が大きすぎないか確認してください。");
  }, 10000);
  worker.postMessage({type:"run",code:codeInput.value,stdin:stdinInput.value});
}
runButton.addEventListener("click", () => {
  if(running) return;
  if(!codeInput.value.trim()){
    setStatus("コードが空です", "error");
    showOutput("実行するPythonコードを入力してください。");
    return;
  }
  if(ready){ execute(); return; }
  running = true;
  runButton.disabled = true;
  runButton.textContent = "環境準備中…";
  setStatus("Pythonを読み込み中", "running");
  showOutput("初回はPython実行環境をダウンロードします。しばらくお待ちください。");
  createWorker().postMessage({type:"init"});
});
