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

## Vòng sửa về không gian và góc máy

- Mở rộng đại sảnh và khoảng trống quanh hai rối. Hành lang có các hàng cột lùi dần, dầm lộ mặt dưới, cửa rẽ có jamb và bậc đá, cùng đường lát tụ về cửa sâu. Vách tiền cảnh chỉ ép vào vùng diễn khi tăng `closing`.
- Bản đổ nát thêm một lớp tường và chân cột ở trung cảnh để tách dốc đá gần khỏi núi xa. Máy trượt ngang, tiến vào hoặc nghiêng theo góc để các lớp trôi khác tốc độ.
- `MazeDemo` có 12 đoạn. Trong mỗi trạng thái, góc xiên dọc hành lang, chính diện, thấp và cao lần lượt cho thấy cửa rẽ, trục đại sảnh, mặt dưới kiến trúc và đường lát. Ảnh kiểm 3840 × 2160 nằm ở `spike-remotion/out/maze-space/`. Đây là bối cảnh SVG 2.5D đi theo bốn bố cục máy đã chuẩn bị.

## Vòng sửa quy mô kiến trúc

- Đại sảnh nguyên vẹn có hành lang trên cao với cửa hốc, gờ đồng sắc, diềm xanh và phù hiệu rìu đôi trên dầm. Chi tiết tập trung ở hai bên và phía trên để chừa sàn diễn ở trung tâm. Trạng thái tường khép giữ cùng kiến trúc.
- Cảnh đổ nát giữ hai cánh tường cao có cửa lõm, diềm sơn còn sót và vết gãy. Cột đỏ đổ, chân cột và dầm gãy nối cảnh với đại sảnh cũ. Dốc đá là một phần của sân lát nứt và gãy mép.
- Đã xem 12 still 3840 × 2160 tại `spike-remotion/out/maze-palace/`. Khung 918 đọc được độ cao tường gãy từ góc thấp. Khung 1242 cho thấy đường nứt và khoảng diễn từ góc cao. `npx tsc -p .` đạt.

## Dấu ấn Minoa và tích mê cung

