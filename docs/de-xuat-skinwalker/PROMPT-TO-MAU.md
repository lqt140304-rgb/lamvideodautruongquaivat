# Prompt tranh Skinwalker, nét manga (dán vào ChatGPT tạo ảnh)

> **Cập nhật 2026-12-01:** bỏ cách dùng tranh ChatGPT làm lớp cảnh. Ảnh ở đây chỉ còn là tham khảo hình dáng và cách vẽ (`monster.png` là chuẩn tạo hình con quái).


Short mới dùng kiểu "motion manga" (ngoại lệ trong CLAUDE.md, chỉ cho short mới): tranh manga đen trắng tách lớp, Remotion ghép lớp, đẩy máy cho lệch lớp, thêm lớp chấm, đường tập trung, chữ tượng thanh.

Thứ tự: ảnh 1 (tờ mẫu) đạt → ảnh 2–4 (thử khung cảnh 08), luôn gửi kèm ảnh 1 để giữ đúng nhân vật. Ảnh đạt thì lưu vào `docs/ref/skinwalker-*.png` (tờ mẫu) và `spike-remotion/public/skinwalker/` (lớp dùng trong video).

## Phong cách chung (đã có trong từng prompt)
- Manga kinh dị đen trắng, mực đặc, lớp chấm screentone để đổ bóng, mảng đen lớn.
- Nét dày ở vật gần, mảnh ở vật xa.
- Nhân vật gốc, không bắt chước phong cách một hoạ sĩ cụ thể.
- Không máu, không xác, không hoa văn hay trang sức kiểu Navajo.

## Ảnh 1: tờ mẫu nhân vật

```
Black-and-white horror manga character reference sheet of one original creature. Pure ink: solid blacks, crisp confident lines, screentone dot shading, no color, no gray wash. Plain white background, no scenery, small view labels only. Original design, do not imitate any specific manga artist.

Creature: a very tall, gaunt humanoid, about 2.4 m, hunched shoulders, unnaturally long thin arms reaching below the knees, long bony fingers with dark claws, digitigrade legs like a canine hind leg. It wears the whole pelt of a coyote: the coyote's head sits on top of its own head like a hood and covers the upper half of the face; the pelt hangs down the back and the coyote tail drags behind. Below the hood only a gaunt jaw and thin lips are visible. Eyes: two small pure-white eye-shine dots inside deep black shadow, like an animal's eyes caught in headlights. No clothing patterns, no tribal or Native American ornaments, no jewelry, no blood, no gore.

Views in one row, same scale, shared ground line: SIDE standing, SIDE running on all fours (back arched, long arms as front legs), FRONT, BACK (pelt and tail), HEAD CLOSE-UP (coyote hood, eye-shine).

Mood: uncanny and threatening, not cute, not a werewolf.
```

## Ảnh 2–4: thử khung cảnh 08 (đôi mắt sát cửa kính), tách 3 lớp

Cả 3 ảnh cùng khổ dọc 9:16 (1080×1920), cùng góc máy: từ ghế lái nhìn sang cửa kính bên phải, ban đêm. Lớp 3 và lớp 2 cần nền một màu trơn để tách nền.

**Lớp 3 — hậu cảnh**
```
Vertical 9:16 black-and-white horror manga panel background, no characters. Night desert seen through a car's side window from the driver's seat: a dirt road shoulder, a few cacti and a leaning wooden sign fading into darkness, distant mesa silhouettes, a pale moon. Thin light lines and light screentone for distance, large solid black areas. The window glass area is empty and dark; nothing in it yet. Original style, no text.
```

**Lớp 2 — nhân vật** (gửi kèm tờ mẫu)
```
Same creature as the attached reference sheet. Vertical 9:16, black-and-white horror manga ink, on a flat pure green (#00FF00) background for easy cut-out. Close-up from inside a car: the creature's head and one hand pressed against an invisible window, face very close, coyote hood shadowing the face in solid black, only the two pure-white eye-shine dots visible, long bony fingers spread on the glass, knuckles just knocked. Thick bold lines (it is close to camera), heavy screentone. No background, no window frame, no blood.
```

**Lớp 1 — tiền cảnh**
```
Vertical 9:16 black-and-white horror manga ink, on a flat pure green (#00FF00) background. Foreground only: the inside edge of a car door and window frame seen from the driver's seat, the side mirror, part of the steering wheel in the bottom-left corner, all very close to camera, drawn in very thick lines and mostly solid black. The window opening itself is left completely green (empty). Hand-drawn manga sound effect "CỘC CỘC CỘC" in jagged letters near the glass.
```

## Kiểm khi duyệt
- Chồng 3 lớp lên nhau ra đúng khung: nhìn qua khung cửa xe, thấy đôi mắt sát kính, sa mạc phía sau.
- Nét dày ở lớp gần, mảnh ở lớp xa. Thu nhỏ cỡ điện thoại vẫn đọc ra đôi mắt.
- Ra người cao gầy trùm da sói, không ra người sói.
- Chữ tượng thanh tiếng Việt có thể sai dấu: nếu sai, bỏ chữ trong ảnh, Remotion tự vẽ chữ.

