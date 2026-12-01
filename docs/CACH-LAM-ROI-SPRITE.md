# Cách làm rối sprite (nhân vật vẽ tay dạng PNG + khớp trong code)

Dùng khi muốn nhân vật nhìn như tranh vẽ (lông, cơ, bóng) mà vẫn đổi dáng được. Khác chuẩn `chars/Phoenix.tsx` (nét mực liền, vẽ bằng code). Chưa đo tốc độ render thật trong Remotion: đo trước khi dựng hàng loạt (xem cuối file).

## Quy trình
1. Tờ mẫu nhân vật nền xám trơn (cạnh, trước, sau) -> vẽ lại bằng Python SVG, mỗi bộ phận một `<g id>` ở mức gốc, không nền.
2. Xuất từng bộ phận ra PNG trong suốt: `tools/sprite-gen/export_parts.js` (scale 2, ghi `parts.json`), rồi resize 75% (ảnh 1.5x). Chi tiết: `tools/sprite-gen/README-quy-trinh.md`.
3. Viết rig TSX: bảng hộp `B`, điểm xoay `PV`, `Pose` + `kind` + `mix`, các nhóm `<J>` xoay quanh khớp (mẫu `chars/MinotaurRig.tsx`).
4. Thử bằng esbuild + Playwright (alias `remotion` -> stub `staticFile`), xem ảnh bảng dáng. Không cần Studio để kiểm khớp.

## Quy tắc khớp (bài học chính)
- KHÔNG cắt tay chân từ tranh đã vẽ xong: mép cắt lộ khi gập mạnh. Thiết kế khớp TRƯỚC (khung xương, tâm xoay, biên độ), rồi vẽ mỗi đoạn là một dải đầy đủ có đầu BO TRÒN trùm qua khớp (như khớp cầu của rối thật). Mẫu: `tools/sprite-gen/mino_limbs.py`.
- Viền mực chỉ ở hai bên và đầu mút, KHÔNG viền ở đầu bo tròn nằm trên khớp (nếu không hiện vòng tròn).
- Fill lông phải gồm cả phần bo tròn (lỗi đầu tiên: polygon chỉ có hai bên, đầu bo thành vòng rỗng).
- Bóng đổ mờ từng chi sẽ bị cắt thành vệt xám quanh khớp: bỏ, vẽ bóng đất trong cảnh.
- Góc xoay cộng dồn: vũ khí cầm ở tay xoay theo cả vai và khuỷu. Viết dáng bằng góc TUYỆT ĐỐI của vũ khí rồi trừ ra (xem `staff` trong `nguu/NguuRig.tsx`, `axe` trong `minotaur-views`).
- Thứ tự lớp: phần xa tối hơn, vẽ trước.

## Các rối hiện có (tất cả đều chưa đăng ký trong Root.tsx)
| Nhân vật | File | Hướng | Ảnh xem thử |
|---|---|---|---|
| Minotaur | `chars/MinotaurRig.tsx` (+ `MinotaurSprite.tsx` cũ) | ngang, 10 dáng, IK chân, đuôi ba đoạn | `spike-remotion/out/minotaur-rig/` |
| Minotaur | `chars/minotaur-views/` | chính diện, sau lưng, 10 dáng mỗi hướng | `docs/ref/bang-dang-chinh-dien-v2.png`, `bang-dang-sau-lung.png` |
| Ngưu Ma Vương | `chars/nguu-views/NguuFrontRig.tsx` | chính diện, 9 dáng (stand, roar, guard, chopUp, chopDown, stagger, charge, stompUp, stompDown) | `docs/ref/nguu-chinh-dien-sua-v2.png` |
| Ngưu Ma Vương | `chars/nguu/NguuRig.tsx` | ngang, 10 dáng, IK chân, áo choàng ba đoạn | `spike-remotion/out/nguu-joints/` |
PNG ở `public/chars/{minotaur,minotaur-views,nguu,nguu-views}/`. Hydra và Cửu Anh có rối sprite nhưng cổ/đầu xoay cứng, chưa đưa lên repo.

Từ gốc repo, chạy `node tools/sprite-gen/mino_joint_sheets.cjs` hoặc `node tools/sprite-gen/nguu_joint_sheets.cjs` để kiểm IK và xuất lại bảng dáng, biên độ, dải 12 khung và bóng đen. Các bảng được lưu trong `out/` trên máy.

## Dáng đặc trưng góc ngang

- Minotaur qua `minoPose`: `mazeListen` nghe động trong mê cung, `scrapeSnort` nhấc móng rồi cào đất, `destinyHorn` ghìm người gồng sừng, `hornCharge` hạ sừng húc thấp.
- Ngưu Ma Vương qua `nguuPose`: `staffTap3` gõ Hỗn Thiết Côn ba nhịp, `ceilingAim` ngắm giếng trời, `wallBrace` chống vách ép, `royalMock` cười khẩy khiêu chiến.
- Hai bộ dáng dùng lại rối và được xuất thành bảng riêng cạnh bảng 10 dáng cơ bản.

## Việc còn mở
- Rìu hai tay thật (dáng thủ, giơ rìu); đầu sau lưng chưa có hàm mở; cú bổ/húc mới là phóng to + co ngắn, chưa có chiều sâu thật.
- Rìu tiền cảnh `chopDown` vượt khung: đặt máy lùi khi dùng.
- Hai rối góc ngang đã tách cổ chân, cổ tay, hàm, cổ/đầu và ngực/hông. Khi dựng cảnh, lấy `minoSmashPose` hoặc `nguuSmashPose` theo số frame để dùng lại nhịp dồn lực và chuyển động trễ. Khi đặt đích bàn chân riêng, kiểm tra đích nằm trong tầm với và trong biên độ gối/cổ chân.
- Ngưu chính diện: tay xa không nắm gậy; giáp vai xoay 0.2 lần góc tay; gậy chopUp/chopDown có thể vượt khung (đặt máy lùi). Ngưu chưa có góc sau lưng.
- Chưa thử hai rối trong Studio và chưa đo thời gian render. Trước khi dựng hàng loạt, render một đoạn `--frame-range` có Minotaur + Ngưu sau khi người dùng duyệt, dùng `--gl=angle` và so với vs01.
- Nhân vật mới: ưu tiên góc ngang + chính diện, các góc ít dùng làm ảnh tĩnh để tiết kiệm công.
