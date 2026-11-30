# VS02 Hydra vs Phượng hoàng – Kế hoạch dựng hình

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Dựng toàn bộ hình cho VS02 trong Remotion. Đăng ký `ShortVS02` và `EVS02S<n>` cho 77 cảnh, khớp `timing.json` đã sinh. Âm thanh đã có.

**Architecture:** Thư mục `src/epvs02/` theo đúng khuôn `epvs01/`: `index.ts`, `audio.ts`, `scenes/*.tsx`. Mỗi file cảnh xuất `SCENES` và `CUES`.

Phần mới nằm trong các file riêng, nên các tập cũ không đổi:
- thẻ chỉ số theo chủ đề;
- dàn dựng anime;
- phượng hoàng, Hydra;
- bối cảnh Hy Lạp.

File dùng chung chỉ được thêm prop tuỳ chọn, mặc định giữ hành vi cũ.

**Tech Stack:** Remotion 4.0.547 (nhánh đã nâng cấp), React/TypeScript, SVG. Không cài thêm npm.

**Spec:**
- `docs/superpowers/specs/2026-11-30-vs02-hydra-vs-phuong-hoang-design.md`
- Kịch bản: `KICH-BAN-VS02-hydra-vs-phuong-hoang.md`
- API thư viện: `docs/vs01-lib-api.md`
- Góc máy: `docs/GOC-MAY-VA-HIEU-UNG-SVG.md`

## Global Constraints
- **Không render.** Không chạy `remotion render` khi người dùng chưa duyệt trên Studio. Khi đã duyệt: dùng `--gl=angle`, render từng phần bằng `--frame-range`, ghép bằng `ffmpeg -f concat -c copy`.
- **Không đổi tập cũ.** #001 (`Short001` = 2828 khung), #002 (`Short002` = 2747 khung) và VS01 không được đổi pixel nào. Sửa file dùng chung xong phải chạy pixel guard (Task 1).
- **Không thêm thư viện.** Không cài npm, không nâng Remotion.
- **Không đọc `.env`.**
- **Âm thanh đã tạo thì không tạo lại.** Giọng, tiếng động, nhạc đều có sẵn trong `public/epvs02/`. `audio.ts` chỉ được tham chiếu đúng tên file đang có (`assets.json`).
- **Mốc thời gian theo lời.** Mọi nhịp có lời lấy mốc từ `beat(subs, i)`, không đặt giờ cứng. Cảnh không lời dùng thời gian tuyệt đối trong cảnh.
- **Bố cục.** 1920×1080, 30 fps. Hành động nằm trên y ≈ 900, phụ đề ở đáy.
- **Hiệu ứng.** Tối đa 2 hiệu ứng mạnh cùng lúc. Hiệu ứng phải hợp bối cảnh: đồng bằng (bụi, cỏ cháy), đầm (nước bắn, hơi nước, bong bóng), sương độc, rừng cháy (tàn lửa, khói), núi (nắng, hơi nóng, đá vỡ).
- **Không thanh máu.** `SHOW_HP = false`. Bảng tỉ số giữ giữa các hiệp.
- **Không máu.** Vết thương: cổ cháy đen, lông cháy xém hoặc rụng, lửa lụi.
- **Nhân vật.**
  - Viền `ink="sketch"` và `detail`.
  - Rối phẳng xoay tối đa ±15°. Muốn đổi góc thì dùng góc nhìn trước / sau / trên / dưới.
  - Không có dây treo.
- **Hiệu năng.**
  - Không vẽ vật ngoài khung (`Cull`, truyền `cam` cho mọi bối cảnh).
  - Ít node.
  - Filter nặng chỉ bật trong lúc dùng.
- **Hoa văn phương Tây.** Meander Hy Lạp, mặt trời Heliopolis, knotwork. Không vân mây, không torii.
- **Luật Hydra.**
  - Cổ bị xé thì mọc lại thành hai. Cổ bị lửa đốt thì cháy đen, không mọc lại. Đầu giữa bất tử.
  - Số đầu còn sống theo cảnh: vào trận 9; sau cảnh 13 là 10; sau cảnh 16 là 9 (1 cổ cháy); hiệp 2–3 là 9; sau cảnh 47 là 5 (thêm 4 cổ cháy); sau cảnh 55 là 1.
- **Phía trong HUD.** Hydra là P1, bên trái. Phượng hoàng là P2, bên phải. Bảng tỉ số ghi Hydra – Phượng hoàng: 0–1, 1–1, 2–1, 2–2, 2–3.
- **Commit sau mỗi task.** Message tiếng Việt không dấu. Không `reset --hard`, không `stash`.

