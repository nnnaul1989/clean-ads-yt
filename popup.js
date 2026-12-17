const toggleEl = document.getElementById("toggle");
const countEl = document.getElementById("count");

chrome.storage.local.get({ enabled: true, adsSkipped: 0 }, (data) => {
  toggleEl.checked = data.enabled;
  countEl.textContent = data.adsSkipped;
});

toggleEl.addEventListener("change", () => {
  chrome.storage.local.set({ enabled: toggleEl.checked });
});