## Vòng 2 (2026-12-01): con quái chưa đủ đáng sợ

Bản 1 bị chê chưa kinh dị. Nguyên nhân: đầu sói sạch, cân đối, nhìn như linh vật; viền trắng dày như sticker; cả thân lộ rõ, được chiếu sáng đều; mặt là hình bầu dục đen với 2 chấm nên trông như nhân vật hoạt hình.
Hướng sửa: da sói là da CHẾT (khô, rách, khâu vụng, hốc mắt sói trống), lộ một nét người sai sai (miệng người cười quá rộng, răng người), giải phẫu sai (ngón tay quá dài, thừa đốt), che bớt (chỉ ló một phần sau mép kính), áp sát kính (da bẹt, hơi thở đọng mờ trên kính), nét gai và gạch chéo thô thay cho viền sạch.

**Lớp 2 bản mới — nhân vật** (gửi kèm ảnh nền và khung cửa để đúng góc)
```
Vertical 9:16 (1080x1920), black-and-white horror manga ink in the style of classic Japanese horror manga panels (original, not imitating a specific artist), on a flat pure green (#00FF00) background for cut-out. Nothing else: no window frame, no background, no text.

Close-up of an uncanny creature pressed against an invisible car window, seen from inside the car. It wears the DEAD, dried skin of a coyote as a hood: the coyote head is flattened and stiff, lips shrunken back over dry teeth, EMPTY eye holes, one ear torn, crude stitches along the snout, matted clumped fur drawn with scratchy hatching. Under the hood, in deep solid black shadow, a human-like face: two tiny pure-white eye-shine dots, and a too-wide human smile with too many flat human teeth, the only part catching light. The head is tilted at an unnatural angle (about 25 degrees).

One hand pressed flat on the glass: fingers far too long with one extra joint each, knuckles bony, cracked dark nails; the palm skin flattens against the glass. A small patch of breath fog on the glass in front of the mouth (draw it as soft white screentone).

The face enters from the lower right and is partly cut off by the image edge: we see only the smile, the eyes and the hood, not the whole body. Rough, scratchy, nervous ink lines, heavy cross-hatching, large solid blacks, no clean sticker-like outline. Disturbing and wrong, not cute, not a werewolf, no blood, no gore, no tribal or Native American ornaments.
```

**Lớp 1 bản mới — khung cửa KHÔNG có chữ** (chữ tượng thanh sẽ vẽ bằng code, bật ra đúng lúc gõ)
```
Same image as the attached car-door foreground, identical framing and style, but remove the "CỘC CỘC CỘC" text completely. Keep the window opening flat pure green (#00FF00).
```

**Phần code sẽ thêm khi có lớp mới** (không cần vẽ): đầu nghiêng thêm thật chậm, giật một nhịp; vết hơi thở trên kính phập phồng; nụ cười rõ dần khi mắt loé; chữ "CỘC" bật ra theo từng tiếng gõ.

## Vòng 3 (2026-12-01): tờ mẫu cho RỐI CẮT GIẤY (nét thường), giữ tạo hình đáng sợ

Chốt: hình là rối cắt giấy nét mực liền như vs02, chỉ mượn bố cục manga. Tờ mẫu này để vẽ lại thành rối bằng code; gửi kèm `spike-remotion/public/skinwalker/monster.png` làm chuẩn tạo hình.

```
Character reference sheet for a 2D paper cut-out puppet animation, of the exact creature in the attached image (keep its design: dead dried coyote skin worn as a hood, crude stitches on the snout, EMPTY coyote eye holes, torn ear, matted fur; under the hood a deep black shadow with two tiny white eye-shine dots and a too-wide human grin with flat human teeth; impossibly long bony fingers with an extra joint).

Plain flat light-gray background (#C8C9CD), no scenery, small view labels only, no other text.
Style: layered paper cut-out puppet, each body part a separate flat piece with a SOLID crisp dark ink outline around every piece (no sketchy or dashed lines), subtle paper and fur texture, muted desaturated colors: dusty gray-brown pelt, pale gray-beige bony skin, black shadow inside the hood. Limbs drawn as clearly separate segments (upper arm, forearm, hand, thigh, shin, foot) so the joints can be rigged.

Body: very tall and gaunt (about 2.4 m), hunched, arms reaching below the knees, digitigrade canine-like legs, the pelt hangs down the back with the coyote tail dragging.

Views in one row, same scale, shared ground line: SIDE standing, SIDE running on all fours, FRONT, BACK, HEAD CLOSE-UP (three-quarter, showing the grin and the empty coyote eye holes), HAND (open, palm forward).

Uncanny and threatening, not cute, not a werewolf, no blood, no gore, no tribal or Native American ornaments.
```
