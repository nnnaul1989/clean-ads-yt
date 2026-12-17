(() => {
  const SKIP_SELECTORS = [
    ".ytp-skip-ad-button",
    ".ytp-ad-skip-button",
    ".ytp-ad-skip-button-modern",
    ".ytp-ad-skip-button-slot button",
    "button.ytp-ad-skip-button-modern"
  ];

  let isEnabled = true;
  let wasAdPlaying = false;
  let savedMuted = false;
  let savedPlaybackRate = 1;

  // Đọc trạng thái bật/tắt từ storage
  chrome.storage.local.get({ enabled: true }, (data) => {
    isEnabled = data.enabled;
  });

  chrome.storage.onChanged.addListener((changes) => {
    if (changes.enabled) {
      isEnabled = changes.enabled.newValue;
    }
  });

  function incrementSkippedCount() {
    chrome.storage.local.get({ adsSkipped: 0 }, (data) => {
      chrome.storage.local.set({ adsSkipped: data.adsSkipped + 1 });
    });
  }

  function clickSkipButton() {
    for (const selector of SKIP_SELECTORS) {
      const btn = document.querySelector(selector);
      if (btn && btn.offsetParent !== null) {
        btn.click();
        return true;
      }
    }
    return false;
  }

  function handleAds() {
    if (!isEnabled) return;

    const player = document.querySelector("#movie_player, .html5-video-player");
    const video = document.querySelector("video.html5-main-video");
    if (!player || !video) return;

    const isAdPlaying =
      player.classList.contains("ad-showing") ||
      player.classList.contains("ad-interrupting");

    if (isAdPlaying) {
      if (!wasAdPlaying) {
        // Lưu lại trạng thái âm thanh và tốc độ phát của người dùng trước khi vào quảng cáo
        savedMuted = video.muted;
        savedPlaybackRate = video.playbackRate || 1;
        wasAdPlaying = true;
      }

      // Tắt tiếng và tua nhanh quảng cáo
      video.muted = true;
      video.playbackRate = 16;

      if (Number.isFinite(video.duration) && video.duration > 0) {
        if (video.currentTime < video.duration - 0.1) {
          video.currentTime = video.duration - 0.1;
        }
      }

      // Bấm nút Skip nếu có
      clickSkipButton();
    } else if (wasAdPlaying) {
      // Khôi phục lại trạng thái sau khi quảng cáo kết thúc
      video.muted = savedMuted;
      video.playbackRate = savedPlaybackRate;
      wasAdPlaying = false;
      incrementSkippedCount();
    }
  }

  // Theo dõi thay đổi DOM trong trình phát
  const observer = new MutationObserver(() => {
    handleAds();
  });

  function startObserving() {
    const target = document.body;
    if (!target) return;
    observer.observe(target, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["class"]
    });
  }

  startObserving();
  // Kiểm tra định kỳ phòng trường hợp sự kiện DOM không kích hoạt kịp
  setInterval(handleAds, 300);
})();