## Review Focus
1. **Sửa file dùng chung làm lệch pixel tập cũ** (Card, VersusHud, CamFx, Open của VS01). Pixel guard ở Task 1 phải chạy sau Task 2, 3, 4 và Task 10.
2. **Cảnh tối ở hiệp 3 (cảnh 30–36, 72) không đọc được.** Khi lửa xuống 0, vẫn phải thấy viền Hydra và phụ đề. Độ sáng tối thiểu 0.18 (trừ 2 giây màn tối của cảnh 36). Task 8 có still kiểm tra.
3. **Số cổ Hydra sai giữa các cảnh.** Lấy từ một bảng duy nhất `HEADS_AT(id)` (Task 5). Task 6–9 không tự đặt số cổ.
4. **Studio giật vì chín cổ và nhiều lớp lông lửa.** Đếm node của cảnh hai con cùng khung, ví dụ EVS02S47. Mục tiêu ≤ 3500 node như cảnh nặng của VS01. Task 5 có bước đo.
5. **Hành động lấn xuống vùng phụ đề**, đặc biệt đuôi phượng hoàng dài và cổ Hydra vươn. Mỗi task cảnh kiểm tra still ở khung có phụ đề.

---

### Task 1: Khung epvs02, đăng ký trong Root, pixel guard

**Files:**
- Create: `spike-remotion/src/epvs02/index.ts`
- Create: `spike-remotion/src/epvs02/audio.ts`
- Create: `spike-remotion/src/epvs02/scenes/Placeholder.tsx`
- Create: `spike-remotion/pixguard.sh`
- Modify: `spike-remotion/src/Root.tsx:9-11`

**Interfaces:**
- Produces:
  - `EPVS02: Episode` với `id: 'vs02'`, `header: 'ĐẤU TRƯỜNG QUÁI VẬT · TRẬN #02'`, `width: 1920`, `height: 1080`, `hook: true`, `sfxGain: 0.459`.
  - `PARTS` (mảng module cảnh, Task 6–9 nối thêm vào), `MUSIC`, `SFX`.
  - `pixguard.sh base|check` dùng cho mọi task sửa file dùng chung.

- [ ] **Step 1: Chụp ảnh gốc pixel guard trước mọi sửa đổi.**
  - `pixguard.sh base` gọi `stills.sh` cho các khung: `E001S5:200 E002S7:150 EVS01S4:200 EVS01S9:120 EVS01S14:40 EVS01S24:60 EVS01S65:60`. Ảnh lưu vào `out/guard/base_*.png`.
  - `pixguard.sh check` chụp lại vào `out/guard/now_*.png`, so từng cặp bằng PIL (`ImageChops.difference(...).getbbox() is None`), in `OK <khung>` hoặc `DIFF <khung>`, và thoát với mã 1 nếu có DIFF.
  - Chạy: `bash pixguard.sh base`. Kết quả mong đợi: có 7 file `out/guard/base_*.png`.
- [ ] **Step 2: Viết `epvs02/index.ts`.**
  - Chép khuôn `epvs01/index.ts`, đổi import sang file của epvs02.
  - `MUSIC` trong `audio.ts`: 10 đoạn với dải id giống hệt mục `MUSIC["vs02"]` trong `src/eleven.py`. Âm lượng 0.17, riêng `m2_profiles` 0.15, `m6_ashes` 0.15, `m7_rebirth` 0.2.
  - `PARTS = []` cho đến khi các task cảnh thêm vào.
  - `todo(n)` in "VS02 · n · giây".
- [ ] **Step 3: Thêm `EPVS02` vào `EPISODES` trong `Root.tsx`.**
- [ ] **Step 4: Kiểm tra.**
  - `npx tsc -p .`: không lỗi.
  - `bash stills.sh out/vs02_t1.png EVS02S1:10 EVS02S77:10`: hai khung placeholder 16:9.
  - `bash pixguard.sh check`: 7 dòng OK.
- [ ] **Step 5: Commit** `VS02: khung epvs02, dang ky Root, pixguard`

### Task 2: HUD cho cặp đấu bất kỳ (tuỳ chọn, mặc định VS01)

