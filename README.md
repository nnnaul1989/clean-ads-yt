# Clean Ads YT

Chrome Extension (Manifest V3) giúp tự động tắt tiếng, tua nhanh, bấm bỏ qua quảng cáo và ẩn các banner quảng cáo trên YouTube.

## Tính năng chính

- **Tự động bỏ qua quảng cáo trong video:** Khi phát hiện quảng cáo (`.ad-showing` / `.ad-interrupting`), extension sẽ tắt tiếng, tua nhanh tốc độ `16x`, nhảy tới sát cuối đoạn quảng cáo và tự động bấm nút **Bỏ qua (Skip Ad)**.
- **Khôi phục trạng thái phát:** Tự động trả lại mức âm lượng (mute/unmute) và tốc độ phát ban đầu của người dùng ngay khi quảng cáo kết thúc.
- **Ẩn banner & thẻ quảng cáo:** Ẩn các overlay quảng cáo trên trình phát và các thẻ quảng cáo trên trang chủ YouTube.
- **Popup điều khiển:** Cho phép bật/tắt nhanh extension và xem thống kê số quảng cáo đã bỏ qua.

## Cấu trúc thư mục

```text
clean-ads-yt/
├── manifest.json   # Cấu hình Chrome Extension (Manifest V3)
├── content.js      # Logic phát hiện, tua nhanh và tự bấm Skip quảng cáo
├── styles.css      # CSS ẩn banner, overlay và thẻ quảng cáo
├── popup.html      # Giao diện popup bật/tắt và thống kê
├── popup.js        # Xử lý trạng thái popup với chrome.storage.local
└── icons/          # Bộ icon 16x16, 48x48, 128x128
```

## Hướng dẫn cài đặt (Developer Mode)

1. Tải hoặc clone repository này về máy:
   ```bash
   git clone https://github.com/nnnaul1989/clean-ads-yt.git
   ```
2. Mở trình duyệt Chrome và truy cập `chrome://extensions/`.
3. Bật **Developer mode** (Chế độ dành cho nhà phát triển) ở góc trên bên phải.
4. Nhấn **Load unpacked** (Tải tiện ích đã giải nén) và chọn thư mục `clean-ads-yt`.
5. Mở YouTube và sử dụng. Khi có cập nhật code mới, vào lại `chrome://extensions/` và nhấn **Reload**.
