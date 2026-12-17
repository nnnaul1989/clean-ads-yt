(() => {
  const SKIP_SELECTORS = [
    ".ytp-skip-ad-button",
    ".ytp-ad-skip-button",
    ".ytp-ad-skip-button-modern",
    ".ytp-ad-skip-button-slot button",
    ".ytp-ad-skip-button-container",
    'button[id^="skip-button"]'
  ];

  let isEnabled = true;
  let wasAdPlaying = false;
  let hasSeekedCurrentAd = false;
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

  function triggerClick(el) {
    const opts = { bubbles: true, cancelable: true, view: window };
    el.dispatchEvent(new PointerEvent("pointerdown", opts));
    el.dispatchEvent(new MouseEvent("mousedown", opts));
    el.dispatchEvent(new PointerEvent("pointerup", opts));
    el.dispatchEvent(new MouseEvent("mouseup", opts));
    el.dispatchEvent(new MouseEvent("click", opts));
    el.click();
  }

  function clickSkipButton() {
    for (const selector of SKIP_SELECTORS) {
      const buttons = document.querySelectorAll(selector);
      for (const btn of buttons) {
        const rect = btn.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0 && !btn.disabled) {
          triggerClick(btn);
          return true;
        }
      }
    }
    return false;
  }

  function handleAds() {
    if (!isEnabled) return;

    // Luôn thử bấm nút Bỏ qua nếu đang hiển thị (kể cả màn hình tĩnh sau khi hết video quảng cáo)
    clickSkipButton();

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
        hasSeekedCurrentAd = false;
      }

      // Tắt tiếng và tua nhanh quảng cáo
      video.muted = true;
      video.playbackRate = 16;

      // Chỉ tua 1 lần khi video đã sẵn sàng để tránh bị kẹt trạng thái buffering/seeking
      if (
        !hasSeekedCurrentAd &&
        video.readyState >= 2 &&
        !video.seeking &&
        Number.isFinite(video.duration) &&
        video.duration > 1 &&
        video.currentTime < video.duration - 0.5
      ) {
        video.currentTime = video.duration - 0.25;
        hasSeekedCurrentAd = true;
      }

      if (video.paused) {
        video.play().catch(() => {});
      }

      // Bấm nút Skip nếu có
      clickSkipButton();
    } else if (wasAdPlaying) {
      // Khôi phục lại trạng thái sau khi quảng cáo kết thúc
      video.muted = savedMuted;
      video.playbackRate = savedPlaybackRate;
      wasAdPlaying = false;
      hasSeekedCurrentAd = false;
      incrementSkippedCount();
    }
  }

  // Kiểm tra định kỳ nhẹ nhàng, tránh MutationObserver trên toàn trang gây treo tab
  setInterval(handleAds, 250);
})();
