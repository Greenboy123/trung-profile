const root = document.documentElement;
const body = document.body;
const themeButton = document.getElementById("theme-toggle");
const themeLabel = themeButton.querySelector(".theme-label");
const themeMeta = document.querySelector('meta[name="theme-color"]');
const effectsButton = document.getElementById("effects-toggle");
const effectsLabel = effectsButton.querySelector(".effects-label");
const playButton = document.getElementById("timeline-play-toggle");
const playLabel = document.getElementById("timeline-play-label");
const loopButton = document.getElementById("loop-toggle");
const loopLabel = document.getElementById("loop-label");
const resetButton = document.getElementById("timeline-reset");
const timelineZoom = document.getElementById("timeline-zoom");
const timelineViewport = document.getElementById("timeline-viewport");
const timelineCanvas = document.getElementById("timeline-canvas");
const timelineTracks = document.getElementById("timeline-tracks");
const timelineRuler = document.getElementById("timeline-ruler");
const playhead = document.getElementById("timeline-playhead");
const playheadHandle = document.getElementById("playhead-handle");
const previewTimecodes = [
  document.getElementById("preview-timecode"),
  document.getElementById("monitor-timecode"),
  document.getElementById("timeline-timecode")
];
const selectedClipName = document.getElementById("selected-clip-name");
const selectedClipDescription = document.getElementById("selected-clip-description");
const playbackStatus = document.getElementById("playback-status");
const previewStage = document.getElementById("preview-stage");
const sparkLayer = document.getElementById("spark-layer");
const avatar = document.getElementById("avatar-image");
const avatarFallback = document.getElementById("avatar-fallback");
const typewriterText = document.getElementById("typewriter-text");
const typewriterCursor = document.querySelector(".typewriter-cursor");
const splash = document.getElementById("splash-screen");
const splashProgress = document.getElementById("splash-progress");
const splashProgressBar = document.getElementById("splash-progress-bar");
const splashEnter = document.getElementById("splash-enter");
const gatedPageParts = [document.querySelector(".skip-link"), document.querySelector(".app-bar"), document.querySelector("main"), document.querySelector(".page-footer")];
const audioState = document.getElementById("audio-state");
const audioTrackTitle = document.getElementById("audio-track-title");
const audioPlayButton = document.getElementById("audio-play-toggle");
const audioPlayLabel = document.getElementById("audio-play-label");
const audioMuteButton = document.getElementById("audio-mute-toggle");
const audioMuteLabel = document.getElementById("audio-mute-label");
const audioVolume = document.getElementById("audio-volume");
const musicButtons = [document.getElementById("music-enable-top"), document.getElementById("music-enable-panel")];
const youtubePlayerFrame = document.getElementById("youtube-player-frame");
const copyToast = document.getElementById("copy-toast");
const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
let reducedMotion = motionPreference.matches;
let depthEngine;

const FPS = 30;
const DURATION_SECONDS = 30;
const TOTAL_FRAMES = FPS * DURATION_SECONDS;
const SNAP_FRAMES = FPS;
const YOUTUBE_ID = "HJiRzTmn5X4";
const YOUTUBE_API_URL = "https://www.youtube.com/iframe_api";
const FILE_PROTOCOL_MESSAGE = "Mở trang bằng link http/https để nghe nhạc";
const fileProtocol = location.protocol === "file:";
const DEFAULT_CLIPS = { tech: 60, gaming: 300, editing: 510 };
const CLIP_LABELS = { tech: "Công nghệ", gaming: "Gaming", editing: "Biên tập video" };
const GREETINGS = ["Mình thích tạo video", "Mình thích khám phá công nghệ", "Mình thích chơi game"];
let timelinePlaying = false;

function readSession(key, fallback = null) {
  try {
    return window.sessionStorage.getItem(key) ?? fallback;
  } catch {
    return fallback;
  }
}

function writeSession(key, value) {
  try {
    window.sessionStorage.setItem(key, String(value));
  } catch {
    return false;
  }
  return true;
}

const hasEntered = readSession("trung-entered", "no") === "yes";
root.dataset.live = hasEntered ? "on" : "off";

function setTheme(theme) {
  const isLight = theme === "light";
  root.dataset.theme = isLight ? "light" : "dark";
  themeButton.setAttribute("aria-pressed", String(isLight));
  themeButton.setAttribute("aria-label", isLight ? "Chuyển sang giao diện tối" : "Chuyển sang giao diện sáng");
  themeLabel.textContent = isLight ? "Giao diện tối" : "Giao diện sáng";
  themeMeta.setAttribute("content", isLight ? "#1565C0" : "#1E2150");
  writeSession("trung-theme", isLight ? "light" : "dark");
}

setTheme(readSession("trung-theme", root.dataset.theme));
themeButton.addEventListener("click", () => setTheme(root.dataset.theme === "dark" ? "light" : "dark"));

let effectsEnabled = readSession("trung-effects", "on") !== "off";
let typewriterReady = false;
function setEffectsEnabled(enabled) {
  effectsEnabled = enabled;
  body.classList.toggle("effects-off", !enabled);
  body.classList.toggle("effects-enabled", enabled);
  effectsButton.setAttribute("aria-pressed", String(enabled));
  effectsButton.setAttribute("aria-label", enabled ? "Tắt hiệu ứng" : "Bật hiệu ứng");
  effectsLabel.textContent = enabled ? "Tắt hiệu ứng" : "Bật hiệu ứng";
  writeSession("trung-effects", enabled ? "on" : "off");
  depthEngine?.sync();
  if (typewriterReady) {
    if (enabled && !reducedMotion && timelinePlaying) startTypewriter();
    else stopTypewriter(true);
  }
}

effectsButton.addEventListener("click", () => setEffectsEnabled(!effectsEnabled));

let splashTimer = 0;

function setPageInert(isInert) {
  gatedPageParts.forEach((element) => { element.inert = isInert; });
  body.classList.toggle("gate-open", isInert);
}

function showSplashGate() {
  if (hasEntered) return false;
  splash.hidden = false;
  splashEnter.disabled = true;
  splashEnter.textContent = "Đang tải...";
  setPageInert(true);
  if (reducedMotion || !effectsEnabled) {
    splashProgressBar.style.width = "100%";
    splashEnter.disabled = false;
    splashEnter.textContent = "▶ BẮT ĐẦU";
    splashEnter.focus();
    return true;
  }
  splashProgress.hidden = false;
  splashProgressBar.style.animation = "none";
  void splashProgressBar.offsetWidth;
  splashProgressBar.style.animation = "";
  splash.focus();
  splashTimer = window.setTimeout(() => {
    splashEnter.disabled = false;
    splashEnter.textContent = "▶ BẮT ĐẦU";
    splashEnter.focus();
  }, 1200);
  return true;
}

