# Dựng vs04: tiến độ

- Khung tập: `epvs04/{index.ts,audio.ts,kit.tsx,scenes/}`; composition `ShortVS04`, `EVS04S<n>`. `duck: 0.35`, `sfxGain: 0.4`, nhãn "HIỆP x/6". Cảnh chưa dựng hiện thẻ số.
- 2026-12-01: dựng cảnh 1–4, 6, 7 (`scenes/Open.tsx`) và hiệp 1, cảnh 8–16 (`scenes/Round1.tsx`). Chờ người dùng duyệt nhịp.
- Quyết định: cảnh 67 dùng Song Phủ bản mới, cảnh 68 Pháp Tướng Bình Thiên, cảnh 37 Nguyên Thần Mê Cung; chỉ lấy thêm cảnh 76, bỏ 74 và 75 (76 chưa thêm vào kịch bản).
- Còn thiếu: nhạc, `gear_grind`, `power_charge`, `title_slam`, tiếng menu chọn (chờ phép tạo ElevenLabs); cảnh 39 chưa gắn vào khung tập (đang là composition thử).
- Chỉ kiểm bằng still; chưa xem chuyển động, chưa nghe. `tsc` đạt, `pixguard` 10/10.
- 2026-12-01 (góp ý hiệp 1): hook mới "Ai đang mặc da ai?" (Minotaur lao vỡ màn, con thứ hai bị rách mặt lộ mắt vàng); `epvs04/moves.ts`: côn cầm hai tay (`twoHands`), `nguuSweep`, `nguuWalk`, `minoGallop`, `nguuHitFromBehind`, `minoHitFront`.
- Kính vỡ: `ScreenRefract` (mỗi mảnh lệch hình, tách màu, đổi sáng; lớp DOM dùng `backdrop-filter`, đặt dưới `ScreenCrack` cùng x, y, k, seed). Aura: `AirWarp` (không khí méo như hơi nóng, giữa người để sạch), đặt ở `fx` của VShot.
- Hạn mức hiệu ứng (người dùng: đừng lạm dụng): mỗi hiệp kính nứt/vỡ chỉ ở chiêu chính (cộng hook), `AirWarp` chỉ ở thị uy và gồng chiêu, chữ tượng thanh 1 lần, nền đổi màu chỉ ở chiêu; đòn thường chỉ dừng hình và bụi đá.
- 2026-12-01: người dùng chê mở đầu khó hiểu, đánh tróng vánh, lời "thảo mai". Bản thử `MoDau04` (`epvs04/ColdOpen.tsx`, 24 s, chưa có giọng): mở ở 3–1, chuỗi đánh nhân quả, nụ cười, tua ngược về 0–0. Cảnh 1–16 cũ giữ trong `ShortVS04` tới khi duyệt. Giọng mới chưa tạo.
- 2026-12-01 (sửa chỗ cứng trong `MoDau04`):
  - Vung: rối Ngưu `armed={false}`, côn vẽ thành một thanh từ nắm tay Minotaur (`minoGripPoint`) tới tay Ngưu ở đầu thân đang xoay.
  - Lộn qua côn: duỗi người, tay vươn lên (`overhead`) → co tròn (`TUCK`) → mở chân đón đất (`stand`), thay cho chỉ xoay dáng co.
  - Nụ cười: thêm `grin` (tuỳ chọn, mặc định 0) vào `NguuViewPose`; khoé miệng và nanh nhếch lên trong rối, bỏ nét cười vẽ đè.
  - Cột: `BrokenColumn` trong `Breach.tsx`: gốc còn lại có răng cưa, thân đổ xoay quanh chân rồi nằm trên sàn (11 khung). Đoạn vung có hai cột gãy (x 520 lúc +0,7 s, x 1400 lúc +0,95 s).
  - Tường vỡ: mép còn lại thụt ra thụt vào từng hàng gạch, mặt cắt sau cũng răng cưa.
  - Kiểm: still khung 92, 100, 150, 205–236, 410; `tsc` đạt; `pixguard` 10/10. Chưa xem chuyển động trong Studio.
