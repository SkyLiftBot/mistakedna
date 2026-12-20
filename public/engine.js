"use strict";
const topics = [
  [
    "Unit conversion",
    "#7751ed",
    "Keep track of the units",
    "Write the target unit first. For metres to centimetres multiply by 100. For kilometres to metres multiply by 1,000. Then multiply by the number of pieces.",
  ],
  [
    "Negative signs",
    "#ff805d",
    "Read the second sign",
    "Subtracting a negative is the same as adding its magnitude. Rewrite 8 − (−3) as 8 + 3 before calculating.",
  ],
  [
    "Formula choice",
    "#19ad96",
    "Trace the boundary",
    "Perimeter measures the distance around a shape. A rectangle has two pairs of equal sides, so add length and width, then double the sum.",
  ],
  [
    "Order of operations",
    "#4792ec",
    "Group the product first",
    "Without brackets, multiplication comes before addition. In 5 + 2 × 4, work out 2 × 4 first, then add 5.",
  ],
];
function item(k, n, control = false) {
  const a = n + 5,
    b = 2 + (n % 4),
    c = 3 + (n % 4);
  let q, right, others, why;
  if (k === 0) {
    const scale = n % 2 ? 1000 : 100,
      unit = n % 2 ? "km" : "m",
      to = n % 2 ? "m" : "cm";
    q = control
      ? `Each strip is ${a} ${to} long. How many ${to} are in ${b} strips?`
      : `Each section is ${a} ${unit} long. How many ${to} are in ${b} sections?`;
    const total = a * b;
    right = control ? total : total * scale;
    others = control
      ? [total + b, total - b, total + 1]
      : [total, (total * scale) / 10, total * scale * 10];
    why = control
      ? `${a} × ${b} = ${total} ${to}.`
      : `${a} × ${b} = ${total} ${unit}. Each ${unit} is ${scale} ${to}, so the answer is ${right} ${to}.`;
  } else if (k === 1) {
    q = control ? `Calculate ${a} + ${b}.` : `Calculate ${a} − (−${b}).`;
    right = a + b;
    others = [a - b, -right, b - a];
    why = `${control ? "" : "The two minus signs become a plus. "}${a} + ${b} = ${right}.`;
  } else if (k === 2) {
    q = control
      ? `Calculate 2 × (${a} + ${b}).`
      : `A rectangle is ${a} cm long and ${b} cm wide. What is its perimeter in cm?`;
    right = 2 * (a + b);
    others = [a * b, a + b, a * 2 + b, a + b * 2, right + 1];
    why = `${control ? "" : "Add all four sides. "}2 × (${a} + ${b}) = ${right}.`;
  } else {
    q = `Calculate ${a} + ${control ? "(" : ""}${b} × ${c}${control ? ")" : ""}.`;
    right = a + b * c;
    others = [(a + b) * c, a + b + c, right - 1, right + 1];
    why = `${b} × ${c} = ${b * c}. Then ${a} + ${b * c} = ${right}.`;
  }
  const options = [...new Set(others)].filter((x) => x !== right).slice(0, 3);
  options.splice(
    (n * 3 + k + Number(control) + Math.floor(n / 3)) % 4,
    0,
    right,
  );
  const clues = [
    [
      "the product before converting units",
      "one tenth of the converted value",
      "ten times the converted value",
    ],
    [
      "subtracting the magnitude",
      "negating the sum",
      "reversing the subtraction",
    ],
    [
      "the area instead of the perimeter",
      "only two sides",
      "both long sides and one short side",
      "one long side and both short sides",
    ],
    ["adding before multiplying", "adding all three numbers"],
  ];
  const traces = control
    ? []
    : others
        .map((v, i) => [v, clues[k][i]])
        .filter(([v, label]) => v !== right && label);
  return { k, q, right, why, options, control, traces };
}
function bank() {
  return Array.from({ length: 20 }, (_, i) =>
    item(
      [0, 1, 0, 2, 3, 0, 2, 1, 0, 3, 1, 0, 2, 0, 3, 1, 0, 2, 0, 3][i],
      i + 1,
    ),
  );
}
function mark(q, value) {
  return {
    ...q,
    value,
    ok: q.right === value,
    clue: q.traces.find(([v]) => v === value)?.[1],
  };
}
function profile(rows) {
  return topics.map((_, k) => rows.filter((x) => !x.ok && x.k === k).length);
}
function matched(k, base) {
  return [
    [0, false],
    [5, true],
    [4, true],
    [1, false],
  ].map(([offset, control]) => item(k, base + offset, control));
}
function evidence(rows, k) {
  const attempts = rows.filter((x) => x.k === k),
    wrong = attempts.filter((x) => !x.ok);
  const tally = new Map();
  for (const x of wrong)
    if (x.clue) tally.set(x.clue, (tally.get(x.clue) || 0) + 1);
  const [clue, count] = [...tally].sort((a, b) => b[1] - a[1])[0] || [];
  const lead =
    attempts.length === 1
      ? "Only one question tested this skill."
      : attempts.length + " questions tested this skill.";
  return (
    lead +
    " " +
    (clue
      ? (count === 1 ? "One answer matches " : count + " answers match ") +
        clue +
        "."
      : "The answers don’t point to a single calculation step.")
  );
}
function checkResult(rows) {
  const hits = rows.filter((x) => x.control && x.ok).length,
    score = rows.filter((x) => !x.control && x.ok).length;
  return [
    hits,
    score,
    hits === 2 && score === 0
      ? "Pattern supported"
      : score === 2
        ? "Skill demonstrated"
        : "Mixed evidence",
  ];
}
function sample() {
  const quota = [6, 3, 2, 1];
  return bank().map((x) =>
    mark(x, quota[x.k]-- > 0 ? x.options.find((y) => y !== x.right) : x.right),
  );
}
if (typeof module !== "undefined")
  module.exports = {
    topics,
    item,
    bank,
    profile,
    checkResult,
    sample,
    mark,
    matched,
    evidence,
  };
