(() => {
  const KEY = "noidea-team-a-v2";
  const movies = [
    { title: "Titanic", party: "Big boat goes crunch. Flute guy won't shut up. Door discourse forever.", hint: "Ice is the villain. Also class." },
    { title: "The Matrix", party: "Office guy learns kung fu from a bald sunglasses landlord and chooses pills like a menu.", hint: "What if the group chat was reality." },
    { title: "Finding Nemo", party: "Anxious dad + goldfish Wi-Fi friend do ocean customer support.", hint: "P. Sherman energy." },
    { title: "Jurassic Park", party: "Rich man builds lizard Airbnb. Scientists say no. Lizards say yum.", hint: "Life, uh, finds a way." },
    { title: "Home Alone", party: "Child weaponizes household items after family skips the headcount.", hint: "Chicago Christmas pain." },
    { title: "Frozen", party: "Sister ice powers. Other sister romance problems. Snowman has opinions.", hint: "Let it... you know." },
    { title: "Avengers: Endgame", party: "Sad superheroes do time crime to fix purple jewelry man.", hint: "After the dust clap." },
    { title: "Shrek", party: "Onion ogre, talking donkey, swamp zoning dispute, layered metaphors.", hint: "Somebody once told me..." },
    { title: "Inception", party: "Dream folder inside dream folder. Spinning toy is HR policy.", hint: "Hans Zimmer goes bwwaaa." },
    { title: "Spider-Man: No Way Home", party: "Three spider men. Multiverse customer support ticket explodes.", hint: "Portal goop + old suits." },
    { title: "The Dark Knight", party: "Bat man vs clown economist. City has a boat ethics exam.", hint: "Why so serious." },
    { title: "Toy Story", party: "Plastic people fear the attic and the toddler with god powers.", hint: "To infinity..." },
    { title: "Get Out", party: "Meet the parents but the basement is doing racism as a timeshare.", hint: "TEA. Sunken place." },
    { title: "La La Land", party: "Pretty people jazz-argue in LA until the ending hurts on purpose.", hint: "Tap dance traffic jam." },
    { title: "Mad Max: Fury Road", party: "Cars. Sand. Guitar flamethrower. Chase scene is the movie.", hint: "What a lovely day." },
    { title: "Coco", party: "Boy with guitar sneaks into skeleton holiday. Marigold Wi-Fi.", hint: "Remember me." },
    { title: "Ratatouille", party: "Rat does kitchen middle management through a hairless chef puppet.", hint: "Anyone can cook." },
    { title: "Black Panther", party: "Secret high-tech nation. Family fight with claws and trains.", hint: "Vibranium coupons." },
  ];
  const titles = movies.map((m) => m.title);
  const shirtNames = ["Party Tee", "Brine Band Tee", "Tiny Eyes Tour", "Confuse People™", "Beach Blue Crop", "Yellow Hazard", "Pickle Pride", "House Party Spill"];
  const hatNames = ["Bucket of Doubt", "Propeller Panic", "Cowboy Maybe", "Beanie Brine", "Chef Flop", "Detective Dill", "Party Cone", "Visor of Chaos"];
  const shoeNames = ["Redder Rounds", "Disco Orbs", "Moon Boots Jr", "Crocs of Destiny", "Gold High-Tops", "Flipper Mode", "Sparkle Soles", "Clown Upgrade"];
  const colors = ["#ff4d6d", "#ffd60a", "#4cc9f0", "#9b5de5", "#00f5d4", "#f15bb5", "#fee440", "#00bbf9", "#ff9f1c", "#2ec4b6"];

  const $ = (s) => document.querySelector(s);
  const state = load();
  let game = null;

  function load() {
    try {
      return Object.assign({ slices: 0, items: [], wear: { shirt: null, hat: null, shoes: null } }, JSON.parse(localStorage.getItem(KEY) || "{}"));
    } catch { return { slices: 0, items: [], wear: { shirt: null, hat: null, shoes: null } }; }
  }
  function save() { localStorage.setItem(KEY, JSON.stringify(state)); }
  function setSlices() { $("#slices").textContent = String(state.slices); }

  function shuffle(a) {
    const x = [...a];
    for (let i = x.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [x[i], x[j]] = [x[j], x[i]];
    }
    return x;
  }
  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

  function paintWear() {
    const shirt = state.items.find((i) => i.id === state.wear.shirt);
    const hat = state.items.find((i) => i.id === state.wear.hat);
    const shoes = state.items.find((i) => i.id === state.wear.shoes);
    const sEl = $("#wearShirt");
    const hEl = $("#wearHat");
    const shEl = $("#wearShoes");
    if (shirt) {
      sEl.style.background = `linear-gradient(180deg, ${shirt.color}, ${shirt.color2 || shirt.color})`;
      sEl.classList.add("on");
    } else sEl.classList.remove("on");
    if (hat) {
      hEl.textContent = hat.emoji || "🎩";
      hEl.classList.add("on");
    } else {
      hEl.textContent = "";
      hEl.classList.remove("on");
    }
    if (shoes) {
      shEl.style.background = shoes.color;
      shEl.classList.add("on");
    } else shEl.classList.remove("on");
    const bits = [];
    if (shirt) bits.push(shirt.name);
    if (hat) bits.push(hat.name);
    if (shoes) bits.push(shoes.name);
    if (!$("#pickleFrame").classList.contains("tango") && !$("#pieSplat") || $("#pieSplat").classList.contains("hidden")) {
      $("#pickleLine").textContent = bits.length
        ? `Wearing: ${bits.join(" · ")}`
        : "Base pickle: huge grin, tiny eyes, Mickey-inspired bright red round shoes.";
    }
  }

  function makeOptions(answer) {
    return shuffle([answer, ...shuffle(titles.filter((t) => t !== answer)).slice(0, 3)]);
  }

  function startGame() {
    stopSpecials();
    game = { rounds: shuffle(movies).slice(0, 10), i: 0, score: 0, hints: 3, locked: false };
    $("#game").classList.remove("hidden");
    $("#summary").classList.add("hidden");
    $("#shop").classList.add("hidden");
    $("#hintsLeft").textContent = "3";
    showRound();
  }

  function stopSpecials() {
    $("#pie").classList.add("hidden");
    $("#pie").classList.remove("flying");
    $("#pieSplat").classList.add("hidden");
    $("#tangoHat").classList.add("hidden");
    $("#pickleFrame").classList.remove("tango");
  }

  function showRound() {
    const r = game.rounds[game.i];
    game.locked = false;
    $("#roundLabel").textContent = `Round ${game.i + 1} / 10`;
    $("#score").textContent = String(game.score);
    $("#prompt").textContent = r.party;
    $("#hintText").classList.add("hidden");
    $("#feedback").classList.add("hidden");
    $("#nextBtn").classList.add("hidden");
    $("#hintBtn").disabled = game.hints <= 0;
    const box = $("#options");
    box.innerHTML = "";
    for (const title of makeOptions(r.title)) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "opt";
      b.textContent = title;
      b.onclick = () => answer(title);
      box.appendChild(b);
    }
  }

  function answer(choice) {
    if (!game || game.locked) return;
    game.locked = true;
    const r = game.rounds[game.i];
    const ok = choice === r.title;
    [...$("#options").children].forEach((btn) => {
      btn.disabled = true;
      if (btn.textContent === r.title) btn.classList.add("correct");
      if (btn.textContent === choice && !ok) btn.classList.add("wrong");
    });
    const fb = $("#feedback");
    fb.classList.remove("hidden", "ok", "bad");
    if (ok) {
      game.score += 1;
      state.slices += 1;
      fb.classList.add("ok");
      fb.textContent = "Correct — +1 pickle slice 🥒";
    } else {
      fb.classList.add("bad");
      fb.textContent = `Nope. It was ${r.title}.`;
    }
    setSlices();
    save();
    $("#score").textContent = String(game.score);
    $("#nextBtn").classList.remove("hidden");
  }

  function useHint() {
    if (!game || game.hints <= 0 || game.locked) return;
    game.hints -= 1;
    $("#hintsLeft").textContent = String(game.hints);
    const r = game.rounds[game.i];
    const ht = $("#hintText");
    ht.classList.remove("hidden");
    ht.textContent = `HINT: ${r.hint}`;
    $("#hintBtn").disabled = game.hints <= 0;
  }

  function next() {
    if (game.i >= 9) return finish();
    game.i += 1;
    showRound();
  }

  function pieFace() {
    const pie = $("#pie");
    const splat = $("#pieSplat");
    pie.classList.remove("hidden", "flying");
    void pie.offsetWidth;
    pie.classList.add("flying");
    setTimeout(() => {
      pie.classList.add("hidden");
      splat.classList.remove("hidden");
      $("#pickleLine").textContent = "Less than 5/10 — pied in the face. Animation complete.";
    }, 650);
  }

  function fullMarksTango() {
    $("#tangoHat").classList.remove("hidden");
    $("#pickleFrame").classList.add("tango");
    $("#pickleLine").textContent = "10/10 — tango with American hat. Doos the dance.";
  }

  function finish() {
    $("#game").classList.add("hidden");
    $("#summary").classList.remove("hidden");
    stopSpecials();
    if (game.score === 10) {
      $("#summaryTitle").textContent = "FULL MARKS — TANGO TIME";
      fullMarksTango();
    } else if (game.score < 5) {
      $("#summaryTitle").textContent = "Under 5/10 — pie to the face";
      pieFace();
    } else {
      $("#summaryTitle").textContent = "Game complete";
      paintWear();
    }
    $("#summaryText").textContent = `You scored ${game.score}/10. Pickle slices: ${state.slices}. Hints left: ${game.hints}.`;
  }

  function genItem(kind, cost) {
    if (state.slices < cost) return alert(`Need ${cost} pickle slices.`);
    state.slices -= cost;
    const id = kind + "-" + Date.now() + "-" + Math.floor(Math.random() * 999);
    let item;
    if (kind === "shirt") {
      const c1 = pick(colors), c2 = pick(colors);
      item = { id, kind, name: pick(shirtNames), color: c1, color2: c2, label: "T-shirt" };
    } else if (kind === "hat") {
      const emojis = ["🎩", "🧢", "👒", "🎓", "👑", "⛑️", "🎿", "🎪"];
      item = { id, kind, name: pick(hatNames), emoji: pick(emojis), color: pick(colors), label: "Hat" };
    } else {
      item = { id, kind, name: pick(shoeNames), color: pick(colors), label: "Shoes" };
    }
    state.items.unshift(item);
    state.wear[kind === "shoes" ? "shoes" : kind] = id;
    setSlices();
    paintWear();
    save();
    renderShop();
    $("#pickleLine").textContent = `Generated ${item.label}: ${item.name}. Now worn.`;
  }

  function renderShop() {
    const grid = $("#owned");
    grid.innerHTML = "";
    if (!state.items.length) {
      grid.innerHTML = "<p class='muted'>No clothes yet. Generate a T-shirt, hat, or shoe drip, then equip it on the pickle.</p>";
      return;
    }
    for (const item of state.items) {
      const equipped = state.wear.shirt === item.id || state.wear.hat === item.id || state.wear.shoes === item.id;
      const d = document.createElement("div");
      d.className = "outfit-card" + (equipped ? " equipped" : "");
      const swatch = item.kind === "hat"
        ? `<div class="swatch" style="display:grid;place-items:center;font-size:1.8rem;background:#fff">${item.emoji || "🎩"}</div>`
        : `<div class="swatch" style="background:${item.color}"></div>`;
      d.innerHTML = `${swatch}<div class="kind">${item.label}</div><strong>${item.name}</strong><div>${equipped ? "Wearing" : "Tap to wear"}</div>`;
      d.onclick = () => {
        const slot = item.kind === "shoes" ? "shoes" : item.kind;
        state.wear[slot] = item.id;
        paintWear();
        save();
        renderShop();
      };
      grid.appendChild(d);
    }
  }

  function showShop(show) {
    $("#shop").classList.toggle("hidden", !show);
    if (show) {
      stopSpecials();
      paintWear();
      renderShop();
    }
  }

  $("#startBtn").onclick = startGame;
  $("#againBtn").onclick = startGame;
  $("#nextBtn").onclick = next;
  $("#hintBtn").onclick = useHint;
  $("#shopBtn").onclick = () => showShop(true);
  $("#toShop").onclick = () => showShop(true);
  $("#genShirt").onclick = () => genItem("shirt", 3);
  $("#genHat").onclick = () => genItem("hat", 4);
  $("#genShoes").onclick = () => genItem("shoes", 3);
  $("#clearWear").onclick = () => {
    state.wear = { shirt: null, hat: null, shoes: null };
    stopSpecials();
    paintWear();
    save();
    renderShop();
  };

  setSlices();
  paintWear();
})();