showSplashGate();

const revealElements = [...document.querySelectorAll(".reveal")];
document.querySelectorAll(".reveal-card").forEach((card, index) => card.style.setProperty("--reveal-index", index));
const statNumbers = [...document.querySelectorAll(".stat-number[data-count]")];
let liveExperienceStarted = false;

let typewriterTimer = 0;
let greetingIndex = 0;
let greetingPosition = GREETINGS[0].length;
let deletingGreeting = true;
let renderedGreeting = "";
let greetingLetters = [];

function showGreeting(greeting, count) {
  if (renderedGreeting !== greeting) {
    renderedGreeting = greeting;
    greetingLetters = Array.from(greeting, (character) => {
      const letter = document.createElement("span");
      letter.textContent = character;
      return letter;
    });
    typewriterText.replaceChildren(...greetingLetters);
  }
  greetingLetters.forEach((letter, index) => {
    letter.classList.toggle("typing-hidden", index >= count);
    letter.classList.toggle("typing-end", index === count - 1);
  });
}

function stopTypewriter(useStaticText = false) {
  window.clearTimeout(typewriterTimer);
  typewriterTimer = 0;
  if (useStaticText) {
    renderedGreeting = "";
    typewriterText.textContent = GREETINGS[0];
    typewriterCursor.hidden = true;
  }
}

function runTypewriter() {
  if (reducedMotion || !effectsEnabled || !timelinePlaying || document.hidden) {
    stopTypewriter(true);
    return;
  }
  const greeting = GREETINGS[greetingIndex];
  if (!deletingGreeting) {
    greetingPosition += 1;
    showGreeting(greeting, greetingPosition);
    if (greetingPosition >= greeting.length) {
      deletingGreeting = true;
      typewriterTimer = window.setTimeout(runTypewriter, 1200);
      return;
    }
  } else {
    greetingPosition -= 1;
    showGreeting(greeting, Math.max(0, greetingPosition));
    if (greetingPosition <= 0) {
      deletingGreeting = false;
      greetingIndex = (greetingIndex + 1) % GREETINGS.length;
    }
  }
  typewriterTimer = window.setTimeout(runTypewriter, deletingGreeting ? 36 : 58);
}

function startTypewriter() {
  if (reducedMotion || !effectsEnabled || !timelinePlaying) {
    stopTypewriter(true);
    return;
  }
  window.clearTimeout(typewriterTimer);
  greetingIndex = 0;
  greetingPosition = GREETINGS[0].length;
  deletingGreeting = true;
  showGreeting(GREETINGS[0], greetingPosition);
  typewriterCursor.hidden = false;
  typewriterTimer = window.setTimeout(runTypewriter, 1600);
}

setEffectsEnabled(effectsEnabled);
typewriterReady = true;
if (reducedMotion || !effectsEnabled || !timelinePlaying) stopTypewriter(true);
else startTypewriter();

function countStat(element) {
  const finalValue = Number(element.dataset.count);
  if (!Number.isFinite(finalValue)) return;
  if (reducedMotion || !effectsEnabled) {
    element.textContent = String(finalValue);
    return;
  }
  const startedAt = performance.now();
  const duration = 720;
  function step(now) {
    const progress = Math.min(1, (now - startedAt) / duration);
    element.textContent = String(Math.round(finalValue * (1 - (1 - progress) ** 3)));
    if (progress < 1) window.requestAnimationFrame(step);
  }
  window.requestAnimationFrame(step);
}

function startLiveExperience() {
  if (liveExperienceStarted) return;
  liveExperienceStarted = true;
  root.dataset.live = "on";
  depthEngine?.start();

  if ("IntersectionObserver" in window && !reducedMotion && effectsEnabled) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-revealed");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12 });
    revealElements.forEach((element) => revealObserver.observe(element));

    const statObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        countStat(entry.target);
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.65 });
    statNumbers.forEach((element) => statObserver.observe(element));
  } else {
    revealElements.forEach((element) => element.classList.add("is-revealed"));
    statNumbers.forEach(countStat);
  }

  if (!reducedMotion && effectsEnabled) setTimelinePlaying(true);
}

const clips = [...document.querySelectorAll(".interest-clip")];
let currentFrame = 0;
let timelineLoop = false;
let lastFrameTime = 0;
let playbackFrame = 0;
let clipDrag = null;
let playheadDragPointer = null;

function formatTime(frame) {
  const safeFrame = Math.max(0, Math.min(TOTAL_FRAMES, Math.floor(frame)));
  const wholeSeconds = Math.floor(safeFrame / FPS);
  const minutes = Math.floor(wholeSeconds / 60);
  const seconds = wholeSeconds % 60;
  const frames = safeFrame % FPS;
  return [minutes, seconds, frames].map((part) => String(part).padStart(2, "0")).join(":");
}

function updateClipPosition(clip, startFrame) {
  const totalFrames = Number(clip.dataset.durationFrames);
  const maxStart = Math.max(0, TOTAL_FRAMES - totalFrames);
  const clampedStart = Math.max(0, Math.min(maxStart, startFrame));
  clip.dataset.startFrame = String(clampedStart);
  clip.style.left = `${(clampedStart / TOTAL_FRAMES) * 100}%`;
  clip.style.width = `${(totalFrames / TOTAL_FRAMES) * 100}%`;
  return clampedStart;
}

function updatePlayheadGeometry() {
  const labelWidth = Number.parseFloat(getComputedStyle(timelineRuler).gridTemplateColumns) || 150;
  const laneWidth = Math.max(0, timelineTracks.clientWidth - labelWidth);
  playhead.style.left = `${labelWidth + laneWidth * (currentFrame / TOTAL_FRAMES)}px`;
}