**Files:**
- Modify: `spike-remotion/src/lib/VersusHud.tsx` (`RoundIcon`, `ICON`, `Scoreboard`, `Verdict`, `VoteIcons`)
- Modify: `spike-remotion/src/epvs01/scenes/Open.tsx`. Chỉ tách phần chọn đấu thủ thành tham số, mặc định giữ nguyên P1 = rồng châu Âu, P2 = rồng phương Đông.

**Interfaces:**
- Produces:
  - `RoundIcon` thêm `'plains' | 'swamp' | 'poison' | 'ash' | 'dawn'`. Năm icon mới vẽ cùng phong cách vàng khắc: đồng cỏ, lau sậy trên nước, làn sương xoắn, ngọn lửa trên đống tro, mặt trời mọc sau núi.
  - `Scoreboard` thêm prop `sides?: {label: string; emblem: React.ReactNode}[]` (2 phần tử). Khi bỏ trống thì vẽ như cũ (CHÂU ÂU / P. ĐÔNG).
  - `Verdict` và `VoteIcons` nhận `labels?: [string, string]`. `Verdict` thêm `winnerNode?: React.ReactNode` để đặt rối người thắng.
  - Từ `Open.tsx`, xuất `SelectScreen({f, t, p1: Kind, p2: Kind, shadow?: {p1?: 'necks'; p2?: 'wings'}, lockAt: [number, number]})`. `Kind` đã có sẵn ô `hydra` và `phoenix` (kiểm lại tên đúng trong file). `Shot4` của VS01 gọi lại nó với giá trị cũ.
  - Emblem mới: `HydraEmblem`, `PhoenixEmblem({x, y, r})`.
- Quy ước cho `lib/Impact.tsx`: `victim: 'eu'` = phượng hoàng (tia lửa ấm), `victim: 'east'` = Hydra. Không sửa Impact.

- [ ] **Step 1: Thêm prop và icon theo Interfaces.** Mặc định giữ giá trị cũ.
- [ ] **Step 2: `npx tsc -p .`.** Không lỗi.
- [ ] **Step 3: `bash pixguard.sh check`.** 7 dòng OK, nhất là `EVS01S4`, `EVS01S14` và `EVS01S65`.
- [ ] **Step 4: Xem thử.** Thêm tạm cảnh 3 và 10 trong `epvs02/scenes/Open.tsx`: `SelectScreen` khoá Hydra rồi phượng hoàng, và `RoundTitle({n: 1, name: 'ĐỒNG BẰNG ARGOS', icon: 'plains'})`. Chạy `bash stills.sh out/vs02_t2.png EVS02S3:150 EVS02S10:30` rồi mở ảnh ra xem.
- [ ] **Step 5: Commit** `HUD: tuy chon cap dau va icon hiep moi, VS01 giu nguyen`

### Task 3: Thẻ chỉ số theo chủ đề

> Chất tranh (spec mục "Chất tranh và chiều sâu"): thẻ là chỗ duy nhất có vân giấy hoặc vân đá. Dùng một tile vân cố định, thấp tương phản, cắt theo mặt thẻ. Tua từng frame lúc thẻ hiện ra để bắt nhấp nháy, xem bản thu nhỏ để bắt moiré.

**Files:**
- Create: `spike-remotion/src/lib/CardThemes.tsx`
- Modify: `spike-remotion/src/lib/Card.tsx`. Thêm prop `theme?: CardTheme`; khi `theme` không có thì giữ nguyên đường vẽ cũ.

**Interfaces:**
- Produces:
  - `type CardTheme = 'parchment' | 'hydra' | 'phoenix'`.
  - `HYDRA_STATS = [7, 9, 3, 8, 3, 8, 7]`, `PHOENIX_STATS = [5, 6, 9, 8, 6, 10, 7]`. Thứ tự hàng theo `VS_STATS_LABELS`.
  - `HYDRA_CARD` và `PHOENIX_CARD: Omit<CardProps, 't' | 'fills'>`:
    - **name:** `HYDRA` / `PHƯỢNG HOÀNG`;
    - **subtitle:** `Lernaean Hydra · Hy Lạp cổ` / `Phoenix · Heliopolis`;
    - **weapons:** đúng các vũ khí trong spec;
    - **weak:** đúng các điểm yếu trong spec;
    - **note:** "Điểm số do series quy ước, không phải số liệu lịch sử".
  - `TwoThemedCards({t, fills?, hl?, weakAt?})`: thay cho `TwoCards`. Hydra bên trái, phượng hoàng bên phải. Hàng nào cao hơn thì thanh bên đó sáng lên.
