/**
 * Whiteboard Timeline, Smart Camera, High-FPS Incremental Renderer, and MediaRecorder Video Exporter.
 */
window.WBEngine = (() => {
  const D = window.WBDraw;
  const H = window.WBHand;
  const A = window.WBAudio;

  const BOARD_W = 720;
  const BOARD_H = 1280;

  let mainCanvas = null;
  let mainCtx = null;

  // Offscreen static & incremental layers for crisp 60fps playback
  const frameCanvas = document.createElement("canvas");
  frameCanvas.width = BOARD_W;
  frameCanvas.height = BOARD_H;
  const frameCtx = frameCanvas.getContext("2d");

  const fillCanvas = document.createElement("canvas");
  fillCanvas.width = BOARD_W;
  fillCanvas.height = BOARD_H;
  const fillCtx = fillCanvas.getContext("2d");

  const inkCanvas = document.createElement("canvas");
  inkCanvas.width = BOARD_W;
  inkCanvas.height = BOARD_H;
  const inkCtx = inkCanvas.getContext("2d");

  // Pre-render metallic whiteboard frame once
  D.drawWhiteboardFrame(frameCtx, BOARD_W, BOARD_H);

  let template = null;
  let slides = []; // [{ scene, cmds, totalMs, startMs, endMs }]
  let totalDurationMs = 1000;

  let currentMs = 0;
  let playing = false;
  let speed = 1;
  let cameraMode = "full"; // "full" | "follow"
  let showHand = true;

  let rafId = null;
  let lastFrameTime = 0;

  // Incremental stamp cache state
  let stampedSlideIdx = -1;
  let stampedCmdCount = 0;

  // Smooth camera & hand state
  let camX = BOARD_W / 2;
  let camY = BOARD_H / 2;
  let camZoom = 1;
  let smoothHandX = 580;
  let smoothHandY = 1060;
  let lastNotifiedSlide = -1;

  // Callbacks
  let onProgress = null;
  let onStateChange = null;
  let onSceneChange = null;

  // Export state
  let exporting = false;
  let exportCancelled = false;
  let activeRecorder = null;

  function init(canvasEl, callbacks = {}) {
    mainCanvas = canvasEl;
    mainCtx = mainCanvas.getContext("2d");
    onProgress = callbacks.onProgress || null;
    onStateChange = callbacks.onStateChange || null;
    onSceneChange = callbacks.onSceneChange || null;
  }

  function loadTemplate(tpl) {
    pause();
    template = tpl;
    slides = [];
    let cursorMs = 0;

    if (tpl.mode === "single") {
      const cmds = [];
      tpl.buildSingleBoard(cmds, tpl.scenes);
      const dur = cmds.reduce((acc, c) => acc + (c.durationMs || 0), 0);
      slides.push({
        scene: tpl.scenes[0] || { badge: "لوحة كاملة", title: tpl.title, voiceover: "" },
        cmds,
        totalMs: Math.max(500, dur),
        startMs: 0,
        endMs: Math.max(500, dur)
      });
      totalDurationMs = Math.max(500, dur);
    } else {
      tpl.scenes.forEach((scene, idx) => {
        const cmds = [];
        scene.build(cmds, scene, idx);
        const dur = cmds.reduce((acc, c) => acc + (c.durationMs || 0), 0);
        const safeDur = Math.max(800, dur);
        slides.push({
          scene,
          cmds,
          totalMs: safeDur,
          startMs: cursorMs,
          endMs: cursorMs + safeDur
        });
        cursorMs += safeDur;
      });
      totalDurationMs = Math.max(1000, cursorMs);
    }

    lastNotifiedSlide = -1;
    seekToMs(0, true);
  }

  function findSlideAtMs(ms) {
    if (!slides.length) return { idx: 0, localMs: 0, slide: null };
    const clamped = Math.max(0, Math.min(totalDurationMs, ms));
    for (let i = 0; i < slides.length; i++) {
      if (clamped <= slides[i].endMs || i === slides.length - 1) {
        return {
          idx: i,
          localMs: Math.max(0, Math.min(slides[i].totalMs, clamped - slides[i].startMs)),
          slide: slides[i]
        };
      }
    }
    return { idx: 0, localMs: 0, slide: slides[0] };
  }

  function clearLayers() {
    fillCtx.clearRect(0, 0, BOARD_W, BOARD_H);
    inkCtx.clearRect(0, 0, BOARD_W, BOARD_H);
    stampedCmdCount = 0;
  }

  function drawFullText(ctx, cmd) {
    ctx.save();
    ctx.font = `${cmd.fontWeight} ${cmd.fontSize}px ${cmd.fontFamily}`;
    ctx.fillStyle = cmd.color;
    ctx.textAlign = cmd.align;
    ctx.textBaseline = "alphabetic";
    ctx.direction = "rtl";
    ctx.fillText(cmd.text, cmd.x, cmd.y);
    ctx.restore();
  }

  function measureTextBox(ctx, cmd) {
    ctx.save();
    ctx.font = `${cmd.fontWeight} ${cmd.fontSize}px ${cmd.fontFamily}`;
    const width = Math.max(12, ctx.measureText(cmd.text).width);
    ctx.restore();

    let rightX = cmd.x;
    if (cmd.align === "center") rightX = cmd.x + width / 2;
    else if (cmd.align === "left") rightX = cmd.x + width;
    const leftX = rightX - width;
    return { leftX, rightX, width };
  }

  function stampCommand(cmd) {
    if (cmd.type === "path") {
      const targetCtx = cmd.layer === "fill" ? fillCtx : inkCtx;
      D.renderPathProgress(targetCtx, cmd, 1);
    } else if (cmd.type === "fill") {
      cmd.drawFn(fillCtx, 1);
    } else if (cmd.type === "text") {
      drawFullText(inkCtx, cmd);
    }
  }

  function renderActiveCommand(cmd, progress, tSec) {
    const p = Math.max(0, Math.min(1, progress));
    if (cmd.type === "path") {
      const targetCtx = cmd.layer === "fill" ? fillCtx : inkCtx;
      const tip = D.renderPathProgress(targetCtx, cmd, p);
      if (tip) {
        return { x: tip.x, y: tip.y, markerColor: cmd.markerColor, drawing: true };
      }
    } else if (cmd.type === "fill") {
      fillCtx.save();
      fillCtx.globalAlpha = p;
      cmd.drawFn(fillCtx, p);
      fillCtx.restore();
      const angle = p * Math.PI * 5;
      const r = cmd.sweepRadius * (1 - p * 0.45) * 0.6;
      return {
        x: cmd.cx + Math.cos(angle) * r,
        y: cmd.cy + Math.sin(angle) * r * 0.6,
        markerColor: cmd.markerColor,
        drawing: true
      };
    } else if (cmd.type === "text") {
      const { leftX, rightX, width } = measureTextBox(inkCtx, cmd);
      const revealW = width * p;
      const clipLeft = rightX - revealW;

      inkCtx.save();
      inkCtx.beginPath();
      inkCtx.rect(clipLeft - 6, cmd.y - cmd.fontSize * 1.15, revealW + 12, cmd.fontSize * 1.55);
      inkCtx.clip();
      drawFullText(inkCtx, cmd);
      inkCtx.restore();

      // Hand moves right-to-left along Arabic text with natural writing wave
      const wave = Math.sin(p * Math.max(4, cmd.text.length * 0.7) * Math.PI) * Math.min(8, cmd.fontSize * 0.24);
      return {
        x: clipLeft,
        y: cmd.y - cmd.fontSize * 0.28 + wave,
        markerColor: cmd.markerColor,
        drawing: true
      };
    } else if (cmd.type === "pause") {
      return {
        x: smoothHandX,
        y: smoothHandY,
        markerColor: D.INK,
        drawing: false,
        idlePark: true
      };
    }
    return null;
  }

  function renderAtMs(ms, dtSec = 0.016) {
    if (!mainCtx || !slides.length) return;

    const { idx, localMs, slide } = findSlideAtMs(ms);
    if (!slide) return;

    if (idx !== lastNotifiedSlide) {
      lastNotifiedSlide = idx;
      if (onSceneChange) onSceneChange(idx, slide.scene, slides.length);
      if (playing && !exporting) {
        A.maybeSpeakScene(slide.scene.voiceover);
      }
    }

    // Determine active command index & local progress
    let acc = 0;
    let activeIdx = slide.cmds.length;
    let activeProg = 1;
    for (let i = 0; i < slide.cmds.length; i++) {
      const dur = slide.cmds[i].durationMs || 0;
      if (localMs < acc + dur) {
        activeIdx = i;
        activeProg = dur > 0 ? (localMs - acc) / dur : 1;
        break;
      }
      acc += dur;
    }

    // Rebuild or incrementally advance stamped layers
    const needRebuild = idx !== stampedSlideIdx || activeIdx < stampedCmdCount;
    if (needRebuild) {
      clearLayers();
      stampedSlideIdx = idx;
      for (let i = 0; i < activeIdx && i < slide.cmds.length; i++) {
        stampCommand(slide.cmds[i]);
      }
      stampedCmdCount = activeIdx;
    } else {
      // If activeIdx advanced past stampedCmdCount, stamp completed ones
      while (stampedCmdCount < activeIdx && stampedCmdCount < slide.cmds.length) {
        stampCommand(slide.cmds[stampedCmdCount]);
        stampedCmdCount++;
      }
    }

    // Clear and temporarily draw ONLY the active command cleanly?
    // Wait: to avoid over-drawing partial active paths onto inkCtx/fillCtx,
    // we save a clean snapshot of stamped state? No — even faster:
    // composite frameCanvas -> fillCanvas -> inkCanvas onto mainCtx,
    // and draw the *active* in-progress command directly onto a scratch pass or directly on mainCtx inside camera transform!
    // Wait: drawing active command onto a small offscreen activeCanvas or directly on mainCtx after fillCanvas/inkCanvas is 100% artifact-free!
    // Let's check: if active command is `fill`, it should appear UNDER `inkCanvas`. If `ink`, it appears OVER `fillCanvas` and `inkCanvas`!
    // So rendering: frame -> fillCanvas -> (active if fill) -> inkCanvas -> (active if ink/text) is completely crisp and never corrupts the stamped cache!

    // Let's compute active tip without mutating stamped canvases:
    let handTarget = null;
    const activeCmd = activeIdx < slide.cmds.length ? slide.cmds[activeIdx] : null;

    // Update hand target first using helper on temp/main ctx later
    // Actually let's use two tiny logical helpers: draw active fill before inkCanvas, active ink after inkCanvas!
    // To compute tip cleanly, let's render into mainCtx inside camera transform:

    // Compute hand/camera target
    let focusX = BOARD_W / 2;
    let focusY = BOARD_H / 2;
    let targetZoom = 1;

    // Peek tip position
    if (activeCmd) {
      if (activeCmd.type === "path") {
        const lenTarget = activeCmd.totalLen * activeProg;
        let pt = activeCmd.points[0];
        for (let k = 1; k < activeCmd.points.length; k++) {
          if (lenTarget <= activeCmd.lengths[k] || k === activeCmd.points.length - 1) {
            const s0 = activeCmd.lengths[k - 1];
            const s1 = activeCmd.lengths[k];
            const t = s1 > s0 ? Math.max(0, Math.min(1, (lenTarget - s0) / (s1 - s0))) : 0;
            pt = [
              activeCmd.points[k - 1][0] + (activeCmd.points[k][0] - activeCmd.points[k - 1][0]) * t,
              activeCmd.points[k - 1][1] + (activeCmd.points[k][1] - activeCmd.points[k - 1][1]) * t
            ];
            break;
          }
        }
        handTarget = { x: pt[0], y: pt[1], markerColor: activeCmd.markerColor, drawing: true };
      } else if (activeCmd.type === "fill") {
        const ang = activeProg * Math.PI * 5;
        const rad = activeCmd.sweepRadius * (1 - activeProg * 0.4) * 0.55;
        handTarget = {
          x: activeCmd.cx + Math.cos(ang) * rad,
          y: activeCmd.cy + Math.sin(ang) * rad * 0.6,
          markerColor: activeCmd.markerColor,
          drawing: true
        };
      } else if (activeCmd.type === "text") {
        const { rightX, width } = measureTextBox(inkCtx, activeCmd);
        const clipLeft = rightX - width * activeProg;
        const wave = Math.sin(activeProg * Math.max(4, activeCmd.text.length * 0.7) * Math.PI) * Math.min(8, activeCmd.fontSize * 0.24);
        handTarget = {
          x: clipLeft,
          y: activeCmd.y - activeCmd.fontSize * 0.28 + wave,
          markerColor: activeCmd.markerColor,
          drawing: true
        };
      } else if (activeCmd.type === "pause") {
        handTarget = { x: 640, y: 1180, markerColor: D.INK, drawing: false, idlePark: true };
      }
    }

    if (handTarget && !handTarget.idlePark) {
      const lerp = Math.min(1, dtSec * 22);
      smoothHandX += (handTarget.x - smoothHandX) * lerp;
      smoothHandY += (handTarget.y - smoothHandY) * lerp;
      if (cameraMode === "follow") {
        focusX = smoothHandX;
        focusY = smoothHandY;
        targetZoom = 1.48;
      }
    } else if (cameraMode === "follow") {
      focusX = BOARD_W / 2;
      focusY = BOARD_H / 2;
      targetZoom = 1;
    }

    // Clamp camera so whiteboard edges stay nicely framed
    const camLerp = Math.min(1, dtSec * 4.5);
    if (cameraMode === "full") {
      camX = BOARD_W / 2;
      camY = BOARD_H / 2;
      camZoom = 1;
    } else {
      const halfVisW = BOARD_W / (2 * targetZoom);
      const halfVisH = BOARD_H / (2 * targetZoom);
      const clampedX = Math.max(halfVisW, Math.min(BOARD_W - halfVisW, focusX));
      const clampedY = Math.max(halfVisH, Math.min(BOARD_H - halfVisH, focusY));
      camX += (clampedX - camX) * camLerp;
      camY += (clampedY - camY) * camLerp;
      camZoom += (targetZoom - camZoom) * camLerp;
    }

    // Composite final frame onto mainCanvas
    mainCtx.save();
    mainCtx.clearRect(0, 0, BOARD_W, BOARD_H);

    mainCtx.translate(BOARD_W / 2, BOARD_H / 2);
    mainCtx.scale(camZoom, camZoom);
    mainCtx.translate(-camX, -camY);

    // 1. Frame & whiteboard surface
    mainCtx.drawImage(frameCanvas, 0, 0);

    // 2. Completed fills
    mainCtx.drawImage(fillCanvas, 0, 0);

    // 3. Active fill if currently filling
    if (activeCmd && activeCmd.type === "fill") {
      mainCtx.save();
      mainCtx.globalAlpha = activeProg;
      activeCmd.drawFn(mainCtx, activeProg);
      mainCtx.restore();
    } else if (activeCmd && activeCmd.type === "path" && activeCmd.layer === "fill") {
      D.renderPathProgress(mainCtx, activeCmd, activeProg);
    }

    // 4. Completed ink strokes & text
    mainCtx.drawImage(inkCanvas, 0, 0);

    // 5. Active ink stroke or RTL text reveal
    if (activeCmd) {
      if (activeCmd.type === "path" && activeCmd.layer !== "fill") {
        D.renderPathProgress(mainCtx, activeCmd, activeProg);
      } else if (activeCmd.type === "text") {
        const { rightX, width } = measureTextBox(mainCtx, activeCmd);
        const revealW = width * activeProg;
        const clipLeft = rightX - revealW;
        mainCtx.save();
        mainCtx.beginPath();
        mainCtx.rect(clipLeft - 6, activeCmd.y - activeCmd.fontSize * 1.15, revealW + 12, activeCmd.fontSize * 1.55);
        mainCtx.clip();
        drawFullText(mainCtx, activeCmd);
        mainCtx.restore();
      }
    }

    // 6. Realistic Artist Hand + Marker
    if (showHand && handTarget && ms < totalDurationMs - 40) {
      if (handTarget.idlePark) {
        // Gently withdraw hand off to bottom-right during pause
        H.drawHand(mainCtx, 690, 1245, { markerColor: D.INK, scale: 0.92, tilt: 0.08 });
      } else {
        const microTilt = Math.sin(ms * 0.015) * 0.025;
        H.drawHand(mainCtx, smoothHandX, smoothHandY, {
          markerColor: handTarget.markerColor || D.INK,
          scale: 0.92,
          tilt: microTilt
        });
      }
    }

    mainCtx.restore();

    // Marker audio modulation
    if (playing && handTarget && handTarget.drawing) {
      A.setDrawingActivity(true, speed);
    } else {
      A.setDrawingActivity(false, speed);
    }

    if (onProgress) {
      onProgress(ms, totalDurationMs, idx, slides.length);
    }
  }

  function loop(now) {
    if (!playing) return;
    const dtMs = Math.min(60, Math.max(0, now - lastFrameTime));
    lastFrameTime = now;

    currentMs += dtMs * speed;
    if (currentMs >= totalDurationMs) {
      currentMs = totalDurationMs;
      renderAtMs(currentMs, dtMs / 1000);
      playing = false;
      A.stopMarker();
      if (onStateChange) onStateChange(false);
      return;
    }

    renderAtMs(currentMs, dtMs / 1000);
    rafId = requestAnimationFrame(loop);
  }

  function play() {
    if (playing) return;
    A.ensureContext();
    if (currentMs >= totalDurationMs - 20) {
      currentMs = 0;
      lastNotifiedSlide = -1;
    }
    playing = true;
    lastFrameTime = performance.now();
    if (A.hasUploadedAudio()) {
      A.startUploadedAudio(currentMs / 1000);
    }
    const { idx, slide } = findSlideAtMs(currentMs);
    if (slide && idx !== lastNotifiedSlide) {
      lastNotifiedSlide = idx;
      if (onSceneChange) onSceneChange(idx, slide.scene, slides.length);
      A.maybeSpeakScene(slide.scene.voiceover);
    }
    if (onStateChange) onStateChange(true);
    rafId = requestAnimationFrame(loop);
  }

  function pause() {
    playing = false;
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    A.stopMarker();
    A.stopSpeech();
    A.stopUploadedAudio();
    if (onStateChange) onStateChange(false);
  }

  function togglePlay() {
    if (playing) pause();
    else play();
  }

  function seekToMs(ms, forceRedraw = false) {
    currentMs = Math.max(0, Math.min(totalDurationMs, ms));
    if (forceRedraw) stampedSlideIdx = -1;
    renderAtMs(currentMs, 0.05);
    if (playing && A.hasUploadedAudio()) {
      A.startUploadedAudio(currentMs / 1000);
    }
  }

  function jumpToSlide(idx, autoPlay = true) {
    if (!slides.length) return;
    const safeIdx = Math.max(0, Math.min(slides.length - 1, idx));
    const wasPlaying = playing;
    pause();
    lastNotifiedSlide = -1;
    seekToMs(slides[safeIdx].startMs + 20, true);
    if (autoPlay || wasPlaying) {
      play();
    }
  }

  function getCurrentSlideIndex() {
    return findSlideAtMs(currentMs).idx;
  }

  function setSpeed(s) {
    speed = s;
  }

  function setCameraMode(mode) {
    cameraMode = mode;
    renderAtMs(currentMs, 0.05);
  }

  function setShowHand(val) {
    showHand = !!val;
    renderAtMs(currentMs, 0.05);
  }

  function getSupportedMimeType() {
    if (typeof MediaRecorder === "undefined") return null;
    const candidates = [
      "video/mp4;codecs=avc1.42E01E,mp4a.40.2",
      "video/mp4",
      "video/webm;codecs=vp9,opus",
      "video/webm;codecs=vp8,opus",
      "video/webm"
    ];
    for (const mime of candidates) {
      if (MediaRecorder.isTypeSupported(mime)) return mime;
    }
    return "";
  }

  async function exportVideo(callbacks = {}) {
    if (exporting) return;
    if (!mainCanvas || typeof mainCanvas.captureStream !== "function" || typeof MediaRecorder === "undefined") {
      throw new Error("المتصفح الحالي لا يدعم تسجيل الفيديو المباشر (MediaRecorder). جرّب متصفح Chrome أو Edge أو Safari الحديث.");
    }

    const mimeType = getSupportedMimeType();
    if (mimeType === null) {
      throw new Error("تعذر العثور على صيغة فيديو مدعومة في هذا المتصفح.");
    }

    exporting = true;
    exportCancelled = false;
    pause();

    A.ensureContext();
    const canvasStream = mainCanvas.captureStream(30);
    const audioStream = A.getExportAudioStream();
    const combinedStream = new MediaStream();
    canvasStream.getVideoTracks().forEach((t) => combinedStream.addTrack(t));
    if (audioStream) {
      audioStream.getAudioTracks().forEach((t) => combinedStream.addTrack(t));
    }

    const chunks = [];
    const options = mimeType ? { mimeType, videoBitsPerSecond: 4500000 } : { videoBitsPerSecond: 4500000 };
    activeRecorder = new MediaRecorder(combinedStream, options);

    return new Promise((resolve, reject) => {
      activeRecorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunks.push(e.data);
      };

      activeRecorder.onerror = (err) => {
        exporting = false;
        pause();
        reject(err);
      };

      activeRecorder.onstop = () => {
        const wasCancelled = exportCancelled;
        exporting = false;
        A.stopMarker();
        A.stopUploadedAudio();
        if (wasCancelled) {
          resolve({ cancelled: true });
          return;
        }
        const finalType = activeRecorder.mimeType || mimeType || "video/webm";
        const ext = finalType.includes("mp4") ? "mp4" : "webm";
        const blob = new Blob(chunks, { type: finalType });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `whiteboard-report-2026.${ext}`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 4000);
        resolve({ cancelled: false, ext, size: blob.size });
      };

      // Start from beginning and record smoothly
      lastNotifiedSlide = -1;
      seekToMs(0, true);
      activeRecorder.start(250);

      playing = true;
      lastFrameTime = performance.now();
      if (A.hasUploadedAudio()) A.startUploadedAudio(0);

      const exportStep = (now) => {
        if (exportCancelled) {
          playing = false;
          if (activeRecorder && activeRecorder.state !== "inactive") {
            activeRecorder.stop();
          }
          return;
        }
        const dtMs = Math.min(50, Math.max(0, now - lastFrameTime));
        lastFrameTime = now;
        currentMs += dtMs * speed;

        const pct = Math.min(100, Math.round((currentMs / totalDurationMs) * 100));
        if (callbacks.onExportProgress) callbacks.onExportProgress(pct, currentMs, totalDurationMs);

        if (currentMs >= totalDurationMs) {
          currentMs = totalDurationMs;
          renderAtMs(currentMs, dtMs / 1000);
          playing = false;
          A.stopMarker();
          setTimeout(() => {
            if (activeRecorder && activeRecorder.state !== "inactive") {
              activeRecorder.stop();
            }
          }, 350);
          return;
        }

        renderAtMs(currentMs, dtMs / 1000);
        requestAnimationFrame(exportStep);
      };

      requestAnimationFrame(exportStep);
    });
  }

  function cancelExport() {
    exportCancelled = true;
    playing = false;
    A.stopMarker();
    A.stopUploadedAudio();
    if (activeRecorder && activeRecorder.state !== "inactive") {
      activeRecorder.stop();
    }
  }

  return {
    init,
    loadTemplate,
    play,
    pause,
    togglePlay,
    seekToMs,
    jumpToSlide,
    getCurrentSlideIndex,
    setSpeed,
    setCameraMode,
    setShowHand,
    exportVideo,
    cancelExport
  };
})();
