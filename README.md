# MistakeDNA

**Every mistake has a pattern. Discover yours in about 60 seconds.**

What if 12 wrong answers were actually just one mistake repeated 12 times?
You don't need to study harder. You need to know why you're wrong.

Live app: https://main.d38w897agzfz9r.amplifyapp.com

MistakeDNA is a math diagnostic that runs entirely in the browser. Instead of
telling a student to redo a whole chapter, it groups wrong answers by skill,
shows which step each wrong option matches, and then tests its own theory
before prescribing practice.

## How it works

1. **Find the pattern.** Answer five short questions (no sign-up), open the
   labelled sample exam, or enter a 20-question worksheet by hand or by
   pasting an answer sheet. Mistakes are grouped across four skills: unit
   conversion, negative signs, formula choice, and order of operations. Each
   wrong option carries a trace — for example, an answer that matches
   "the product before converting units" — so the map shows evidence, not
   just counts.
2. **Test the theory.** For the selected skill, the app asks two target
   questions and two simplified equivalents with the suspected step removed.
   If the simplified pair is right and the target pair is wrong, the pattern
   is supported. If both pairs are right, it says the skill is demonstrated.
   Anything else is reported as mixed evidence — the app does not force a
   diagnosis from a small sample.
3. **Practice and retest.** A short rule, two practice questions with
   feedback after each answer, then a fresh retest. The before/after screen
   reports the change for that session only and says so.

An advanced round with larger numbers is available when a challenge is
answered perfectly. Completed retest summaries (last 30) are kept in
`localStorage` under My progress; sample-exam results are excluded.

## Honest scope

- The sample exam is illustrative and labelled as such in the interface.
  Its 12 mistakes (6 unit conversion, 3 negative signs, 2 formula choice,
  1 order of operations) are constructed, not collected from students.
- Classification is a deterministic rule engine with generated questions,
  not a live AI model. A measured classroom trial is the next step, and no
  learning gain is claimed until that trial exists.
- Four math skills and one worksheet are supported today. The engine is
  structured so new skills are data plus a generator, not a rewrite.

## Run locally

Open `public/index.html` in a browser, or serve the folder:

```sh
npx serve public
```

## Tests

```sh
node tests/engine.cjs
```

This checks 4,000 generated items, 404 matched question sets, all 16
pattern-check outcomes, and the sample profile. `tests/browser.py` drives
the interface end to end, and `tests/package.py` builds a portable
single-file HTML and a deploy zip from the exact public assets.

## Architecture

Static site, no build step, no backend, no analytics:

- `public/engine.js` — question generators, answer traces, profile and
  pattern-check logic. Pure functions, unit-tested in Node.
- `public/app.js` — interface state and flows (challenge, demo, worksheet,
  pattern check, practice, retest, progress).
- `public/art.js` — the interactive DNA helix on canvas; rung colours map
  to mistake counts per skill. Drag or use arrow keys to rotate.
- `public/style.css` — layout and responsive rules. Fonts are self-hosted
  (Fraunces, Plus Jakarta Sans; licences included).

Answers are processed in the tab. Nothing is sent to a server.

## Deployment and cost

Hosted on AWS Amplify Hosting (manual zip deploy of `public/`, free tier).
The app is static files only — no database, authentication, or compute —
so running cost is Amplify hosting within the free tier: effectively $0 at
hackathon traffic levels. The Amplify skill from the AWS Agent Toolkit was
used during the build, per the Amplify Your Ideas requirements.

Roadmap, if the classroom trial justifies it: Amplify Auth and Data for
cross-device progress, and Amazon Bedrock to classify free-form working —
each added only where the rule engine demonstrably falls short.

## Category

#social-good — a free, no-sign-up diagnostic for students who cannot pay
for tutoring to find out *why* they are losing marks.

## Creator Studio (prototype expansion)

One home for every teacher instead of each creator building their own
platform. A creator uploads one video; the planned pipeline cuts silences
and dead air, adds chapters/captions, transcribes into timestamped points,
and drafts an exam mapped to those points. Students watch free or for a
small fee; the platform takes a student service fee plus a share of creator
revenue (calculator included, illustrative only). After the video, the exam
finds the weak segment, shows a simple explanation plus the teacher's exact
clip for that point, then retries — looping until every point is mastered.
Works for any course: school subjects, programming, languages.

Honest prototype scope: the uploaded file stays in the browser tab, no
server upload, no live AI editing/transcription, and no payments yet. The
sample lesson (Python loops), its transcript points and exam are labelled
sample data. Production path: S3 + media processing for silence cutting,
transcription for timestamped points, Bedrock for exam drafting with creator
approval before publishing.


## v5 — Diagnostic Agent (Dec 25, 2026)

**All teachers. One platform. Just give us the video.**

- Live: https://main.d38w897agzfz9r.amplifyapp.com
- Demo video (2:16): https://youtu.be/Fr0HjOVmkws

The Diagnostic Agent reasons through a student's mistake pattern: it forms a hypothesis, picks a discriminating check, interprets the result, and targets practice. Honest scope: this is a deterministic reasoning loop in the prototype, not a live LLM. Teacher accounts are coming in production; the evaluation build is open with no sign-up.
