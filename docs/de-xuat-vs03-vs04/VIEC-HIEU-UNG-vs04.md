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

## Kết quả triển khai

- `Impact.tsx` nhận `horn` và `staff` cùng hai phe `mino`, `nguu`. `dir` là hướng đòn trên màn hình (`-1` trái, `1` phải). Cú húc gom tia ở đầu sừng, đá văng xuôi và bụi phụt ngược. Cú quật có cung quét và đá văng ngang. Demo lấy điểm phát hiệu ứng từ đầu sừng và đầu gậy của rối.
- `lib/StoneFx.tsx` có `WallCrack` (giữ `progress={1}` sau khi lan), `WallCollapse` (bảy mảng đổ lệch nhịp, bụi che lúc đổi sang trời), `CeilingDust` và `StoneSparks`. `Maze` dùng cùng `WallCrack` và `StoneSparks` cho vách và điểm cọ.
- `StoneFxDemo` có 6 đoạn, mỗi đoạn 108 khung ở 30 fps. Thứ tự là húc sừng, quật gậy, nứt tường, đổ tường, bụi/sỏi trần và tia lửa. Still 3840 × 2160 ở `spike-remotion/out/stone-fx-demo/`, hai bảng `bang-1.png` và `bang-2.png`. Các mốc xem cận gồm 41 (húc), 148 (quật), 278 (nứt đã lan), 363 (tường đang đổ), 394 (trời lộ qua bụi), 455 (bụi trần) và 575 (tia lửa).
- Đã xem đủ 6 hiệu ứng qua still 2×. `npx tsc -p .` đạt và `pixguard` khớp 10/10 khung. Demo dùng các hiệu ứng theo đoạn riêng để duyệt trước khi ghép vào timeline vs04.

## Tiếng động cần tạo

Các tên dưới đây dùng làm khóa SFX. Thời lượng là gợi ý cho từng mẫu. `hitCues` đã gọi `hit_horn` và `hit_staff`; các tiếng môi trường cần gắn cue khi dựng cảnh.

| Tên | Prompt tiếng Anh | Giây | Mốc dùng |
|---|---|---:|---|
| `hit_horn` | Single heavy bull horn impact against stone, sharp focused stone crack over a deep thump, grit ejects once, no voice or music | 1.3 | Húc sừng, lấy mốc chạm |
| `hit_staff` | Heavy iron staff whipping across the air and striking stone, hard metallic knock, low body, loose stone chips scatter sideways, no voice or music | 1.6 | Quật Hỗn Thiết Côn, lấy mốc chạm |
| `wall_crack_spread` | Close dry masonry fracture, a short initial snap followed by smaller cracks spreading through plaster and limestone, no collapse | 2.0 | Vách bắt đầu nứt ở hiệp 4 |
| `wall_collapse_chain` | Massive limestone wall breaking in a staggered sequence, seven uneven slab impacts with a rolling low rumble, then dust and pebbles settle | 4.5 | Cảnh 46–47, các mảng tường lần lượt đổ |
| `ceiling_grit_fall` | Dry ceiling grit and small pebbles cascading onto stone tiles, several sparse hard taps beneath a soft powder hiss | 2.0 | Cảnh 9–10, sau gầm hoặc lúc sừng chạm trần |
| `stone_scrape_staff` | Brief iron staff scraping rough limestone, gritty metallic rasp with two tiny sharp ticks, no electrical sound | 0.9 | Cảnh 11, gậy cọ vách |
| `stone_scrape_horn` | Bone horn grazing rough stone, dry gritty scrape and a few loose chips, no metallic ring | 0.8 | Cảnh 31, sừng sượt vách |
