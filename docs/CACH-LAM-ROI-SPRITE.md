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

## Các rối hiện có
| Nhân vật | File | Hướng | Ảnh xem thử |
|---|---|---|---|
| Minotaur | `chars/MinotaurRig.tsx` (+ `MinotaurSprite.tsx` cũ) | ngang, 10 dáng, IK chân, đuôi ba đoạn | `spike-remotion/out/minotaur-rig/` |
| Minotaur | `chars/minotaur-views/` | chính diện, sau lưng, 10 dáng mỗi hướng | `spike-remotion/out/minotaur-rig/` |
| Ngưu Ma Vương | `chars/nguu-views/` | chính diện, sau lưng, 9 dáng mỗi hướng | `spike-remotion/out/nguu-joints/` |
| Ngưu Ma Vương | `chars/nguu/NguuRig.tsx` | ngang, 10 dáng, IK chân, áo choàng ba đoạn | `spike-remotion/out/nguu-joints/` |
PNG ở `public/chars/{minotaur,minotaur-views,nguu,nguu-views}/`. Hydra và Cửu Anh có rối sprite nhưng cổ/đầu xoay cứng, chưa đưa lên repo.

Từ gốc repo, chạy `node tools/sprite-gen/mino_joint_sheets.cjs` hoặc `node tools/sprite-gen/nguu_joint_sheets.cjs` để kiểm IK và xuất lại bảng dáng, biên độ, dải 12 khung và bóng đen. Các bảng được lưu trong `out/` trên máy.

Composition `SpriteRigDemo` trong Studio chạy cả hai rối ở góc ngang, chính diện và sau lưng. Xem kết quả kiểm tra và các hạng mục bàn giao ở `docs/CHUYEN-LOCAL-ROI-SPRITE.md`.

## Dáng đặc trưng góc ngang

- Minotaur qua `minoPose`: `mazeListen` nghe động trong mê cung, `scrapeSnort` nhấc móng rồi cào đất, `destinyHorn` ghìm người gồng sừng, `hornCharge` hạ sừng húc thấp.
- Ngưu Ma Vương qua `nguuPose`: `staffTap3` gõ Hỗn Thiết Côn ba nhịp, `ceilingAim` ngắm giếng trời, `wallBrace` chống vách ép, `royalMock` cười khẩy khiêu chiến.
- Hai bộ dáng dùng lại rối và được xuất thành bảng riêng cạnh bảng 10 dáng cơ bản.

## Chuỗi ra đòn ở góc xiên

- `minoHornChargePose(frame)` có 42 khung. Minotaur hạ sừng và dồn trọng tâm, lao từ khung 14, chạm ở khung 29, rồi ghì chân hãm đà. `minoHornTip` trả điểm chạm theo hệ tọa độ của rối để dựng va chạm.
- `nguuHonThietConPose(frame)` có 48 khung. Ngưu ghìm hông và nâng gậy, quật xuống ở khung 24, để gậy bật ngược rồi kéo về thế thủ. Dáng giữ chân trụ và chuyển động áo choàng theo frame.
- Hai chuỗi ở cuối `SpriteRigDemo`. Thứ tự vẽ là tay xa, thân, tay gần. Góc xiên dùng biến dạng và độ lệch của các mảnh sprite để tạo chiều sâu; dùng hình vẽ bổ sung nếu cần góc xoay rộng hơn.

## Việc còn mở
- Húc và bổ ở góc thẳng dùng phối cảnh trên mảnh 2D. Khi dựng góc máy quay vòng quanh nhân vật, cần thêm ảnh ở các góc trung gian.
- Hai rối góc ngang đã tách cổ chân, cổ tay, hàm, cổ/đầu và ngực/hông. Khi dựng cảnh, lấy `minoSmashPose` hoặc `nguuSmashPose` theo số frame để dùng lại nhịp dồn lực và chuyển động trễ. Khi đặt đích bàn chân riêng, kiểm tra đích nằm trong tầm với và trong biên độ gối/cổ chân.
- Chưa đo thời gian render. Trước khi dựng hàng loạt, render một đoạn `--frame-range` có Minotaur + Ngưu sau khi người dùng duyệt, dùng `--gl=angle` và so với vs01.
- Nhân vật mới: ưu tiên góc ngang + chính diện, các góc ít dùng làm ảnh tĩnh để tiết kiệm công.

