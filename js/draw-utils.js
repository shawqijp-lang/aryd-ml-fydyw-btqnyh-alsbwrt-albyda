/**
 * Hand-drawn whiteboard vector primitives and timeline path builders.
 * All paths compile to polylines so the marker tip can trace every stroke smoothly.
 */
window.WBDraw = (() => {
  const INK = "#181a1f";
  const INK_SOFT = "#2b2f36";
  const YELLOW = "#f6ce3e";
  const GREEN = "#48b962";
  const GRAY_SHADE = "#d8dce2";

  // Deterministic pseudo-random wobble for authentic sketchy hand-drawn feel
  function wobble(seed, amp = 0.9) {
    const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
    return ((x - Math.floor(x)) - 0.5) * 2 * amp;
  }

  function makePathCmd(points, opts = {}) {
    if (!points || points.length < 2) return null;
    const lengths = [0];
    let totalLen = 0;
    for (let i = 1; i < points.length; i++) {
      const dx = points[i][0] - points[i - 1][0];
      const dy = points[i][1] - points[i - 1][1];
      totalLen += Math.hypot(dx, dy);
      lengths.push(totalLen);
    }
    if (totalLen < 0.5) return null;
    return {
      type: "path",
      layer: opts.layer || "ink", // "ink" | "fill"
      points,
      lengths,
      totalLen,
      color: opts.color || INK,
      width: opts.width || 3.1,
      alpha: opts.alpha ?? 1,
      dashed: opts.dashed || null,
      markerColor: opts.markerColor || opts.color || INK,
      durationMs: opts.durationMs || Math.max(110, Math.min(1400, totalLen * 2.1)),
      focus: opts.focus || null
    };
  }

  function linePoints(x1, y1, x2, y2, jitter = 0.7, steps = 8) {
    const pts = [];
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const edgeFade = Math.sin(t * Math.PI);
      const jx = i === 0 || i === steps ? 0 : wobble(x1 + i * 7.1 + y2, jitter) * edgeFade;
      const jy = i === 0 || i === steps ? 0 : wobble(y1 + i * 5.3 + x2, jitter) * edgeFade;
      pts.push([x1 + (x2 - x1) * t + jx, y1 + (y2 - y1) * t + jy]);
    }
    return pts;
  }

  function rectPoints(x, y, w, h, r = 0, jitter = 0.65) {
    if (r <= 0) {
      return [
        ...linePoints(x, y, x + w, y, jitter, 6),
        ...linePoints(x + w, y, x + w, y + h, jitter, 6).slice(1),
        ...linePoints(x + w, y + h, x, y + h, jitter, 6).slice(1),
        ...linePoints(x, y + h, x, y, jitter, 6).slice(1)
      ];
    }
    const rr = Math.min(r, w / 2, h / 2);
    const pts = [];
    const pushArc = (cx, cy, a0, a1) => {
      const segs = 6;
      for (let i = 0; i <= segs; i++) {
        const a = a0 + ((a1 - a0) * i) / segs;
        pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]);
      }
    };
    pts.push(...linePoints(x + rr, y, x + w - rr, y, jitter, 5));
    pushArc(x + w - rr, y + rr, -Math.PI / 2, 0);
    pts.push(...linePoints(x + w, y + rr, x + w, y + h - rr, jitter, 5).slice(1));
    pushArc(x + w - rr, y + h - rr, 0, Math.PI / 2);
    pts.push(...linePoints(x + w - rr, y + h, x + rr, y + h, jitter, 5).slice(1));
    pushArc(x + rr, y + h - rr, Math.PI / 2, Math.PI);
    pts.push(...linePoints(x, y + h - rr, x, y + rr, jitter, 5).slice(1));
    pushArc(x + rr, y + rr, Math.PI, Math.PI * 1.5);
    return pts;
  }

  function circlePoints(cx, cy, r, startAngle = -Math.PI / 2, endAngle = Math.PI * 1.5, steps = 28, jitter = 0.55) {
    const pts = [];
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const a = startAngle + (endAngle - startAngle) * t;
      const rad = r + (i === 0 || i === steps ? 0 : wobble(cx + i * 3.7 + cy, jitter));
      pts.push([cx + Math.cos(a) * rad, cy + Math.sin(a) * rad]);
    }
    return pts;
  }

  function ellipsePoints(cx, cy, rx, ry, steps = 28, jitter = 0.45) {
    const pts = [];
    for (let i = 0; i <= steps; i++) {
      const a = -Math.PI / 2 + (Math.PI * 2 * i) / steps;
      const j = i === 0 || i === steps ? 0 : wobble(cx + i * 2.9, jitter);
      pts.push([cx + Math.cos(a) * (rx + j), cy + Math.sin(a) * (ry + j)]);
    }
    return pts;
  }

  function quadBezierPoints(p0, p1, p2, steps = 18) {
    const pts = [];
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const mt = 1 - t;
      pts.push([
        mt * mt * p0[0] + 2 * mt * t * p1[0] + t * t * p2[0],
        mt * mt * p0[1] + 2 * mt * t * p1[1] + t * t * p2[1]
      ]);
    }
    return pts;
  }

  function cubicBezierPoints(p0, p1, p2, p3, steps = 22) {
    const pts = [];
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const mt = 1 - t;
      pts.push([
        mt * mt * mt * p0[0] + 3 * mt * mt * t * p1[0] + 3 * mt * t * t * p2[0] + t * t * t * p3[0],
        mt * mt * mt * p0[1] + 3 * mt * mt * t * p1[1] + 3 * mt * t * t * p2[1] + t * t * t * p3[1]
      ]);
    }
    return pts;
  }

  function arrowHeadPaths(tipX, tipY, fromX, fromY, size = 11, opts = {}) {
    const angle = Math.atan2(tipY - fromY, tipX - fromX);
    const a1 = angle + Math.PI * 0.78;
    const a2 = angle - Math.PI * 0.78;
    const p1 = [tipX + Math.cos(a1) * size, tipY + Math.sin(a1) * size];
    const p2 = [tipX + Math.cos(a2) * size, tipY + Math.sin(a2) * size];
    return [
      makePathCmd([p1, [tipX, tipY], p2], {
        width: opts.width || 2.9,
        color: opts.color || INK,
        durationMs: 140
      })
    ].filter(Boolean);
  }

  function curvedArrow(p0, p1, p2, opts = {}) {
    const curvePts = quadBezierPoints(p0, p1, p2, 22);
    const prev = curvePts[curvePts.length - 3];
    const cmds = [
      makePathCmd(curvePts, {
        width: opts.width || 2.8,
        color: opts.color || INK,
        dashed: opts.dashed || null,
        durationMs: opts.durationMs || 380
      }),
      ...arrowHeadPaths(p2[0], p2[1], prev[0], prev[1], opts.headSize || 11, opts)
    ];
    return cmds.filter(Boolean);
  }

  function makeFillCmd(drawFn, cx, cy, markerColor = YELLOW, durationMs = 260, sweepRadius = 26) {
    return {
      type: "fill",
      layer: "fill",
      drawFn,
      cx,
      cy,
      sweepRadius,
      markerColor,
      durationMs
    };
  }

  function makeTextCmd(text, x, y, opts = {}) {
    return {
      type: "text",
      layer: "ink",
      text,
      x,
      y,
      fontSize: opts.fontSize || 34,
      fontWeight: opts.fontWeight || 800,
      fontFamily: opts.fontFamily || "Cairo, sans-serif",
      align: opts.align || "right",
      color: opts.color || INK,
      markerColor: opts.color || INK,
      durationMs: opts.durationMs || Math.max(360, text.length * 46)
    };
  }

  function makePauseCmd(durationMs = 250, label = "") {
    return { type: "pause", durationMs, label };
  }

  // Draw a polyline cmd at progress 0..1 and return current tip [x, y, angle]
  function renderPathProgress(ctx, cmd, progress) {
    const p = Math.max(0, Math.min(1, progress));
    if (p <= 0) return null;

    const targetLen = cmd.totalLen * p;
    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = cmd.color;
    ctx.lineWidth = cmd.width;
    ctx.globalAlpha = cmd.alpha;
    if (cmd.dashed) {
      ctx.setLineDash(cmd.dashed);
    }

    ctx.beginPath();
    ctx.moveTo(cmd.points[0][0], cmd.points[0][1]);

    let tipX = cmd.points[0][0];
    let tipY = cmd.points[0][1];
    let angle = 0;

    for (let i = 1; i < cmd.points.length; i++) {
      const lenStart = cmd.lengths[i - 1];
      const lenEnd = cmd.lengths[i];
      if (targetLen >= lenEnd) {
        ctx.lineTo(cmd.points[i][0], cmd.points[i][1]);
        tipX = cmd.points[i][0];
        tipY = cmd.points[i][1];
        angle = Math.atan2(cmd.points[i][1] - cmd.points[i - 1][1], cmd.points[i][0] - cmd.points[i - 1][0]);
      } else {
        const segLen = lenEnd - lenStart;
        const t = segLen > 0 ? (targetLen - lenStart) / segLen : 0;
        tipX = cmd.points[i - 1][0] + (cmd.points[i][0] - cmd.points[i - 1][0]) * t;
        tipY = cmd.points[i - 1][1] + (cmd.points[i][1] - cmd.points[i - 1][1]) * t;
        angle = Math.atan2(cmd.points[i][1] - cmd.points[i - 1][1], cmd.points[i][0] - cmd.points[i - 1][0]);
        ctx.lineTo(tipX, tipY);
        break;
      }
    }

    ctx.stroke();
    ctx.restore();
    return { x: tipX, y: tipY, angle };
  }

  // Draw the static metallic whiteboard frame and marker tray
  function drawWhiteboardFrame(ctx, W = 720, H = 1280) {
    // Inner dry-erase board background with gentle radial illumination
    const bgGrad = ctx.createRadialGradient(W * 0.45, H * 0.38, 60, W * 0.5, H * 0.5, H * 0.72);
    bgGrad.addColorStop(0, "#fafaf8");
    bgGrad.addColorStop(0.65, "#f2f3f1");
    bgGrad.addColorStop(1, "#e5e7e9");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    // Subtle board surface grain / vertical sheen
    const sheen = ctx.createLinearGradient(0, 0, W, 0);
    sheen.addColorStop(0, "rgba(0,0,0,0.035)");
    sheen.addColorStop(0.08, "rgba(255,255,255,0)");
    sheen.addColorStop(0.92, "rgba(255,255,255,0)");
    sheen.addColorStop(1, "rgba(0,0,0,0.04)");
    ctx.fillStyle = sheen;
    ctx.fillRect(0, 0, W, H);

    // Inner drop shadow along top & sides of frame
    const frameThick = 16;
    const trayHeight = 46;

    ctx.save();
    ctx.fillStyle = "rgba(0,0,0,0.06)";
    ctx.fillRect(frameThick, frameThick, W - frameThick * 2, 7);
    ctx.fillRect(frameThick, frameThick, 5, H - frameThick - trayHeight);
    ctx.fillRect(W - frameThick - 5, frameThick, 5, H - frameThick - trayHeight);
    ctx.restore();

    // Aluminum frame bars
    const metalGradV = ctx.createLinearGradient(0, 0, frameThick, 0);
    metalGradV.addColorStop(0, "#8f959d");
    metalGradV.addColorStop(0.4, "#d4d8dd");
    metalGradV.addColorStop(0.85, "#a7adb5");
    metalGradV.addColorStop(1, "#6c7179");
    ctx.fillStyle = metalGradV;
    ctx.fillRect(0, 0, frameThick, H);

    const metalGradR = ctx.createLinearGradient(W - frameThick, 0, W, 0);
    metalGradR.addColorStop(0, "#6c7179");
    metalGradR.addColorStop(0.25, "#c5cad0");
    metalGradR.addColorStop(0.8, "#9aa0a8");
    metalGradR.addColorStop(1, "#5d6269");
    ctx.fillStyle = metalGradR;
    ctx.fillRect(W - frameThick, 0, frameThick, H);

    const metalGradTop = ctx.createLinearGradient(0, 0, 0, frameThick);
    metalGradTop.addColorStop(0, "#868c94");
    metalGradTop.addColorStop(0.45, "#d8dce1");
    metalGradTop.addColorStop(1, "#6d727a");
    ctx.fillStyle = metalGradTop;
    ctx.fillRect(0, 0, W, frameThick);

    // Dark gray corner caps
    ctx.fillStyle = "#34383e";
    ctx.fillRect(0, 0, 26, 20);
    ctx.fillRect(0, 0, 20, 26);
    ctx.fillRect(W - 26, 0, 26, 20);
    ctx.fillRect(W - 20, 0, 20, 26);

    // Bottom marker tray
    const trayY = H - trayHeight;
    const trayGrad = ctx.createLinearGradient(0, trayY, 0, H);
    trayGrad.addColorStop(0, "#757b83");
    trayGrad.addColorStop(0.18, "#d4d8de");
    trayGrad.addColorStop(0.55, "#aeb4bc");
    trayGrad.addColorStop(0.9, "#6e747c");
    trayGrad.addColorStop(1, "#4e5359");
    ctx.fillStyle = trayGrad;
    ctx.fillRect(0, trayY, W, trayHeight);

    // Tray lip shadow
    ctx.fillStyle = "rgba(0,0,0,0.22)";
    ctx.fillRect(frameThick, trayY + 2, W - frameThick * 2, 4);

    // Draw 3 dry-erase markers resting in the tray (Black, Green, Yellow — matching reference!)
    drawTrayMarker(ctx, 130, trayY + 12, 136, "#1f2226");
    drawTrayMarker(ctx, 286, trayY + 11, 142, "#35a452");
    drawTrayMarker(ctx, 452, trayY + 12, 138, "#ebc334");
  }

  function drawTrayMarker(ctx, x, y, len, capColor) {
    ctx.save();
    // Shadow
    ctx.fillStyle = "rgba(0,0,0,0.28)";
    ctx.beginPath();
    ctx.roundRect(x + 2, y + 6, len, 14, 5);
    ctx.fill();

    // White barrel
    const barrelGrad = ctx.createLinearGradient(0, y, 0, y + 15);
    barrelGrad.addColorStop(0, "#f8f9fa");
    barrelGrad.addColorStop(0.55, "#e6e8ec");
    barrelGrad.addColorStop(1, "#bfc4cb");
    ctx.fillStyle = barrelGrad;
    ctx.beginPath();
    ctx.roundRect(x, y, len * 0.72, 15, 4);
    ctx.fill();

    // Colored cap
    const capGrad = ctx.createLinearGradient(0, y, 0, y + 16);
    capGrad.addColorStop(0, capColor);
    capGrad.addColorStop(0.6, capColor);
    capGrad.addColorStop(1, "rgba(0,0,0,0.45)");
    ctx.fillStyle = capGrad;
    ctx.beginPath();
    ctx.roundRect(x + len * 0.68, y - 1, len * 0.32, 17, 4);
    ctx.fill();

    // Cap stripe
    ctx.fillStyle = "rgba(255,255,255,0.22)";
    ctx.fillRect(x + len * 0.71, y + 2, len * 0.25, 3);
    ctx.restore();
  }

  return {
    INK,
    INK_SOFT,
    YELLOW,
    GREEN,
    GRAY_SHADE,
    makePathCmd,
    makeFillCmd,
    makeTextCmd,
    makePauseCmd,
    linePoints,
    rectPoints,
    circlePoints,
    ellipsePoints,
    quadBezierPoints,
    cubicBezierPoints,
    arrowHeadPaths,
    curvedArrow,
    renderPathProgress,
    drawWhiteboardFrame
  };
})();