function setFrame(frame) {
  currentFrame = Math.max(0, Math.min(TOTAL_FRAMES, Math.round(frame)));
  const time = formatTime(currentFrame);
  previewTimecodes.forEach((element) => { element.textContent = time; });
  timelineRuler.setAttribute("aria-valuenow", String(Math.floor(currentFrame / FPS)));
  timelineRuler.setAttribute("aria-valuetext", time);
  playheadHandle.setAttribute("aria-valuenow", String(Math.floor(currentFrame / FPS)));
  playheadHandle.setAttribute("aria-valuetext", time);
  clips.forEach((clip) => {
    const start = Number(clip.dataset.startFrame);
    const end = start + Number(clip.dataset.durationFrames);
    clip.classList.toggle("is-playing", currentFrame >= start && currentFrame < end);
  });
  updatePlayheadGeometry();
}

function setTimelinePlaying(playing) {
  timelinePlaying = playing;
  body.classList.toggle("timeline-paused", !playing);
  if (playing && effectsEnabled && !reducedMotion) startTypewriter();
  else stopTypewriter(true);
  playButton.setAttribute("aria-pressed", String(playing));
  playButton.setAttribute("aria-label", playing ? "Tạm dừng dòng thời gian" : "Phát dòng thời gian");
  playLabel.textContent = playing ? "Tạm dừng" : "Phát";
  playbackStatus.textContent = playing ? "Đang phát" : "Đã dừng";
  if (playing) {
    if (currentFrame >= TOTAL_FRAMES) setFrame(timelineLoop ? 0 : 0);
    lastFrameTime = performance.now();
    if (!playbackFrame) playbackFrame = window.requestAnimationFrame(advanceTimeline);
  } else if (playbackFrame) {
    window.cancelAnimationFrame(playbackFrame);
    playbackFrame = 0;
  }
}

function advanceTimeline(now) {
  playbackFrame = 0;
  if (!timelinePlaying || document.hidden) return;
  const elapsed = Math.min(100, now - lastFrameTime);
  lastFrameTime = now;
  let nextFrame = currentFrame + (elapsed / 1000) * FPS;
  if (nextFrame >= TOTAL_FRAMES) {
    if (timelineLoop) nextFrame %= TOTAL_FRAMES;
    else {
      setFrame(TOTAL_FRAMES);
      setTimelinePlaying(false);
      return;
    }
  }
  setFrame(nextFrame);
  playbackFrame = window.requestAnimationFrame(advanceTimeline);
}

playButton.addEventListener("click", () => setTimelinePlaying(!timelinePlaying));
loopButton.addEventListener("click", () => {
  timelineLoop = !timelineLoop;
  loopButton.setAttribute("aria-pressed", String(timelineLoop));
  loopButton.setAttribute("aria-label", timelineLoop ? "Tắt lặp dòng thời gian" : "Bật lặp dòng thời gian");
  loopLabel.textContent = timelineLoop ? "Lặp: bật" : "Lặp: tắt";
});

const defaultStarts = new Map(clips.map((clip) => [clip.dataset.clip, Number(clip.dataset.startFrame)]));
resetButton.addEventListener("click", () => {
  clips.forEach((clip) => updateClipPosition(clip, DEFAULT_CLIPS[clip.dataset.clip] ?? defaultStarts.get(clip.dataset.clip)));
  clips.forEach((clip) => { clip.classList.remove("is-selected"); clip.setAttribute("aria-pressed", "false"); });
  selectedClipName.textContent = "Chưa chọn";
  selectedClipDescription.textContent = "Chọn một đoạn trên dòng thời gian để xem giới thiệu.";
  setFrame(0);
});

function selectClip(clip) {
  clips.forEach((item) => {
    const selected = item === clip;
    item.classList.toggle("is-selected", selected);
    item.setAttribute("aria-pressed", String(selected));
  });
  const clipName = CLIP_LABELS[clip.dataset.clip] ?? "Đoạn video";
  selectedClipName.textContent = clipName;
  selectedClipDescription.textContent = clip.dataset.description;
}

clips.forEach((clip) => {
  clip.addEventListener("click", (event) => {
    if (clipDrag?.suppressClickUntil && performance.now() < clipDrag.suppressClickUntil) {
      event.preventDefault();
      return;
    }
    selectClip(clip);
  });
  clip.addEventListener("pointerdown", (event) => {
    if (event.button !== 0) return;
    event.preventDefault();
    selectClip(clip);
    const lane = clip.closest(".clip-lane");
    clipDrag = {
      clip,
      pointerId: event.pointerId,
      startX: event.clientX,
      initialStart: Number(clip.dataset.startFrame),
      laneWidth: lane.getBoundingClientRect().width,
      moved: false,
      suppressClickUntil: 0
    };
    clip.classList.add("is-dragging");
    clip.setPointerCapture(event.pointerId);
  });
  clip.addEventListener("pointermove", (event) => {
    if (!clipDrag || clipDrag.clip !== clip || clipDrag.pointerId !== event.pointerId) return;
    const deltaX = event.clientX - clipDrag.startX;
    if (Math.abs(deltaX) > 3) clipDrag.moved = true;
    if (!clipDrag.moved || clipDrag.laneWidth <= 0) return;
    const deltaFrames = (deltaX / clipDrag.laneWidth) * TOTAL_FRAMES;
    updateClipPosition(clip, clipDrag.initialStart + deltaFrames);
  });
  const finishClipDrag = (event) => {
    if (!clipDrag || clipDrag.clip !== clip || clipDrag.pointerId !== event.pointerId) return;
    if (clipDrag.moved) {
      const snappedStart = Math.round(Number(clip.dataset.startFrame) / SNAP_FRAMES) * SNAP_FRAMES;
      updateClipPosition(clip, snappedStart);
      clipDrag.suppressClickUntil = performance.now() + 220;
    }
    clip.classList.remove("is-dragging");
    if (clip.hasPointerCapture(event.pointerId)) clip.releasePointerCapture(event.pointerId);
    const suppressClickUntil = clipDrag.suppressClickUntil;
    clipDrag = { clip: null, suppressClickUntil };
    window.setTimeout(() => { if (clipDrag?.clip === null) clipDrag = null; }, 240);
  };
  clip.addEventListener("pointerup", finishClipDrag);
  clip.addEventListener("pointercancel", finishClipDrag);
});

function frameFromPointer(clientX) {
  const canvasRect = timelineCanvas.getBoundingClientRect();
  const labelWidth = Number.parseFloat(getComputedStyle(timelineRuler).gridTemplateColumns) || 150;
  const laneWidth = Math.max(1, canvasRect.width - labelWidth);
  const progress = Math.max(0, Math.min(1, (clientX - canvasRect.left - labelWidth) / laneWidth));
  return progress * TOTAL_FRAMES;
}

