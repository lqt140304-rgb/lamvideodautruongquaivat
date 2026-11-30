# Phân tích khung hình tham khảo · 01-12-2026

Đã xem ảnh ghép phủ cả hai MP4, bước lấy mẫu 2 giây cho Short và 5 giây cho phim. Sau đó xem hai dải 12 frame liên tiếp và hai dải lấy mẫu dày hơn quanh cùng các đoạn. Phân tích này dựa trên hình. Mốc thời gian tính theo MP4 được gửi. Cách dựng SVG bên dưới là đề xuất cho dự án.

## The Burglar Who Only Moved Furniture

Video 720×1280, 30 fps, dài 58,42 giây.

- **Khoảng 00:00–00:05.** Bên ngoài cửa sổ → tại ghế sofa → cận chân ghế và thước. Cảnh cận cho người xem thấy chính xác thứ bị dịch chuyển. Trong hồ sơ sinh vật, có thể dùng cùng cấu trúc cho dấu chân, vết cào hoặc viên ngọc rơi.
- **Khoảng 00:22.** Cảnh sát và xe được nhìn qua một vùng tròn tối viền. Hình tròn quy định điểm nhìn, ánh sáng bên ngoài giúp phân biệt hai không gian. Làm bằng một mặt nạ tròn và một nền ngoại cảnh riêng.
- **00:34.30–00:34.67, 12 frame liên tiếp.** F1 còn khe sáng dưới cửa. F2–F4 khe mở thành một dải ngang, lộ một phần thảm và chân mèo. F5–F8 mép cửa đi lên trong khung, còn đường sàn và mép thảm đổi vị trí. F9–F12 mắt rồi tai mèo xuất hiện. Đường sàn, mảng cửa gần và vật ở xa phối hợp để tạo cảm giác máy luồn sát sàn. Chỉ từ hình chưa xác định được họ dùng máy 3D hay ghép lớp.
- **Khoảng 00:35–00:36.2.** Mèo và cảnh người bố trên sofa chồng hình trong lúc chuyển. Bố xuất hiện sát máy, rồi khung mở rộng để đọc được gậy, đèn và dép. Đồ vật nói rõ ông đang canh chừng.

**Bản SVG dễ–vừa.** Vẽ sàn có điểm tụ ngay trong SVG. Đặt nền sau cửa, mèo hoặc sinh vật và mép cửa ở các lớp riêng. Dùng mặt nạ để mở dải nhìn dưới cửa theo từng nhịp. Áp dụng cho cảnh len dưới gầm cầu, nhìn qua mép vách đá hoặc lộ mắt sinh vật phía sau khung cổng.

[Dải frame dưới cửa](ref-frames/short-consecutive.jpg) · [Chuỗi mở rộng](ref-frames/short-detail.jpg)

## Bụi đời vườn chuối

Video 1280×720, 24 fps, dài 5:13,19.

- **Khoảng 00:10–00:20.** Góc cao nhìn chú bé bên hộp, cận mặt trong hộp, rồi chuyển sang bố cục khác với hộp ở tiền cảnh. Miệng hộp, mặt nước và mặt bên tạo chiều sâu ngay khi dừng hình.
- **Khoảng 01:00–01:15.** Từ nhân vật đeo ba lô sang người mẹ nhìn theo, tay thao tác và cận đôi chân. Vật thể, tầm nhìn và tư thế kể được một phần câu chuyện ngay khi bỏ tiếng.
- **Ngay quanh 03:32.17.** Dải liên tiếp cho thấy F1–F5 giữ bố cục cậu bé nằm dưới lá. Từ F6 chuyển thẳng sang trời xanh xám và ngọn chuối. F7–F12 giữ cảnh trời và cây. Góc gần ấm chuyển sang toàn cảnh lạnh, người xem hiểu thời tiết đổi trước khi thấy phản ứng của nhân vật. FFmpeg đánh dấu biến đổi cảnh ở khoảng 212,167 giây, còn ảnh ghép xác nhận đây là cú cắt rõ.
- **Khoảng 03:45–04:10.** Ảnh mẫu cho thấy mưa quanh chòi, nền nhà sáng ở xa, cậu bé ngoài sân và các góc hạ thấp gần mặt đất. Nhà sáng là mốc để đọc hướng và khoảng cách. Vệt mưa và vùng tối giữ được liên hệ giữa các góc.

