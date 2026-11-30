# vs02 + vs03 toolkit — thư viện cần dựng (spec)

Phạm vi: hai tập đối đầu **vs02 Hydra vs Cửu Anh** và **vs03 Minotaur vs Ngưu Ma Vương**, kèm 4 short (#003 Hydra, #004 Cửu Anh, #005 Minotaur, #006 Ngưu Ma Vương) dùng chung nhân vật và không gian.
Đây là **bản đặc tả để dựng**, theo khuôn `docs/vs01-lib-api.md` và các bài học trong `docs/KINH-NGHIEM.md`. Chưa có mã: người dựng làm trong `D:\lamvideoquaivat\spike-remotion\src`, xem Studio, rồi cập nhật tài liệu này thành bản API thật.
Kịch bản nguồn: `KICH-BAN-003…006-*.md`, `KICH-BAN-vs02-*.md`, `KICH-BAN-vs03-*.md`. Bản đồ cảnh: `docs/vs02-scene-map.md`, `docs/vs03-scene-map.md`.

---

## 0. Luật cứng cho mọi cảnh (MUST)
1. Mọi thứ mới đều **tuỳ chọn bật thêm** (prop / cờ), mặc định giữ nguyên. #001, #002, vs01 phải giống từng pixel (so stills `E002S7:150`, `E001S5:200`, và một khung vs01 như `EVS01S33:60`).
2. Không cài npm mới. Remotion 4.0.300. Không chạy `remotion render` khi chưa duyệt.
3. **KHÔNG thanh máu.** `SHOW_HP = false` giữ nguyên. Chỉ dùng `Scoreboard` (tỉ số hiệp) giữa các hiệp. Trong `Hit`, `dmg` đặt 0 (không còn ý nghĩa).
4. Mỗi cảnh bọc bằng `<VShot cam={vcam(t, keys, kicks)}>`. Overlay (tỉ số, tên chiêu, chữ) nằm trong `fx` / `over`, không nằm trong Stage.
5. Con rối dùng `ink="solid"` (mặc định của `Rig`: viền ngoài liền, nét riêng sắc cho TỪNG mảnh như `chars/Phoenix.tsx`: `OLW` ngoài, `ILW` trong) và `wounds={woundsAt(side, shotId, t, hitT)}`, trên mọi góc nhìn. KHÔNG dùng `ink="sketch"` (chỉ còn cho vs01).
6. Mọi đòn theo nhịp: **chuẩn bị → ra đòn → trúng → phản ứng**. Bên trúng PHẢI phản ứng (giãy, đạp, quẫy), kể cả khi chỉ thấy một phần thân. Không dùng lại một dáng tĩnh cho hai hành động khác nhau.
7. Mọi sự kiện có nguyên nhân thấy được (đá rơi vì bị húc, tường vỡ vì bị gậy đập, vết xước vì mảnh đá văng).
8. Tối đa 2 hiệu ứng mạnh cùng lúc; mỗi lúc một hành động chính; hiệu ứng hợp bối cảnh (§8).
9. Ít cắt cảnh: trong cảnh đánh, tối thiểu 4 s giữa hai lần cắt. Cận mắt tối đa 1 lần cho cả tập (vs02: `H2 ngộ ra`; vs03: `H4 ngẩng lên`). **Không POV** ở hai tập này.
10. Cull: mọi lớp môi trường và con rối phụ bọc `<Cull cam z box>`; truyền `cam` vào mọi bộ môi trường. Studio phải xem mượt: ít node, filter nhẹ, không vẽ vật ngoài khung.
11. Giữ hành động trên y ≈ 900 (16:9) và y ≈ 1450 (9:16). Lỗi hay gặp khi duyệt: đầu, đuôi, thẻ chạm vùng phụ đề lúc camera đẩy vào.
12. Không xoay lớp rối phẳng quá ±15°; dùng góc nhìn trước/sau/trên/dưới hoặc lật gương `scale(-1 1)`.

---

## 1. Bản sắc theo nguồn gốc (màu, họa tiết, bản chất, không gian)

Nguyên tắc: **mỗi quái vật mang đúng văn hoá của nó**, không trộn. Họa tiết `knotwork` / `rune` (Celtic / Bắc Âu) chỉ dành cho rồng châu Âu của vs01; `trống đồng` chỉ dành cho quái vật Việt. Với hai tập này dùng bộ họa tiết theo nguồn gốc ở dưới. Đây là **mở rộng luật hoa văn** trong `CLAUDE.md` (xin duyệt): thêm prop `origin: 'greek'|'minoan'|'chinese'` cho `lib/Ornament.tsx`, mặc định giữ `west`/`east` cũ.

### 1.1 Hydra xứ Lerna (Hy Lạp cổ)
- **Nguồn**: Hesiod (Thần phả), Apollodorus, Hyginus; Pausanias (cây tiêu huyền và suối Amymone ở Lerna, hang là lối xuống âm phủ).
- **Bản chất**: rắn nước ở đầm lầy, gắn chặt với Lerna, hơi thở và mật độc, chặt một đầu mọc nhiều đầu, một đầu bất tử, yếu lửa. Không phải kẻ săn mồi ở xa: nó phục kích từ nước.
- **Bảng màu** (thủy mặc lấy cảm hứng từ gốm hình đen và hình đỏ):
  | vai trò | màu |
  |---|---|
  | thân | xanh ô liu `#4a5b2e`, bụng vàng đất `#b7a65a` |
  | viền | mực nâu đen `#1b140e` |
  | nền gốm | cam đất `#c8662a`, kem `#e9d8b4` |
  | độc / khói | xanh lục độc `#8fc43a` (KHÔNG tím) |
  | đồng | `#b0763a` |
  | đầu bất tử | vàng cổ `#e0b43a`, viền đỏ thẫm `#7a1f1a` |
  | mắt | vàng lục `#d9d34a`, khi giận chuyển đỏ |
- **Họa tiết** (`origin='greek'`): hồi văn Hy Lạp (Greek key), lá cọ (palmette), sóng cuộn kiểu Vitruvius, vòng nguyệt quế, dải bình gốm hình đen cho cảnh hồi tưởng.
- **Không gian**: đầm lầy Lerna ở Argos, cây tiêu huyền cổ thụ bên suối Amymone, đá vôi trắng xám, ô liu xa xa, cột Doric đổ, hang ở gốc cây, sương xanh xám.

### 1.2 Cửu Anh (Trung Hoa: Sơn Hải Kinh, Hoài Nam Tử)
- **Bản chất**: quái vật chín đầu ở sông Hung Thủy phương Bắc, thở ra nước hoặc lửa, tiếng kêu như trẻ sơ sinh ("Anh"), bị Hậu Nghệ bắn chết theo lệnh vua Nghiêu. Không biết mọc lại đầu.
- **Ngũ hành**: Bắc thuộc Thủy (đen/chàm); lửa là chu sa. Hai nguyên tố khắc nhau trên cùng một thân là điểm nhấn thị giác.
- **Bảng màu** (thủy mặc + tranh khắc Sơn Hải Kinh):
  | vai trò | màu |
  |---|---|
  | thân | chàm đen `#1d2a44`, vằn chu sa `#c0392b` |
  | bụng | vàng đất `#b88a3b` |
  | đầu thủy | xanh ngọc thẫm `#2c6e8a` |
  | đầu hỏa | chu sa `#e2582f`, lõi vàng `#ffd36e` |
  | nước Hung Thủy | đen xanh `#0e1424` |
  | giấy / nền | kem `#e8dcc0` |
- **Họa tiết** (`origin='chinese'`): vân văn (mây xoắn), lôi văn (hồi văn sấm vuông), thao thiết (taotie) đồng cổ ở góc khung, thủy ba (sóng nước).
- **Không gian**: sông Hung Thủy nước đen, núi mực kiểu tranh thủy mặc, thông, tường vân, bờ sông trơ trọi; bản đồ cổ kiểu Sơn Hải Kinh dùng cho cảnh giới thiệu.

### 1.3 Minotaur / Asterion (Hy Lạp, Crete, Minoa)
- **Bản chất**: tên thật là Asterion ("ngôi sao"), nửa người nửa bò, con của Pasiphaë và con bò thần của Poseidon, bị nhốt trong mê cung của Daedalus; mạnh nhờ sân nhà (nghe, ngửi, biết đường), yếu khi ra khỏi mê cung. Thua Theseus nhờ sợi chỉ Ariadne.
- **Bảng màu** (tranh tường Knossos):
  | vai trò | màu |
  |---|---|
  | da | nâu đỏ đất `#8a4a2a` |
  | sừng | ngà `#e8dcc0` |
  | đỏ cột Minoa | `#b5472f` |
  | xanh Ai Cập | `#2f8fa5` |
  | vàng đất | `#d9a441` |
  | thạch cao | `#efe6d2` |
  | viền | nâu đen `#1b140e` |
- **Họa tiết** (`origin='minoan'`): rìu đôi (labrys), xoắn ốc, sừng thánh (horns of consecration), tranh nhảy bò, hồi văn mê cung (labyrinth meander), bạch tuộc.
- **Không gian**: cung điện Knossos: tường thạch cao, **cột đỏ Minoa thon dần xuống dưới** (to ở trên, nhỏ ở dưới), tranh tường bò và xoắn ốc, **giếng trời** trên trần, sừng thánh trước cửa, hành lang hẹp dẫn vào tối. Sau khi tường sập: bầu trời Aegean xanh.

### 1.4 Ngưu Ma Vương (Trung Hoa: Tây Du Ký, kinh kịch)
- **Bản chất**: Ma vương kiêu ngạo, anh em kết nghĩa với Tôn Ngộ Không, tự xưng Bình Thiên Đại Thánh, 72 phép biến hóa, bản thể bò trắng khổng lồ (đại bạch ngưu), vũ khí Hỗn Thiết Côn, vợ giữ quạt Ba Tiêu, nóng tính và dễ bị lừa. Bị thiên binh (Na Tra, Lý Thiên Vương) bắt.
- **Bảng màu** (kinh kịch + Tây Du Ký):
  | vai trò | màu |
  |---|---|
  | giáp | vàng đồng `#d8a22c`, đỏ `#b3261e` |
  | trang phục | đen `#14110f` |
  | bản thể | trắng ngà `#f2efe6`, mắt vàng `#e8b923` |
  | gậy | đen sắt, vân vàng |
  | mặt | tịnh-kiểm (vằn mặt kinh kịch): đỏ + đen + trắng |
  | lửa Hỏa Diệm Sơn | `#e2582f`, `#ffd36e` |
- **Họa tiết** (`origin='chinese'`): tường vân (mây điềm lành), lôi văn, thủy ba, ngói lưu ly vàng, lửa Hỏa Diệm Sơn; không dùng cổng torii và không dùng trống đồng.
- **Không gian**: Hỏa Diệm Sơn (đá đỏ cháy, đất nứt), động Ma Vân trên núi Tích Lôi, núi trong sương. Khi bản thể hiện nguyên hình: mây dày cuộn quanh.

### 1.5 Hai đấu trường là hai không gian ghép
- **vs02**: nửa trái Lerna (Hy Lạp), nửa phải Hung Thủy (Trung Hoa), ngăn bằng cây cầu gỗ mục; khán đài đá tròn, họa tiết hai bên theo nguồn gốc. Bố cục hai nửa quyết định hướng đứng: Hydra trái, Cửu Anh phải.
- **vs03**: sân là mê cung Knossos (không gian của Minotaur, họa tiết Minoa); bên Ngưu Ma Vương chỉ có dấu ấn Trung Hoa: tường vân quanh chân, khói, mây khi hiện bản thể. Khi tường sập, khoảng trời Aegean lọt vào và mây tường vân của Ngưu cuộn tới: đây là khoảnh khắc "luật chơi đổi".

---

## 2. Cấu trúc file và đăng ký (theo khuôn vs01)
```
spike-remotion/src/
  epvs02/{index.ts, audio.ts, timing.json, assets.json, scenes/{Open,Round1..Round6,Verdict}.tsx}
  epvs03/{index.ts, audio.ts, timing.json, assets.json, scenes/{Open,Round1..Round6,Verdict}.tsx}
  ep003/ ep004/ ep005/ ep006/   # shorts 9:16, makeShort(ep), hook: true
  chars/{Hydra.tsx, NineHead.tsx, Minotaur.tsx, BullKing.tsx}
  lib/{MovesBeast.ts, Special.tsx, Taunt.ts, React.ts, SelectScreen.tsx, FxBeast.tsx}
  env/{Lerna.tsx, HungShui.tsx, Knossos.tsx, FireMountain.tsx}
public/epvs02|epvs03|ep003..ep006/{vo,sfx,sfx_raw,music}
```
- Mỗi file cảnh xuất `SCENES` và `CUES`; mốc có lời lấy từ `beat(subs, i)`, không đặt giờ cứng.
- `Root.tsx` đăng ký `ShortVS02`, `EVS02S{n}`, `ShortVS03`, `EVS03S{n}`, `Short003..006`, `E003S{n}`...
- **Script parse (đã đối chiếu code)**:
  - `src/eleven.py` và `src/timing_v2.py` có dict `SCRIPTS`; thêm các khoá `"003"…"006"`, `"vs02"`, `"vs03"` trỏ tới file kịch bản.
  - Bảng có 5 cột (`số | tên | hình | kiểu hook | lời đọc`): code lấy `split("|")[-2]` cho lời đọc và `split("|")[3]` cho cột hình, nên cột `kiểu hook` chen giữa **không làm hỏng** việc đọc.
  - `SILENT_STRETCH = {"vs02": 1.2, "vs03": 1.2}`. Lưu ý code chỉ giữ nguyên cảnh ≤ 2 s: các thẻ "HIỆP CUỐI" (3 s) và cảnh móc câu 3 s của vs03 sẽ bị kéo ×1,2. Chấp nhận, hoặc đổi thẻ về 2 s trong kịch bản.
  - Số hàng = số file giọng; hàng không lời có cột lời rỗng. Hàng bỏ ghi `(BỎ)` ở đầu cột hình. Hàng thêm sau ghi `[chèn sau N]`.

---

## 3. Nhân vật (chars/)
Chung: `ink="solid"`; con rối cắt giấy có khớp (mẫu cấu trúc: `chars/Phoenix.tsx`: toạ độ cục bộ, `Pose` + `kind`, hằng `OLW`/`ILW`, mảng `parts` vẽ từ sau ra trước đưa vào `Rig`); một viền mực ngoài từ filter `#silhouette`; không dây treo; vết thương qua `wounds`. Kích thước mặc định hai-người `S = 0.42` (mỗi con khoảng 570 px). Mỗi con có điểm gốc, hướng nhìn mặc định và hộp bao ghi ở dưới để người dựng đặt vị trí và `Cull`.

### 3.1 `Hydra` (chars/Hydra.tsx)
- Thân thấp, rộng, vảy ô liu, bốn chân ngắn bám bùn, đuôi rắn; **cổ và đầu là phần chính**.
- Cổ dựng bằng **tích phân góc hướng theo chiều dài** (bài học rồng phương Đông): mỗi cổ `{base, len, angle, curl, wave}`, đốt không bao giờ rời. Đầu có hàm (`jaw`), mắt, lưỡi; đầu giữa lớn hơn.
- Props: `pose`, `heads: HeadState[]` (tối đa 13; mỗi đầu `{id, alive, stump: 'none'|'open'|'burnt'|'sealed', sprout: 0..1, immortal?: boolean}`), `ink`, `detail`, `wounds`.
- `HydraPose`: `{body: {sway, lean, y}, necks: NeckPose[], breath: 0..1, submerge: 0..1}`. `submerge` kéo con rối chìm xuống mặt bùn (mặt nước che từ dưới lên; dùng clip, không dùng mask nặng).
- Bộ đếm đầu `<HeadCount n/>` là HUD game (không phải thanh máu): hiển thị số đầu ở góc (`over`), nhảy theo sự kiện mọc, rụng, cháy.
- `Hydra.immortal`: đầu bất tử to gấp đôi, vàng cổ, viền đỏ thẫm, ánh vàng tối (`glow`).
- Hộp bao ở scale 1: thân nằm ~900×360; khi ngóc đầu ~900×700.
- Góc nhìn: trước và sau chỉ cần cho vài cảnh (`HydraFront`: nhiều cổ xoè như quạt; đừng dùng góc sau).

### 3.2 `NineHead` / Cửu Anh (chars/NineHead.tsx)
- Thân dài kiểu thú lưng cong pha rắn (vằn chu sa trên nền chàm đen), bốn chân chắc; **chín cổ toả ra từ vai**. Cổ phải có chiều dài khác nhau để không thành "quạt đều".
- `NineHead` props: `pose`, `heads: Array<{id, element: 'water'|'fire', alive: boolean, jaw, glow}>`, `wail: 0..1` (tiếng khóc: chín đầu há miệng như trẻ khóc, rung nhẹ), `ink`, `detail`, `wounds`.
- Đầu thủy xanh ngọc, đầu hỏa chu sa; khi phun, lõi sáng vàng. Mất đầu là mất luôn (`alive:false`, gốc cổ cháy sém hoặc xẹp).
- Hộp bao ở scale 1: thân ~1000×420; ngóc cổ ~900×800.
- Góc nhìn: `NineHeadFront` (chín đầu xếp hình quạt, đầu nào cũng nhìn về đối thủ).

### 3.3 `Minotaur` (chars/Minotaur.tsx)
- Con rối người-bò, lưng gù, vai rộng, đầu bò (sừng ngà cong, mũi to, mắt đỏ khi giận), móng guốc, cơ bắp ôm. Khớp theo `HumanPose` mở rộng: `{lean, head, armB, armF, legB, legF, horn, snort, tail}`.
- Props: `pose`, `look: {palette: 'minoan'}`, `wounds` (có `scarShoulder` bền; `hornChip`).
- **Vết xước vai là chi tiết then chốt của vs03**: `wounds.scarShoulder` phải thấy rõ ở khung rộng (độ dày ≥ 6 px ở scale 0.42). Bản sao `Minotaur` do Ngưu Ma Vương biến ra dùng `wounds={clean}` (không có vết xước). Hai con phải khác nhau CHỈ ở vết xước (cùng dáng, cùng màu).
- Hộp bao ở scale 1: ~420×780 đứng; ~620×500 khi cúi húc.

### 3.4 `BullKing` / Ngưu Ma Vương (chars/BullKing.tsx)
- Ba hình thái (`form`):
  - `war`: dáng người-bò mặc giáp vàng đồng, mão, vằn mặt kinh kịch, cầm Hỗn Thiết Côn (cao hơn người một đầu).
  - `giant`: bản thể bò trắng khổng lồ, mắt vàng, ngà sừng cuộn mây; scale ×3 (dùng `Cull`, chỉ vẽ phần trong khung).
  - `tiny`: ruồi / chuột / chim nhỏ (đồng bộ tên chiêu "Bảy Mươi Hai Biến"); mỗi con vẽ rất đơn giản, đủ đọc trên nền tối.
- `BullKing` props: `pose`, `form`, `staff: {len, glow}`, `clone?: 'minotaur'` (hình thái bản sao: dùng bộ vẽ `Minotaur` với `wounds=clean`), `ink`, `detail`, `wounds`.
- `morph(t, from, to)` → cách chuyển hình: khói cuộn che chuyển cảnh 6–8 khung (không morph path phức tạp; cross-fade có che bằng khói + chớp nhẹ).
- Hộp bao ở scale 1: `war` ~460×820; `giant` ~1500×1400; ruồi ~20×20.

---

## 4. Động tác (lib/MovesBeast.ts)
Cùng khuôn `lib/Moves.ts`: `const m = HY.bite(u, f, opts)` trả `{pose, dx, dy, rot, sx, sy, fx, events, dur, phase}`; `phase` = anticipation → action → follow → recovery → done; events `hit {frames, at}`, `sfx {name, vol}`, `kick {amp}`, `squash {amt}`. Dùng lại `moveT`, `moveHits`, `moveKicks`, `moveSquash`, `moveCues`, `chain*`. Tên điểm trúng: `hydraPoint(pose, 'neck'|'head:i'|'body')`, `nineHeadPoint(...)`, `minotaurPoint(pose, 'horn'|'shoulder'|'flank'|'hoof')`, `bullKingPoint(pose, 'staff'|'horn'|'flank'|'shoulder'|'hoof')`.

### 4.1 Hydra (`HY.*`)
| nhóm | tên | ghi chú |
|---|---|---|
| tấn công | `bite(u,f,{head})` (hit 0.42 'head:i'), `multiBite` (3 đầu liên tiếp), `coilSqueeze` (vây quanh đối thủ, hold; mục tiêu tại `wrapCenter`), `poisonFog` (fx.fog, hold) |
| thủ | `submerge`, `emerge(fx.splash)` |
| thị uy | `hissRaise` (các đầu rít, chồm lên lệch nhịp, khói xanh lục), `laughSnap` (một đầu cười rít ngắt quãng, đầu nhỏ thè lưỡi) |
| chiêu | `elevenWrap` ("Mười Một Đầu Vây"), `immortalRoar` ("Đầu Bất Tử": đầu to ngóc lên, sóng âm fx.shock) |
| bị đánh | `struckNeck` (đầu đứt: fx.smoke, rụng thành khói, KHÔNG máu), `regrow` (gốc cổ rung, fx.sprout hai nhánh mọc ra trong 0.5 s), `burnedStump` (fx.scorch, gốc cổ cháy đen khép lại), `thrash` (quằn quại), `buried` (bị đè dưới đá, hold) |

### 4.2 Cửu Anh (`NH.*`)
| nhóm | tên | ghi chú |
|---|---|---|
| tấn công | `bite`, `fireJet(head)` (fx.fire), `waterJet(head)` (fx.jet), `stompTide` (giậm, fx.ring). Cửu Anh không dùng đuôi làm đòn chính |
| thủ | `coilGuard` (cuộn thân, đầu dựa nhau), `shiver` (tránh) |
| thị uy | `wail` (chín đầu khóc ré như trẻ, rung; rồi `roar`), `cry` (tiếng khóc đơn lẻ, cuối clip là tiếng gầm) |
| chiêu | `twinElements` ("Nước Lửa Song Hành"), `sealStump` ("Lửa Hàn Gốc Cổ": lửa tụ vào một điểm), `nineSprings` ("Chín Nguồn Nước": cả chín đầu cúi phun xuống đất), `fusion` ("Lửa Nước Hợp Nhất": lửa và nước hợp, fx.steam) |
| bị đánh | `struckSide`, `poisoned` (vảy rụng, quẫy), `squeezed` (bị siết: giãy, đạp, hold), `slumped` (KO) |

### 4.3 Minotaur (`MN.*`)
| nhóm | tên | ghi chú |
|---|---|---|
| tấn công | `hornCharge` (hit 0.50 'horn', hạ đầu → cào móng → lao), `shoulderBarge`, `stompGround` (fx.ring + nứt), `hornSwipe` (húc hất) |
| thủ | `dodgeBack`, `crouchSniff` (ngửi theo mùi) |
| thị uy | `scrapeSnort` (cào đất, phun khói qua mũi, gầm trầm làm bụi rơi trần), `hornHammer` (đập sừng vào vách) |
| chiêu | `destinyHorn` ("Sừng Định Mệnh": hạ đầu, sừng đỏ rực, gồng 2 s), `mazeLord` ("Chúa Tể Mê Cung": giậm chân, tường dịch chuyển), `destinyHornFinal` ("Sừng Định Mệnh · Tận Cùng") |
| bị đánh | `struckSide`, `struckThrough` (văng xuyên tường), `kneeDrop` (khuỵu), `hornCrack` (sừng nứt, fx.chip), `slumpKO` |

### 4.4 Ngưu Ma Vương (`NG.*`)
| nhóm | tên | ghi chú |
|---|---|---|
| tấn công | `staffSweep` (hit 0.44 'staff'), `staffSmash` (hit 0.52, đập xuống), `stomp` (bản thể), `hornRam` |
| thủ | `staffGuard`, `shrink` (thu nhỏ), `flyForm` (biến ruồi) |
| thị uy | `staffSpin` (xoay gậy một vòng, nghiêng đầu, cười khẩy; mây khói dưới chân), `staffTap3` (gõ gậy ba nhịp, mỗi nhịp một vết nứt) |
| chiêu | `seventyTwo` ("Bảy Mươi Hai Biến": gồng, khói cuộn, bóng nhân bản, tung bầy nhỏ), `faceSwap` ("Hoán Diện": hoá thành Minotaur), `mountainBreaker` ("Bạch Ngưu Phá Sơn": gậy phình to, ánh trắng, đập xuống) |
| bị đánh | `struckFlank`, `struckThrough`, `stuckStaff` (gậy kẹt giữa hai vách, giằng), `numbHand` (tay tê vì gậy nảy ngược) |

### 4.5 Tiện ích phản ứng (`lib/React.ts`)
`thrash(t, t0, {amp, freq, dur, legs: true})` → `{dx, dy, rot, legKick}`: giãy / đạp / quẫy thân dùng cho BẤT KỲ con nào bị trúng. Quy tắc: mọi `hit` event bắt buộc đi kèm một reaction move hoặc `thrash` ngay sau khung dừng hình (hitstop). `knockback(t, hit, dir, dist)` dùng lại từ `lib/Weight.tsx`.

---

## 5. Hệ thống đòn (mở rộng `lib/Impact.tsx`, tuỳ chọn)
- `HitKind` thêm: `'horn' | 'staff' | 'stomp' | 'venom' | 'steam'` (các loại cũ giữ nguyên).
  - **horn**: vết nứt toả tia + vòng bụi phẳng + mảnh đá nhỏ (nền đá). Âm: `hit_horn`.
  - **staff**: vệt quét cong như cung + tia lửa đá. Âm: `hit_staff`.
  - **stomp**: nứt nền + bụi cuộn + sóng xung kích thấp. Âm: `hit_stomp`.
  - **venom**: chớp xanh lục độc + vài giọt nhỏ (không máu). Âm: `hit_venom`.
  - **steam**: hơi nước trắng nổ + vòng áp lực. Âm: `steam_blast`.
- Giữ `hitstop` 0.07/0.11/0.16 s, `hitShake` 6/14/28 px, `impactPost` chỉ cho `power: 3`. Mọi trúng đòn: shake + một burst, tối đa 2 hiệu ứng mạnh.
- `hitCues(hits)` tự thêm `sub_thump` cho `power ≥ 2`.
- `FightHud` giữ tắt (`SHOW_HP=false`); `MoveCallout` chỉ dành cho chiêu đặc biệt (dùng trong `Special`).

---

## 6. Chiêu đặc biệt (lib/Special.tsx)
`<Special t at name side charge=2 dim=0.7 color release />` (đặt trong `over`):
1. 0–0.35 s: màn tối dần (`dim`), nền chuyển sang mờ + vignette; nhạc hạ nhỏ.
2. 0.35–1.25 s: **tên chiêu** hiện (chữ vàng, kiểu nét theo văn hoá: nét bút lông cho Trung Hoa, chữ khắc đá cho Hy Lạp), kèm tiếng `special_name`.
3. Gồng: `charge` giây (mặc định 2 s), con rối chuyển dáng gồng (`move.phase = anticipation`), hiệu ứng riêng (sừng đỏ rực, khói cuộn, nước/lửa tụ), nhạc dâng.
4. Tung: màn sáng lại, `Hit` power 3 tương ứng, `special_release`.
- `specialClock(t, at)` → `{phase: 'dim'|'name'|'charge'|'release'|'done', k}` để cảnh quyết định hành động trong từng pha.
- Không chồng `Shockwave` hoặc zoom blur lên cùng khung với `impactPost`.
- Mỗi hiệp có đúng một chiêu (chiêu cuối của vs02/vs03 có thể có thêm 2 s gồng).

## 7. Thị uy (lib/Taunt.ts)
Mỗi thị uy dài 5–8 s, hai cảnh máy tối đa (cùng hướng, ít cắt), mỗi con một kiểu **khác hẳn**:
| con | thị uy đặc trưng |
|---|---|
| Hydra | các đầu rít lệch nhịp, khói xanh lục cuộn, chồm lên rồi sụp xuống |
| Cửu Anh | chín đầu khóc ré như trẻ rồi gầm; lửa và nước phụt hai bên |
| Minotaur | giậm móng, cào đất, phun khói mũi, gầm trầm làm bụi rơi từ trần, đập sừng vào vách |
| Ngưu Ma Vương | xoay gậy, nghiêng đầu cười khẩy, gõ gậy ba nhịp (mỗi nhịp một vết nứt); bản thể: bóng đổ phủ cả bãi đá |
Hình rộng, góc thấp một lần ("hero"), vật cho thấy tầm vóc (chim bay, dơi, mây, bụi trên trần). Không cận mắt.

---

## 8. Hiệu ứng hợp bối cảnh (lib/FxBeast.tsx)
| FX | cho | ghi chú |
|---|---|---|
| `PoisonFog({x,y,k,f,w})` | Hydra | khói xanh lục độc, lan theo mặt nước, bị nước phun ép xuống |
| `HeadSmoke({x,y,k})` | Hydra | đầu đứt hoá khói đen, không máu |
| `Sprout({x,y,k})` | Hydra | hai nhánh mọc từ gốc cổ trong 0.5 s |
| `StumpScorch({x,y,k})` | Hydra | gốc cổ cháy đen, khép lại |
| `FireJet`, `WaterJet` | Cửu Anh | tái dùng `Combat` (`Geyser`, `Steam`, `Whirlpool`) với màu chu sa / xanh ngọc |
| `Sinkhole({x,y,k,f,r})` | vs02 | hố xoáy bùn nuốt đầu bất tử |
| `RockFall({k,x})` | vs02 | tảng đá đổ xuống miệng hố |
| `SteamBurst({x,y,k})` | vs02 | nổ hơi nước khi lửa gặp nước |
| `WallCrack({box,k})`, `Rubble({k,f})`, `DustRing` | vs03 | vách nứt, đá vụn, vòng bụi |
| `ScentTrail({pts,k})` | vs03 | vệt mùi vàng nhạt cho Minotaur truy vết |
| `SwarmSmall({k,f,n})` | vs03 | bầy ruồi, chuột, chim nhỏ (chiêu Bảy Mươi Hai Biến) |
| `CloudAura({k,f})` | vs03 | tường vân quanh chân Ngưu Ma Vương |
Quy tắc bối cảnh: mê cung → bụi đá, mảnh vỡ, nứt tường, tia lửa gậy chạm đá (KHÔNG mưa, sét); đầm lầy / sông → sóng nước, hơi, bọt, khói độc; không rải hạt chung chung.

---

## 9. Môi trường (env/) — luôn truyền `cam`
Quy ước z-plane giống vs01: trời −1100 · xa −850 · giữa −620/−650 · gần −400/−450 · dải đất −200 · HÀNH ĐỘNG 0 · FX gần +180..+260 · tiền cảnh +320..+360. Bao mọi mảnh bằng `Cull` và `visBox`. Tranh vẽ x −700..2620, y −600..1700.

### 9.1 `env/Lerna.tsx` + `env/HungShui.tsx` (vs02, ghép đôi)
- `ArenaBog({f, cam, mist, half:'both'|'lerna'|'hung'})`: hai nửa ghép, cầu gỗ mục ở giữa, khán đài đá tròn có họa tiết hai bên (`OrnateFrame origin`).
- Mảnh: `PlaneTree` (tiêu huyền cổ thụ), `LimestoneRocks`, `OliveFar`, `DoricBroken`, `LerGate` (cổng hang) ở nửa Lerna; `InkMountains`, `PinesBlack`, `CloudSwirl`, `BlackWater`, `BronzeTaotie` (góc khung) ở nửa Hung Thủy.
- Trạng thái sân: `mud` (0..1, bùn lún), `pit` (hố xoáy), `boulder` (tảng đá đổ), `steam` (hơi nước sau vụ nổ).

### 9.2 `env/Knossos.tsx` (vs03)
- `MazeBack({f, cam, state, breakK, walls?})`, `state: 'intact' | 'cracked' | 'collapsed'`.
- Mảnh: `MinoanColumns` (đỏ, thon dần xuống dưới), `PlasterWall({cracks, fresco})` (thạch cao, tranh tường bò và xoắn ốc), `LightWell` (giếng trời, tia nắng), `HornsOfConsecration`, `LabrysFrieze`, `GearWalls` (cơ quan Daedalus, bánh răng đá), `Rubble`, `AegeanSky`, `CloudGathering` (mây Ngưu Ma Vương, tường vân Trung Hoa).
- **Tường dịch chuyển** (hiệp 4): `walls: [{id, x0, x1, k}]` điều khiển được, kèm tiếng `gear_grind`; mỗi vách có `cracks` (0..1) để hiện nứt dần.
- **Sập** (hiệp 5): `breakK 0..1` → vách vỡ lan thành dãy, bụi đá, ánh trời lọt vào; sau `breakK=1` nền là `AegeanSky` + `CloudGathering`.
- Họa tiết: hai bên khung `origin='minoan'` / `origin='chinese'` ghép giữa (`OrnateFrame side='mix'` mở rộng).

### 9.3 `env/FireMountain.tsx` (cho #006)
Hỏa Diệm Sơn: núi đá đỏ cháy, đất nứt, tường vân Trung Hoa; thầy trò Đường Tăng (rối nhỏ) dừng ở chân núi.

---

## 10. Vết thương (mở rộng `lib/Wounds.tsx`)
- Thêm `side`: `'hy' | 'nine' | 'mino' | 'nguu'`. Dùng `woundsAt(side, shotId, t, hitT)` như cũ; `shotId` = **số hàng trong bảng kịch bản**.
- Trường mới (0..1): `stumpBurn` (Hydra), `headsLost: number`, `scaleLoss`, `scorch`, `poison` (Cửu Anh), `scarShoulder`, `hornChip` (Minotaur), `bruise`, `staffDent` (Ngưu: giáp lõm).
- Bản sao Minotaur dùng `CLEAN` cố định.
- Sự kiện (xem bản đồ cảnh):
  - vs02: 14 Hydra mất đầu; 22 Cửu Anh `poison + scaleLoss`; 31 Hydra `stumpBurn` (nhiều lần); 40 Cửu Anh `scaleLoss + scorch + tear`; 48 Hydra mất đầu bất tử (`headsLost`); 55–57 cả hai mệt (`bruise`).
  - vs03: 22 Minotaur `scarShoulder` (xuất hiện ở khung trúng đá văng, bền suốt trận); 13 Ngưu `bruise` ở sườn; 39 Ngưu `staffDent`; 49 Minotaur vết xước bị đập trúng (`fresh`); 56 Minotaur `hornChip`.
- Bài học: vết thương không máu: vết cào, vảy mất, cháy xém, rách vây, sừng nứt; cộng dồn qua các hiệp; mọi vết có `fresh` toả sáng 0.6 s sau khi trúng.

---

## 11. Giao diện game
- **Chọn nhân vật ngẫu nhiên** (`lib/SelectScreen.tsx`): lưới 12 ô (Hydra, Cửu Anh, Minotaur, Ngưu Ma Vương, Griffin, Đại Bằng, Kraken, Thuồng luồng, Phượng hoàng, Kỳ lân, Thao Thiết, Cerberus; một ô "?" khoá), con trỏ chạy ngẫu nhiên có tiếng `ui_tick`, dừng ở hai ô (khoá P1 trượt từ trái, P2 từ phải), `vs_slam`. Thiết kế riêng, không chép game nào.
- **Thẻ chỉ số** (`TwoCards`): 6 dòng chỉ số mỗi con, dòng ĐIỂM YẾU, ô VẬT PHẨM; hiện lần lượt, ≤ 6 s mỗi màn. Ba chỉ số dùng chung với vs01 (sức mạnh, tốc độ/cơ động, phòng thủ); thêm theo con: HỒI PHỤC, TRÍ KHÔN, SÂN NHÀ (Minotaur), BIẾN HÓA (Ngưu), LỬA+NƯỚC (Cửu Anh). Ghi chú bắt buộc: "Điểm số do series quy ước".
- **Thẻ hiệp** (`RoundTitle`) thêm `icon: 'swamp' | 'maze'`; **bảng tỉ số** (`Scoreboard`) thêm `labels`/`portraits` (tên và chân dung mỗi con) và `bump` ở nhịp chốt hiệp. Không thanh máu.
- **Verdict**: tái dùng `Verdict` với `winner` và `score` theo từng tập; không có thanh máu.
- `HeadCount` (Hydra, số đầu ở góc) là bộ đếm sự kiện game, không phải thanh máu; chấp nhận được và nên dùng.

---

## 12. Âm thanh (eleven.py sfx; mỗi file chỉ tạo 1 lần)
Tiếng đòn dùng chuỗi `PUNCH` (bass +6 dB @90 Hz, compressor, limiter), không làm dịu; tiếng nền và UI làm dịu như thường.
- **vs02**: `hit_bite`, `hit_venom`, `hit_heavy`, `water_jet`, `fire_whoosh`, `steam_blast`, `mud_suck`, `rock_crash`, `head_vanish_puff`, `regrow_squelch`, `hydra_hiss`, `poison_fog_loop`, `child_wail` (tiếng khóc trẻ con, làm méo nhẹ), `bass_roar`, `ui_tick`, `ui_lock`, `vs_slam`, `crowd_roar`, `special_name`, `special_charge`, `special_release`.
- **vs03**: `hit_horn`, `hit_staff`, `hit_stomp`, `stomp_giant`, `wall_crack`, `wall_collapse`, `rubble_fall`, `gear_grind`, `hoof_scrape`, `bull_snort`, `mist_poof`, `insect_buzz`, `staff_whoosh`, `horn_crack`, `bull_roar_low`, `crowd_roar`, cộng `sub_thump` (ffmpeg sine 110→45 Hz, 0.7 s) đã có.
- **Nhạc**: mỗi tập một bản nền (vs02: trầm, dây và trống nước; vs03: trống và đàn tỳ bà pha kèn Hy Lạp, mỗi bên một âm sắc theo nguồn gốc), hạ nhỏ khi có `Special`.
- Short #003–#006: SFX theo nghịch lý ở móc câu (xì, trầm; tiếng khóc trẻ con #004; hai sừng chạm nhau #005; tiếng gầm cắt ngang #006).
- Giọng: Nhật Phong; viết lời dài hơn ước lượng ~25–30% (bài học). Chỉ tạo giọng cho câu mới.

---

## 13. Camera và cắt cảnh (ít cắt, nặng nhẹ rõ)
Dùng `lib/Shots.ts` và `vcam`; cảnh đánh ưu tiên **một máy chạy dài**:
- Thế trận / thị uy: `lowHero` (góc thấp), `orbit` chậm; cảnh rộng có vật cho thấy tầm vóc (chim, dơi, mây, bụi).
- Đòn: giữ cảnh, dùng `hitstop` + `withShake`, không cắt sang góc khác để "tăng lực".
- Chiêu: `crashZoom` một lần lúc tung, không chồng zoom blur với `impactPost`.
- Ngưu hiện bản thể (vs03, hiệp 6): `lowHero` + `crane` lên, bóng đổ phủ khung; mây tụ.
- Hạn chế: cận mắt 1 lần/tập; không POV; ít `threeBeat`.
- `speedRamp` cho khoảnh khắc lớn (đòn quyết định, KO).

---

## Quy tắc hướng phun (áp dụng cho MỌI quái vật)
- Đòn phun (lửa, nước, độc, hơi) luôn đi **dọc trục của đầu**: đầu phải quay về hướng mục tiêu rồi mới phun. Không giữ đầu thẳng ngang trong khi tia phun lệch hướng, và không để tia phun thẳng đơ.
- Mỗi đầu tự tính góc ngắm: `aim(đầu, mục_tiêu)`. Với quái nhiều đầu (Hydra, Cửu Anh), các đầu xòe ra theo hình quạt, mỗi đầu một góc, cùng nhắm vào một điểm.
- Tia phun là các dải thon có đường cong chữ S, bắt đầu từ giữa hai hàm (vị trí tính theo độ há miệng), không bắt đầu từ mõm.
- Trong Remotion: tham số `aimAt: [x, y]` cho nhân vật; góc đầu `headAngle = atan2(...)` và tia phun dùng cùng góc đó (`fx.fire`/`fx.jet` lấy `eastPoint/hydraPoint(pose, 'mouth')` cộng hướng đầu).

## 14. Hiệu năng và kiểm tra
- Không dùng `#sketch` / `feDisplacementMap` cho viền rối (bị chê mờ, đứt; làm Studio chậm). Làm chất tay bằng nét nhấn vẽ sẵn trong hình và ít cụm vân. Không nét rung kiểu vẽ lại (boil).
- Chỉ mount hiệu ứng nặng khi đang bật (`k > 0`); `Afterimage`, `ZoomBlur`, `MotionSmear` chỉ trong vài khung.
- `npx tsc -p .` sạch; stills: `./stills.sh out/x.png EVS02S{n}:{khung}` và `EVS03S{n}:{khung}`; xem PNG 1920×1080 (contact sheet 640×360 chỉ bắt lỗi thô).
- So pixel #001, #002, vs01 sau mỗi lần sửa file dùng chung.
- Kiểm cuối mỗi hiệp: thị uy khác nhau? có chiêu (tối màn, tên, gồng, tung)? mỗi đòn có phản ứng? có thanh máu lọt vào không? tỉ số đúng? hành động nằm trên y ≈ 900? họa tiết và màu đúng nguồn gốc con đó?

## 15. Thứ tự dựng (chia việc theo file, như vs01)
1. **Lib dùng chung** (một người): `MovesBeast.ts`, `Special.tsx`, `Taunt.ts`, `React.ts`, `FxBeast.tsx`, mở rộng `Impact.tsx` (kind mới), `Wounds.tsx`, `Ornament.tsx` (`origin`), `VersusHud.tsx` (tỉ số, nhãn), `SelectScreen.tsx`; ghi API vào `docs/vs02-vs03-lib-api.md` (bản thật thay cho tài liệu này).
2. **Nhân vật**: `Hydra`, `NineHead` (vs02) và `Minotaur`, `BullKing` (vs03); mỗi con kiểm một khung rộng và một khung cận, cả thế đứng chính diện lẫn thế đánh.
3. **Môi trường**: `Lerna`/`HungShui`, `Knossos`, `FireMountain`.
4. **Short** #003–#006 (ngắn, dùng lại nhân vật và nền).
5. **Cảnh** theo hiệp: một người một hiệp, file riêng (`Round1.tsx` … `Round6.tsx`, `Open.tsx`, `Verdict.tsx`); xong thì `git pull`, commit, `git push`.
6. **Duyệt trong Studio** trước khi render; render từng phần bằng `--frame-range` và ghép ffmpeg `-f concat -c copy`.
7. Ghi bài học vào `docs/KINH-NGHIEM.md` khi xong từng tập.