timelineViewport.addEventListener("pointerdown", (event) => {
  if (event.target.closest(".interest-clip, .playhead-handle")) return;
  if (!event.target.closest(".timeline-ruler, .timeline-tracks")) return;
  setFrame(frameFromPointer(event.clientX));
});

timelineRuler.addEventListener("click", (event) => setFrame(frameFromPointer(event.clientX)));
playheadHandle.addEventListener("pointerdown", (event) => {
  event.preventDefault();
  event.stopPropagation();
  playheadDragPointer = event.pointerId;
  playheadHandle.setPointerCapture(event.pointerId);
  setFrame(frameFromPointer(event.clientX));
});
playheadHandle.addEventListener("pointermove", (event) => {
  if (event.pointerId === playheadDragPointer) setFrame(frameFromPointer(event.clientX));
});
function finishPlayheadDrag(event) {
  if (event.pointerId !== playheadDragPointer) return;
  playheadDragPointer = null;
  if (playheadHandle.hasPointerCapture(event.pointerId)) playheadHandle.releasePointerCapture(event.pointerId);
}
playheadHandle.addEventListener("pointerup", finishPlayheadDrag);
playheadHandle.addEventListener("pointercancel", finishPlayheadDrag);

function updateTimelineZoom() {
  const baseWidth = Math.max(timelineViewport.clientWidth, 760);
  timelineCanvas.style.width = `${baseWidth * (Number(timelineZoom.value) / 100)}px`;
  setFrame(currentFrame);
}

timelineZoom.addEventListener("input", updateTimelineZoom);
window.addEventListener("resize", updateTimelineZoom);
updateTimelineZoom();
setFrame(0);

let player = null;
let playerReady = false;
let playerLoading = false;
let playerFailed = false;
let youtubeApiPromise = null;
let musicRequested = hasEntered && readSession("trung-music-requested", "false") === "true";
let musicPlaying = false;
let musicMuted = readSession("trung-audio-muted", "false") === "true";
let musicVolume = Number(readSession("trung-audio-volume", "35"));
musicVolume = Number.isFinite(musicVolume) ? Math.max(0, Math.min(100, musicVolume)) : 35;
let musicNeedsTap = false;
let musicStartTimeout = 0;
let playerReadyTimeout = 0;
let playerStartPending = false;
let resumeWaitingForInteraction = hasEntered && musicRequested && !fileProtocol;
let resumeWaitingForPlayer = false;
let audioErrorMessage = "";
audioVolume.value = String(musicVolume);

function setMusicButtonsLoading(loading) {
  musicButtons.forEach((button) => {
    const label = button.querySelector(".music-label") || button.querySelector("span");
    if (fileProtocol) {
      button.disabled = true;
      button.classList.add("music-unavailable");
      label.textContent = button === musicButtons[0] ? "Cần link http/https" : FILE_PROTOCOL_MESSAGE;
      button.setAttribute("aria-label", FILE_PROTOCOL_MESSAGE);
      if (button === musicButtons[0]) button.title = FILE_PROTOCOL_MESSAGE;
      return;
    }
    button.disabled = loading;
    button.classList.remove("music-unavailable");
    label.textContent = loading ? "Đang tải nhạc..." : "Bật nhạc";
    button.setAttribute("aria-label", loading ? "Đang tải nhạc nền" : "Bật nhạc nền");
  });
}

function updateAudioUI() {
  body.classList.toggle("is-music-playing", musicPlaying);
  const [topMusicButton] = musicButtons;
  const audible = musicPlaying && !musicMuted;
  topMusicButton.classList.toggle("is-audible", audible);
  if (!fileProtocol) {
    const message = audioErrorMessage || (playerFailed ? "Không tải được nhạc" : "");
    const shortMessage = {
      "Chủ video không cho phép nhúng bài này": "Chủ video không cho phép nhúng",
      "Trình duyệt chặn phát nhạc (hãy mở trang bằng link http/https)": "Trình duyệt chặn nhạc"
    }[message] || message;
    topMusicButton.querySelector(".music-label").textContent = shortMessage ||
      (topMusicButton.disabled ? "Đang tải nhạc..." : audible ? "Đang phát" : "Bật nhạc");
    topMusicButton.setAttribute("aria-label", message ||
      (topMusicButton.disabled ? "Đang tải nhạc nền" : "Bật nhạc nền"));
    if (message) topMusicButton.title = message;
    else topMusicButton.removeAttribute("title");
  }
  audioPlayButton.setAttribute("aria-pressed", String(musicPlaying));
  audioPlayButton.setAttribute("aria-label", musicPlaying ? "Tạm dừng nhạc" : "Phát nhạc");
  audioPlayLabel.textContent = musicPlaying ? "Tạm dừng" : "Phát";
  audioMuteButton.setAttribute("aria-pressed", String(musicMuted));
  audioMuteButton.setAttribute("aria-label", musicMuted ? "Bật tiếng nhạc" : "Tắt tiếng nhạc");
  audioMuteLabel.textContent = musicMuted ? "Bật tiếng" : "Tắt tiếng";
  if (fileProtocol) audioState.textContent = FILE_PROTOCOL_MESSAGE;
  else if (audioErrorMessage) audioState.textContent = audioErrorMessage;
  else if (playerFailed) audioState.textContent = "Không tải được nhạc";
  else if (musicNeedsTap) audioState.textContent = "Nhạc chưa phát. Chọn “Bật nhạc” hoặc ▶ trong khung YouTube.";
  else if (resumeWaitingForInteraction) audioState.textContent = "Chạm hoặc nhấn phím để tiếp tục nhạc.";
  else if ((musicRequested || playerStartPending) && !musicPlaying) audioState.textContent = "Đang tải nhạc…";
  else if (musicPlaying && musicMuted) audioState.textContent = "Đã tắt tiếng";
  else if (musicPlaying) audioState.textContent = "Đang phát";
  else audioState.textContent = "Đã dừng";
}

function setMusicMuted(muted) {
  musicMuted = muted;
  writeSession("trung-audio-muted", muted);
  if (playerReady && player) {
    try {
      if (muted) player.mute();
      else player.unMute();
    } catch {}
  }
  updateAudioUI();
}

