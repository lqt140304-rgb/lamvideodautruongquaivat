# Quy trình làm rối sprite (từ bản vẽ SVG đã duyệt)
1. Bản vẽ SVG sinh bằng mã Python (thư mục `tools/sprite-gen/`), mỗi bộ phận là một `<g id="...">` ở mức gốc của <svg>, KHÔNG có nền (chạy với cờ nền tắt hoặc xoá rect nền).
2. Xuất bộ phận: `node export_parts.js <svg> <outDir> <vbX> <vbY> <vbW> <vbH> 2 id1 id2 ...` -> `<outDir>/<id>.png` + `parts.json` (x,y,w,h trong hệ tọa độ viewBox).
3. Viết `Name.tsx` theo mẫu `spike-remotion/src/chars/MinotaurSprite.tsx`: bảng `B` hộp từng phần (chuyển về 1x và trừ vbX), `PV` điểm xoay, `Pose` + `kind`, `J` xoay quanh khớp, `Geom` điểm gắn.
4. PNG đưa vào `public/chars/<name>/` ở 1.5x (resize 75% từ bản 2x).
5. Thử: `entry-test.tsx` + esbuild (xem lệnh trong lịch sử), alias `remotion` sang `remotion-stub.ts`; chụp PNG bằng playwright (`/opt/node22/lib/node_modules/playwright`).
