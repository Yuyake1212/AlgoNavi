(() => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const pageNames = { diagnosis: "アルゴリズム診断", editor: "コード実行", library: "アルゴリズム学習" };

  function showPage(name) {
    if (!pageNames[name]) return;
    $$(".page").forEach(page => page.classList.toggle("active", page.id === `page-${name}`));
    $$(".nav-item").forEach(item => item.classList.toggle("active", item.dataset.page === name));
    $("#currentCrumb").textContent = pageNames[name];
    $("#sidebar").classList.remove("open");
    window.scrollTo({ top: 0, behavior: "smooth" });
    history.replaceState(null, "", `#${name}`);
  }

  $$("[data-page]").forEach(button => button.addEventListener("click", () => showPage(button.dataset.page)));
  $$("[data-goto]").forEach(button => button.addEventListener("click", () => {
    document.getElementById(button.dataset.goto)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }));
  $("#mobileMenu").addEventListener("click", () => $("#sidebar").classList.toggle("open"));

  const savedTheme = localStorage.getItem("algonavi-theme");
  if (savedTheme === "dark") document.body.classList.add("dark");
  $("#themeToggle").addEventListener("click", () => {
    document.body.classList.toggle("dark");
    localStorage.setItem("algonavi-theme", document.body.classList.contains("dark") ? "dark" : "light");
    window.dispatchEvent(new Event("algonavi:local-change"));
  });

  const codeInput = $("#codeInput");
  const stdinInput = $("#stdinInput");
  const savedCode = localStorage.getItem("algonavi-code");
  const savedStdin = localStorage.getItem("algonavi-stdin");
  if (savedCode) codeInput.value = savedCode;
  if (savedStdin !== null) stdinInput.value = savedStdin;
  codeInput.addEventListener("input", () => { localStorage.setItem("algonavi-code", codeInput.value); window.dispatchEvent(new Event("algonavi:local-change")); });
  stdinInput.addEventListener("input", () => { localStorage.setItem("algonavi-stdin", stdinInput.value); window.dispatchEvent(new Event("algonavi:local-change")); });

  const languageSelect = $("#languageSelect");
  const savedLanguage = localStorage.getItem("algonavi-language");
  if (savedLanguage === "python" || savedLanguage === "cpp") languageSelect.value = savedLanguage;
  const codeTemplates = {
    python: "n = int(input())\\na = list(map(int, input().split()))\\n\\nprint(sum(a))",
    cpp: "#include <bits/stdc++.h>\\nusing namespace std;\\n\\nint main() {\\n    int n;\\n    cin >> n;\\n    long long sum = 0;\\n    for (int i = 0; i < n; i++) {\\n        long long x;\\n        cin >> x;\\n        sum += x;\\n    }\\n    cout << sum << endl;\\n    return 0;\\n}"
  };
  languageSelect.addEventListener("change", () => {
    const lang = languageSelect.value;
    localStorage.setItem("algonavi-language", lang);
    window.dispatchEvent(new Event("algonavi:local-change"));
    $("#languageHint").textContent = lang === "python" ? "Python 3 · 入力を受け取って合計を出力" : "C++ · 標準入力と long long の例";
    codeInput.value = codeTemplates[lang];
    localStorage.setItem("algonavi-code", codeInput.value);
  });

  const cards = $$(".algorithm-card");
  let activeFilter = "all";
  function filterAlgorithms() {
    const query = $("#algorithmSearch").value.trim().toLowerCase();
    let visible = 0;
    cards.forEach(card => {
      const matchesLevel = activeFilter === "all" || card.dataset.level === activeFilter;
      const matchesText = !query || (card.dataset.search + " " + card.textContent).toLowerCase().includes(query);
      const show = matchesLevel && matchesText;
      card.hidden = !show;
      if (show) visible++;
    });
    $("#emptyState").hidden = visible !== 0;
  }
  $("#algorithmSearch").addEventListener("input", filterAlgorithms);
  $$("#filterChips button").forEach(button => button.addEventListener("click", () => {
    activeFilter = button.dataset.filter;
    $$("#filterChips button").forEach(chip => chip.classList.toggle("active", chip === button));
    filterAlgorithms();
  }));

  function showPlannedFeature(message) {
    const notice = document.createElement("div");
    notice.className = "toast";
    notice.textContent = message;
    document.body.appendChild(notice);
    setTimeout(() => notice.remove(), 2600);
  }
  $("#questionMode").addEventListener("click", () => showPlannedFeature("質問式の診断機能はSTEP 2で実装します。"));
  $("#textMode").addEventListener("click", () => showPlannedFeature("問題文分析機能はSTEP 2で実装します。"));

  window.addEventListener("algonavi:sync-status", event => {
    const pill = document.querySelector(".status-pill");
    if (pill) pill.innerHTML = `<i></i> ${event.detail}`;
  });
  window.addEventListener("algonavi:cloud-loaded", () => {
    document.body.classList.toggle("dark", localStorage.getItem("algonavi-theme") === "dark");
    if (localStorage.getItem("algonavi-code") !== null) codeInput.value = localStorage.getItem("algonavi-code");
    if (localStorage.getItem("algonavi-stdin") !== null) stdinInput.value = localStorage.getItem("algonavi-stdin");
    const lang = localStorage.getItem("algonavi-language");
    if (lang === "python" || lang === "cpp") { languageSelect.value = lang; $("#languageHint").textContent = lang === "python" ? "Python 3 · 入力を受け取って合計を出力" : "C++ · 標準入力と long long の例"; }
  });

  const initialPage = location.hash.replace("#", "");
  if (pageNames[initialPage]) showPage(initialPage);
})();