- Chi tiết vẽ theo bảng "Thẻ chỉ số theo chủ đề" trong spec:
  - **Hydra:** nền đá rêu, viền rắn quấn với 8 đầu ở mép và đầu vàng trên đỉnh, thanh là thân rắn vảy, biểu tượng lửa ở dòng điểm yếu, intro sương tan, triện 9 chấm.
  - **Phượng hoàng:** nền đồng nung có tia mặt trời, viền lông lửa, cánh ở hai góc trên, đĩa mặt trời trên đỉnh, thanh là vệt lửa, biểu tượng giọt nước, intro mép cháy sém rồi lành, triện mặt trời có cánh.
  - Vùng chữ và thanh giữ nền phẳng, chữ tương phản rõ.

- [ ] **Step 1: Viết `CardThemes.tsx` và nhánh `theme` trong `MonsterCard`.**
- [ ] **Step 2: `npx tsc -p .`** và **`bash pixguard.sh check`**: OK, nhất là `EVS01S9`.
- [ ] **Step 3: Dùng thẻ trong cảnh 4–7.** Thêm cảnh 4–7 vào `epvs02/scenes/Open.tsx`; chỉ phần thẻ, nền tạm. Mốc từ `beat(subs, i)`: các hàng CƠ ĐỘNG / PHÒNG THỦ (cảnh 6) và SIÊU NHIÊN / SỨC MẠNH (cảnh 7) chốt đúng câu đọc.
- [ ] **Step 4: Xem thử.** `bash stills.sh out/vs02_t3.png EVS02S4:30 EVS02S4:150 EVS02S5:150 EVS02S6:120`. Kiểm: chữ đọc được ở kích thước 640 px, intro sương và mép cháy thấy được ở khung đầu.
- [ ] **Step 5: Commit** `The chi so theo chu de: Hydra, Phuong hoang`

### Task 4: Thư viện dàn dựng anime

**Files:**
- Create: `spike-remotion/src/lib/Anime.tsx`
- Modify: `spike-remotion/src/lib/CamFx.tsx`. Thêm `ImpactMode` `'print'`: giản màu thành mực trên nền giấy, đường viền đậm. Các mode cũ không đổi.

**Interfaces:**
- Produces:
  - `ChargeFrame({t, t0, t1, color, cx, cy, f})`: cho vào `fx`. Tối màn (đen 0.75 ở mép, sáng ở cx/cy), dùng lại `SpeedLines` dạng radial, hào quang theo `color`. Màu cam lửa `#ff8a1a`, xanh độc `#5fd04a`.
  - `MoveName({t, at, name, seal: 'sun' | 'nine' | 'wingsun', color})`: cho vào `over`. Chữ lớn đập ngang màn từ `at` trong 1.4 s, triện bên trái, kèm `title_slam` (xem `moveNameCues`).
  - `printFrame(t, at, frames = 3): Post`: trả về `{impact: 1, impactMode: 'print'}` trong `frames` khung từ `at`, ngoài khoảng đó trả `{}`. Tối đa 1 lần mỗi hiệp.
  - `EyeFlash({t, at, kind: 'phoenix' | 'hydra', f})`: cận mắt loé sáng 0.8 s, cho vào `over`. Tối đa 1 lần mỗi hiệp.
  - `moveNameCues(at): Cue[]`: `power_charge` tại `at − 1.0` và `title_slam` tại `at`.
- Cách dùng cho một chiêu đặc biệt: `ChargeFrame` (gồng) → `MoveName` → tung chiêu → `printFrame` hoặc `ImpactFx` khi trúng. `ChargeFrame` và `printFrame` không trùng khung với nhau.

- [ ] **Step 1: Viết `Anime.tsx` và mode `'print'`.**
- [ ] **Step 2: `npx tsc -p .`** và **`bash pixguard.sh check`**: OK.
- [ ] **Step 3: Thêm composition thử `AnimeDemo`** vào Root, cạnh `ImpactDemo`, 120 khung: gồng 0–1.5 s, tên chiêu ở 1.5 s, khung in ở 2.5 s. Chạy `bash stills.sh out/vs02_t4.png AnimeDemo:20 AnimeDemo:50 AnimeDemo:76` rồi xem ảnh.
- [ ] **Step 4: Commit** `Thu vien dan dung anime: gong chieu, ten chieu, khung in, loe mat`

### Task 5: Phượng hoàng, Hydra, vết thương và số đầu

