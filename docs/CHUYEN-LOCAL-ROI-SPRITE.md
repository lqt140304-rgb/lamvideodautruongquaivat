# Chuyển sang máy local: việc còn lại của rối sprite

Đọc trước: `docs/CACH-LAM-ROI-SPRITE.md`. Mọi file rối đã ở trên main. Phiên cloud không có `node_modules` nên CHƯA chạy `npx tsc`, Studio hay render.

## Việc cần máy local (theo thứ tự)
1. `git pull`, `cd spike-remotion`, `npx tsc -p .`. Sửa lỗi kiểu (nếu có) trong `src/chars/MinotaurRig.tsx`, `src/chars/minotaur-views/*`, `src/chars/nguu/NguuRig.tsx`, `src/chars/nguu-views/*`. Các file này mới chỉ được thử bằng esbuild + Playwright.
2. Tạo cảnh thử `src/lib/SpriteRigDemo.tsx`: Minotaur và Ngưu đứng đối diện, đổi dáng theo thời gian (ngang: `minoPose` / `nguuPose`; chính diện: `minoFrontPose` / `nguuFrontPose`). Đăng ký composition `SpriteRigDemo` trong `Root.tsx`, rồi mở Studio xem.
3. Đo tốc độ: giữ luật cứng, chỉ render khi người dùng duyệt. Một đoạn `--frame-range` có `--gl=angle`, so với một đoạn vs01. Xem Studio có giật không (số `<image>` mỗi rối khoảng 15–25).
4. Chạy `bash pixguard.sh check`: các file mới không đụng #001, #002, vs01, nhưng kiểm cho chắc.

## Việc sửa nghệ thuật còn mở
- Rìu/gậy hai tay thật (dáng thủ, giơ rìu); tay xa của Ngưu không nắm gậy.
- Minotaur sau lưng: đầu chưa có hàm mở; đuôi dáng `charge` hơi cứng.
- Rìu/gậy tiền cảnh (`chopDown`, `roar`) vượt khung: đặt máy lùi khi dùng thật.
- Ngưu: chưa có góc sau lưng; kneel/crouch bản ngang còn lún chân nhẹ (hệ số `drop` 0.7 đã đổi trong `nguu/NguuRig.tsx`, chưa dựng lại ảnh).
- Cú bổ/húc mới là phóng to + co ngắn, chưa có chiều sâu thật.
- Hydra và Cửu Anh: rối sprite có nhưng chưa lên repo; cổ/đầu xoay cứng, cần cổ chia đoạn (cùng nguyên tắc khớp cầu), hàm mở.

## Lưu ý
- Repo công khai: không đưa khoá, `.env`, thông tin riêng.
- Quota: vẽ lại bằng Python SVG tốn nhiều; thêm dáng mới chỉ là sửa số góc trong TSX (rẻ). Ưu tiên góc ngang + chính diện.
