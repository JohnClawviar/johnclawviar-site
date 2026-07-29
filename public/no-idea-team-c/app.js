(() => {
  const KEY = "noidea-team-c-v2";
  // 20 popular movies, including Fast & Furious family — different from other teams' pools
  const movies = [
    { t: "The Fast and the Furious", bad: "Cars go vroom. Family is the real nitro.", img: "car", cap: "badly drawn: rectangle cars + family feelings" },
    { t: "2 Fast 2 Furious", bad: "Sequel math. More cars. Still family-ish.", img: "car", cap: "badly drawn: two blobs racing" },
    { t: "Fast Five", bad: "Vault dragging with muscle cars. Rio vibes.", img: "car", cap: "badly drawn: safe on a string" },
    { t: "Furious 7", bad: "Planes, cars, emotional goodbye energy.", img: "car", cap: "badly drawn: cliff + tissues" },
    { t: "F9", bad: "Space? With a car? Family finds orbit.", img: "space", cap: "badly drawn: sedan in stars" },
    { t: "John Wick", bad: "Man loses dog. City loses people.", img: "city", cap: "badly drawn: sad stick dog" },
    { t: "Top Gun: Maverick", bad: "Old pilot still has it. Jets scream. Beach football.", img: "space", cap: "badly drawn: triangle planes" },
    { t: "Dune", bad: "Sand. Worms. Spice politics. Soft voice acting.", img: "doodle", cap: "badly drawn: squiggle worm" },
    { t: "Barbie", bad: "Pink existential crisis with perfect hair.", img: "doodle", cap: "badly drawn: pink rectangle person" },
    { t: "Oppenheimer", bad: "Math man builds boom. Ethics go boom too.", img: "city", cap: "badly drawn: mushroom scribble" },
    { t: "Interstellar", bad: "Corn, time, crying in space libraries.", img: "space", cap: "badly drawn: bookshelf planet" },
    { t: "The Batman", bad: "Emo bat detective. Riddler Zoom call crimes.", img: "city", cap: "badly drawn: pointy ear blob" },
    { t: "Guardians of the Galaxy", bad: "Space raccoons and mixtapes save stuff.", img: "space", cap: "badly drawn: trash raccoon" },
    { t: "Deadpool", bad: "Red guy breaks the fourth wall and also bones.", img: "doodle", cap: "badly drawn: scribble swords" },
    { t: "Jumanji: Welcome to the Jungle", bad: "Teens become avatars. Board game unemployment.", img: "doodle", cap: "badly drawn: game board square" },
    { t: "Aquaman", bad: "Wet king argues with oceans and dads.", img: "boat", cap: "badly drawn: trident stick" },
    { t: "Sonic the Hedgehog", bad: "Blue blur. Human buddy. Mustache villain.", img: "doodle", cap: "badly drawn: blue circle speed" },
    { t: "The Super Mario Bros. Movie", bad: "Plumber dimension hop. Turtle politics.", img: "doodle", cap: "badly drawn: pipe + hat" },
    { t: "Kung Fu Panda", bad: "Chubby bear learns slap combat destiny.", img: "doodle", cap: "badly drawn: round warrior" },
    { t: "Moana", bad: "Ocean chooses a girl. Demigod is a mess. Boat goals.", img: "boat", cap: "badly drawn: canoe scribble" },
  ];

  const titlesShop = [
    { id: "title_confused", name: 'Title: "Professionally Confused"', price: 5, desc: "Shows next to your leaderboard name." },
    { id: "title_family", name: 'Title: "It\'s About Family"', price: 8, desc: "Fast energy. Zero horsepower required." },
    { id: "title_neon", name: 'Title: "Neon Menace"', price: 7, desc: "Looks expensive. Costs coins." },
    { id: "title_slapped", name: 'Title: "Survived the Slap"', price: 6, desc: "Badge of wrong-answer trauma." },
    { id: "title_highnoon", name: 'Title: "High Noon Hobbyist"', price: 9, desc: "For winning the American stand-off." },
  ];

  const wheelLoot = [
    { name: "Ugly Christmas Poncho", ugly: true },
    { name: "Cursed Crocs Socks", ugly: true },
    { name: "Mustard Stain Blazer", ugly: true },
    { name: "Neon Windbreaker", ugly: false },
    { name: "Cool Leather Jacket (drawing)", ugly: false },
    { name: "Shiny Boots of Slightly Impressive", ugly: false },
    { name: "Trash Bag Couture", ugly: true },
    { name: "Hologram Cap", ugly: false },
  ];

  const $ = (s) => document.querySelector(s);
  const state = load();
  let run = null;
  let duelResolver = null;

  function load() {
    try {
      return Object.assign({
        points: 0,
        coins: 0,
        best: 0,
        name: "player",
        ownedTitles: [],
        equippedTitle: "",
        clothes: "",
        lastSpin: "",
        board: [
          { name: "NeonNancy", score: 90 },
          { name: "FamilyFirst", score: 80 },
          { name: "SlapSurvivor", score: 70 },
          { name: "A1fan", score: 55 },
        ],
      }, JSON.parse(localStorage.getItem(KEY) || "{}"));
    } catch {
      return { points:0, coins:0, best:0, name:"player", ownedTitles:[], equippedTitle:"", clothes:"", lastSpin:"", board:[] };
    }
  }
  function save() { localStorage.setItem(KEY, JSON.stringify(state)); }

  function ui() {
    $("#points").textContent = String(state.points);
    $("#coins").textContent = String(state.coins);
    const t = titlesShop.find((x) => x.id === state.equippedTitle);
    $("#titleWear").textContent = t ? t.name.replace('Title: ', '').replace(/"/g, '') : "none";
    $("#wearClothes").textContent = state.clothes ? `Wearing: ${state.clothes}` : "Wearing: nothing special";
  }

  function shuffle(a) {
    const x = [...a];
    for (let i = x.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [x[i], x[j]] = [x[j], x[i]];
    }
    return x;
  }

  function switchTab(id) {
    document.querySelectorAll(".tab").forEach((t) => t.classList.toggle("active", t.dataset.tab === id));
    document.querySelectorAll(".tabpane").forEach((p) => p.classList.toggle("active", p.id === `tab-${id}`));
    if (id === "shop") renderShop();
    if (id === "board") renderBoard();
  }

  function animA1(kind) {
    const st = $("#a1Stage");
    st.classList.remove("happy", "sad", "slapped", "stand");
    void st.offsetWidth;
    st.classList.add(kind);
    $("#slapHand").classList.toggle("hidden", kind !== "slapped");
    $("#standoffFx").classList.add("hidden");
  }

  function start() {
    run = {
      qs: shuffle(movies).slice(0, 10),
      i: 0,
      score: 0,
      coinsEarned: 0,
      wrongStreak: 0,
      locked: false,
      stoodUp: false,
    };
    $("#wrongStreak").textContent = "0";
    $("#game").classList.remove("hidden");
    $("#summary").classList.add("hidden");
    $("#a1Line").textContent = "Let's go. Don't make me get slapped.";
    animA1("happy");
    showQ();
  }

  function showQ() {
    const q = run.qs[run.i];
    run.locked = false;
    $("#qnum").textContent = `Q ${run.i + 1}/10`;
    $("#runPts").textContent = String(run.score);
    $("#qtext").textContent = q.bad;
    const img = $("#badImg");
    img.className = `bad-img ${q.img}`;
    img.setAttribute("data-cap", q.cap);
    $("#feedback").classList.add("hidden");
    $("#next").classList.add("hidden");
    const box = $("#options");
    box.innerHTML = "";
    const wrong = shuffle(movies.map((m) => m.t).filter((t) => t !== q.t)).slice(0, 3);
    for (const title of shuffle([q.t, ...wrong])) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "opt";
      b.textContent = title;
      b.onclick = () => answer(title);
      box.appendChild(b);
    }
  }

  async function answer(choice) {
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
      run.wrongStreak = 0;
      run.score += 10;
      run.coinsEarned += 1;
      state.points += 10;
      state.coins += 1;
      fb.classList.add("ok");
      fb.textContent = "Correct. +10 points, +1 coin.";
      $("#a1Line").textContent = "A1: nice. Happy bounce engaged.";
      animA1("happy");
    } else {
      run.wrongStreak += 1;
      fb.classList.add("bad");
      fb.textContent = `Wrong. It was ${q.t}.`;
      $("#a1Line").textContent = "A1: oof. Sad wobble.";
      animA1("sad");
      $("#wrongStreak").textContent = String(run.wrongStreak);
      if (run.wrongStreak >= 2) {
        await slapSequence();
        run.wrongStreak = 0;
        $("#wrongStreak").textContent = "0";
      }
    }
    ui();
    save();
    $("#runPts").textContent = String(run.score);
    $("#next").classList.remove("hidden");
  }

  function slapSequence() {
    return new Promise((resolve) => {
      animA1("slapped");
      $("#a1Line").textContent = "2 wrongs — A1 got slapped. American stand-off incoming.";
      $("#a1Status").textContent = "Status: slapped. Demanding satisfaction.";
      const duel = $("#duel");
      duel.classList.remove("hidden");
      $("#duelText").textContent = "";
      $("#duelClose").classList.add("hidden");
      duelResolver = () => {
        duel.classList.add("hidden");
        resolve();
      };
    });
  }

  function doDuel(choice) {
    // simple win table favoring player slightly if they pick draw/stare
    const roll = Math.random();
    let win = false;
    if (choice === "draw") win = roll < 0.62;
    if (choice === "stare") win = roll < 0.55;
    if (choice === "dance") win = roll < 0.48;
    if (win) {
      $("#duelText").textContent = "You win the stand-off. A1 has to stand up with you.";
      animA1("stand");
      $("#standoffFx").classList.remove("hidden");
      $("#a1Line").textContent = "A1 stands up with you. Respect (forced).";
      $("#a1Status").textContent = "Status: standing with you after losing high noon.";
      run.stoodUp = true;
      state.coins += 2;
      ui();
      save();
    } else {
      $("#duelText").textContent = "A1 wins the stand-off. You both look dramatic. Quiz continues.";
      $("#a1Line").textContent = "A1: I won. Still covered in slap energy though.";
      $("#a1Status").textContent = "Status: smug, slightly red-cheeked.";
    }
    $("#duelClose").classList.remove("hidden");
  }

  function next() {
    if (run.i >= 9) return finish();
    run.i += 1;
    showQ();
  }

  function finish() {
    $("#game").classList.add("hidden");
    $("#summary").classList.remove("hidden");
    if (run.score > state.best) state.best = run.score;
    upsertBoard();
    save();
    $("#sumText").textContent = `Score ${run.score}/100 · coins this run ${run.coinsEarned} · best ${state.best}.${run.stoodUp ? " A1 stood up with you." : ""}`;
    renderBoard();
  }

  function upsertBoard() {
    state.board = state.board.filter((r) => !r.me);
    const t = titlesShop.find((x) => x.id === state.equippedTitle);
    const label = t ? `${state.name} · ${t.name.replace('Title: ', '')}` : state.name;
    state.board.push({ name: label, score: state.best, me: true });
    state.board.sort((a, b) => b.score - a.score);
    state.board = state.board.slice(0, 10);
  }

  function renderBoard() {
    const ol = $("#board");
    ol.innerHTML = "";
    [...state.board].sort((a, b) => b.score - a.score).forEach((r, i) => {
      const li = document.createElement("li");
      if (r.me) li.classList.add("me");
      li.innerHTML = `<span>#${i + 1}</span><span></span><strong>${r.score}</strong>`;
      li.children[1].textContent = r.name;
      ol.appendChild(li);
    });
    $("#name").value = state.name === "player" ? "" : state.name;
  }

  function renderShop() {
    const root = $("#shop");
    root.innerHTML = "";
    for (const item of titlesShop) {
      const owned = state.ownedTitles.includes(item.id);
      const eq = state.equippedTitle === item.id;
      const el = document.createElement("div");
      el.className = "item";
      el.innerHTML = `<h3>${item.name}</h3><p>${item.desc}</p><div class="price">${item.price} coins${owned ? " · owned" : ""}</div>`;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn primary";
      if (eq) { btn.textContent = "Equipped"; btn.disabled = true; }
      else if (owned) { btn.textContent = "Equip title"; btn.onclick = () => { state.equippedTitle = item.id; save(); ui(); renderShop(); upsertBoard(); renderBoard(); }; }
      else { btn.textContent = "Buy title"; btn.onclick = () => buyTitle(item.id); }
      el.appendChild(btn);
      root.appendChild(el);
    }
    // spin availability
    const today = new Date().toISOString().slice(0, 10);
    $("#spinBtn").disabled = state.lastSpin === today;
    $("#spinBtn").textContent = state.lastSpin === today ? "Already spun today" : "Daily spin";
  }

  function buyTitle(id) {
    const item = titlesShop.find((x) => x.id === id);
    if (!item) return;
    if (state.coins < item.price) return alert("Not enough coins.");
    state.coins -= item.price;
    if (!state.ownedTitles.includes(id)) state.ownedTitles.push(id);
    state.equippedTitle = id;
    ui();
    save();
    renderShop();
    upsertBoard();
    renderBoard();
    $("#a1Line").textContent = `A1: fancy title acquired — ${item.name}`;
  }

  function spin() {
    const today = new Date().toISOString().slice(0, 10);
    if (state.lastSpin === today) return;
    const wheel = $("#wheel");
    wheel.classList.remove("spinning");
    void wheel.offsetWidth;
    wheel.classList.add("spinning");
    const loot = wheelLoot[Math.floor(Math.random() * wheelLoot.length)];
    setTimeout(() => {
      state.lastSpin = today;
      state.clothes = loot.name + (loot.ugly ? " (ugly)" : " (good)");
      $("#wheelResult").textContent = loot.ugly
        ? `You won UGLY clothing: ${loot.name}. Fashion is pain.`
        : `You won GOOD clothing: ${loot.name}. Somehow tasteful.`;
      ui();
      save();
      renderShop();
    }, 900);
  }

  document.querySelectorAll(".tab").forEach((t) => t.addEventListener("click", () => switchTab(t.dataset.tab)));
  document.querySelectorAll("[data-duel]").forEach((b) => b.addEventListener("click", () => doDuel(b.dataset.duel)));
  $("#duelClose").onclick = () => { if (duelResolver) duelResolver(); };
  $("#start").onclick = start;
  $("#again").onclick = start;
  $("#next").onclick = next;
  $("#spinBtn").onclick = spin;
  $("#saveName").onclick = () => {
    state.name = ($("#name").value || "player").trim().slice(0, 14) || "player";
    upsertBoard();
    save();
    renderBoard();
  };

  ui();
  renderShop();
  renderBoard();
})();
