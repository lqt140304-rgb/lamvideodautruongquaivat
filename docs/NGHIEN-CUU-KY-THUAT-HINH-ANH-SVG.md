# Kỹ thuật hình ảnh SVG nên dùng cho Hồ sơ sinh vật và Đấu trường Quái vật

**Nghiên cứu ngày 01-12-2026.** Áp dụng cho Short 9:16, Đấu trường 16:9 và cảnh truyền thuyết. Mục tiêu là hình đẹp, đọc rõ ở kích thước điện thoại và giữ công dựng ở mức dễ đến vừa.

## Kết luận và thứ tự đầu tư

1. **P0 — Bố cục có phối cảnh, vật làm chuẩn và bóng tiếp xúc.** Đây là nền cho mọi cảnh. Chốt hình ở tư thế tĩnh trước khi thêm camera.
2. **P0 — Góc quay có nhiệm vụ và diễn xuất đủ nhịp.** Quay đủ rộng để hiểu vị trí, đủ gần để đọc biểu cảm hoặc đòn trúng. Mỗi chuyển động mạnh cần có dấu hiệu từ nhân vật hoặc môi trường.
3. **P1 — Ánh sáng cục bộ và màu theo diễn biến.** Một điểm sáng có nguồn rõ tạo chiều sâu và cho thấy năng lực đang tác động vào đâu.
4. **P1 — Tiền cảnh hé lộ, phản góc và hoa văn có chức năng.** Dùng như ngôn ngữ riêng của series, nhất là lúc sinh vật xuất hiện và khi kể truyền thuyết.
5. **P2 — Dolly zoom, méo nhiệt, chroma, xoay camera lớn.** Dành cho điểm nhấn sau khi bố cục và nhịp diễn xuất đã rõ. Cảnh đổi góc lớn ưu tiên dáng và nền riêng.

## Căn cứ và giới hạn

