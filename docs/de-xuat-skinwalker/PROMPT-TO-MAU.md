# Prompt tờ mẫu Skinwalker (dán vào ChatGPT tạo ảnh)

Quy trình như Minotaur và Ngưu: tạo tờ mẫu nền xám trơn trước, duyệt, rồi mới vẽ lại thành rối (Python SVG hoặc sprite PNG, xem `docs/CACH-LAM-ROI-SPRITE.md`). Ảnh đạt thì lưu vào `docs/ref/skinwalker-*.png`.

Tạo lần lượt từng prompt, mỗi prompt một ảnh. Ảnh 1 đạt rồi mới làm ảnh 2 và gửi kèm ảnh 1 để giữ đúng nhân vật.

## Ảnh 1: bảng nhân vật nhiều góc

```
Character reference sheet of one original horror creature for a 2D paper cut-out puppet animation. Plain flat light-gray background (#C8C9CD), no scenery, no shadows on the background, no text except small view labels.

Style: layered paper cut-out puppet, each body part a separate flat piece with a SOLID crisp dark ink outline around EVERY piece (no sketchy or dashed lines), subtle paper and fur texture, muted desaturated colors, the same style as a hand-made shadow-theatre puppet. Limbs drawn as clearly separate segments (upper arm, forearm, hand, thigh, shin, foot) so the joints can be rigged.

Creature: a very tall, gaunt humanoid, about 2.4 m, hunched shoulders, unnaturally long thin arms reaching below the knees, long bony fingers with dark claws, digitigrade legs like a canine hind leg. It wears the whole pelt of a gray-brown coyote: the coyote's head sits on top of its own head like a hood and covers the upper half of the face; the pelt hangs down the back and the coyote tail drags behind. Below the hood only a gaunt pale-gray jaw and thin lips are visible. Eyes: two small glowing eye-shine dots (pale white-cyan), like an animal's eyes caught in car headlights. This glow is the ONLY bright color. Skin dusty gray, pelt gray-brown with darker stripes. No clothing patterns, no tribal or Native American ornaments, no jewelry, no blood, no gore.

Views in one row, same scale, standing on one shared ground line, labeled small: SIDE (standing upright), SIDE (running on all fours, back arched, very long arms as front legs), FRONT, BACK (pelt and tail visible), HEAD CLOSE-UP (side, coyote hood and glowing eye).

Mood: uncanny and threatening, not cute, not cartoonish, not a werewolf.
```

## Ảnh 2: bảng dáng (sau khi ảnh 1 đạt, gửi kèm ảnh 1)

```
Using exactly the same creature and style as the attached reference sheet, make a pose sheet: 8 poses in two rows, side view facing right, same scale, plain light-gray background, all feet on a thin red ground line per row, small labels above each pose.

Poses: stand (hunched, arms hanging), creep (slow step, head forward), crouch (low, ready to spring), run (all fours, full stride), knock (one long arm raised, knuckles tapping forward as if on a car window), recoil (flinching back, arm up to shield the face), shift (half-transformed: crouching down into the coyote pelt, body becoming the animal), coyote-upright (an ordinary-looking coyote standing up on its hind legs).

Keep the solid ink outline on every separate paper piece and the separated limb segments. No blood, no gore.
```

## Kiểm khi duyệt
- Đọc ra hình người cao gầy trùm da sói, không ra người sói.
- Mắt sáng là điểm sáng duy nhất.
- Nét mực liền, sắc ở từng mảnh; khớp tay chân tách rõ để rig.
- Không hoa văn hay trang sức kiểu Navajo.
