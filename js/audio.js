/**
 * Procedural dry-erase marker friction sound + Arabic TTS + uploaded voiceover mixer.
 * Routes Web Audio nodes to both speakers and a MediaStreamDestination for video export.
 */
window.WBAudio = (() => {
  let ctx = null;
  let noiseGain = null;
  let filterNode = null;
  let destNode = null;
  let soundEnabled = true;
  let voiceEnabled = false;

  let uploadedBuffer = null;
  let uploadedSource = null;

  function ensureContext() {
    if (ctx) {
      if (ctx.state === "suspended") {
        ctx.resume().catch(() => {});
      }
      return ctx;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;

    ctx = new AudioCtx();
    destNode = ctx.createMediaStreamDestination();

    // Create looping noise buffer for realistic dry-erase marker scratch
    const bufferSize = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      // Slight pink-ish smoothing
      lastOut = (lastOut + 0.14 * white) / 1.14;
      data[i] = lastOut * 2.2;
    }

    const noiseSrc = ctx.createBufferSource();
    noiseSrc.buffer = buffer;
    noiseSrc.loop = true;

    filterNode = ctx.createBiquadFilter();
    filterNode.type = "bandpass";
    filterNode.frequency.value = 1850;
    filterNode.Q.value = 1.6;

    noiseGain = ctx.createGain();
    noiseGain.gain.value = 0;

    noiseSrc.connect(filterNode);
    filterNode.connect(noiseGain);
    noiseGain.connect(ctx.destination);
    noiseGain.connect(destNode);

    noiseSrc.start();
    return ctx;
  }

  function setDrawingActivity(active, speedFactor = 1) {
    if (!ctx || !noiseGain) return;
    const targetGain = soundEnabled && active ? Math.min(0.085, 0.042 * Math.max(0.5, speedFactor)) : 0;
    const now = ctx.currentTime;
    noiseGain.gain.setTargetAtTime(targetGain, now, 0.03);
    if (active && filterNode) {
      const freq = 1550 + Math.sin(now * 28) * 380 + Math.min(600, speedFactor * 200);
      filterNode.frequency.setTargetAtTime(freq, now, 0.04);
    }
  }

  function stopMarker() {
    if (ctx && noiseGain) {
      noiseGain.gain.setTargetAtTime(0, ctx.currentTime, 0.02);
    }
  }

  function setSoundEnabled(val) {
    soundEnabled = !!val;
    if (!soundEnabled) stopMarker();
  }

  function setVoiceEnabled(val) {
    voiceEnabled = !!val;
    if (!voiceEnabled) stopSpeech();
  }

  function speakArabic(text) {
    if (!("speechSynthesis" in window) || !text) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = "ar-SA";
    utter.rate = 1.02;
    const voices = window.speechSynthesis.getVoices();
    const arVoice = voices.find((v) => v.lang && v.lang.toLowerCase().startsWith("ar"));
    if (arVoice) utter.voice = arVoice;
    window.speechSynthesis.speak(utter);
  }

  function maybeSpeakScene(text) {
    if (voiceEnabled && text) {
      speakArabic(text);
    }
  }

  function stopSpeech() {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  }

  async function loadVoiceFile(file) {
    const audioCtx = ensureContext();
    if (!audioCtx || !file) return false;
    const arr = await file.arrayBuffer();
    uploadedBuffer = await audioCtx.decodeAudioData(arr);
    return uploadedBuffer.duration;
  }

  function startUploadedAudio(offsetSec = 0) {
    stopUploadedAudio();
    if (!uploadedBuffer || !ctx) return;
    if (offsetSec >= uploadedBuffer.duration) return;
    uploadedSource = ctx.createBufferSource();
    uploadedSource.buffer = uploadedBuffer;
    uploadedSource.connect(ctx.destination);
    if (destNode) uploadedSource.connect(destNode);
    uploadedSource.start(0, Math.max(0, offsetSec));
  }

  function stopUploadedAudio() {
    if (uploadedSource) {
      try {
        uploadedSource.stop();
      } catch (_) {}
      uploadedSource.disconnect();
      uploadedSource = null;
    }
  }

  function hasUploadedAudio() {
    return !!uploadedBuffer;
  }

  function getExportAudioStream() {
    ensureContext();
    return destNode ? destNode.stream : null;
  }

  return {
    ensureContext,
    setDrawingActivity,
    stopMarker,
    setSoundEnabled,
    setVoiceEnabled,
    speakArabic,
    maybeSpeakScene,
    stopSpeech,
    loadVoiceFile,
    startUploadedAudio,
    stopUploadedAudio,
    hasUploadedAudio,
    getExportAudioStream
  };
})();