**Files:**
- Create: `spike-remotion/src/chars/Phoenix.tsx`
- Create: `spike-remotion/src/chars/HydraVS.tsx`
- Create: `spike-remotion/src/lib/MovesVS02.ts`
- Create: `spike-remotion/src/epvs02/state.ts`

**Interfaces:**
- Produces (Phoenix.tsx):
  - `type PhoenixKind = 'perch' | 'fly' | 'dive' | 'strike' | 'struggle' | 'fall' | 'rise'`.
  - `phoenixPose(kind, f, extras?)` → `PhoenixPose`; `mixP(a, b, k)`.
  - `Phoenix({pose, fire = 1, scale = 1, ink = 'sketch', detail = true, wounds})`.
    - `fire` 0..1 điều khiển độ lớn ngọn lửa trên lông.
    - Ở 0: thân xám tro, không có lửa.
  - `phoenixPoint(pose, 'beak' | 'claw' | 'wing' | 'tail' | 'chest' | 'eye')` → `[x, y]` local.
  - Góc nhìn khác: `PhoenixFront`, `PhoenixBack`, `PhoenixBottom`.
  - Hình vẽ:
    - Cánh dựa trên bộ khung cánh của `Dragon.tsx`. Chép phần tính khớp cánh cần dùng, không import nội bộ chưa export.
    - Màng cánh thay bằng 3 lớp lông lửa.
    - Đuôi `Ribbon` dài, mào lửa, mắt to có chấm sáng.
  - Kích thước ở scale 1: sải cánh ≈ 1400, cao ≈ 900. Cùng scale với Hydra ở cảnh hai con thì phượng hoàng trông bằng khoảng 0.7 Hydra.
- Produces (HydraVS.tsx):
  - `type NeckState = 'alive' | 'burnt' | 'regrow'`.
  - `HydraVS({f, necks: NeckState[], regrowK?: number, ink, detail, wounds, pose: 'coil' | 'rear' | 'swim' | 'submerged' | 'pinned'})`.
    - Phần tử 0 là đầu bất tử (viền vàng).
    - `necks.length` có thể lên 10 khi cổ xé tách đôi (cảnh 13).
  - `hydraHead(pose, i)` → điểm đầu thứ i.
  - Nguồn rối:
    - Nếu `chars/` hoặc `ep003/` đã có rối Hydra của #003 (tài khoản kia), `HydraVS` bọc lại rối đó và chỉ thêm trạng thái `burnt` / `regrow` / khổ 16:9 bằng prop.
    - Nếu chưa có, dựng mỗi cổ bằng `eastSpine` ngắn (khung thân uốn của rồng phương Đông). Các cổ lắc lệch pha `i * 0.7`.
  - Cổ `burnt`: cụt, đen, rủ xuống, không có đầu. Cổ `regrow`: tách đôi theo `regrowK` 0..1.
- Produces (MovesVS02.ts), cùng kiểu trả về `MoveOut` như `lib/Moves.ts`:
  - `PHX.dive`, `PHX.clawRip`, `PHX.fireDive`, `PHX.peck`, `PHX.struggle`, `PHX.fall`, `PHX.rebirth`, `PHX.sunDive`.
  - `HYD.snapChain`, `HYD.tailSweep`, `HYD.constrict`, `HYD.poisonBreath`, `HYD.recoilBurn`.
- Produces (state.ts):
  - `HEADS_AT(sceneId: number, t?: number): NeckState[]`, nguồn duy nhất của số cổ. Theo Global Constraints, cảnh 13 có `regrow` trong lúc tách.
  - `phoenixFireAt(sceneId, t): number`: 1 ở hiệp 1; 0.35 sau cảnh 26; giảm về 0 qua cảnh 33–36; 0 đến cảnh 42; 1.2 sau cảnh 43.
  - `woundsVS02(side: 'hydra' | 'phoenix', sceneId, t?)` → `Wounds`, dùng các trường sẵn có (`scorch`, `burn`, `singe`, `scales`, `soaked`).
  - Mốc vết thương:
    - Phượng hoàng: lông rụng ở cảnh 65; ướt ở cảnh 26 và 70; cánh cháy xém ở cảnh 34; sạch sau tái sinh (cảnh 43); đuôi mất lông ở cảnh 76.
    - Hydra: lưng xém ở cảnh 68; cổ xém ở cảnh 75.

