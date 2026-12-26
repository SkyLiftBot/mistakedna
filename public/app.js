"use strict";
const root = document.querySelector("#app"),
  pop = document.querySelector("#modal"),
  key = "mdna.history.v1";
let state = {},
  round = null,
  stored = true,
  historyRows = [];
try {
  historyRows = JSON.parse(localStorage.getItem(key) || "[]");
  if (!Array.isArray(historyRows)) throw Error();
} catch {
  historyRows = [];
  stored = false;
}
function save() {
  try {
    localStorage.setItem(key, JSON.stringify(historyRows));
    stored = true;
  } catch {
    stored = false;
  }
}
function show(html, counts) {
  pop.close();
  root.innerHTML = html;
  root.focus({ preventScroll: true });
  window.scrollTo(0, 0);
  if (counts) helix(counts);
}
function stage(html, counts) {
  html = html.replace("<h2>", "<h1>").replace("</h2>", "</h1>");
  show('<div class="stage">' + html + "</div>", counts);
}
function popup(content) {
  pop.innerHTML =
    content + '<button class="outline" onclick="pop.close()">Close</button>';
  pop.setAttribute("aria-label", pop.querySelector("h2").textContent);
  pop.showModal();
}
function privacy() {
  popup(
    "<h2>Your data stays here</h2><p>Answers are processed in this tab. Only the last 30 completed practice summaries are kept in this browser, when storage is available. Clear them in My progress. Closing or reloading ends an unfinished session.</p><p>No sign-in, advertising or analytics. A web host may log ordinary page requests.</p>",
  );
}
function icon(path) {
  return (
    '<svg width="24" height="24" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none" aria-hidden="true">' +
    path +
    "</svg>"
  );
}
const steps = [
  [
    "Find the pattern",
    "Answer five short questions. See which skills show up in your mistakes.",
    '<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6M6 11h2l2-4 2 6 2-3"/>',
  ],
  [
    "Test the theory",
    "Compare similar questions with one key difference to check what trips you up.",
    '<path d="M8 3h8M10 3v6L4 19q-1 2 2 2h12q3 0 2-2L14 9V3M8 13h8"/><circle cx="12" cy="17" r="1"/>',
  ],
  [
    "Practice and retest",
    "Work on one skill, then measure your progress with fresh questions.",
    '<path d="M3 18l7-7 4 4 7-9M14 6h7v7"/>',
  ],
];
const canvas =
  '<canvas width="1200" height="1040" tabindex="0" role="img" aria-label="Interactive DNA model. Drag horizontally or use left and right arrows to rotate."></canvas>';
