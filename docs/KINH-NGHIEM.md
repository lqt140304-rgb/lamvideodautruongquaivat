# Kinh nghiệm dựng video

## #001 Rồng châu Âu (2026-11-29, bản SVG)
- Giọng VieNeu "Hải Đăng" đọc nhanh: 9 cảnh chỉ ra ~64 s giọng, tổng 67,9 s, dưới khung 80–110 s. Tập sau viết lời đọc dài hơn khoảng 25–30% (~1.250 ký tự) nếu muốn đủ 80 s.
- Render: Python sinh SVG → `resvg-py` → PIL ghép nền giấy da (vẽ sẵn 1 lần) → pipe PNG vào ffmpeg. ~2.000 khung mất ~13 phút.
- Font hệ thống Times New Roman / Arial đủ dấu tiếng Việt và chữ Hy Lạp, không cần tải thêm font.
- Phụ đề: chia câu ≤60 ký tự, dòng ≤32 ký tự ở cỡ 52 px → tối đa 2 dòng.
- Số điểm đặt bên phải thanh, không đặt trong thanh (thanh 9/10 sẽ đè lên chữ).
- Vẽ lửa sau vật bị phun lửa, nếu không lửa bị che mất.
- Chưa có nhạc nền: bỏ file vào `assets/music/` thì `src/build.py` tự trộn ở -22 dB.

## #002 Rồng phương Đông (2026-11-30, Remotion 2.5D)
- Pipeline theo tập: `src/epNNN/{index.ts,timing.json,assets.json,audio.ts}`, âm thanh ở `public/epNNN/{vo,sfx,sfx_raw,music}`; `Short.tsx` có `makeShort(ep)`, Root đăng ký `ShortNNN` + `ENNNSn` (ep001 giữ thêm tên cũ `S1..S10`). `eleven.py` / `timing_v2.py` nhận `--ep 002`; lời đọc lấy ở cột cuối bảng kịch bản. Sau refactor, stills ep001 so từng pixel với ảnh chụp trước khi sửa: giống hệt.
- Giọng Nhật Phong (eleven_v3) đọc nhanh hơn ước lượng 14,5 ký tự/giây: kịch bản #002 (~1.000 ký tự) chỉ ra 65,9 s, dưới khung 75–90 s. Muốn đủ 75 s cần thêm ~15% lời (~150 ký tự), không độn im lặng.
- `eleven.py sfx` giờ tự lưu bản gốc vào `sfx_raw/` và tạo bản dịu ở `sfx/` (ffmpeg `treble=g=-7:f=5000,lowpass=f=10000`); trong mix vẫn nhân SFX_GAIN 0.6.
- Vignette / chớp sáng / chữ chú thích phải nằm NGOÀI `Stage` (dùng `Shot` trong ep002/scenes/Part1.tsx): đặt trong Stage chúng xoay theo camera, lộ khung chữ nhật nghiêng khi rx/ry lớn.
- `camAt` cần ít nhất 2 khoá (interpolate báo lỗi với 1 khoá).
- Mờ chiều sâu: đặt CSS blur ở div con bên trong Plane (không đặt lên div có translateZ). Haze dùng feColorMatrix nên chỉ ám màu phần đã vẽ, vùng trong suốt vẫn trong. Một still 2.5D render ~3–4 s.
- Rồng phương Đông có khớp: dựng thân bằng cách tích phân góc hướng (heading) theo chiều dài nên đốt không bao giờ rời ở dáng khó (coil, fallen); thân căn giữa theo trọng tâm để trộn dáng (`mixE`) không bị nhảy. Trộn swim→coil chậm sẽ ra dáng nửa vời xấu: cho trộn nhanh (~0,25 s) và che bằng rung camera.
- Áo long bào: bản đầu (tấm áo phẳng) nhìn như áo phông có rắn. Phải là hoàng đế ngồi ngai nhìn chính diện: áo dài chấm đất, tay áo rộng có cổ tay móng ngựa, cổ tròn, vạt sóng biển + núi sọc chéo, rồng chính diện cuộn trên ngực có 5 móng rõ, mây, nếp vải + vệt bóng lụa. Rồng chính diện cần sừng phân nhánh to, bờm nhọn, mắt lồi, mõm dài + nanh, không thì ra mặt mèo.
- Thẻ chỉ số: điểm 10/10 dài hơn 9/10, thanh rút còn 260 px khi có điểm 10 (ep001 giữ 300 px). Tên dài hơn 13 ký tự dùng cỡ 56.
- Short có móc câu: `hook: true` để cảnh 1 không mờ dần từ đen, khung 0 đã có hành động.

