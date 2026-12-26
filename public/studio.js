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
let uploadedMeta = { title: "My lesson", subject: "Other", price: 49 };
const escHtml = (x) => String(x).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
function ownNoticeHTML(){
  return `<div class="box"><b>Your video — chapters, questions &amp; captions come from YOUR lesson.</b>
  <p>In production, MistakeDNA transcribes <b>${escHtml(uploadedName)}</b> and generates its chapters, exam questions and captions from what you actually teach. This prototype has no live transcription yet, so nothing sample-made is shown over your video. The labelled sample lesson appears only when no file is uploaded.</p>
  <p dir="rtl" lang="ar"><b>فيديوك أنت — الفصول والأسئلة والترجمة هتيجي من درسك.</b> في النسخة الكاملة المنصة هتفرّغ فيديوك صوتيًا وتولّد الفصول وأسئلة الامتحان والترجمة من شرحك الحقيقي. النسخة التجريبية دي مفيهاش تفريغ صوتي مباشر لسه، فمش بنعرض أي محتوى نموذجي فوق فيديوك. الدرس النموذجي بيظهر بس لما مفيش ملف مرفوع.</p></div>`;
}
function captureMeta(){
  const t=document.querySelector("#uptitle"), c=document.querySelector("#upcat"), pr=document.querySelector("#upprice");
  if(t) uploadedMeta.title=t.value.trim()||"My lesson";
  if(c) uploadedMeta.subject=c.value;
  if(pr) uploadedMeta.price=Math.max(0,+pr.value||0);
}
function useSampleLesson(){
  if(uploadedURL) URL.revokeObjectURL(uploadedURL);
  uploadedURL=null; uploadedName="";
  editPlanItems=sampleEditPlan.slice();
  setRole("student");
}
const sampleEditPlan = ["Cut 7 silences and dead air (saves ~48s)", "Loudness-normalise to -14 LUFS and denoise", "Captions in Arabic and English", "4 chapters with titles from the transcript", "Thumbnail and description drafted from the lesson points"];
const ownEditPlan = ["Detect silences & dead air in your video → cut list for your approval", "Loudness-normalise and denoise your recording", "Captions in Arabic and English from your transcript (production)", "Chapters with titles from your transcript (production)", "Thumbnail and description drafted from your lesson points (production)"];
let editPlanItems = sampleEditPlan.slice();
let editorChat = [];
let examDraft = null;
function ensureExamDraft(){ if(!examDraft) examDraft = sampleLesson.segments.map((x,i)=>({q:x.q, point:x.name, t:x.t, sample:true})); return examDraft; }
const fmt = (s) => Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0");
function studio() {
  round = null;
  stage(`<button class="link" onclick="home()">← Home</button><div class="panel">
  <div class="kicker">Creator Studio · Prototype</div><h2>Teachers give the video. Students truly understand.</h2>
  <p><b>Teacher?</b> No editor, no homework assistant, no student-support chatbot, no programmer for your own website — all teachers share one platform here. Just give us the video: AI edits it, builds the exam, and assists your students. You pay 0 upfront; we earn a percentage only when a student pays. <b>Student?</b> Your lectures, exam, and personal assistant are below — follow the numbered steps, you will not get lost.</p>
  <div class="actions" role="tablist"><button class="primary" onclick="setRole('teacher')">I'm a Teacher</button><button class="outline" onclick="setRole('student')">I'm a Student</button></div>
  <div class="actions"><button class="outline" onclick="aiLab()">Open AI Lab — 17 AI tools →</button></div><div id="rolebox"></div>
  <p class="acct"><b>Accounts — coming in production:</b> teacher accounts hold courses, lectures, earnings, and students; student accounts hold progress, homework, purchased courses, and assistant continuity. This evaluation build is open with no sign-up so you can try everything now. <button class="link" disabled>Sign in — coming in production</button></p><p class="disclosure"><b>Prototype honesty:</b> files stay in this browser tab; no live AI editing, transcription, or payment runs yet; sample lesson and sample students are labelled. The steps show the real product flow.</p></div>`);
  setRole(studioRole);
}
function setRole(r) {
  studioRole = r;
  document.querySelector("#rolebox").innerHTML = r === "teacher" ? teacherHTML() : studentHTML();
  if (r === "teacher") { calcRevenue(); renderEditPlan(); renderExamDraft(); }
}
function teacherHTML() {
  ensureExamDraft();
  return `<p class="nextbar">You are here: <b>Teacher path</b> · Next: upload your video (step 1 of 4) — every step below is in order.</p><div class="guide">
  <div class="gstep"><b>1</b><div><strong>Upload your video only</strong><p>Record however you like. That is the one thing we ask from you.</p></div></div>
  <div class="gstep"><b>2</b><div><strong>AI edits it for you</strong><p>Silence cuts, captions, chapters, thumbnail — no editor to hire. Wrong in the montage? Talk to the AI editor below and it fixes the plan.</p></div></div>
  <div class="gstep"><b>3</b><div><strong>AI builds the exam from your video</strong><p>Questions appear from your lesson points. Edit, remove, add — or ask the AI for more questions your way.</p></div></div>
  <div class="gstep"><b>4</b><div><strong>Publish free or paid — you pay 0 upfront</strong><p>We take a percentage only when a student buys your paid course or lecture.</p></div></div></div>
  <div class="box"><b>Step 1 · Your video</b>
  <p><input id="uptitle" placeholder="Lesson title" value="${escHtml(uploadedMeta.title)}" oninput="captureMeta()" aria-label="Lesson title"> <select id="upcat" onchange="captureMeta()" aria-label="Category">${["Programming","Math","Accounting","Languages","Science","Other"].map(c=>`<option${c===uploadedMeta.subject?" selected":""}>${c}</option>`).join("")}</select> <input id="upprice" type="number" value="${uploadedMeta.price}" min="0" style="width:90px" oninput="captureMeta()" aria-label="Price"> EGP / student (0 = free)</p>
  <p><input type="file" id="upfile" accept="video/*" onchange="onUpload(this)"></p><div id="upprev">${uploadedURL?`<p><b>${escHtml(uploadedName)}</b> · preview stays on your device</p><video id="upvideo" src="${uploadedURL}" controls style="width:100%;border-radius:14px"></video>`:""}</div><div id="pipeline">${uploadedURL?ownNoticeHTML():""}</div>
  <small>Prototype: your file never leaves this tab and no AI processing runs yet — the plan below shows what production does.</small></div>
  <div class="box"><b>Step 2 · Ask the AI editor</b>
  <p>Your smart editing agent. Tell it what to change — try a button or type your own request:</p>
  <div class="actions">
   <button class="outline" onclick="askEditor('Remove the intro segment')">Remove the intro</button>
   <button class="outline" onclick="askEditor('Make captions bigger and simpler')">Bigger captions</button>
   <button class="outline" onclick="askEditor('Cut more silence, make it faster')">Cut more silence</button>
   <button class="outline" onclick="askEditor('Add a zoom on the board at the key moment')">Zoom on the board</button></div>
  <p><input id="editorask" style="width:70%" placeholder="e.g. remove the part at 1:20, add Arabic captions" aria-label="Ask the AI editor"> <button class="primary" onclick="askEditor(document.querySelector('#editorask').value)">Ask AI editor</button></p>
  <div id="editorchat">${editorChat.map(m=>`<div class="log">${m}</div>`).join("")}</div>
  <p><b>Current edit plan</b> (changes live with your requests):</p><div id="editplan"></div></div>
  <div class="box" id="step3box"><b>Step 3 · Your exam, built from the video</b>
  <div id="step3intro"></div>
  <div id="examdraft"></div>
  <p><input id="newq" style="width:70%" placeholder="Write your own question…" aria-label="New question"> <button class="outline" onclick="addQuestion()">Add question</button>
  <button class="primary" onclick="aiMoreQuestions()">Ask AI: more questions</button></p></div>
  <div class="box"><b>Your AI assistant for students</b>
  <p>After publishing, the assistant works for you around the clock:</p>
  <div class="log">💬 Answers student questions from your transcript</div>
  <div class="log">🎯 Sends each student the exact clip of your explanation for their weak point</div>
  <div class="log">📝 Reviews homework step by step and names the first wrong step</div>
  <div class="log">🔁 Retests until every point is mastered — you only step in when you want</div></div>
  <div class="box"><b>Step 4 · Publish &amp; pricing — 0 upfront</b>
  <p>You pay nothing to start. The platform earns a percentage only when a student pays. Try your numbers:</p>
  <p>Price <input id="rvprice" type="number" value="49" oninput="calcRevenue()" style="width:80px"> EGP · Students <input id="rvstudents" type="number" value="200" oninput="calcRevenue()" style="width:80px"></p>
  <p>Student service fee <input id="rvfee" type="range" min="0" max="20" value="5" oninput="calcRevenue()"> <span id="rvfeev"></span> · Platform share of creator revenue <input id="rvshare" type="range" min="0" max="40" value="20" oninput="calcRevenue()"> <span id="rvsharev"></span></p>
  <div id="rvout"></div><small>Illustrative split only — no payments are processed in this prototype.</small></div>`;
}
function renderEditPlan(){
  const el=document.querySelector("#editplan"); if(!el) return;
  el.innerHTML = editPlanItems.map((x,i)=>`<div class="log">✂️ ${x} <button class="link" onclick="removeEditItem(${i})">remove</button></div>`).join("") || "<p>No edits planned.</p>";
}
function removeEditItem(i){ editPlanItems.splice(i,1); renderEditPlan(); }
function askEditor(req){
  req=(req||"").trim(); if(!req) return;
  const r=req.toLowerCase(); let done="";
  if(/remove|delete|cut out|شيل|احذف/.test(r) && /intro|beginning|start|مقدمة/.test(r)){ editPlanItems=editPlanItems.filter(x=>!/intro/i.test(x)); editPlanItems.unshift("Intro segment removed — lesson starts at the first teaching point"); done="Removed the intro segment from the edit plan."; }
  else if(/caption|subtitle|ترجمة/.test(r)){ editPlanItems=editPlanItems.filter(x=>!/caption/i.test(x)); editPlanItems.push("Captions: large, simple, Arabic + English, one line at a time"); done="Captions updated: large and simple, Arabic + English."; }
  else if(/silence|faster|tighten|dead air/.test(r)){ editPlanItems=editPlanItems.filter(x=>!/silence/i.test(x)); editPlanItems.unshift("Aggressive silence cut: every pause over 0.4s removed (saves ~75s)"); done="Silence cutting tightened — the lesson now moves faster."; }
  else if(/zoom|close/.test(r)){ editPlanItems.push("Zoom-in on the code/board at the key explanation moment"); done="Added a zoom on the key moment."; }
  else if(/thumbnail|cover/.test(r)){ editPlanItems=editPlanItems.filter(x=>!/thumbnail/i.test(x)); editPlanItems.push("New thumbnail: your face + the lesson's one big idea in 3 words"); done="Thumbnail plan updated."; }
  else if(/chapter|title/.test(r)){ editPlanItems.push("Chapters renamed in student-friendly words with timestamps"); done="Chapters renamed for students."; }
  else { editPlanItems.push("Teacher request noted: “"+req.replace(/</g,"&lt;")+"” — added to the edit plan for approval"); done="Added your request to the edit plan — you approve before publishing."; }
  editorChat.push("<b>You:</b> "+req.replace(/</g,"&lt;")+"<br><b>AI editor:</b> "+done+" (Prototype: this changes the shown plan; production renders the edit.)");
  const chat=document.querySelector("#editorchat"); if(chat) chat.innerHTML=editorChat.map(m=>`<div class="log">${m}</div>`).join("");
  const inp=document.querySelector("#editorask"); if(inp) inp.value="";
  renderEditPlan();
}
function renderExamDraft(){
  const el=document.querySelector("#examdraft"); if(!el) return;
  ensureExamDraft();
  const intro=document.querySelector("#step3intro");
  if(intro) intro.innerHTML = uploadedURL
    ? ownNoticeHTML() + "<p>You can still add your own questions below; AI-drafted questions from your transcript arrive in production.</p>"
    : "<p>These sample questions came from the sample lesson points. Edit any question, remove it, add your own, or ask the AI for more. Upload your own video in step 1 and this sample exam is replaced — your exam will be built from your transcript in production.</p>";
  const visible = examDraft.map((x,i)=>({x,i})).filter(({x})=>!uploadedURL || !x.sample);
  el.innerHTML = visible.map(({x,i})=>`<div class="log"><small>${escHtml(x.point)}${x.sample?" · "+fmt(x.t):""}</small><br><input value="${escHtml(x.q)}" style="width:78%" aria-label="Question ${i+1}" onchange="examDraft[${i}].q=this.value"> <button class="link" onclick="removeQuestion(${i})">remove</button></div>`).join("") || (uploadedURL ? "<p>No questions yet — add your own below.</p>" : "<p>No questions yet — add one or ask the AI.</p>");
}
function removeQuestion(i){ examDraft.splice(i,1); renderExamDraft(); }
function addQuestion(){
  const inp=document.querySelector("#newq"); const q=(inp.value||"").trim(); if(!q) return;
  ensureExamDraft(); examDraft.push({q, point:"Teacher question", t:0}); inp.value=""; renderExamDraft();
}
let aiQCount=0;
function aiMoreQuestions(){
  ensureExamDraft();
  if(uploadedURL){ const el=document.querySelector("#examdraft"); if(el) el.insertAdjacentHTML("beforebegin",`<div class="box"><b>AI questions need your transcript.</b> In production they are drafted from your video; this prototype will not paste sample questions onto your lesson. Add your own questions below for now.</div>`); return; }
  aiQCount++;
  const variants=[
    {q:"Harder: explain why each wrong option fails, in your own words.", point:"AI variant · depth", t:74},
    {q:"Apply it: write a 3-line loop that prints the total of 1 to 10.", point:"AI variant · apply", t:168},
    {q:"Spot the bug: total resets inside the loop — what prints and why?", point:"AI variant · debug", t:262},
    {q:"Predict first: before running range(2, 8, 2), list every value.", point:"AI variant · predict", t:74}];
  examDraft.push(variants[(aiQCount-1)%variants.length]); renderExamDraft();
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
  uploadedURL = URL.createObjectURL(f); uploadedName = f.name; captureMeta();
  editPlanItems = ownEditPlan.slice(); renderEditPlan(); renderExamDraft();
  document.querySelector("#upprev").innerHTML = `<p><b>${escHtml(f.name)}</b> · ${(f.size / 1048576).toFixed(1)} MB · preview stays on your device</p><video id="upvideo" src="${uploadedURL}" controls style="width:100%;border-radius:14px"></video>` + ownNoticeHTML();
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
  return `<p class="nextbar">You are here: <b>Student path</b> · Next: open your lecture below (step 1 of 5) — your assistant stays with you to the end.</p><div class="guide">
  <div class="gstep"><b>1</b><div><strong>Open your lectures</strong><p>Your courses are listed right below — pick a lesson and watch.</p></div></div>
  <div class="gstep"><b>2</b><div><strong>Watch, the assistant checks you</strong><p>It follows step by step and asks about each point, so nothing passes half-understood.</p></div></div>
  <div class="gstep"><b>3</b><div><strong>Take the exam from the video</strong><p>Questions come from the exact points the teacher explained.</p></div></div>
  <div class="gstep"><b>4</b><div><strong>Every mistake fixed in detail</strong><p>Simple explanation + the teacher's exact clip + points connected together, then a retry.</p></div></div>
  <div class="gstep"><b>5</b><div><strong>Retest until mastered</strong><p>You finish only when you truly digest every point — your money never goes to waste.</p></div></div></div>
  ${uploadedURL ? `<div class="box"><b>Your lectures</b>
  <div class="log">▶ <b>${escHtml(uploadedMeta.title)}</b> · ${escHtml(uploadedMeta.subject)} · ${uploadedMeta.price ? uploadedMeta.price + " EGP" : "Free"} · <span class="aud">Your uploaded lesson</span></div>
  <div class="log">🔒 More courses appear here after a teacher publishes (prototype).</div></div>
  <div class="box"><b>${escHtml(uploadedMeta.title)}</b><p>${escHtml(uploadedMeta.subject)} · ${uploadedMeta.price ? uploadedMeta.price + " EGP" : "Free"} · Your file: ${escHtml(uploadedName)}</p>
  <video id="lessonvideo" src="${uploadedURL}" controls style="width:100%;border-radius:14px"></video>
  ${ownNoticeHTML()}
  <div class="actions"><button class="primary" disabled>Exam from your video — generated in production</button>
  <button class="outline" onclick="useSampleLesson()">Try the labelled sample lesson instead →</button></div>
  <p><small>In production your assistant checks each point of this lesson, explains mistakes simply, replays your teacher's exact clip, and retries you until mastered.</small></p></div>`
  : `<div class="box"><b>Your lectures</b>
  <div class="log">▶ <b>${sampleLesson.title}</b> · ${sampleLesson.creator} · ${sampleLesson.price} EGP or free preview · <span class="aud">Sample lesson</span></div>
  <div class="log">🔒 More courses appear here after a teacher publishes (prototype).</div></div>
  <div class="box"><b>${sampleLesson.title}</b><p>${sampleLesson.creator} · Sample lesson with sample transcript · ${sampleLesson.price} EGP or free preview</p>
  <div class="simplayer"><div class="big" id="simclock">${fmt(simTime)} / ${fmt(360)}</div><p id="simpoint">Sample player — chapter buttons jump the timeline. Upload a video as a teacher to preview your own file.</p><div class="track"><div id="simbar" style="width:${simTime / 3.6}%"></div></div></div>
  <div>${sampleLesson.segments.map((s, i) => `<button class="line" onclick="seekSegment(${i})"><span>${fmt(s.t)}</span> ${s.name} <b>${mastery[i] ? "✓ Mastered" : s.point}</b></button>`).join("")}</div>
  <div class="actions"><button class="primary" onclick="startExam()">Finish lesson → take the exam</button></div>
  <p><small>Miss a point and your assistant explains it simply, replays the teacher's exact clip, connects it to the other points, and retries you — until mastered.</small></p></div>`}`;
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
  if (uploadedURL) { setRole("student"); return; }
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
  document.querySelector("#clipbox").innerHTML =
    `<p style="margin-top:10px">▶ Sample clip ${fmt(s.t)}–${fmt(s.end)} · “${s.point}”</p><div class="track"><div style="width:${100 * s.t / 360}%"></div></div>`;
  const v = document.querySelector("#clipvideo");
  if (v) { v.currentTime = Math.min(s.t, (v.duration || s.t + 1) - 0.1); v.play().catch(() => {}); }
}
function examDone() {
  stage(`<div class="panel"><div class="kicker">${sampleLesson.title}</div><h2>Every point mastered.</h2>
  <p>${sampleLesson.segments.map((s) => "✓ " + s.name).join("<br>")}</p>
  <div class="box"><b>How the loop worked</b><p>Watch → exam from the video points → wrong answer found the weak segment → simple explanation + the teacher's exact clip → retry → next point, until mastery.</p></div>
  <div class="actions"><button class="primary" onclick="studio()">Back to lesson</button><button class="outline" onclick="home()">MistakeDNA diagnostic</button></div></div>`);
}