const dot = (k) => '<span class="dot" style="--c:' + topics[k][1] + '"></span>';
function home() {
  round = null;
  state = {};
  show(
    `<section class="hero"><div class="wrap"><div><span class="tag">For teachers &amp; students</span>
 <h1>All teachers.<br>One platform. <em>Just give us the video.</em></h1>
 <p class="lead">No video editor to hire. No homework assistant. No chatbot to answer students. No programmer to build your own website. MistakeDNA is all of that in one platform — you give the video, and each student gets an assistant that walks with him until he truly understands.</p>
 <div class="note">No sign-up to look around &nbsp;·&nbsp; Any subject: math, programming, languages, science</div></div>
 <div class="art">${canvas}${[0, 1, 2].map((k) => `<button title="Open sample exam" class="pin p${k}" onclick="demo(${k})">${dot(k)}${topics[k][0]} <b>×${[6, 3, 2][k]}</b></button>`).join("")}</div></div></section>
 <section class="section wrap" id="paths"><h2>Start here — who are you? Everything flows in front of you.</h2><p class="lead">You always know where you are and what the next step is. Pick your path:</p>
 <div class="paths">
  <div class="path-card teacher"><span class="who">I'm a Teacher</span>
   <h3>Give us the video. We do the rest.</h3>
   <p class="promise">Instead of hiring a video editor, a homework assistant, and someone to answer students — and instead of paying a programmer to build your own platform — just give us the video. We replace all of them and save you those costs.</p>
   <ol class="steps3">
    <li><b>Upload your video only.</b> AI cuts the silence, adds captions and chapters.</li>
    <li><b>AI builds the exam from your video.</b> Edit, remove, or add questions — or ask the AI for more, your way.</li>
    <li><b>Publish free or paid.</b> Your AI assistant answers students, sends each one the exact clip for their weak point, and reviews their homework.</li>
   </ol>
   <p class="price-line"><b>You pay 0 upfront.</b> We only earn a percentage when a student pays for your course.</p>
   <button class="primary" onclick="studioRole='teacher';studio()">Start as a teacher →</button>
   <p class="acct"><b>Teacher account (production):</b> your courses, lectures, earnings, and students in one dashboard. <button class="link" disabled title="Accounts arrive with the production backend">Sign in — coming in production</button></p></div>
  <div class="path-card student"><span class="who">I'm a Student</span>
   <h3>An assistant that walks with you until you truly understand.</h3>
   <p class="promise">Your money never goes to waste: every mistake is reviewed in detail, with the teacher's exact clip, until you master the point.</p>
   <ol class="steps3">
    <li><b>Open your lectures.</b> Your courses and lessons are listed in one place.</li>
    <li><b>Watch, then take the exam</b> built from that exact video.</li>
    <li><b>Fix each weak point.</b> The assistant explains simply, replays the teacher's clip, connects the points together, and retests you until mastered.</li>
   </ol>
   <p class="price-line"><b>You only pay for paid courses.</b> Free lectures stay free.</p>
   <button class="primary" onclick="studioRole='student';studio()">Start as a student →</button>
   <p class="acct"><b>Student account (production):</b> your progress, homework, purchased courses, and assistant continuity across devices. <button class="link" disabled title="Accounts arrive with the production backend">Sign in — coming in production</button></p></div>
 </div></section>
 <section id="how" class="section wrap"><div class="row"><h2>Try the mistake diagnostic</h2><button class="link" onclick="sheet()">Enter exam answers →</button></div>
 <p class="lead">What if 12 wrong answers were one mistake repeated 12 times? Our diagnostic agent finds the pattern in about 60 seconds.</p>
 <div class="actions"><button class="primary" onclick="agentIntro()">Run Diagnostic Agent <i>→</i></button><button class="outline" onclick="begin()">Start challenge</button><button class="outline" onclick="demo()">Try demo</button></div>
 <div class="cards">${steps.map(([t, d, s], i) => `<div class="card"><span class="icon">${icon(s)}</span><strong>0${i + 1}</strong><h3>${t}</h3><p>${d}</p></div>`).join("")}</div></section>
 <section class="section wrap"><div class="row"><h2>AI tools working for you</h2><button class="link" onclick="aiLab()">Open all 17 AI tools →</button></div>
 <div class="cards">
  <div class="card"><span class="aud">For teachers</span><h3>AI editor</h3><p>Silence cuts, captions, chapters, thumbnail — no montage editor to pay. Something wrong in the edit? Talk to the AI editor and it fixes the plan.</p></div>
  <div class="card"><span class="aud">For teachers</span><h3>Exam builder</h3><p>Questions from your own video points. Edit, remove, add — or ask the AI for harder, easier, or more questions.</p></div>
  <div class="card"><span class="aud">For students</span><h3>Personal assistant</h3><p>Answers questions, reviews homework step by step, and brings the exact teacher clip for every weak point.</p></div>
  <div class="card"><span class="aud">For students</span><h3>Mistake review</h3><p>Every wrong answer explained in detail, points connected together, retest until mastered — proof your money worked.</p></div>
  <div class="card"><span class="aud">For teachers</span><h3>Class analytics</h3><p>See which minute students fail most, so you re-record only that part.</p></div>
  <div class="card"><span class="aud">For students</span><h3>Study plan &amp; flashcards</h3><p>A personal plan from your weak points, summaries, flashcards, and spaced repetition.</p></div>
 </div></section>
 <section class="section wrap" id="agent-showcase"><div class="row"><h2>Meet the Diagnostic Agent — built only for this platform</h2><button class="link" onclick="agentIntro()">Run the agent →</button></div>
 <p class="lead">Not a generic chatbot bolted on. A dedicated agent that works on every student's answers, live, and explains every decision it makes.</p>
 <div class="cards">
  <div class="card"><h3>👁 Observes every answer</h3><p>Each wrong option is traced to the exact calculation step it matches — evidence, not just counts.</p></div>
  <div class="card"><h3>🧠 4 live hypotheses</h3><p>Four skill hypotheses with confidence scores that move with every answer.</p></div>
  <div class="card"><h3>🎯 Plans its next question</h3><p>Chosen from its own uncertainty. Different students take different paths: unit-weak and sign-weak students measurably diverge in our tests.</p></div>
  <div class="card"><h3>🔬 Tests its own theory</h3><p>Simplified control questions remove the suspected step to isolate the real cause.</p></div>
  <div class="card"><h3>📏 Evidence threshold</h3><p>Practice is assigned only past ≥78% confidence with traced mistakes and a solved control — otherwise it says “mixed evidence”, never a forced diagnosis.</p></div>
  <div class="card"><h3>✅ Bounded &amp; tested</h3><p>Every session ends in ≤16 steps, every decision explained on screen, unit-tested with simulated students and 4,000 generated items.</p></div>
 </div>
 <p class="disclosure"><b>Honest framing:</b> a deterministic reasoning loop running in your browser — no live language model. <b>Your data stays yours:</b> no sign-up, answers stay in this browser tab, no analytics and no backend collecting student data today. Accounts and encrypted storage are production roadmap, not claimed today.</p></section>
 <section class="section wrap" id="pricing"><h2>Simple, honest pricing</h2>
 <div class="paths">
  <div class="path-card"><span class="who">Teachers</span><h3>0 upfront. Percentage only when you earn.</h3>
   <p>We take nothing from the teacher to start. The platform earns a percentage only when a student buys a paid course or lecture. Example: a 49 EGP lesson bought by 200 students — you keep about 7,840 EGP, the platform about 2,450 EGP including the student service fee. Try the calculator in Creator Studio.</p>
   <button class="outline" onclick="studioRole='teacher';studio()">See the revenue calculator →</button></div>
  <div class="path-card"><span class="who">Students</span><h3>Pay only for paid courses.</h3>
   <p>Free lectures are free. When you pay for a course, you get the edited lesson, the exam from the video, and an assistant that stays with you until you master every point — so your money is never thrown on the ground.</p>
   <button class="outline" onclick="studioRole='student';studio()">See your lectures →</button></div>
 </div>
 <p class="disclosure"><b>Prototype honesty:</b> this live demo is a working prototype. Uploaded files stay in your browser tab, no live AI editing, transcription, or payment runs yet, and sample lessons/students are labelled samples. Accounts are a definite part of the platform and the next production step with the backend — this evaluation build is intentionally open with no sign-up so judges, teachers, and students can try everything immediately. Production connects AWS media, transcription, and AI services behind the same steps.</p></section>`,
    [6, 3, 2, 1],
  );
}
document.addEventListener("keydown", (event) => {
  if (
    !round ||
    pop.open ||
    event.ctrlKey ||
    event.altKey ||
    event.metaKey ||
    event.repeat
  )
    return;
  const j = ["a", "b", "c", "d"].indexOf(event.key.toLowerCase());
  if (j !== -1 && !round.locked) {
    pick(j);
    document.querySelector("#next").focus();
  }
});
function how() {
  if (document.getElementById("how"))
    document.getElementById("how").scrollIntoView({ behavior: "smooth" });
  else
    popup(
      "<h2>How it works</h2>" +
        steps.map(([t, d]) => "<p><b>" + t + "</b><br>" + d + "</p>").join(""),
    );
}
let previousSeed = 0;
function begin(hard = false) {
  state = {
    mode: hard ? "Advanced challenge" : "Quick challenge",
    seed: 1 + ((previousSeed + Math.floor(Math.random() * 8)) % 9),
  };
  previousSeed = state.seed;
  const n = state.seed + (hard ? 80 : 0);
  quiz(
    state.mode,
    [0, 1, 2, 3, 0].map((k, i) => item(k, n + i * 3)),
    "initial",
  );
}
function demo(k = 0) {
  round = null;
  state = { mode: "Sample exam", rows: sample(), seed: 5 };
  report(k);
}
function review(rows) {
  return (
    "<details><summary>Review answers (" +
    rows.length +
    ")</summary>" +
    rows
      .map(
        (x, i) =>
          `<div class="log"><b>${i + 1}. ${x.q}</b><p>${x.ok ? "✓ Correct" : "✕ Incorrect"} · Selected answer: ${x.value}. ${x.clue ? "That matches " + x.clue + ". " : ""}${x.why}</p></div>`,
      )
      .join("") +
    "</details>"
  );
}
function sheet() {
  round = null;
  stage(`<button class="link" onclick="home()">← Home</button><div class="panel"><div class="kicker">Math · Worksheet A</div><h2>Enter exam answers</h2><p>Use this 20-question worksheet. Enter your choices here or paste a complete answer sheet below. Blank questions are skipped.</p>
 <button class="link" onclick="window.print()">Print worksheet →</button><form id="exam">${bank()
   .map(
     (x, i) =>
       `<div class="log"><b>${i + 1}. ${x.q}</b><div class="row"><small>${x.options.map((o, j) => "ABCD"[j] + " · " + o).join(" &nbsp; ")}</small><select aria-label="Answer ${i + 1}"><option value="">Skip</option>${["A", "B", "C", "D"].map((l) => "<option>" + l + "</option>").join("")}</select></div></div>`,
   )
   .join("")}
 <p><label for="paste">Or paste 20 letters (A–D)</label></p><input id="paste" autocomplete="off" placeholder="ABCD ABCD …"> <button class="link" type="button" onclick="fill()">Fill answers</button><p role="alert" id="issue"></p><button class="primary">Analyze answers →</button></form></div>`);
  document.querySelector("#exam").onsubmit = (e) => {
    e.preventDefault();
    if (document.querySelector("#paste").value && !fill()) return;
    let rows = [];
    const questions = bank();
    document.querySelectorAll("select").forEach((s, i) => {
      if (s.value)
        rows.push(
          mark(questions[i], questions[i].options[s.selectedIndex - 1]),
        );
    });
    if (!rows.length) return issue("Enter at least one answer.");
    state = { mode: "Worksheet A", rows, seed: 2 };
    report();
  };
}
function issue(msg) {
  document.querySelector("#issue").textContent = msg;
}
function fill() {
  const field = document.querySelector("#paste"),
    v = field.value.replace(/[\s,]/g, "").toUpperCase();
  if (!/^[ABCD]{20}$/.test(v)) {
    issue("Use exactly 20 letters from A to D.");
    return false;
  }
  document.querySelectorAll("select").forEach((s, i) => (s.value = v[i]));
  field.value = "";
  issue("20 answers entered. You can edit them above.");
  return true;
}
function quiz(label, items, kind) {
  round = { label, items, kind, rows: [], pick: null };
  ask();
}
function ask() {
  const { label, items, kind, rows } = round,
    i = rows.length,
    x = items[i];
  stage(`<div class="row"><button class="link" onclick="${kind === "initial" ? "home()" : "report(state.k)"}">← ${kind === "initial" ? "Home" : "Pattern map"}</button><small>${state.mode === "Sample exam" ? "Demo · " : ""}Question ${i + 1} of ${items.length}</small></div>
 <div class="panel"><div class="kicker">${label}</div><div class="track"><div style="width:${(100 * (i + 1)) / items.length}%"></div></div><h2>${x.q}</h2>
 <div class="answers">${x.options.map((o, j) => `<button class="answer" aria-pressed="false" onclick="pick(${j})"><span>${"ABCD"[j]}</span>${o}</button>`).join("")}</div>
 <div id="feedback" aria-live="polite"></div><div class="row"><small>${kind === "practice" ? "Practice · Feedback after each answer" : "Choose one answer · A–D"}</small><button class="primary" id="next" disabled onclick="advance()">${kind === "practice" ? "Check answer" : i === items.length - 1 ? "See results →" : "Next question →"}</button></div></div>`);
}
function pick(j) {
  if (!round || round.locked) return;
  round.pick = j;
  document.querySelectorAll(".answer").forEach((b, i) => {
    b.classList.toggle("active", i === j);
    b.setAttribute("aria-pressed", i === j);
  });
  document.querySelector("#next").disabled = false;
}
function advance() {
  const r = round;
  if (!r || r.pick === null) return;
  if (!r.locked) {
    const x = r.items[r.rows.length],
      res = mark(x, x.options[r.pick]);
    r.rows.push(res);
    if (r.kind === "practice") {
      r.locked = true;
      document.querySelectorAll(".answer").forEach((b) => (b.disabled = true));
      document.querySelector("#feedback").innerHTML =
        `<div class="box ${res.ok ? "good" : "bad"}"><b>${res.ok ? "Correct." : "Try this approach."}</b> ${res.why}</div>`;
      document.querySelector("#next").textContent =
        r.rows.length === r.items.length ? "Start retest →" : "Continue →";
      return;
    }
  }
  r.pick = null;
  r.locked = false;
  if (r.rows.length < r.items.length) return ask();
  round = null;
  if (r.kind === "initial") {
    state.rows = r.rows;
    report();
  }
  if (r.kind === "check") {
    state.check = r.rows;
    lesson();
  }
  if (r.kind === "practice") {
    state.practice = r.rows;
    quiz(
      "Retest",
      [12, 13].map((i) => item(state.k, state.base + i)),
      "retest",
    );
  }
  if (r.kind === "retest") {
    state.after = r.rows;
    finish();
  }
}
function report(k) {
  round = null;
  const rows = state.rows,
    counts = profile(rows),
    total = counts.reduce((a, b) => a + b, 0);
  if (k === undefined) k = counts.indexOf(Math.max(...counts));
  const scroll = window.scrollY,
    wasMap = !!document.querySelector(".map");
  state.k = k;
  const order = counts
    .map((n, i) => i)
    .filter((i) => counts[i])
    .sort((a, b) => counts[b] - counts[a]);
  stage(
    `<button class="link" onclick="home()">← Home</button><div class="panel"><div class="kicker">${state.mode} · ${rows.length - total}/${rows.length} correct</div>
 ${
   !total
     ? `<h2>Every answer was right.</h2><p>No missed questions to investigate. Try larger numbers in the advanced round.</p><button class="primary" onclick="begin(true)">Advanced challenge →</button>`
     : `<h2>${state.mode === "Sample exam" ? "Sample" : "Your"} mistake map</h2><p>${state.mode === "Sample exam" ? "Illustrative answers from Worksheet A. " : ""}${total} missed question${total === 1 ? "" : "s"} across ${order.length} skill${order.length === 1 ? "" : "s"}. Select a skill to investigate.</p>
 <div class="map"><div class="art">${canvas}</div><div>${order.map((i) => `<button aria-pressed="${i === k}" class="line ${i === k ? "active" : ""}" onclick="report(${i})">${dot(i)}${topics[i][0]} <b>${counts[i]} / ${total}</b></button>`).join("")}</div></div>
 <div class="box evidence"><strong>${topics[k][0]} · ${counts[k]} of ${total} mistakes</strong><p>${evidence(rows, k)} Try two pairs of questions to check the pattern.</p>
 <button class="primary" onclick="check()">Test this pattern →</button></div>`
 }
 ${review(rows)}<button class="link" onclick="begin()">Start a new challenge</button></div>`,
    total ? counts : null,
  );
  if (wasMap) {
    window.scrollTo(0, scroll);
    document.querySelector(".line.active")?.focus({ preventScroll: true });
  }
}
function check() {
  const k = state.k;
  state.base =
    (state.mode === "Advanced challenge" ? 110 : 24) +
    state.seed +
    16 * (state.attempt || 0);
  state.attempt = (state.attempt || 0) + 1;
  quiz("Pattern check", matched(k, state.base), "check");
}
function lesson() {
  const [simple, score, result] = checkResult(state.check),
    t = topics[state.k];
  stage(`<button class="link" onclick="report(state.k)">← Pattern map</button><div class="panel"><div class="kicker">${t[0]} · Pattern check</div><h2>${result}</h2>
 <div class="split"><div>Target questions<br><span class="big">${score}/2</span></div><div>Simplified<br><span class="big">${simple}/2</span></div></div>
 <p>${score === 2 ? "You solved both target problems. This check gives no evidence of a recurring difficulty." : simple === 2 && score === 0 ? "You solved both simplified problems but missed both target questions. This skill is worth practicing." : "This small sample cannot isolate the cause. Review the steps and try another check later."}</p>${review(state.check)}
 <div class="box"><b>${t[2]}</b><p>${t[3]}</p></div><button class="primary" onclick="practice()">Practice this skill →</button></div>`);
}
function practice() {
  quiz(
    topics[state.k][0] + " · Practice",
    [8, 9].map((i) => item(state.k, state.base + i)),
    "practice",
  );
}
function finish() {
  const before = checkResult(state.check)[1],
    after = state.after.filter((x) => x.ok).length,
    delta = (after - before) * 50;
  if (state.mode !== "Sample exam") {
    historyRows.unshift({ k: state.k, before, after, date: Date.now() });
    historyRows = historyRows.slice(0, 30);
    save();
  }
  stage(`<div class="panel"><div class="kicker">${state.mode} · ${topics[state.k][0]}</div><h2>${delta > 0 ? "Your score went up." : delta < 0 ? "Keep practicing." : "Your score held steady."}</h2>
 <div class="split"><div>Before practice<br><span class="big">${before}/2</span><div class="track"><div style="width:${before * 50}%"></div></div></div><div>After practice<br><span class="big">${after}/2</span><div class="track"><div style="background:#148568;width:${after * 50}%"></div></div></div></div>
 <p>Practice round · ${state.practice.filter((x) => x.ok).length}/2 correct</p><div class="box"><b>${delta > 0 ? "+" : ""}${delta} percentage points</b><p>Two target questions per round. This measures today’s attempt only. Try again later to check retention.</p></div>
 ${review(state.after)}<p>${state.mode === "Sample exam" ? "Demo results are excluded from My progress." : stored ? "Saved in My progress on this browser." : "Storage unavailable. Results last only in this tab."}</p>
 <div class="actions"><button class="primary" onclick="report(state.k)">Back to map</button><button class="outline" onclick="begin()">New challenge</button><button class="link" onclick="window.print()">Print results</button></div></div>`);
}
function records() {
  const list = historyRows.filter(
    (x) =>
      x &&
      Number.isInteger(x.k) &&
      topics[x.k] &&
      [0, 1, 2].includes(x.before) &&
      [0, 1, 2].includes(x.after) &&
      Number.isFinite(x.date),
  );
  popup(
    `<h2>My progress</h2><p>Completed retests on this browser. Sample exams are excluded.</p>${list.length ? list.map((x) => `<div class="log"><b>${topics[x.k][0]}</b> · ${x.before}/2 → ${x.after}/2<br><small>${new Date(x.date).toLocaleString("en-US")}</small></div>`).join("") + '<p><button class="link" onclick="clearLog()">Clear history</button></p>' : "<p>No completed retests yet.</p>"}`,
  );
}
function clearLog() {
  if (confirm("Remove all saved practice summaries on this browser?")) {
    historyRows = [];
    save();
    records();
  }
}
home();
