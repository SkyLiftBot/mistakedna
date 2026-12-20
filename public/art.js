// Project a helix onto a tilted axis. Sort each rung and bead by depth.
function helix(counts) {
  const canvas = document.querySelector("canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d"),
    reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let angle = 0,
    start = null,
    prev = 0;
  const colors = ["#7644f2", "#ff825c", "#23c6a7", "#57a2fb"];
  function draw() {
    const g = ctx;
    g.setTransform(2, 0, 0, 2, 0, 0);
    g.clearRect(0, 0, 600, 520);
    g.save();
    g.translate(307, 255);
    g.rotate(-0.76);
    for (let i = 0; i < 3; i++) {
      g.beginPath();
      g.strokeStyle = "#9f81e041";
      g.lineWidth = 1;
      g.setLineDash(i === 1 ? [4, 6] : []);
      g.ellipse(0, 0, 245 + i * 26, 150 + i * 26, 0, 0, 7);
      g.stroke();
    }
    g.restore();
    for (let i = 0; i < 80; i++) {
      const x = (Math.sin(71 * i) + 1) * 266 + 37,
        y = (Math.cos(i * 115) + 1) * 210 + 46;
      g.fillStyle = i % 6 ? "#a28ce65e" : "#8763e2ac";
      g.beginPath();
      g.arc(x, y, i % 6 ? 1.3 : 3, 0, 7);
      g.fill();
    }
    for (const [x, y, r] of [
      [145, 63, 10],
      [527, 199, 8],
      [68, 321, 7],
      [440, 405, 12],
    ]) {
      g.fillStyle = "#9973fa";
      g.beginPath();
      g.moveTo(x - r, y);
      g.quadraticCurveTo(x, y, x, y - r);
      g.quadraticCurveTo(x, y, x + r, y);
      g.quadraticCurveTo(x, y, x, y + r);
      g.quadraticCurveTo(x, y, x - r, y);
      g.fill();
    }
    g.save();
    g.translate(307, 256);
    g.rotate(-0.79);
    let parts = [],
      total = counts.reduce((a, b) => a + b, 0);
    function point(t, s) {
      const phase = t * 13.6 + 0.65 + angle + s * Math.PI;
      return [(t - 0.5) * 510, Math.cos(phase) * 81, Math.sin(phase)];
    }
    for (let i = 0; i <= 30; i++) {
      const t = i / 30,
        [x, y, z] = point(t, 0);

      parts.push([
        0,
        () => {
          const grad = g.createLinearGradient(x, -83, x, 83);
          grad.addColorStop(0, "#7650e9");
          grad.addColorStop(0.5, i % 3 ? "#bfadff" : "#fff");
          grad.addColorStop(1, "#9970f5");
          g.strokeStyle = grad;
          g.lineWidth = 8;
          g.lineCap = "round";
          g.beginPath();
          g.moveTo(x, y);
          g.lineTo(x, -y);
          g.stroke();
        },
      ]);
    }
    for (let s = 0; s < 2; s++)
      for (let i = 0; i <= 84; i++) {
        const t = i / 84,
          [x, y, z] = point(t, s),
          r = 12 + 3 * z;
        let k = 0,
          m = t * (total - 0.001);
        while (k < 3 && m >= counts[k]) m -= counts[k++];
        const tint = s === 0 ? colors[k] : i % 17 < 6 ? "#ac91ff" : "#7041ec";
        parts.push([
          z,
          () => {
            const grad = g.createRadialGradient(x - 1, y - r * 0.5, 0, x, y, r);
            grad.addColorStop(0, "#fff");
            grad.addColorStop(0.22, tint + "99");
            grad.addColorStop(0.55, tint);
            grad.addColorStop(
              1,
              s || k === 0
                ? "#4b22b5"
                : k === 1
                  ? "#cc4939"
                  : k === 2
                    ? "#078b83"
                    : "#3560c9",
            );
            g.globalAlpha = 0.91 + z * 0.09;
            g.fillStyle = grad;
            g.beginPath();
            g.arc(x, y, r, 0, 7);
            g.fill();
            g.globalAlpha = 1;
          },
        ]);
      }
    parts.sort((a, b) => a[0] - b[0]).forEach((p) => p[1]());
    g.restore();
  }
  function loop(now) {
    if (!canvas.isConnected) return;
    if (
      !reduce &&
      start === null &&
      now - prev > 65 &&
      canvas.getBoundingClientRect().bottom > 0
    ) {
      angle += 0.008;
      draw();
      prev = now;
    }
    if (!reduce) requestAnimationFrame(loop);
  }
  canvas.onpointerdown = (e) => {
    start = e.clientX;
    canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove = (e) => {
    if (start !== null) {
      angle += (e.clientX - start) / 65;
      start = e.clientX;
      draw();
    }
  };
  canvas.onlostpointercapture = () => (start = null);
  canvas.onkeydown = (e) => {
    if (["ArrowLeft", "ArrowRight"].includes(e.key)) {
      e.preventDefault();
      angle += e.key === "ArrowRight" ? 0.35 : -0.35;
      draw();
    }
  };
  draw();
  if (!reduce) requestAnimationFrame(loop);
}