## Nhận xét Claude về Minotaur và Ngưu (2026-12-01) — VIỆC CHO CODEX
Người dùng giao Codex sửa. Xem bằng composition `SpriteRigDemo` (khung 120, 165, 186, 330, 360, 504). Rối dùng cho vs04 (kịch bản đã duyệt, giọng đã có), nên sửa trước khi dựng cảnh. Xếp theo mức nặng:
1. **Minotaur góc ngang và chính diện/sau lưng như hai con khác nhau.** Góc ngang: bò gù khổng lồ, lưng như núi, đầu thấp trước gù. Chính diện: người tập thể hình thon, đầu nhỏ, không có gù. Thống nhất tỉ lệ và khối (gù, vai, cỡ đầu, cỡ tay) giữa mọi góc; cỡ hiển thị cũng phải khớp (demo dùng scale .54 góc ngang và .48 chính diện).
2. **Ngưu Ma Vương không ra con bò.** Mặt đen nhỏ như khỉ đột, sừng đen lẫn vào lông, giáp vàng chia khối vuông như rô-bốt đồ chơi. Cần đầu bò to, góc cạnh, mõm rõ, sừng sáng màu tách khỏi nền lông; giáp bớt khối hộp. Đối chiếu tiêu chí "đầu góc cạnh, thân to, cổ và chân khoẻ, uy nghiêm, không ngáo" trong CLAUDE.md.
3. **Khớp tay Ngưu chính diện bị hở**: đoạn giáp tay trên / tay dưới tách rời, lộ khe (rõ ở dáng nâng gậy). Trái luật khớp liền.
4. **Tay xa của Minotaur góc ngang** (dáng thăm dò, bổ) thò ra sau gù như khúc cụt có vòng vàng, không nối vào vai. Giấu sau thân hoặc nối vai.
5. **Dáng gầm chính diện và sau lưng** dang thẳng hai tay ngang như chữ T, cứng, không đáng sợ. Gầm nên khom, đầu chồm tới, vai nhô, tay co.
6. **Ngưu chính diện "bổ về phía máy"** không đọc ra là bổ: gậy chĩa xuống như đang chống. Cần đầu gậy hướng về máy, có phối cảnh (đầu gậy to dần).
Sau khi sửa: chụp lại đúng các khung trên ở `--scale=2`, so trước/sau, ghi kết quả vào đây.

### Kết quả vòng sửa

- Minotaur chính diện và sau lưng có khối gù lông cao, vai rộng, đầu lớn hạ thấp và thân trên ngắn hơn. Demo dùng cùng tỷ lệ cơ sở ở ba góc. Tay xa thu vào sau thân khi thăm dò, gồng và bổ.
- Ngưu chính diện có mõm bò rộng và sừng ngà, dùng cùng cặp sừng ở góc sau. Giáp hạ màu vàng xuống tông đồng và bổ sung lớp lông bo che khuỷu, cùng phần đế nối gai vào giáp. Hình chính của giáp ngực và váy vẫn theo mẫu cũ.
- Hai dáng gầm đổi sang hạ trụ, chồm đầu và co khuỷu bất đối xứng. Cú bổ của Ngưu cho thấy mặt đầu gậy khi đầu gậy hướng về máy.
- Đã so các khung 120, 165, 186, 330, 360, 504 và khung gầm chính diện 408. Ảnh `SpriteRigDemo` 3840 × 2160 và bản so trước/sau nằm trong `spike-remotion/out/sprite-rig-review/`. `npx tsc -p .` đạt, `pixguard` khớp cả 10 khung đã duyệt.

### Claude soát vòng 2 (2026-12-01) — VIỆC CHO CODEX
Đạt: lỗi 1, 4, 5; lỗi 2 ở góc chính diện. Còn:
1. **Ngưu góc ngang (`NguuRig`) vẫn là bản cũ**: mặt đen nhỏ, sừng nhỏ, giáp vàng tươi; góc chính diện đã là mặt bò xám, sừng ngà, giáp đồng. Đồng bộ góc ngang theo chính diện (mặt, sừng, màu giáp). Nặng nhất vì góc ngang dùng nhiều nhất.
2. Minotaur chính diện dáng nâng rìu (`chopUp`, khung ~300) nhỏ hơn hẳn các dáng khác, tay che kín mặt.
3. (nhẹ) Giáp tay Ngưu còn chia khúc tròn như rô-bốt.

#### Kết quả vòng 2

- Ngưu góc ngang có đầu bò xám, mõm và hàm riêng, sừng ngà, giáp đồng tối hơn và giáp cẳng tay liền mảng. Đã kiểm lại các dáng nghiêng và chuỗi Hỗn Thiết Côn bằng trình kiểm hình học của rối.
- Minotaur chính diện nâng rìu với thân và thế trụ lớn hơn, cán rìu và hai nắm tay cao hơn để lộ mắt và mõm. So khung 300 trước và sau ở `spike-remotion/out/minotaur-rig/`; bộ still 3840 × 2160 ở `spike-remotion/out/sprite-round2/`.
- `npx tsc -p .` đạt. `pixguard` khớp 10/10 khung đã duyệt.
