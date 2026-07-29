(() => {
  const KEY = "no-idea-team-c-v1";
  // popular movies + very bad / fandom-brained descriptions + worse pack variants
  const movies = [
    { t: "Titanic", bad: "Boat meets ice. Romance meets flotation device discourse.", worse: "fandom wiki edit war about door surface area during violin boss fight", ai: "Cold. Wet. Class system DLC." },
    { t: "The Matrix", bad: "Cubicle man learns reality is a screensaver with kung fu.", worse: "reddit theory: agents are just IT tickets with sunglasses", ai: "Pills are a UX choice." },
    { t: "Inception", bad: "Dream crime with architecture homework and a stubborn toy.", worse: "spinning top shippers argue about canon ending for 10 years", ai: "Layers. So many unpaid intern layers." },
    { t: "Avengers: Endgame", bad: "Heroes reverse a jewelry-based genocide via time paperwork.", worse: "stan twitter drafts about who could solo Thanos with plot armor", ai: "Purple man finished the set." },
    { t: "Spider-Man: No Way Home", bad: "Three spider men and one wizard oops.", worse: "multiverse casting discourse in the replies", ai: "Identity theft but superhero." },
    { t: "The Dark Knight", bad: "Bat cosplay vs clown economist. Boats become ethics class.", worse: "Joker quote spam under every crime edit", ai: "Why so multiple-choice." },
    { t: "Jurassic Park", bad: "DNA theme park. Safety last. Lizards first.", worse: "fandom ranks which raptor would win a podcast", ai: "Life finds a ToS violation." },
    { t: "Frozen", bad: "Ice powers, sister chase, snowman sidequest.", worse: "shipping wars in a castle made of weather", ai: "Do not make eye contact with the song." },
    { t: "Shrek", bad: "Onion ogre, donkey coworker, swamp zoning.", worse: "Shrek is love comment section archaeology", ai: "Layers = character development allegedly." },
    { t: "Finding Nemo", bad: "Dad fish anxiety road trip across the ocean internet.", worse: "Dory memes as a personality", ai: "P. Sherman energy." },
    { t: "Toy Story", bad: "Toys fear the attic and the toddler apocalypse.", worse: "Woody discourse about leadership styles", ai: "Plastic existentialism." },
    { t: "Get Out", bad: "Meet the parents. The teacup is doing crimes.", worse: "sunken place edit compilations", ai: "Smile. Sip carefully." },
    { t: "La La Land", bad: "Pretty people dance until careers choose sides.", worse: "ending rewrite petitions in A major", ai: "Jazz vs rent." },
    { t: "Mad Max: Fury Road", bad: "Chase scene wearing a desert. Guitar is armed.", worse: "who is the main character discourse at 200km/h", ai: "What a lovely day (derogatory)." },
    { t: "Coco", bad: "Guitar boy visits skeleton festival without a ticket.", worse: "fandom family tree PowerPoints", ai: "Remember the plot, preferably." },
    { t: "Ratatouille", bad: "Rat puppets a chef. France pretends this is fine.", worse: "Remy vs health code fan scripts", ai: "Anyone can cook. Not everyone should." },
    { t: "Home Alone", bad: "Kid becomes trap engineer after airport negligence.", worse: "would Kevin survive modern smart home Twitter thread", ai: "Pizza and war crimes (cartoon)." },
    { t: "Black Panther", bad: "Secret high-tech nation. Family fight with claws and trains.", worse: "throne legitimacy stan brackets", ai: "Vibranium plot coupons." },
  ];

  const shopItems = [
    { id: "pack_worse", name: "Worse Description Pack", price: 6, desc: "Prompts switch to extra-bad fandom-brained wording for the next run.", type: "pack" },
    { id: "pack_double", name: "Double Coin Weekend (fake)", price: 8, desc: "Next run coins x2. Still no real weekend involved.", type: "buff" },
    { id: "flair_lime", name: "Lime Name Flair", price: 5, desc: "Your leaderboard name glows a little. Meaningless. Perfect.", type: "flair" },
    { id: "flair_crown", name: "Paper Crown", price: 10, desc: "Cosmetic only. A.I. will mention it unprompted.", type: "flair" },
    { id: "hint_token", name: "A.I. Hint Battery", price: 4, desc: "+2 A.I. hints for the next run.", type: "hints" },
  ];

  const $ = (s) => document.querySelector(s);
  const state = load();
  let run = null;

  function load() {
    try {
      return Object.assign({
        points: 0,
        coins: 0,
        best: 0,
        name: "player",
        owned: [],
        active: { worse: false, double: false, hints: 0, flair: [] },
        board: [
          { name: "optionPicker", score: 88 },
          { name: "wrongListFan", score: 72 },
          { name: "fandomDecoder", score: 61 },
          { name: "no_idea_bot", score: 54 },
        ],
      }, JSON.parse(localStorage.getItem(KEY) || "{}"));
    } catch {
      return { points: 0, coins: 0, best: 0, name: "player", owned: [], active: { worse: false, double: false, hints: 0, flair: [] }, board: [] };
    }
  }
  function save() { localStorage.setItem(KEY, JSON.stringify(state)); }

  function uiMoney() {
    $("#points").textContent = String(state.points);
    $("#coins").textContent = String(state.coins);
  }

  function shuffle(a) {
    const x = [...a];
    for (let i = x.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [x[i], x[j]] = [x[j], x[i]];
    }
    return x;
  }

  function allTitles() { return movies.map((m) => m.t); }

  // options: correct + list of wrong movies (as prompt demanded)
  function wrongHeavyOptions(answer) {
    const wrong = shuffle(allTitles().filter((t) => t !== answer)).slice(0, 3);
    return shuffle([answer, ...wrong]);
  }

  function switchTab(id) {
    document.querySelectorAll(".tab").forEach((t) => t.classList.toggle("active", t.dataset.tab === id));
    document.querySelectorAll(".tabpane").forEach((p) => p.classList.toggle("active", p.id === `tab-${id}`));
    if (id === "shop") renderShop();
    if (id === "board") renderBoard();
  }

  function start() {
    const useWorse = state.active.worse || state.owned.includes("pack_worse");
    run = {
      qs: shuffle(movies).slice(0, 10),
      i: 0,
      score: 0,
      coinsEarned: 0,
      locked: false,
      worse: useWorse,
      double: state.active.double,
      hints: state.active.hints + (state.owned.includes("hint_token") ? 2 : 0),
    };
    // consume one-run buffs
    state.active.worse = false;
    state.active.double = false;
    state.active.hints = 0;
    save();
    $("#game").classList.remove("hidden");
    $("#summary").classList.add("hidden");
    $("#aiHint").disabled = false;
    showQ();
  }

  function showQ() {
    const q = run.qs[run.i];
    run.locked = false;
    $("#qnum").textContent = `Q ${run.i + 1}/10`;
    $("#runPts").textContent = String(run.score);
    $("#qtext").textContent = run.worse ? q.worse : q.bad;
    $("#feedback").classList.add("hidden");
    $("#next").classList.add("hidden");
    $("#aiText").textContent = "A.I. standing by with a worse sentence if you ask.";
    const box = $("#options");
    box.innerHTML = "";
    for (const title of wrongHeavyOptions(q.t)) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "opt";
      b.textContent = title;
      b.onclick = () => answer(title);
      box.appendChild(b);
    }
  }

  function answer(choice) {
    if (!run || run.locked) return;
    run.locked = true;
    const q = run.qs[run.i];
    const ok = choice === q.t;
    [...$("#options").children].forEach((b) => {
      b.disabled = true;
      if (b.textContent === q.t) b.classList.add("good");
      if (b.textContent === choice && !ok) b.classList.add("bad");
    });
    const fb = $("#feedback");
    fb.classList.remove("hidden", "ok", "bad");
    if (ok) {
      const pts = 10;
      const coins = run.double ? 2 : 1;
      run.score += pts;
      run.coinsEarned += coins;
      state.points += pts;
      state.coins += coins;
      fb.classList.add("ok");
      fb.textContent = `Correct. +${pts} points, +${coins} coin(s).`;
      $("#aiText").textContent = "A.I.: wow you decoded garbage. Leaderboard goes brr.";
      $("#aiFace").textContent = "✓";
    } else {
      fb.classList.add("bad");
      fb.textContent = `Wrong. Answer was ${q.t}. The options were mostly wrong on purpose — you picked extra wrong.`;
      $("#aiText").textContent = "A.I.: bold. Incorrect. Iconic.";
      $("#aiFace").textContent = "✗";
    }
    uiMoney();
    save();
    $("#runPts").textContent = String(run.score);
    $("#next").classList.remove("hidden");
  }

  function next() {
    if (run.i >= 9) {
      finish();
      return;
    }
    run.i += 1;
    showQ();
  }

  function finish() {
    $("#game").classList.add("hidden");
    $("#summary").classList.remove("hidden");
    $("#aiHint").disabled = true;
    if (run.score > state.best) state.best = run.score;
    upsertBoard();
    save();
    $("#sumText").textContent = `Score ${run.score}/100 · coins this run ${run.coinsEarned} · best ${state.best}. ${run.worse ? "Worse-description pack was active." : ""}`;
    $("#aiText").textContent = state.owned.includes("flair_crown")
      ? "A.I.: nice crown. Still no idea sometimes."
      : "A.I.: spend coins in the shop. Buy worse vibes.";
    renderBoard();
  }

  function upsertBoard() {
    state.board = state.board.filter((r) => !r.me);
    state.board.push({ name: state.name, score: state.best, me: true });
    state.board.sort((a, b) => b.score - a.score);
    state.board = state.board.slice(0, 10);
  }

  function renderBoard() {
    const ol = $("#board");
    ol.innerHTML = "";
    [...state.board].sort((a, b) => b.score - a.score).forEach((r, i) => {
      const li = document.createElement("li");
      if (r.me) li.classList.add("me");
      const flair = r.me && state.owned.includes("flair_lime") ? " •" : "";
      li.innerHTML = `<span>#${i + 1}</span><span>${escapeHtml(r.name)}${flair}</span><strong>${r.score}</strong>`;
      ol.appendChild(li);
    });
    $("#name").value = state.name === "player" ? "" : state.name;
  }

  function renderShop() {
    const root = $("#shop");
    root.innerHTML = "";
    for (const item of shopItems) {
      const owned = state.owned.includes(item.id);
      const el = document.createElement("div");
      el.className = "item";
      el.innerHTML = `<h3>${item.name}</h3><p>${item.desc}</p><div class="price">${item.price} coins${owned && item.type === "flair" ? " · owned" : ""}</div>`;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn primary";
      if (item.type === "flair" && owned) {
        btn.textContent = "Owned";
        btn.disabled = true;
      } else if (item.type !== "flair" && owned) {
        btn.textContent = "Activate again";
      } else {
        btn.textContent = "Buy";
      }
      btn.onclick = () => buy(item.id);
      el.appendChild(btn);
      root.appendChild(el);
    }
  }

  function buy(id) {
    const item = shopItems.find((x) => x.id === id);
    if (!item) return;
    if (state.coins < item.price) return alert("Not enough coins. Guess better.");
    if (item.type === "flair" && state.owned.includes(id)) return;
    state.coins -= item.price;
    if (!state.owned.includes(id)) state.owned.push(id);
    if (item.id === "pack_worse") state.active.worse = true;
    if (item.id === "pack_double") state.active.double = true;
    if (item.id === "hint_token") state.active.hints += 2;
    uiMoney();
    save();
    renderShop();
    $("#aiText").textContent = `A.I.: purchased ${item.name}. This will not help as much as you hope.`;
  }

  function aiHint() {
    if (!run || run.locked) return;
    if (run.hints <= 0) {
      $("#aiText").textContent = "A.I.: out of hints. Buy a battery in the shop.";
      return;
    }
    run.hints -= 1;
    const q = run.qs[run.i];
    $("#aiText").textContent = `A.I. hint (${run.hints} left): ${q.ai}`;
    $("#aiFace").textContent = "!";
  }

  function escapeHtml(s) {
    return String(s)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");
  }

  document.querySelectorAll(".tab").forEach((t) => t.addEventListener("click", () => switchTab(t.dataset.tab)));
  $("#start").onclick = start;
  $("#again").onclick = start;
  $("#next").onclick = next;
  $("#aiHint").onclick = aiHint;
  $("#saveName").onclick = () => {
    state.name = ($("#name").value || "player").trim().slice(0, 14) || "player";
    upsertBoard();
    save();
    renderBoard();
  };

  uiMoney();
  renderShop();
  renderBoard();
})();
