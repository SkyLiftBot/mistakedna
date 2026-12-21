# What if 12 wrong answers were actually just one mistake repeated 12 times?

**Category: #social-good**

Live app: https://main.d38w897agzfz9r.amplifyapp.com

You don't need to study harder. You need to know why you're wrong.

## Where this started

I am a mechatronics student in Egypt, and my workshop technology exam is in
English. For weeks I assumed I was weak at the subject. Then I noticed
something specific: when a question was translated for me, I answered it
correctly. The material was fine. The barrier was the terminology, and
nobody — including me — had named it. I had been revising everything,
because I did not know which one thing was costing me marks.

That experience is the product. A student who loses marks usually gets a
score and a chapter to redo. What they rarely get is a tested answer to a
smaller question: is there one repeated step behind these mistakes?

## What MistakeDNA does

MistakeDNA is a math diagnostic that runs entirely in the browser, with no
sign-up. There are three ways in: a five-question challenge that takes
about a minute, a labelled sample exam, or a 20-question worksheet entered
by hand or pasted as an answer sheet.

Wrong answers are grouped across four skills — unit conversion, negative
signs, formula choice, and order of operations — and shown as a mistake
map, with an interactive DNA helix whose rung colours follow the counts.
The important detail is underneath: every wrong option in the question
engine carries a trace. If a student picks the value that matches "the
product before converting units", the app can say so. The map therefore
shows evidence about *which step* went wrong, not only which topic.

## The part I care about: it tests its own theory

Most quiz tools stop at a label. MistakeDNA treats the label as a
hypothesis. For the selected skill it asks two target questions and two
simplified equivalents with the suspected step removed — the same maths,
without the unit conversion, or with the sign already resolved.

Three outcomes are possible, and the app reports all three plainly. If the
simplified pair is right and the target pair is wrong, the pattern is
supported. If both pairs are right, the skill is demonstrated and there is
nothing to fix. Anything else is mixed evidence, and the app says the
sample cannot isolate the cause. I would rather ship a tool that admits
uncertainty than one that invents a diagnosis from four questions.

After the check comes a short rule, two practice questions with feedback
after each answer, and a fresh retest. The before/after screen shows the
change for that session, and states that it measures today's attempt only.
In the recorded demo session the retest moved from 0 of 2 to 2 of 2. That
is a session result, not a learning-gain claim.

## Honest numbers

The sample exam's 12 mistakes — 6 unit conversion, 3 negative signs, 2
formula choice, 1 order of operations — are constructed and labelled
illustrative in the interface. Classification today is a deterministic
rule engine with generated questions, not a live AI model. I chose that
deliberately: for these four skills, traces on wrong options are more
reliable than asking a model to guess, and the whole app stays free to
run. A measured trial with real students is the next step, and until it
exists I am not claiming proven impact — only a working diagnostic whose
reasoning a student can inspect.

## Building it

The app is a static site with no build step: `engine.js` holds pure
question generators, traces, and pattern-check logic; `app.js` holds the
flows; `art.js` draws the helix on canvas. Fonts are self-hosted. Answers
are processed in the tab, progress summaries stay in `localStorage`, and
there is no sign-in, advertising, or analytics — a deliberate choice for a
tool aimed at students on shared devices.

The engine is tested in Node: 4,000 generated items, 404 matched question
sets, all 16 pattern-check outcomes, and the sample profile. A browser
test drives the full flow, and a packaging script builds a portable
single-file HTML and the deploy zip from the exact public assets, so what
is tested is what ships.

I used the Amplify skill from the AWS Agent Toolkit during the build and
deployed to AWS Amplify Hosting with a manual zip deploy of the static
files. There is no database, authentication, or compute, so the app runs
inside the Amplify free tier and costs effectively $0 at this scale. If a
classroom trial justifies growth, the roadmap is Amplify Auth and Data for
cross-device progress, and Amazon Bedrock only for classifying free-form
working that the rule engine cannot trace.

## Why social good

Private tutoring is, in large part, paying someone to find your repeated
mistake. Students who cannot pay get a score and a instruction to revise
harder — which, as I learned, can mean revising the wrong thing for
weeks. A free diagnostic that names the step, tests the explanation, and
measures the retest is a small, concrete piece of that tutoring, available
to anyone with a browser. That is why this is entered as #social-good.

Every mistake has a pattern. Discover yours in about 60 seconds:
https://main.d38w897agzfz9r.amplifyapp.com
