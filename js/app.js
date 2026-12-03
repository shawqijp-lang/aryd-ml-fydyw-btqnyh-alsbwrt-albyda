/**
 * Main UI controller for Arabic Whiteboard Video Studio.
 */
(() => {
  const E = window.WBEngine;
  const T = window.WBTemplates;
  const A = window.WBAudio;

  const canvas = document.getElementById("boardCanvas");
  const templateSelect = document.getElementById("templateSelect");
  const scenePillsEl = document.getElementById("scenePills");

  const playPauseBtn = document.getElementById("playPauseBtn");
  const playPauseIcon = document.getElementById("playPauseIcon");
  const playPauseLabel = document.getElementById("playPauseLabel");
  const replayBtn = document.getElementById("replayBtn");
  const prevSceneBtn = document.getElementById("prevSceneBtn");
  const nextSceneBtn = document.getElementById("nextSceneBtn");

  const timelineSlider = document.getElementById("timelineSlider");
  const currentSceneLabel = document.getElementById("currentSceneLabel");
  const timeDisplay = document.getElementById("timeDisplay");

  const speedControl = document.getElementById("speedControl");
  const cameraControl = document.getElementById("cameraControl");
  const soundToggle = document.getElementById("soundToggle");
  const handToggle = document.getElementById("handToggle");
  const voiceToggle = document.getElementById("voiceToggle");
  const voiceFileInput = document.getElementById("voiceFileInput");
  const voiceFileLabel = document.getElementById("voiceFileLabel");

  const narrationCard = document.getElementById("narrationCard");
  const narrationSceneTitle = document.getElementById("narrationSceneTitle");
  const narrationText = document.getElementById("narrationText");
  const speakSceneBtn = document.getElementById("speakSceneBtn");

  const toggleEditorBtn = document.getElementById("toggleEditorBtn");
  const closeEditorBtn = document.getElementById("closeEditorBtn");
  const editorPanel = document.getElementById("editorPanel");
  const editorBody = document.getElementById("editorBody");
  const applyReplayBtn = document.getElementById("applyReplayBtn");

  const exportVideoBtn = document.getElementById("exportVideoBtn");
  const exportOverlay = document.getElementById("exportOverlay");
  const exportStatusText = document.getElementById("exportStatusText");
  const exportProgressBar = document.getElementById("exportProgressBar");
  const cancelExportBtn = document.getElementById("cancelExportBtn");

  let currentTemplate = null;
  let totalMsCache = 1000;
  let activeSceneObj = null;
  let scrubbing = false;

  function formatTime(ms) {
    const sec = Math.max(0, Math.floor(ms / 1000));
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }

  function renderScenePills() {
    scenePillsEl.innerHTML = "";
    if (!currentTemplate || currentTemplate.mode === "single") {
      scenePillsEl.classList.add("hidden");
      return;
    }
    scenePillsEl.classList.remove("hidden");
    currentTemplate.scenes.forEach((sc, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "scene-pill";
      btn.dataset.idx = String(idx);
      btn.textContent = `${sc.badge}: ${sc.title}`;
      btn.addEventListener("click", () => {
        E.jumpToSlide(idx, true);
      });
      scenePillsEl.appendChild(btn);
    });
  }

  function updateActivePill(idx) {
    const pills = scenePillsEl.querySelectorAll(".scene-pill");
    pills.forEach((p, i) => p.classList.toggle("active", i === idx));
  }

  function renderEditor() {
    editorBody.innerHTML = "";
    if (!currentTemplate) return;

    currentTemplate.scenes.forEach((sc, idx) => {
      const card = document.createElement("div");
      card.className = "scene-card";

      const head = document.createElement("div");
      head.className = "scene-card-head";
      head.innerHTML = `<span class="scene-badge">${sc.badge || "مشهد " + (idx + 1)}</span>`;

      const titleField = document.createElement("div");
      titleField.className = "scene-field";
      titleField.innerHTML = `<label>عنوان المشهد</label>`;
      const titleInput = document.createElement("input");
      titleInput.type = "text";
      titleInput.value = sc.title || "";
      titleInput.addEventListener("input", (e) => {
        sc.title = e.target.value;
      });
      titleField.appendChild(titleInput);

      card.appendChild(head);
      card.appendChild(titleField);

      if (currentTemplate.mode !== "single") {
        const subField = document.createElement("div");
        subField.className = "scene-field";
        subField.innerHTML = `<label>العنوان الفرعي</label>`;
        const subInput = document.createElement("input");
        subInput.type = "text";
        subInput.value = sc.subtitle || "";
        subInput.addEventListener("input", (e) => {
          sc.subtitle = e.target.value;
        });
        subField.appendChild(subInput);
        card.appendChild(subField);
      }

      const voField = document.createElement("div");
      voField.className = "scene-field";
      voField.innerHTML = `<label>نص التعليق الصوتي</label>`;
      const voArea = document.createElement("textarea");
      voArea.value = sc.voiceover || "";
      voArea.addEventListener("input", (e) => {
        sc.voiceover = e.target.value;
      });
      voField.appendChild(voArea);
      card.appendChild(voField);

      editorBody.appendChild(card);
    });
  }

  function loadSelectedTemplate(id) {
    currentTemplate = T.cloneTemplate(id);
    renderScenePills();
    renderEditor();
    E.loadTemplate(currentTemplate);
  }

  E.init(canvas, {
    onProgress(ms, totalMs, slideIdx, slideCount) {
      totalMsCache = totalMs;
      if (!scrubbing) {
        timelineSlider.value = totalMs > 0 ? Math.round((ms / totalMs) * 1000) : 0;
      }
      timeDisplay.textContent = `${formatTime(ms)} / ${formatTime(totalMs)}`;
      if (currentTemplate && currentTemplate.mode === "single") {
        currentSceneLabel.textContent = currentTemplate.title;
      } else if (currentTemplate && currentTemplate.scenes[slideIdx]) {
        const sc = currentTemplate.scenes[slideIdx];
        currentSceneLabel.textContent = `${sc.badge} (${slideIdx + 1}/${slideCount}) — ${sc.title}`;
      }
    },
    onStateChange(isPlaying) {
      playPauseIcon.textContent = isPlaying ? "⏸" : "▶";
      playPauseLabel.textContent = isPlaying ? "إيقاف" : "تشغيل";
    },
    onSceneChange(idx, scene) {
      activeSceneObj = scene;
      updateActivePill(idx);
      if (scene && scene.voiceover) {
        narrationCard.classList.remove("hidden");
        narrationSceneTitle.textContent = `نص التعليق الصوتي — ${scene.badge}: ${scene.title}`;
        narrationText.textContent = scene.voiceover;
      } else {
        narrationCard.classList.add("hidden");
      }
    }
  });

  // Transport controls
  playPauseBtn.addEventListener("click", () => E.togglePlay());
  replayBtn.addEventListener("click", () => {
    E.pause();
    E.seekToMs(0, true);
    E.play();
  });

  prevSceneBtn.addEventListener("click", () => {
    const idx = E.getCurrentSlideIndex();
    E.jumpToSlide(Math.max(0, idx - 1), false);
  });

  nextSceneBtn.addEventListener("click", () => {
    const idx = E.getCurrentSlideIndex();
    const maxIdx = currentTemplate ? currentTemplate.scenes.length - 1 : 0;
    E.jumpToSlide(Math.min(maxIdx, idx + 1), false);
  });

  timelineSlider.addEventListener("input", () => {
    scrubbing = true;
    const ms = (Number(timelineSlider.value) / 1000) * totalMsCache;
    E.seekToMs(ms, false);
  });
  timelineSlider.addEventListener("change", () => {
    scrubbing = false;
  });

  // Segmented controls
  speedControl.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-speed]");
    if (!btn) return;
    speedControl.querySelectorAll("button").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    E.setSpeed(Number(btn.dataset.speed));
  });

  cameraControl.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-cam]");
    if (!btn) return;
    cameraControl.querySelectorAll("button").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    E.setCameraMode(btn.dataset.cam);
  });

  // Toggles
  soundToggle.addEventListener("change", () => A.setSoundEnabled(soundToggle.checked));
  handToggle.addEventListener("change", () => E.setShowHand(handToggle.checked));
  voiceToggle.addEventListener("change", () => A.setVoiceEnabled(voiceToggle.checked));

  speakSceneBtn.addEventListener("click", () => {
    if (activeSceneObj && activeSceneObj.voiceover) {
      A.speakArabic(activeSceneObj.voiceover);
    }
  });

  voiceFileInput.addEventListener("change", async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    try {
      const durSec = await A.loadVoiceFile(file);
      voiceFileLabel.textContent = `🎵 تم الدمج (${Math.round(durSec)}ث)`;
      voiceFileInput.closest(".audio-upload-chip")?.classList.add("loaded");
    } catch (err) {
      alert("تعذر قراءة الملف الصوتي. جرّب صيغة MP3 أو WAV أو M4A.");
    }
  });

  // Template switching
  templateSelect.addEventListener("change", () => {
    loadSelectedTemplate(templateSelect.value);
  });

  // Editor drawer
  toggleEditorBtn.addEventListener("click", () => {
    editorPanel.classList.toggle("collapsed");
  });
  closeEditorBtn.addEventListener("click", () => {
    editorPanel.classList.add("collapsed");
  });
  applyReplayBtn.addEventListener("click", () => {
    renderScenePills();
    E.loadTemplate(currentTemplate);
    E.play();
  });

  // Video Export
  exportVideoBtn.addEventListener("click", async () => {
    exportOverlay.classList.remove("hidden");
    exportProgressBar.style.width = "0%";
    exportStatusText.textContent = "جاري تجهيز المسجل ورسم المشاهد من البداية...";

    try {
      const res = await E.exportVideo({
        onExportProgress(pct, ms, total) {
          exportProgressBar.style.width = `${pct}%`;
          exportStatusText.textContent = `جاري التسجيل... ${pct}% (${formatTime(ms)} / ${formatTime(total)})`;
        }
      });
      exportOverlay.classList.add("hidden");
      if (res && !res.cancelled) {
        currentSceneLabel.textContent = `تم تصدير الفيديو (${res.ext.toUpperCase()}) بنجاح!`;
      }
    } catch (err) {
      exportOverlay.classList.add("hidden");
      alert(err && err.message ? err.message : "حدث خطأ أثناء تصدير الفيديو.");
    }
  });

  cancelExportBtn.addEventListener("click", () => {
    E.cancelExport();
    exportOverlay.classList.add("hidden");
  });

  // Wait for Arabic Google Fonts so Canvas measures RTL text accurately
  const fontsReady = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
  Promise.race([fontsReady, new Promise((r) => setTimeout(r, 1200))]).then(() => {
    loadSelectedTemplate(templateSelect.value || "admin_report_oct2026");
    // Preview the first scene partially drawn or jump slightly in so user sees the hand & board immediately, or start at 1.8s
    E.seekToMs(1600, true);
  });
})();
