# Việc cho Codex: bối cảnh mê cung vs04 (Minotaur vs Ngưu Ma Vương)

Người dùng giao Codex (2026-12-01). Kịch bản đã duyệt: `KICH-BAN-DE-XUAT-minotaur-vs-nguu-ma-vuong.md`; giọng và timing đã có (`spike-remotion/src/epvs04/timing.json`, 8:26). Bản đồ cảnh → thư viện: `scene-map-minotaur-vs-nguu-ma-vuong.md` (ghi "vs03" là số cũ; dùng id `vs04`, cảnh 05 đã BỎ thẻ chỉ số, thêm cảnh 63 sau 23 và 64 sau 54).

## Cần dựng: `spike-remotion/src/env/Maze.tsx`, một mê cung Knossos, 3 trạng thái
| Trạng thái | Cảnh | Gồm |
|---|---|---|
| `intact` | 1–33 (hiệp 1–3) | hành lang tường thạch cao, cột đỏ Minoa thon dần xuống dưới, tranh tường bò và xoắn ốc, giếng trời trên trần, sừng thánh ở cửa, đuốc chập chờn, ngã rẽ và ngõ cụt, dơi bay qua (tầm vóc) |
| `closing` | 34–42 (hiệp 4) | tường dịch chuyển, lộ bánh răng đá của Daedalus, hành lang hẹp dần, vết nứt (`WallCrack`), bụi rơi từ trần |
| `ruined` | 43–62, 64 (hiệp 5–6) | bãi đá vụn, đống tường đổ cao như con dốc (cảnh 64 Minotaur trèo lên bật nhảy), bầu trời Aegean, mây tường vân của Ngưu kéo tới, chim bay xa (tầm vóc) |

## Yêu cầu
- Theo khuôn có sẵn: `env/Greece.tsx`, `env/Versus.tsx` (Back/Front theo `cam`, `Light`, `vis` + `lib/Cull.tsx`). Dùng lại `Rock`, `Wash`, `LongShadow`, `FarBirds`, `SunDust`, `GreekStone` nếu hợp.
- Mỗi trạng thái có góc ngang, chính diện, góc thấp (khoảnh khắc lớn). Sàn phối cảnh, bóng chân, cỡ chủ thể, kịch bản màu: theo "Checklist nhanh" trong `docs/CAM-NANG-HINH-ANH-SVG.md`. Bối cảnh phải có khối (không núi một mảng màu, không đất một dải ngang).
- Hoạ tiết: Minoa (rìu đôi labrys, xoắn ốc, sừng thánh, đỏ đất + xanh Ai Cập) phía Minotaur; Trung Hoa (tường vân, lôi văn) phía Ngưu. Không torii.
- Hiệu ứng hợp bối cảnh mặt đất: bụi đá, mảnh vỡ, nứt tường, tia lửa khi sừng/gậy cọ đá. Không mưa, không sét.
- Chừa chỗ cho rối: hành động trên y ≈ 900, phụ đề ở đáy. Hành lang `intact` phải đủ chật để cảnh 11 (gậy kẹt giữa hai vách) đọc được, nhưng Ngưu khổng lồ đầu gần chạm trần (cảnh 10).
- Ít node, filter nhẹ (tối đa 1 lớp blur mỗi cảnh).
- Làm composition xem thử `MazeDemo` (3 trạng thái × các góc, có đặt rối Minotaur + Ngưu để so cỡ). Chụp still `--scale=2`, `npx tsc -p .`, `bash pixguard.sh check` nếu sửa file dùng chung. KHÔNG render video.
- Xong thì ghi kết quả vào cuối file này, commit + push.

## Kết quả dựng demo

- `env/Maze.tsx` xuất `MazeBack`, `MazeFront`, `mazeLight` và `WallCrack`. `closing` điều khiển độ khép vách từ 0 đến 1. `scrape` nhận điểm chạm, tuổi theo frame và hướng để dựng tia lửa khi ghép cảnh.
- `MazeDemo` trong Studio có 9 đoạn, mỗi đoạn 108 khung. Mỗi trạng thái có góc ngang, chính diện và góc thấp, có hai rối và bóng chân để xem tỷ lệ. Dùng demo để duyệt bối cảnh trước khi ghép các cảnh đánh vào timeline vs04.
- Đã chụp và xem still 3840 × 2160 ở các khung 54, 162, 270, 378, 486, 594, 702, 810 và 918. Bảng tổng hợp ở `spike-remotion/out/maze-demo/bang-9-goc.png`.
- `npx tsc -p .` đạt và `pixguard` khớp 10/10 ảnh. Lần kiểm này dùng ảnh tĩnh.
