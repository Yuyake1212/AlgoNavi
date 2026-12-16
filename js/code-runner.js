(() => {
  const $ = (s) => document.querySelector(s);
  const runButton = $("#runCode");
  const codeInput = $("#codeInput");
  const stdinInput = $("#stdinInput");
  const output = $("#codeOutput");
  const placeholder = $("#outputPlaceholder");
  const outputPanel = output && output.closest(".output-panel");
  const status = outputPanel && outputPanel.querySelector(".output-status");

  let worker = null;
  let ready = false;
  let running = false;
  let timeoutId = null;
  let initTimeoutId = null;

  function setStatus(text, kind="") {
    if (!status) return;
    status.textContent = text;
    status.className = "output-status" + (kind ? " is-" + kind : "");
  }
  function showOutput(text) {
    if (!output || !placeholder) return;
    placeholder.hidden = true;
    output.hidden = false;
    output.textContent = text;
  }
  function resetButton() {
    running = false;
    if (runButton) {
      runButton.disabled = false;
      runButton.textContent = "▶ 実行";
    }
  }
  function stopWorker() {
    clearTimeout(timeoutId);
    clearTimeout(initTimeoutId);
    if (worker) worker.terminate();
    worker = null;
    ready = false;
  }
  function createWorker() {
    stopWorker();
    try {
      worker = new Worker("./js/python-worker.js?v=classic-20261216-3");
    } catch (error) {
      resetButton();
      setStatus("実行環境を起動できません", "error");
      showOutput("Python実行ワーカーを起動できませんでした。\n" + String(error.message || error));
      return null;
    }
    worker.onmessage = (event) => {
      const data = event.data || {};
      if (data.type === "ready") {
        clearTimeout(initTimeoutId);
        ready = true;
        setStatus("準備完了", "success");
        if (running) execute();
        else resetButton();
        return;
      }
      if (data.type === "fatal") {
        stopWorker();
        resetButton();
        setStatus("読み込み失敗", "error");
        showOutput("Python実行環境を読み込めませんでした。\n" + data.message + "\n\n通信環境を確認して、もう一度お試しください。");
        return;
      }
      if (data.type === "result" || data.type === "error") {
        clearTimeout(timeoutId);
        resetButton();
        setStatus(data.type === "result" ? "実行完了" : "実行エラー", data.type === "result" ? "success" : "error");
        showOutput(data.output || data.message || "(出力なし)");
      }
    };
    worker.onerror = (event) => {
      stopWorker();
      resetButton();
      setStatus("実行環境エラー", "error");
      showOutput("Python実行環境でエラーが発生しました。\n" + (event.message || "詳細不明のエラー"));
    };
    return worker;
  }
  function execute() {
    if (!ready || !worker || running) return;
    running = true;
    runButton.disabled = true;
    runButton.textContent = "実行中…";
    setStatus("実行中", "running");
    showOutput("Pythonコードを実行しています…");
    timeoutId = setTimeout(() => {
      stopWorker();
      resetButton();
      setStatus("タイムアウト", "error");
      showOutput("実行時間が10秒を超えたため停止しました。\n無限ループや処理量が大きすぎないか確認してください。");
    }, 10000);
    worker.postMessage({type:"run", code:codeInput.value, stdin:stdinInput.value});
  }

  if (!runButton || !codeInput || !stdinInput || !output || !placeholder) {
    console.error("[AlgoNavi] コード実行画面の要素が見つかりません。");
    return;
  }

  runButton.addEventListener("click", () => {
    if (running) return;
    if (!codeInput.value.trim()) {
      setStatus("コードが空です", "error");
      showOutput("実行するPythonコードを入力してください。");
      return;
    }
    if (ready) {
      execute();
      return;
    }

    running = true;
    runButton.disabled = true;
    runButton.textContent = "Python準備中…";
    setStatus("Pythonを読み込み中", "running");
    showOutput("初回はPython実行環境を読み込みます。数十秒かかる場合があります。");

    const activeWorker = createWorker();
    if (!activeWorker) return;
    initTimeoutId = setTimeout(() => {
      stopWorker();
      resetButton();
      setStatus("読み込みタイムアウト", "error");
      showOutput("Python実行環境の読み込みが60秒以内に完了しませんでした。\nページを再読み込みして、通信環境を確認してください。");
    }, 60000);
    activeWorker.postMessage({type:"init"});
  });

  console.info("[AlgoNavi] コード実行ボタンを初期化しました。");
})();