- [ ] **Step 1: Kiểm tra rối #003 của tài khoản kia.** Chạy `git pull` rồi `git log --oneline -5 -- spike-remotion/src/ep003 spike-remotion/src/chars`. Ghi vào commit message là đã dùng rối #003 hay dựng từ `eastSpine`.
- [ ] **Step 2: Viết `state.ts` trước.** Thêm self-check chạy được bằng `npx tsx`, nếu `tsx` đã có trong `node_modules`; nếu không có thì đặt thành assert lúc import trong dev:
  - `HEADS_AT(12).filter(s => s !== 'burnt').length === 9`
  - `HEADS_AT(17)` có đúng 1 cổ `burnt` và 9 cổ sống
  - `HEADS_AT(49)` có 5 cổ `burnt`, 5 cổ sống
  - `HEADS_AT(58)` chỉ còn phần tử 0 sống
- [ ] **Step 3: Viết `Phoenix.tsx`, `HydraVS.tsx`, `MovesVS02.ts`.**
- [ ] **Step 4: Thêm composition thử `CastVS02`** vào Root, 1920×1080, 90 khung: hai con đứng cạnh nhau, phượng hoàng `fire` chạy từ 1 về 0, Hydra đổi từ 9 cổ sang 5 cổ cháy.
  - `bash stills.sh out/vs02_t5.png CastVS02:0 CastVS02:45 CastVS02:89`, xem ảnh.
  - Đếm node: `document.querySelectorAll('*').length` trong Studio, hoặc đếm thẻ trong SVG xuất ra. Mục tiêu ≤ 3500 ở khung 0.
- [ ] **Step 5: `npx tsc -p .`. Commit** `VS02: Phuong hoang, Hydra, moves, so co va vet thuong`

### Task 6: Bối cảnh Hy Lạp

> Chất tranh và chiều sâu (spec mục cùng tên):
> - mỗi nền phân 3 lớp sắc độ, nền xa pha về màu không khí riêng của cảnh;
> - 2–3 mảng màu loang lớn;
> - nét theo thớ vật liệu;
> - `Shadow` tiếp xúc tách khỏi bóng đổ dài.
>
> Chỉ `PoisonFog` và `SwampSurface` được dùng displacement, với vùng filter giới hạn. Không dùng vân giấy và không dùng boil. Kiểm bằng still xám: ba lớp vẫn tách được.

**Files:**
- Create: `spike-remotion/src/env/Greece.tsx`
- Create: `spike-remotion/src/lib/OrnamentGreek.tsx`

**Interfaces:**
- Produces (tất cả nhận `{f, cam}` và tự `Cull`; vùng vẽ x −700..2620, y −600..1700 giống `env/Versus`; mặt đất `GREEK_GROUND_Y = 820`):
  - `PlainsBack({f, cam, burn = 0})` + `PlainsFront`: đồng cỏ khô, đàn bò, hàng rào; `burn` là vệt cỏ cháy.
  - `SwampBack({f, cam, night = 0, fog = 0})` + `SwampFront` (lau sậy tiền cảnh): `SwampSurface({f, ripples, bubbles})` để vẽ bong bóng, vòng sóng, phản chiếu.
  - `ForestFireBack({f, cam, k})`: rừng quanh đầm cháy theo `k`.
  - `MountainDawnBack({f, cam, sun = 0..1})`.
  - Dùng chung: `SteamColumn({x, y, f, age})` cột hơi nước bay chậm; `Embers({f, k, n})`; `PoisonFog({f, k, color = '#5fd04a'})`.
  - `lightLevel(k)` → `Post` tạo tối toàn cảnh theo mức lửa: `gray` + overlay đen, sàn 0.18.
  - `GreekVase({x, y, s, k})`: bình gốm có hình Hydra, k = mức nét mực sống dậy. `HeliopolisRelief({x, y, s, k})`: phù điêu đền Heliopolis.
  - `DrawPath({d, k})`: đường mực vẽ dần bằng `stroke-dashoffset`, dùng cho cảnh 23 và 46.

- [ ] **Step 1: Viết hai file.**
- [ ] **Step 2: Thêm composition thử `SetsVS02`**, mỗi 30 khung một bối cảnh. `bash stills.sh out/vs02_t6.png SetsVS02:10 SetsVS02:40 SetsVS02:70 SetsVS02:100 SetsVS02:130`, xem ảnh. Kiểm: không lộ mép ở ±12°.
- [ ] **Step 3: `npx tsc -p .`. Commit** `VS02: boi canh Hy Lap va hoa van`

### Task 7: Mở đầu và hai hồ sơ (cảnh 1–9)

