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
    `<section class="hero"><div class="wrap"><div><span class="tag">Math diagnostic</span>
 <h1>Every mistake<br>has a <em>pattern.</em></h1>
 <p class="lead">What if 12 wrong answers were one mistake repeated 12 times? You don't need to study harder. You need to know why you're wrong. Check the pattern with paired questions, then practice the skill you missed.</p>
 <div class="actions"><button class="primary" onclick="begin()">Start challenge <i>→</i></button><button class="outline" onclick="demo()">${icon('<circle cx="12" cy="12" r="9"/><path d="m10 8 6 4-6 4z" fill="currentColor" stroke="none"/>')} Try demo</button></div>
 <div class="note">5 questions &nbsp;·&nbsp; About 60 seconds &nbsp;·&nbsp; No sign-up</div></div>
 <div class="art">${canvas}${[0, 1, 2].map((k) => `<button title="Open sample exam" class="pin p${k}" onclick="demo(${k})">${dot(k)}${topics[k][0]} <b>×${[6, 3, 2][k]}</b></button>`).join("")}</div></div></section>
 <section id="how" class="section wrap"><div class="row"><h2>How it works</h2><button class="link" onclick="sheet()">Enter exam answers →</button></div>
 <div class="cards">${steps.map(([t, d, s], i) => `<div class="card"><span class="icon">${icon(s)}</span><strong>0${i + 1}</strong><h3>${t}</h3><p>${d}</p></div>`).join("")}</div></section>
 <section class="section wrap"><div class="row"><h2>One home for every teacher</h2><button class="link" onclick="studio()">Open Creator Studio →</button></div>
 <p class="lead">A teacher records and uploads one video. MistakeDNA plans the edit, builds an exam from the lesson points, finds each student's weak segment, replays that exact clip, and loops until mastery. Programming, math, languages — any course.</p>
 <div class="cards"><div class="card"><h3>Upload only</h3><p>Silences and dead air are marked for cutting, chapters and captions planned automatically.</p></div><div class="card"><h3>Exam from the video</h3><p>Questions map to timestamped lesson points, not a generic quiz.</p></div><div class="card"><h3>Fix the exact minute</h3><p>Wrong answer → simple explanation + the teacher's own clip for that point → retry until mastered.</p></div></div></section>`,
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
