(() => {
  const KEY = "noidea-team-b-v2";
  // huge variety, tiered by level difficulty
  const bank = {
    1: [
      { t: "Titanic", d: "Boat. Ice. Sad flute.", c: "Wet door argument." },
      { t: "Shrek", d: "Green guy, onion talk, donkey friend.", c: "Swamp HOA drama." },
      { t: "Finding Nemo", d: "Lost fish. Dad panics.", c: "Ocean missing poster." },
      { t: "Frozen", d: "Ice sister. Catchy song.", c: "Weather becomes monarchy." },
      { t: "Toy Story", d: "Toys are alive. Attic scary.", c: "Plastic existentialism." },
      { t: "Home Alone", d: "Kid vs burglars. Christmas house traps.", c: "Pizza and war crimes." },
    ],
    2: [
      { t: "The Matrix", d: "Office is fake. Sunglasses indoors. Pills.", c: "Spreadsheet has kung fu DLC." },
      { t: "Jurassic Park", d: "DNA theme park. Safety last.", c: "Hungry historical chickens." },
      { t: "Inception", d: "Dream crime. Spinning toy commitment issues.", c: "Folder inside headache." },
      { t: "The Dark Knight", d: "Bat cosplay vs clown chaos. Boat ethics.", c: "Pencil onboarding." },
      { t: "Get Out", d: "Meet parents. Teacup crimes.", c: "Sunken Airbnb." },
      { t: "Ratatouille", d: "Rat cooks via human puppet.", c: "Health inspection has ears." },
      { t: "Coco", d: "Guitar boy visits skeleton festival.", c: "Marigold visa issues." },
      { t: "La La Land", d: "Pretty careers dance until ending hurts.", c: "Jazz vs rent." },
    ],
    3: [
      { t: "Mad Max: Fury Road", d: "The plot is a chase wearing sand. Guitar is armed.", c: "V8 therapy with war boys." },
      { t: "Spider-Man: No Way Home", d: "Identity leak + wizard door glitch = three spiders.", c: "Multiverse group chat unread." },
      { t: "Avengers: Endgame", d: "Time theft because purple man finished jewelry set.", c: "Dusty sequel homework." },
      { t: "Parasite", d: "Basement family infiltrates rich house via smell politics.", c: "Scholar's rock is a weaponized metaphor." },
      { t: "Whiplash", d: "Drum teacher weaponizes tempo and emotional damage.", c: "Not quite my tempo, forever." },
      { t: "Arrival", d: "Linguist talks to ink aliens before time gets weird.", c: "Non-linear grammar homework." },
      { t: "Everything Everywhere All at Once", d: "Taxes, multiverse, hot dog hands, mother-daughter boss fight.", c: "IRS but make it cosmology." },
      { t: "The Grand Budapest Hotel", d: "Pink hotel, lobby boy, stolen painting, pastry conspiracy.", c: "Wes Anderson crime brunch." },
      { t: "No Country for Old Men", d: "Coin toss psychopath and a bag of money in Texas quiet.", c: "Cattle gun philosophy." },
      { t: "Blade Runner 2049", d: "Sad robot detective finds out origins are product design.", c: "Beige future, big hologram girlfriend." },
    ],
  };
  const junk = ["PDF of Feelings", "Elevator Pitch 3", "Tax Form: The Movie", "Left Sock Odyssey", "Slightly Damp Sequel", "Meeting That Could've Been An Email"];
  const levels = [
    { n: 1, name: "Warm-up nonsense", count: 4, diff: "easy" },
    { n: 2, name: "Getting rude", count: 4, diff: "medium" },
    { n: 3, name: "Why would you write it like that", count: 4, diff: "hard" },
  ];
  const socks = [
    { id: "stripe", label: "Stripe chaos", emoji: "🧦🧦" },
    { id: "argyle", label: "Argyle crimes", emoji: "🟪🧦" },
    { id: "neon", label: "Neon mismatch", emoji: "💚🩷" },
    { id: "duck", label: "Duck print", emoji: "🦆🧦" },
  ];
  const hats = [
    { id: "none", label: "No hat", emoji: "" },
    { id: "beanie", label: "Beanie", emoji: "🧢" },
    { id: "top", label: "Top hat", emoji: "🎩" },
    { id: "party", label: "Party cone", emoji: "🎉" },
  ];
  const glasses = [
    { id: "none", label: "No glasses", emoji: "" },
    { id: "round", label: "Round", emoji: "👓" },
    { id: "sun", label: "Shades", emoji: "🕶️" },
    { id: "heart", label: "Heart specs", emoji: "💗👓" },
  ];
  const shocked = [
    "WAIT you decoded that?!",
    "I'm shocked. Actually shocked.",
    "That description was garbage and you still got it.",
    "Surprised face activated.",
    "No way. NO way.",
  ];
  const angry = [
    "WRONG. Sock rage.",
    "I knitted disappointment today.",
    "That was not it. At all.",
    "Angry feet. Angry soul.",
    "Keep playing. I'm mad but employed.",
  ];

  const $ = (s) => document.querySelector(s);
  const state = load();
  let mode = "normal";
  let run = null;

  function load() {
    try {
      return Object.assign({ socks: "stripe", hat: "none", glasses: "none" }, JSON.parse(localStorage.getItem(KEY) || "{}"));
    } catch { return { socks: "stripe", hat: "none", glasses: "none" }; }
  }
  function save() { localStorage.setItem(KEY, JSON.stringify(state)); }

  function shuffle(a) {
    const x = [...a];
    for (let i = x.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [x[i], x[j]] = [x[j], x[i]];
    }
    return x;
  }
  function find(arr, id) { return arr.find((x) => x.id === id) || arr[0]; }

  function paintCosmetics() {
    $("#accHat").textContent = find(hats, state.hat).emoji || "";
    $("#accGlasses").textContent = find(glasses, state.glasses).emoji || "";
    $("#accSocks").textContent = find(socks, state.socks).emoji || "🧦";
  }

  function setMode(m) {
    mode = m;
    document.querySelectorAll(".pill").forEach((p) => p.classList.toggle("active", p.dataset.mode === m));
    $("#modeTag").textContent = m;
  }

  function allTitles() {
    return Object.values(bank).flat().map((x) => x.t);
  }

  function optionsFor(ans, level) {
    const pool = allTitles().filter((t) => t !== ans);
    if (mode === "chaos") {
      return shuffle([ans, ...shuffle(pool).slice(0, 2), ...shuffle(junk).slice(0, 1)]);
    }
    const nWrong = level >= 3 ? 3 : 3;
    return shuffle([ans, ...shuffle(pool).slice(0, nWrong)]);
  }

  function buildRun() {
    const qs = [];
    for (const lv of levels) {
      const pool = shuffle(bank[lv.n]);
      for (let i = 0; i < lv.count; i++) {
        const item = pool[i % pool.length];
        qs.push({ ...item, level: lv.n, levelName: lv.name, diff: lv.diff });
      }
    }
    return qs;
  }

  function start() {
    run = { q: buildRun(), i: 0, score: 0, streak: 0, locked: false };
    $("#play").classList.remove("hidden");
    $("#done").classList.add("hidden");
    $("#custom").classList.add("hidden");
    show();
  }

  function show() {
    const item = run.q[run.i];
    run.locked = false;
    $("#progress").textContent = `Q ${run.i + 1} / ${run.q.length}`;
    $("#levelNum").textContent = String(item.level);
    $("#levelName").textContent = item.levelName;
    $("#diffTag").textContent = item.diff;
    $("#score").textContent = String(run.score);
    $("#streak").textContent = String(run.streak);
    $("#desc").textContent = mode === "chaos" ? item.c : item.d;
    $("#fb").classList.add("hidden");
    $("#next").classList.add("hidden");
    $("#bubble").classList.add("hidden");
    const box = $("#opts");
    box.innerHTML = "";
    for (const t of optionsFor(item.t, item.level)) {
      const b = document.createElement("button");
      b.className = "opt";
      b.type = "button";
      b.textContent = t;
      b.onclick = () => pick(t);
      box.appendChild(b);
    }
  }

  function react(ok) {
    const frame = $("#charFrame");
    const bubble = $("#bubble");
    frame.classList.remove("fun", "angry");
    void frame.offsetWidth;
    if (ok) {
      frame.classList.add("fun");
      bubble.classList.remove("hidden", "angry");
      bubble.textContent = shuffle(shocked)[0];
      $("#charLine").textContent = "Fun animation done. Keep playing.";
    } else {
      frame.classList.add("angry");
      bubble.classList.remove("hidden");
      bubble.classList.add("angry");
      bubble.textContent = shuffle(angry)[0];
      $("#charLine").textContent = "Angry animation done. Keep playing anyway.";
    }
  }

  function pick(choice) {
    if (!run || run.locked) return;
    run.locked = true;
    const item = run.q[run.i];
    const ok = choice === item.t;
    [...$("#opts").children].forEach((b) => {
      b.disabled = true;
      if (b.textContent === item.t) b.classList.add("good");
      if (b.textContent === choice && !ok) b.classList.add("bad");
    });
    const fb = $("#fb");
    fb.classList.remove("hidden", "ok", "no");
    if (ok) {
      run.streak += 1;
      const gain = 8 + item.level * 4 + Math.min(run.streak, 4) + (mode === "chaos" ? 3 : 0);
      run.score += gain;
      fb.classList.add("ok");
      fb.textContent = `Correct (+${gain}). Level ${item.level} clear-ish.`;
    } else {
      run.streak = 0;
      fb.classList.add("no");
      fb.textContent = `Nope — ${item.t}. Animation incoming, then we continue.`;
    }
    $("#score").textContent = String(run.score);
    $("#streak").textContent = String(run.streak);
    react(ok);
    $("#next").classList.remove("hidden");
  }

  function next() {
    if (run.i >= run.q.length - 1) {
      $("#play").classList.add("hidden");
      $("#done").classList.remove("hidden");
      $("#doneText").textContent = `Mode: ${mode}. Final score ${run.score} across ${run.q.length} questions / 3 levels.`;
      return;
    }
    run.i += 1;
    show();
  }

  function renderCustom() {
    const mk = (root, arr, key) => {
      root.innerHTML = "";
      for (const item of arr) {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "chip" + (state[key] === item.id ? " active" : "");
        b.textContent = `${item.emoji ? item.emoji + " " : ""}${item.label}`;
        b.onclick = () => { state[key] = item.id; save(); paintCosmetics(); renderCustom(); };
        root.appendChild(b);
      }
    };
    mk($("#sockChoices"), socks, "socks");
    mk($("#hatChoices"), hats, "hat");
    mk($("#glassChoices"), glasses, "glasses");
  }

  document.querySelectorAll(".pill").forEach((p) => p.addEventListener("click", () => setMode(p.dataset.mode)));
  $("#start").onclick = start;
  $("#again").onclick = start;
  $("#next").onclick = next;
  $("#customize").onclick = () => {
    $("#custom").classList.toggle("hidden");
    renderCustom();
  };

  setMode("normal");
  paintCosmetics();
  renderCustom();
})();
