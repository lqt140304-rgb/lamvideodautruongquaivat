# Prompt ảnh lớp cho từng cảnh Skinwalker (motion manga)

> **BỎ (2026-12-01):** người dùng thấy ảnh ChatGPT không đồng bộ và khó coi. Không tạo ảnh lớp theo file này nữa; chỉ mượn cách vẽ manga, vẽ bằng code. Giữ file để tham khảo bố cục cảnh.


Giọng đọc đã tạo (`spike-remotion/public/epsw01/vo/`), tổng 70,7 s. Thời lượng từng cảnh ghi trong ngoặc.
Cảnh 08 đã xong (`bg.png`, `monster.png`, `frame.png`). Cảnh 07 dùng lại lớp cảnh 08 (bỏ con quái).

## Cách tạo
- Mỗi lần tạo: dán đoạn **PHONG CÁCH** rồi đến prompt của lớp. Gửi kèm `monster.png` (bản gốc nền xanh) làm mẫu nhân vật cho mọi lớp có con quái, và ảnh cùng cảnh nếu có để giữ góc.
- Lớp nào ghi "nền xanh" thì nền phải là xanh lá trơn #00FF00 (mình tách nền bằng code).
- Không để ChatGPT viết chữ trong tranh: chữ tượng thanh, thẻ luật, tên sẽ vẽ bằng code.
- Khổ dọc 9:16 (1080×1920). Đặt tên file theo mã lớp (ví dụ `c01-xe.png`) rồi gửi mình, mình chép vào `spike-remotion/public/skinwalker/`.

**PHONG CÁCH**
```
Vertical 9:16 (1080x1920). Black-and-white horror manga ink in the style of classic Japanese horror manga panels (original, not imitating a specific artist): rough scratchy nervous linework, heavy cross-hatching, screentone dot shading, large solid blacks. Thick lines on near objects, thin light lines on far objects. No text, no letters, no speech bubbles. No blood, no gore, no tribal or Native American ornaments. The creature, when present, is exactly the one in the attached reference: a gaunt being wearing a dead, dried, stitched coyote skin as a hood, empty coyote eye holes, a too-wide human grin with flat human teeth in deep black shadow, two tiny white eye-shine dots, impossibly long bony fingers with extra joints.
```

## Cảnh 01 — Móc câu (8,2 s) và Cảnh 02 — Tên (7,8 s)
Cùng một góc: từ ghế lái nhìn qua kính chắn gió.

**c01-xe** (nền xanh)
```
Foreground only, seen from the driver's seat at night: the inside of a car windshield frame, dashboard, the top of the steering wheel at the bottom with a sheet of paper clipped to it (the paper is blank, no writing), rear-view mirror hanging at the top. All very close, thick lines, mostly solid black. The windshield glass area is completely flat pure green #00FF00 (empty).
```

**c01-duong**
```
Background only, no vehicle, no characters: a straight empty desert dirt road at night stretching to the horizon in strong one-point perspective, lit by car headlights (two bright cones of light on the road, everything outside the light is solid black), a few cacti and a leaning wooden sign at the edge of the light, mesa silhouettes and a pale moon far away.
```

**c02-bong** (nền xanh)
```
Full body of the creature standing perfectly still, seen from far away: tall, gaunt, hunched, arms hanging below the knees, coyote-skin hood, only its outline lit from the front as if at the very edge of car headlights, the rest solid black, two tiny eye-shine dots. Small in the frame (it stands far away), feet at about 70% of the image height. Green background.
```

## Cảnh 03 — Luật 1: nhái giọng (9,0 s)
**c03-mieng** (nền xanh)
```
Extreme close-up, side profile facing left: the lower half of the creature's face under the coyote hood, the too-wide human mouth half open as if softly calling someone, lips stretched unnaturally, flat human teeth, a long thin tongue barely visible. The dead coyote snout above it. Green background.
```
(Hậu cảnh dùng nền đen trơn; sóng âm nét mực vẽ bằng code.)

## Cảnh 04 — Luật 2: đổi dạng (12,1 s)
Hậu cảnh dùng lại **c01-duong**, đổi thành góc nhìn lề đường nhờ đẩy máy.

**c04-soi** (nền xanh)
```
A thin ordinary-looking coyote standing on four legs at the side of a road at night, caught in headlights, looking straight at the viewer, eyes glowing white. Side-three-quarter view, full body, feet at 75% of image height. Green background.
```

**c04-dung** (nền xanh, gửi kèm c04-soi)
```
The SAME coyote, same position and scale, but now standing upright on its hind legs like a person, front legs hanging limp, too tall, the head tilted, eyes glowing white. Unsettling, wrong. Green background.
```

**c04-chim** (nền xanh)
```
Two birds perched side by side on a dead branch at night: a barn owl and a crow, both staring straight at the viewer with the same tiny white eye-shine dots as the creature. Green background.
```

## Cảnh 05 — Luật 3: tốc độ (8,1 s)
**c05-guong** (nền xanh)
```
Foreground only, from the driver's seat: a close-up of the car's rear-view mirror with the dark car interior around it, thick lines, mostly black. The mirror glass itself is flat pure green #00FF00 (empty).
```

**c05-chay** (nền xanh)
```
The creature running toward the viewer on all fours down a dark road at night, long arms used as front legs, back arched, coyote skin flapping, low and fast, motion conveyed with speed lines drawn into the ink. Seen from behind a car, so it is lit red-gray by taillights (draw only in black and white). Green background.
```

**c05-duong-sau**
```
Background only: the empty desert road behind a moving car at night, receding into darkness in one-point perspective, faint glow of taillights on the asphalt, black sky.
```

## Cảnh 06 — Luật 4: điểm yếu (9,3 s)
Tông "ấm" ở cảnh này làm bằng code (phủ màu cam nhẹ, ánh lửa nhấp nháy).

**c06-ghe**
```
Close-up of a car's passenger seat at night lit by a small warm light: a small open glass jar full of white ash, a little white ash spilled on the seat, and a folded piece of paper next to it (the paper is blank, no writing). Calm and still, soft light, gentle screentone.
```

**c06-lui** (nền xanh)
```
The creature, half visible at the edge of darkness, recoiling backward, one long arm raised to shield its face, body twisting away, coyote hood falling back. Green background.
```

## Cảnh 09 — Chọn đối thủ (7,4 s)
Không cần ảnh mới: dùng `c02-bong` bên trái, khung "?" và chữ vẽ bằng code.

## Kiểm khi duyệt
- Con quái giống `monster.png` (da sói chết, khâu, hốc mắt trống, nụ cười người).
- Không có chữ trong tranh. Lớp nền xanh tách sạch (không đổ bóng xanh lên nét).
- Góc cảnh 01–02 khớp nhau; cảnh 04 hai dáng sói cùng vị trí, cùng cỡ.
