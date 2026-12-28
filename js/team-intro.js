/**
 * Video giới thiệu Nhóm 13 (SV3).
 * Tự bật khi vào trang chủ (một lần mỗi phiên) và có thể mở lại qua nút [data-mc-team-intro].
 * Nền là video AI; 3 thẻ chữ tiếng Việt được ghi đè đồng bộ theo thời gian phát video.
 */
const VIDEO_SRC = "assets/media/team-intro.mp4";
const MEMBERS = ["Cù Thắng Lợi", "Nguyễn Nam Khánh", "Nguyễn Quang Minh"];
// Ngưỡng thời gian (giây) chuyển cảnh khi có video
const MARKS = [3.2, 6.8];
const DURATION_FALLBACK = 10000; // ms, khi không có video

function initialsOf(name) {
  const parts = name.trim().split(/\s+/);
  const last = parts[parts.length - 1] || "";
  return (parts[0]?.[0] || "") + (last[0] || "");
}

function memberChips() {
  return MEMBERS.map(
    (m) =>
      `<span class="mc-intro-member"><span class="mc-intro-member-avatar" aria-hidden="true">${initialsOf(m)}</span>${m}</span>`
  ).join("");
}

function buildModal() {
  const root = document.createElement("div");
  root.className = "mc-intro";
  root.setAttribute("role", "dialog");
  root.setAttribute("aria-modal", "true");
  root.setAttribute("aria-label", "Video giới thiệu Nhóm 13");
  root.innerHTML = `
    <div class="mc-intro-stage">
      <div class="mc-intro-fallback" aria-hidden="true"></div>
      <video class="mc-intro-video" playsinline muted preload="auto" aria-hidden="true">
        <source src="${VIDEO_SRC}" type="video/mp4">
      </video>
      <div class="mc-intro-scrim" aria-hidden="true"></div>
      <div class="mc-intro-top">
        <span class="mc-intro-badge">Nhóm 13 · CSE122</span>
        <button type="button" class="mc-intro-close" data-mc-intro-close aria-label="Đóng video giới thiệu">Đóng ✕</button>
      </div>
      <div class="mc-intro-scenes" aria-live="polite">
        <div class="mc-intro-scene" data-scene="0">
          <span class="mc-intro-eyebrow">MarCompass giới thiệu</span>
          <h2 class="mc-intro-title">Nhà phát hành website</h2>
          <div class="mc-intro-brand">🧭 Mar<span>Compass</span></div>
        </div>
        <div class="mc-intro-scene" data-scene="1">
          <span class="mc-intro-eyebrow">Ekip thực hiện</span>
          <h2 class="mc-intro-title">Các thành viên nhóm thiết kế</h2>
          <div class="mc-intro-members">${memberChips()}</div>
        </div>
        <div class="mc-intro-scene" data-scene="2">
          <span class="mc-intro-eyebrow">Cảm ơn bạn đã xem</span>
          <p class="mc-intro-feedback">Hãy góp ý cho chúng tôi để website được hoàn thiện hơn.</p>
          <p class="mc-intro-thanks">Nhóm 13 trân trọng mọi đóng góp của bạn. 💛</p>
        </div>
      </div>
      <div class="mc-intro-progress"><div class="mc-intro-progress-bar"></div></div>
    </div>`;
  document.body.appendChild(root);
  return root;
}

let modal = null;
let timerId = null;
let closeTimer = null;
let usingFallback = false;

function setScene(active) {
  if (!modal) return;
  modal.querySelectorAll(".mc-intro-scene").forEach((el) => {
    el.classList.toggle("is-active", Number(el.dataset.scene) === active);
  });
}

function setProgress(ratio) {
  const bar = modal && modal.querySelector(".mc-intro-progress-bar");
  if (bar) bar.style.width = `${Math.max(0, Math.min(1, ratio)) * 100}%`;
}

function sceneForTime(t) {
  if (t < MARKS[0]) return 0;
  if (t < MARKS[1]) return 1;
  return 2;
}