- **Chuỗi hình đã xem trực tiếp.** Hai MP4 tham khảo, HERO và Spring. Dải frame cho thấy khe cửa hé lộ con mèo, cú đổi góc trong HERO, phản góc từ sương sang cô bé trong Spring và cú cắt từ chòi lá sang trời giông. [Mốc và ảnh đối chiếu](PHAN-TICH-KHUNG-HINH-THAM-KHAO.md).
- **Ảnh tĩnh.** Ảnh chính thức The Reward dùng để phân tích sắc độ và phân lớp. Minh họa press kit The Secret of Kells dùng để phân tích hoa văn và khoảng trống. Hai nguồn này chưa xác minh được chuyển động máy hoặc điểm cắt.
- **Đối chiếu chuyên môn.** Pixar mô tả lựa chọn bố cục, chuyển động và ống kính theo yêu cầu kể chuyện. Animation Mentor liên hệ độ dài và độ rõ của nhịp chuẩn bị với hành động kế tiếp. Hướng dẫn Blender Studio dùng color script và color key để giữ liên tục ánh sáng giữa cảnh. [Pixar Sets and Cameras](https://sciencebehindpixar.org/pipeline/sets-and-cameras) · [Animation Mentor — Anticipation](https://www.animationmentor.com/blog/anticipation-the-12-basic-principles-of-animation/) · [Blender Studio — Lighting](https://studio.blender.org/tools/pipeline-overview/shot-production/lighting).
- **Phạm vi kỹ thuật.** Đã đối chiếu các thành phần trong cây mã Remotion địa phương. Mức dễ/vừa bên dưới là ước lượng dựa trên tài sản và thành phần sẵn có. Chưa đo hiệu năng hoặc duyệt hình chuyển động của các mẫu đề xuất.

## Ma trận kỹ thuật

| Ưu tiên | Kỹ thuật | Dựng bằng tài sản hiện có | Điều kiện đạt |
|---|---|---|---|
| P0 · Dễ–vừa | **Nền vẽ theo góc máy**. Vẽ sàn hay mặt nước hướng về một vùng tụ. Vẽ cả mặt trên và mặt bên của đá, mái, bậc thềm. | Vẽ nền SVG theo góc, sau đó dùng `Stage` và `Plane` cho tiền cảnh, vùng hành động và hậu cảnh. `Depth.Shadow` là điểm khởi đầu cho bóng tiếp xúc. Thử mặt sàn CSS 3D riêng chỉ ở cảnh cần thay phối cảnh liên tục. | Tắt parallax và xem một still. Thấy được đâu là mặt sàn và chân đang đứng ở đâu. Hàng gạch, chân cột và bóng cùng hợp lý. |
| P0 · Dễ | **Sắc độ dẫn mắt**. Lớp xa ít tương phản, lớp gần có cạnh rõ. Vùng nhận diện chủ thể có tương phản đủ lớn. | Dùng `haze`, mảng màu nền và viền sáng `Depth.Rim`. Kiểm tra bằng bản thu nhỏ, thử xem dưới thang xám. | Mắt tìm đúng đầu, thân hoặc vật quan trọng trong một lượt nhìn. Hoa văn và nền xa còn đọc như bối cảnh. |
| P0 · Dễ–vừa | **Toàn → trung → cận hậu quả**. Mỗi góc trả lời một câu hỏi. | Dùng `Shots` để mở toàn và bám theo. Chọn riêng bố cục dọc và ngang. Dùng dáng khác khi cần thấy mặt trên, mặt dưới hoặc thân nằm. | Hiểu vị trí hai bên và hướng lao. Ở điểm va chạm thấy nguồn lực, điểm trúng và phản ứng. |
| P0 · Vừa | **Đòn có chuẩn bị, tiếp xúc, theo đà và hồi thế**. Động tác thủ và trúng đòn có hình dáng riêng. | `Moves.ts` đã có pha và sự kiện. Chốt cùng một mốc tiếp xúc cho động tác, `Impact`, SFX và thời điểm vết thương mới xuất hiện. Dùng `Wounds` cho trạng thái sau đòn. | Giảm hiệu ứng vẫn hiểu đòn từ đâu tới. Phản ứng có hướng, vết nứt hay vết cháy nằm đúng bộ phận và còn thấy khi đổi góc. |
| P1 · Dễ | **Nguồn sáng chạm lên nhân vật**. Viên ngọc, mắt hay sét sáng có ảnh hưởng lên bề mặt gần. | Gradient cắt theo mặt, tay, vảy. Thêm một quầng riêng và vùng nền giữ màu đối lập. `clipPath` cho mép cứng, `mask` khi cần độ trong chuyển mềm. | Có thể chỉ đúng nguồn phát và vùng nhận sáng. Màu viền khớp phía nguồn sáng. Nét mắt và hình dáng vẫn rõ. |
| P1 · Dễ–vừa | **Hé qua tiền cảnh rồi đảo góc**. Cho thấy một dấu hiệu nhỏ trước khi lộ quy mô. | Mảng lá, mây, cửa hay cột ở lớp gần. Cắt sang người, thuyền, cây hoặc vật chuẩn đặt gần cùng vùng nhìn. Mở toàn sau khi người xem đã định vị. | Khi tạm dừng ở cú cắt, mắt tìm được điểm chính trong góc mới. Vật che đi qua khung có quỹ đạo liên tục. |
| P1 · Dễ | **Cận đồ vật làm chứng cứ**. Thay một đoạn giải thích bằng một hành động có hệ quả. | Vẽ vảy rơi, ngọc lăn, bụi bật tại mép gạch hay vết cào có bóng. Dùng `Focus` hoặc điểm sáng nhỏ để chuyển chú ý. | Xem tắt tiếng vẫn hiểu có điều gì vừa thay đổi. Đạo cụ xuất hiện đúng phía và kích thước tương đối qua góc. |
| P1 · Vừa | **Tranh khắc chuyển sang cảnh sống**. Hoa văn dẫn mắt và định vị văn hóa. | `Ornament` ở khung, cột và gờ mái. Ghép hai đồ hình cùng tâm rồi cắt theo nét, hoặc dùng mặt nạ cho một bộ phận bước qua viền. | Chủ thể còn dễ nhận ra khi thu nhỏ. Họa tiết có vùng nghỉ quanh mặt, điểm trúng và chữ. |
| P2 · Vừa | **Khựng hình và vệt chuyển động**. Làm rõ cú đổi tốc độ hoặc đòn tiếp xúc. | Dùng `hitstop` và `ImpactFx`. Thử 2–3 frame khựng ở 30 fps làm mốc chỉnh. Giữ khoảng trống theo hướng văng. | Khựng đúng điểm trúng và đọc được nhịp tiếp theo khi xem tốc độ thật. Khung hình ổn định đủ để thấy hậu quả. |

[Quy tắc SVG về clip và mask](https://developer.mozilla.org/en-US/docs/Web/SVG/Tutorials/SVG_from_scratch/Clipping_and_masking) · [Animation theo frame trong Remotion](https://www.remotion.dev/docs/troubleshooting/css-animations).

## Ba cảnh kiểm chứng nên dựng

### A. Sinh vật bước ra khỏi sương

Dựng 4–6 giây làm bài thử. Mở ở máy thấp qua tiền cảnh. Cho mắt hoặc sừng ló trước. Cắt phản góc tới người, thuyền hay cột nhỏ làm chuẩn. Lùi toàn để thấy sinh vật và vật chuẩn trên cùng nền. Cảm hứng từ Spring quanh 02:56 và HERO 02:12–02:14.

- **9:16.** Tổ chức theo cao độ, từ vật chuẩn thấp lên đầu sinh vật. Vẽ lại khung, đặt vùng hé ở nửa trên và chừa vùng phụ đề.
- **16:9.** Dùng một vật che sát mép rồi trượt ngang để lộ dáng và địa hình. Giữ khoảng trống bên phía sinh vật sẽ di chuyển.
- **So sánh A/B.** Cùng máy và thời lượng. A giữ nền hiện có, B bổ sung mặt sàn vẽ phối cảnh và bóng tiếp xúc. Chọn bản đứng yên vẫn đọc được độ sâu.

### B. Năng lực có nguồn và đổi sắc theo diễn biến

Dựng cùng một góc trung với ba mốc màu. Trước chiêu giữ nền lạnh. Khi kích hoạt, ánh ấm chỉ chạm vào mắt, vảy hoặc bộ phận gần vật phát sáng. Sau chiêu mới mở toàn để thấy môi trường đổi. Cảm hứng từ Spring 03:50–03:54 và 05:44–05:48.

- Giữ đồng nhất hướng sáng trên 2–3 góc. Giảm bớt sắc bão hòa quanh vùng sáng chính.
- So sánh quầng sáng đơn thuần với quầng cộng vùng ánh sáng cắt theo nhân vật. Đọc mắt và vảy ở kích thước điện thoại trước khi chọn.

### C. Một đòn có hậu quả rõ

Dựng một cảnh 3–5 giây. Cho thấy hai bên và chân trụ. Bên ra đòn chuyển trọng tâm, bên thủ phản ứng. Giữ góc đủ để thấy tiếp xúc, rồi vào cận vết rách hoặc vảy nứt. Quay về góc đọc được việc đổi thế. Vết thương đi theo rig và được giữ ở cảnh kế.

- Đặt máy và thời gian hành động trước. Sau đó thêm một tác động hình chính, chẳng hạn bụi chân hoặc khựng hình, và tiếng đúng điểm chạm.
- Xem bản tắt hiệu ứng và bản có hiệu ứng ở tốc độ thật. Nếu bản cơ sở khó hiểu, sửa dáng và góc trước.
- Kiểm tra frame trước, tại và sau tiếp xúc. Đối chiếu mục tiêu, vị trí hiệu ứng và tiếng. Vết thương đọc rõ cho khán giả 13+, giữ quy ước không máu.

## Cổng kiểm tra chất lượng ở Studio

| Cổng | Thao tác kiểm tra | Tiêu chí qua |
|---|---|---|
| 1. Bố cục | Dừng ở khung mở, giữa và kết. Xem ở kích thước điện thoại. Thử tắt hiệu ứng. | Có chủ thể, hướng nhìn, hành động chính và vùng chữ rõ. Mặt đất và trọng lượng có mốc. |
| 2. Chuyển động | Chạy tốc độ thật rồi tua từng frame quanh cú cắt hoặc va chạm. | Phân biệt nhịp chuẩn bị, hành động và phản ứng. Không mất dấu đối thủ khi đổi bên. Các dáng mới giữ nhận diện. |
| 3. Đồng bộ | Nghe Studio với phụ đề. Đối chiếu âm thanh và hiệu ứng tại mốc thật của cảnh. | Giọng dẫn đúng chi tiết đang xuất hiện. Tiếng đòn trùng tiếp xúc chủ đạo. Khi có hit-stop, kiểm tra đồng thời thời gian hình và tiếng. |
| 4. Liên tục | So lại hai góc liền nhau, hai định dạng và cảnh sau đòn. | Đạo cụ, hướng sáng, bên bị trúng và vết thương giữ đúng vị trí. Cắt gần không mất chi tiết quan trọng ở rìa. |
| 5. Tính ổn định | Tua tới cùng frame từ hai vị trí. Chụp still ở frame nặng và mép góc máy. So A/B cùng quy trình. | Frame lặp cho cùng hình. Lớp bị loại đúng lúc, không nhấp nháy ở mép, không mất bóng hoặc quầng còn lọt khung. Ghi nhận thời gian thật trước khi bổ sung nhiều lớp. |

Máy 2.5D nên chỉ xoay nhẹ trên góc có rối phẳng. Dùng `Cull` với biên dự phòng cho rung, blur và bóng. Chỉ gắn filter nặng trong phần frame dùng tới. Độ rõ và cảm giác lực cần được duyệt khi phát trong Studio. TypeScript và still xác nhận những phần khác của quy trình.

## Áp dụng theo dạng tập

- **Hồ sơ sinh vật.** Cảnh móc cho thấy một đặc điểm lạ, cảnh sau định vị kích thước và môi trường. Khi giải thích nhiều đầu, nhiều chi hoặc điểm yếu, giữ máy ổn định và thay vùng sáng theo câu nói.
- **Đấu trường.** Mỗi hiệp có một cảnh định vị địa hình. Chọn trục di chuyển riêng theo chiến thuật. Đổi cỡ cảnh theo thông tin mới, dùng cận hậu quả để cho thấy đòn trước còn ảnh hưởng.
- **Truyền thuyết.** Dùng hoa văn và kiến trúc như mốc chuyển thời gian, địa điểm và văn hóa. Ưu tiên trường cảnh chậm, vùng sáng nhỏ và cú cắt theo hình.

Đề xuất áp dụng theo ba cảnh kiểm chứng, duyệt chuyển động trong Studio rồi mới dùng rộng. Các nhận xét về chất lượng là tiêu chí kiểm chứng, chưa phải kết quả của một bản triển khai.
