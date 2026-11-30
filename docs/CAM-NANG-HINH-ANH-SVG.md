# Cẩm nang hình ảnh SVG · Hồ sơ sinh vật & Đấu trường Quái vật

Tổng hợp ngày 01-12-2026. Dùng để chọn góc máy, dựng cảnh và duyệt hình trong Remotion cho Short 9:16, trận đấu 16:9 và đoạn kể truyền thuyết.

**Ưu tiên theo thứ tự:** nền có phối cảnh và bóng tiếp xúc → diễn xuất và điểm nhìn rõ → ánh sáng, tiền cảnh và hoa văn → hiệu ứng mạnh ở các nhịp quyết định.

Dùng ở bước 4 (dựng cảnh) và bước 5 (kiểm tra) của "Quy trình một tập" trong CLAUDE.md. Luật trong CLAUDE.md luôn thắng cẩm nang này.

## Checklist nhanh cho người dựng cảnh

Đọc phần này trước. Các phần sau là tài liệu tham khảo. Ngưỡng dưới đây là mức khởi đầu. Phần anime (`lib/Anime.tsx`) và bối cảnh vs02 (`env/Greece.tsx`) đã dựng; sàn phối cảnh, ánh sáng cục bộ và bối cảnh 2D nhìn như 3D chưa đo. Chỉnh lại sau mỗi bài thử và ghi kết quả vào `docs/KINH-NGHIEM.md`.

- **Không đổi tập đã duyệt.** Mọi kiểu mới (sàn phối cảnh, sắc độ, ánh sáng cục bộ, nét) là prop hoặc cờ, mặc định tắt. Sửa file dùng chung xong thì chạy `bash pixguard.sh check` (so với `spike-remotion/out/base/`) như CLAUDE.md quy định.
- **Hạn mức cắt.** Người dùng ghét cắt liên tục. Mỗi cảnh quay trung bình ≥ 3–4 s trong tập đối đầu. Ưu tiên di máy trong cùng cảnh (tiến, lùi, bám) hơn là cắt. Các kiểu cắt ở mục 6 dùng cho nhịp lớn, không rải đều.
- **Cỡ chủ thể.** Khoảnh khắc lớn: sinh vật chính chiếm ≥ 50% bề ngang (16:9) hoặc bề cao (9:16). Cảnh toàn định vị được nhỏ hơn nhưng phải có vật làm chuẩn.
- **Bóng tiếp xúc.** Sinh vật chạm đất, nước hoặc đá có bóng dưới chân hay bụng (`Shadow` trong `lib/Depth.tsx`).
- **Sàn phối cảnh, cách rẻ.** Một `Plane` xoay `rotateX` khoảng 75–85° để nằm ngang, vẽ đá lát, vết nứt, bóng lên đó, CSS 3D tự kéo về điểm tụ. Rối vẫn là tấm đứng (giữ ±15°). **Chưa có sẵn:** `Plane` trong `lib/Stage.tsx` hiện chỉ nhận `z, s, view, blur, haze`, chưa xoay được; phải thêm prop `rx` tuỳ chọn (mặc định 0, chạy pixguard) trước khi dùng. **Rủi ro:** `lib/Cull.tsx` tính theo `Plane` dựng đứng (co giãn theo `z`), nên sàn nằm ngang phải đi ngoài `Cull` hoặc có phép tính riêng, không thì bị bỏ vẽ sai. Góc đổi lớn vẫn dùng nền vẽ phối cảnh riêng.
- **Giới hạn chi phí.** Mỗi cảnh tối đa 1 lớp `blur`/`Focus` và 2 `mask` mềm. Thời gian chụp still của cùng một frame không tăng quá ~20% so với bản cũ. Tránh vật ngoài khung (`Cull`).
- **Khựng hình đã có sẵn.** `lib/Impact.tsx` dùng `FREEZE` = 2/3/5 frame theo lực đòn, có bù trễ để khớp lời. Dùng `hitstop()`, không làm lại.
- **Tối đa 2 hiệu ứng mạnh cùng lúc**, hiệu ứng hợp bối cảnh (trời, đất, nước, bão).
- **Màu theo cả tập.** Ngoài ba khung màu mỗi cảnh, mỗi tập có một kịch bản màu: mỗi hiệp một tông, đổi theo diễn biến (ai đang thắng, bước ngoặt), không chỉ theo địa hình.
- **Kiến trúc phương Đông, dấu hiệu torii cần tránh:** hai cột đỏ son, xà ngang dài chìa ra hai bên, khoảng trống giữa các cột, mái treo không có tường đỡ. Tam quan Việt cần gian bên xây kín (tường vôi, ô cửa tròn, hồi văn), cột gỗ hoặc đá, mái đặt trên tường. Lỗi này đã gặp ở `Gate` trong `epvs01/scenes/Round3.tsx` (cảnh 40, 41, 50). vs01 đã duyệt: chỉ ghi để tham khảo, không sửa.
- **Duyệt nhanh bằng ảnh tĩnh:** ảnh xám còn tách được 3 lớp; tô đen cả rối ở 3 nhịp chuẩn bị, ra đòn, trúng đòn vẫn tách được đầu, móng, đuôi; thu nhỏ cỡ điện thoại vẫn đọc được mặt.
- **Nét mực (từ vs02).** Mỗi mảnh rối một nét liền, sắc; viền ngoài đậm hơn nét trong; không nét đứt. Viền `sketch` chỉ còn ở vs01. Kiểm bằng still `--scale=2`.
- **Dàn dựng anime (từ vs02).** Gồng chiêu, chữ tên chiêu, khung va chạm tranh in, cận mắt loé, màn biến hình: danh sách và hạn mức ở CLAUDE.md mục Phong cách. Mỗi lần gồng khoảng 1–1,5 s; khung in và cận mắt mỗi thứ tối đa 1 lần mỗi hiệp; cận mắt tối đa 3 lần cả tập.
- **Bối cảnh phải có khối.** Bản đầu của `env/Greece.tsx` bị chê phẳng: núi một mảng màu, cây hình tròn, đất một dải ngang. Mọi bối cảnh mới theo mục "Bối cảnh 2D nhìn như 3D" ở cuối cẩm nang.
- **Ảnh tham chiếu ở `docs/ref-frames/` chỉ để trên máy** (đã chặn trong `.gitignore`, repo công khai). Link tới các ảnh đó trên GitHub sẽ không mở được.

## Bài học từ nguồn tham khảo