function setMusicVolume(value) {
  musicVolume = Math.max(0, Math.min(100, Number(value)));
  writeSession("trung-audio-volume", musicVolume);
  if (playerReady && player) {
    try { player.setVolume(musicVolume); } catch {}
  }
}

function clearPlaybackGuidance() {
  window.clearTimeout(musicStartTimeout);
  musicStartTimeout = 0;
}

function showPlaybackBlocked() {
  clearPlaybackGuidance();
  musicPlaying = false;
  musicRequested = false;
  writeSession("trung-music-requested", false);
  playerStartPending = false;
  resumeWaitingForPlayer = false;
  musicNeedsTap = true;
  setMusicButtonsLoading(false);
  updateAudioUI();
}

function watchForBlockedPlayback() {
  clearPlaybackGuidance();
  musicStartTimeout = window.setTimeout(() => {
    if (musicRequested && !musicPlaying) showPlaybackBlocked();
  }, 4500);
}

function setPlayerError(message = "Không tải được nhạc") {
  clearPlaybackGuidance();
  window.clearTimeout(playerReadyTimeout);
  playerReadyTimeout = 0;
  playerFailed = true;
  audioErrorMessage = message;
  playerLoading = false;
  musicPlaying = false;
  musicRequested = false;
  playerStartPending = false;
  resumeWaitingForPlayer = false;
  musicNeedsTap = false;
  youtubePlayerFrame.hidden = true;
  writeSession("trung-music-requested", false);
  setMusicButtonsLoading(false);
  updateAudioUI();
}

function loadYouTubeApi() {
  if (fileProtocol) return Promise.reject(new Error(FILE_PROTOCOL_MESSAGE));
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (youtubeApiPromise) return youtubeApiPromise;
  youtubeApiPromise = new Promise((resolve, reject) => {
    let settled = false;
    const timeout = window.setTimeout(() => {
      if (!settled) {
        settled = true;
        reject(new Error("Không tải được nhạc"));
      }
    }, 8000);
    window.onYouTubeIframeAPIReady = () => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timeout);
      resolve(window.YT);
    };
    const apiScript = document.createElement("script");
    apiScript.src = YOUTUBE_API_URL;
    apiScript.async = true;
    apiScript.defer = true;
    apiScript.onerror = () => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timeout);
      reject(new Error("Không tải được nhạc"));
    };
    document.head.append(apiScript);
  }).catch((error) => {
    youtubeApiPromise = null;
    throw error;
  });
  return youtubeApiPromise;
}

function watchForPlayerReady() {
  if (playerReadyTimeout || playerReady) return;
  playerReadyTimeout = window.setTimeout(() => {
    if (!playerReady) setPlayerError("Không tải được nhạc");
  }, 8000);
}

function prepareMusic() {
  if (fileProtocol || playerReady) return;
  // Even an async third-party script can delay window.load if inserted too early.
  if (document.readyState !== "complete") {
    window.addEventListener("load", prepareMusic, { once: true });
    return;
  }
  watchForPlayerReady();
  loadYouTubeApi().then(createYouTubePlayer).catch(() => setPlayerError());
}

function startReadyPlayerFromRequest(target, volume, muted) {
  youtubePlayerFrame.hidden = false;
  target.setVolume(volume);
  if (muted) target.mute();
  else target.unMute();
  target.playVideo();
  setMusicButtonsLoading(false);
  watchForBlockedPlayback();
}

function createYouTubePlayer(YT) {
  if (player || playerLoading) return;
  playerLoading = true;
  player = new YT.Player("youtube-player", {
    width: 200,
    height: 200,
    videoId: YOUTUBE_ID,
    playerVars: {
      autoplay: 0,
      controls: 1,
      enablejsapi: 1,
      loop: 1,
      playlist: YOUTUBE_ID,
      playsinline: 1,
      rel: 0,
      origin: location.origin === "null" ? undefined : location.origin
    },
    events: {
      onReady(event) {
        window.clearTimeout(playerReadyTimeout);
        playerReadyTimeout = 0;
        playerReady = true;
        playerLoading = false;
        playerFailed = false;
        audioErrorMessage = "";
        const iframe = event.target.getIframe();
        iframe.title = "Trình phát nhạc nền YouTube";
        iframe.setAttribute("allow", "autoplay; encrypted-media");
        try {
          event.target.setVolume(musicVolume);
          if (musicMuted) event.target.mute();
          else event.target.unMute();
          const title = event.target.getVideoData()?.title;
          audioTrackTitle.textContent = title || "Nhạc nền";
        } catch {
          audioTrackTitle.textContent = "Nhạc nền";
        }
        if (playerStartPending) {
          playerStartPending = false;
          try {
            startReadyPlayerFromRequest(event.target, musicVolume, musicMuted);
          } catch {
            setPlayerError();
          }
        } else if (resumeWaitingForPlayer) {
          resumeWaitingForPlayer = false;
          try {
            startReadyPlayerFromRequest(event.target, musicVolume, musicMuted);
          } catch {
            setPlayerError();
          }
        } else {
          setMusicButtonsLoading(false);
          updateAudioUI();
        }
      },
      onStateChange(event) {
        const state = event.data;
        if (state === YT.PlayerState.PLAYING) {
          clearPlaybackGuidance();
          musicPlaying = true;
          musicRequested = true;
          musicNeedsTap = false;
          playerFailed = false;
          writeSession("trung-music-requested", true);
          setMusicButtonsLoading(false);
        } else if (state === YT.PlayerState.PAUSED) {
          musicPlaying = false;
          musicRequested = false;
          writeSession("trung-music-requested", false);
        } else if (state === YT.PlayerState.CUED) {
          musicPlaying = false;
        } else if (state === YT.PlayerState.ENDED) {
          musicPlaying = false;
          if (musicRequested) {
            try {
              event.target.seekTo(0);
              event.target.playVideo();
            } catch {
              showPlaybackBlocked();
            }
          }
        }
        updateAudioUI();
      },
      onError(event) {
        const code = Number(event.data);
        const messages = {
          2: "Lỗi trình phát nhạc",
          5: "Lỗi trình phát nhạc",
          100: "Không tìm thấy bài hát",
          101: "Chủ video không cho phép nhúng bài này",
          150: "Chủ video không cho phép nhúng bài này",
          153: "Trình duyệt chặn phát nhạc (hãy mở trang bằng link http/https)"
        };
        console.error("Lỗi trình phát YouTube:", event.data);
        setPlayerError(messages[code] || "Không tải được nhạc");
      },
      onAutoplayBlocked: showPlaybackBlocked
    }
  });
}

