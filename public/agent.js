"use strict";
/* MistakeDNA Diagnostic Agent.
   A deterministic reasoning loop over the trace engine — no live LLM, no
   backend, no keys. The agent observes answers, maintains ranked skill
   hypotheses with confidence, plans its next probe adaptively from its
   uncertainty, acts (probe / simplified control / practice / retest),
   evaluates what it learned, and adapts until an evidence threshold is
   met or it honestly reports mixed evidence. Every decision depends on
   session state, so different answer patterns produce different probe
   sequences and stopping points. */
const AGENT_MAX_STEPS = 16;
const AGENT_CONFIRM = 0.78; // confidence needed to assign practice
const AGENT_CONTROL_AT = 0.62; // confidence that triggers a control probe

function agentCreate(seed = 7) {
  return {
    seed,
    step: 0,
    phase: "probe", // probe -> practice -> retest -> done
    // log-odds score per skill; confidence = sigmoid(score)
    score: [0, 0, 0, 0],
    attempts: [0, 0, 0, 0],
    targetWrong: [0, 0, 0, 0],
    targetRight: [0, 0, 0, 0],
    controlRight: [0, 0, 0, 0],
    controlWrong: [0, 0, 0, 0],
    clueHits: [0, 0, 0, 0],
    practice: [],
    retest: [],
    focus: null,
    log: [],
    conclusion: null,
  };
}
const agentConf = (s, k) => 1 / (1 + Math.exp(-s.score[k]));
function agentHypotheses(s) {
  return [0, 1, 2, 3]
    .map((k) => ({ k, confidence: agentConf(s, k) }))
    .sort((a, b) => b.confidence - a.confidence);
}
/* Observe one marked answer row {k, ok, control, clue} and update beliefs.
   Returns a plain-English note of what the agent learned. */
function agentObserve(s, row) {
  const k = row.k;
  s.step++;
  s.attempts[k]++;
  let delta = 0,
    learned;
  if (row.control) {
    if (row.ok) {
      s.controlRight[k]++;
      delta = s.targetWrong[k] ? 0.9 : 0.15;
      learned = s.targetWrong[k]
        ? "the simplified version was solved while the full version was missed, which isolates the suspected step"
        : "the simplified version was solved";
    } else {
      s.controlWrong[k]++;
      delta = -0.8;
      learned =
        "even the simplified version was missed, so the difficulty looks broader than one step";
    }
  } else if (row.ok) {
    s.targetRight[k]++;
    delta = -0.85;
    learned = "the full question was solved, weakening this hypothesis";
  } else {
    s.targetWrong[k]++;
    if (row.clue) {
      s.clueHits[k]++;
      delta = 1.05;
      learned =
        "the wrong answer matches " + row.clue + ", strengthening this hypothesis";
    } else {
      delta = 0.45;
      learned = "the answer was wrong but matches no single known step";
    }
  }
  s.score[k] += delta;
  const entry = {
    step: s.step,
    k,
    control: !!row.control,
    ok: !!row.ok,
    clue: row.clue || null,
    learned,
    confidence: agentConf(s, k),
  };
  s.log.push(entry);
  return entry;
}
/* Plan the next action from current beliefs. Pure: same state, same plan. */
function agentDecide(s) {
  if (s.phase === "done" || s.step >= AGENT_MAX_STEPS)
    return agentConclude(s, "step budget reached");
  const ranked = agentHypotheses(s),
    lead = ranked[0],
    k = lead.k;
  if (s.phase === "practice") {
    if (s.practice.length < 2)
      return {
        type: "practice",
        k: s.focus,
        control: false,
        reason:
          "the hypothesis passed the evidence threshold, so I am assigning focused practice before a retest",
      };
    s.phase = "retest";
  }
  if (s.phase === "retest") {
    if (s.retest.length < 2)
      return {
        type: "retest",
        k: s.focus,
        control: false,
        reason: "fresh target questions measure whether practice changed anything",
      };
    return agentConclude(s, "retest complete");
  }
  // probe phase
  if (
    lead.confidence >= AGENT_CONFIRM &&
    s.targetWrong[k] >= 2 &&
    s.controlRight[k] >= 1
  ) {
    s.focus = k;
    s.phase = "practice";
    return agentDecide(s);
  }
  if (
    lead.confidence >= AGENT_CONTROL_AT &&
    s.targetWrong[k] >= 2 &&
    s.controlRight[k] + s.controlWrong[k] === 0
  )
    return {
      type: "probe",
      k,
      control: true,
      reason:
        "this is my leading hypothesis, so I am removing the suspected step to test whether it is really the cause",
    };
  const probes = s.attempts.reduce((a, b) => a + b, 0);
  if (probes >= 10) return agentConclude(s, "probe budget reached");
  if (
    probes >= 8 &&
    ranked.every((h) => h.confidence <= 0.35)
  )
    return agentConclude(s, "no skill shows a pattern");
  // Explore the skill whose outcome would teach the agent the most:
  // highest uncertainty, boosted by existing wrong-answer evidence,
  // discounted by attempts already spent there.
  let best = 0,
    bestGain = -Infinity;
  for (let i = 0; i < 4; i++) {
    const uncertainty = 1 - Math.abs(agentConf(s, i) - 0.5) * 2;
    const gain =
      uncertainty +
      0.8 * Math.min(s.targetWrong[i], 2) -
      0.18 * s.attempts[i] +
      (s.attempts[i] === 0 ? 0.05 : 0);
    if (gain > bestGain) {
      bestGain = gain;
      best = i;
    }
  }
  return {
    type: "probe",
    k: best,
    control: false,
    reason:
      s.attempts[best] === 0
        ? "this skill is untested, so one probe gives the most new information"
        : s.targetWrong[best]
          ? "earlier mistakes point here but confidence is not high enough yet, so I need one more piece of evidence"
          : "this skill is still uncertain, so probing it reduces my uncertainty most",
  };
}
function agentConclude(s, why) {
  s.phase = "done";
  const lead = agentHypotheses(s)[0];
  let verdict;
  if (s.focus !== null && s.retest.length) {
    const after = s.retest.filter((x) => x.ok).length;
    verdict =
      after === 2
        ? "Pattern found, practiced, and the retest was solved."
        : after === 1
          ? "Pattern found and practiced; the retest improved but is not settled yet."
          : "Pattern found and practiced; the retest shows it still needs work.";
  } else if (lead.confidence >= AGENT_CONFIRM && s.targetWrong[lead.k] >= 2)
    verdict = "Pattern supported by the evidence collected.";
  else if (agentHypotheses(s).every((h) => h.confidence <= 0.35))
    verdict = "No recurring pattern: the evidence does not point to one skill.";
  else
    verdict =
      "Mixed evidence: the agent will not force a diagnosis from this sample.";
  s.conclusion = { why, verdict, lead: lead.k, confidence: lead.confidence };
  return { type: "conclude", k: lead.k, control: false, reason: why };
}
/* Deterministic question choice for an action: numbers vary per step so
   probes never repeat the same item inside one session. */