| Nguồn và mốc | Điều quan sát được | Mẫu dùng lại |
|---|---|---|
| Tên trộm chỉ dịch đồ đạc · 00:34.30–00:34.67 | Qua 12 frame, cửa che phần lớn khung. Khe mở dần, lộ sàn, chân rồi mặt mèo. | Máy sát đất qua khe đá, dưới cầu hoặc dưới mép cửa. Vẽ đường tụ và dùng mặt nạ để hé chủ thể từng phần. [Dải frame](ref-frames/short-consecutive.jpg) |
| Bụi đời vườn chuối · quanh 03:32.17 | Cắt từ cậu bé nằm dưới lá sang trời giông. Màu và góc đổi cùng lúc để báo thời tiết. | Cắt từ nhân vật sang mốc môi trường, rồi quay lại để thấy phản ứng. [Dải frame](ref-frames/film-consecutive.jpg) |
| HERO · quanh 01:22.5 và 02:12–02:14 | Chủ thể rời khung, vệt sáng còn lại vài frame, rồi cắt sang góc trên. Ở đoạn khác, máy lùi để lộ mặt đứng của vách đá và nước đổ. | Giữ đà qua cú đổi góc bằng dấu vết chuyển động. Dựng địa hình có mặt trên và mặt đứng để cú lùi tiết lộ quy mô. [Dải cú cắt](ref-frames/hero-82-consecutive.jpg) · [Dải lùi máy](ref-frames/hero-132.jpg) |
| Spring · quanh 02:56.1 và 03:50–03:54 | Cắt từ góc nhìn lên sương sang góc cao thấy cô bé ngước lên. Vật trong tay hắt sáng cam lên ngón và mặt, đá sau lưng vẫn lạnh. | Dùng phản góc để đọc tầm vóc. Cắt gradient ánh sáng theo bộ phận nhận sáng. [Dải đảo góc](ref-frames/spring-cut-frames.jpg) · [Dải ánh sáng](ref-frames/spring-230.jpg) |
| Llamigos · quanh 00:36.8 và 01:20–01:24 | Từ phản ứng của nhân vật cắt sát đường ray dẫn mắt tới đầu tàu. Cụm quả đỏ lặp qua các cỡ cảnh để giữ mục tiêu rõ. | Cho mắt và đầu phản ứng trước, rồi cắt sang nguyên nhân. Ghim viên ngọc, vảy hay vật chứng bằng cùng màu và đường bao. [Dải cú cắt](ref-frames/llamigos-cut.jpg) |
| The Reward · ảnh chính thức | Vật gần rõ cạnh, rừng giữa chồng lớp, núi xa nhạt. Khoảng thoáng giữa sườn núi tạo đường nhìn. | Chia nền thành các lớp sắc độ và dành chỗ cho quỹ đạo sinh vật. [Ảnh nền](ref-frames/reward-background.jpg) |
| The Secret of Kells · minh họa press kit | Hoa văn tập trung ở viền. Các cụm lá hé mắt, hình người ló qua mép khung. | Dùng hoa văn để dẫn mắt hoặc làm ranh giới giữa trang hồ sơ và cảnh sống. [Press kit](https://medias.unifrance.org/medias/137/14/69257/presse/brendan-and-the-secret-of-kells-presskit-french.pdf) |
| TED-Ed · Hydra, phụ đề 01:53–02:12 | Lời đọc đi qua nhận diện, quy luật tái sinh và điều kiện ngăn tái sinh. | Dùng cùng một góc để cho thấy trạng thái trước, sau và ngoại lệ. [Video TED-Ed](https://www.youtube.com/watch?v=nIIjhAuC76g) |

Năm nguồn đầu đã được xem bằng ảnh mẫu và dải frame chọn lọc. The Reward và Kells hỗ trợ phân tích ảnh tĩnh. TED-Ed hỗ trợ phân tích mạch lời. Video [Every Mythical Creature Explained](https://www.youtube.com/watch?v=E87rLKBMm_g) bổ sung ví dụ chia chương theo loài qua mục lục công khai. Chất lượng âm thanh, tỷ lệ giữ chân và hiệu năng của các mẫu SVG cần được kiểm tra riêng.

## Bộ kỹ thuật ưu tiên

| Mức | Kỹ thuật | Cách áp dụng trong dự án |
|---|---|---|
| P0 · Dễ–vừa | **Phối cảnh vẽ sẵn và bóng chân** | Vẽ gạch, đá, vách hoặc mép nước cùng hướng tụ. Vẽ mặt trên, mặt bên và bóng tiếp xúc. Dùng `Stage`, `Plane` và `Depth` để bổ sung các lớp chuyển động. |
| P0 · Dễ | **Sắc độ phân lớp** | Để hậu cảnh ít tương phản, giữ vùng nhận diện sinh vật rõ hơn. Dùng khung tối ở mép và chừa khoảng nghỉ quanh mắt, điểm trúng và phụ đề. |
| P0 · Dễ–vừa | **Toàn → trung → cận hậu quả** | Toàn xác lập tỷ lệ và phương hướng, trung giữ đủ thân để đọc động tác, cận cho thấy phản ứng. Trở về toàn khi thế trận đổi. Tận dụng `Shots`, chuẩn bị bố cục riêng cho khung dọc. |
| P0 · Vừa | **Chuẩn bị → hành động → theo đà → hồi thế** | Dùng `Moves` cho động tác riêng theo loài. Gắn phản ứng, `Impact`, âm thanh và thương tích vào cùng mốc chạm. Dùng `Wounds` để giữ vết nứt, cháy và rách qua các góc, theo quy ước không máu. |
| P1 · Dễ–vừa | **Hé lộ và đổi góc** | Lá, cột, cánh hoặc mây làm lớp che gần. Dùng `clipPath` cho biên cứng và `mask` cho sương. Đổi sang dáng SVG riêng ở góc nhìn trên, dưới hoặc sau lưng. |
| P1 · Dễ | **Nguồn sáng cục bộ và đổi nét** | Cắt gradient theo tay, mặt hoặc vảy. Dùng `Focus` để đưa mắt từ nhân vật sang vật chứng. Đổi tông môi trường khi tình thế đã thay đổi. |
| P1 · Vừa | **Hoa văn kể chuyện** | Dùng `Ornament` làm viền, phù điêu và đường dẫn mắt. Cắt từ vòng khắc sang miệng xoáy hoặc cho sinh vật bước qua mép tranh bằng thứ tự lớp. |
| P2 · Vừa | **Khựng, rung và vệt động** | Dùng `Impact` và `CamFx` ở nhịp chính. Khựng đã có sẵn: `hitstop()` với `FREEZE` 2/3/5 frame theo lực đòn. Dùng `Cull` với biên đủ cho rung, mờ và bóng. |

Góc thấp hợp để đọc trọng lượng. Góc ngang giữ máy hợp để đọc đòn, né và chân trụ. Góc qua vai hoặc qua sừng nối ánh nhìn với mục tiêu. Góc trên hợp để giải thích đường bay, vòng vây và vùng tác động.

## Cách dùng theo định dạng

- **Short 9:16.** Mở bằng một đặc điểm dễ nhìn, lùi hoặc quét dọc để định vị sinh vật, rồi giữ khung lúc giải thích quy luật. Ví dụ Hydra dùng cùng vùng cổ qua ba trạng thái một đầu, mất đầu, hai đầu mới. Xem tắt tiếng ở cỡ điện thoại để thử độ rõ.
- **Đấu trường 16:9.** Mỗi hiệp mở toàn để định vị hai bên và địa hình. Dùng chuỗi nhìn, thấy mục tiêu, hành động, thấy hậu quả. Giữ vật mốc trong các góc đổi nhanh và đọc rõ thương tích từ cảnh sau.
- **Truyền thuyết.** Cho bản đồ, vân khắc và kiến trúc dẫn từ nơi này sang nơi khác. Dùng máy chậm hoặc giữ khung theo lời. Đổi màu theo sự kiện, như từ an toàn sang giông bão, đồng thời giữ một mốc địa hình để nối cảnh.

## Ba bài thử Studio trước khi dùng rộng

1. **Sinh vật bước ra khỏi sương.** Mắt ló qua tiền cảnh, đảo góc sang vật làm chuẩn, rồi lùi toàn. So cùng chuyển động máy trên nền hiện có và nền bổ sung mặt sàn phối cảnh cùng bóng chân. Thử cả sàn `Plane` xoay `rotateX` và kiểm tra `Cull` không bỏ vẽ sàn khi máy di chuyển.
2. **Năng lực làm đổi ánh sáng.** Giữ một góc trung. So quầng sáng đơn thuần với quầng cộng ánh sáng cắt theo mặt, vảy hoặc móng. Kiểm tra có nhìn ra nguồn phát và hướng sáng ở cỡ điện thoại.
3. **Một đòn để lại dấu vết.** Cho thấy chuẩn bị, tiếp xúc và phản ứng. So bản cơ sở với bản thêm một FX chính. So frame tiếp xúc với tiếng động và frame vết thương xuất hiện, sau đó đổi góc để kiểm tra vết thương giữ đúng vị trí.

## Tiêu chí duyệt cảnh

- **Đọc hình.** Ở frame đầu, giữa và cuối, thấy rõ chủ thể, hướng nhìn, điểm hành động và vùng phụ đề. Nhân vật có mốc kích thước và trọng lượng.
- **Đọc chuyển động.** Khi phát tốc độ thật, thấy được chuẩn bị, tiếp xúc, phản ứng và thay đổi thế trận. Khi soi từng frame, vị trí VFX trùng với nguồn hoặc điểm trúng.
- **Khớp lời và âm thanh.** Chi tiết xuất hiện đúng câu nhắc đến nó. Tiếng đòn ăn với hình, kể cả khi có khựng hình.
- **Giữ liên tục.** Đạo cụ, hướng sáng, bên bị trúng và vết thương qua góc mới vẫn đúng. Hai bố cục dọc và ngang đều giữ được phần hành động quan trọng.
- **Kiểm tra hiệu năng.** Tua tới cùng frame từ hai vị trí khác nhau để kiểm tra tính ổn định. So thời gian chụp cùng một frame nặng giữa hai bản. Xem mép khung khi camera rung hoặc blur để kiểm tra vật thể không biến mất sớm.

## Tài liệu chi tiết

- [Phân tích khung hình và nguồn tham khảo](PHAN-TICH-KHUNG-HINH-THAM-KHAO.md)
- [Danh mục góc máy và hiệu ứng SVG](GOC-MAY-VA-HIEU-UNG-SVG.md)
- [Nghiên cứu kỹ thuật và tiêu chí kiểm chứng](NGHIEN-CUU-KY-THUAT-HINH-ANH-SVG.md)
- [Pixar về bố cục và camera](https://sciencebehindpixar.org/pipeline/sets-and-cameras) · [SVG clip và mask](https://developer.mozilla.org/en-US/docs/Web/SVG/Tutorials/SVG_from_scratch/Clipping_and_masking) · [Animation theo frame trong Remotion](https://www.remotion.dev/docs/troubleshooting/css-animations)

## Phân tích từ chi tiết nhỏ nhất đến toàn tập

Các mốc thời gian bên dưới dẫn về ví dụ đã xem. Các cách triển khai và số frame thử là đề xuất cho dự án ở 30 fps. Độ rõ cần được xác nhận bằng bản phát trong Studio.

### 1. Một nét, một cạnh và một mảng màu

| Quan sát | Quyết định dựng | Kiểm tra |
|---|---|---|
| Nét mực liền làm hình rõ ở cỡ nhỏ; nét đứt (`sketch`) trông mờ khi rối thu nhỏ (người dùng đã chê ở vs02). Nếu mọi mép đều tối và đậm như nhau, mắt đọc hoa văn ngang hàng với hình dáng. | Mỗi mảnh rối có nét liền riêng. Viền ngoài đậm hơn; nét vảy, gân cánh và chạm khắc mảnh hơn. Dồn nét hạt và xước vào vùng cận. Không dùng nét đứt. | Thu nhỏ như trên điện thoại. Nếu mặt mất trước khi hoa văn mất, hạ tương phản họa tiết hoặc tăng khác biệt giữa mặt và nền. |
| Cạnh mềm và cạnh rõ có thể phân lớp ngay cả trong ảnh tĩnh. Ảnh nền The Reward cho thấy đá gần sắc hơn núi xa. | Cho vật gần có cạnh rõ ở phần lọt vào tiêu điểm. Nền xa ít chi tiết, nhạt theo sương. Dùng mảng màu và độ tương phản trước khi thêm blur. | Chuyển still sang xám trong bước duyệt. Ba lớp còn phân biệt được bằng sắc độ thì hiệu quả ít phụ thuộc vào màu. |
| Ánh sáng có hướng làm khối dễ đọc. Trong Spring 03:50–03:54, nguồn cam sáng lên ở phía tay và mặt gần vật. | Dùng quầng nhỏ cho ánh phát ra và gradient có mặt nạ cho ánh rơi lên bề mặt. Nếu vật chuyển vị trí, điểm sáng trên rối phải đổi theo. | So frame trước và sau khi kích hoạt. Chỉ đúng nguồn phát, phía nhận sáng và phần vẫn khuất. |

### 2. Mắt, đầu, khớp và hình dáng

- **Mắt chọn mục tiêu trước.** Dời đồng tử trong vùng mắt, đổi mí theo cảm xúc, rồi xoay đầu. Dùng đoạn chim cánh cụt ở Llamigos 00:22–00:26 làm ví dụ về thứ tự mắt, đầu và thân. Với rồng, để râu hoặc bờm đuổi theo đầu một nhịp khi đổi hướng.
- **Đọc tư thế bằng bóng.** Ở ba nhịp chuẩn bị, ra đòn và nhận đòn, thử nhìn bóng đặc. Móng, đầu, cánh hoặc đuôi chính cần tách khỏi khối thân. Với rồng phương Đông, giữ thân chữ S hoặc xoắn vòng và đầu hướng về đối thủ. Góc trước, sau, trên và dưới dùng dáng riêng, lớp rối phẳng giữ trong ±15°.
- **Giữ khớp có sức nặng.** Bàn chân đã đặt chịu lực cần neo tại chỗ trong đoạn dồn trọng tâm. Khi đầu bật lùi, thân và đuôi nhận lực theo thứ tự dễ thấy. Nếu cả rối trượt đều như một tấm hình, chỉnh chân trụ và độ trễ trước khi tăng rung.
- **Chi tiết thay cho lời.** Cận cực mắt dùng khi nhân vật vừa nhận ra mục tiêu hoặc đổi quyết định. Cận móng, vảy, vật đang cầm và chân trụ có thể nói rõ phần nguyên nhân hoặc hậu quả, đồng thời giữ sự đa dạng của góc máy.

### 3. Đạo cụ, thương tích và điểm tiếp xúc

| Việc nhỏ | Cách làm trên SVG | Lỗi cần soi |
|---|---|---|
| Ghim mục tiêu qua nhiều góc | Giữ màu, đường bao và một dấu riêng của đạo cụ. Như cụm quả đỏ ở Llamigos 01:20–01:24, cho vật trở lại đúng lúc ánh mắt hoặc động tác nhắm đến nó. | Cận đạo cụ có khoảng cách hoặc hướng rơi mâu thuẫn với góc toàn. |
| Gắn đòn vào đúng chỗ | Lấy tọa độ từ khớp ở tư thế hiện tại rồi đổi sang hệ tọa độ lớp chứa hiệu ứng. Dùng cùng mốc từ động tác cho tiếp xúc, phản ứng và tiếng. | Nhân vật đã giật lùi khi móng còn cách xa. Vệt va bật giữa màn thay vì ở chỗ chạm. |
| Vẽ vết thương có liên tục | Gắn vết cào, vảy mất, cháy xém hoặc màng cánh rách vào bộ phận của rối. Dùng trạng thái tích lũy qua cảnh, giữ đúng bên cơ thể sau khi lật góc. | Vết đổi bên, biến mất, xuất hiện sớm hoặc nổi trên nền khi rối chuyển động. |
| Kể một vật rơi có nguyên nhân | Cho tay mất thế giữ sau cú trúng. Để vật rời tay theo đà, nhìn rõ ít nhất một nhịp rơi rồi cho nhân vật phản ứng. | Cắt thẳng từ đang cầm sang vật đã rơi khiến người xem thiếu mắt xích. |

### 4. Một khung hình hoàn chỉnh

1. **Đặt đường tụ và mặt địa hình.** Vẽ đường sàn, mép nước, mặt trên và mặt bên theo góc đó. Chốt bóng tiếp xúc để chân hoặc bụng có trọng lượng ngay trên still.
2. **Chọn điểm nhìn chính và điểm phụ.** Ví dụ thấy mắt trước rồi mới thấy móng đang giữ ngọc. Dùng hướng nhìn, cạnh sáng và khoảng trống để chuyển chú ý. Hoa văn phía Tây dùng knotwork hoặc rune, phía Đông dùng vân mây, sóng, hồi văn hoặc trống đồng. Bố trí hoa văn trên khung và mặt kiến trúc, chừa vùng thao tác và chữ. Công trình phía Đông tránh dáng torii Nhật.
3. **Phân tiền, trung và hậu cảnh.** Tiền cảnh làm mốc gần máy hoặc che một phần. Trung cảnh dành cho thao tác. Hậu cảnh giải thích nơi chốn và tỷ lệ. Để vật chuẩn như chim, cột hoặc thuyền dễ nhận ra. Khi phản góc trong Spring, dáng cô bé giúp đọc quy mô trước khi có toàn cảnh.
4. **Duyệt từng tỷ lệ riêng.** Với 9:16, tận dụng độ cao và giữ vùng hành động trên y≈1450. Với 16:9, dùng chiều ngang để đọc khoảng cách hai đấu thủ, giữ phần thao tác trên y≈900. Các mốc này theo khổ 1080×1920 và 1920×1080 của dự án.

### 5. Một cú máy

| Cú máy | Điểm bắt đầu và kết thúc | Kỹ thuật và chỗ dễ hỏng |
|---|---|---|
| Tiến nhẹ | Từ thấy cả vùng thao tác tới đọc được một biểu cảm hoặc vật. | Đặt đích máy trên chi tiết, chọn một nhịp giảm tốc khi đến. Kiểm tra đầu, tay và phụ đề ở khung cuối. |
| Lùi mở quy mô | Từ nhân vật hoặc đạo cụ tới nhìn được mốc địa hình lớn. | Vẽ đủ bề mặt sẽ lộ. HERO 02:12–02:14 dùng gốc cây làm mốc khi lộ mặt đá và dải nước. Nếu khung lùi mà chỉ thêm nền trống, cần bổ sung thông tin vào bố cục. |
| Bám ngang | Từ trước khi vật tăng tốc tới điểm dừng hoặc đổi hướng. | Giữ khoảng nhìn phía trước chủ thể, cho tiền cảnh chạy nhanh hơn hậu cảnh. Khi cần đọc va chạm, giữ điểm tiếp xúc đủ ổn định. |
| Hé qua vật che | Từ khoảng mở nhỏ tới lộ được dấu hiệu rồi lộ dáng. | Dùng mask mềm cho sương hoặc clip cứng cho khe cửa. Dải 00:34 của phim Tên trộm cho thấy giá trị của thứ tự chân rồi mặt. |
| Giữ máy | Từ trước lúc hành động chính tới khi phản ứng đã đọc được. | Giữ một đường chân trời hoặc vật mốc. Cho mắt, môi trường và chuyển trọng tâm hoạt động trong khung. Hợp với cảnh giải thích, gầm thị uy và thủ thế. |

### 6. Một cú cắt và một pha hành động

- **Cắt từ phản ứng sang nguyên nhân.** Dải Llamigos quanh 00:36.8 có chín frame cận chuyển động của đầu và thân, rồi ba frame đầu của góc đường ray. Mấu chốt là hướng chú ý và phối cảnh của góc mới. Có thể dùng cho mắt nhìn → viên ngọc, hoặc gầm ngắt → thấy đối thủ đã vào tầm.
- **Cắt qua dấu vết.** Dải HERO quanh 01:22.5 giữ mây và vệt sáng vài frame sau khi chân rời khung rồi đổi góc. Làm bằng hai bản vẽ và một lớp bụi, mây hoặc vệt bay. So frame cuối và frame đầu để tránh đảo hướng vô cớ.
- **Cắt bằng thay đổi thời tiết.** Bụi đời vườn chuối đổi từ thân nằm dưới lá sang toàn trời giông. Giữ vật mốc hoặc màu chủ đạo trước khi quay về nhân vật. Cú cắt có nhiệm vụ báo một thay đổi lớn cho cảnh.
- **Dựng pha đòn theo thứ tự.** Xác lập cự ly → dịch trọng tâm để chuẩn bị → tung đòn → chạm → đối phương giãy, đạp hoặc quẫy → lộ hậu quả → ổn định hoặc đổi thế. Thử phát bản chỉ có rối và camera. Khi chuỗi đã rõ, thêm tối đa hai FX mạnh đồng thời. Khựng hình dùng `hitstop()` có sẵn trong `lib/Impact.tsx`, kiểm tra tiếng tại mốc chạm thật.
- **Gắn FX với môi trường.** Không trung dùng mây rách và vệt gió, đất dùng bụi hoặc đá nứt ở chân, dưới nước dùng vòng áp lực và bong bóng, bão dùng mưa, sét và hơi nước. So khung tĩnh trước, tại và sau đòn để bắt lỗi lệch tọa độ.

### 7. Một phân đoạn, một hiệp và toàn tập

| Cấp | Câu hỏi phải trả lời trên hình | Cách dựng |
|---|---|---|
| Một phân đoạn giải thích năng lực | Cái gì kích hoạt, nó làm được gì, điều kiện nào làm nó yếu đi? | Giữ bố cục qua các trạng thái trước, sau và ngoại lệ. Với Hydra, ghim cùng vùng cổ để đếm một đầu biến mất rồi hai đầu mới xuất hiện. Dành đúng nhịp lời cho mỗi thay đổi bằng mốc từ `beat(subs, i)`. |
| Một hiệp đối đầu | Ai muốn làm gì, địa hình giúp ai, kết quả đến từ đâu? | Mở định vị, thị uy khác dáng theo loài, dẫn đến chiêu đặc biệt với nhịp gồng rõ, có phản ứng và hậu quả, rồi mới cập nhật tỉ số. Dùng bảng tỉ số giữa hiệp, giữ `SHOW_HP = false`. |
| Một Short | Móc câu đã cho xem đặc điểm nào và cuối tập người xem nhớ gì? | Mở bằng hành động hoặc dấu hiệu đặc trưng, định vị quy mô, minh họa quy luật, cho thấy giới hạn, chốt thẻ. Tổ chức bố cục dọc ngay từ phác thảo. |
| Một video Đấu trường | Điều gì làm trận này khác trận trước và vì sao trận đi đến kết quả đó? | Vào trận khoảng phút đầu sau màn chọn và thông tin thiết yếu. Cho mỗi hiệp một vấn đề riêng, đổi nhịp, môi trường và tông màu theo diễn biến (kịch bản màu cả tập). Dành cận mắt và POV cho lần chúng thực sự cung cấp thông tin mới. Kết thúc với phán quyết có liên hệ tới diễn biến đã thấy. |
| Một series | Tập mới có còn nhận ra cùng kênh và có góc nhìn mới về loài không? | Lặp ngôn ngữ hoa văn, vùng chữ, nhịp thị uy và cách hiển thị chứng cứ. Đổi màu theo câu chuyện, loại điểm nhìn và chuyển động đặc trưng theo từng sinh vật. |

### 8. Soát từ frame tới bản preview

- **Frame:** lưu still đầu, tại mốc đổi và cuối. So đường tụ, cạnh tóc hoặc râu, tâm sáng, vùng chữ, tọa độ điểm chạm và biên culling.
- **Cú máy:** phát tốc độ thật, tắt tiếng một lượt. Ghi người xem nhìn vào đâu trước, họ có thấy điểm đổi thế và có mất mục tiêu sau cú cắt không.
- **Cảnh có lời:** nghe lại đúng câu nói, ghi mốc giọng, mốc hình và mốc tiếng. Chỉ chỉnh ở phần bị lệch để giữ nhịp các câu liền kề.
- **Hiệp:** xem liền từ mở đến chốt. So màu, hướng di chuyển, đạo cụ, tình trạng vết thương và lần cập nhật tỉ số.
- **Toàn tập:** xem cả trên Studio và ở kích thước điện thoại. Ưu tiên sửa cảnh người xem không định vị được, rồi tới nhịp, nét và hiệu ứng. Khi cần so hiệu năng, so cùng frame và cấu hình, chụp thêm frame sát mép có rung hoặc blur.
- **Thử từng biến:** A/B nền vẽ phối cảnh, ánh sáng cục bộ và pha đòn có dấu vết. Mỗi lần đổi một yếu tố. Ghi kết quả trước khi lấy làm mẫu cho cả series.

Các bảng ảnh trong cẩm nang là tư liệu đối chiếu của bản làm việc địa phương. Tài liệu này ghi phương pháp và tiêu chí, các đề xuất SVG chưa được dựng thử trong lượt biên tập này.

## Thiết kế nhân vật và bối cảnh SVG từ ý tưởng đến tài sản dựng phim

Phần này bổ sung tài liệu kỹ thuật vector, quy trình rối cắt giấy, thiết kế bối cảnh và tư liệu bảo tàng. Các ví dụ dưới đây là đề xuất mỹ thuật cho tài sản mới của dự án.

| Nguồn | Nguyên tắc áp dụng | Phạm vi |
|---|---|---|
| [Toon Boom — Rig rối cắt giấy](https://docs.toonboom.com/help/harmony-21/advanced/getting-started/character-building.html) và [dáng thay thế](https://docs.toonboom.com/help/harmony-21/essentials/cut-out-animation/about-swap-drawing.html) | Tách phần chuyển động theo cây khớp, vẽ dư ở khớp và chuẩn bị bản thay khi hình dạng thay đổi lớn. | Áp dụng vào SVG/React bằng nhóm và điểm xoay. |
| [W3C — Hệ tọa độ SVG](https://www.w3.org/TR/SVG/latest/coords.html) và [MDN — Clip và mask](https://developer.mozilla.org/en-US/docs/Web/SVG/Tutorials/SVG_from_scratch/Clipping_and_masking) | Tách tọa độ khung, rối và chi tiết. Phân biệt tọa độ gradient trên từng phần với tọa độ dùng chung của nguồn sáng. | Quy tắc kỹ thuật cho path, ánh sáng và lớp che của SVG. |
| [Pixar — Sets and Cameras](https://sciencebehindpixar.org/pipeline/sets-and-cameras) và [Blender Studio — Lighting](https://studio.blender.org/tools/pipeline-overview/shot-production/lighting) | Chọn bối cảnh theo cách quay và hành động. Dùng một số khung màu chủ đạo để giữ liên tục giữa các góc. | Chuyển nguyên tắc bố cục và ánh sáng sang các lớp SVG. |
| [Bảo tàng Lịch sử Quốc gia — Rồng và lá đề thời Lý](https://vnmh.com.vn/vi/Articles/2001/65412/kham-pha-hinh-tuong-rong-va-la-bo-dje-trong-djieu-khac-thoi-ly.html), [trang trí ngói](https://vnmh.com.vn/vi/Articles/3101/71209/trang-tri-tren-ngoi-thoi-ly.html) và [trống Ngọc Lũ](https://vnmh.com.vn/en/Articles/1004/73640/national-treasures-the-ngoc-lu-drum.html) | Tham khảo nhịp uốn của bờm và thân, vị trí phù điêu trên mái và bố cục hoa văn theo vòng. | Chất liệu thiết kế Việt cho sinh vật và kiến trúc giả tưởng. Ghi rõ thời kỳ của mỗi nguồn. |
| [Getty — Medieval Beasts](https://www.getty.edu/art/exhibitions/medieval_beasts/) | Đối chiếu cách dùng tư thế, đường bao và khung trang trí để một sinh vật nổi bật trong trang minh họa. | Tư liệu hình ảnh trung cổ phương Tây. Chọn hiện vật theo vùng và thời kỳ khi áp dụng vào một bối cảnh cụ thể. |

### 1. Chuyển ý tưởng thành bảng duyệt hình

Trước khi tô chi tiết, làm một bảng cho mỗi tài sản gồm **vai trò trong cảnh, cảm giác cần đạt, đặc điểm bắt buộc, nguồn tham chiếu, cỡ cảnh và phần cần chuyển động**. Chọn ảnh riêng cho giải phẫu, chất liệu, ánh sáng và văn hóa. Ví dụ lấy nhịp uốn từ phù điêu, cơ chế gập cánh từ động vật tham chiếu và bố cục phản sáng từ khung phim. Ghi phần nào là chi tiết truyền thuyết và phần nào là sáng tạo của series.

| Ý muốn | Quyết định hình ảnh | Mốc duyệt |
|---|---|---|
| Hùng vĩ, nặng | Khối ngực rõ, tư thế có trụ, silhouette lớn ở khoảnh khắc chính, vật làm chuẩn đủ rõ. | So hai bản bóng đen trên cùng nền trước khi vẽ vảy. |
| Nét mực rõ | Mỗi mảnh một nét liền, viền ngoài đậm hơn nét trong, không đoạn ngắt. | Still `--scale=2` thấy nét sắc; bản thu nhỏ vẫn liền dáng. |
| Cổ kính, mang bản sắc | Một họa tiết chính ở cổng hoặc vách, một dải phụ ở khung, vùng nghỉ quanh mặt và chữ. | Duyệt hình kiến trúc và vị trí họa tiết trên khối trước khi thêm rêu, bụi và ánh sáng. |
| Biểu cảm rõ | Dáng đầu, mí và khóe miệng cùng diễn một ý. Tạo dáng chờ, dọa, ra chiêu và bị bất ngờ. | Xem các dáng trên nền trung tính ở đúng cỡ xuất hiện trong video. |

Duyệt theo bốn lượt **bóng dáng → khớp và phối cảnh → màu, chất liệu → chuyển động cùng bối cảnh**. Mỗi lượt ghi một hình được chọn và vài đặc điểm cần giữ qua các góc. Như vậy người dựng có thể sửa đúng phần lệch ý tưởng trước khi mất công trang trí.

### 2. Dựng nhân vật từ khối lớn đến nét nhỏ

1. **Đường lực và khối.** Phác đường từ đầu qua cổ, ngực, hông tới đuôi, sau đó đặt khối đầu, ngực và hông. Rồng châu Âu có ngực nặng, cánh đọc được xương ngón và các chân trụ. Rồng phương Đông giữ đường thân dài chữ S hoặc xoắn. Dáng chính diện và sau lưng chừa chỗ cho khúc thân xa để chiều dài vẫn đọc được.
2. **Tờ mẫu nhiều góc.** Dùng cùng đường chuẩn mắt, vai, gốc cánh và vị trí vật phẩm cho nghiêng, ba phần tư, trước và sau. Thêm trên hoặc dưới theo nhu cầu cảnh. Vẽ cả mặt khuất có thể lộ khi há hàm, bung cánh hoặc lật cảnh. Thử từng mẫu cạnh silhouette gốc để nhận ra cùng một con.
3. **Khớp và lớp.** Nhóm thân, cổ, đầu, hàm, mắt, chi, cánh và đuôi. Đặt gốc quay tại khớp, cho hình vẽ chồng đủ ở gốc chi để khi kéo hết biên độ vẫn kín. Viền mực bao dáng, đường bên trong mô tả khối hoặc vật liệu. Cần bản thay cho hàm há rộng, cánh nhìn từ dưới hoặc chi bị rút ngắn mạnh do góc nhìn.
4. **Hình học SVG.** Dùng đường Bézier ít nút ở má, bụng và đuôi. Đặt nút tại điểm đổi cong, đầu nhọn và vị trí nối. Ưu tiên path kín cho khối màu. Nếu chuyển hình bằng nội suy, chỉ dùng giữa các path có cấu trúc điểm tương thích và kiểm tra trạng thái giữa. Góc thay đổi lớn dùng bản vẽ riêng và một chuyển động che hoặc cú cắt.
5. **Màu và chất liệu.** Chốt mảng sáng, trung và tối trước. Vảy trông như vảy nhờ cụm mép sáng và vùng xương, màng cánh nhờ mảng căng giữa gân, sừng nhờ hình khối thuôn và vài gờ. Chỉ giữ vảy dày ở cận, dùng cụm vảy chọn lọc ở trung và ưu tiên đường bao ở toàn.
6. **Điểm gắn.** Đặt mốc mắt, miệng, móng, chân chạm đất, ngọc, xích mộc và các vùng bị thương trong tọa độ rối. Tính vị trí hiệu ứng sau biến đổi của rối. Kiểm tra cả lúc lật hướng và đổi góc. Ví dụ mã hiện có trong `chars/Dragon.tsx` đã có `dragonMouth`, `dragonEye`, các dáng trước/sau/trên/dưới và tùy chọn `ink`, `detail`, `wounds`.

**Ví dụ Hydra.** Chốt đầu trung tâm và điểm phân nhánh trên thân, vẽ các lớp cổ gần, giữa và xa để các đầu có khoảng trống. Ở cận tái sinh, dùng bản cổ nguyên, cổ sau đòn và bản hai nhánh mới cùng chung điểm gắn. Giữ các đầu bên ngoài vùng trọng tâm chuyển động ít hơn để mắt đếm được thay đổi.

### 3. Dựng bối cảnh theo hình khối, tuyến hành động và cỡ máy

1. **Vẽ sơ đồ nhìn từ trên.** Đặt lối vào, mặt sàn, vật mốc, vị trí hai sinh vật, đích nhìn và vùng camera đi qua. Ghi chỗ cần để trống cho cánh vươn, đường bay hoặc thân ngã. Khi đổi sang góc đối, dùng sơ đồ để giữ vòm đá, mực nước và hướng sáng đúng vị trí.
2. **Dựng khối xám trước.** Đặt chân trời theo độ cao máy, dùng đường tụ cho sàn, kiến trúc và đạo cụ có cùng hướng. Rút ngắn khoảng gạch dần về xa. Cho chân cột có mặt trên của bệ và mặt đứng. Chốt bóng chân, mép nước hoặc vùng tiếp xúc của vật với nền để khung tĩnh đã đọc ra chiều sâu.
3. **Tách theo công việc của từng lớp.** Lớp xa định nơi chốn và ánh sáng, lớp giữa chứa sàn và hành động, lớp gần làm vật che hoặc mốc quãng đường của máy. Vẽ phần nền sẽ lộ khi pan và lùi theo đường camera thật. So các đầu mút máy để tránh mép trống.
4. **Lắp tài sản có biến thể.** Vẽ một họ đá, cột, gờ mái hoặc bụi cây cùng ngôn ngữ. Dùng lại hình gốc với vài biến thể vỡ, lệch và sứt theo câu chuyện. Một vật mốc lớn và vài cụm phụ cho người xem định hướng tốt hơn nền phủ hoa văn đều.
5. **Khắc hoa văn theo bề mặt.** Vẽ trên mặt nhìn thấy của cột hoặc bậc. Cho hướng và độ thu của họa tiết theo mặt đá. Chạm nổi dùng một cạnh hứng sáng và một cạnh chìm đối diện. Tham khảo lá đề, hoa sen hay vân mây cho gờ và mảng phụ. Dùng bố cục vòng đồng tâm gợi trống Ngọc Lũ cho phù hiệu hoặc khung tròn. Kết hợp nhiều nguồn thì ghi rõ thiết kế giả tưởng lấy cảm hứng, tránh trình bày như phục dựng cùng một thời kỳ. Kiến trúc Đông theo quy ước đã chốt, tránh cổng torii.
6. **Khóa ánh sáng theo cảnh.** Duyệt ba khung màu gồm trước sự kiện, lúc năng lực phát ra và sau tác động. Giữ vị trí nguồn sáng xuyên qua các góc. Cho nền xa giảm tương phản theo sương. Khi tia sét hay ngọc xuất hiện, chiếu rõ lên mặt đá và phần rối xung quanh trước khi làm cả khung sáng lên.

**Ví dụ sân đền dưới nước.** Dùng một mặt sàn nghiêng vẽ theo góc, chân cột và lát đá chia rõ mặt. Một phù điêu lá đề hoặc sóng đặt ở lớp giữa làm mốc. Cho rong tối ở gần che mép, cột xa nhạt trong nước. Xếp rồng và đường xoáy ở khoảng trống giữa cột. Góc từ trên dùng nền mới dựa trên sơ đồ cột, giữ vị trí cửa và tâm xoáy quen thuộc.

### 4. Ghép rối với nền và kiểm tra SVG

| Kiểm tra | Cách thử |
|---|---|
| Màu và nét cùng một thế giới | Đặt rối vào nền sáng, nền ẩm tối và một cảnh ngược sáng. So hướng bóng, độ đậm viền và độ nét ở kích thước thật. |
| Tọa độ và viền cắt | Giữ hệ tọa độ cục bộ cho từng phần rối. Dùng `objectBoundingBox` cho gradient bám riêng một mảng, `userSpaceOnUse` khi cần tọa độ cụ thể trong cùng hệ. Kiểm tra định nghĩa clip, mask và gradient có ID riêng khi hai bản rối cùng xuất hiện. |
| Tỷ lệ khung | Chốt bố cục 9:16 và 16:9 riêng. Dùng `viewBox` để kiểm soát tỷ lệ nội tại, kiểm tra phần cắt khi dùng `slice`. Đặt mốc hành động và phụ đề theo từng khổ. |
| Độ nhẹ của tài sản | Duy trì ba mức chi tiết gần, trung, xa. Loại họa tiết không còn đọc được ở cỡ phát và vật ngoài khung. Chừa vùng cho bóng, quầng và hiệu ứng còn lọt hình. So cùng một frame nặng trên cùng cấu hình. |
| Đúng ý tưởng xuyên suốt | Duyệt tờ mẫu nhân vật, bảng màu, sơ đồ và một khung ghép. Sau đó xem chuyển động trong Studio, ưu tiên lỗi lộ khớp, đổi bên vết thương, đổ sai hướng sáng và đè chữ. |

Tài sản mẫu tối thiểu để thử quy trình gồm **một rối có ba dáng biểu cảm, một góc phụ, một nền có phối cảnh, một vật mốc và một khung ghép ở mỗi tỷ lệ**. Sau khi các mẫu đạt yêu cầu, tăng dần mức chi tiết cho cảnh cận và bổ sung các góc theo kịch bản.

## Làm SVG có chất tranh vẽ tay và chiều sâu nghệ thuật

### 1. Chọn chất liệu cho từng phần của tranh

Đề xuất cho series là **rối nét mực trên nền màu loang có kiểm soát**. Nhân vật giữ bóng dáng chắc, nét khắc rõ và một số mảng sáng tối như tranh in. Bối cảnh nhẹ nét hơn, dùng lớp màu trong để gợi không khí. Các thẻ hồ sơ dùng mặt giấy và hoa văn rõ hơn khung hành động. Cách phân vai này cho phép hình giữ chi tiết khi vào cận và vẫn sạch khi thu nhỏ.

- **Tranh khắc Đông Hồ.** Tư liệu Bảo tàng Bắc Ninh phân biệt ván in nét và ván in màu, cùng giấy dó phủ điệp. Chuyển sang SVG thành lớp đường bao, vài mảng màu đục tách bạch và vệt giấy thưa theo chiều quét ở các vùng sáng. Có thể lấy nguyên tắc phân lớp để vẽ mới cho series. [Sưu tập tranh Đông Hồ](https://www.baotangbacninh.vn/ds-suu-tap/14).
- **Màu nước.** Art Institute of Chicago phân biệt vệt màu loang khi đưa màu vào lớp ướt và kết hạt khi màu bám trong thớ giấy. Với SVG, làm một mảng loang lớn bằng path và gradient, thêm vài cụm hạt nhỏ theo vùng sắc tố. Dùng cạnh mềm ở sương và vùng lùi, cạnh rõ ở chi tiết cần đọc. [Loang ướt](https://archive.artic.edu/homer/resource/621) · [Kết hạt](https://archive.artic.edu/homer/resource/574).
- **Mực và màu loang trên giấy.** Bản vẽ *Saint Jerome Praying in a Landscape* tại The Met cho một hướng tham chiếu kết hợp nét bút và wash trên tóc, cây và cột. Khi áp dụng, nét dùng để diễn tả cấu trúc, wash gom những vùng cùng sắc độ. [Hiện vật The Met](https://www.metmuseum.org/art/collection/search/343425).
- **Phối cảnh khí quyển.** Tài liệu The Met giải thích cách họa sĩ dùng sắc độ nhẹ và ít bão hòa hơn ở vật xa để gợi khoảng cách. Áp dụng bằng cách đưa màu vật xa về gần màu không khí của cảnh. Trong hang, vùng xa có thể chìm vào tối. Ở biển hoặc sương, nền xa có thể sáng hơn. [Tài liệu The Met](https://resources.metmuseum.org/resources/metpublications/pdf/looking_to_connect_with_european_paintings_visual_approaches_for_teaching_in_the_galleries.pdf).

### 2. Vẽ tay từ nét, mảng đến chất liệu

| Chi tiết | Cách dựng SVG | Tiêu chí duyệt |
|---|---|---|
| **Nét có lực** | Vẽ nét nhấn dưới hàm, ở chân trụ hoặc chỗ hai khối gặp nhau. Dùng path kín thuôn đầu để tạo nét dày mỏng theo áp lực. Nét hướng sáng mảnh hơn nhưng vẫn liền, không ngắt (luật nét liền từ vs02). Chỉ làm cho vài nét nhấn (dưới hàm, chân trụ), không vẽ thuôn cho mọi đường vì tốn công. | Ở kích thước phát, silhouette vẫn liền. Nét nhấn giúp hiểu khối cong về đâu. |
| **Cạnh cứng, cạnh mềm và cạnh tan vào nền** | Giữ mép cứng ở mắt, bàn tay, móng và điểm chạm. Dùng mask hoặc gradient cho mép sương. Ở vùng nền cùng sắc, cho cạnh mờ dần và đặt một nét nhấn nơi cần giữ cấu trúc. | Kiểm tra riêng ở ba vùng. Người xem tìm mắt và động tác trước khi để ý đến họa tiết. |
| **Nét theo thớ vật liệu** | Vảy ôm theo vòng thân, vân đá chạy theo mặt bị vỡ, nét gỗ đi dọc sợi, sóng chạy theo mặt nước. Tạo vài cụm path rồi đổi hướng, kích thước và khoảng cách có chủ đích. | Khi bỏ màu, hướng nét vẫn mô tả được bề mặt. Khi thu nhỏ, các cụm nét không dính thành mảng đen. |
| **Nét khô và quệt cọ** (chỉ vài mảng nền cận, tốn node) | Dùng cụm vệt thưa, đầu thuôn và độ dài khác nhau, đặt dọc theo một hướng cọ. Cắt nhóm nét bằng silhouette hoặc mặt kiến trúc. | Vệt có vị trí và hướng rõ. Mép trán, mắt, răng và vùng phụ đề vẫn sạch. |
| **Hạt giấy và hạt màu** (chỉ trên thẻ hồ sơ và trang đứng yên, không dùng trong cảnh đánh: dễ moiré, nhấp nháy, thêm node) | Giấy là lớp vân nhẹ trên mặt trang. Hạt màu nằm trong lớp màu theo khối và chỉ dày ở vùng cần. Dùng một tile vân thấp tương phản hoặc một nhóm nét được cắt, giới hạn độ phủ theo cỡ cảnh. | Tua từng frame để phát hiện hạt nhấp nháy. Xem thu nhỏ để phát hiện vân moiré hoặc nền bị xám đục. |
| **Màu loang** | Vẽ 2–3 mảng lớn có biên hữu cơ, cho một mảng đậm ở gờ ẩm hoặc vùng tối. Dùng gradient thấp tương phản làm chuyển mảng mềm. Đặt vùng giữ màu sáng như phần giấy lộ. | Still ở thang xám vẫn có mảng chính. Màu loang phù hợp hướng ánh sáng và không lấn silhouette. |

**Phân biệt ba lớp vân khi máy chuyển động.** Vân giấy của trang hồ sơ đi theo mặt trang. Vảy và vân đá đi theo vật thể. Sương đi theo mặt phẳng khí quyển riêng. Gắn từng lớp vào đúng hệ tọa độ để vân bám vật liệu khi máy pan, zoom và đổi góc.

### 3. Tạo chiều sâu trước khi thêm hiệu ứng

1. **Độ sâu hình học.** Chốt chân trời, đường tụ và các mặt vuông góc của bệ, cửa hoặc địa hình. Vật ở xa thu nhỏ và chồng hình theo trật tự rõ. Cho một vật chuẩn như cột, người hoặc thuyền đứng trên cùng mặt phẳng để đọc tỷ lệ.
2. **Độ sâu sắc độ.** Vẽ một bản xám gồm tiền cảnh, trung cảnh và hậu cảnh. Một vùng tương phản chính dành cho sinh vật hoặc vật chứng. Ở sát máy có thể dùng một mảng tối lớn để làm khung. Với nền xa, giảm tương phản bên trong mảng và pha về màu khí quyển.
3. **Độ sâu ánh sáng.** Tách bóng tiếp xúc nhỏ dưới chân khỏi bóng đổ dài theo hướng đèn. Ở sát mặt đất, cạnh bóng rõ hơn. Khi xa điểm tiếp xúc, thử làm cạnh dịu dần. Giữ viền phản sáng ở phía có nguồn, cho đá và rối nhận cùng màu ánh sáng.
4. **Độ sâu khi máy di chuyển.** Tách 3–4 lớp có nhiệm vụ cụ thể. Ví dụ viền lá gần lướt qua, rối và cột ở trung, vách núi xa dịch nhẹ. Xem bản đứng yên trước. Sau đó mới thử parallax và blur nhẹ ở lớp phụ.
5. **Chiều sâu kể chuyện.** Dẫn mắt theo dấu vết và vật mốc. Gờ đá dẫn vào hang, đường sóng dẫn tới xoáy, khoảng sáng giữa cột dẫn tới rồng. Mỗi lớp bổ sung một phần thông tin. Chừa một khoảng yên để ở cỡ điện thoại vẫn thấy lối nhìn.

### 4. Chuyển vào bộ SVG của repo

- `Rig` mặc định `ink="solid"`. `ink="sketch"` (filter `#sketch` trong `Defs.tsx`: `feTurbulence` + `feDisplacementMap`) chỉ còn cho vs01; người dùng đã chê nét này mờ, đứt. Từ vs02 làm chất tay bằng nét nhấn vẽ sẵn trong hình gốc và ít cụm vân, không bằng filter. Giữ các góc và lớp mặc định của #001/#002.
- Dùng path thuôn hoặc stroke cho nét nhấn, `clipPath` cho vân cắt theo bề mặt, `mask` cho sương và mép loang, gradient cho wash. Không dùng `feDisplacementMap` cho viền rối (chính là filter `#sketch` bị chê, lại làm Studio chậm). Nếu cần làm méo, chỉ dùng cho mép sương hoặc nước ở nền, giới hạn vùng filter theo đối tượng và chừa biên để tránh cắt quầng. [MDN về filter SVG](https://developer.mozilla.org/en-US/docs/Web/SVG/Guides/Filters) · [Cách displacement hoạt động](https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Element/feDisplacementMap).
- Giữ seed và hình tile cố định theo tài sản. Mọi dịch chuyển, đổi opacity hoặc thay dáng tính theo frame của Remotion. Dùng `Stage`, `Plane`, `Depth`, `Focus` và `Cull` cho phân lớp và chọn vật thể. Giảm chi tiết theo cỡ cảnh, kiểm tra rìa khi culling để bóng hoặc sương còn lọt khung vẫn hiển thị.
- Không dùng nét rung kiểu vẽ lại (boil): làm hình nhấp nháy và trái luật nét sắc.

### 5. Bài thử duyệt chất tranh trong Studio

**Khung thử:** rồng phương Đông uốn chữ S trước vòm đá chạm vân mây. Mắt và sừng nhận viền sáng, thân khuất dần vào sương. Có một chân cột hoặc thuyền nhỏ để đọc quy mô. Dựng riêng bố cục 9:16 và 16:9.

| Lượt | Chỉ thay một biến | Câu hỏi duyệt |
|---|---|---|
| A | Nét đều so với nét dày mỏng (vẫn liền, không ngắt) | Bóng dáng và biểu cảm còn rõ khi giảm kích thước không? |
| B | Mảng phẳng so với cạnh mềm và wash có hướng | Cùng một bảng màu, mặt đá, vảy và sương có ra ba chất liệu khác nhau không? |
| C | Nền phẳng so với bản có mặt sàn, vật che và sắc độ theo khoảng cách | Máy dừng, người xem đã đọc được chiều sâu chưa? |
| D | Có và không có vân giấy nhẹ (chỉ thử trên thẻ hồ sơ đứng yên) | Vân có tăng chất giấy ở cận, có rung hoặc thành lưới ở khung thu nhỏ không? |

Duyệt ba khung đầu, giữa và cuối, rồi phát cả cảnh ở tốc độ thật. Ghi nhận hướng nhìn đầu tiên, độ rõ của mắt và thân, sự ổn định của vân khi máy chạy, và thời gian chụp cùng một khung. Các lựa chọn nét, màu và filter trên là giả thuyết nên thử. Lượt nghiên cứu này chưa dựng mẫu chuyển động hay đo hiệu năng.

## Kỹ thuật anime chuyển được sang rối SVG

Giữ nét rối cắt giấy, không đổi sang nét vẽ anime. Danh sách và hạn mức chốt ở CLAUDE.md mục Phong cách (gồng chiêu, tên chiêu, khung tranh in, cận mắt, biến hình). Nhiều kỹ thuật dưới đây **đã có hàm sẵn**, dùng lại thay vì viết mới:

| Kỹ thuật | Hàm có sẵn |
|---|---|
| Hit-stop, đồng hồ riêng cho rối | `hitstop()` trong `lib/Impact.tsx` (`FREEZE` 2/3/5 frame theo lực đòn; hiệu ứng vẫn chạy theo `t` thật) |
| Smear | `MotionSmear` trong `lib/CamFx.tsx` |
| Ảnh dư | `Afterimage` trong `lib/Weight.tsx` |
| Nét tốc độ | `SpeedLines` trong `lib/CamFx.tsx` |
| Khung va chạm | `ImpactFrame` trong `lib/CamFx.tsx`; bản tranh in `printFrame` trong `lib/Anime.tsx` |
| Giật tiến | `crashZoom` trong `lib/Shots.ts` |
| Gồng chiêu, tên chiêu, cận mắt loé | `ChargeFrame`, `MoveName` (+ `moveNameCues` cho tiếng gồng và tiếng đập chữ), `EyeFlash` trong `lib/Anime.tsx`; xem mẫu ở composition `AnimeDemo` |

### 1. Lấy quy trình của anime làm mẫu

Toei mô tả việc định bố cục và động tác chủ chốt bằng storyboard và bản vẽ chính trước khi ghép nền, hiệu ứng và các lớp hình. Bảng thời gian của anime ghi riêng thời điểm diễn xuất, thoại, máy và hiệu ứng. Áp dụng vào repo bằng cách chốt ba hình **chuẩn bị, tiếp xúc và phản ứng**, rồi ghi frame cho từng lớp. Ở cảnh có lời, neo cả nhóm vào `beat(subs, i)` và chỉ đặt độ lệch tương đối trong nhóm. [Quy trình Toei](https://corp.toei-anim.co.jp/en/company/animation_production.html) · [Bảng thời gian anime](https://animego.erosakuga.com/benkyou/timesheet/).

Shinsaku Kôzuma mô tả Yoshinori Kanada thay đổi số frame giữ mỗi bản vẽ để tạo lực cho động tác. Bài học áp dụng cho SVG là dành thời gian cho dáng người xem cần đọc, rồi tăng khoảng cách vị trí mỗi frame ở pha bùng nổ. Đây là một cách diễn xuất trong anime và có nhiều biến thể. Số frame dưới đây là điểm bắt đầu thử ở 30 fps. [Phỏng vấn Kôzuma](https://fullfrontal.moe/shinsaku-kozuma/) · [Nghiên cứu nhịp và lực căng trong diễn hoạt Kanada](https://iopn.library.illinois.edu/journals/jams/article/download/1195/1175).

### 2. Cách quay và cắt

| Kỹ thuật | Dùng để kể gì | Phiên bản SVG |
|---|---|---|
| **Máy giữ trên dáng có lực** | Tạo căng thẳng trước khi lao hoặc lúc đối thủ đứng thủ. | Giữ máy và thân chính. Cho chân dồn lực, đồng tử lệch nhẹ, bờm, hơi thở hay mưa vẫn chạy. |
| **Pan trên bố cục vẽ dài** | Hé dần con vật hoặc dẫn từ vật chứng tới chủ thể. | Vẽ dư nền theo đúng tuyến máy. Dịch máy theo chiều dài thân ở 16:9 hoặc từ chân lên đầu ở 9:16. Chừa điểm dừng có thông tin mới. |
| **Máy thấp với vật gần che mép** | Tạo uy thế khi sinh vật đáp hoặc trỗi dậy. | Vẽ dáng nhìn từ dưới và một vật nhỏ làm chuẩn. Cho lớp cột hoặc đá lướt sát máy. Nền có phối cảnh ngay trong path. |
| **Cắt theo hướng nhìn** (tính vào hạn mức cắt: cảnh quay trung bình ≥ 3–4 s) | Kể nhân vật vừa phát hiện điểm yếu. | Cho mắt hoặc đầu đổi hướng, cắt sang mục tiêu rồi sang góc trung thấy cự ly thực. Đặt mục tiêu gần vùng mắt người xem đang nhìn. |
| **Cắt theo đà qua vật che** | Đổi góc trong pha đuổi bắt. | Cho cánh hoặc mây phủ khung trong lúc chuyển giữa hai dáng riêng. Giữ hướng bay của chủ thể trước và sau cú cắt. |
| **Giật tiến một nhịp** | Nhấn phát hiện hoặc báo khoảng cách đột ngột thu hẹp. | Thử tiến nhanh trong vài frame rồi giữ ở bố cục đích. Chốt trước nơi sẽ nhìn và vùng chữ. |
| **Tương phản toàn và cận** | Cho thấy sức mạnh qua cả phạm vi lẫn chi tiết. | Toàn đặt nguồn và mục tiêu. Trung đọc hành động. Cận vào chân trụ, đá nứt, cánh rách hoặc vật rơi. Trở về toàn khi vị trí hai bên thay đổi. Ưu tiên di máy trong cùng cảnh hơn là cắt. |

### 3. Hiệu ứng và nhịp diễn xuất

| Kỹ thuật | Cách dựng | Dấu hiệu cần sửa |
|---|---|---|
| **Giữ dáng có chuyển động phụ** | Chọn một dáng rõ, giữ thân lâu hơn đầu, râu, khói và môi trường. Máy có thể đứng yên hoặc trôi nhẹ. | Mọi lớp cùng đứng hoặc trôi cùng tốc độ, cảnh có vẻ treo. |
| **Nhịp thưa rồi dồn** | Dồn trọng tâm chậm, lên tốc nhanh, cho vài dáng biểu cảm rõ. Tính riêng đồng hồ của pose và camera để máy vẫn trượt mượt nếu giữ dáng trong 2–3 frame. | Chuyển sang dáng chính trước khi người xem thấy hướng lực. Rung đều ngoài ý muốn. |
| **Smear** | Vẽ một dáng kéo dài hoặc một mảng nét thuôn nối hai vị trí trong 1–2 frame thử. Đặt theo hướng đầu, móng hay cánh quét rồi trả về dáng rõ. | Bóng kéo dài ngược hướng, tồn tại lâu hoặc làm mất điểm chạm. |
| **Ảnh dư** | Lấy một hoặc hai bóng dáng ở frame trước, giảm sắc độ và đặt sau thân hiện tại. | Người xem đọc thành nhiều con khi cảnh cần đọc góc và cự ly. |
| **Nét tốc độ** | Dùng ít nét đồng hướng với đường lao. Mảng ngoài rìa hỗ trợ thị giác ngoại vi. Tách lớp trước và sau sinh vật khi cần. | Nét chĩa nhiều phía hoặc chạy ngang phụ đề và mắt. |
| **Khung va chạm** | Giữ một pose chạm, đổi sang bóng tương phản hoặc mảng mực trong 2–3 frame (theo CLAUDE.md; `printFrame` mặc định 3), chỉ cho đòn quyết định, tối đa 1 lần mỗi hiệp. Sau đó trở về màu và lộ phản ứng. | Nổi bật hơn cú chạm hoặc thành chuỗi chớp gắt. Ưu tiên thay đổi vùng nhỏ quanh điểm trúng. |
| **Hit-stop** | Dùng `hitstop()` có sẵn (2/3/5 frame theo lực đòn), không làm lại. Cho một số hạt, hơi hoặc âm thanh chạy theo thời gian thật nếu phù hợp. | Trùng động tác nhiều lần, tiếng tới sai frame hoặc có cảm giác toàn video bị lag. |
| **Theo đà và hiệu ứng môi trường** | Thân, đuôi hoặc cánh nhận lực trước khi ổn định. Cho nét cứng của cú trúng tan thành bụi, bọt hoặc hơi loang. | Đối thủ chỉ trượt một khối. Hiệu ứng nổ xa chỗ trúng hoặc diễn ra trước nguyên nhân. |

Giữ **mỗi lúc một hành động chính, tối đa hai FX mạnh**. Một smear nhẹ ở pha lao có thể kết thúc trước khi bật khung va chạm. Khi có thương tích, giữ vết ở đúng bộ phận qua các góc sau. Cận mắt, POV và góc nghiêng dùng khi chúng tiết lộ thông tin mới; cận mắt tối đa 1 lần mỗi hiệp và 3 lần cả tập. Góc thay đổi lớn dùng dáng vẽ riêng để rối phẳng giữ trong giới hạn ±15°.

### 4. Bảng thời gian thử cho một pha ở 30 fps

Ví dụ một sinh vật quật đuôi khiến đối thủ mất vật đang giữ. F0 là **frame tiếp xúc**, quy đổi từ đồng hồ của cảnh.

| Frame tương đối | Rối và máy | Hiệu ứng, tiếng và vật chứng |
|---|---|---|
| −24 đến −12 | Giữ góc trung thấy hai con và vật đang cầm. Bên ra đòn chuyển trọng tâm, bên thủ nhận ra chuyển động. | Môi trường chạy nhẹ. |
| −11 đến −3 | Đuôi thu lại rồi bật. Máy bám đủ để thấy đường lao và vùng sẽ chạm. | Gió hoặc bụi bắt đầu ở nơi có chuyển động. |
| −2 đến −1 | Thử một dáng smear cùng hướng đuôi quét. | Vệt kết thúc trước khi lộ tiếp xúc. |
| 0 đến +2 | Giữ điểm đuôi chạm tay và thân bên trúng bắt đầu phản ứng. | Tiếng chạm tại F0. Chọn khung va chạm hoặc vòng lực theo bối cảnh. |
| +3 đến +14 | Tay bật mở, đối thủ lùi. Máy để vật rời tay còn đọc được. | Vật tiếp tục theo đà. Vết xước bám trên tay. |
| +15 trở đi | Mở khung nếu cần đọc cự ly mới, hoặc cắt cận vật khi nó quyết định nhịp tiếp theo. | Cho môi trường dịu xuống rồi mới nhấn pha mới. |

Trong mã, tận dụng `Moves.ts` cho pose và tín hiệu, `Shots.ts` cho máy, `Impact.tsx` cho nhịp chạm, `CamFx.tsx` và `Anime.tsx` cho lớp hình nếu thích hợp. Neo F0 vào `beat(subs, i)` khi cảnh có lời, không đặt giờ cứng. Khi sắp lại khung thời gian, giữ một mốc chạm chung cho tiếng, pose, hiệu ứng và thương tích. Kiểm tra bản cơ sở ở tốc độ thật trước, rồi bật lần lượt smear, hit-stop hoặc khung va chạm để xem kỹ thuật nào thực sự tăng độ rõ và sức nặng. Phần này nghiên cứu từ tài liệu sản xuất, phỏng vấn và bài phân tích. Bảng thời gian mẫu chưa chạy thử trong Studio.

## Thiết kế bối cảnh SVG có chuyển động và thay đổi theo câu chuyện

**Hướng đề xuất là một địa điểm có hình dáng riêng, có nhịp sống và lưu dấu sự kiện.** Mỗi địa điểm nên nhận ra được qua một hình bóng lớn, một vật mốc và một chất liệu chủ đạo. Khi sinh vật xuất hiện, luồng gió, ánh sáng, mặt nước hoặc đồ vật phản ứng theo vị trí của nó. Khi sự kiện qua đi, khung cảnh còn giữ hậu quả đủ lâu để người xem nhìn thấy.

### Nguồn nghiên cứu và cách chuyển sang dự án

- **Máy quay đa lớp của Disney.** Nền được vẽ trên nhiều lớp kính để thay đổi vị trí tương đối theo độ sâu. Chuyển sang SVG bằng cách chỉ tách những mặt cần dịch khác nhau hoặc che nhau. Cột và hoa văn trên cùng mặt đá nên đi cùng một nhóm. [Walt Disney Family Museum](https://www.waltdisney.org/blog/machine-imagination-walt-disneys-pinocchio-and-multiplane-camera).
- **Thiết kế bối cảnh và camera theo Pixar.** Bối cảnh, cách đặt đạo cụ và khung máy truyền tải tình huống, diễn biến và cảm xúc. Quy đổi thành sơ đồ địa điểm có tuyến hành động, điểm chắn máy và vật chuẩn cho tỷ lệ. [The Science Behind Pixar](https://sciencebehindpixar.org/pipeline/sets-and-cameras).
- **Tạo lớp và lặp họa tiết trong SVG.** Dùng pattern cho nhịp lặp nằm trên cùng mặt. Dùng clip cho ranh giới kiến trúc và mask cho bụi, sương hoặc vùng chuyển sáng. Khi mặt sàn thu về xa, phối cảnh cần được vẽ vào hình hoặc biến đổi cả mặt sàn. Biến đổi mặt sàn cần prop `rx` cho `Plane` (chưa có, thêm tuỳ chọn và chạy pixguard trước) và `Cull` chưa tính đúng cho sàn nằm ngang: xem Checklist nhanh. [MDN về pattern](https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Element/pattern) · [MDN về clip và mask](https://developer.mozilla.org/en-US/docs/Web/SVG/Tutorials/SVG_from_scratch/Clipping_and_masking).
- **Khung phim đã đối chiếu.** HERO khoảng 02:12 cho thấy máy lùi và lộ mặt đứng của vách đá. Spring khoảng 05:44 chuyển từ sương gần sang toàn thung lũng sáng, cho thấy phạm vi tác động. Hai thủ pháp này phù hợp để thiết kế phần địa hình sẽ lộ và phần môi trường sẽ đổi. [Phân tích và mốc hình](PHAN-TICH-KHUNG-HINH-THAM-KHAO.md).

### Dựng từ một chi tiết đến cả địa điểm

| Cấp | Thiết kế | Cách dựng và duyệt |
|---|---|---|
| **Bề mặt** | Chọn cạnh, vết mòn và hoa văn theo vật liệu. Mặt đứng cột có đường chạm và cạnh hắt sáng. Mặt sàn có vết nứt nối qua hai viên gạch. | Vẽ nét theo mặt thấy được, clip vào đúng mảng. Duyệt dưới thang xám để thấy mặt trên, mặt đứng và bóng chân. |
| **Vật mốc** | Chọn một vật có bóng dáng riêng, như vòm sập lệch, trụ chạm sóng hoặc gốc cây ôm đá. Cho nó có công dụng, chẳng hạn che tầm nhìn hoặc chia luồng nước. | Giữ tỷ lệ và phía đặt vật qua các góc. Ghi vết sứt hoặc nét khắc để khi cắt cận vẫn nhận ra. |
| **Không gian** | Bố trí điểm vào, nơi chạm, hướng thoát và vị trí vật chuẩn. Dành vùng trống cho cánh, thân và hiệu ứng chính. | Vẽ sơ đồ từ trên và ba khung toàn, trung, cận. Khi đổi góc lớn, dùng nền vẽ riêng dựa trên sơ đồ đó. |
| **Khí quyển** | Tạo nhịp sống bằng một chuyển động chủ đạo như sương lùa qua cửa, gió kéo cỏ hoặc tia sáng dạt theo sóng. | Tách một lớp gần, một lớp trung và một lớp xa khi chúng có nhiệm vụ khác nhau. Ở khung tĩnh, vẫn phải thấy hướng sáng, chiều sâu và chủ thể. |
| **Sự kiện** | Đặt thứ môi trường sẽ báo trước, thứ phản ứng ở điểm chạm và thứ còn lại sau đó. | Dùng một mốc chung cho pose và môi trường. Tọa độ đòn được đổi sang hệ tọa độ lớp sàn hoặc nước trước khi phát bụi, bọt và vết nứt. |
| **Cả phân đoạn** | Thiết kế màu và độ thoáng theo thế trận. Ví dụ nhìn rõ đường thoát lúc vào trận, tầm thấy thu hẹp khi sương tràn, rồi mở lại khi thế trận đổi. | Duyệt ba khung màu trước, trong và sau. Khóa một vật mốc qua ba trạng thái để người xem vẫn định vị được. |

### Ba loại chuyển động của bối cảnh

1. **Chuyển động do máy.** Tiền cảnh đi nhanh hơn hậu cảnh khi trượt máy. Dùng một vật lướt sát ống kính để lộ thêm không gian. Chừa phần nền ngoài khung theo tuyến máy thực tế, nhất là cuối cú lùi và lúc rung.
2. **Chuyển động tự nhiên.** Khi giữ máy, một lớp vẫn cho biết nơi này đang sống. Rong uốn từ gốc với độ trễ ở ngọn, cỏ chạy theo cụm gió, mây lớn trôi chậm và lớp sương nhỏ đổi hình nhẹ. Lệch pha giữa các cụm để hạn chế cảm giác cả nền lặp cùng nhịp. **Chi phí:** loại chuyển động này từng làm Studio giật ở vs01 (mây `Puff` ~54 node một đám; memo hình theo toạ độ cục bộ nâng S73 từ 10 lên ~16 fps). Memo hình mỗi cụm, chỉ cho vài cụm gần chuyển động riêng, cụm xa đứng yên hoặc trôi cả khối.
3. **Phản ứng có nguyên nhân.** Khi đáp đất, bụi bung tại chân chịu lực, sỏi gần bật sau và vết nứt có thể còn ở cảnh sau. Khi gọi xoáy, rong nghiêng về tâm trước, sau đó bọt chạy theo vòng, cuối cùng vụn đá lắng xuống. Khi có lời, neo sự kiện vào câu đang mô tả nó. Ưu tiên mỗi lúc một vùng chuyển động chính và giữ tối đa hai FX mạnh.

### Bốn mẫu địa điểm cho series

| Địa điểm | Hình ảnh nhận diện | Lúc yên | Lúc hành động và hậu quả |
|---|---|---|---|
| **Hẻm mây** | Hai vách mây lệch nhau, dải trời mở ở giữa, chim hoặc mặt đất xa làm chuẩn. | Lớp xa trôi nhẹ, mây gần thỉnh thoảng che mép. | Cánh hoặc thân mở đường mây theo quỹ đạo. Mép rách tiếp tục cuộn rồi khép dần, để lại đường bay đủ lâu cho cú cắt. |
| **Đấu trường đá mưa** | Sàn lát thu về vòm gãy, rãnh thoát và vân khắc trên trụ. | Mưa nghiêng một hướng, vũng nước phản sáng từng nhịp, mảng đá gần có vệt quệt theo thớ. | Chân dậm làm nước bật và sỏi trượt theo dốc. Tia sét hắt lên đúng mặt trụ quay về nguồn. Vũng gợn và viên đá đã vỡ tiếp tục tồn tại. |
| **Đền chìm** | Cụm bệ đá thấp, phù điêu lá đề hoặc vân sóng, khe sáng từ mặt nước. | Rong gần đi theo dòng, phù sa xa mờ, vài vệt sáng chạy trên mặt đá. | Rong và hạt hút về tâm xoáy trước khi nước đục. Sau đòn, mở khu vực giữa để thấy bên nào còn giữ vị trí. Kiến trúc phía Đông theo mẫu đã duyệt và tránh dáng torii. |
| **Hang dấu tích** | Miệng hang lở theo một hình rõ, ngách tối và mảng phù điêu nằm trong luồng sáng. | Giọt rơi đúng hốc, bụi đi qua luồng sáng, vùng sâu chìm tối. | Hơi thở làm bụi đổi hướng. Va chạm làm mảnh phù điêu rơi khỏi đúng chỗ sứt. Cận dấu sứt có thể dẫn sang đoạn kể truyền thuyết. |

### Bài mẫu 8 giây · sân đá có mưa

- **0–2 giây.** Giữ máy thấp sau mảng trụ. Nhìn thấy vệt mưa trên một vùng sáng, vài gợn ở vũng và đường gạch kéo vào khoảng trống. Trụ mở ra khỏi góc khung để lộ vòm gãy.
- **2–4 giây.** Sinh vật bước vào. Bóng lướt qua hoa văn trước khi thấy thân. Máy dừng đủ lâu để chân trụ, vũng nước và khoảng cách với vòm đều đọc được.
- **4–6 giây.** Chân đáp. Nước bật từ điểm tiếp xúc và lan trên sàn. Một vài sỏi trượt xuống rãnh. Chọn bụi hoặc nước làm hiệu ứng chính theo tình trạng bề mặt.
- **6–8 giây.** Vệt nước yên dần, sỏi nằm ở vị trí mới. Lùi toàn để thấy sinh vật, vòm và phần sàn vừa đổi. Mốc giây là gợi ý cho một cảnh thử không lời. Trong tập đối đầu, 8 s không lời hợp với đoạn mở hiệp, không chen giữa pha đánh.

**Bản dọc** cho máy vén từ vũng nước lên chân và đầu, giữ vòm ở một mép. **Bản ngang** trượt qua trụ, dành phần giữa cho dáng và phía đối diện cho đường thoát. Hai bản dùng chung sơ đồ, màu và tài sản kiến trúc.

### Đưa vào Remotion và kiểm tra

- `env/Versus.tsx` đã có các nhóm trời, đồng hoang, biển, dưới nước và bão. Có thể tận dụng các lớp trước/sau cùng tham số `cam`, `recede`, `depth`, `lit`, `litX` ở những thành phần hỗ trợ. Bước bổ sung quan trọng là gắn sự kiện vào đúng vị trí và giữ trạng thái môi trường qua các cảnh liền nhau.
- `env/Greece.tsx` (vs02) là ví dụ đã áp dụng cẩm nang: `Wash` (màu loang), `LongShadow` (bóng đổ dài), `OliveTree` với `burnt` (cây cháy dần), `SteamColumn`, `Embers`, `PoisonFog`, `lightLevel` (ánh lửa đổi độ sáng). Dùng lại trước khi viết mới.
- **Giữ trạng thái bằng danh sách sự kiện, không bằng biến nhớ.** Remotion tính mỗi khung độc lập và có thể render không theo thứ tự, nên `useState` hay biến đếm sẽ hỏng khi render. Ghi một danh sách sự kiện cố định (cảnh, mốc, vị trí, loại: nứt, vỡ, cháy, ngập…) rồi viết hàm kiểu `envAt(cảnh, t)` trả về những gì đã xảy ra tới thời điểm đó, theo mẫu `woundsAt(side, shot, t)` trong `lib/Wounds.tsx`. Cảnh sau gọi cùng hàm nên vết nứt, sỏi trượt, cây cháy giữ đúng chỗ.
- Với cảnh thử, tách nhóm nền tĩnh, chuyển động nền và phản ứng theo sự kiện. Vẽ chi tiết lớn trước, thêm chi tiết cận sau. Gắn vân giấy vào mặt trang, họa tiết vào mặt khối. Cắt node ngoài khung với biên đủ cho bóng, blur và rung. Mọi thời điểm tính theo frame.
- **Duyệt khung tĩnh.** Tắt chuyển động và xem thu nhỏ. Đọc được địa điểm, mốc tỷ lệ, vùng hành động và nguồn sáng.
- **Duyệt chuyển động.** Xem một lượt chỉ có máy, một lượt thêm nhịp nền, một lượt thêm phản ứng ở mốc chạm. Sau mỗi lượt xác định thông tin mới người xem thấy. Nếu họ chỉ thấy nhiều thứ cùng động, giảm lớp cạnh tranh với chủ thể.
- **Duyệt liên tục.** So hai góc liền nhau và khung sau đòn để thấy vết nứt, vật rơi và mực nước giữ vị trí. So cùng một still nặng trước và sau khi thêm lớp để ước lượng chi phí. Mẫu này là đề xuất nghiên cứu, chưa dựng và đo trong Studio.

## Bối cảnh 2D nhìn như 3D

**Mục tiêu.** Người dùng muốn bối cảnh thật hơn, chất lượng hơn, ra kết quả 2D mà nhìn như 3D. Bản đầu vs02 thiếu khối, thiếu ánh sáng và thiếu lớp, nên nhìn như tranh dán phẳng. Ba nguyên nhân chính làm 2D trông phẳng: mọi vật chỉ có một mảng màu, không có hướng sáng chung, và mọi lớp trôi cùng tốc độ. Sửa theo thứ tự dưới đây. Mỗi bước tự đứng được; dừng ở bước nào vẫn có lợi.

### 1. Một nguồn sáng chính cho cả cảnh
- Chốt hướng ánh sáng chính (ví dụ mặt trời trên trái) và màu ánh sáng, màu bóng cho từng cảnh. Ghi thành hằng số dùng chung, ví dụ `LIGHT = {dir, key, shadow, ambient}`.
- Mọi khối (núi, đá, cột, thân cây, tán lá, gò đất) vẽ **5 vùng sắc độ**: mặt sáng, nửa tối, đường bóng lõi, phản quang, bóng đổ. Tối thiểu có 3 vùng: sáng, tối, bóng đổ. Ranh giới sáng tối đi theo hình khối, không theo khung hình.
- Viền phản sáng mảnh ở cạnh quay về nguồn sáng. Với rối, thêm viền sáng cùng màu ánh sáng ở phía nguồn để ghép rối vào nền.

### 2. Khối thay cho mảng
- **Núi:** chia mặt nghiêng thành các mảng phẳng như đá cắt (2–4 mặt mỗi ngọn), mặt quay về nguồn sáng thì sáng, mặt kia thì tối. Thêm rãnh xói chạy dọc sườn theo hướng trọng lực.
- **Cây:** tán là nhiều cụm lá chồng nhau. Cụm trên và phía nguồn sáng thì sáng, cụm dưới và trong lõi thì tối. Thân có mặt sáng và mặt tối, bóng tán đổ xuống đất.
- **Đá và cột:** vẽ mặt trên, mặt đứng sáng, mặt đứng tối. Cột tròn dùng gradient ngang (sáng ở 1/3 phía nguồn, tối ở mép kia, phản quang mỏng ở mép tối).
- **Mặt đất:** không vẽ một dải. Dùng các mảng đất, cỏ, đá xếp theo đường tụ về chân trời. Vật thu nhỏ và khít dần về xa.

### 3. Phối cảnh thật trong hình
- Chân trời đặt theo độ cao máy. Mọi đường song song trên mặt đất (hàng rào, bờ nước, lối đi, vệt cỏ cháy) chạy về điểm tụ. Kích thước vật giảm dần theo khoảng cách.
- **Mật độ chi tiết giảm theo xa:** gần thì vẽ từng ngọn cỏ, viên sỏi; giữa thì cụm; xa chỉ còn mảng.
- **Sàn nằm ngang bằng CSS 3D:** thêm prop `rx` tuỳ chọn cho `Plane` (mặc định 0, chạy pixguard), xoay 75–85°, vẽ đá lát, vết nứt, bóng lên đó. Lưu ý `Cull` (xem Checklist nhanh).

### 4. Khí quyển và độ sâu
- Mỗi lớp xa hơn thì giảm tương phản, giảm bão hoà và pha về màu không khí của cảnh (`haze` có sẵn trong `Plane`).
- Sương mỏng hoặc bụi nằm GIỮA các lớp (lớp sương ở z giữa núi xa và cây giữa) để tách tầng.
- Tia sáng thể tích (`Rays`, `SunShafts` có sẵn) xuyên qua khe núi, tán cây hoặc khói, cùng hướng với nguồn sáng.
- Độ sâu trường ảnh nhẹ: lớp sát máy và lớp xa nhất mờ chút (`Plane blur`, `Focus`), giữ nét ở vùng hành động.

### 5. Thị sai khi máy chạy
- Tách 5–7 lớp theo `z` (bầu trời, núi xa, núi giữa, đồi gần, mặt đất hành động, tiền cảnh). Lớp gần trôi nhanh, lớp xa trôi chậm. Đây là cảm giác 3D mạnh nhất với chi phí thấp nhất.
- Mỗi cảnh có ít nhất một chuyển động máy nhẹ (trượt, tiến, nghiêng ±12°) để thị sai lộ ra, kể cả cảnh giải thích.
- Tiền cảnh tối sát máy (đá, lau sậy, cành cây) lướt qua mép khung. Lớp này làm khung và tạo chiều sâu.

### 6. Tiếp xúc và phản chiếu
- **Bóng tiếp xúc tối đậm** sát chỗ vật chạm đất (chân cây, chân đá, chân rối), cùng bóng đổ dài nhạt hơn theo hướng sáng (`Shadow`, `LongShadow`).
- **Mặt nước:** phản chiếu hình lật, nhoè dần theo khoảng cách và cắt bởi các vệt sóng ngang. Mép nước có viền sáng mảnh.

### 7. Giới hạn để Studio vẫn mượt
- Gradient và mảng màu rẻ hơn nhiều nét nhỏ: dùng gradient cho khối, chỉ thêm nét chi tiết ở lớp gần.
- Memo hình tĩnh của từng lớp (như mây `Puff` ở vs01), chỉ đổi vị trí theo frame.
- Bóng đổ và phản chiếu dùng path tính sẵn, không dùng filter nặng.
- Đo thời gian chụp still trước và sau. Nếu một cảnh chậm hơn quá ~20% thì giảm chi tiết ở lớp xa trước.

### 8. Duyệt
- **Still xám:** vẫn thấy được hướng sáng, khối của từng núi, cây và đá, và 3 tầng gần, giữa, xa.
- **Tắt rối:** nền tự đứng được như một bức tranh có chiều sâu.
- **Phát cú máy:** thị sai rõ, không lớp nào trượt lệch hay lộ mép.
- **So với bản phẳng:** đặt cạnh nhau cùng khung hình, người xem phải chỉ ra được ngay bản nào "có không gian".

## Bảng nhân vật nhiều góc và quy tắc khớp nối (bổ sung 2026-12-01)
- Mỗi quái vật cần một tờ mẫu nền xám trơn, không bối cảnh: cạnh, trước, sau, trên (nếu nhiều cổ), cận đầu, vật phẩm riêng (gậy, rìu), bản thể phụ. Bối cảnh vẽ riêng sau.
- Checklist một nhân vật SVG trước khi duyệt:
  1. Khớp nối liền (cổ, vai, hông, gối): không viền cứng, không hình tròn dán.
  2. Thứ tự lớp đúng; phần xa tối hơn; mỗi bộ phận là một `<g id>`.
  3. Đầu nhỏ vừa, gai góc; mắt đỏ; răng; sừng cong thon.
  4. Màu và họa tiết đúng nguồn gốc (Hy Lạp: ô liu, hồi văn; Trung Hoa: chàm lam, chu sa, vân văn; Minoa: đỏ cột, xanh Ai Cập; kinh kịch: vàng đồng, đỏ, đen).
  5. Tia phun đi dọc trục đầu; không máu.
  6. So cạnh nhau với mẫu ở độ phóng đại thật, không chỉ ảnh thu nhỏ.
- Quy trình chi tiết và lỗi hay gặp: `docs/KINH-NGHIEM.md` mục "Tạo hình nhân vật SVG theo bảng nhân vật nhiều góc".