## #002 v3 (2026-11-30: 9 con vật, Con Rồng cháu Tiên, camera 2.5D mạnh hơn)
- Phụ đề chia theo số ký tự lệch >1 s khi lời đọc là chuỗi câu ngắn ("Sừng hươu. Đầu lạc đà. ..."): giọng nghỉ ở dấu chấm. `timing_v2.py` giờ dò khoảng lặng bằng ffmpeg `silencedetect` (-35 dB, 0,18 s) và dời mỗi ranh giới phụ đề về cuối khoảng lặng gần nhất (cho các tập ≠ 001; 001 giữ nguyên cách cũ để không đổi bản đã duyệt). Nhịp cảnh đọc `beat(subs, i)` nên tự khớp giọng.
- Mỗi con vật một nhịp riêng: dùng chính mỗi câu phụ đề làm mốc (beat i+1), sáng bộ phận + bóng con vật to + chữ tên nhỏ ngoài Stage (y 1450, trên phụ đề).
- Bóng con vật phải là hình đặc có gradient vàng + viền mực + mắt phát sáng, và vẽ cả con (lạc đà đủ bướu + chân, đại bàng sải cánh + vuốt) — nét vẽ mảnh chỉ có đầu/bàn chân thì không ai nhận ra. Bóng ở bộ phận thấp (bụng, vảy, vuốt, chân) phải đặt cao hơn (~330 px) để thân rồng không che.
- Bay xuyên lớp (dolly-through): đặt lớp ở z > 0 và đẩy cam.z sao cho z lớp + cam.z > 1200 thì lớp ra sau camera. Không đặt mây che giữa khung: để mây ở mép trên/dưới, khi phóng to chúng tự trôi ra ngoài khung; mây giữa khung làm trắng/xám cả màn hình vài khung hình.
- Whip pan: blur CSS lên lớp bọc ngoài Stage (Shot `whip`) trong ~0,25 s + khoá camera dịch x nhanh; blur bọc ngoài không làm hỏng 3D vì Stage đã chiếu xong bên trong.
- ry ±12° không lộ mép khi mọi lớp vẽ rộng (x -700..1780, y -900..2500); bầu trời SeaSky cũ chỉ tới y=1900 nên phải nới.
- Đám đông 60 em bé: dùng hình nhẹ (`Kid`, không filter) thay cho rig Human có filter silhouette.
- Heredoc Python dài có `'''` hoặc template literal JS đôi khi làm Git Bash báo "unexpected EOF": ghi script ra file trong scratchpad rồi chạy.
- Âm SFX #002 hạ 15%: `sfxGain` riêng mỗi tập trong `Episode` (ep002 = 0,51), mặc định vẫn 0,6 nên #001 không đổi.

