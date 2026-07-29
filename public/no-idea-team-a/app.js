(() => {
  const KEY = "no-idea-team-a-v1";
  const movies = [
    { title: "Titanic", party: "Big boat goes crunch. Flute guy won't shut up. Door discourse forever.", hint: "Ice is the real villain. Also class." },
    { title: "The Matrix", party: "Office guy learns kung fu from a bald sunglasses landlord and chooses pills like a menu.", hint: "What if the group chat was reality." },
    { title: "Finding Nemo", party: "Dad with short-term memory issues? No wait — dad is anxious, friend is goldfish Wi-Fi.", hint: "Ocean missing poster energy." },
    { title: "Jurassic Park", party: "Rich man builds lizard Airbnb. Scientists say no. Lizards say yum.", hint: "Life, uh, finds a way." },
    { title: "Home Alone", party: "Child weaponizes household items because family went on holiday without the inventory check.", hint: "Chicago. Christmas. Pain." },
    { title: "Frozen", party: "Sister ice powers. Other sister romance problems. Snowman has tax opinions.", hint: "Let it... you know." },
    { title: "Avengers: Endgame", party: "Sad superheroes do time crime to fix purple jewelry man.", hint: "After the dust clap." },
    { title: "Shrek", party: "Onion ogre, talking donkey, swamp zoning dispute, layered metaphors.", hint: "Somebody once told me..." },
    { title: "Inception", party: "Dream folder inside dream folder. Spinning toy is the HR policy.", hint: "Hans Zimmer goes bwwaaa." },
    { title: "Spider-Man: No Way Home", party: "Three spider men. Multiverse customer support ticket explodes.", hint: "Portal goop + old suits." },
    { title: "The Dark Knight", party: "Bat man vs clown economist. Pencil trick. City has a boat ethics exam.", hint: "Why so serious." },
    { title: "Toy Story", party: "Plastic people fear the attic and also the toddler with the face of god.", hint: "To infinity..." },
    { title: "Get Out", party: "Meet the parents but the basement is doing racism as a timeshare.", hint: "TEA. Sunken place." },
    { title: "La La Land", party: "Pretty people jazz-argue in Los Angeles until the ending hurts on purpose.", hint: "Tap dance traffic jam." },
    { title: "Mad Max: Fury Road", party: "Cars. Sand. Guitar flamethrower. Chase scene is the movie.", hint: "What a lovely day." },
    { title: "Coco", party: "Boy with guitar sneaks into skeleton holiday. Family drama with marigold Wi-Fi.", hint: "Remember me." },
  ];
  const decoys = movies.map((m) => m.title);

  const tops = ["none", "tiny crown", "chef hat", "bucket hat", "party cone", "detective cap", "sombrero crumb", "wizard flop"];
  const bodies = ["plain brine", "tuxedo smear", "hawaiian shirt", "superhero cape goo", "raincoat drip", "disco sequins", "lab coat", "denim jacket stain"];
  const shoes = ["classic red rounds", "crocs of destiny", "gold high-tops", "flippers", "moon boots", "rollerblades", "work boots", "glass slippers (plastic)"];
  const vibes = ["#ff7ab8", "#7CFFB2", "#ffd84d", "#c59bff", "#ff9f68", "#7ad7ff", "#ff6b6b", "#b8f27c"];

  const $ = (s) => document.querySelector(s);
  const state = load();

  function load() {
    try {
      return Object.assign({
        slices: 0,
        outfits: [],
        equipped: null,
      }, JSON.parse(localStorage.getItem(KEY) || "{}"));
    } catch { return { slices: 0, outfits: [], equipped: null }; }
  }
  function save() { localStorage.setItem(KEY, JSON.stringify(state)); }

  let game = null;

  function setSlices() { $("#slices").textContent = String(state.slices); }

  function paintOutfit() {
    const layer = $("#outfitLayer");
    const o = state.outfits.find((x) => x.id === state.equipped);
    if (!o) {
      layer.style.background = "transparent";
      $("#pickleLine").textContent = "Base pickle: Mickey ears, red round shoes, huge grin, tiny eyes.";
      return;
    }
    layer.style.background = `linear-gradient(160deg, ${o.color}cc, transparent 55%), radial-gradient(circle at 70% 80%, ${o.color}99, transparent 40%)`;
    $("#pickleLine").textContent = `${o.top} · ${o.body} · ${o.shoes}`;
  }

  function shuffle(a) {
    const x = [...a];
    for (let i = x.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [x[i], x[j]] = [x[j], x[i]];
    }
    return x;
  }

  function makeOptions(answer) {
    const pool = shuffle(decoys.filter((t) => t !== answer)).slice(0, 3);
    return shuffle([answer, ...pool]);
  }

  function startGame() {
    $("#pissedSplash").classList.add("hidden");
    game = {
      rounds: shuffle(movies).slice(0, 10),
      i: 0,
      score: 0,
      hints: 3,
      locked: false,
    };
    $("#game").classList.remove("hidden");
    $("#summary").classList.add("hidden");
    $("#shop").classList.add("hidden");
    $("#hintsLeft").textContent = "3";
    showRound();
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
      $("#pickleLine").textContent = "Grin intensifies. Still tiny eyes.";
    } else {
      fb.classList.add("bad");
      fb.textContent = `Nope. It was ${r.title}.`;
      $("#pickleLine").textContent = "Grin stays. Dignity leaves.";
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

  function finish() {
    $("#game").classList.add("hidden");
    $("#summary").classList.remove("hidden");
    const pissed = game.score < 5;
    $("#summaryTitle").textContent = pissed ? "Under 5/10 — pickle got pissed in the face" : "Game complete";
    $("#summaryText").textContent = `You scored ${game.score}/10. Pickle slices banked this life: ${state.slices}. Hints leftover: ${game.hints}.`;
    if (pissed) {
      $("#pissedSplash").classList.remove("hidden");
      $("#pickleLine").textContent = "LESS THAN FIVE. FACIAL. As specified.";
    } else {
      $("#pissedSplash").classList.add("hidden");
      $("#pickleLine").textContent = "Pickle remains un-pissed. For now.";
    }
  }

  function rollOutfit() {
    if (state.slices < 4) return alert("Need 4 pickle slices.");
    state.slices -= 4;
    const outfit = {
      id: "o" + Date.now(),
      top: tops[Math.floor(Math.random() * tops.length)],
      body: bodies[Math.floor(Math.random() * bodies.length)],
      shoes: shoes[Math.floor(Math.random() * shoes.length)],
      color: vibes[Math.floor(Math.random() * vibes.length)],
    };
    state.outfits.unshift(outfit);
    state.equipped = outfit.id;
    setSlices();
    paintOutfit();
    save();
    renderShop();
  }

  function renderShop() {
    const grid = $("#ownedOutfits");
    grid.innerHTML = "";
    if (!state.outfits.length) {
      grid.innerHTML = "<p class='muted'>No random fits yet. Roll one.</p>";
      return;
    }
    for (const o of state.outfits) {
      const d = document.createElement("div");
      d.className = "outfit-card" + (state.equipped === o.id ? " equipped" : "");
      d.innerHTML = `<div class="swatch" style="background:${o.color}"></div><strong>${o.top}</strong><div>${o.body}</div><div>${o.shoes}</div>`;
      d.onclick = () => { state.equipped = o.id; paintOutfit(); save(); renderShop(); };
      grid.appendChild(d);
    }
  }

  function showShop(show) {
    $("#shop").classList.toggle("hidden", !show);
    if (show) renderShop();
  }

  $("#startBtn").onclick = startGame;
  $("#againBtn").onclick = startGame;
  $("#nextBtn").onclick = next;
  $("#hintBtn").onclick = useHint;
  $("#shopBtn").onclick = () => showShop(true);
  $("#toShop").onclick = () => showShop(true);
  $("#rollOutfit").onclick = rollOutfit;
  $("#equipBase").onclick = () => {
    state.equipped = null;
    $("#pissedSplash").classList.add("hidden");
    paintOutfit();
    save();
    renderShop();
  };

  setSlices();
  paintOutfit();
})();
