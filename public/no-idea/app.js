(() => {
  const DATA = window.NO_IDEA;
  const STORE_KEY = "no-idea-v1";

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

  const defaultState = () => ({
    clues: 0,
    bestScore: 0,
    ownedHats: ["none"],
    equippedHat: "none",
    name: "you",
    board: DATA.seedBoard.map((x) => ({ ...x })),
  });

  function load() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      return {
        ...defaultState(),
        ...parsed,
        ownedHats: Array.from(new Set([...(parsed.ownedHats || []), "none"])),
        board: Array.isArray(parsed.board) && parsed.board.length
          ? parsed.board
          : defaultState().board,
      };
    } catch {
      return defaultState();
    }
  }

  function save() {
    localStorage.setItem(STORE_KEY, JSON.stringify(state));
  }

  let state = load();
  let run = null;

  const hatById = Object.fromEntries(DATA.hats.map((h) => [h.id, h]));

  function setCluesUI() {
    $("#clueCount").textContent = String(state.clues);
    $("#clueCountShop").textContent = String(state.clues);
  }

  function hatEmoji(id) {
    return (hatById[id] && hatById[id].emoji) || "😶";
  }

  function paintHats() {
    const emoji = state.equippedHat === "none" ? "" : hatEmoji(state.equippedHat);
    for (const id of ["hatOverlay", "hatOverlayBig"]) {
      const el = document.getElementById(id);
      if (!el) continue;
      el.textContent = emoji;
      el.classList.toggle("bob", Boolean(emoji));
      el.style.display = emoji ? "block" : "none";
    }
    const eq = hatById[state.equippedHat];
    const nameEl = $("#equippedName");
    if (nameEl) nameEl.textContent = eq ? eq.name : "Bald Confidence";
  }

  function navigate(view) {
    $$(".view").forEach((v) => v.classList.remove("is-on"));
    const el = document.getElementById(`view-${view}`);
    if (el) el.classList.add("is-on");
    $$(".tab").forEach((t) => t.classList.toggle("is-active", t.dataset.nav === view));
    if (view === "shop") renderShop();
    if (view === "board") renderBoard();
    if (view === "agent") {
      $("#playerName").value = state.name === "you" ? "" : state.name;
      paintHats();
    }
  }

  function shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function startRun() {
    const pack = shuffle(DATA.quizzes).slice(0, 8);
    run = {
      queue: pack,
      index: 0,
      score: 0,
      correct: 0,
      answered: false,
    };
    $("#quizShell").classList.remove("hidden");
    $("#runSummary").classList.add("hidden");
    $("#agentBubble").textContent = "I am ready to misinterpret cinema for you.";
    showQuestion();
    window.scrollTo({ top: $("#quizShell").offsetTop - 80, behavior: "smooth" });
  }

  function showQuestion() {
    const q = run.queue[run.index];
    run.answered = false;
    $("#qProgress").textContent = `${run.index + 1} / ${run.queue.length}`;
    $("#qMode").textContent = q.mode;
    $("#qDiff").textContent = q.difficulty;
    $("#runScore").textContent = String(run.score);
    $("#qPrompt").textContent = q.prompt;
    $("#qFeedback").classList.add("hidden");
    $("#nextQ").classList.add("hidden");
    $("#agentPanel").classList.add("hidden");
    $("#askAgent").disabled = false;

    const img = $("#qImage");
    img.className = "scene hidden";
    img.innerHTML = "";
    if (q.mode === "image" && q.image) {
      img.classList.remove("hidden");
      img.classList.add("scene", q.image.scene);
      const cap = document.createElement("div");
      cap.className = "scene-caption";
      cap.textContent = q.image.caption || "visual evidence (derogatory)";
      img.appendChild(cap);
    }

    const box = $("#qOptions");
    box.innerHTML = "";
    for (const opt of q.options) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "opt";
      btn.textContent = opt.label;
      btn.dataset.id = opt.id;
      btn.addEventListener("click", () => answer(opt.id));
      box.appendChild(btn);
    }
  }

  function answer(optionId) {
    if (!run || run.answered) return;
    run.answered = true;
    const q = run.queue[run.index];
    const correct = optionId === q.answer;
    const buttons = $$("#qOptions .opt");
    buttons.forEach((b) => {
      b.disabled = true;
      if (b.dataset.id === q.answer) b.classList.add("correct");
      if (b.dataset.id === optionId && !correct) b.classList.add("wrong");
    });

    const fb = $("#qFeedback");
    fb.classList.remove("hidden", "ok", "bad");
    if (correct) {
      const gain = q.reward || 10;
      run.score += gain;
      run.correct += 1;
      state.clues += gain;
      fb.classList.add("ok");
      fb.innerHTML = `<strong>Correct-ish.</strong> +${gain} clues.<br>${q.explain}`;
      $("#agentBubble").textContent = "Somehow you decoded that. Suspicious.";
    } else {
      const right = q.options.find((o) => o.id === q.answer);
      fb.classList.add("bad");
      fb.innerHTML = `<strong>No idea, apparently.</strong> Official answer: <em>${right ? right.label : "???"}</em><br>${q.explain}`;
      $("#agentBubble").textContent = "Bold choice. Historically untrue, but bold.";
    }
    setCluesUI();
    save();
    $("#runScore").textContent = String(run.score);
    $("#nextQ").classList.remove("hidden");
    $("#askAgent").disabled = false;
  }

  function askAgent() {
    if (!run) return;
    const q = run.queue[run.index];
    const panel = $("#agentPanel");
    const text = $("#agentText");
    panel.classList.remove("hidden");
    if (!run.answered) {
      text.textContent = q.agentRamble || "It is almost certainly a movie with objects and feelings.";
    } else {
      text.textContent = `${q.agentRamble || ""} ${q.explain || ""}`.trim();
    }
    $("#agentBubble").textContent = "I have explained it. You are welcome / doomed.";
  }

  function nextQuestion() {
    if (!run) return;
    if (run.index >= run.queue.length - 1) {
      finishRun();
      return;
    }
    run.index += 1;
    showQuestion();
  }

  function finishRun() {
    $("#quizShell").classList.add("hidden");
    const summary = $("#runSummary");
    summary.classList.remove("hidden");
    const total = run.queue.length;
    const msg = `You got ${run.correct}/${total}. Run score ${run.score}. Lifetime clues: ${state.clues}.`;
    $("#summaryText").textContent = msg;
    if (run.score > state.bestScore) state.bestScore = run.score;
    upsertBoard(state.name || "you", state.bestScore, state.equippedHat);
    save();
    renderBoard();
    $("#agentBubble").textContent =
      run.correct >= Math.ceil(total * 0.6)
        ? "Statistically less hopeless than average. Hat pending."
        : "Have you considered guessing with your eyes closed for variety?";
  }

  function upsertBoard(name, score, hat) {
    const clean = (name || "you").slice(0, 16);
    const existing = state.board.find((r) => r.name === clean && r.me);
    if (existing) {
      existing.score = Math.max(existing.score, score);
      existing.hat = hat;
    } else {
      // replace prior me row if name changed
      state.board = state.board.filter((r) => !r.me);
      state.board.push({ name: clean, score, hat, me: true });
    }
    state.board.sort((a, b) => b.score - a.score);
    state.board = state.board.slice(0, 12);
  }

  function renderBoard() {
    const ol = $("#leaderboard");
    ol.innerHTML = "";
    const rows = [...state.board].sort((a, b) => b.score - a.score);
    rows.forEach((row, i) => {
      const li = document.createElement("li");
      if (row.me) li.classList.add("me");
      li.innerHTML = `
        <span class="rank">#${i + 1}</span>
        <span class="name">${escapeHtml(row.name)}</span>
        <span class="hat" title="hat">${hatEmoji(row.hat || "none")}</span>
        <span class="score">${row.score}</span>
      `;
      ol.appendChild(li);
    });
  }

  function renderShop() {
    const grid = $("#hatGrid");
    grid.innerHTML = "";
    for (const hat of DATA.hats) {
      const owned = state.ownedHats.includes(hat.id);
      const equipped = state.equippedHat === hat.id;
      const card = document.createElement("article");
      card.className = `hat-card${owned ? " is-owned" : ""}${equipped ? " is-equipped" : ""}`;
      card.innerHTML = `
        <div class="emoji">${hat.emoji}</div>
        <h3>${escapeHtml(hat.name)}</h3>
        <p>${escapeHtml(hat.desc)}</p>
        <div class="price">${hat.price === 0 ? "free" : `${hat.price} clues`}${owned ? " · owned" : ""}</div>
      `;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn " + (equipped ? "ghost" : "primary");
      if (equipped) btn.textContent = "Equipped";
      else if (owned) btn.textContent = "Equip";
      else btn.textContent = "Buy + equip";
      btn.disabled = equipped;
      btn.addEventListener("click", () => buyOrEquip(hat.id));
      card.appendChild(btn);
      grid.appendChild(card);
    }
  }

  function buyOrEquip(id) {
    const hat = hatById[id];
    if (!hat) return;
    const owned = state.ownedHats.includes(id);
    if (!owned) {
      if (state.clues < hat.price) {
        $("#agentIdleLine").textContent = `"${hat.price} clues. You have ${state.clues}. Math is undefeated."`;
        alert(`Need ${hat.price} clues. You have ${state.clues}. Go be wrong less.`);
        return;
      }
      state.clues -= hat.price;
      state.ownedHats.push(id);
    }
    state.equippedHat = id;
    setCluesUI();
    paintHats();
    save();
    renderShop();
    $("#agentIdleLine").textContent = `"New hat acquired. Still no idea what's happening in act two."`;
    // sync me row hat
    const me = state.board.find((r) => r.me);
    if (me) me.hat = id;
  }

  function escapeHtml(s) {
    return String(s)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");
  }

  // wire nav
  $$("[data-nav]").forEach((el) => {
    el.addEventListener("click", (e) => {
      e.preventDefault();
      navigate(el.dataset.nav);
    });
  });

  $("#startQuiz").addEventListener("click", startRun);
  $("#playAgain").addEventListener("click", startRun);
  $("#nextQ").addEventListener("click", nextQuestion);
  $("#askAgent").addEventListener("click", askAgent);
  $("#saveName").addEventListener("click", () => {
    const v = ($("#playerName").value || "you").trim().slice(0, 16) || "you";
    state.name = v;
    const me = state.board.find((r) => r.me);
    if (me) me.name = v;
    save();
    $("#agentIdleLine").textContent = `"Hello, ${v}. Your taste remains unproven."`;
  });
  $("#submitScore").addEventListener("click", () => {
    upsertBoard(state.name || "you", state.bestScore || 0, state.equippedHat);
    save();
    renderBoard();
    alert(state.bestScore ? `Best run ${state.bestScore} posted.` : "Play a run first, legend.");
  });

  // boot
  setCluesUI();
  paintHats();
  renderShop();
  renderBoard();
  navigate("play");
})();