## #VS01 Rồng châu Âu vs Rồng phương Đông (2026-11-30/12-01, 16:9, 8:36)
- 16:9 không phá #001/#002: `Plane` lấy kích thước từ `useVideoConfig()` (viewBox mặc định = cỡ composition), `camAt(..., size)` thêm tham số `[1920,1080]`, `Episode.width/height`, Root dùng `ep.id.toUpperCase()` cho id (`ShortVS01`, `EVS01S{n}`; thư mục public vẫn `epvs01`). Kiểm bằng so pixel stills trước/sau (giống hệt).
- Phụ đề ngang: đáy khung (bottom 44), cỡ 46, lề 260 → giữ hành động trên y ≈ 900. Lỗi hay gặp nhất khi duyệt là đầu/đuôi/thẻ chạm vùng phụ đề lúc camera đẩy vào.
- Giọng Nhật Phong vẫn đọc nhanh (245,8 s cho ~4.000 ký tự). Đủ 8 phút bằng cách kéo dài cảnh không lời ×1,2 (`SILENT_STRETCH` trong `timing_v2.py`, đọc "(không lời, N s)" ở cột Hình; thẻ hiệp 2 s giữ nguyên), không độn im lặng.
- Video dài: mỗi phần một file cảnh xuất `SCENES` + `CUES` (SFX đặt cạnh cảnh, cùng mốc `beat(subs,i)` với hình) → 6 subagent dựng song song không đụng file nhau; lib dùng chung dựng trước bởi 1 agent, có file API ghi chú cho người dựng cảnh.
- Người dùng muốn hình khớp từng câu lời đọc: mọi nhịp có lời lấy từ `beat(subs,i)`, không đặt giờ cứng.
- Phong cách vs01 bật qua prop (mặc định tắt để #001/#002 không đổi): viền nét đứt vẽ tay (`#sketch`), `detail`, `wounds` cộng dồn theo hiệp (`woundsAt`), bộ động tác riêng cho từng đòn/thủ/trúng đòn/chiêu (`lib/Moves.ts`), hoa văn Tây (knotwork, rune) / Đông (vân mây, sóng, hồi văn, trống đồng) trên khung và kiến trúc.
- Cull (bỏ vật ngoài khung) giảm ~19% node SVG nhưng thời gian 1 still gần như không đổi (chủ yếu là khởi động Chrome); lợi chủ yếu khi tua trong Studio.
- Chớp trúng đòn phủ trắng cả con rối trông xấu: giảm còn ~0,35. Duyệt bằng contact sheet 640×360 chỉ bắt lỗi thô; lỗi tinh (phản chiếu mắt, vuốt sượt xích mộc) phải xem still 1920×1080.
- Subagent duyệt ở mức "low" hay dừng sớm sau vài sửa: giao rõ "kiểm hết cảnh X–Y, báo khi xong" và nối tiếp bằng SendMessage.
- Render bản cuối theo từng phần (`--frame-range` trên ShortVS01) rồi ghép ffmpeg; không quay màn hình Studio (rớt khung, lệch tiếng).

## #VS01 v2 (2026-11-30/12-01: đấu trường, đòn nặng, 9:28)
- Người dùng chê bản đầu: mở đầu dài, rồng phương Đông thẳng đơ ngửa trời, đòn không lực, dưới nước không hiểu đang làm gì, cắt cảnh và cận mắt quá nhiều. Tiêu chí đã ghi vào CLAUDE.md.
- Bỏ cảnh mà không lệch số file giọng: "(BỎ)" ở cột hình; thêm cảnh: nối cuối bảng + "[chèn sau N]" (timing_v2 sắp lại). Phụ đề tách sai chỗ không có khoảng lặng: `SUB_T0` trong timing_v2.
- Đòn nặng = dừng hình + rung + 1 hiệu ứng theo loại đòn + tiếng đòn PUNCH (không SOFTEN) + sub_thump tổng hợp bằng ffmpeg. Thanh máu bị bỏ theo ý người dùng.
- Ảnh "trước" để so pixel có thể bị lỗi vẽ ngẫu nhiên: luôn so với `out/base/` gốc và chụp lại 2 lần trước khi kết luận có thay đổi.
- Studio giật chủ yếu do React dev-mode trên 4–9 nghìn node SVG mỗi khung, không phải filter. Mây `Puff` (~54 node/đám) là thủ phạm lớn nhất; memo hình mây theo toạ độ cục bộ nâng S73 từ 10 lên ~16 fps. Render bản cuối không bị ảnh hưởng.
- Render vs01 (17.048 khung): mặc định Chrome vẽ bằng CPU (~1,3 s/khung, ~4 giờ). `--gl=angle` dùng card RTX 3050: ~0,13 s/khung, cả video ~37 phút, hình giống hệt (chỉ lệch khử răng cưa). Chạy 2 tiến trình song song CHẬM hơn (card 6 GB đầy bộ nhớ) → render 1 tiến trình.
- Từng phần: `h264-mkv` + `pcm-16` (tiếng không nén) rồi ghép `-c:v copy`, nén AAC một lần → chỗ nối không hở tiếng. Tiếng trộn chạm 0 dB ở đòn nặng → khi nén thêm `alimiter=limit=0.79` (đỉnh -1,4 dB, độ to trung bình không đổi). Script: `spike-remotion/render_vs01.sh`.
- Nâng cấp Remotion 4.0.300 → 4.0.547 (2026-11-30): `npx remotion upgrade` lỗi trên Windows (spawn npm ENOENT) → `npm install --save-exact` từng gói. tsc sạch, `<Audio>` cũ vẫn chạy. 14 ảnh so pixel: chỉ lệch khử răng cưa chữ/mép (Chrome 134 → 158). Tiếng 30 s đầu: độ to y hệt, lệch < 0,35 ms. Render 1.000 khung: 108 s → 95 s. Độ dài 3 tập không đổi.

## Phân tích video tham khảo (2026-12-01)
Hai video: short hoạt hình "tên trộm chỉ dịch đồ đạc" (9:16, 58 s, 2.5D) và phim tốt nghiệp "Bụi đời vườn chuối" (16:9, 5:13, 2D vẽ tay). Chỉ xem hình (ảnh ghép khung), chưa nghe tiếng.
- Kịch bản short giữ người xem: giả thuyết vô lý → leo thang 3–4 bậc → lật kèo cuối. Hình minh hoạ đúng từng câu (như `beat(subs,i)`). Phụ đề 1–2 từ, to, giữa màn (kênh mình để đáy; nếu thử thì làm cờ tuỳ chọn).
- Cả hai đều cho thấy chiều sâu bằng **phối cảnh vẽ trong hình**: mỗi góc máy một tấm nền riêng, sàn chạy về điểm tụ, đồ đạc vẽ nghiêng có mặt bên/mặt trên. Họ cắt sang tấm vẽ khác chứ không xoay máy. Mình xếp lớp đứng theo `z` (`Stage`/`Plane`) → mặt đất là dải đứng, nhìn như sân khấu rối.
- So với họ, hình mình: nhân vật nhỏ trong khung (rồng vs01 ~20–25% bề ngang), màu tối xám nâu, viền tối dày, nền thưa và lặp (#002 dùng cùng khung rồng ngang + tia sáng ~9 câu liền), mọi lớp nét như nhau.
- Mình hơn ở giao diện game, hiệu ứng theo bối cảnh, hoa văn và bản sắc Việt.
- Nên thử (cờ tuỳ chọn, không đổi #001/#002):
  - Sàn nằm ngang: `Plane` xoay `rotateX` ~75–85°, vẽ hoa văn sàn (đá lát, vết nứt, bóng đổ) cho CSS 3D tự kéo về điểm tụ. Rồng vẫn đứng trên sàn nên không phạm luật ±15°.
  - Khoảnh khắc lớn đẩy máy để nhân vật chiếm ≥50% khung. Cảnh tối có một nguồn sáng ấm duy nhất, giảm viền tối.
  - Tiền cảnh làm khung: lớp `z` âm tối màu ở mép (đá nhọn, mây, lá), dùng `blur`/`haze` có sẵn.
  - Cảnh cận đồ vật thay lời (ngọc rơi, vảy rụng, vết cào) 1–2 s, hợp luật "sự kiện có nguyên nhân thấy được".
  - Kịch bản màu cho cả tập: tông đổi theo diễn biến (bên thắng/thua, hối hận, chiến thắng), không chỉ theo địa hình. Thời tiết là cảm xúc.
  - Cảnh toàn mở đầu mỗi hiệp cho thấy cả đấu trường và tầm vóc, rồi mới vào cận.
  - Góc khó (nhìn từ trên xuống, ngã nằm) vẽ hình rối riêng như 6 góc phượng hoàng, không cố xoay rối cũ.
- Không theo: diễn xuất vẽ tay (rút ngắn phối cảnh, đổi hình liên tục) và 3D thật (three.js/Blender: phải thêm gói npm, mất chất cắt giấy, render nặng).
- Cổng giống torii ở vs01 đã tìm ra: `Gate` trong `epvs01/scenes/Round3.tsx` (cảnh 40, 41, 50). vs01 đã duyệt nên chỉ ghi lại, không sửa; tập sau tránh dáng này.
- Sàn `rotateX`: `Plane` (`lib/Stage.tsx`) chưa có prop xoay; muốn thử phải thêm prop `rx` tuỳ chọn trước.

## #VS02 (2026-11-30/12-01: kịch bản, âm thanh, rối phượng hoàng)
- Ý tưởng "bất tử đấu bất tử": luật mọc cổ phải chốt từ đầu (xé thì mọc hai, lửa đốt thì không mọc) và có một bảng số đầu duy nhất; người đọc thử bắt lỗi số cổ mâu thuẫn ngay ở bản thiết kế đầu.
- Kịch bản bản đầu chỉ ~6,9 phút: thêm 13 pha đánh bằng "[chèn sau N]" (chèn nối tiếp được, ví dụ 71 chèn sau 70), không kéo giãn cảnh cũ. Giọng thật ngắn hơn ước lượng (247 s so với 280 s): tổng 8:11.
- `eleven.py vo` trước gửi chuỗi rỗng lên ElevenLabs với cảnh không lời; nay bỏ qua cảnh không có lời.
- Tiếng động dùng chung (menu, cồng, đòn đánh) chép từ `public/epvs01/sfx/` sang tập mới thay vì tạo lại: rẻ hơn và giữ cùng chất tiếng.
- Rối phượng hoàng: người dùng chê bản đầu "hiền, như con gà" (đầu tròn, mỏ tam giác, chân que) và viền `sketch` "mờ, đứt". Sửa: đầu chim ưng góc cạnh, cổ dày có bờm, thân to, chân giáp lông vuốt đen đứng trước sau, nét mực liền cho từng mảnh. Bắt đầu nhân vật mới từ dáng uy nghiêm và nét liền ngay bản đầu.
- Ảnh mẫu 6 góc tạo bằng ChatGPT (người dùng tự tạo) rất hợp làm khuôn cho rối cắt giấy; dùng prompt có "flat cut-paper puppet, visible joint pins", ghi thông số rút từ ảnh vào thiết kế.
- Đánh giá độ nét bằng still `--scale=2`; ảnh crop phóng to từ bảng nhỏ luôn trông mờ.
- `pixguard.sh check`: so 10 khung #001/#002/vs01 với `out/base/` sau mỗi lần sửa file dùng chung.
- Hiệu ứng sáng anime: dùng radial gradient cho quầng và khói, dùng gradient dọc cho dải lửa và chỉ giữ hình lửa theo nhịp hai frame. Đo `FxDemo` bật/tắt trên cùng khung và cùng Chromium đã khởi động để tách chi phí hiệu ứng khỏi thời gian khởi động.
- Dựng cú chạm của Phượng Hoàng trong `SignatureDemo`: xác định điểm chạm từ khớp rối, giữ ba frame tranh in rồi mới bung chớp màu, vòng ép xuống mặt đất và mảnh vỡ. Lớp sương của `Plane` nhận màu hex để tạo ma trận SVG đúng.

## Tạo hình nhân vật SVG theo bảng nhân vật nhiều góc (2026-12-01, Hydra / Cửu Anh / Minotaur / Ngưu Ma Vương)
- **Đừng chép tranh có dáng động và có bối cảnh.** Ảnh tham khảo xoay 3/4, tay giơ gậy, có núi và mây khiến nhiều bộ phận bị che, rất khó vẽ đúng (Ngưu Ma Vương vòng 1–2 hỏng vì thế). Nhờ ChatGPT tạo **bảng nhân vật nhiều góc trên nền xám trơn** (cạnh, trước, sau, cận đầu, vật phẩm) rồi vẽ từng góc: dễ hơn và dựng khớp được. Prompt mẫu: `docs/ref/` (ảnh mẫu) và đoạn "phong cách chung + tranh chính + bảng nhân vật" cho từng con.
- Quy trình vẽ một góc: cắt ảnh mẫu → phủ lưới toạ độ → dò toạ độ → vẽ SVG theo toạ độ nguồn → xuất PNG → **so cạnh nhau với mẫu** (hoặc phủ mẫu 45% để căn). Một vòng vài chục phút; cần 3–6 vòng cho mỗi con.
- **Cổ, chân, đuôi là khối thon liền** (ribbon theo đường cong, bề rộng đổi dần), không phải nét bút dày đầu tròn: nét bút dày luôn lộ mép ở khớp. Gốc cổ giấu SAU thân hoặc chuyển màu mờ dần vào thân; KHÔNG đặt viền cứng ở chỗ nối, KHÔNG dùng hình tròn dán che khớp. Bỏ viền mép ở chỗ nối nhìn liền hơn nhiều.
- **Thứ tự lớp trước/sau**: chân xa → thân → cổ xa → cổ gần → chân gần; mỗi đầu vẽ ngay sau cổ của nó; phần xa tối hơn. Khối cơ, vảy, bóng PHẢI cắt trong từng bộ phận (`clipPath`), không dùng nền mờ đục nửa trong suốt (nhìn xuyên, lòi ra ngoài).
- Nhiều đầu (Hydra, Cửu Anh): đầu xanh/vàng phải **nhỏ vừa phải, gai góc, mắt đỏ**; đầu to dễ chồng nhau và trông ngáo. Giãn cổ để đếm được từng đầu.
- **Tia phun đi dọc trục đầu**, bắt đầu từ giữa hai hàm; mỗi đầu quay về mục tiêu (hàm `aim`). Đầu thẳng ngang mà tia lệch là lỗi người dùng chê.
- Lông Minotaur/Ngưu Ma Vương vẽ bằng nét tóc ngắn theo hướng (`fur.py`); **lông không được dính vào mõm**: mõm là khối da có nếp, lông chỉ ở gáy. Khối cơ vẽ có hình riêng, làm mềm và cắt trong chi, không tăng độ đậm (thành vết bẩn).
- **Mõm bò phải nhô dài, chúc xuống**, mũi phình, vòng mũi treo từ lỗ mũi, hàm dưới bản lề há rộng. Làm sọ thành hình nêm dài; quả cầu sọ + mõm ngắn trông như hai vật rời.
- Hạn chế còn lại: mẫu AI có cơ bắp, vảy từng chiếc và bờm lọn lớn; SVG viết bằng mã mới đạt ~60–70%. Vảy lặp, bờm đen trên nền đen, lọn bờm dạng dải gãy khúc là điểm yếu chung.
- Giao việc cho phiên con: giao theo con/góc, nói rõ luật khớp nối và lớp, buộc xem PNG kết quả. Giới hạn 5 giờ API có thể cắt giữa chừng (2 trong 3 phiên con dừng); luôn lưu từng vòng ra file nên không mất việc.
- **Chuẩn hình dạng rối của repo (đối chiếu 2026-12-01)**: SVG vẽ bằng mã Python bên ngoài (nét lông, `feDisplacementMap`, nhiều `feGaussianBlur`) chỉ dùng làm TỜ DUYỆT HÌNH/mẫu. Rối thật phải theo `chars/Phoenix.tsx`: file TSX, toạ độ cục bộ, mảnh phẳng có màu từ bảng màu hằng, viền riêng từng mảnh (`OLW`/`ILW`), tham số dáng (`Pose`, `kind`), `Rig` `ink="solid"`. Tờ duyệt càng dày chi tiết càng khó đổi thành rối: nên duyệt hình khối và màu trên tờ rồi dựng rối phẳng ngay, đừng đẩy chi tiết lông/vảy vào rối.
- SVG radialGradient mặc định theo khung bao của hình: hình sao/chữ thập lệch tâm thì có cánh bị tắt sáng sớm. Dùng `gradientUnits="userSpaceOnUse"` đặt tâm ở giữa chữ thập. Khói phát sáng: tâm gradient màu trắng mờ trên nền tối trông như lỗ xám, nên để tâm cùng màu khói.

## Phân tích video tham khảo: series TikTok "WHAT IF.." (2026-12-01)
Truyện kinh dị dân gian Việt (Ma Da, thầy pháp, người nón lá), 9:16, 3:50, 24 fps, 3D tô kiểu hoạt hình. Chỉ xem hình (58 khung), chưa nghe kỹ tiếng; không lưu khung hình lên repo.
- Cảnh tối vẫn đọc được: nền đêm mưa xanh đen, chủ thể luôn có một nguồn sáng (nến, gương, vòng phép) hoặc viền sáng màu riêng (Ma Da viền xanh ngọc khi hoá mạnh). Áp dụng: `Rim` trong `lib/Depth.tsx`, mỗi quái vật một màu viền khi gồng hoặc hoá mạnh.
- Phụ đề Việt to, Anh nhỏ ngay dưới, nằm ở 1/4 dưới màn; từ khoá tô đỏ ("giờ là MỘT!", "Chín—"). Áp dụng được: tô màu 1–2 từ khoá mỗi câu quan trọng, làm cờ tuỳ chọn ở phụ đề. Phụ đề tiếng Anh là đổi định hướng kênh: chưa làm khi người dùng chưa quyết.
- Đếm nhịp tạo căng thẳng ("Một… Hai… Ba… Chín—", câu cuối bị cắt ngang). Hợp với Hydra mọc cổ ở vs02.
- Mở bằng vòng quay chọn ngẫu nhiên vài giây ("VÒNG QUAY SINH TỬ") → "PHẦN TRƯỚC" tóm tắt → thẻ thương hiệu → vào truyện. Menu chọn đấu thủ của Đấu trường có thể rút ngắn theo kiểu này.
- Chia nhiều phần, kết bằng móc treo (người lạ xuất hiện, chum dán bùa). Nếu đánh TikTok/Shorts có thể cắt vs thành phần, nhưng 9:16 phải dựng lại bố cục.
- Hô tên chiêu kèm vòng phép ("Thiên la địa võng!") trùng hướng `MoveName` trong `lib/Anime.tsx`.
- Đề tài ma quỷ dân gian Việt có người xem: gợi ý nội dung cho tập sau, cần người dùng duyệt.
- Không theo: 3D thật (cần thêm gói, mất chất cắt giấy).
- **Cách kể chuyện** (đọc phụ đề mỗi 2 s):
  - Thở phào rồi lật kèo khoảng 30–40 s một lần, 5 lần trong 3:50: "đã về" → "không về một mình"; bà đồng phong ấn → "vòng ấn tự mở" → hai hồn "giờ là MỘT!"; kính chiếu yêu bị nuốt → bà đồng gục; cao nhân xuất hiện; cuối: "có kẻ đã đến trước cơn mưa".
  - Ngôi "bạn": người xem là nạn nhân nên mỗi lần lật kèo là chuyện của chính họ.
  - Đồng hồ bằng lời: Ma Da đếm "Hai… Ba…" rồi "Một… Tám…", "Chín—" bị cắt ngang. Căng mà không cần thanh máu.
  - Phép có luật và đồ vật cụ thể (ba hồn bảy vía, hình nhân thế mạng, kính chiếu yêu, Thiên la địa võng, chum dán bùa); mỗi chiêu có cách chống, mỗi lần thua có lý do.
  - Sức mạnh qua môi trường: mưa dừng trước vành nón; lưới "co lại một nấc" mỗi bước. Không nói thẳng "rất mạnh".
  - Câu 2–6 chữ, ngắt bằng "…", cảm thán ở đòn ("Ấn!", "bà đồng gục!"); khoảng lặng không chữ trước và sau khoảnh khắc lớn; thoại để dành tới cuối để giới thiệu nhân vật mới.
- **Áp vào kênh:** mỗi hiệp vs có ít nhất một lần đổi thế trước khi chốt tỉ số; đếm bằng lời cho Hydra mọc cổ hoặc phượng hoàng tái sinh; nói luật sớm rồi trả công ở hiệp sau; tả sức mạnh qua môi trường; lời đọc đoạn đánh câu ngắn; đặt cảnh không lời ngay trước chiêu đặc biệt; cuối vs hé lộ cặp sau; Short hồ sơ có thể dùng ngôi "bạn".

## Nâng cấp rối sprite góc ngang (Minotaur và Ngưu Ma Vương)

- Chốt đích bàn chân theo đường đất trước, rồi giải hông/gối bằng IK hai đoạn khi thân hạ hoặc dồn về trước. Kiểm cả toạ độ và độ nghiêng bàn chân giữa các khung lấy mẫu, vì bảng dáng tĩnh dễ bỏ sót trượt chân.
- Bảng thử biên độ cho từng khớp kiểm phần bo có che mép nối ở hai đầu. Bảng bóng đen kiểm tay, vũ khí và đuôi hoặc áo choàng có đọc được qua đường viền trong ba nhịp chính.
- Với PNG đặt bằng SVG `<image>`, ảnh tĩnh Remotion có thể chụp trước khi PNG giải mã xong. Dùng `useDelayRender` để chờ các nguồn PNG xuất hiện trong cảnh. Kiểm cả giữa cú bổ và góc sau lưng khi xuất bảng.
- Khi `pixguard` báo `DIFF`, chụp khung đó từ `Root.tsx` trước bản sửa bằng cùng môi trường local. Giữ nguyên baseline nếu sai khác đã có trước bản sửa.

## Phân tích video tham khảo: truyện bí ẩn "ngôi nhà kính" kiểu Roblox (2026-12-01)
TikTok 9:16, 2:44, đồ hoạ Roblox đơn giản, kể ngôi thứ nhất "tôi". Chỉ xem hình (82 khung, 2 s một khung), chưa nghe tiếng; không lưu khung hình lên repo.
- Hình xấu vẫn hút: nội dung giữ chân nhờ câu chuyện bí ẩn, không nhờ đồ hoạ. Nâng hình là việc thứ yếu so với kịch bản.
- Tiền đề là một nghịch lý nói được trong 1 câu: nhà bằng kính, nhìn xuyên mọi thứ, vậy mà vẫn giấu một bí mật. Khung 0 đã có "hợp đồng" và "luật ở đây".
- Gieo manh mối rồi trả: bố cấm cầu thang, phòng kho, lớp sơn trắng, tường mờ → ~1:40 (60%) lộ tầng hầm, người bị xích mười năm, hàng nghìn khay cơm. Sau đó là hệ quả và cảnh cuối.
- Phụ đề 1–2 chữ mỗi lần, rất to, giữa màn, từ khoá tô đỏ ("tái mặt", "phòng kho", "hàng nghìn", "chết trân"). Khác kiểu phụ đề cả câu ở đáy của kênh.
- Cắt khoảng 2 s một lần nhưng cùng bối cảnh, cùng nhân vật, nên không mệt mắt.
- Video dài 2:44 vẫn ổn vì luôn có câu hỏi chưa trả lời. Độ dài không phải vấn đề nếu có câu hỏi treo.
- **Áp vào kênh:** short phân tích có thể khoác khung "quy tắc sống sót" (mỗi quy tắc lộ một năng lực); gieo một chi tiết lạ ở đầu và trả ở cuối; thử phụ đề từng cụm to giữa màn làm cờ tuỳ chọn.

## Bài học 2026-12-01 (video tham khảo "20 repo dựng video" và góp ý âm thanh)
- **Bộ đếm luôn hiện trên màn** ("05/20") giữ người xem tới hết vì biết còn bao nhiêu. Áp vào vs: chữ nhỏ "HIỆP x/6" ở góc trên suốt trận (từ vs04).
- **Kêu gọi lưu video** ở cuối: lượt lưu là tín hiệu mạnh với TikTok. vs04 thêm cảnh 65 "Lưu lại" (chèn sau 60).
- Công cụ trong video đó: Remotion, FFmpeg, Mediabunny đã có; GSAP/Anime/Motion, three.js/R3F, Rive/Lottie, Howler, Satori không cần hoặc trái luật (cài npm mới, 3D).
- **Tiếng động to lấn giọng** (người dùng chê vs01): không có hạ tiếng khi có lời; chuỗi PUNCH còn tăng trầm và bù âm lượng. Từ vs04 bật `duck` (tiếng động + nhạc tự hạ khi có lời, `voiceK` trong `Short.tsx`). Chưa đo bằng render: khi được duyệt render tiếng, nghe lại một đoạn có đòn đánh chồng lời.
- Người dùng bỏ: cắt vs thành clip ngắn, đổi kiểu phụ đề.

## VFX bám rối biến hình vs04 (2026-12-01)

- Đặt dấu phát sáng và hơi thở trong nhóm khớp chứa mảnh rối để dấu chạy cùng vai, cánh tay hay đầu khi đổi pose. Dùng viền tối rồi đến lõi sáng để nét còn đọc được trên lông nhạt.
- Kiểm tờ mẫu ở góc cạnh, trước và sau, rồi chụp lại trên nền cảnh ở các nhịp sừng, mắt, lớp phủ và hiện hình. Chừa mép trên cho sừng khi rối tăng tỉ lệ quanh chân.

## vs04 — Bài thử vật ở cảnh 39 (2026-12-01)

- Khi một rối nhấc hoặc quật rối kia, đặt tâm xoay ở điểm nắm và giải vị trí thân bị nhấc từ điểm đó. Tách tay gần của bên vật ra một lớp để cánh tay nằm trước đối thủ còn thân và tay xa nằm sau.
- Kiểm lại góc sát đất bằng still cuối cú quật. Lớp vách sát máy có thể che đầu bên bị đè dù hình còn nằm trong khung chiếu.

## vs04 — Ánh sáng mê cung và tường vỡ (2026-12-01)

- Muốn có không khí thì tối cả cảnh bằng MỘT nhóm `mix-blend-mode: multiply`, rồi vẽ vũng sáng trong chính nhóm đó. Rẻ hơn filter. `multiply` chỉ ăn trong cùng `Plane`, và một `<g clipPath>` bọc ngoài sẽ cô lập nó: đặt `clipPath` ngay trên nhóm multiply.
- `<rect {...{x, y, w, h}}>` không báo lỗi TypeScript nhưng không vẽ gì. Thấy nền bỗng phẳng thì kiểm thuộc tính trước.
- Vật phải xuyên qua thì tách hai nửa trước/sau nhân vật. Chỉ vẽ sau lưng thì luôn thành lướt ngang. Sau cú vỡ bỏ hẳn nửa trước: mảng sót lại che mất trận đánh.
- Nằm trên đống đá: nâng cả hai rối theo cao độ đống, kẹp giữa hai lớp đá; đặt đá chỉ ở sau thì vẫn lơ lửng.

## vs04 chia 2 phần: từ mở đầu tới dựng (2026-12-01/02)
**Quy trình đã chạy được**
- Video tham khảo: `ffmpeg` ghép ảnh khung (`fps=1/2…1/8`, `tile`) để xem hình; muốn hiểu cách kể chuyện thì cắt riêng dải phụ đề mỗi 2 s kèm mốc giờ (`crop` + `drawtext pts`) rồi đọc như kịch bản. Ảnh cắt từ video người khác chỉ để ở `docs/ref-frames/` (đã chặn khỏi repo).
- Tập dài: dàn ý (mỗi hiệp: diễn biến, đổi thế, hậu quả trên sân) → người dùng duyệt → kịch bản đủ hàng → ước lượng thời lượng → tạo giọng → `timing_v2` → dựng. Phần 1 kết đúng ở cảnh mở đầu (Ngưu bị kẹp và cười), nên mở đầu vừa là móc câu vừa là móc treo sang phần 2.
- Ước lượng: đo tốc độ đọc thật từ file giọng cũ (vs04: 15,5 ký tự/s); kiểm công thức bằng một tập đã có timing (ước 9,2 phút, thật 9,54) rồi mới tin số. Kết quả: phần 1 7:58, phần 2 7:36; thêm CTA và màn hình kết thúc 10 s thành 8:17 và 8:00.
- Thiếu thời lượng thì thêm pha đánh mới có đổi thế, hoặc đoạn "xem chậm" kiểu bình luận thể thao trước khi chốt hiệp (cảnh mới, không kéo giãn cảnh cũ).
- Chèn hàng bằng script thì dựng lại bảng tham chiếu cuối file theo TÊN cảnh; cộng dồn số hai lần làm lệch hết (đã gặp). Sau khi chèn, kiểm lại câu dùng lại giọng có khớp chữ và có file.
- Mở đầu dùng lại trong tập: tách `ColdOpenAt({f, captions})` + `COLD_OPEN_ROWS` (cửa sổ giây cho từng câu); mỗi cảnh phát cửa sổ của nó kéo theo độ dài giọng. Giọng thật dài hơn lời viết tay nên hành động chậm còn 0,5–0,8 lần. So pixel `MoDau04` trước/sau khi tách: không đổi.

**Lỗi đã gặp khi dựng**
- Dùng lại cảnh cũ cần `beat(subs, 2)` mà hàng mới chỉ có 2 câu: hai mốc trùng nhau, `vcam` báo "inputRange must be strictly monotonically increasing". Đưa mốc giả tăng dần cho cảnh cũ, hoặc dựng cảnh mới.
- `PaperTear`/`PaperPierce` BỌC cả cảnh làm children, không phải lớp `fx`; và chỉ hiện quanh khung trúng đòn.
- Lượt dựng đầu rất dễ thành hàng loạt cảnh cùng một góc ngang. Khi giao việc phải ghi góc máy cho từng cảnh (thấp, qua vai, từ trên cao, sau lưng, bên kia bức tường) và kiểm bằng bảng still cả tập.
- Rối khổng lồ phải to hẳn so với đối thủ (đầu sát trần), không chỉ ghi trong lời; hai rối không được đè lên nhau khi đòn chạm.
- Vật cầm tay (côn) lấy toạ độ từ khớp tay thật của rối (`nguuRigGeom(...).staffGrip`, `nguuFrontGeom(...).nearInFrame/farInFrame`, `minoGripPoint`), đổi sang toạ độ cảnh theo `translate/rotate/scale` của `Put` hoặc `spinAt`; đặt toạ độ bằng tay thì côn rời tay.
- Mảnh đá vỡ là khối có mặt sáng, mặt tối (`Block` trong `Breach.tsx`), không phải mảnh ngũ giác phẳng: nhìn như giấy vụn.
- Cảnh toàn cảnh phải nhận ra mà không cần lời: mê cung dùng dáng kinh điển (vòng tròn đồng tâm kiểu Crete nhìn chéo từ trên, `MazeAerial.tsx`), không chỉ là hoa văn dưới sàn.
- Cổng phương Đông hay phương Tây đều tránh dáng hai cột đỏ + xà ngang (ra torii); cổng Minoan là trụ đá, cửa tối, sừng thánh trên mái.

**Làm việc với nhiều phiên**
- Hai bên cùng sửa một file docs thì `git pull` dễ xung đột: gộp giữ cả hai phía, chạy `tsc`, commit bản gộp. Pull trước khi sửa docs.
- Tin nhắn từ phiên cha chỉ tới phiên con khi lượt của phiên con kết thúc; muốn chen ngang thì người dùng gõ thẳng vào phiên con. Vì vậy brief giao việc phải đủ chi tiết ngay từ đầu (góc máy, hiệu ứng, cách kiểm).
- Phiên con chỉ dùng được model ngang hoặc rẻ hơn phiên cha.
- Ngày 2026-12-02 thư mục `C:\Program Files\Git` biến mất nên Git Bash và lệnh `git` trong PowerShell không chạy; tạm dùng git của GitHub Desktop: `C:\Users\Admin\AppData\Local\GitHubDesktop\app-3.6.7\resources\app\git\cmd\git.exe`. Cài lại Git cho Windows để `stills.sh`, `pixguard.sh` chạy lại.

**TikTok**
- Quảng cáo vs01 bản ngang 9:28 (khoảng 2k lượt xem): xem 2 s 45,1%, xem 6 s 20,1%, xem hết 0,1%, thích 17,7%. Nội dung được thích nhưng bản ngang dài và khung đầu là thẻ chữ thì bị lướt. TikTok cần bản dọc ngắn, khung đầu có hành động, chữ hỏi to, kết bằng móc treo (`TikTokVS04` dựng từ `MoDau04`).
- Bài học dựng bản dọc (2026-12-02): v1 dùng nguyên lời Phần 1 bị chê đơ vì nhịp kể chậm và nhiều điểm nghỉ; v2 mở bằng cảnh đánh nhau lấy từ cảnh vs04a (dùng `PARTS` của `epvs04a/audio`, chạy cảnh theo cửa sổ giây của chính nó), lời bình luận một hơi, bỏ thẻ `[short pause]`/`[long pause]`, kết bằng kêu gọi THEO DÕI KÊNH thay vì link. Tiếng động và nhạc dùng lại của vs04a, không tạo mới. Tên giọng kiểu MiniMax không gọi được trên Vibi: dùng mã giọng.
