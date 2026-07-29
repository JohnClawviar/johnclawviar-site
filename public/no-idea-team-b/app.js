(() => {
  const bank = [
    { t: "The Matrix", d: "Man discovers his open-plan office is a group project run by robots in goo.", chaos: "Man discovers spreadsheet has kung fu DLC." },
    { t: "Titanic", d: "Rich door logistics fail during an ice-related boat argument. Violin refuses to read the room.", chaos: "Cold water customer complaint escalates." },
    { t: "Inception", d: "Architecture student does crime in other people's naps. Top won't commit.", chaos: "Folder inside folder inside headache." },
    { t: "Shrek", d: "Green landlord wants swamp alone time. Onion metaphors and a donkey HR issue.", chaos: "Somebody once told me about zoning." },
    { t: "Jurassic Park", d: "Billionaire builds lizard theme park. Scientists: don't. DNA: do.", chaos: "Chickens, but historically inaccurate and hungry." },
    { t: "Home Alone", d: "Child becomes home defense contractor after airport inventory error.", chaos: "Pizza boy meets feudal Japan traps." },
    { t: "Frozen", d: "Ice sister leaves town. Other sister starts a road trip with a talking snow sidequest.", chaos: "Weather app becomes monarchy." },
    { t: "Get Out", d: "Meet the parents but the teacup is doing crimes and the basement has a timeshare.", chaos: "Sunken Airbnb review." },
    { t: "Mad Max: Fury Road", d: "The plot is a chase scene wearing sand. Guitar is on fire for morale.", chaos: "V8 therapy with war boys." },
    { t: "Coco", d: "Boy borrows a guitar and accidentally files a travel visa to Skeleton Fest.", chaos: "Marigold Wi-Fi password is family." },
    { t: "The Dark Knight", d: "Cosplay bat vs chaos clown. Ferry becomes a trolley problem with better lighting.", chaos: "Pencil trick is the onboarding." },
    { t: "La La Land", d: "Two pretty career crises dance until the ending chooses violence emotionally.", chaos: "Jazz vs practicality cage match." },
    { t: "Spider-Man: No Way Home", d: "Identity leak + wizard door glitch = three spider customer support agents.", chaos: "Multiverse group chat goes unread." },
    { t: "Ratatouille", d: "Rat does kitchen middle management through a hairless chef puppet.", chaos: "Health inspection has ears." },
    { t: "Avengers: Endgame", d: "Depressed demigods commit time theft because purple man finished the jewelry set.", chaos: "Dusty sequel with homework." },
    { t: "Finding Nemo", d: "Anxious dad and short-term-memory wingman do ocean customer support.", chaos: "P. Sherman, 42 Wallaby Way, etc." },
  ];
  const titles = bank.map((x) => x.t);
  const fakeChaos = ["Dinner with Wi-Fi", "Tax Form: The Movie", "Elevator Pitch 2", "Left Sock Odyssey", "PDF of Feelings", "Slightly Damp Sequel"];

  const $ = (s) => document.querySelector(s);
  let mode = "normal";
  let run = null;

  function shuffle(a) {
    const x = [...a];
    for (let i = x.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [x[i], x[j]] = [x[j], x[i]];
    }
    return x;
  }

  function setMode(m) {
    mode = m;
    document.querySelectorAll(".pill").forEach((p) => p.classList.toggle("active", p.dataset.mode === m));
    $("#modeTag").textContent = m;
    $("#modeTag").classList.toggle("chaos", m === "chaos");
    $("#aiLine").textContent = m === "chaos"
      ? "Chaos mode: options gaslight you. Descriptions get worse. I get happier."
      : "Normal confusing: still rude, slightly fairer.";
  }

  function optionsFor(ans) {
    if (mode === "chaos") {
      const wrongMovies = shuffle(titles.filter((t) => t !== ans)).slice(0, 2);
      const junk = shuffle(fakeChaos).slice(0, 1);
      return shuffle([ans, ...wrongMovies, ...junk]);
    }
    return shuffle([ans, ...shuffle(titles.filter((t) => t !== ans)).slice(0, 3)]);
  }

  function start() {
    run = {
      q: shuffle(bank).slice(0, 8),
      i: 0,
      points: 0,
      streak: 0,
      locked: false,
    };
    $("#play").classList.remove("hidden");
    $("#done").classList.add("hidden");
    $("#whyBox").classList.add("hidden");
    show();
  }

  function show() {
    const item = run.q[run.i];
    run.locked = false;
    $("#progress").textContent = `${run.i + 1} / ${run.q.length}`;
    $("#points").textContent = String(run.points);
    $("#streak").textContent = String(run.streak);
    $("#desc").textContent = mode === "chaos" ? item.chaos : item.d;
    $("#fb").classList.add("hidden");
    $("#next").classList.add("hidden");
    const box = $("#opts");
    box.innerHTML = "";
    for (const t of optionsFor(item.t)) {
      const b = document.createElement("button");
      b.className = "opt";
      b.type = "button";
      b.textContent = t;
      b.onclick = () => pick(t);
      box.appendChild(b);
    }
  }

  function celebrate() {
    const frame = $("#aiFrame");
    frame.classList.remove("celebrate");
    void frame.offsetWidth;
    frame.classList.add("celebrate");
    const overlay = $("#celebrate");
    overlay.classList.remove("hidden");
    setTimeout(() => overlay.classList.add("hidden"), 850);
    $("#aiLine").textContent = shuffle([
      "YES. Animation protocol engaged.",
      "I understood that sentence and so did you. Terrifying.",
      "Confetti for decoding garbage.",
      "That description was a hate crime and you still got it.",
    ])[0];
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
      const gain = 10 + Math.min(run.streak, 5) * 2 + (mode === "chaos" ? 5 : 0);
      run.points += gain;
      fb.classList.add("ok");
      fb.textContent = `Correct (+${gain}). The terrible description did make sense. That's the horror.`;
      celebrate();
    } else {
      run.streak = 0;
      fb.classList.add("no");
      fb.textContent = `Nah — ${item.t}. Re-read the crime scene.`;
      $("#aiLine").textContent = "No dance. Only disappointment.";
    }
    $("#points").textContent = String(run.points);
    $("#streak").textContent = String(run.streak);
    $("#next").classList.remove("hidden");
  }

  function next() {
    if (run.i >= run.q.length - 1) {
      $("#play").classList.add("hidden");
      $("#done").classList.remove("hidden");
      $("#doneText").textContent = `Mode: ${mode}. Points: ${run.points}. You survived ${run.q.length} bad sentences.`;
      return;
    }
    run.i += 1;
    show();
  }

  document.querySelectorAll(".pill").forEach((p) => p.addEventListener("click", () => setMode(p.dataset.mode)));
  $("#start").onclick = start;
  $("#again").onclick = start;
  $("#next").onclick = next;
  $("#why").onclick = () => $("#whyBox").classList.toggle("hidden");
  setMode("normal");
})();