**Bản SVG dễ.** Dựng hai bố cục có điểm tụ riêng cho cùng địa điểm. Dùng một vật lặp làm mốc, chẳng hạn mái chòi, cổng hoặc thân cây. Đổi nhiệt độ màu qua một cú cắt sang thời tiết rồi trở lại sinh vật để thấy phản ứng. Với góc nằm và góc nhìn từ trên, dùng dáng rối riêng.

[Dải frame chuyển trời](ref-frames/film-consecutive.jpg) · [Chuỗi mở rộng](ref-frames/film-detail.jpg)

## Điều nên thử trước trong dự án

1. **Vẽ phối cảnh ngay trong tấm nền.** Thử sàn lát có đường tụ, mặt trên và mặt bên của đá, bóng tiếp xúc dưới chân. Dùng các lớp 2.5D để thêm độ sâu khi máy di chuyển. Thử mặt sàn CSS xoay riêng nếu cảnh cần đổi phối cảnh liên tục, rồi đối chiếu với bản nền vẽ sẵn.
2. **Cho vật gần máy làm động tác hé lộ.** Mép cửa, gờ đá, cánh hay cột đi qua khung trước. Nhìn thấy một phần, rồi mới đọc được sinh vật. Cho điểm quan trọng nằm ở trung tâm vùng hé lộ.
3. **Cắt vào chứng cứ vật lý.** Vảy rơi, vết nứt, vết móng hoặc ngọc lăn có thể trả lời một câu hỏi hình ảnh. Giữ đủ lâu để người xem nhận ra chi tiết, rồi cắt về phản ứng.
4. **Đổi màu theo sự kiện.** Tạo cặp trước–sau cho cùng địa điểm. Giữ vật mốc và đổi ánh sáng, thời tiết hoặc vùng sáng chính để báo thế trận đổi.

## Phạm vi kiểm tra

Hai cửa sổ ngắn đã được xem ở từng frame mã hóa. Các đoạn còn lại được xem bằng ảnh mẫu định kỳ và chỉ dùng để mô tả những thứ thấy trong ảnh. Hai MP4 chưa được đối chiếu âm thanh. Phần HERO bên dưới có phạm vi kiểm tra riêng. Các nhận xét về VS01 trong ghi chú ban đầu, kể cả chi tiết cổng biển, cần kiểm tra riêng bằng khung hình của dự án.

## HERO · Blender Studio

Đã xem ảnh mẫu mỗi 5 giây trên toàn bản Wikimedia, bốn đoạn lấy mẫu 6 hình/giây và một dải 12 frame liên tiếp quanh cú cắt trên không. Video khoảng 3:57, 23,976 fps. Phân tích dưới đây dựa trên hình.

| Đoạn | Thấy gì qua chuỗi ảnh | Cách áp dụng vào SVG |
|---|---|---|
| 00:17–00:19 | Mắt và vai chiếm phần trên lúc đầu. Khung từ từ dành chỗ cho hai tay và vật sáng. Thành phố và đám đông vẫn neo không gian. | Dịch đích máy từ mặt xuống tay hoặc móng. Dùng một vùng sáng nhỏ trên bộ phận cầm vật. Giữ một đường chân trời hoặc dãy cột ở lớp xa. |
| Quanh 01:22.25–01:22.75 | F1–F3 thấy chân rời đầu khung. F4–F5 còn mây và vệt sáng. F6 cắt sang phương tiện nhìn từ trên, F7–F12 giữ góc mới. Ở đoạn dài hơn, phương tiện lớn dần sau cú cắt. | Cho sinh vật thoát khỏi khung theo hướng đã thiết lập, giữ nền vài frame rồi chuyển sang dáng nhìn từ trên riêng. Tiếp tục tiến máy sau cú cắt để giữ đà. |
| 01:32–01:34 | Mái và cột đứng làm mốc. Tia sét lóe ở phía trên, nhân vật đổi thế, vệt sáng thấp bám theo lúc bật khỏi mái. Máy giữ được đường mái qua phần lớn pha. | Giữ khung đủ rộng để đọc chân trụ và điểm bật. Gắn vệt sáng vào điểm tiếp xúc. Cho mưa chạy trên một lớp riêng để có chuyển động ngay khi máy ổn định. |
| 02:12–02:14 | Khung lùi từ nhóm nhân vật cạnh gốc cây để lộ mặt đá và dải nước bên dưới. Cùng một gốc cây giữ vị trí tương đối, còn phần mới lộ ra cho biết độ cao. | Vẽ mặt trên và mặt đứng của địa hình trong cùng bố cục. Lùi máy để lộ mép vực, kéo dài mặt nước bằng mặt nạ. Áp dụng được cho thành, vách đá và cổng biển. |