- Mốc tham chiếu thị giác là Knossos thời Minoa muộn, khoảng 1450–1400 TCN theo bích họa nhảy bò ở cánh Đông. Bối cảnh dùng hình người nhào qua lưng bò, chum gốm có quai, diềm sơn, rìu đôi và sừng thánh để gợi thời kỳ. [Bích họa nhảy bò, Bảo tàng Khảo cổ Heraklion](https://www.heraklionmuseum.gr/en/exhibit/the-bull-leaping-fresco/)
- Tranh Ariadne trao sợi chỉ, Theseus tiến vào mê cung và Minotaur là tranh hư cấu dựng cho vs04 theo thần thoại Hy Lạp. Ở sân đổ nát, mảng tranh còn sót nằm trên tường có diềm sơn cũ. [Theseus, The Metropolitan Museum of Art](https://www.metmuseum.org/essays/theseus-hero-of-athens)

## Claude soát tổng thể bối cảnh (2026-12-01): CHƯA ĐẠT về không khí
Xem `MazeDemo` (3 trạng thái × 4 góc, khung giữa mỗi đoạn) và `Grapple39`. Đạt: ba trạng thái tách bạch; bản sắc Minoa rõ (cột đỏ thon xuống, tranh tường, giếng trời, sừng thánh); trạng thái đổ nát có trời, núi, vết nứt; bốn góc nhất quán; sàn có phối cảnh.
Chưa đạt, xếp theo mức nặng:
1. **Ánh sáng phẳng, không có không khí mê cung.** Cả khung một tông nâu trung bình, sáng đều như sảnh/văn phòng. Minotaur nâu chìm vào tường nâu, sàn nâu. Cần: tối hơn hẳn, sáng theo nguồn (đuốc cam, cột sáng giếng trời), góc xa chìm tối, viền sáng sau lưng nhân vật (`Rim`), bóng đổ dài. Nhân vật phải là chỗ sáng/tương phản nhất khung.
2. **Là một đại sảnh rộng, không phải mê cung.** Không có hành lang hẹp, ngã rẽ, ngõ cụt. Cảnh 10–12 (Ngưu khổng lồ đầu gần chạm trần, gậy kẹt giữa HAI VÁCH) và 19–21 (đuổi qua ngã rẽ, dồn vào ngõ cụt) không dựng được trong khung này. Cần thêm biến thể hành lang hẹp (vách hai bên sát nhân vật, trần thấp) và ngã rẽ / ngõ cụt.
3. **`closing` gần như giống `intact`**: chỉ thêm bảng bánh răng. Không thấy tường đang ép lại, không ngột ngạt. Cần: vách hai bên trượt vào theo thời gian (tham số độ khép), trần hạ, bụi rơi, ánh sáng đỏ/cam căng thẳng, khung hẹp dần.
4. **Lệch chất liệu với rối.** Rối có vân giấy, lông; nền là vector phẳng sạch, nên rối trông như dán lên. Thêm vân giấy / hạt nhiễu nhẹ, nét mực liền theo luật vs02, đổ bóng tiếp xúc đậm hơn dưới chân.
5. **Kịch bản màu theo hiệp chưa có**: hiệp 1–3 cùng một bảng màu. Gợi ý: H1 lạnh, rình rập (xanh xám + đuốc cam); H2 tinh quái (ấm hơn, vệt mùi vàng); H3 bí ẩn (mờ khói); H4 ngột ngạt (đỏ sậm); H5–H6 trời mở, sáng gắt rồi hoàng hôn cho cao trào.
6. Góc `low` chưa thấp thật (đường chân trời gần như không đổi so với `side`); góc `high` để trống nhiều sàn.
7. `ruined`: đá vụn và sàn phẳng một màu, trời một mảng; cần khối đá có mặt sáng/tối, vài tầng mây, bụi lơ lửng.

## Sửa theo 7 lỗi soát (2026-12-01)

Lỗi gốc tìm thấy: `EXTENT` ghi `w`/`h` thay cho `width`/`height`, nên mọi `<rect {...EXTENT}>` (trần, vách, trời) không hề được vẽ, chỉ lộ màu `bg` của `Stage`. Đây là một phần lý do nền phẳng, trời một mảng.

| Lỗi | Đã làm |
|---|---|
| 1. Ánh sáng | `MazeDark` (`env/MazeParts.tsx`): một lớp nhân màu tối cả cảnh, rồi trả sáng theo nguồn: đuốc (cả dãy cột xa), cột sáng giếng trời, vũng sáng sau lưng nhân vật. Góc xa và hai mép chìm tối. Viền sáng dùng `Rim` một lần cho cả hai rối, màu theo hiệp. Không thêm filter ở nền kín. |
| 2. Mê cung | Prop `layout`: `hall` (mặc định), `narrow`, `fork`, `deadend`. `narrow` + `front`: vách hai bên sát Ngưu khổng lồ, trần ngay trên sừng, côn chạm vách. `narrow` + `side`: hành lang dài nhìn ngang cho cảnh đuổi và cảnh 39. `fork`: cửa trái tối, cửa phải hắt lửa. `deadend`: tường bịt, vết cào, đá vụn. |
| 3. `closing` | Dựng lại từ đầu (`PerspectiveHall`): nửa bề rộng 900 → 390, trần hạ, khe cửa cuối khép, bánh răng quay, rãnh ray trên sàn. `MazeFront` có hai khối vách thật trượt vào (mép −150 → 385) và dầm trần hạ. Tham số `closing` 0–1; không truyền thì khép một lượt trong 9 s rồi giữ. |
| 4. Chất liệu | Nét mực liền (`INK`), thớ giấy `PaperGrain` (một pattern 2 path), `MazeShadow` = bóng tiếp xúc đậm + bóng mềm + bóng đổ dài. |
| 5. Màu theo hiệp | Prop `round` 1–6, bảng `MAZE_MOOD`: H1 xanh lạnh, H2 vàng ấm, H3 khói tím, H4 đỏ sậm, H5 sáng gắt, H6 hoàng hôn. Mặc định theo trạng thái: 1 / 4 / 5. |
| 6. Góc máy | `low`: chân trời ngay móng guốc, sàn mỏng, kiến trúc dựng cao. `high`: sàn có hoạ tiết mê cung khảm đỏ, xanh. |
| 7. `ruined` | Trời chuyển sắc, mặt trời, ba tầng mây, không khí xa; đá có mặt sáng, mặt tối; bóng tường đổ trên sân. Vết nứt không còn chìa ra ngoài tường. |

- `MazeDemo` có 16 đoạn × 108 khung (4 góc đại sảnh, 4 đoạn hẹp/ngã rẽ/ngõ cụt, 4 đoạn khép, 4 đoạn đổ nát). Still 3840 × 2160 ở `spike-remotion/out/maze-light/` (khung `i*108+80`; khung 978 và 1078 để so tường khép), bảng `bang-16-goc.png`.
- `npx tsc -p .` đạt, `pixguard` 10/10. Một still 1920 × 1080 mất khoảng 0,4–0,6 s, ngang bản trước. `StoneFxDemo` vẫn chạy trên nền mới.
- Chưa làm: vệt mùi vàng H2 (`ScentTrail`) và khói cuộn H3 chỉ có sương nền, phần chuyển động thuộc cảnh. `WallCollapse` của `StoneFx` vẫn là tấm sáng, lệch nền tối mới: cần nhuộm khi dựng cảnh 46. `fork` và `deadend` mới xem ở góc `front`. Chuyển động (mép vách khi khép, cột sáng lúc lia máy) cần xem trong Studio.