function startMusic() {
  if (fileProtocol) {
    updateAudioUI();
    setMusicButtonsLoading(false);
    return;
  }
  musicRequested = true;
  writeSession("trung-music-requested", true);
  playerFailed = false;
  audioErrorMessage = "";
  musicNeedsTap = false;
  resumeWaitingForInteraction = false;
  clearPlaybackGuidance();
  setMusicMuted(false);
  if (musicVolume < 10) setMusicVolume(35);
  document.getElementById("audio-panel").scrollIntoView({ behavior: reducedMotion ? "instant" : "smooth", block: "center" });
  updateAudioUI();
  if (playerReady && player) {
    try {
      youtubePlayerFrame.hidden = false;
      player.setVolume(musicVolume);
      player.unMute();
      player.playVideo();
      setMusicButtonsLoading(false);
      watchForBlockedPlayback();
    } catch {
      setPlayerError();
    }
    return;
  }
  playerStartPending = true;
  setMusicButtonsLoading(true);
  prepareMusic();
}

function enterPage() {
  if (splashEnter.disabled || splash.hidden) return;
  const previousError = audioErrorMessage;
  const playerCanStartNow = playerReady && player && !fileProtocol && !previousError;
  let immediateStartFailed = false;
  if (playerCanStartNow) {
    youtubePlayerFrame.hidden = false;
    try {
      player.setVolume(35);
      player.unMute();
      player.playVideo();
    } catch {
      immediateStartFailed = true;
      console.error("Không thể khởi chạy trình phát nhạc đã sẵn sàng.");
    }
  }
  try {
    if (depthEngine?.needsOrientationPermission()) {
      window.DeviceOrientationEvent.requestPermission().then(depthEngine.acceptOrientation, () => {});
    }
  } catch {
    // The depth engine uses slow sway when the sensor is unavailable.
  }

  window.clearTimeout(splashTimer);
  splash.hidden = true;
  writeSession("trung-entered", "yes");
  setPageInert(false);
  root.dataset.live = "on";
  startLiveExperience();
  musicRequested = true;
  writeSession("trung-music-requested", true);
  musicMuted = false;
  writeSession("trung-audio-muted", false);
  musicVolume = 35;
  audioVolume.value = "35";
  writeSession("trung-audio-volume", 35);
  playerFailed = Boolean(previousError) || immediateStartFailed;
  audioErrorMessage = previousError || (immediateStartFailed ? "Không tải được nhạc" : "");
  musicNeedsTap = false;
  resumeWaitingForInteraction = false;
  clearPlaybackGuidance();
  if (fileProtocol) {
    musicRequested = false;
    writeSession("trung-music-requested", false);
    setMusicButtonsLoading(false);
  } else if (playerFailed) {
    musicRequested = false;
    writeSession("trung-music-requested", false);
    setMusicButtonsLoading(false);
  } else if (playerCanStartNow) {
    playerStartPending = false;
    youtubePlayerFrame.hidden = false;
    setMusicButtonsLoading(false);
    watchForBlockedPlayback();
  } else {
    playerStartPending = true;
    setMusicButtonsLoading(true);
    prepareMusic();
  }
  updateAudioUI();
  document.getElementById("main").focus({ preventScroll: true });
}

splashEnter.addEventListener("click", enterPage);
splash.addEventListener("keydown", (event) => {
  if (event.key !== "Tab") return;
  const focusable = splashEnter.disabled ? [] : [splashEnter];
  if (!focusable.length) {
    event.preventDefault();
    splash.focus();
    return;
  }
  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
});

musicButtons.forEach((button) => button.addEventListener("click", startMusic));
audioPlayButton.addEventListener("click", () => {
  if (musicPlaying && playerReady && player) {
    musicRequested = false;
    writeSession("trung-music-requested", false);
    player.pauseVideo();
  } else {
    startMusic();
  }
});
audioMuteButton.addEventListener("click", () => setMusicMuted(!musicMuted));
audioVolume.addEventListener("input", () => setMusicVolume(audioVolume.value));

function resumeStoredMusicOnFirstInteraction() {
  if (!resumeWaitingForInteraction) return;
  let resumed = false;
  const resume = () => {
    if (resumed || !resumeWaitingForInteraction) return;
    resumed = true;
    resumeWaitingForInteraction = false;
    document.removeEventListener("click", resume, true);
    document.removeEventListener("keydown", resume, true);
    if (!musicRequested) return;
    if (playerReady && player) {
      try {
        youtubePlayerFrame.hidden = false;
        player.setVolume(musicVolume);
        if (musicMuted) player.mute();
        else player.unMute();
        player.playVideo();
        watchForBlockedPlayback();
      } catch {
        showPlaybackBlocked();
      }
    } else {
      resumeWaitingForPlayer = true;
      setMusicButtonsLoading(true);
      updateAudioUI();
    }
  };
  document.addEventListener("click", resume, true);
  document.addEventListener("keydown", resume, true);
}

updateAudioUI();
if (fileProtocol) {
  setMusicButtonsLoading(false);
} else {
  prepareMusic();
}
if (hasEntered) startLiveExperience();
resumeStoredMusicOnFirstInteraction();

let timelineWasPlaying = false;
document.addEventListener("visibilitychange", () => {
  const hidden = document.hidden;
  body.classList.toggle("page-hidden", hidden);
  if (hidden) {
    timelineWasPlaying = timelinePlaying;
    if (playbackFrame) window.cancelAnimationFrame(playbackFrame);
    playbackFrame = 0;
  } else if (timelineWasPlaying && timelinePlaying) {
    lastFrameTime = performance.now();
    playbackFrame = window.requestAnimationFrame(advanceTimeline);
  }
  if (!hidden && effectsEnabled && !reducedMotion && timelinePlaying) startTypewriter();
  else if (hidden) stopTypewriter(false);
});

function toggleMuteShortcut() {
  setMusicMuted(!musicMuted);
}

window.addEventListener("keydown", (event) => {
  if (!splash.hidden) return;
  const target = event.target;
  const isTextEntry = target instanceof HTMLElement && (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName));
  if (isTextEntry) return;
  if (event.code === "Space") {
    if (target.closest("button, a")) return;
    event.preventDefault();
    setTimelinePlaying(!timelinePlaying);
  } else if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
    if (target === timelineZoom) return;
    event.preventDefault();
    setFrame(currentFrame + (event.key === "ArrowRight" ? 1 : -1));
  } else if (event.key.toLowerCase() === "m" && !event.ctrlKey && !event.metaKey && !event.altKey) {
    event.preventDefault();
    toggleMuteShortcut();
  }
});