function stopAll() {
  if (timerId) {
    clearInterval(timerId);
    timerId = null;
  }
  const video = modal && modal.querySelector("video");
  if (video) {
    try {
      video.pause();
    } catch {}
  }
}

function scheduleAutoClose(delay = 1400) {
  if (closeTimer) clearTimeout(closeTimer);
  closeTimer = setTimeout(() => {
    closeTimer = null;
    close();
  }, delay);
}

function startFallbackClock() {
  usingFallback = true;
  const start = performance.now();
  const seg = DURATION_FALLBACK / 3;
  timerId = setInterval(() => {
    if (!modal.classList.contains("is-open")) return stopAll();
    const elapsed = performance.now() - start;
    setScene(Math.min(2, Math.floor(elapsed / seg)));
    setProgress(elapsed / DURATION_FALLBACK);
    if (elapsed >= DURATION_FALLBACK) {
      setProgress(1);
      stopAll();
      scheduleAutoClose();
    }
  }, 120);
}

function open() {
  if (!modal) modal = buildModal();
  modal.classList.add("is-open");
  document.body.style.overflow = "hidden";
  usingFallback = false;
  if (timerId) clearInterval(timerId);
  if (closeTimer) {
    clearTimeout(closeTimer);
    closeTimer = null;
  }

  const video = modal.querySelector("video");
  const stage = modal.querySelector(".mc-intro-stage");
  setScene(0);
  setProgress(0);

  if (!video) return startFallbackClock();

  const goFallback = () => {
    if (!usingFallback && modal.classList.contains("is-open")) startFallbackClock();
  };

  video.addEventListener("error", goFallback);
  video.addEventListener("timeupdate", () => {
    if (usingFallback) return;
    setScene(sceneForTime(video.currentTime));
    setProgress(video.duration ? video.currentTime / video.duration : 0);
  });
  video.addEventListener("loadedmetadata", () => {
    if (!video.duration) return;
    MARKS[0] = video.duration * 0.32;
    MARKS[1] = video.duration * 0.68;
  });
  video.addEventListener("ended", () => {
    if (usingFallback) return;
    setScene(2);
    setProgress(1);
    scheduleAutoClose();
  });

  video.currentTime = 0;
  const play = video.play();
  if (play && play.then) {
    play
      .then(() => stage.classList.add("has-video"))
      .catch(() => goFallback());
  } else if (video.readyState >= 1) {
    stage.classList.add("has-video");
  }

  // Nếu video chưa thực sự chạy sau 1.6s thì dùng đồng hồ dự phòng
  timerId = setInterval(() => {
    if (!modal.classList.contains("is-open")) return stopAll();
    if (usingFallback) return;
    if (video.currentTime > 0.15) {
      clearInterval(timerId);
      timerId = null;
    }
  }, 300);
  setTimeout(() => {
    if (!usingFallback && video.currentTime < 0.15 && modal.classList.contains("is-open")) {
      if (timerId) {
        clearInterval(timerId);
        timerId = null;
      }
      goFallback();
    }
  }, 1600);
}

function close() {
  if (!modal) return;
  if (closeTimer) {
    clearTimeout(closeTimer);
    closeTimer = null;
  }
  modal.classList.remove("is-open");
  document.body.style.overflow = "";
  stopAll();
}

function maybeAutoOpen() {
  // Mở video mỗi lần vào trang chủ (theo yêu cầu: bấm link web là hiện ra luôn).
  open();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", () => {
    modal = buildModal();
    maybeAutoOpen();
  });
} else {
  modal = buildModal();
  maybeAutoOpen();
}

document.addEventListener("click", (event) => {
  if (event.target.closest("[data-mc-team-intro]")) {
    event.preventDefault();
    open();
    return;
  }
  if (event.target.closest("[data-mc-intro-close]")) {
    close();
    return;
  }
  if (modal && modal.classList.contains("is-open") && event.target === modal) {
    close();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && modal && modal.classList.contains("is-open")) close();
});

export { open as openTeamIntro, close as closeTeamIntro };
