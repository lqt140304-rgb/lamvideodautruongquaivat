# Việc cho Codex: hiệu ứng đất đá vs04 (Minotaur vs Ngưu Ma Vương)

Người dùng giao Codex (2026-12-01). Làm sau hoặc song song với `VIEC-BOI-CANH-vs04.md` (cần toạ độ sàn/tường của `env/Maze.tsx`). Kịch bản và bản đồ cảnh: `KICH-BAN-DE-XUAT-minotaur-vs-nguu-ma-vuong.md`, `scene-map-minotaur-vs-nguu-ma-vuong.md`.

## Đã có, dùng lại (không làm lại)
- `lib/Impact.tsx`: `hitstop`, `hitShake` / `withShake` (rung theo lực 1–3), `impactPost`, `ImpactFx`; loại `slam` đã có bụi cuộn, nứt đất, mảnh đá văng có trọng lực.
- `lib/Weight.tsx`: `Footfall` (bụi + nứt dưới chân, cho Ngưu khổng lồ giẫm cảnh 54), `knockback`, `squash`, `anticipate`.
- `lib/CamFx.tsx`: `Shockwave` (cảnh 56 sừng chạm sừng), `SpeedLines`, `ImpactFrame`, `Freeze`, `LensDrops kind="dust"`.

## Cần thêm
1. **Hai loại đòn `horn` (húc sừng) và `staff` (quật Hỗn Thiết Côn)** trong `Impact.tsx`, và mở `Side` cho `'mino' | 'nguu'`. Tuỳ chọn bật thêm: `HitKind` / `Side` cũ và mọi hình vs01 giữ nguyên. Húc: lực dồn một điểm, mảnh đá văng theo hướng húc, bụi phụt ngược. Quật gậy: vệt cong theo đường gậy, đá vụn văng ngang.
2. File mới `lib/StoneFx.tsx`:
   - `WallCrack`: nứt toả trên **tường đứng** tại điểm trúng, lan dần, giữ lại sau đòn (cộng dồn theo cảnh).
   - `WallCollapse`: từng mảng tường đổ thành dãy (cảnh 46–47 Bạch Ngưu Phá Sơn), bụi cuộn che khung rồi tan, ánh trời lọt vào; có trễ giữa các mảng.
   - `CeilingDust`: bụi và sỏi rơi từ trần khi gầm (cảnh 9) hoặc sừng Ngưu khổng lồ cọ trần (cảnh 10).
   - `StoneSparks`: tia lửa ngắn khi sừng/gậy cọ đá (cảnh 11 gậy cọ tường, cảnh 31 sừng sượt vách).
3. Âm thanh khớp hình: báo tên tiếng động cần tạo (tiếng Anh, kiểu bảng `SFX` trong `src/eleven.py`) vào cuối file này; KHÔNG tự chạy `eleven.py sfx` (tốn tín dụng, Claude/người dùng chạy).

## Luật
- Hiệu ứng hợp bối cảnh mặt đất: bụi, đá vỡ, nứt. Không mưa, không sét. Tối đa 2 hiệu ứng mạnh cùng lúc; khung gồng chiêu và khung va chạm không trùng.
- Không máu. Vết thương theo `woundsAt` (vết xước vai Minotaur từ cảnh 22).
- Ít node, có `Cull`, tối đa 1 blur mỗi cảnh.
- Composition xem thử `StoneFxDemo` (mỗi hiệu ứng một đoạn, trên nền `Maze` nếu đã có). Chụp still `--scale=2`, `npx tsc -p .`, `bash pixguard.sh check` (bắt buộc vì sửa `Impact.tsx`). KHÔNG render video.
- Xong thì ghi kết quả vào cuối file này, commit + push.