**Files:**
- Create: `spike-remotion/src/epvs02/scenes/Open.tsx` (thay phần tạm của Task 2 và 3)
- Modify: `spike-remotion/src/epvs02/audio.ts` (`PARTS` thêm Open)

**Interfaces:**
- Consumes: Task 2–6.
- Produces: `SCENES` và `CUES` cho id 1–9. Cảnh 1 được xuất thành component `RipShot` để Round1 dùng lại làm cảnh 13.

Từng cảnh theo cột Hình trong kịch bản:
- **Cảnh 1:** cận móng → lùi máy, `printFrame` lúc xé.
- **Cảnh 2:** dừng hình, `Freeze` caption "Trước đó…", tên trận trong `OrnateFrame` side west.
- **Cảnh 3:** `SelectScreen` có bóng cổ và bóng cánh.
- **Cảnh 4, 5:** `GreekVase` / `HeliopolisRelief` → cảnh sống → thẻ.
- **Cảnh 6, 7:** `TwoThemedCards` với `hl` theo câu.
- **Cảnh 8:** dấu ngắm, icon lửa và giọt nước.
- **Cảnh 9:** ô vật phẩm.
- Âm thanh: CUES dùng đúng tên file trong `assets.json`, ví dụ `hit_claw`, `neck_regrow`, `ui_tick`, `ui_lock`, `vs_slam`, `crowd_roar`, `card_flip`, `rewind`, `magic_glint`.

- [ ] **Step 1: Viết 9 cảnh.**
- [ ] **Step 2: `npx tsc -p .`.**
- [ ] **Step 3: Chụp still.** `bash stills.sh out/vs02_open.png EVS02S1:20 EVS02S1:60 EVS02S2:60 EVS02S3:200 EVS02S5:150 EVS02S8:60`. Kiểm từng ảnh: hình khớp câu đọc, hành động trên y 900, tối đa 2 hiệu ứng mạnh.
- [ ] **Step 4: Commit** `VS02: mo dau va ho so (canh 1-9)`

### Task 8: Hiệp 1–3 (cảnh 10–38, 65–73)

**Files:**
- Create: `spike-remotion/src/epvs02/scenes/Round1.tsx` (10–19, 65–68)
- Create: `spike-remotion/src/epvs02/scenes/Round2.tsx` (20–28, 69–71)
- Create: `spike-remotion/src/epvs02/scenes/Round3.tsx` (29–38, 72–73)
- Modify: `spike-remotion/src/epvs02/audio.ts` (`PARTS`)

**Interfaces:**
- Consumes: Task 2–6, `RipShot` của Task 7. Mỗi cảnh đánh nhau có một `Hit[]` (Impact v2), `victim` theo quy ước của Task 2. Số cổ chỉ lấy từ `HEADS_AT`, lửa chỉ lấy từ `phoenixFireAt`.
- Mỗi hiệp gồm: thẻ hiệp (`RoundTitle`, 2 s); thị uy 5 s riêng từng con; một chiêu đặc biệt (`ChargeFrame` → `MoveName` → tung); đòn đánh theo nhịp chuẩn bị → ra đòn → trúng → phản ứng (bên trúng đòn phải giãy, đạp hoặc quẫy); phân xử bằng `Scoreboard` có bump.
- Góc máy theo kịch bản:
  - **Hiệp 1:** qua cánh ở cảnh 12; ngang hông giữ máy ở cảnh 13 và 65.
  - **Hiệp 2:** bản đồ `DrawPath` ở cảnh 23; phản chiếu trên `SwampSurface` ở cảnh 24; ngang hông ở cảnh 26.
  - **Hiệp 3:** ánh lửa hé lộ ở cảnh 32 (độ sáng theo `phoenixFireAt`); quay chậm ở cảnh 35; màn tối 2 s ở cảnh 36.
- `SteamColumn` từ cảnh 26 trở đi đánh dấu các chỗ phượng hoàng bị dìm.

- [ ] **Step 1: Viết Round1.** `npx tsc -p .`. Chạy `bash stills.sh out/vs02_r1.png EVS02S11:75 EVS02S13:40 EVS02S15:40 EVS02S16:30 EVS02S67:40 EVS02S18:60`, xem ảnh. Commit `VS02: hiep 1`.
- [ ] **Step 2: Viết Round2.** `npx tsc -p .`. Chạy `bash stills.sh out/vs02_r2.png EVS02S21:75 EVS02S23:90 EVS02S24:75 EVS02S25:60 EVS02S26:120 EVS02S27:60`, xem ảnh. Commit `VS02: hiep 2`.
- [ ] **Step 3: Viết Round3.** `npx tsc -p .`. Chạy `bash stills.sh out/vs02_r3.png EVS02S31:60 EVS02S32:60 EVS02S32:200 EVS02S33:60 EVS02S35:200 EVS02S36:60`, xem ảnh. Kiểm Review Focus 2: viền Hydra và phụ đề vẫn đọc được. Commit `VS02: hiep 3`.