avatar.addEventListener("error", () => {
  avatar.hidden = true;
  avatarFallback.hidden = false;
});
if (avatar.complete && avatar.naturalWidth === 0) {
  avatar.hidden = true;
  avatarFallback.hidden = false;
}

previewStage.addEventListener("click", (event) => {
  if (reducedMotion || !effectsEnabled || event.target.closest("button, a")) return;
  const bounds = previewStage.getBoundingClientRect();
  const x = event.clientX - bounds.left;
  const y = event.clientY - bounds.top;
  const sparkCount = window.matchMedia("(max-width: 720px), (pointer: coarse)").matches ? 3 : 7;
  for (let index = 0; index < sparkCount; index += 1) {
    const spark = document.createElement("span");
    const angle = (Math.PI * 2 * index) / sparkCount;
    const distance = 18 + Math.random() * 28;
    spark.className = "spark";
    spark.style.left = `${x}px`;
    spark.style.top = `${y}px`;
    spark.style.setProperty("--spark-x", `${Math.cos(angle) * distance}px`);
    spark.style.setProperty("--spark-y", `${Math.sin(angle) * distance}px`);
    sparkLayer.append(spark);
    window.setTimeout(() => spark.remove(), 720);
  }
});

let toastTimer = 0;
async function copyText(text) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
    } else {
      throw new Error("Clipboard API không khả dụng");
    }
  } catch {
    const temporaryInput = document.createElement("textarea");
    temporaryInput.value = text;
    temporaryInput.setAttribute("readonly", "");
    temporaryInput.style.position = "fixed";
    temporaryInput.style.opacity = "0";
    document.body.append(temporaryInput);
    temporaryInput.select();
    const copied = document.execCommand("copy");
    temporaryInput.remove();
    if (!copied) {
      copyToast.textContent = "Không sao chép được";
      copyToast.hidden = false;
      window.clearTimeout(toastTimer);
      toastTimer = window.setTimeout(() => { copyToast.hidden = true; }, 1800);
      return;
    }
  }
  copyToast.textContent = "Đã sao chép";
  copyToast.hidden = false;
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => { copyToast.hidden = true; }, 1800);
}

document.querySelectorAll(".copy-name").forEach((button) => {
  button.addEventListener("click", () => copyText(button.dataset.copy));
});

