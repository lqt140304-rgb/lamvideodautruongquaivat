# Chuyển sang máy local: việc còn lại của rối sprite

Quy tắc ghép mảnh và các lệnh xuất bảng dáng nằm trong `docs/CACH-LAM-ROI-SPRITE.md`.

## Kiểm tra tại máy local

- `npx tsc -p .` chạy qua tại `spike-remotion`.
- Mở `npx remotion studio src/index.ts`, chọn `SpriteRigDemo`. Đã thử phát qua 11 đoạn, từ góc ngang đến chính diện và sau lưng. Hai rối dùng chung đường đất. Bảng 14 khung đã xem lưu tại `spike-remotion/out/sprite-rig-demo/bang-anh.png`.
- `bash pixguard.sh check` khớp 9/10 ảnh gốc. `E002S10:100` lệch 15 pixel ở đáy ảnh so với baseline lưu sẵn. Chụp lại bằng `Root.tsx` trước khi đăng ký demo cho kết quả trùng pixel với ảnh hiện tại ở khung đó.
- Đo sức tải render bằng hai đoạn `--frame-range` tương đương từ `SpriteRigDemo` và vs01. Chỉ thực hiện sau khi người dùng duyệt render và dùng `--gl=angle` cho cả hai đoạn.

## Kiểm tra nghệ thuật

- Hai tay cùng nắm cán ở tư thế thủ và nâng vũ khí. Minotaur giữ hai tay xuyên suốt cú bổ. Ngưu thả tay xa khi đưa gậy về phía máy. Hai cú bổ dùng chiếu phối cảnh dọc cán để thể hiện đầu vũ khí tiến gần máy.
- Minotaur sau lưng có hàm mở và đuôi nhiều đoạn chạy trễ theo frame. Ngưu có góc sau lưng với đầu, áo choàng và gót chân riêng. Bản ngang giữ vị trí chân bằng IK ở `crouch` và `kneel`.
- Khung demo lùi máy khi Ngưu giơ gậy cao hoặc gầm ở góc nhìn thẳng. Khi đưa vào cảnh thật, đặt máy theo góc vũ khí, khoảng trống cho phụ đề và vị trí đối thủ.
- Hydra và Cửu Anh cần lấy bộ SVG phân lớp hoặc PNG từng mảnh kèm tâm xoay từ phiên cloud ghi ở commit `13b2ba4`. Cần các file này để chia đốt cổ và mở hàm theo mẫu gốc.

## Lưu ý
- Repo công khai: không đưa khoá, `.env`, thông tin riêng.
- Quota: vẽ lại bằng Python SVG tốn nhiều; thêm dáng mới chỉ là sửa số góc trong TSX (rẻ). Ưu tiên góc ngang + chính diện.
