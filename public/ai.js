"use strict";
/* AI Lab prototype: every tool is rule-based on the labelled sample lesson
   or on text the visitor types. No live AI model, upload, dubbing or
   payment runs here; production services are named in each card. */
const AI_SEG = () => sampleLesson.segments;
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const weakSegs = () => AI_SEG().map((s, i) => ({ s, i })).filter((x) => !mastery[x.i]);
let aiLevel = "simple", cardFlip = {}, approvedQ = {};
function aiLab() {
  round = null;
  stage(`<button class="link" onclick="studio()">← Creator Studio</button><div class="panel">
  <div class="kicker">AI Lab · Honest prototype</div><h2>AI tools that save teachers time and make students understand.</h2>
  <p>All 17 tools below work now on the <b>labelled sample lesson</b> or text you type, using transparent rules. No live AI model runs in this page yet — each card names the production service that would power it.</p>
  ${uploadedURL ? `<div class="box"><b>Note:</b> you uploaded <b>${esc(uploadedName)}</b> — these prototype tools still run on the labelled sample lesson, not on your video, because live transcription is a production service. In production every tool below runs on your own transcript. <span dir="rtl" lang="ar">الأدوات التجريبية دي شغالة على الدرس النموذجي مش على فيديوك، لأن التفريغ الصوتي المباشر خدمة إنتاج؛ في النسخة الكاملة كل أداة هتشتغل على نص درسك.</span></div>` : ""}
  <div class="actions"><button class="primary" onclick="document.querySelector('#ai-student').scrollIntoView({behavior:'smooth'})">For students</button><button class="outline" onclick="document.querySelector('#ai-teacher').scrollIntoView({behavior:'smooth'})">For teachers</button></div>
  <h3 id="ai-student">For students — understand faster, waste nothing</h3>
  ${assistantCard()}${summaryCard()}${planCard()}${homeworkCard()}${photoCard()}${translateCard()}${nextCard()}${spacedCard()}${groupsCard()}${certCard()}
  <h3 id="ai-teacher">For teachers — no editor, no exam writing, no pile of questions</h3>
  ${editCard()}${conceptCard()}${examCard()}${analyticsCard()}${similarityCard()}${rightsCard()}
  </div>`);
  drawAnalytics();
}
const TOOL_META = {"1 · Ask the lesson assistant": ["For students", "Stuck on a point? Get the answer plus the teacher's exact clip, instantly."], "2 · Summary, mind map &amp; flashcards": ["For students", "Revise the whole lesson in minutes, at your level."], "3 · Personal study plan": ["For students", "Know exactly what to study each day before your exam."], "4 · Voice / written homework correction": ["For students", "Homework corrected with your weak point named — not just a mark."], "5 · Step-by-step photo correction": ["For students", "See the first wrong step in your working, not only the final answer."], "6 · Translation &amp; dubbing": ["For students", "Learn in your language with dubbed captions."], "7 · Next lesson recommendation": ["For students", "Always know the right next lesson for your level."], "8 · Spaced repetition": ["For students", "Review at the right time so you don't forget."], "9 · Smart study groups": ["For students", "Study with students stuck on the same point as you."], "10 · Certificate &amp; learning path": ["For students", "Proof you mastered every point, and a clear path ahead."], "11 · Full auto-edit pipeline": ["For teachers", "No montage editor to hire — your video is cut, captioned, and chaptered."], "12 · Transcript → concept map &amp; prerequisites": ["For teachers", "Students who miss a point are routed back to what it depends on."], "13 · Exam levels, alternatives &amp; teacher approval": ["For teachers", "Exams built from your video; you approve every question."], "14 · Teacher analytics": ["For teachers", "See the exact minute your class fails — fix only that."], "15 · Cheating &amp; similarity detection": ["For teachers", "Copied answers flagged for your review."], "16–17 · Rights fingerprint &amp; unique questions per student": ["For teachers", "Your content protected, and every student gets different numbers."]};
const card = (t, prod, body) => { const m = TOOL_META[t] || ["", ""]; return `<div class="box"><span class="aud">${m[0]}</span> <b>${t}</b><p class="benefit">${m[1]}</p><small>Production: ${prod}</small>${body}</div>`; };
function assistantCard() {
  return card("1 · Ask the lesson assistant", "Bedrock grounded in transcript", `
  <p>Ask about the sample lesson. It answers only from the transcript points and jumps you to the exact clip.</p>
  <p><input id="askq" style="width:70%" placeholder="e.g. why does range stop before 5?"> <button class="primary" onclick="askLesson()">Ask</button></p>
  <div id="askout"></div>`);
}
function askLesson() {
  const q = document.querySelector("#askq").value.toLowerCase();
  const words = q.split(/\W+/).filter((w) => w.length > 3);
  let best = 0, score = -1;
  AI_SEG().forEach((s, i) => { const hay = (s.name + " " + s.point + " " + s.explain).toLowerCase(); const sc = words.filter((w) => hay.includes(w)).length; if (sc > score) { score = sc; best = i; } });
  const s = AI_SEG()[best];
  document.querySelector("#askout").innerHTML = `<div class="box good"><b>${esc(s.name)} · ${fmt(s.t)}</b><p>${esc(s.explain)}</p><button class="outline" onclick="studio();setTimeout(()=>seekSegment(${best}),50)">▶ Jump to this clip</button></div>`;
}
function summaryCard() {
  return card("2 · Summary, mind map &amp; flashcards", "Bedrock + Polly", `
  <div class="actions"><button class="outline" onclick="setLevel('simple')">Simplified version</button><button class="outline" onclick="setLevel('advanced')">Advanced version</button></div>
  <div id="summaryout">${summaryHTML()}</div>
  <p><b>Flashcards</b> — tap to flip:</p><div class="split">${AI_SEG().map((s, i) => `<button class="line" onclick="flipCard(${i})">${cardFlip[i] ? esc(s.point) : "❓ " + esc(s.name)}</button>`).join("")}</div>`);
}
function summaryHTML() {
  const adv = aiLevel === "advanced";
  return `<p><b>${adv ? "Advanced" : "Simplified"} summary:</b> ${AI_SEG().map((s) => esc(adv ? s.point + " (" + s.explain + ")" : s.point)).join(" ")}</p>
  <p><b>Mind map:</b> Loops → ${AI_SEG().map((s) => esc(s.name)).join(" → ")}</p>`;
}
function setLevel(l) { aiLevel = l; document.querySelector("#summaryout").innerHTML = summaryHTML(); }
function flipCard(i) { cardFlip[i] = !cardFlip[i]; aiLab(); }
function planCard() {
  const d = new Date(Date.now() + 7 * 864e5).toISOString().slice(0, 10);
  return card("3 · Personal study plan", "Mistake history + calendar", `
  <p>Built from your unmastered points (${weakSegs().length} of ${AI_SEG().length}) and your exam date.</p>
  <p>Exam date <input type="date" id="examdate" value="${d}"> <button class="primary" onclick="makePlan()">Build my plan</button></p><div id="planout"></div>`);
}
function makePlan() {
  const days = Math.max(1, Math.round((new Date(document.querySelector("#examdate").value) - Date.now()) / 864e5));
  const weak = weakSegs().length ? weakSegs() : AI_SEG().map((s, i) => ({ s, i }));
  const rows = weak.map((x, k) => `<div class="log">Day ${1 + Math.floor(k * days / weak.length)} · Re-watch ${esc(x.s.name)} (${fmt(x.s.t)}) → 5 practice questions → retry exam point</div>`).join("");
  document.querySelector("#planout").innerHTML = rows + `<div class="log">Day ${days} · Full mock exam + only the points you missed before</div>`;
}
function homeworkCard() {
  return card("4 · Voice / written homework correction", "Transcribe + Bedrock", `
  <p>Type (or dictate) your answer. Rules check it against the lesson points and name your weak point.</p>
  <p><textarea id="hw" rows="3" style="width:100%" placeholder="e.g. range(5) gives 1 to 5 and total starts inside the loop"></textarea></p>
  <div class="actions"><button class="primary" onclick="checkHomework()">Correct my answer</button><button class="outline" onclick="dictate()">🎙 Dictate</button></div><div id="hwout"></div>`);
}
function dictate() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) { document.querySelector("#hwout").innerHTML = `<p>Voice input is not available in this browser — type instead. Production uses Amazon Transcribe.</p>`; return; }
  const r = new SR(); r.lang = "en-US";
  r.onresult = (e) => { document.querySelector("#hw").value = e.results[0][0].transcript; };
  r.start();
}
function checkHomework() {
  const t = document.querySelector("#hw").value.toLowerCase();
  const traps = [
    [/1\s*(to|-|,)\s*5|includes 5|up to 5/, 1, "range(5) stops before 5: 0,1,2,3,4."],
    [/total.*inside|inside.*total|reset/, 2, "total = 0 goes before the loop, or it resets every pass."],
    [/while.*(forever|never stops|no condition)/, 3, "A while loop needs a changing value that reaches the stop condition."],
    [/copy|paste/, 0, "A loop replaces copying lines — it repeats one block per item."],
  ];
  const hit = traps.find(([re]) => re.test(t));
  document.querySelector("#hwout").innerHTML = hit
    ? `<div class="box bad"><b>Weak point: ${esc(AI_SEG()[hit[1]].name)}</b><p>${hit[2]}</p><button class="outline" onclick="studio();setTimeout(()=>seekSegment(${hit[1]}),50)">▶ Review clip ${fmt(AI_SEG()[hit[1]].t)}</button></div>`
    : `<div class="box good"><b>No known trap found in your answer.</b><p>Production AI would grade meaning, not just trap patterns.</p></div>`;
}
function photoCard() {
  return card("5 · Step-by-step photo correction", "Textract + Bedrock vision", `
  <p>Upload a photo of your working (stays in this tab) and type your steps, one per line. We flag the first wrong step, not just the result.</p>
  <p><input type="file" accept="image/*" onchange="photoPrev(this)"></p><div id="photoout"></div>
  <p><textarea id="steps" rows="4" style="width:100%">total = 0
for x in range(5):
total = x
print(total)</textarea></p>
  <button class="primary" onclick="checkSteps()">Find my wrong step</button><div id="stepsout"></div>`);
}
function photoPrev(input) {
  const f = input.files[0]; if (!f) return;
  document.querySelector("#photoout").innerHTML = `<img src="${URL.createObjectURL(f)}" style="max-width:100%;border-radius:14px" alt="Your working">`;
}
function checkSteps() {
  const lines = document.querySelector("#steps").value.split("\n");
  const bad = lines.findIndex((l) => /^\s*total\s*=\s*x\s*$/.test(l));
  document.querySelector("#stepsout").innerHTML = bad >= 0
    ? `<div class="box bad"><b>Step ${bad + 1} is wrong:</b> <code>${esc(lines[bad])}</code> replaces the total instead of adding. Use <code>total += x</code> (accumulator pattern, ${fmt(AI_SEG()[2].t)}).</div>`
    : `<div class="box good"><b>Steps look consistent.</b> Production vision AI reads the photo itself.</div>`;
}
const LANGS = { ar: ["Arabic", "حلقة التكرار تعيد تنفيذ الكود لكل عنصر، و range(5) يعطي من 0 إلى 4."], es: ["Spanish", "Un bucle repite un bloque por cada elemento; range(5) da 0 a 4."], fr: ["French", "Une boucle répète un bloc pour chaque élément ; range(5) donne 0 à 4."], ru: ["Russian", "Цикл повторяет блок для каждого элемента; range(5) даёт от 0 до 4."] };
function translateCard() {
  return card("6 · Translation &amp; dubbing", "Translate + Polly dubbing", `
  <p>Sample dubbed caption line (pre-translated sample, spoken by your browser voice):</p>
  <p><select id="dubbg">${Object.entries(LANGS).map(([k, v]) => `<option value="${k}">${v[0]}</option>`).join("")}</select>
  <button class="primary" onclick="playDub()">▶ Play dubbed line</button></p><div id="dubout"></div>`);
}
function playDub() {
  const [name, text] = LANGS[document.querySelector("#dubbg").value];
  document.querySelector("#dubout").innerHTML = `<div class="box good"><b>${name} captions:</b> ${esc(text)}</div>`;
  try { const u = new SpeechSynthesisUtterance(text); u.lang = document.querySelector("#dubbg").value; speechSynthesis.speak(u); } catch (e) {}
}
function nextCard() {
  const weak = weakSegs()[0];
  const rec = weak ? `Re-watch “${weak.s.name}” then retry its exam point` : "Next lesson: Nested loops &amp; lists (you mastered this one)";
  return card("7 · Next lesson recommendation", "Mastery graph", `<p><b>Recommended for you:</b> ${rec}.</p><p><small>Updates live from your mastery state in Creator Studio.</small></p>`);
}
function spacedCard() {
  const rows = AI_SEG().map((s, i) => { const base = mastery[i] ? [1, 3, 7, 16] : [0, 1, 3, 7]; return `<div class="log">${esc(s.name)} · review in ${base.join(", ")} days ${mastery[i] ? "(mastered — longer gaps)" : "(weak — sooner)"}</div>`; }).join("");
  return card("8 · Spaced repetition", "Forgetting-curve scheduler", rows);
}
function groupsCard() {
  const weak = weakSegs()[0];
  return card("9 · Smart study groups", "Same-weakness matching", `
  <p>Students stuck on the same point study together. Sample group (labelled sample members):</p>
  <div class="log">“${weak ? esc(weak.s.name) : "Loops mastery"}” circle · 6 sample students · shared clip ${weak ? fmt(weak.s.t) : "0:00"} · daily 5-question challenge</div>
  <button class="outline" onclick="this.textContent='✓ Joined (prototype — no account created)'">Join this group</button>`);
}
function certCard() {
  const done = Object.keys(mastery).length, total = AI_SEG().length;
  return card("10 · Certificate &amp; learning path", "Verifiable credential", `
  <p><b>Path:</b> Python basics → Loops ${done}/${total} mastered → Lists → Functions → Mini project</p>
  ${done === total ? `<div class="box good" style="text-align:center"><div class="kicker">Certificate of mastery</div><h3>${esc(sampleLesson.title)}</h3><p>All ${total} points mastered in the MistakeDNA loop.</p><button class="outline" onclick="window.print()">Print / save PDF</button></div>`
    : `<p>Master all ${total} points in the exam loop to unlock your certificate (${done}/${total} so far).</p><button class="primary" onclick="studio()">Continue the loop →</button>`}`);
}
function editCard() {
  return card("11 · Full auto-edit pipeline", "MediaConvert + Transcribe + Bedrock", `
  <p>Silence threshold <input type="range" id="sil" min="20" max="80" value="45" oninput="editPlan()"> <span id="silv"></span></p><div id="editout"></div>`);
}
function editPlan() {
  const v = +document.querySelector("#sil").value;
  document.querySelector("#silv").textContent = "-" + v + " dB";
  const cuts = Math.round(v / 6), saved = Math.round(360 * v / 300);
  document.querySelector("#editout").innerHTML = `<div class="log">Cut ${cuts} silences/repeats · save ~${saved}s · loudness -14 LUFS · denoise</div><div class="log">Chapters + titles from transcript · Arabic/English captions · thumbnail + description drafted</div><div class="log">Creator approves the cut before publishing — nothing auto-publishes</div>`;
}
function conceptCard() {
  return card("12 · Transcript → concept map &amp; prerequisites", "Bedrock knowledge graph", `
  <p>${AI_SEG().map((s, i) => `<b>${esc(s.name)}</b> <small>(${fmt(s.t)}${i ? " · needs: " + esc(AI_SEG()[i - 1].name) : " · start here"})</small>`).join(" → ")}</p>
  <p><small>A student weak on a later point is routed back to its prerequisite clip first.</small></p>`);
}
function examCard() {
  return card("13 · Exam levels, alternatives &amp; teacher approval", "Bedrock question bank", `
  ${AI_SEG().map((s, i) => `<div class="log"><b>${esc(s.name)}</b> · Easy: ${esc(s.retry)} · Standard: ${esc(s.q)} · Hard: explain why the wrong options fail
  <button class="outline" onclick="approveQ(${i},this)">${approvedQ[i] ? "✓ Approved" : "Approve for publish"}</button></div>`).join("")}
  <p><small>Nothing reaches students until the creator approves each question.</small></p>`);
}
function approveQ(i, btn) { approvedQ[i] = !approvedQ[i]; btn.textContent = approvedQ[i] ? "✓ Approved" : "Approve for publish"; }
function analyticsCard() {
  return card("14 · Teacher analytics", "Class mastery data", `
  <p>Sample class data (labelled sample): first-attempt success per point.</p>
  <canvas id="analytics" width="640" height="220" style="width:100%"></canvas>
  <p><b>Most-failed point:</b> Accumulator pattern — suggestion: re-record 2:48–3:20 with a running-total visual. Biggest drop-off: 4:10 (while loop).</p>`);
}
function drawAnalytics() {
  const c = document.querySelector("#analytics"); if (!c) return;
  const x = c.getContext("2d"), data = [88, 61, 42, 57];
  x.clearRect(0, 0, 640, 220); x.font = "15px sans-serif";
  data.forEach((v, i) => { const h = v * 1.6; x.fillStyle = v < 50 ? "#d64545" : "#7042e2"; x.fillRect(50 + i * 150, 190 - h, 80, h); x.fillStyle = "#221c39"; x.fillText(v + "%", 75 + i * 150, 180 - h); x.fillText(AI_SEG()[i].name.slice(0, 14), 40 + i * 150, 212); });
  editPlan();
}
function similarityCard() {
  return card("15 · Cheating &amp; similarity detection", "Answer fingerprinting", `
  <p>Paste two answers; word-overlap similarity is computed locally.</p>
  <p><textarea id="sim1" rows="2" style="width:100%">range stops before five so the values are zero one two three four</textarea></p>
  <p><textarea id="sim2" rows="2" style="width:100%">range stops before five, values zero one two three four</textarea></p>
  <button class="primary" onclick="checkSim()">Compare</button> <span id="simout"></span>`);
}
function checkSim() {
  const set = (id) => new Set(document.querySelector(id).value.toLowerCase().split(/\W+/).filter(Boolean));
  const a = set("#sim1"), b = set("#sim2");
  const inter = [...a].filter((w) => b.has(w)).length, union = new Set([...a, ...b]).size;
  const pct = union ? Math.round(100 * inter / union) : 0;
  document.querySelector("#simout").innerHTML = `<b>${pct}% similar</b> ${pct > 70 ? "— flag for teacher review" : pct > 40 ? "— watch" : "— looks independent"}`;
}
function rightsCard() {
  return card("16–17 · Rights fingerprint &amp; unique questions per student", "Content fingerprint + seeded variants", `
  <p><input type="file" id="fpfile" onchange="fingerprint(this)"> <span id="fpout">Hash computed locally (SHA-256) — production matches it against re-uploads.</span></p>
  <p>Student seed <input id="seed" value="student-42" style="width:130px"> <button class="outline" onclick="uniqueQ()">Generate my variant</button></p><div id="uqout"></div>`);
}
async function fingerprint(input) {
  const f = input.files[0]; if (!f) return;
  const buf = await crypto.subtle.digest("SHA-256", await f.arrayBuffer());
  const hex = [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
  document.querySelector("#fpout").innerHTML = `<b>Fingerprint:</b> <code>${hex.slice(0, 24)}…</code>`;
}
function uniqueQ() {
  const seed = document.querySelector("#seed").value;
  let h = 0; for (const ch of seed) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const n = 3 + (h % 7), start = h % 3;
  document.querySelector("#uqout").innerHTML = `<div class="box good"><b>Your unique variant (${esc(seed)}):</b> What does range(${start}, ${start + n}) produce? <small>Different numbers per student — copying a classmate's answer fails.</small></div>`;
}

if(location.hash==="#ai")window.addEventListener("load",()=>setTimeout(aiLab,50));
