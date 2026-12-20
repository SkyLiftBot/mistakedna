const assert = require("node:assert/strict");
const {
  item,
  sample,
  profile,
  checkResult,
  mark,
} = require("../public/engine.js");
assert.deepEqual(profile(sample()), [6, 3, 2, 1]);
for (let k = 0; k < 4; k++)
  for (let n = 1; n <= 500; n++)
    for (let control of [true, false]) {
      const q = item(k, n, control),
        a = n + 5,
        b = (n % 4) + 2;
      assert.equal(new Set(q.options).size, 4, JSON.stringify(q));
      assert(q.options.includes(q.right));
      assert.equal(
        q.right,
        [
          a * b * (control ? 1 : n % 2 ? 1000 : 100),
          a + b,
          2 * a + 2 * b,
          a + (3 + (n % 4)) * b,
        ][k],
      );
      assert(mark(q, q.right).ok);
    }
for (let mask = 0; mask < 16; mask++) {
  const rows = [0, 1, 2, 3].map((i) => ({
    control: i === 1 || i === 2,
    ok: !!(mask & (1 << i)),
  }));
  const [simple, score, label] = checkResult(rows);
  assert.equal(
    label,
    mask === 6
      ? "Pattern supported"
      : (mask & 9) === 9
        ? "Skill demonstrated"
        : "Mixed evidence",
  );
}
console.log(
  "Passed 4,000 generated items, 16 check outcomes and the sample profile.",
);
const { matched, evidence } = require("../public/engine.js");
for (let k = 0; k < 4; k++)
  for (let n = 24; n < 125; n++) {
    const set = matched(k, n);
    assert.deepEqual(
      set.map((x) => x.control),
      [false, true, true, false],
    );
    const rows = set.map((q) =>
      mark(q, q.control ? q.right : q.options.find((x) => x !== q.right)),
    );
    assert.deepEqual(checkResult(rows), [2, 0, "Pattern supported"]);
    assert.equal(new Set(set.map((q) => q.q)).size, 4);
  }
assert.match(
  evidence(sample(), 0),
  /6 answers match the product before converting units/,
);
console.log("Passed 404 matched sets and sample evidence.");
