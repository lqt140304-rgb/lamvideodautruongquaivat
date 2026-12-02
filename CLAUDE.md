# Hồ sơ sinh vật — video quái vật huyền thoại (tiếng Việt)

Kênh video về sinh vật huyền thoại:
- Tập lẻ khổ dọc 9:16: #001 rồng châu Âu, #002 rồng phương Đông.
- Chuỗi đối đầu "ĐẤU TRƯỜNG QUÁI VẬT" khổ ngang 16:9, 8–9+ phút. vs01 là rồng châu Âu vs rồng phương Đông (đã duyệt). vs02 là Hydra vs phượng hoàng (TẠM GÁC từ 2026-12-01, đã dựng dở; Hydra dùng lại rối của Short #003).
- Việc ưu tiên (người dùng chốt 2026-12-01): làm xong 2 trận đối đầu, KHÔNG làm 3 short giới thiệu: vs04 Minotaur vs Ngưu Ma Vương TRƯỚC (rối đã có), rồi vs03 Hydra vs Cửu Anh. Kịch bản đề xuất phải sửa theo góp ý mới (bỏ thẻ chỉ số, lời đọc tự nhiên có từ nối, lật kèo) và được duyệt lại trước khi tạo giọng. vs04: kịch bản đã sửa và DUYỆT 2026-12-01 (Ngưu Ma Vương thắng), giọng đã tạo (`epvs04`, id `vs04`); thêm biến hình kiểu anime chiến đấu cảnh 66–73 (đã duyệt, 9:40, xem `docs/de-xuat-vs03-vs04/BIEN-HINH-vs04.md`). Short Skinwalker tạm dừng. Xem `docs/de-xuat-vs03-vs04/README.md`.

Người dùng viết tiếng Việt: trả lời bằng tiếng Việt.

## Luật cứng
- KHÔNG chạy `remotion render`, cả video lẫn chỉ tiếng, khi người dùng chưa duyệt.
  - Render luôn thêm `--gl=angle` (dùng card đồ hoạ: nhanh ~10 lần so với mặc định, hình giống hệt).
  - Người dùng tự xem trong Studio: `cd D:\lamvideoquaivat\spike-remotion; npx remotion studio src/index.ts`
  - Khi đã duyệt, render từng phần bằng `--frame-range`, rồi ghép bằng ffmpeg `-f concat -c copy`. Không quay màn hình Studio.
- KHÔNG đọc hay in `D:\lamvideoquaivat\.env` (khoá ElevenLabs). `src/eleven.py` tự đọc file này.
- Tập đã duyệt không được đổi: #001 (Short001 = 2828 khung), #002 (Short002 = 2747 khung).
  - Mọi kiểu mới phải là tuỳ chọn bật thêm (prop / cờ), mặc định giữ nguyên.
  - Sửa file dùng chung xong thì so pixel với ảnh gốc ở `spike-remotion/out/base/` (chụp bằng 4.0.547): chạy `bash pixguard.sh check` trong spike-remotion (10 khung của #001, #002, vs01; báo `DIFF` thì dừng lại xem). `pixguard.sh base` chỉ chụp ảnh gốc còn thiếu, không ghi đè. Ảnh cũ của 4.0.300 nằm ở `out/base_4.0.300/`.
- Không tạo lại giọng đọc đã có; giọng mới chỉ tạo cho câu mới. Tiếng động và nhạc: mỗi file chỉ tạo 1 lần.
  - Các lệnh này đều bỏ qua file đã tồn tại.
- Không cài thêm npm ngoài các gói đã có: `remotion`, `@remotion/cli`, `@remotion/noise`, `@remotion/transitions`, đều bản 4.0.547 (nâng cấp từ 4.0.300 ngày 2026-11-30).
  - Muốn nâng cấp tiếp: làm trên nhánh riêng. Trên Windows `npx remotion upgrade` lỗi (spawn npm ENOENT), nên dùng `npm install --save-exact` cho TẤT CẢ gói `@remotion/*` cùng một bản.
  - Trước và sau khi nâng cấp phải so ảnh chụp #001, #002 và vs01, so tiếng một đoạn và đo thời gian render.
  - KHÔNG lên Remotion 5 khi chưa kiểm tra (tự premount, buffering mặc định…).
  - `<Audio>` từ 'remotion' vẫn chạy ở 4.0.547; không đổi sang `@remotion/media` khi chưa thử.
- Git repo, nhánh `main`, remote `origin` = https://github.com/lqt140304-rgb/lamvideodautruongquaivat (CÔNG KHAI: không bao giờ đưa khoá, `.env` hay thông tin riêng tư lên). `.gitignore` đã loại `.env`, `node_modules`, `out/`, `sfx_raw/`, `docs/ref-frames/` (ảnh cắt từ video người khác: chỉ để trên máy).
  - 2 tài khoản Claude dùng chung repo này làm kho luật + dữ liệu chung: BẮT ĐẦU phiên bằng `git pull`, KẾT THÚC mỗi phần việc bằng commit + `git push`. Chia việc theo file; bị xung đột thì merge, không ghi đè phần của bên kia.
  - Commit sau mỗi phần việc xong, message ngắn bằng tiếng Việt không dấu hoặc tiếng Anh. Không `reset --hard`, không `stash`, không viết lại lịch sử.
- Chạy Python với `PYTHONIOENCODING=utf-8`.

## Quy trình một tập
0. Dàn ý trước, kịch bản sau: viết dàn ý (mỗi hiệp: diễn biến, các lần đổi thế, hậu quả để lại trên sân, thời lượng), người dùng duyệt rồi mới viết đủ hàng. Tập dài có thể chia phần, mỗi phần một id riêng (ví dụ `vs04a`, `vs04b`), phần trước kết bằng móc treo.
1. Kịch bản `KICH-BAN-<id>-*.md`: bảng `| số | tên | hình | lời đọc |`. Số hàng = số thứ tự file giọng (`vo/NN.mp3`); cảnh không lời không có file giọng nhưng vẫn giữ số.
   - Cảnh không lời ghi "(không lời, N s)". vs01 và vs02 kéo dài cảnh này ×1,2 (`SILENT_STRETCH` trong `timing_v2.py`); thẻ hiệp 2 s giữ nguyên.
   - Cảnh bỏ: cột hình bắt đầu bằng "(BỎ)". Giữ hàng để số không lệch.
   - Cảnh thêm sau: nối cuối bảng, ghi "[chèn sau N]" để sắp vào đúng chỗ.
   - Số hàng PHẢI liền mạch 1, 2, 3…: `eleven.py` và `timing_v2.py` đánh số theo VỊ TRÍ hàng, không đọc cột số. Nhảy số (ví dụ 65 → 69) làm file giọng và timing lệch.
   - Khi giọng đã tạo: chỉ thêm hàng ở cuối bảng hoặc ngay trước một hàng không lời, để số các file giọng cũ không đổi.
   - Ước lượng thời lượng trước khi tạo giọng: Nhật Phong đọc khoảng 15,5 ký tự/giây; cảnh không lời ×1,2; tổng thật thường dài hơn ước lượng thô khoảng 4%. Thiếu thì thêm pha đánh mới hoặc đoạn xem chậm, không kéo giãn cảnh cũ.
   - Tập mới: thêm id vào `SCRIPTS` của cả `eleven.py` lẫn `timing_v2.py`, và vào `SILENT_STRETCH` nếu là tập đối đầu. Câu giữ nguyên chữ của tập cũ thì chép file giọng cũ sang đúng số hàng mới, không tạo lại.
2. `python src/eleven.py --ep <id> vo|sfx|music`: tạo giọng đọc ElevenLabs (Nhật Phong, mã `6adFm46eyy74snVn6YrT`), tiếng động, nhạc.
   - Hạn mức tài khoản có hạn (131.000 credit; khoảng 110 câu của vs04a và vs04b dùng gần hết). Trước lô lớn, ước số ký tự cần tạo. Hết hạn mức thì lệnh dừng với lỗi `quota_exceeded`: ghi lại các hàng còn thiếu và lệnh chạy lại vào `DUNG-<id>.md`.
   - Hết hạn mức ElevenLabs thì dùng Vibi (cùng `eleven_v3`, kho credit riêng): thêm `VIBI_API_KEY=...` vào `.env` (khoá hiện ở vibi.pro/docs; người dùng tự thêm, không in ra). `python src/eleven.py vibi "Nhật Phong"` in số credit và mã giọng Vibi biết; `python src/eleven.py --vibi --ep <id> vo <VOICE_ID> [hàng…]` tạo giọng qua Vibi (bất đồng bộ, tự chờ). Chưa thử với khoá thật: thử 3–5 hàng, nghe so với giọng đã có trước khi tạo cả tập.
   - File giọng từ hàng 100 trở đi tên 3 chữ số (`116.mp3`); `timing_v2` đọc đúng.
   - Tiếng động thường được làm dịu (SOFTEN). Tiếng đòn đánh vs01 dùng chuỗi PUNCH (bảng `FILTERS`).
  - Tiếng động và nhạc KHÔNG được lấn giọng đọc (người dùng: vs01 bị chê tiếng động to, lấn giọng). Từ vs04 bật `duck` trong `ep<id>/index.ts` (gợi ý `duck: 0.35`): tiếng động và nhạc tự hạ khi có lời (`voiceK` trong `Short.tsx`). Tập cũ không bật, giữ nguyên.
3. `python src/timing_v2.py --ep <id>`: sinh `spike-remotion/src/ep<id>/timing.json`, phụ đề khớp khoảng lặng, và `assets.json`.
4. Remotion trong `spike-remotion/src`:
   - `ep<id>/{index.ts, audio.ts, scenes/*.tsx}`. Mỗi file cảnh xuất `SCENES` và `CUES`.
   - `Root.tsx` đăng ký `Short<ID>` và `E<ID>S<n>`.
5. Kiểm tra:
   - `npx tsc -p .`
   - Ảnh chụp: `./stills.sh out/x.png EVS01S15:30 EVS01S15:120` (bash, trong spike-remotion). Mở PNG ra xem.
   - Cảnh có đòn: chụp ĐÚNG khung trúng đòn và khoảng 0,3 s sau; ảnh giữa cảnh không thấy vết rách giấy, khựng hình, đá văng.
   - Bảng still cả tập (mỗi cảnh một ảnh) để soát góc máy: nhiều cảnh liền nhau cùng một góc là lỗi "nhìn ngang mãi".

## Phong cách
- Con rối cắt giấy có khớp.
  - vs01: một viền mực ngoài, nét đứt vẽ tay (`ink="sketch"`) và `detail`. Giữ nguyên vì đã duyệt.
  - Từ vs02: nét mực LIỀN, sắc cho TỪNG mảnh (`ink="solid"` + `stroke` riêng mỗi mảnh: lông, vảy, mỏ, mắt, chân), không nét đứt. Người dùng chê viền `sketch` trông mờ và đứt khi rối thu nhỏ. Kiểm độ nét bằng still `--scale=2`, không nhìn ảnh crop phóng to.
  - Nhân vật mới làm tờ mẫu nhiều góc trước (ảnh mẫu ở `docs/ref/`, ví dụ `vs02-phuong-hoang-6-goc.webp`), rồi mới chuyển sang rối.
  - Tờ mẫu là BẢNG NHÂN VẬT NỀN XÁM TRƠN (cạnh, trước, sau, cận đầu, vật phẩm), KHÔNG phải tranh có bối cảnh hay dáng động: dáng động bị che nhiều bộ phận, rất khó vẽ đúng.
  - Khớp nối (cổ, vai, hông) phải liền: gốc cổ giấu sau thân hoặc chuyển màu mờ, không viền cứng, không hình tròn dán che khớp. Thứ tự lớp đúng, phần xa tối hơn. Đòn phun (lửa, nước, độc) đi dọc trục đầu, đầu quay về mục tiêu.
- Không dây treo, không máu. Vết thương: vết cào, vảy mất, cháy xém, rách màng cánh, cộng dồn qua các hiệp.
- 2.5D: `Stage` / `Plane` và camera `camAt` / `vcam`. Lớp rối phẳng không xoay quá ±15°; dùng góc nhìn trước / sau / trên / dưới.
- Mọi nhịp có lời lấy mốc từ `beat(subs, i)`, không đặt giờ cứng. Hình phải khớp từng câu.
- Phụ đề ở đáy. Giữ hành động trên y ≈ 900 (16:9) hoặc y ≈ 1450 (9:16).
- Đòn đánh dùng `lib/Impact.tsx`:
  - dừng hình, rung màn hình, hiệu ứng riêng theo loại đòn, tiếng đòn có tiếng trầm (không thanh máu, xem Tiêu chí);
  - có lực cả tiếng lẫn hình nhưng KHÔNG rối: mỗi lúc một hành động chính, tối đa 2 hiệu ứng mạnh, hiệu ứng hợp bối cảnh.
- Ngoại lệ, chỉ cho SHORT MỚI (từ short Skinwalker, 2026-12-01): mượn BỐ CỤC và CÁCH SẮP XẾP của manga (chia khung to nhỏ, tiền cảnh che khung, góc máy phối cảnh mạnh, thứ tự lộ chi tiết, đường tập trung, chữ tượng thanh), hình vẫn là rối cắt giấy nét mực liền như vs02 (không đổi nét sang manga), vẽ bằng code để nhân vật đồng bộ. KHÔNG dùng tranh ChatGPT làm lớp cảnh (đã thử: ảnh lệch nhau, khó coi). Tập đã duyệt và chuỗi đối đầu vẫn giữ rối cắt giấy. Xem `docs/de-xuat-skinwalker/`.
- Dàn dựng mượn từ anime (từ vs02). Giữ nét rối cắt giấy, KHÔNG đổi sang nét vẽ anime:
  - chiêu đặc biệt: gồng (tối màn, đường tốc độ toả ra từ nhân vật, hào quang màu nhân vật) → chữ tên chiêu lớn đập ngang màn kèm dấu triện và tiếng hô → tung chiêu;
  - khung va chạm kiểu tranh in: 2–3 khung giản màu thành nét mực, cho đòn quyết định, tối đa 1 lần mỗi hiệp;
  - cận mắt loé sáng trước đòn lớn, tối đa 1 lần mỗi hiệp và tối đa 3 lần cả tập (tính gộp cả cận mắt thường);
  - màn biến hình cho khoảnh khắc lớn nhất tập (ví dụ phượng hoàng tái sinh), có nhạc riêng;
  - đường tốc độ nhẹ khi bổ nhào, không phủ kín màn;
  - tính cách thể hiện qua dáng diễn và lời dẫn, nhân vật không nói;
  - các hiệu ứng này tính vào hạn mức 2 hiệu ứng mạnh; khung gồng và khung va chạm không trùng khung hình;
  - thư viện `lib/Anime.tsx` (`ChargeFrame`, `MoveName`, `moveNameCues`, `printFrame`, `EyeFlash`), xem mẫu ở composition `AnimeDemo` và kế hoạch vs02.
- Rồng phương Đông (vs01: `chars/EastDragonVS.ts`) luôn uốn chữ S hoặc vòng xoắn, đầu nhìn thẳng về đối thủ. Không bao giờ thẳng đơ, ngửa mặt lên trời.
- Hoa văn trên khung và kiến trúc (`lib/Ornament.tsx`): phương Tây là knotwork, rune; phương Đông là vân mây, sóng, hồi văn, trống đồng. Không dùng cổng torii Nhật (hai cột đỏ + xà ngang + khoảng trống giữa cột là ra torii; tam quan cần gian bên xây kín, mái đặt trên tường).
- Dấu ấn "Giấy và Mực" của kênh (`lib/PaperInk.tsx`, từ vs04, người dùng rất thích): đòn chém, quật, bổ để lại VẾT RÁCH GIẤY chạy đúng quỹ đạo đầu vũ khí (`PaperTear` from/via/to, `sweep` = số khung của nhát vung); đòn húc, đâm thủng giấy tại đầu sừng (`PaperPierce`, đặt tâm lỗ trước đầu sừng để không che mặt); thắng hiệp đóng `ArenaSeal`. Dùng cho cả động tác thường (vết mảnh) lẫn chiêu (vết to). Đo toạ độ đầu vũ khí trên still, không đoán. Vẫn tính vào hạn mức 2 hiệu ứng mạnh. Xem `PaperInkDemo`.
- Không vẽ vật ngoài khung (`lib/Cull.tsx`).

## Tiêu chí người dùng đặt ra (chuỗi đối đầu)
- Khung "ĐẤU TRƯỜNG QUÁI VẬT": hai quái vật được chọn ngẫu nhiên, có menu chọn nhân vật kiểu game đối kháng (tự thiết kế, không chép game nào).
- Mở đầu ngắn: vào trận đánh trong khoảng 1 phút. KHÔNG màn so sánh thẻ chỉ số (người dùng bỏ 2026-12-01, thấy dài dòng; vs01 đã duyệt giữ nguyên). Điểm yếu, vật phẩm hiện bằng nhãn game nhỏ đúng lúc dùng trong trận.
- Mỗi hiệp có:
  - đoạn thị uy: gầm gừ, mỗi con một kiểu riêng;
  - chiêu đặc biệt màu mè: tối màn, hiện tên chiêu, gồng chiêu rồi mới tung.
- Đòn đánh rõ nhịp: chuẩn bị → ra đòn → trúng → phản ứng. Bên trúng đòn PHẢI phản ứng: giãy, đạp chân, quẫy thân, kể cả trong góc nhìn chủ quan.
- Mọi sự kiện phải có nguyên nhân thấy được. Ví dụ: ngọc rơi vì bị đối thủ đánh trúng tay, không tự nhiên rơi.
- Hai quái vật phải trông hùng vĩ, dáng thần thú uy nghiêm, không hiền, không ngáo (đầu góc cạnh, thân to, cổ và chân khoẻ):
  - dáng to, viền sáng, góc máy thấp ở khoảnh khắc lớn;
  - có vật cho thấy tầm vóc (mây, chim, mặt đất xa bên dưới);
  - chuyển động nặng.
- Góc chính diện và sau lưng phải ra đúng hình khối của loài: thân rồng dài uốn lượn, các cổ Hydra tách lớp đủ để đếm, cánh và đuôi phượng hoàng xoè. Không cụt, không ngáo.
- KHÔNG thanh máu (`SHOW_HP = false` trong `lib/Impact.tsx`). Giữ bảng tỉ số giữa các hiệp.
- Hạn chế cắt cảnh liên tục, vì gây mệt mắt. Cận cảnh mắt chỉ thỉnh thoảng, không lạm dụng. Góc nhìn chủ quan (POV) dễ chán: dùng ít.
- Hiệu ứng hợp bối cảnh, không rải lung tung. Trên trời: gió, mây rách. Mặt đất: bụi, đá vỡ, nứt đất. Dưới nước: vòng áp lực, bong bóng. Bão: mưa, sét, hơi nước.
- Lời đọc kiểu BÌNH LUẬN TRẬN ĐẤU (người dùng 2026-12-01): bình luận viên dẫn cảm xúc người xem: lặng trước cú lớn rồi bùng, cảm thán đúng lúc ("Trúng rồi!", "Khoan đã…"), câu ngắn ở pha đánh, không hét mọi câu. Nhạc cũng dẫn cảm xúc: mỗi cue gắn một cảm xúc và bước ngoặt (rình rập, hả hê, tinh quái, hồi hộp, tuyệt vọng, lật kèo, cao trào), không chỉ theo bối cảnh.
- Độ dài: tập đối đầu 8–9+ phút (vs01 khoảng 9:28 đã được duyệt). Muốn dài thêm thì thêm pha đánh hay, không kéo giãn cảnh có sẵn.
- Studio giật không có nghĩa video render ra giật. Vẫn tối ưu để xem thử mượt: ít node, filter nhẹ, không vẽ vật ngoài khung.

## Tài liệu chi tiết
- `docs/BAN-GIAO-2026-12-02.md`: bàn giao hiện trạng vs04a/vs04b, việc còn lại theo thứ tự, cách chạy, bẫy đã gặp. ĐỌC ĐẦU TIÊN khi nhận việc vs04.
- `docs/KINH-NGHIEM.md`: bài học từng tập. Đọc trước khi làm, và ghi thêm bài học khi xong.
- `docs/CAM-NANG-HINH-ANH-SVG.md`: cẩm nang hình ảnh. Đọc mục "Checklist nhanh" trước khi dựng cảnh (sàn phối cảnh, bóng chân, cỡ chủ thể, hạn mức cắt, kịch bản màu). Ngưỡng trong đó đang thử ở tập mới (từ 2026-12-01), chưa phải luật cứng: so kết quả rồi ghi vào KINH-NGHIEM.
- `docs/de-xuat-vs03-vs04/`: đề xuất cặp 2 và cặp 3 (kịch bản, kiểu hook, đặc tả thư viện, bản đồ cảnh); chỉ là đặc tả, đánh số lại khi duyệt.
- `docs/superpowers/specs/*`, `docs/superpowers/plans/*`: thiết kế và kế hoạch từng tập (vs02: `2026-11-30-vs02-hydra-vs-phuong-hoang*`).
- `docs/ref/`: ảnh mẫu nhân vật tự tạo (đưa lên repo được). Khác `docs/ref-frames/` (ảnh cắt từ video người khác, chỉ để trên máy).
- `docs/CACH-LAM-ROI-SPRITE.md`: rối sprite (PNG vẽ tay + khớp bằng code), quy tắc khớp cầu, danh sách rối và việc còn mở.
- `docs/vs01-v2-design.md`: bản làm lại vs01 theo góp ý người dùng (đấu trường, menu chọn, đòn nặng, cảnh thêm 72–79).
- `docs/vs01-lib-api.md`: API thư viện dùng chung (East v2, Impact v2, Moves, Wounds, Ornament, VShot…).
- `MASTER-PROMPT.md`: định hướng chung của kênh.
