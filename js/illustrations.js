/**
 * Hand-drawn whiteboard illustrations & modular infographic helpers.
 * Built on WBDraw polyline commands so the drawing hand traces every stroke.
 */
window.WBIllustrations = (() => {
  const D = window.WBDraw;

  const AMBER = "#f5a623";
  const RED_SOFT = "#e45757";
  const BLUE_SOFT = "#3d8bfd";

  function pushIf(arr, cmd) {
    if (cmd) arr.push(cmd);
  }

  function addRect(cmds, x, y, w, h, r = 8, opts = {}) {
    pushIf(cmds, D.makePathCmd(D.rectPoints(x, y, w, h, r, opts.jitter ?? 0.6), opts));
  }

  function addLine(cmds, x1, y1, x2, y2, opts = {}) {
    pushIf(cmds, D.makePathCmd(D.linePoints(x1, y1, x2, y2, opts.jitter ?? 0.65, opts.steps ?? 7), opts));
  }

  function addCircle(cmds, cx, cy, r, opts = {}) {
    pushIf(
      cmds,
      D.makePathCmd(
        D.circlePoints(cx, cy, r, opts.startAngle ?? -Math.PI / 2, opts.endAngle ?? Math.PI * 1.5, opts.steps ?? 24, opts.jitter ?? 0.5),
        opts
      )
    );
  }

  function addFillBox(cmds, x, y, w, h, r, color, alpha = 0.85, durationMs = 200) {
    cmds.push(
      D.makeFillCmd(
        (ctx) => {
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.fillStyle = color;
          ctx.beginPath();
          ctx.roundRect(x, y, w, h, r);
          ctx.fill();
          ctx.restore();
        },
        x + w / 2,
        y + h / 2,
        color,
        durationMs,
        Math.max(w, h) * 0.45
      )
    );
  }

  function addFillCircle(cmds, cx, cy, r, color, alpha = 0.88, durationMs = 190) {
    cmds.push(
      D.makeFillCmd(
        (ctx) => {
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.fillStyle = color;
          ctx.beginPath();
          ctx.arc(cx, cy, r, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        },
        cx,
        cy,
        color,
        durationMs,
        r
      )
    );
  }

  // Reusable mini sketchy icons (centered around cx, cy)
  function iconBuilding(cmds, cx, cy, scale = 1, label = "") {
    const w = 68 * scale;
    const h = 76 * scale;
    const x = cx - w / 2;
    const y = cy - h / 2;

    // Main block + side wing
    addRect(cmds, x, y + 12 * scale, w * 0.72, h - 12 * scale, 3, { width: 2.8, durationMs: 360 });
    addRect(cmds, x + w * 0.72, y + 28 * scale, w * 0.28, h - 28 * scale, 2, { width: 2.5, durationMs: 240 });

    if (label) {
      addRect(cmds, x + 6 * scale, y - 4 * scale, w * 0.56, 16 * scale, 2, { width: 2.2, durationMs: 180 });
      cmds.push(D.makeTextCmd(label, x + w * 0.34, y + 7 * scale, { fontSize: 11 * scale, align: "center", durationMs: 180 }));
    }

    // Windows grid
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 3; col++) {
        addRect(
          cmds,
          x + (7 + col * 14) * scale,
          y + (20 + row * 14) * scale,
          9 * scale,
          9 * scale,
          1,
          { width: 1.9, durationMs: 75 }
        );
      }
    }
    // Door
    addRect(cmds, x + w * 0.28, y + h - 18 * scale, 13 * scale, 18 * scale, 1, { width: 2.2, durationMs: 120 });
    // Base line
    addLine(cmds, x - 10 * scale, y + h, x + w + 10 * scale, y + h, { width: 2.4, durationMs: 150 });
  }

  function iconLightbulb(cmds, cx, cy, scale = 1, withLeaf = false) {
    const r = 24 * scale;
    // Bulb glass outline
    const pts = [
      [cx - 9 * scale, cy + 19 * scale],
      ...D.circlePoints(cx, cy - 3 * scale, r, Math.PI * 0.72, Math.PI * 2.28, 22, 0.45),
      [cx + 9 * scale, cy + 19 * scale]
    ];
    pushIf(cmds, D.makePathCmd(pts, { width: 2.9, durationMs: 320 }));

    // Screw base
    addRect(cmds, cx - 9 * scale, cy + 19 * scale, 18 * scale, 12 * scale, 3, { width: 2.4, durationMs: 140 });
    addLine(cmds, cx - 8 * scale, cy + 24 * scale, cx + 8 * scale, cy + 24 * scale, { width: 2.1, durationMs: 80 });
    addLine(cmds, cx - 6 * scale, cy + 31 * scale, cx + 6 * scale, cy + 31 * scale, { width: 2.3, durationMs: 80 });

    if (withLeaf) {
      // Green eco leaf inside/overlapping bulb
      const leafPts = [
        [cx - 2 * scale, cy + 15 * scale],
        ...D.quadBezierPoints([cx - 2 * scale, cy + 15 * scale], [cx + 22 * scale, cy + 6 * scale], [cx + 24 * scale, cy - 18 * scale], 12),
        ...D.quadBezierPoints([cx + 24 * scale, cy - 18 * scale], [cx - 4 * scale, cy - 14 * scale], [cx - 2 * scale, cy + 15 * scale], 12)
      ];
      pushIf(cmds, D.makePathCmd(leafPts, { width: 2.5, durationMs: 260 }));
      addLine(cmds, cx - 1 * scale, cy + 14 * scale, cx + 18 * scale, cy - 12 * scale, { width: 1.9, durationMs: 110 });
      cmds.push(
        D.makeFillCmd(
          (ctx) => {
            ctx.save();
            ctx.globalAlpha = 0.85;
            ctx.fillStyle = D.GREEN;
            ctx.beginPath();
            ctx.moveTo(cx - 2 * scale, cy + 15 * scale);
            ctx.quadraticCurveTo(cx + 22 * scale, cy + 6 * scale, cx + 24 * scale, cy - 18 * scale);
            ctx.quadraticCurveTo(cx - 4 * scale, cy - 14 * scale, cx - 2 * scale, cy + 15 * scale);
            ctx.fill();
            ctx.restore();
          },
          cx + 10 * scale,
          cy - 2 * scale,
          D.GREEN,
          220,
          20 * scale
        )
      );
    } else {
      // Yellow glow fill & filament
      addFillCircle(cmds, cx, cy - 3 * scale, r * 0.84, D.YELLOW, 0.86, 200);
      addLine(cmds, cx - 5 * scale, cy + 17 * scale, cx - 5 * scale, cy + 1 * scale, { width: 1.9, durationMs: 90 });
      addLine(cmds, cx + 5 * scale, cy + 17 * scale, cx + 5 * scale, cy + 1 * scale, { width: 1.9, durationMs: 90 });
      pushIf(
        cmds,
        D.makePathCmd(
          [
            [cx - 6 * scale, cy + 1 * scale],
            [cx - 2 * scale, cy - 5 * scale],
            [cx + 2 * scale, cy + 1 * scale],
            [cx + 6 * scale, cy - 5 * scale]
          ],
          { width: 1.9, durationMs: 120 }
        )
      );
    }

    // Light rays
    const rayAngles = [-Math.PI * 0.85, -Math.PI * 0.5, -Math.PI * 0.15, 0.15, Math.PI - 0.15];
    rayAngles.forEach((a) => {
      addLine(
        cmds,
        cx + Math.cos(a) * (r + 7 * scale),
        cy - 3 * scale + Math.sin(a) * (r + 7 * scale),
        cx + Math.cos(a) * (r + 15 * scale),
        cy - 3 * scale + Math.sin(a) * (r + 15 * scale),
        { width: 2.2, durationMs: 65 }
      );
    });
  }

  function iconCheckmark(cmds, cx, cy, scale = 1, color = D.GREEN) {
    const pts = [
      [cx - 18 * scale, cy + 2 * scale],
      [cx - 5 * scale, cy + 16 * scale],
      [cx + 22 * scale, cy - 16 * scale]
    ];
    pushIf(cmds, D.makePathCmd(pts, { width: 6.5 * scale, color, durationMs: 220 }));
    pushIf(cmds, D.makePathCmd(pts, { width: 2.4 * scale, color: D.INK, durationMs: 160 }));
  }

  function iconWarning(cmds, cx, cy, scale = 1) {
    const pts = [
      [cx, cy - 22 * scale],
      [cx + 22 * scale, cy + 16 * scale],
      [cx - 22 * scale, cy + 16 * scale],
      [cx, cy - 22 * scale]
    ];
    cmds.push(
      D.makeFillCmd(
        (ctx) => {
          ctx.save();
          ctx.globalAlpha = 0.9;
          ctx.fillStyle = D.YELLOW;
          ctx.beginPath();
          ctx.moveTo(cx, cy - 20 * scale);
          ctx.lineTo(cx + 20 * scale, cy + 15 * scale);
          ctx.lineTo(cx - 20 * scale, cy + 15 * scale);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        },
        cx,
        cy,
        D.YELLOW,
        180,
        18 * scale
      )
    );
    pushIf(cmds, D.makePathCmd(pts, { width: 2.7, durationMs: 220 }));
    addLine(cmds, cx, cy - 8 * scale, cx, cy + 4 * scale, { width: 3.1, durationMs: 90 });
    addCircle(cmds, cx, cy + 10 * scale, 1.8 * scale, { width: 2.6, steps: 8, durationMs: 60 });
  }

  function iconWaterDrop(cmds, cx, cy, scale = 1) {
    const pts = [
      [cx, cy - 28 * scale],
      ...D.cubicBezierPoints(
        [cx, cy - 28 * scale],
        [cx + 24 * scale, cy + 2 * scale],
        [cx + 22 * scale, cy + 24 * scale],
        [cx, cy + 26 * scale],
        14
      ),
      ...D.cubicBezierPoints(
        [cx, cy + 26 * scale],
        [cx - 22 * scale, cy + 24 * scale],
        [cx - 24 * scale, cy + 2 * scale],
        [cx, cy - 28 * scale],
        14
      )
    ];
    cmds.push(
      D.makeFillCmd(
        (ctx) => {
          ctx.save();
          ctx.globalAlpha = 0.35;
          ctx.fillStyle = BLUE_SOFT;
          ctx.beginPath();
          ctx.moveTo(cx, cy - 26 * scale);
          ctx.bezierCurveTo(cx + 22 * scale, cy + 2 * scale, cx + 20 * scale, cy + 22 * scale, cx, cy + 24 * scale);
          ctx.bezierCurveTo(cx - 20 * scale, cy + 22 * scale, cx - 22 * scale, cy + 2 * scale, cx, cy - 26 * scale);
          ctx.fill();
          ctx.restore();
        },
        cx,
        cy + 4 * scale,
        BLUE_SOFT,
        200,
        20 * scale
      )
    );
    pushIf(cmds, D.makePathCmd(pts, { width: 2.8, durationMs: 290 }));
    // Highlight shine
    pushIf(
      cmds,
      D.makePathCmd(
        D.quadBezierPoints([cx - 8 * scale, cy + 4 * scale], [cx - 10 * scale, cy + 13 * scale], [cx - 3 * scale, cy + 17 * scale], 8),
        { width: 2.1, durationMs: 90 }
      )
    );
  }

  function iconBolt(cmds, cx, cy, scale = 1) {
    const pts = [
      [cx + 5 * scale, cy - 26 * scale],
      [cx - 14 * scale, cy + 2 * scale],
      [cx - 1 * scale, cy + 2 * scale],
      [cx - 7 * scale, cy + 26 * scale],
      [cx + 16 * scale, cy - 3 * scale],
      [cx + 2 * scale, cy - 3 * scale],
      [cx + 5 * scale, cy - 26 * scale]
    ];
    cmds.push(
      D.makeFillCmd(
        (ctx) => {
          ctx.save();
          ctx.globalAlpha = 0.88;
          ctx.fillStyle = D.YELLOW;
          ctx.beginPath();
          pts.forEach(([px, py], idx) => (idx === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
          ctx.fill();
          ctx.restore();
        },
        cx,
        cy,
        D.YELLOW,
        190,
        20 * scale
      )
    );
    pushIf(cmds, D.makePathCmd(pts, { width: 2.7, durationMs: 260 }));
  }

  function iconHospitalCross(cmds, cx, cy, scale = 1) {
    addRect(cmds, cx - 24 * scale, cy - 24 * scale, 48 * scale, 48 * scale, 10 * scale, { width: 2.7, durationMs: 240 });
    const t = 7 * scale;
    const arm = 15 * scale;
    const crossPts = [
      [cx - t, cy - arm], [cx + t, cy - arm], [cx + t, cy - t],
      [cx + arm, cy - t], [cx + arm, cy + t], [cx + t, cy + t],
      [cx + t, cy + arm], [cx - t, cy + arm], [cx - t, cy + t],
      [cx - arm, cy + t], [cx - arm, cy - t], [cx - t, cy - t],
      [cx - t, cy - arm]
    ];
    cmds.push(
      D.makeFillCmd(
        (ctx) => {
          ctx.save();
          ctx.globalAlpha = 0.85;
          ctx.fillStyle = RED_SOFT;
          ctx.beginPath();
          crossPts.forEach(([px, py], i) => (i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
          ctx.fill();
          ctx.restore();
        },
        cx,
        cy,
        RED_SOFT,
        170,
        16 * scale
      )
    );
    pushIf(cmds, D.makePathCmd(crossPts, { width: 2.3, durationMs: 240 }));
  }

  function iconFuelPump(cmds, cx, cy, scale = 1) {
    addRect(cmds, cx - 18 * scale, cy - 24 * scale, 30 * scale, 48 * scale, 5 * scale, { width: 2.7, durationMs: 240 });
    addRect(cmds, cx - 13 * scale, cy - 18 * scale, 20 * scale, 14 * scale, 2 * scale, { width: 2.1, durationMs: 130 });
    addFillBox(cmds, cx - 12 * scale, cy - 17 * scale, 18 * scale, 12 * scale, 2, D.YELLOW, 0.8, 120);
    // Hose
    pushIf(
      cmds,
      D.makePathCmd(
        D.cubicBezierPoints(
          [cx + 12 * scale, cy - 8 * scale],
          [cx + 26 * scale, cy - 8 * scale],
          [cx + 24 * scale, cy + 20 * scale],
          [cx + 16 * scale, cy + 16 * scale],
          14
        ),
        { width: 2.4, durationMs: 180 }
      )
    );
    addLine(cmds, cx - 22 * scale, cy + 24 * scale, cx + 18 * scale, cy + 24 * scale, { width: 2.8, durationMs: 110 });
  }

  function iconWrench(cmds, cx, cy, scale = 1) {
    addLine(cmds, cx - 16 * scale, cy + 16 * scale, cx + 12 * scale, cy - 12 * scale, { width: 4.5 * scale, color: D.INK_SOFT, durationMs: 180 });
    addCircle(cmds, cx + 14 * scale, cy - 14 * scale, 10 * scale, {
      startAngle: 0.4,
      endAngle: Math.PI * 1.9,
      width: 2.8,
      durationMs: 160
    });
    addCircle(cmds, cx - 17 * scale, cy + 17 * scale, 6 * scale, { width: 2.5, durationMs: 110 });
  }

  function iconBed(cmds, cx, cy, scale = 1) {
    addLine(cmds, cx - 28 * scale, cy + 14 * scale, cx - 28 * scale, cy - 14 * scale, { width: 2.8, durationMs: 120 });
    addLine(cmds, cx - 28 * scale, cy + 4 * scale, cx + 28 * scale, cy + 4 * scale, { width: 2.8, durationMs: 150 });
    addLine(cmds, cx + 28 * scale, cy + 14 * scale, cx + 28 * scale, cy - 2 * scale, { width: 2.8, durationMs: 110 });
    addRect(cmds, cx - 23 * scale, cy - 8 * scale, 14 * scale, 9 * scale, 3 * scale, { width: 2.1, durationMs: 110 });
    addFillBox(cmds, cx - 8 * scale, cy - 6 * scale, 34 * scale, 10 * scale, 3, D.GREEN, 0.72, 160);
    addRect(cmds, cx - 8 * scale, cy - 6 * scale, 34 * scale, 10 * scale, 3 * scale, { width: 2.2, durationMs: 140 });
  }

  function iconCoins(cmds, cx, cy, scale = 1) {
    for (let i = 0; i < 3; i++) {
      const yy = cy + (12 - i * 10) * scale;
      cmds.push(D.makePathCmd(D.ellipsePoints(cx, yy, 20 * scale, 7 * scale, 18), { width: 2.4, durationMs: 140 }));
    }
    addFillCircle(cmds, cx, cy - 8 * scale, 10 * scale, D.YELLOW, 0.75, 140);
  }

  function iconPeopleGroup(cmds, cx, cy, scale = 1) {
    const xs = [-16, 0, 16];
    xs.forEach((dx, idx) => {
      const px = cx + dx * scale;
      const py = cy + (idx === 1 ? -4 : 2) * scale;
      addCircle(cmds, px, py - 10 * scale, 6.5 * scale, { width: 2.3, steps: 14, durationMs: 100 });
      pushIf(
        cmds,
        D.makePathCmd(
          D.quadBezierPoints([px - 9 * scale, py + 14 * scale], [px, py - 2 * scale], [px + 9 * scale, py + 14 * scale], 10),
          { width: 2.3, durationMs: 110 }
        )
      );
    });
  }

  function iconAC(cmds, cx, cy, tempLabel = "24°C") {
    addRect(cmds, cx - 85, cy - 34, 170, 58, 9, { width: 2.9, durationMs: 360 });
    addLine(cmds, cx - 78, cy + 12, cx + 78, cy + 12, { width: 2.1, durationMs: 160 });
    addRect(cmds, cx + 32, cy - 22, 42, 20, 3, { width: 2.1, durationMs: 150 });
    addFillBox(cmds, cx + 33, cy - 21, 40, 18, 2, D.GRAY_SHADE, 0.85, 120);
    cmds.push(D.makeTextCmd(tempLabel, cx + 53, cy - 8, { fontSize: 13, align: "center", durationMs: 140 }));
    // Air waves
    for (let i = -2; i <= 2; i++) {
      const wx = cx + i * 26;
      pushIf(
        cmds,
        D.makePathCmd(
          D.quadBezierPoints([wx, cy + 30], [wx - 4, cy + 42], [wx - 10, cy + 50], 7),
          { width: 2.1, durationMs: 80 }
        )
      );
    }
  }

  // Sketchy whiteboard card box
  function addSketchCard(cmds, x, y, w, h, accentColor = D.YELLOW, headerRibbon = false) {
    addFillBox(cmds, x + 5, y + 6, w, h, 14, D.GRAY_SHADE, 0.42, 140);
    if (headerRibbon) {
      addFillBox(cmds, x + 2, y + 2, w - 4, 34, 10, accentColor, 0.72, 150);
    }
    addRect(cmds, x, y, w, h, 14, { width: 2.8, durationMs: 300 });
  }

  // Common Scene Header used across all 8 Executive Report slides
  function addReportSlideHeader(cmds, sceneNum, title, subtitle) {
    // Top-right badge pill
    addFillBox(cmds, 520, 46, 150, 42, 21, D.YELLOW, 0.92, 160);
    addRect(cmds, 520, 46, 150, 42, 21, { width: 2.7, durationMs: 220 });
    cmds.push(D.makeTextCmd(sceneNum, 595, 74, { fontSize: 21, fontWeight: 900, align: "center", durationMs: 220 }));

    // Top-left mini report tag
    cmds.push(D.makeTextCmd("التقرير الإداري | أكتوبر 2026", 44, 72, {
      fontSize: 16,
      fontWeight: 700,
      align: "left",
      color: D.INK_SOFT,
      durationMs: 260
    }));

    // Main Scene Title
    cmds.push(D.makeTextCmd(title, 668, 142, { fontSize: 38, fontWeight: 900, align: "right", durationMs: 420 }));
    if (subtitle) {
      cmds.push(D.makeTextCmd(subtitle, 668, 180, { fontSize: 20, fontWeight: 700, align: "right", color: D.INK_SOFT, durationMs: 320 }));
    }

    // Sketchy underline across board
    addLine(cmds, 668, 198, 52, 198, { width: 3.1, durationMs: 280 });
    addLine(cmds, 668, 203, 450, 203, { width: 2.2, color: D.GREEN, durationMs: 180 });
  }

  function addFooterNote(cmds, text, y = 1135, color = D.YELLOW) {
    addFillBox(cmds, 48, y, 624, 58, 12, color, 0.38, 180);
    addRect(cmds, 48, y, 624, 58, 12, { width: 2.3, dashed: [8, 6], durationMs: 260 });
    cmds.push(D.makeTextCmd(text, 360, y + 36, { fontSize: 19, fontWeight: 800, align: "center", durationMs: 420 }));
  }

  return {
    AMBER,
    RED_SOFT,
    BLUE_SOFT,
    pushIf,
    addRect,
    addLine,
    addCircle,
    addFillBox,
    addFillCircle,
    iconBuilding,
    iconLightbulb,
    iconCheckmark,
    iconWarning,
    iconWaterDrop,
    iconBolt,
    iconHospitalCross,
    iconFuelPump,
    iconWrench,
    iconBed,
    iconCoins,
    iconPeopleGroup,
    iconAC,
    addSketchCard,
    addReportSlideHeader,
    addFooterNote
  };
})();
