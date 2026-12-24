"use strict";
/* Creator Studio prototype. Honest scope: file stays in this browser tab,
   no upload to a server, no live AI editing/transcription yet. The sample
   lesson transcript, chapters and exam are labelled sample data; the
   pipeline shows the planned processing steps. */
const sampleLesson = {
  title: "Python loops in 6 minutes",
  creator: "Sample creator · Programming",
  price: 49,
  segments: [
    { t: 0, end: 74, name: "Why repeat code?", point: "A loop repeats a block instead of copying it.", explain: "Copying the same lines is slow and error-prone. A loop says: do this block again for each item.", q: "Why use a loop instead of copying lines?", options: ["It repeats a block for each item", "It makes code longer", "It deletes variables"], right: 0, retry: "A loop's job is to…", roptions: ["Repeat a block", "Rename the file", "Skip every line"], rright: 0 },
    { t: 74, end: 168, name: "for + range", point: "range(5) gives 0,1,2,3,4 — it stops before 5.", explain: "range starts at 0 and stops before the number you give it. range(5) is five values: 0 to 4.", q: "What does range(5) produce?", options: ["1,2,3,4,5", "0,1,2,3,4", "0,1,2,3,4,5"], right: 1, retry: "range(3) produces…", roptions: ["1,2,3", "0,1,2,3", "0,1,2"], rright: 2 },
    { t: 168, end: 262, name: "Accumulator pattern", point: "Start total at 0, add each value inside the loop.", explain: "Keep a running total: total = 0 first, then total += x on every pass. Starting inside the loop resets it.", q: "Where must total = 0 go?", options: ["Inside the loop", "Before the loop", "After printing"], right: 1, retry: "total += x means…", roptions: ["total = total + x", "total = x only", "Delete total"], rright: 0 },
    { t: 262, end: 360, name: "while + stop condition", point: "A while loop needs something that changes, or it never stops.", explain: "Every pass must move toward the stop condition, e.g. count += 1. Nothing changing means an infinite loop.", q: "What prevents an infinite while loop?", options: ["A bigger font", "The condition eventually becomes false", "More comments"], right: 1, retry: "count += 1 inside while True helps because…", roptions: ["It can reach the stop value", "It hides errors", "It speeds the CPU"], rright: 0 },
  ],
};
let studioRole = "student", uploadedURL = null, uploadedName = "", mastery = {}, examQueue = [], examPick = null, simTime = 0, simTimer = null;
const fmt = (s) => Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0");
function studio() {
  round = null;
  stage(`<button class="link" onclick="home()">← Home</button><div class="panel">
  <div class="kicker">Creator Studio · Prototype</div><h2>Upload a lesson. We build the learning loop.</h2>
  <p>For any creator — school teacher, programming instructor, language coach. One home instead of every teacher building their own platform.</p>
  <div class="actions" studioRole="tablist"><button class="primary" onclick="setRole('student')">I'm a student</button><button class="outline" onclick="setRole('teacher')">I'm a creator</button></div>
  <div id="rolebox"></div></div>`);
  setRole(studioRole);
}
function setRole(r) {
  studioRole = r;
  document.querySelector("#rolebox").innerHTML = r === "teacher" ? teacherHTML() : studentHTML();
  if (r === "teacher") calcRevenue();
}
function teacherHTML() {
  return `<div class="box"><b>1 · Upload only</b><p>Record however you like. In production, AI editing cuts silences and dead air, adds chapters/captions, and drafts the exam from the transcript. <b>Prototype honesty:</b> your file never leaves this tab and no AI processing runs yet — the steps below show the planned pipeline.</p>
  <p><input id="uptitle" placeholder="Lesson title" value="My lesson"> <select id="upcat"><option>Programming</option><option>Math</option><option>Languages</option><option>Science</option><option>Other</option></select> <input id="upprice" type="number" value="49" min="0" style="width:90px"> EGP / student (0 = free)</p>
  <p><input type="file" id="upfile" accept="video/*" onchange="onUpload(this)"></p><div id="upprev"></div><div id="pipeline"></div></div>
  <div class="box"><b>2 · Revenue split calculator</b>
  <p>Price <input id="rvprice" type="number" value="49" oninput="calcRevenue()" style="width:80px"> EGP · Students <input id="rvstudents" type="number" value="200" oninput="calcRevenue()" style="width:80px"></p>
  <p>Student service fee <input id="rvfee" type="range" min="0" max="20" value="5" oninput="calcRevenue()"> <span id="rvfeev"></span> · Platform share of creator revenue <input id="rvshare" type="range" min="0" max="40" value="20" oninput="calcRevenue()"> <span id="rvsharev"></span></p>
  <div id="rvout"></div><small>Illustrative split only — no payments are processed in this prototype.</small></div>`;
}
function calcRevenue() {
  const g = (id) => +document.querySelector(id).value || 0;
  const price = g("#rvprice"), n = g("#rvstudents"), fee = g("#rvfee"), share = g("#rvshare");
  document.querySelector("#rvfeev").textContent = fee + "%";
  document.querySelector("#rvsharev").textContent = share + "%";
  const gross = price * n, feeAmt = gross * fee / 100, platform = gross * share / 100 + feeAmt, creator = gross - gross * share / 100;
  document.querySelector("#rvout").innerHTML = `<div class="split"><div>Students pay<br><span class="big">${Math.round(gross + feeAmt).toLocaleString()} EGP</span></div><div>Creator keeps<br><span class="big">${Math.round(creator).toLocaleString()} EGP</span></div><div>Platform<br><span class="big">${Math.round(platform).toLocaleString()} EGP</span></div></div>`;
}
function onUpload(input) {
  const f = input.files[0]; if (!f) return;
  if (uploadedURL) URL.revokeObjectURL(uploadedURL);
  uploadedURL = URL.createObjectURL(f); uploadedName = f.name;
  document.querySelector("#upprev").innerHTML = `<p><b>${f.name}</b> · ${(f.size / 1048576).toFixed(1)} MB · preview stays on your device</p><video id="upvideo" src="${uploadedURL}" controls style="width:100%;border-radius:14px"></video>`;
  const steps = ["Detect silences & dead air → cut list", "Trim, loudness-normalise, captions", "Transcribe & split into timestamped points", "Draft exam mapped to each point", "Creator reviews → publish free or paid"];
  document.querySelector("#pipeline").innerHTML = steps.map((s, i) => `<div class="log" id="pipe${i}">○ ${s}</div>`).join("") + `<button class="primary" onclick="runPipeline()">Preview processing plan</button>`;
}
function runPipeline() {
  let i = 0;
  const tick = () => { if (i > 4) { document.querySelector("#pipeline").insertAdjacentHTML("beforeend", `<div class="box good"><b>Plan ready (prototype).</b> In production this runs on AWS media + transcription services and you approve the cut before students see it.</div><button class="outline" onclick="setRole('student')">See the student view →</button>`); return; }
    const el = document.querySelector("#pipe" + i); if (el) el.textContent = "✓ " + el.textContent.slice(2); i++; setTimeout(tick, 450); };
  tick();
}
function studentHTML() {
  return `<div class="box"><b>${sampleLesson.title}</b><p>${sampleLesson.creator} · Sample lesson with sample transcript · ${sampleLesson.price} EGP or free preview</p>
  ${uploadedURL ? `<video id="lessonvideo" src="${uploadedURL}" controls style="width:100%;border-radius:14px"></video><p><small>Your uploaded file (${uploadedName}) — chapter buttons seek it.</small></p>` : `<div class="simplayer"><div class="big" id="simclock">${fmt(simTime)} / ${fmt(360)}</div><p id="simpoint">Sample player — chapter buttons jump the timeline. Upload a video as a creator to seek a real file.</p><div class="track"><div id="simbar" style="width:${simTime / 3.6}%"></div></div></div>`}
  <div>${sampleLesson.segments.map((s, i) => `<button class="line" onclick="seekSegment(${i})"><span>${fmt(s.t)}</span> ${s.name} <b>${mastery[i] ? "✓ Mastered" : s.point}</b></button>`).join("")}</div>
  <div class="actions"><button class="primary" onclick="startExam()">Finish lesson → take the exam</button></div>
  <p><small>The exam is built from the points above. Miss one and you get a simple explanation plus this exact clip, then a retry — loop until every point is mastered.</small></p></div>`;
}
function seekSegment(i) {
  const s = sampleLesson.segments[i], v = document.querySelector("#lessonvideo") || document.querySelector("#upvideo");
  if (v) { v.currentTime = Math.min(s.t, (v.duration || s.t + 1) - 0.1); v.play().catch(() => {}); }
  simTime = s.t;
  const c = document.querySelector("#simclock"), b = document.querySelector("#simbar"), p = document.querySelector("#simpoint");
  if (c) c.textContent = fmt(simTime) + " / " + fmt(360);
  if (b) b.style.width = simTime / 3.6 + "%";
  if (p) p.textContent = "▶ " + fmt(s.t) + "–" + fmt(s.end) + " · " + s.name + ": " + s.point;
  window.scrollTo({ top: 0, behavior: "smooth" });
}
function startExam() {
  examQueue = sampleLesson.segments.map((s, i) => ({ i, retry: false })).filter((x) => !mastery[x.i]);
  if (!examQueue.length) return examDone();
  askExam();
}
function askExam() {
  const cur = examQueue[0], s = sampleLesson.segments[cur.i];
  examPick = null;
  stage(`<button class="link" onclick="studio()">← Lesson</button><div class="panel"><div class="kicker">Exam from the video · ${s.name} · ${fmt(s.t)}</div>
  <div class="track"><div style="width:${100 * Object.keys(mastery).length / sampleLesson.segments.length}%"></div></div>
  <h2>${cur.retry ? s.retry : s.q}</h2>
  <div class="answers">${(cur.retry ? s.roptions : s.options).map((o, j) => `<button class="answer" onclick="pickExam(${j})"><span>${"ABC"[j]}</span>${o}</button>`).join("")}</div>
  <div id="examfb"></div><button class="primary" id="examnext" disabled onclick="answerExam()">Check answer</button></div>`);
}
function pickExam(j) {
  examPick = j;
  document.querySelectorAll(".answer").forEach((b, i) => b.classList.toggle("active", i === j));
  document.querySelector("#examnext").disabled = false;
}
function answerExam() {
  const cur = examQueue[0], s = sampleLesson.segments[cur.i];
  const right = cur.retry ? s.rright : s.right;
  if (examPick === right) {
    mastery[cur.i] = true; examQueue.shift();
    if (!examQueue.length) return examDone();
    document.querySelector("#examfb").innerHTML = `<div class="box good"><b>Correct — ${s.name} mastered.</b></div>`;
    const n = document.querySelector("#examnext"); n.textContent = "Next point →"; n.onclick = askExam;
  } else {
    document.querySelector("#examfb").innerHTML = `<div class="box bad"><b>Not yet — here's the weak point: ${s.name}.</b><p>${s.explain}</p>
    <button class="outline" onclick="reviewClip(${cur.i})">▶ Replay the teacher's clip ${fmt(s.t)}–${fmt(s.end)}</button><div id="clipbox"></div></div>`;
    const n = document.querySelector("#examnext"); n.textContent = "I reviewed it — retry this point →";
    n.onclick = () => { examQueue[0] = { i: cur.i, retry: true }; askExam(); };
  }
}
function reviewClip(i) {
  const s = sampleLesson.segments[i];
  document.querySelector("#clipbox").innerHTML = uploadedURL
    ? `<video id="clipvideo" src="${uploadedURL}" controls style="width:100%;border-radius:14px;margin-top:10px"></video>`
    : `<p style="margin-top:10px">▶ Sample clip ${fmt(s.t)}–${fmt(s.end)} · “${s.point}”</p><div class="track"><div style="width:${100 * s.t / 360}%"></div></div>`;
  const v = document.querySelector("#clipvideo");
  if (v) { v.currentTime = Math.min(s.t, (v.duration || s.t + 1) - 0.1); v.play().catch(() => {}); }
}
function examDone() {
  stage(`<div class="panel"><div class="kicker">${sampleLesson.title}</div><h2>Every point mastered.</h2>
  <p>${sampleLesson.segments.map((s) => "✓ " + s.name).join("<br>")}</p>
  <div class="box"><b>How the loop worked</b><p>Watch → exam from the video points → wrong answer found the weak segment → simple explanation + the teacher's exact clip → retry → next point, until mastery.</p></div>
  <div class="actions"><button class="primary" onclick="studio()">Back to lesson</button><button class="outline" onclick="home()">MistakeDNA diagnostic</button></div></div>`);
}
