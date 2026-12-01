# Prompt tranh Skinwalker, nét manga (dán vào ChatGPT tạo ảnh)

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