### Task 9: Hiệp 4–5 và phán quyết (cảnh 39–64, 74–77)

**Files:**
- Create: `spike-remotion/src/epvs02/scenes/Round4.tsx` (39–49, 74–75)
- Create: `spike-remotion/src/epvs02/scenes/Round5.tsx` (50–58, 76–77)
- Create: `spike-remotion/src/epvs02/scenes/Verdict.tsx` (59–64)
- Modify: `spike-remotion/src/epvs02/audio.ts` (`PARTS`)

**Interfaces:**
- Consumes: như Task 8.
- **Màn biến hình (cảnh 42–43):** tro xoáy thành cột; quả trứng nhựa trầm; trứng nứt; cánh mở từng lớp; máy sát đất ngước lên; `EyeFlash` phoenix; ánh sáng toàn cảnh trở lại theo `phoenixFireAt`.
- **Cắt theo hình:** cuối cảnh 43, quả trứng thẳng tâm với vị trí mặt trời ở cảnh 51.
- **Cảnh 46:** `DrawPath` vòng lửa.
- **Cảnh 54–55:** "Thiên Hoả", màn trắng loá rồi `printFrame`.
- **Cảnh 57:** tảng đá lăn đè đầu bất tử.
- **Cảnh 58:** cận mắt dưới khe đá rồi lùi máy.
- **Verdict:** `Verdict` với `score=[2, 3]`, labels Hydra / Phượng hoàng, vương miện trên phượng hoàng; `VoteIcons` labels; cảnh 64 quay lại `SelectScreen` dừng ở ô "?".

- [ ] **Step 1: Viết Round4.** `npx tsc -p .`. Chạy `bash stills.sh out/vs02_r4.png EVS02S40:60 EVS02S42:30 EVS02S43:150 EVS02S43:420 EVS02S46:90 EVS02S75:60`, xem ảnh. Commit `VS02: hiep 4`.
- [ ] **Step 2: Viết Round5.** `npx tsc -p .`. Chạy `bash stills.sh out/vs02_r5.png EVS02S51:75 EVS02S53:60 EVS02S54:40 EVS02S55:30 EVS02S57:60 EVS02S58:120`, xem ảnh. Commit `VS02: hiep 5`.
- [ ] **Step 3: Viết Verdict.** `npx tsc -p .`. Chạy `bash stills.sh out/vs02_v.png EVS02S59:60 EVS02S62:60 EVS02S64:90`, xem ảnh. Commit `VS02: phan quyet`.

### Task 10: Kiểm tra toàn tập và ghi kinh nghiệm

**Files:**
- Modify: `docs/KINH-NGHIEM.md` (thêm mục `## #VS02`)
- Modify: `docs/vs01-lib-api.md` (thêm mục cho `CardThemes`, `Anime`, `Phoenix`, `HydraVS`, `Greece`, `state.ts`)

- [ ] **Step 1: Chạy kiểm tra cuối.**
  - `npx tsc -p .`: không lỗi.
  - `bash pixguard.sh check`: 7 dòng OK.
  - Không còn cảnh placeholder: `grep -c "todo(" src/epvs02/index.ts` chỉ còn dòng khai báo, và chụp một still ở giữa mỗi cảnh không thấy chữ "VS02 ·".
- [ ] **Step 2: Kiểm thời lượng.** Thời lượng `ShortVS02` trong Studio bằng tổng `dur` của `timing.json`, khoảng 490.9 s ≈ 14727 khung.
- [ ] **Step 3: Ghi kinh nghiệm.** Thêm bài học vào `KINH-NGHIEM.md`, cập nhật API doc.
- [ ] **Step 4: Commit và push.** Commit `VS02: kiem tra toan tap, kinh nghiem, API`. Push theo luật repo (bắt đầu bằng `git pull`, merge nếu xung đột). Báo người dùng mở Studio: `cd D:\lamvideoquaivat\spike-remotion; npx remotion studio src/index.ts`, chọn `ShortVS02`.
