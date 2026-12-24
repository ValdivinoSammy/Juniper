export function createScene(c: HTMLCanvasElement) {
  const ctx = c.getContext("2d")!;
  let w: number, h: number;
  function resize() {
    let d = Math.min(devicePixelRatio, 2);
    w = c.clientWidth;
    h = c.clientHeight;
    c.width = w * d;
    c.height = h * d;
    ctx.scale(d, d);
  }
  const stars = Array.from({ length: 185 }, () => [
    Math.random(),
    Math.random(),
    Math.random(),
    Math.random() * 7,
  ]);
  function draw(t: number, p: number, reduce: boolean, elapsed: number | null) {
    ctx.clearRect(0, 0, w, h);
    for (let [a, b, r, k] of stars) {
      let x = a * w,
        y = ((b + 1 - ((reduce ? 0 : t * (r + 0.25) * 0.000024) % 1)) % 1) * h;
      if (Math.abs(x - w / 2) < h * 0.125 && Math.abs(y - h * 0.46) < h * 0.16)
        continue;
      ctx.globalAlpha =
        (reduce ? 0.63 : 0.55 + 0.4 * Math.sin(t * 0.0016 + k)) *
        (0.55 + r * 0.45);
      ctx.fillStyle = k > 3 ? "#a2faff" : "#fff2fd";
      ctx.beginPath();
      ctx.arc(x, y, 0.4 + r * r * 1.6, 0, 7);
      ctx.fill();
      if (r > 0.8) {
        ctx.globalAlpha *= 0.14;
        ctx.beginPath();
        ctx.arc(x, y, 4.6, 0, 7);
        ctx.fill();
      }
      if (!reduce && p > 0) {
        ctx.strokeStyle = "#bffaff";
        ctx.globalAlpha = p * 0.7;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(
          x + (x - w / 2) * p ** 4 * 0.24,
          y + (y - h / 2) * p ** 4 * 0.24,
        );
        ctx.stroke();
      }
    }
    if (elapsed !== null) journey(elapsed);
  }
  const clamp = (x: number) => Math.max(0, Math.min(1, x)),
    ease = (x: number) => {
      x = clamp(x);
      return x * x * (3 - 2 * x);
    };
  const dust = Array.from({ length: 740 }, () => [
    Math.random(),
    Math.random(),
    Math.random(),
  ]);
  function light(x: number, y: number, r: number, color: string, flat = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1, flat);
    let g = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
    g.addColorStop(0, color);
    g.addColorStop(1, "transparent");
    ctx.fillStyle = g;
    ctx.fillRect(-r, -r, 2 * r, 2 * r);
    ctx.restore();
  }
  function journey(t: number) {
    const u = Math.min(w, h),
      D = Math.hypot(w, h),
      boost = ease((t - 3.3) / 2.5),
      warp = ease((t - 4.65) / 1.35);
    ctx.save();
    ctx.globalAlpha = ease(t / 0.75);
    ctx.fillStyle = "#03071c";
    ctx.fillRect(0, 0, w, h);
    light(w * 0.66, h * 0.45, D * 0.57, "#224995");
    light(w * 0.22, h * 0.74, D * 0.45, "#702c94");
    ctx.globalCompositeOperation = "lighter";
    for (let [a, b, k] of dust) {
      let x = ((a + 10 - t * k * 0.025 - boost * k * 0.65) % 1) * w,
        y = ((b + t * k * 0.012 + boost * k * 0.33) % 1) * h;
      ctx.fillStyle = "rgba(188,222,255," + (0.17 + 0.7 * k) + ")";
      ctx.fillRect(x, y, k * 1.65, k * 1.65);
    }
    ctx.globalCompositeOperation = "source-over";
    let X = w * (0.63 - 0.032 * t),
      Y = h * (0.39 + 0.018 * t),
      R = u * (0.254 + 0.008 * t);
    light(X, Y, R * 1.28, "#6ccfff");
    let globe = ctx.createRadialGradient(
      X + R * 0.48,
      Y + R * 0.4,
      R * 0.12,
      X,
      Y,
      R,
    );
    ["#05091a", "#101732", "#223862", "#5277a4", "#bbf6ff"].forEach((v, j) =>
      globe.addColorStop([0, 0.66, 0.87, 0.98, 1][j], v),
    );
    ctx.fillStyle = globe;
    ctx.beginPath();
    ctx.arc(X, Y, R, 0, 7);
    ctx.fill();
    ctx.save();
    ctx.translate(w * 0.5, h * 0.6);
    ctx.rotate(-0.418);
    let scale =
      ((0.64 * w + 0.36 * u) / 950) * (0.78 + 0.085 * t + 0.47 * boost);
    let lead =
      (-0.68 +
        0.84 * (1 - (1 - clamp((t - 0.3) / 2.6)) ** 3) +
        0.045 * t +
        2.2 * Math.pow(clamp((t - 3.5) / 2.5), 3)) *
      w;
    ctx.globalCompositeOperation = "lighter";
    light(0, 36, D, "#5043ba", 0.11);
    for (let [dy, col, l] of [
      [40, "#536afb", 12],
      [38, "#ffd385", 4],
      [36, "white", 1.5],
      [48, "#a4eaff", 1],
    ] as const) {
      ctx.fillStyle = col;
      ctx.fillRect(-D, dy * scale, D + lead, l * scale);
    }
    for (let [a, b, k] of dust.slice(0, 210)) {
      let x = lead - ((a + t * 0.18 + boost) % 1) * D;
      ctx.fillStyle = k > 0.6 ? "#ffc891" : "#6d92fb";
      ctx.fillRect(x, (42 + b * b * 60) * scale, k * (8 + boost * 82), k * 2);
    }
    ctx.globalCompositeOperation = "source-over";
    ctx.translate(lead, 0);
    ctx.scale(scale, scale);
    express(t, boost);
    ctx.restore();
    if (warp > 0) {
      ctx.globalCompositeOperation = "lighter";
      ctx.globalAlpha = warp;
      let cx = w * (0.68 - 0.18 * warp),
        cy = h * (0.4 + 0.1 * warp);
      light(cx, cy, D * 0.8, "#007eca");
      for (let [a, b, k] of dust.slice(0, 330)) {
        let angle = a * 6.283,
          r = ((b + t * (0.65 + k * 0.38)) % 1) ** 2 * D,
          l = r * (1 + warp * k * 1.6);
        ctx.strokeStyle = k > 0.8 ? "#fff4ca" : k > 0.5 ? "#44c6fd" : "#715bf9";
        ctx.lineWidth = 0.3 + 2 * k;
        ctx.beginPath();
        ctx.moveTo(cx + r * Math.cos(angle), cy + r * Math.sin(angle));
        ctx.lineTo(cx + l * Math.cos(angle), cy + l * Math.sin(angle));
        ctx.stroke();
      }
      light(cx, cy, D * (0.1 + 2.5 * ease((t - 5.6) / 1.3)), "white");
      ctx.globalAlpha = ease((t - 6.02) / 0.8);
      ctx.fillStyle = "white";
      ctx.fillRect(0, 0, w, h);
    }
    ctx.restore();
  }
  function express(t: number, boost: number) {
    const gold = "#ffdc91",
      ice = "#acfaff",
      ink = "#08132f";
    function grad(y: number, z: number, ...colors: string[]) {
      let g = ctx.createLinearGradient(0, y, 0, z);
      colors.forEach((v, j) => g.addColorStop(j / (colors.length - 1), v));
      return g;
    }
    function path(
      d: string,
      f: string | CanvasGradient | null,
      s?: string,
      l = 1.6,
    ) {
      let a = new Path2D(d);
      if (f) {
        ctx.fillStyle = f;
        ctx.fill(a);
      }
      if (s) {
        ctx.strokeStyle = s;
        ctx.lineWidth = l;
        ctx.stroke(a);
      }
    }
    function box(
      x: number,
      y: number,
      w: number,
      h: number,
      r: number,
      f: string | CanvasGradient,
      s?: string,
    ) {
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, r);
      ctx.fillStyle = f;
      ctx.fill();
      if (s) {
        ctx.strokeStyle = s;
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
    }
    function dot(x: number, y: number, r: number, f: string | CanvasGradient) {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, 7);
      ctx.fillStyle = f;
      ctx.fill();
    }
    const blue = grad(
        -91,
        3,
        "#bddaff",
        "#214c88",
        "#0d1b46",
        "#172857",
        "#060c24",
      ),
      brass = grad(-100, 5, "#fffdd2", "#c68543", "#fff4b1", "#925527"),
      glass = grad(-83, -32, "#fffedb", "#a1faff", "#0882c5");
    function wheel(x: number, r: number) {
      ctx.save();
      ctx.translate(x, 35 - r);
      ctx.rotate(t * 4 + boost * 28);
      dot(0, 0, r + 1, ink);
      dot(0, 0, r - 1, gold);
      dot(0, 0, r - 3, "#142756");
      for (let i = 0; i < 12; i++) {
        ctx.rotate(Math.PI / 6);
        box(-1, 0, 2, r - 4, 0, "#7099c5");
      }
      dot(0, 0, r * 0.34, brass);
      dot(0, 0, r * 0.2, ice);
      ctx.restore();
    }
    for (let i = 0; i < 9; i++) {
      let x = -777 - i * 337;
      if ((x + 340) * ctx.getTransform().a < -ctx.getTransform().e - 150) break;
      box(x, -18, 340, 29, 4, ink, gold);
      box(x, -91, 326, 93, 13, blue, gold);
      box(x - 4, -97, 333, 10, 5, brass);
      for (let j = 0; j < 9; j++) {
        let a = x + 14 + j * 34;
        box(a, -74, 24, 39, 6, glass, gold);
        box(a, -64, 24, 2, 0, ink);
      }
      box(x, -25, 326, 3, 1, gold);
      box(x, -17, 326, 3, 1, ice);
      for (let j of [32, 76, 250, 294]) wheel(x + j, 18);
    }
    box(-449, -22, 418, 37, 6, ink, gold);
    box(-439, -99, 141, 94, 6, blue, gold);
    for (let x of [-426, -384, -342]) box(x, -85, 32, 49, 8, glass, gold);
    box(-307, -84, 264, 74, 30, blue, gold);
    for (let x of [-286, -235, -144, -78]) box(x, -86, 8, 76, 3, brass);
    path("M-122 -80L-132 -109H-78L-88 -80Z", blue, gold);
    box(-138, -117, 66, 11, 4, brass);
    box(-451, -109, 307, 12, 5, brass);
    box(-442, -106, 290, 3, 1, ice);
    path("M-68 -78 Q-18 -79 -19 -10L8 22H-83L-54 -5Z", blue, gold, 3);
    path("M-425 -16H-54L-6 15H-50L-94 -5H-425Z", brass);
    for (let x of [-407, -357, -103, -58]) wheel(x, 21);
    for (let x of [-292, -224, -156]) wheel(x, 33);
    box(-303, 3 + 9 * Math.sin(t * 5), 157, 6, 3, "#ceeaff", ink);
    path("M-261 -48H-125L-175 -40L-193 -26L-210 -40Z", brass);
    path("M-193 -66L-176 -48L-193 -30L-210 -48Z", "#1acfff", gold);
    ctx.save();
    ctx.translate(-420, -109);
    const crystal = grad(
      -187,
      0,
      "#eafaff",
      "#25d7fe",
      "#075abe",
      "#5036bc",
      "#aafaff",
    );
    ctx.globalCompositeOperation = "lighter";
    light(118, -86, 192, "#005793");
    ctx.globalCompositeOperation = "source-over";
    path("M18 -117 Q38 -77 31 -2H42Q44 -91 72 -107Z", crystal, ice, 3);
    path(
      "M4 -187Q-11 -140 14 -110Q78 -128 131 -25Q145 2 170 0L282 -2Q264 -23 202 -38L179 -56Q152 -31 122 -70L61 -153Q39 -181 4 -187Z",
      crystal,
      ice,
      4,
    );
    path(
      "M4 -187L38 -134L15 -111L60 -123L122 -70L77 -92L143 -15L179 -56L160 -9L224 -30L198 -3L282 -2L202 -38L165 -46L119 -76L61 -153Z",
      "#b7faff77",
      "#cffaff",
      1,
    );
    path("M14 -110Q78 -128 131 -25Q145 2 170 0L282 -2", null, gold, 5);
    path(
      "M5 -187Q42 -190 72 -147Q94 -115 128 -81Q155 -56 179 -56Q151 -28 122 -70L61 -153Q39 -181 5 -187Z",
      "#063779",
      ice,
    );
    path(
      "M24 -147L-23 -179L-5 -138L24 -132L48 -172L50 -139Z",
      "#7ddffc",
      gold,
      2,
    );
    for (let [x, y] of [
      [22, -141],
      [183, -47],
    ]) {
      path(
        "M" + x + " " + (y - 18) + "l14 17 -14 19 -14 -19Z",
        "#57deff",
        gold,
        3,
      );
      ctx.globalCompositeOperation = "lighter";
      light(x, y, 25, "#40cfff");
      light(x, y, 36 + 9 * Math.sin(5 * t), "white", 0.07);
      light(x, y, 6, "white", 4);
      ctx.globalCompositeOperation = "source-over";
    }
    ctx.restore();
    dot(-32, -61, 17, brass);
    dot(-32, -61, 12, "white");
    ctx.globalCompositeOperation = "lighter";
    light(-32, -61, 85 + boost * 90, "#ffb842");
    ctx.translate(-32, -61);
    ctx.rotate(0.418);
    light(0, 0, 170, "white", 0.024);
  }
  return { resize, draw };
}