function agentQuestion(s, action) {
  const n = s.seed + s.step * 3 + action.k;
  return item(action.k, n, action.control);
}
if (typeof module !== "undefined")
  module.exports = {
    agentCreate,
    agentObserve,
    agentDecide,
    agentHypotheses,
    agentConf,
    agentQuestion,
    AGENT_MAX_STEPS,
  };

/* ---------- UI ---------- */
let agent = null,
  agentAction = null,
  agentPick = null,
  agentLocked = false;
function agentPanel(note) {
  const ranked = agentHypotheses(agent);
  const lead = ranked[0];
  return `<aside class="agent-panel" aria-label="Diagnostic agent state">
   <div class="agent-head"><span class="agent-dot"></span><b>Diagnostic Agent</b><small>step ${agent.step} · ${agent.phase}</small></div>
   <div class="agent-loop"><span>Observe</span>→<span>Hypothesize</span>→<span>Plan</span>→<span>Act</span>→<span>Evaluate</span></div>
   <p class="agent-lead">Leading hypothesis: <b>${topics[lead.k][0]}</b> · confidence <b>${Math.round(lead.confidence * 100)}%</b></p>
   ${ranked.map((h) => `<div class="agent-bar"><span>${dot(h.k)}${topics[h.k][0]}</span><div class="track"><div style="width:${Math.round(h.confidence * 100)}%;background:${topics[h.k][1]}"></div></div><b>${Math.round(h.confidence * 100)}%</b></div>`).join("")}
   ${agentAction ? `<p class="agent-why"><b>Why this question?</b> ${agentAction.reason}.</p>` : ""}
   ${note ? `<p class="agent-why"><b>What I learned:</b> ${note}.</p>` : ""}
   ${agent.log.length ? `<details><summary>Evidence log (${agent.log.length})</summary>${agent.log.map((e) => `<div class="log"><b>${e.step}. ${topics[e.k][0]}${e.control ? " · simplified" : ""}</b> — ${e.ok ? "correct" : "wrong"}${e.clue ? ", matches " + e.clue : ""}. ${e.learned}.</div>`).join("")}</details>` : ""}
  </aside>`;
}
function agentStart() {
  agent = agentCreate(3 + Math.floor(Math.random() * 6));
  agentAction = agentDecide(agent);
  agentAsk();
}
function agentAsk(note) {
  const q = agentQuestion(agent, agentAction);
  agentPick = null;
  agentLocked = false;
  stage(`<button class="link" onclick="home()">← Home</button>
  <div class="agent-grid"><div class="panel"><div class="kicker">Diagnostic Agent · ${agentAction.type === "practice" ? "Focused practice" : agentAction.type === "retest" ? "Retest" : agentAction.control ? "Simplified control probe" : "Adaptive probe"}</div>
  <h2>${q.q}</h2>
  <div class="answers">${q.options.map((o, j) => `<button class="answer" aria-pressed="false" onclick="agentChoose(${j})"><span>${"ABCD"[j]}</span>${o}</button>`).join("")}</div>
  <div id="feedback" aria-live="polite"></div>
  <div class="row"><small>The agent chose this question from your previous answers.</small><button class="primary" id="agent-next" disabled onclick="agentAdvance()">${agentAction.type === "practice" ? "Check answer" : "Answer →"}</button></div></div>
  ${agentPanel(note)}</div>`);
}
function agentChoose(j) {
  if (agentLocked) return;
  agentPick = j;
  document.querySelectorAll(".answer").forEach((b, i) => {
    b.classList.toggle("active", i === j);
    b.setAttribute("aria-pressed", i === j);
  });
  document.querySelector("#agent-next").disabled = false;
}
function agentAdvance() {
  if (agentPick === null && !agentLocked) return;
  const q = agentQuestion(agent, agentAction);
  if (!agentLocked) {
    const res = mark(q, q.options[agentPick]);
    if (agentAction.type === "practice") agent.practice.push(res);
    if (agentAction.type === "retest") agent.retest.push(res);
    const entry = agentObserve(agent, res);
    if (agentAction.type === "practice") {
      agentLocked = true;
      document.querySelectorAll(".answer").forEach((b) => (b.disabled = true));
      document.querySelector("#feedback").innerHTML =
        `<div class="box ${res.ok ? "good" : "bad"}"><b>${res.ok ? "Correct." : "Try this approach."}</b> ${res.why}</div>`;
      document.querySelector("#agent-next").textContent = "Continue →";
      agent._note = entry.learned;
      return;
    }
    agentAction = agentDecide(agent);
    if (agentAction.type === "conclude") return agentDone(entry.learned);
    return agentAsk(entry.learned);
  }
  agentAction = agentDecide(agent);
  if (agentAction.type === "conclude") return agentDone(agent._note);
  agentAsk(agent._note);
}
function agentDone(note) {
  const c = agent.conclusion,
    t = topics[c.lead];
  stage(`<button class="link" onclick="home()">← Home</button>
  <div class="agent-grid"><div class="panel"><div class="kicker">Diagnostic Agent · Conclusion</div>
  <h2>${c.verdict}</h2>
  <p>The agent took ${agent.step} steps, adapting each question to the evidence instead of following a fixed list. Leading hypothesis: <b>${t[0]}</b> at ${Math.round(c.confidence * 100)}% confidence.</p>
  ${agent.focus !== null ? `<div class="box"><b>${t[2]}</b><p>${t[3]}</p></div><p>Practice: ${agent.practice.filter((x) => x.ok).length}/2 correct · Retest: ${agent.retest.filter((x) => x.ok).length}/2 correct. This measures today's session only.</p>` : ""}
  <div class="actions"><button class="primary" onclick="agentStart()">Run the agent again</button><button class="outline" onclick="begin()">Classic challenge</button></div>
  <p><small>Honest scope: this agent is a deterministic reasoning loop over MistakeDNA's answer-trace engine — it observes, hypothesizes, plans probes, and adapts in your browser. It is not a live language model, and no answers leave this tab.</small></p></div>
  ${agentPanel(note)}</div>`);
}
function agentIntro() {
  agent = agentCreate(7);
  agentAction = null;
  stage(`<button class="link" onclick="home()">← Home</button>
  <div class="agent-grid"><div class="panel"><div class="kicker">Diagnostic Agent</div>
  <h2>An agent that tests its own theory.</h2>
  <p>Instead of a fixed quiz, the agent watches each answer, ranks which skill is most likely behind your mistakes, and chooses the next question to reduce its own uncertainty. When a hypothesis gets strong, it removes the suspected step to test the cause, then assigns practice and a retest — or honestly reports mixed evidence.</p>
  <p>Answer honestly and watch its confidence move. Different mistake patterns lead it down different paths.</p>
  <div class="actions"><button class="primary" onclick="agentStart()">Start the agent →</button></div>
  <p><small>Deterministic reasoning loop in your browser. No sign-up, no live language model, nothing uploaded.</small></p></div>
  ${agentPanel()}</div>`);
}