**Kết luận.** Ở các đoạn đã soi, cảm giác sâu đến từ nhiều thủ pháp. Bản thân mặt mái, mép đá và địa hình đã mang phối cảnh. Máy mở khung để lộ thêm không gian. Khi góc nhìn thay đổi lớn, cú cắt đưa người xem sang bố cục mới sau khi chủ thể cũ đã đi khỏi khung. Hình ảnh thành phẩm cho thấy các thủ pháp này, còn thông tin Grease Pencil trong không gian 3D đến từ nguồn Blender.

[Ảnh mẫu đầu phim](ref-frames/hero-overview-01.jpg) · [Dải 12 frame cú cắt](ref-frames/hero-82-consecutive.jpg) · [Đoạn mái trong mưa](ref-frames/hero-92.jpg) · [Đoạn lùi khỏi gốc cây](ref-frames/hero-132.jpg).

Khung trích từ HERO của Blender Foundation, đã thu nhỏ và ghép thành bảng ảnh. [Nguồn video](https://commons.wikimedia.org/wiki/File:HERO_-_Blender_Open_Movie-full_movie.webm) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

## Nguồn cần đối chiếu tiếp

- [The Secret of Kells, trailer của Cartoon Saloon](https://www.youtube.com/watch?v=lw2_HZTuQBE). Câu hỏi cho lượt soi khung là họ dùng hình khắc, hoa văn và khoảng trống như thế nào để mắt vẫn tìm đúng chủ thể.
- [The Reward, Sun Creature Studio](https://vimeo.com/126589420). Câu hỏi cho lượt soi khung là nhịp chuẩn bị, hành động và phản ứng được truyền đạt bằng dáng và điểm nhìn ra sao.

Hai nguồn trên đã xác định được bản xem, chưa có chuỗi frame để kiểm chứng các nhận xét về camera.

## The Reward · phân tích ảnh chính thức

Đã xem ảnh giới thiệu tập và ảnh nền công khai trên trang Tales of Alethrion. Hai ảnh cho phép phân tích bố cục và sắc độ. Chưa xác minh được chuyển động hay mốc cắt từ bản phim.

- **Ảnh giới thiệu tập.** Nhân vật gần máy lớn và tối ở trái, nhân vật thứ hai nhỏ hơn ở giữa. Tay và hướng nhìn nối tới cụm vật sáng cạnh gốc cây. Mảng cây tối tự làm khung trên, còn trời và sương sáng tách hai hình người. Trên SVG, đặt vật chứng vào khoảng trống giữa hai dáng rối, cho mắt và đầu xoay trước tay. Dùng một mép sáng trên vật để xác lập điểm nhìn.
- **Ảnh nền thung lũng.** Đá và cây gần mép hình có cạnh rõ. Rừng giữa có nhiều tầng chồng nhau, núi xa chuyển sang xanh nhạt và ít chi tiết. Sườn tuyết và hai dãy núi bao lấy khoảng lõm giữa hình. Có thể vẽ bốn tầng SVG theo sắc độ, giữ trung tâm mở cho đường bay, thêm parallax nhẹ lúc máy trượt. Ở khung dọc, dùng một cây gần máy và một khe núi chạy theo trục dọc để giữ cảm giác sâu.

Nguồn ảnh: [trang tập The Reward](https://www.talesofalethrion.com/episodes) và [trang chủ Tales of Alethrion](https://www.talesofalethrion.com/). [Ảnh giới thiệu](ref-frames/reward-episode.jpg) · [Ảnh nền](ref-frames/reward-background.jpg).

## The Secret of Kells · phân tích minh họa press kit

Phần này dựa trên các trang minh họa đọc được trong press kit. Chưa có dải frame từ trailer.

- **Hoa văn đóng khung vùng đọc.** Bìa bố trí các dải hoa văn sát hai cạnh, thân nhân vật và cuốn sách nằm ở giữa. Trong dự án, có thể đặt hồi văn và vân mây ở mặt cột hoặc mép khung. Giữ khoảng trống quanh mắt, tay và vết thương để khán giả thấy được biểu cảm và kết quả hành động.
- **Tiền cảnh hé mặt.** Một minh họa để các cụm lá bao lấy khuôn mặt, ưu tiên mắt và miệng. Trên SVG, bốn hoặc năm cụm lá với cạnh rõ có thể che phần lớn con vật. Một khoảng mở nhỏ cho mắt lộ trước. Sau đó dịch máy hoặc cho lá tách để lộ thêm đầu và thân. Cách này dùng được với rong, mây, rèm hoặc vòm đá.
- **Nhân vật vượt mép hoa văn.** Trang tóm tắt có hai nhân vật ló qua dải viền trang trí. Có thể ứng dụng bằng hai lớp vẽ cùng một dáng: phần còn trong khung dùng mặt nạ, phần ló ra được đặt trên viền. Thử biến khoảnh khắc này thành chuyển cảnh từ trang hồ sơ sang cảnh sống.

Nguồn: [press kit The Secret of Kells](https://medias.unifrance.org/medias/137/14/69257/presse/brendan-and-the-secret-of-kells-presskit-french.pdf).

## Mẫu kết hợp cho series

**Hé mắt → lộ dáng → mở địa hình.** Dùng mảng lá hoặc khung hoa văn che bớt con vật như minh họa Kells. Đặt vùng sáng và khoảng trống dẫn tới mắt như bố cục ảnh The Reward. Sau đó lùi máy để lộ mặt trên và mặt đứng của địa hình như HERO. Thử bằng một nền có điểm tụ, một rối và hai lớp tiền cảnh. Giữ mắt và hình dáng ở vùng đọc rõ trong cả 9:16 lẫn 16:9.

## Spring · Blender Studio

Đã xem ảnh mẫu mỗi 8 giây trên toàn phim, bốn dải mẫu 3 hình/giây và 12 frame liên tiếp quanh cú đổi góc lúc sinh vật xuất hiện. Bản Wikimedia dài khoảng 7:44, tốc độ 24 fps. Phần này chỉ đối chiếu hình.

| Mốc | Quan sát từ khung hình | Cách thử bằng SVG |
|---|---|---|
| Quanh 02:56.1 | Trong dải 12 frame, F1–F8 nhìn lên một khối sương xanh giữa các cành xiên. F9 cắt thẳng sang góc cao nhìn cô bé áo đỏ ngước lên, giữ tới F12. Tâm nhìn vẫn gần giữa khung. Cú đảo góc nối ánh nhìn và cho thấy tỷ lệ của người đứng dưới. | Dựng hai bản vẽ riêng có chung trục nhìn. Đặt mắt nhân vật nhỏ gần vị trí cụm sáng trong khung trước. Giữ màu môi trường liên tục qua cú cắt. |
| 03:02–03:06 | Trong trường sương ngược sáng, các chi tiết cong và lặp từ mép trên lần lượt đi sâu vào khung. Khán giả đọc cấu trúc và kích thước qua từng phần. | Vẽ vài dải cong lặp nhưng khác kích thước. Dịch chúng qua hai lớp sương mask. Giữ khe sáng ở giữa để đường bao dễ đọc. |
| 03:50–03:54 | Một nguồn cam trong tay chiếu lên ngón và mặt. Đá sau lưng còn xanh lạnh. Mắt nhìn xuống vật sáng phần lớn đoạn rồi ngước lên về cuối. | Dùng một gradient cam được cắt theo mặt và tay, thêm một quầng mềm nhỏ hoà vào nền. Giữ máy ổn định để ánh mắt kể sự thay đổi. |
| 05:44–05:48 | Sương xanh có vệt sáng quét qua khung hẹp. Cảnh sau mở ra toàn thung lũng với cỏ sáng, sương chỉ còn ở vùng xa. Sự kiện được đọc từ tác động lên cả địa hình. | Dựng cặp khung gần và khung toàn của cùng không gian. Dùng mép núi làm mốc, đưa sương xuống lớp xa và đổi màu mặt đất khi cắt toàn. |

**Mẫu dùng lại cho series.** Khi cần giới thiệu một sinh vật khổng lồ, thử ba nhịp: hé một phần cơ thể qua sương, cắt sang góc đối nhìn một nhân vật hoặc vật mốc nhỏ, rồi quay toàn để thấy cả hai cùng địa hình. Khi cần làm rõ ma thuật, đặt nguồn sáng lên đúng bộ phận đang phản ứng trước khi mở rộng hiệu ứng ra khung.

[12 frame đảo góc](ref-frames/spring-cut-frames.jpg) · [Dải hé lộ trong sương](ref-frames/spring-182.jpg) · [Dải nguồn sáng trên mặt](ref-frames/spring-230.jpg) · [Dải mở toàn thung lũng](ref-frames/spring-344.jpg).

Khung trích từ Spring của Blender Foundation, đã thu nhỏ và ghép thành ảnh. [Nguồn video](https://commons.wikimedia.org/wiki/File:Spring_-_Blender_Open_Movie.webm) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

## Llamigos · đối đầu ngắn kể bằng ánh mắt và đạo cụ

Phim Blender Foundation, 2:30,104, 24 fps, 16:9. Đã xem mẫu mỗi 3 giây toàn phim, năm dải 3 hình/giây và 12 frame liên tiếp quanh cú cắt ở khoảng 00:36.8. Phân tích hình, chưa kiểm tra âm thanh.

| Mốc | Chi tiết thấy trực tiếp | Bài học cho dự án |
|---|---|---|
| 00:08–00:12 | Khung ngang ổn định. Con vật hạ đầu tới cụm quả đỏ trên băng, rồi chim cánh cụt lướt ngang rất nhanh. Cụm quả còn hiện rõ và hướng chú ý đổi sang kẻ vừa đi qua. | Dùng một vật mốc nhỏ có màu riêng. Giữ trục máy trong lần đầu để thấy rõ ai muốn vật gì và đối thủ đến từ đâu. |
| 00:22–00:26 | Chim nhìn xuống, ngước sang bên rồi chạy khỏi khung. Nhân vật nằm vẫn còn ở mép trái, tạo đối trọng. Mắt, đầu rồi thân chuyển động lần lượt. | Tách đồng tử, mí, đầu và thân trong rig. Cho mắt đi trước, thân theo sau. Giữ một nhân vật yên để phản ứng của bên kia dễ đọc. |
| Quanh 00:36.8 | F1–F9 là cận con vật hạ rồi nâng đầu và dịch sang phải. F10–F12 cắt xuống sát đường ray. Hai đường ray hội tụ vào đầu tàu nhỏ. | Cắt từ biểu cảm sang nguyên nhân. Vẽ trước điểm tụ và đặt mối nguy tại đó. Cú cắt làm thay đổi câu hỏi của cảnh, từ nhìn nhân vật sang hiểu nó đang phản ứng với thứ gì. |
| 01:20–01:24 | Cỡ cảnh thay đổi liên tục giữa bóng nhỏ trên nền núi, mặt nhân vật và chùm quả đỏ to ở tiền cảnh. Quả xuất hiện lại khi mục tiêu được nhấn mạnh. | Dùng ba bản bố cục riêng để nối quy mô, biểu cảm và mục tiêu. Lặp đúng màu hoặc đường bao của đạo cụ giữa các cỡ. |
| 01:58–02:02 | Từ nhân vật trên mỏm đá cắt sang qua vai. Ban đầu thấy một chim mang quả, rồi lộ thêm cả nhóm. Mảng đầu lớn ở sát máy giữ điểm nhìn. | Hé thông tin theo hai nấc. Dùng mảng đầu hoặc sừng tiền cảnh cố định và dịch khung để mở phần còn lại của cảnh. |

[Dải cắt xuống đường ray](ref-frames/llamigos-cut.jpg) · [Dải mở đầu](ref-frames/llamigos-8.jpg) · [Dải lộ cả nhóm](ref-frames/llamigos-118.jpg).

Khung trích từ phim của Blender Foundation, đã thu nhỏ và ghép bảng ảnh. [Nguồn và thông tin giấy phép](https://commons.wikimedia.org/wiki/File:Caminandes_3_-_Llamigos_-_Blender_Animated_Short.webm).

## Nguồn gần nội dung Hồ sơ sinh vật

- **TED-Ed — The Myth of Hercules: 12 Labors in 8-bits.** Bản phụ đề tiếng Anh được đối chiếu quanh 01:53–02:12. Đoạn chuyển từ nhận diện Hydra khoảng 01:53, sang quy luật mọc hai đầu khoảng 02:01, rồi sang cách chặn tái sinh khoảng 02:08. Đây là phân tích mạch lời, chưa xác nhận hình và nhịp cắt của bản phim. Bài học là trình bày năng lực như một quy luật có điều kiện và kết quả. Dàn cảnh riêng cho ba trạng thái, giữ một góc đủ lâu để người xem so sánh số đầu. [Video TED-Ed](https://www.youtube.com/watch?v=nIIjhAuC76g) · [Bản phụ đề tham chiếu](https://eng.lish.video/watch/TED-Ed/pl/nIIjhAuC76g) · [Dị bản kể ở Getty](https://www.getty.edu/education/k-12-learning/the-twelve-labors-of-herakles/).
- **TED-Ed — The myth of Medusa.** Trang bài học chính thức là nguồn tham khảo cho tập có nhiều dị bản và một năng lực gắn với điểm nhìn. Bài dựng SVG đề xuất là ánh mắt → hình phản chiếu → dấu hiệu hóa đá trong cùng không gian. Đây là ý tưởng của dự án, chưa phải quan sát về góc máy trong video. [Trang bài học](https://ed.ted.com/lessons/the-myth-of-medusa-laura-aitken-burt).
- **Wildlife Professor — Every Mythical Creature Explained.** Danh sách chương công khai đặt Dragon ở 00:00, Phoenix ở 02:19, Kraken ở 11:49 và Hydra ở 12:55. Các chương Kraken và Hydra dài khoảng một phút theo mốc công bố. Có thể dùng làm điểm tìm nguồn và tham khảo cách chia chương cho video tổng hợp. Chưa xác minh nhịp hình, lời hoặc khả năng giữ người xem. [Video và mục lục](https://www.youtube.com/watch?v=E87rLKBMm_g).

## Kỹ thuật ưu tiên rút ra cho Short và Đấu trường

1. **Ghim một chi tiết xuyên qua các cỡ cảnh.** Cụm quả đỏ trong Llamigos cho thấy giá trị của một mốc dễ nhận diện. Chọn vảy đặc biệt, dấu chân, viên ngọc hoặc vật chứng có hình và màu riêng. Trong clip 9:16, giữ chi tiết đó gần cùng vùng đọc qua cú cắt.
2. **Cho thấy quy luật bằng hai trạng thái.** Với Hydra, thử một góc cố định kể một đầu biến mất rồi hai đầu mới chiếm đúng vị trí đó. Chốt ảnh trước, giữa và sau. Mỗi cổ mới cần bóng dáng riêng, tránh chồng lên đầu khác. Dùng cùng bố cục để minh họa trường hợp quy luật bị chặn.
3. **Cắt sang nguyên nhân đúng lúc.** Cho mắt hoặc đầu phản ứng trước, sau đó cắt tới thứ đang gây phản ứng. Dùng `Focus` để thử bản giữ một góc và cắt SVG riêng để thử bản đổi góc. Chọn bản người xem hiểu ngay khi tắt tiếng.
4. **Đưa người xem trở về toàn khi có thông tin mới.** Hai nhân vật, đường di chuyển và vật mốc phải đọc được ở cỡ điện thoại. Giữ máy ở nhịp chuẩn bị để cú bám máy có giá trị ở lúc bùng nổ.
5. **Tách bài học kể chuyện khỏi số liệu hiệu quả.** Các nguồn này giúp đánh giá độ rõ của ảnh và nhịp kể. Mức giữ chân của kênh cần kiểm tra bằng dữ liệu video do kênh đăng, cùng bài thử Studio về bố cục, đồng bộ giọng và nhịp hiệu ứng.
