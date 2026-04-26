# Sinh học 8 — Trò chơi học tập (bài 39–44)

8 trò chơi tương tác + 3 thí nghiệm minh họa cho các chương Hệ sinh dục, Quần xã, Hệ sinh thái (Sinh học lớp 8). Tooltip Việt → Anh khi di chuột / chạm vào từ.

## Files

```
.
├── index.html        Landing với 8 ô trò chơi + 3 ô thí nghiệm
├── styles.css        Theme xanh lá / tím
├── glossary.js       781 thuật ngữ Việt–Anh
├── content.js        Dữ liệu cho 8 trò chơi
├── app.js            Shell + router + tooltip
├── games.js          Logic 8 trò chơi
├── experiments.js    3 thí nghiệm
└── README.md
```

## 8 trò chơi

1. **Trắc nghiệm** — 31 câu MCQ về sinh dục, quần xã, hệ sinh thái
2. **Sơ đồ giải phẫu (SVG)** — Kéo nhãn vào sơ đồ cơ quan sinh dục nam/nữ
3. **Ghép cặp Cơ quan ↔ Chức năng** — Memory match 9 cặp = 18 thẻ
4. **Phân loại bậc dinh dưỡng** — Sinh vật → SX / TT bậc 1 / TT bậc 2 / Phân giải (16 sinh vật)
5. **Xây chuỗi thức ăn** — Sắp xếp 4 chuỗi (đồng cỏ, rừng, ao hồ, đồng ruộng)
6. **Tháp sinh thái** — Xếp 5 bậc đáy rộng – đỉnh hẹp
7. **Bảo vệ đa dạng sinh học** — Phân loại 10 hành động: bảo vệ vs phá hoại
8. **Biện pháp tránh thai** — Phân loại 6 biện pháp theo cơ chế

## 3 thí nghiệm minh họa

1. **Mô phỏng hệ sinh thái** — thêm thực vật / ăn cỏ / ăn thịt / phân giải; xem quần thể biến động qua các "tick"
2. **Hành động & Đa dạng** — bấm hành động (trồng rừng, săn bắt, xả thải…) → đa dạng sinh học và số loài thay đổi
3. **Sự thụ tinh & phát triển phôi** — animation 6 giai đoạn từ trứng + tinh trùng → hợp tử → phôi → thai

## Run locally

Mở `index.html` hoặc `python -m http.server 8080`.

## Deploy lên GitHub Pages

1. Tạo repo mới: `donghodeotay/sinh8-games` (Public)
2. Upload **7 file** (KHÔNG bao gồm README hay subfolder)
3. Settings → Pages → branch `main` → `/ (root)` → Save
4. URL: `https://donghodeotay.github.io/sinh8-games/`

## Disclaimer

Tài liệu ôn tập tham khảo. Sơ đồ giải phẫu là dạng sơ đồ giáo khoa đơn giản hóa, không phải hình ảnh y khoa thực tế.