// ===== 3D DEPTH ENGINE =====
depthEngine = (() => {
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
  const hero = previewStage.closest(".preview-panel");
  const zones = document.querySelectorAll(".edge-zone");
  const visibleZones = new Set();
  const appBar = document.querySelector(".app-bar");
  const nav = appBar.querySelector(".main-nav");
  const navLinks = [...nav.querySelectorAll('a[href^="#"]')];
  const navSections = navLinks.map((link) => document.getElementById(link.hash.slice(1)));
  let activeNavIndex = 0;
  let atPageEnd = false;
  const orientation = window.DeviceOrientationEvent;
  const clamp = (value, limit = 1) => Math.max(-limit, Math.min(limit, value));

  let frame = 0;
  let entranceTimer = 0;
  let entranceUsed = hasEntered;
  let heroVisible = false;
  let active = false;
  let orientationAllowed = Boolean(orientation && !orientation.requestPermission);
  let orientationListening = false;
  let neutralBeta = null;
  let pointerX = 0;
  let pointerY = 0;
  let sensorX = 0;
  let sensorY = 0;
  let x = 0;
  let y = 0;
  let scroll = 0;
  let scrollDirty = true;
  let scrollTarget = 0;
  const published = new Map();

  function write(name, value) {
    if (published.get(name) === value) return;
    published.set(name, value);
    root.style.setProperty(name, value);
  }

  function publish() {
    write("--depth-x", x.toFixed(3));
    write("--depth-y", y.toFixed(3));
    write("--depth-scroll", scroll.toFixed(2) + "px");
  }

  function requestFrame() {
    if (!frame) frame = window.requestAnimationFrame(render);
  }

  function positionNavPill() {
    const link = navLinks[activeNavIndex];
    const trackWidth = nav.clientWidth;
    if (!trackWidth || !link.offsetWidth) return;
    nav.style.setProperty("--nav-x", link.offsetLeft + "px");
    nav.style.setProperty("--nav-width", link.offsetWidth + "px");
    nav.style.setProperty("--nav-scale", (link.offsetWidth / trackWidth).toFixed(5));
    nav.classList.add("nav-ready");
  }

  function updateActiveNav() {
    // A line toward the top of the viewport resolves the nested timeline
    // section and keeps the last section active across gaps.
    const readingLine = window.innerHeight * 0.38;
    const index = atPageEnd ? navSections.length - 1 : navSections.findLastIndex(
      (section) => section.getBoundingClientRect().top <= readingLine + 1
    );
    const nextIndex = Math.max(0, index);
    if (activeNavIndex === nextIndex && nav.classList.contains("nav-ready")) return;
    activeNavIndex = nextIndex;
    navLinks.forEach((link, position) => {
      const selected = position === activeNavIndex;
      link.classList.toggle("nav-keycap-landing", selected);
      if (selected) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
    positionNavPill();
  }

  function updateHeaderScroll(pageY) {
    appBar.classList.toggle("is-compact", pageY > 40);
    const limit = Math.max(0, root.scrollHeight - root.clientHeight);
    write("--scroll-progress", (limit ? Math.min(1, Math.max(0, pageY / limit)) : 0).toFixed(5));
    atPageEnd = limit > 0 && pageY >= limit - 2;
    updateActiveNav();
  }

  function render(now) {
    frame = 0;
    // Reuse the same frame for all transforms, including the return to neutral.
    const sway = active && !finePointer.matches && neutralBeta === null;
    let targetX = 0;
    let targetY = 0;
    if (active) {
      targetX = finePointer.matches ? pointerX : sensorX;
      targetY = finePointer.matches ? pointerY : sensorY;
      if (sway) {
        targetX = 0.55 * Math.sin(now / 2300);
        targetY = 0.45 * Math.sin(now / 2900);
      }
    }
    if (scrollDirty) {
      scrollDirty = false;
      const pageY = window.scrollY;
      updateHeaderScroll(pageY);
      if (active) {
        write("--scroll-y", pageY.toFixed(2) + "px");
        scrollTarget = clamp(pageY * 0.035, 24);
      }
    }
    const targetScroll = active ? scrollTarget : 0;
    x = approach(x, targetX, 0.002);
    y = approach(y, targetY, 0.002);
    scroll = approach(scroll, targetScroll, 0.05);
    publish();
    if (sway || x !== targetX || y !== targetY || scroll !== targetScroll) requestFrame();
  }

  function approach(value, target, epsilon) {
    if (Math.abs(target - value) < epsilon) return target;
    return value + (target - value) * 0.1;
  }

  function onOrientation(event) {
    if (!Number.isFinite(event.gamma) || !Number.isFinite(event.beta)) return;
    if (neutralBeta === null) neutralBeta = event.beta;
    sensorX = clamp(event.gamma / 30);
    sensorY = clamp((event.beta - neutralBeta) / 28);
    requestFrame();
  }

  function stopEntrance() {
    window.clearTimeout(entranceTimer);
    body.classList.remove("depth-entering");
  }

  function sync() {
    const enabled = root.dataset.live === "on" && effectsEnabled && !reducedMotion && !document.hidden;
    active = enabled && (heroVisible || visibleZones.size > 0);
    root.dataset.depthEnabled = enabled ? "on" : "off";
    root.dataset.depth = enabled && heroVisible ? "on" : "off";

    const listen = active && !finePointer.matches && orientationAllowed;
    if (listen !== orientationListening) {
      orientationListening = listen;
      if (listen) window.addEventListener("deviceorientation", onOrientation, { passive: true });
      else {
        window.removeEventListener("deviceorientation", onOrientation);
        neutralBeta = null;
        sensorX = sensorY = 0;
      }
    }

    if (enabled) {
      scrollDirty = true;
      if (active || x || y || scroll) requestFrame();
    } else {
      window.cancelAnimationFrame(frame);
      frame = 0;
      x = y = scroll = pointerX = pointerY = 0;
      publish();
      stopEntrance();
      if (root.dataset.live === "on" && !document.hidden) {
        scrollDirty = true;
        requestFrame();
      }
    }
  }

  function start() {
    sync();
    if (entranceUsed) return;
    entranceUsed = true;
    if (root.dataset.depthEnabled !== "on") return;
    body.classList.add("depth-entering");
    entranceTimer = window.setTimeout(stopEntrance, 1400);
  }

  function needsOrientationPermission() {
    return !finePointer.matches && !reducedMotion && effectsEnabled &&
      typeof orientation?.requestPermission === "function" && !orientationAllowed;
  }

  function acceptOrientation(permission) {
    orientationAllowed = permission === "granted";
    sync();
  }

  document.addEventListener("pointermove", (event) => {
    if (!active || !finePointer.matches || event.pointerType !== "mouse") return;
    pointerX = clamp((2 * event.clientX) / window.innerWidth - 1);
    pointerY = clamp((2 * event.clientY) / window.innerHeight - 1);
    requestFrame();
  }, { passive: true });

  document.querySelectorAll(".media-card").forEach((card) => {
    card.addEventListener("pointermove", (event) => {
      if (root.dataset.depthEnabled !== "on" || !finePointer.matches || event.pointerType !== "mouse") return;
      const bounds = card.getBoundingClientRect();
      const localX = clamp((2 * (event.clientX - bounds.left)) / bounds.width - 1);
      const localY = clamp((2 * (event.clientY - bounds.top)) / bounds.height - 1);
      card.style.setProperty("--card-x", localX.toFixed(3));
      card.style.setProperty("--card-y", localY.toFixed(3));
      card.style.setProperty("--glare-x", (50 + localX * 50).toFixed(1) + "%");
      card.style.setProperty("--glare-y", (50 + localY * 50).toFixed(1) + "%");
    }, { passive: true });
    card.addEventListener("pointerleave", () => {
      for (const property of ["--card-x", "--card-y", "--glare-x", "--glare-y"]) {
        card.style.removeProperty(property);
      }
    });
  });

  document.documentElement.addEventListener("pointerleave", () => {
    pointerX = pointerY = 0;
    if (active) requestFrame();
  });

  window.addEventListener("scroll", () => {
    scrollDirty = true;
    if (root.dataset.live === "on") requestFrame();
  }, { passive: true });

  window.addEventListener("resize", () => {
    scrollDirty = true;
    positionNavPill();
    if (root.dataset.live === "on") requestFrame();
  });

  finePointer.addEventListener("change", sync);
  document.addEventListener("visibilitychange", sync);
  motionPreference.addEventListener("change", (event) => {
    reducedMotion = event.matches;
    if (reducedMotion) stopTypewriter(true);
    else if (effectsEnabled && timelinePlaying) startTypewriter();
    sync();
  });

  if ("IntersectionObserver" in window) {
    const navObserver = new IntersectionObserver(updateActiveNav);
    navSections.forEach((section) => navObserver.observe(section));
    const observer = new IntersectionObserver(([entry]) => {
      heroVisible = entry.isIntersecting;
      if (!heroVisible) pointerX = pointerY = 0;
      sync();
    }, { threshold: 0 });
    observer.observe(hero);
    const zoneObserver = new IntersectionObserver((entries) => {
      for (const {target, isIntersecting} of entries) {
        if (target.classList.contains("edge-drift")) {
          target.parentElement.classList.toggle("item-visible", isIntersecting);
          continue;
        }
        target.classList.toggle("zone-visible", isIntersecting);
        if (isIntersecting) visibleZones.add(target);
        else visibleZones.delete(target);
      }
      sync();
    }, {rootMargin: "48px 0px"});
    zones.forEach(zone => {
      zoneObserver.observe(zone);
      zone.querySelectorAll(".edge-drift").forEach(drift => zoneObserver.observe(drift));
    });
  } else {
    heroVisible = true;
    zones.forEach(zone => zone.classList.add("zone-visible"));
    document.querySelectorAll(".edge-item").forEach(item => item.classList.add("item-visible"));
  }

  if ("ResizeObserver" in window) {
    const navSizeObserver = new ResizeObserver(positionNavPill);
    navSizeObserver.observe(nav);
  }
  updateActiveNav();
  sync();
  return { start, sync, needsOrientationPermission, acceptOrientation };
})();
