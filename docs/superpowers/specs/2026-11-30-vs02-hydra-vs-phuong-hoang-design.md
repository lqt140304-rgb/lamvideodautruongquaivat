# Thiết kế: Video đối đầu #VS02 – Hydra vs Phượng hoàng

## Mục đích
Đây là trận thứ hai của chuỗi "ĐẤU TRƯỜNG QUÁI VẬT". Ý tưởng chính: **bất tử đấu với bất tử**. Một con chém đầu thì mọc lại hai, một con chết thì tái sinh từ tro. Câu hỏi giữ người xem đến cuối: con nào gục xuống mà không đứng dậy được nữa? (Phượng hoàng gục ở hiệp 3 nhưng đứng dậy; Hydra cuối cùng bị đá đè, không chết nhưng không dậy được. Người dựng quyết định câu chữ, đây là quyết định của Claude.)

**Luật mọc cổ (dùng xuyên suốt):** cổ bị **xé/cắn** (móng, mỏ) thì mọc lại thành hai; cổ bị **lửa đốt** thì cháy đen, không mọc lại. Đầu giữa bất tử, lửa không đốt chết được.

Trận này nối với hai tập trước:
- Cuối VS01 đã có bóng Hydra trong sương.
- Màn chọn đấu thủ của VS01 đã có sẵn hai ô Hydra và phượng hoàng.

## Đã chốt với người dùng
- **Kết cục: phượng hoàng thắng sát nút 3–2.** Hydra kéo trận đấu xuống đầm lầy và dẫn trước 2–1. Phượng hoàng chết hẳn trên màn hình, cháy thành tro. Sau đó nó tái sinh và lật kèo ở hai hiệp cuối.
- **Hình: giữ con rối cắt giấy có khớp.** Không đổi sang nét vẽ anime.
  - **Viền mực liền (`ink="solid"`)**, không dùng viền nét đứt vẽ tay của VS01.
  - Lý do: người dùng thấy viền `sketch` trông mờ và đứt đoạn khi xem phượng hoàng.
- **Dàn dựng mượn từ anime:** gồng chiêu có hào quang, khung va chạm, chữ tên chiêu, cận mắt, màn biến hình cho cảnh tái sinh. Người dùng đã xem thử nét vẽ anime và quyết định không dùng. Chỉ mượn cách dàn dựng.
- Định dạng giống VS01:
  - 16:9, 1920×1080, 30 fps, dài 8–9 phút trở lên;
  - tính thắng theo hiệp, có điều kiện lật kèo, cuối video hỏi người xem;
  - giọng Nhật Phong.
- Làm bản này thay cho short #004 Medusa. Medusa để sau.
- **Short #003 Hydra do tài khoản kia làm trước.** VS02 dùng lại rối Hydra từ #003, nên những chỗ gợi lại #003 (lửa của Iolaus, chỉ số) giữ nguyên. Lời nhá cuối #003 đang hứa tập sau là Medusa: báo bên kia tự quyết sửa hay giữ.

## Luật kế thừa (từ CLAUDE.md, không bàn lại)
- Không có thanh máu. Bảng tỉ số giữ nguyên giữa các hiệp.
- Không có máu.
  - Vết thương phượng hoàng: lông cháy xém, lông rụng, lửa trên người lụi dần.
  - Vết thương Hydra: cổ cháy đen, vảy bong.
  - Vết thương cộng dồn qua các hiệp.
- Mỗi hiệp phải có:
  - gầm thị uy, mỗi con một kiểu riêng;
  - chiêu đặc biệt: tối màn, hiện tên chiêu, gồng chiêu rồi mới tung;
  - đòn đánh theo đúng nhịp: chuẩn bị → ra đòn → trúng → phản ứng.
- Mọi biến cố có nguyên nhân nhìn thấy được.
- Hạn chế cắt cảnh liên tục. Cận mắt chỉ thỉnh thoảng, góc nhìn chủ quan (POV) dùng ít.
- Mỗi lúc chỉ một hành động chính, tối đa 2 hiệu ứng mạnh. Hiệu ứng phải hợp bối cảnh.
- Hai con phải trông hùng vĩ:
  - góc máy thấp ở khoảnh khắc lớn;
  - có vật cho thấy tầm vóc: lau sậy, đàn bò, cây rừng, núi xa;
  - chuyển động nặng.
- Kiểu mới phải là tuỳ chọn bật thêm. #001, #002 và VS01 không được đổi một pixel.
- Không vẽ vật ngoài khung, ít node, filter nhẹ.

## Chỉ số dùng để phân xử
| Chỉ số | Hydra (từ #003) | Phượng hoàng (mới) |
|---|---|---|
| Sức mạnh thể chất | 7 | 5 |
| Phòng thủ | 9 | 6 |
| Cơ động | 3 | 9 |
| Tấn công | 8 | 8 |
| Trí tuệ | 3 | 6 |
| Năng lực siêu nhiên | 8 | 10 |
| Sức tàn phá | 7 | 7 |

**Hydra**
- Vũ khí: chín cái đầu, mọc lại đầu, hơi thở và mật độc, đầu bất tử.
- Điểm yếu: lửa đốt vào cổ vừa bị chém; gắn với đầm lầy; không phối hợp được khi bị đánh dồn.

**Phượng hoàng**
- Vũ khí: lửa của mặt trời, bổ nhào tốc độ cao, tái sinh từ tro.
- Điểm yếu: nước và hơi ẩm làm lửa lụi; lúc vừa tái sinh còn yếu; sức mạnh thể chất thấp, bị quấn là khó thoát.

Ghi chú bắt buộc trên thẻ: "Điểm số do series quy ước, không phải số liệu lịch sử".

## Nguồn tư liệu và cách nói
- **Hydra:** dùng lại nguồn đã kiểm trong #003 (Hesiod, Apollodorus, Hyginus).
- **Phượng hoàng:**
  - Herodotus, *Lịch sử* 2.73: chim từ Ả Rập, 500 năm mới đến một lần, mang xác cha trong quả trứng nhựa trầm đến đền Mặt Trời ở Heliopolis.
  - Ovid, *Biến hình* 15.391–407: làm tổ bằng hương liệu rồi chết; chim mới sinh ra từ thân chim cha.
  - Pliny, *Lịch sử tự nhiên* 10.2.
  - Chuyện "bốc cháy rồi tái sinh từ tro" là truyền thống muộn hơn (Physiologus, Lactantius).
- **Cách nói trong lời đọc:**
  - Chi tiết nào nguồn chắc thì nói thẳng.
  - Chi tiết tái sinh từ tro thì nói "theo các truyền thuyết về sau".
  - Toàn bộ trận đấu là giả định, nói bằng "nếu", "hãy tưởng tượng".
- Chọn **phượng hoàng Hy Lạp – Ai Cập**, không chọn phượng phương Đông, vì cùng gốc với Hydra và có chuyện tái sinh.
  - Hoa văn khung: phương Tây (knotwork, hoạ tiết Hy Lạp, mặt trời Heliopolis).
  - Không dùng vân mây.

## Cấu trúc (khoảng 9 phút)
| Phần | Thời lượng | Nội dung | Kết quả và lý do |
|---|---|---|---|
| Mở đầu nóng | 0:00–0:20 | Lấy nguyên cú đánh đầu hiệp 1: móng phượng hoàng xé đứt một cổ Hydra, cổ cụt co giật rồi mọc lại thành hai, gầm vào phượng hoàng. Hình đứng lại, hiện chữ "Trước đó…" rồi lùi về đấu trường. Dựng một lần, dùng hai chỗ | — |
| Đấu trường và chọn đấu thủ | 0:20–0:50 | Dùng lại màn chọn của VS01: vòng quay khoá P1 là Hydra, P2 là phượng hoàng, chữ "VS" đập xuống | — |
| Hai hồ sơ | 0:50–1:20 | Hai thẻ chỉ số đặt cạnh nhau, chạy nhanh như giao diện game. Cài sẵn ba chi tiết sẽ dùng sau: lửa là điểm yếu Hydra, nước là điểm yếu phượng hoàng, đầu bất tử | — |
| Hiệp 1 · Đồng bằng Argos | 1:20–2:50 | Phượng hoàng bổ nhào đốt cổ. Cổ bị đốt không mọc lại được. Hydra chậm, không với tới được | **Phượng hoàng 1–0.** Cơ động 9 so với 3, lửa đúng điểm yếu |
| Hiệp 2 · Đầm lầy Lerna | 2:50–4:20 | Hydra rút xuống nước. Phượng hoàng sà thấp để đốt thì một cái cổ giấu dưới nước quấn chân, lôi nó xuống. Lửa tắt xèo | **Hydra 1–1.** Sân nhà, Sức mạnh 7 so với 5, nước dập lửa |
| Hiệp 3 · Sương độc | 4:20–5:50 | Ban đêm. Hydra phả hơi độc kín đầm. Lửa phượng hoàng lụi dần, nó rơi xuống đất, cháy thành tro. Màn tối hẳn | **Hydra 1–2.** Phòng thủ 9 và chất độc |
| Hiệp 4 · Tro tàn | 5:50–7:10 | Hydra trườn qua đống tro, tro rực lên. Phượng hoàng tái sinh, rực hơn trước, rồi đốt cháy cánh rừng quanh đầm | **Phượng hoàng 2–2.** Siêu nhiên 10 so với 8 |
| Hiệp 5 · Bình minh trên núi | 7:10–8:20 | Phượng hoàng bay thẳng vào mặt trời lấy lửa, tung chiêu cuối đốt bốn cổ còn lại. Đầu bất tử bị đá đè, mắt vẫn sáng dưới khe đá | **Phượng hoàng 3–2.** Tấn công cộng lửa đúng điểm yếu |
| Phán quyết | 8:20–9:10 | Bảng tỉ số 3–2. Nêu lý do thắng và điều kiện lật kèo. Hỏi người xem. Nhá trận sau | — |

- **Điều kiện lật kèo:** Hydra thắng nếu trận đấu diễn ra hoàn toàn dưới nước hoặc trong mưa bão. Khi đó phượng hoàng không thể tái sinh vì tro bị nước cuốn trôi.
- Lời nhắc ở đầu và cuối video: "Trận đấu giả định, dựa trên truyền thuyết và thẻ chỉ số của series."

## Chi tiết từng hiệp

**Hiệp 1 · Đồng bằng Argos (ban ngày, nắng gắt)**
- Thị uy:
  - Hydra: chín đầu rít lệch nhịp, lắc như sóng; đầu giữa đứng yên nhìn thẳng.
  - Phượng hoàng: xoè cánh, lửa bùng từ chân cánh ra đầu lông, tiếng kêu cao vút.
- Đòn: phượng hoàng bổ nhào, dùng móng xé đứt một cổ. Cổ mọc lại thành hai (cảnh mở đầu nóng). Phượng hoàng hiểu ra: phải dùng lửa.
- Chiêu đặc biệt: **"Bổ Nhào Lửa"**. Một cổ bị đốt cháy đen và không mọc lại. Cài sẵn chi tiết này để hiệp 4 dùng lại.
- Hiệu ứng: bụi, cỏ khô bắt lửa, khói. Có đàn bò bỏ chạy ở xa để cho thấy tầm vóc.

**Hiệp 2 · Đầm lầy Lerna (chiều tà, sương thấp)**
- Thị uy:
  - Hydra: chìm nửa thân, chỉ nhô các đầu lên giữa lau sậy.
  - Phượng hoàng: lượn vòng trên cao, rơi tàn lửa xuống mặt nước, kêu xèo.
- Nguyên nhân thấy được: cảnh mở đầu cho thấy một cái cổ lặn đi dưới nước, nên người xem biết nó đang nấp.
- Chiêu đặc biệt: **"Chín Cổ Siết"**. Cổ dưới nước quấn chân phượng hoàng, các cổ khác cùng quấn vào và lôi nó xuống. Lửa tắt, hơi nước bốc lên.
- Phản ứng: phượng hoàng đập cánh điên cuồng, đạp chân. Nó thoát được nhưng ướt sũng, lửa chỉ còn đốm nhỏ.
- Hiệu ứng: nước bắn, vòng sóng, hơi nước.

**Hiệp 3 · Sương độc (đêm)**
- Thị uy:
  - Hydra: các đầu cùng hít vào, lồng ngực phồng lên.
  - Phượng hoàng: cố bùng lửa nhưng chỉ ra khói.
- Chiêu đặc biệt: **"Hơi Độc Lerna"**. Sương xanh tràn kín màn hình, lửa phượng hoàng lụi dần từng lớp.
- Chuỗi chết, đây là cao trào buồn:
  - rơi chậm, cánh còn cháy lập loè;
  - chạm đất;
  - thân cháy thành tro;
  - màn tối 2 giây, chỉ còn tiếng tàn lửa tí tách.
- Không có máu, không tả cái chết đau đớn. Cảnh nói bằng ánh lửa tắt dần.

**Hiệp 4 · Tro tàn (rạng sáng)**
- Nguyên nhân thấy được: Hydra trườn qua đống tro, đầu giữa khịt vào tro. Tro gặp hơi thở của nó thì rực đỏ lên.
- Màn biến hình **"Tái Sinh"**, dựng như cảnh biến hình anime:
  - tro xoáy thành cột;
  - lộ ra quả trứng nhựa trầm, chi tiết lấy từ Herodotus;
  - trứng nứt;
  - cánh lửa mở ra từng lớp;
  - mắt loé sáng.
  Đây là chiêu đặc biệt lớn nhất tập. Nhạc riêng, dài khoảng 15 giây không lời.
- Phượng hoàng đốt cánh rừng quanh đầm. Chi tiết này gợi lại ngọn lửa của Iolaus trong #003. Mỗi cổ Hydra bị đốt đều không mọc lại.
- Hiệu ứng: tàn lửa bay, khói, cây cháy.

**Hiệp 5 · Bình minh trên núi**
- Thị uy:
  - Hydra còn năm đầu (bốn cổ thường và đầu bất tử), gầm khàn.
  - Phượng hoàng đứng trên đỉnh núi, mặt trời mọc sau lưng.
- Chiêu cuối **"Thiên Hoả"**:
  - phượng hoàng bay thẳng vào vầng mặt trời;
  - màn trắng loá;
  - nó lao xuống như sao băng;
  - khung va chạm đen trắng;
  - các cổ còn lại cháy hết.
- Kết: đầu bất tử không chết. Phượng hoàng đẩy một tảng đá lăn xuống đè lên nó, đúng như thần thoại. Dưới khe đá, mắt rắn vẫn sáng. Đây là câu treo cho trận tái đấu.
- Hiệu ứng: nắng gắt, hơi nóng làm méo hình, đá vỡ.

## Chiêu đặc biệt mang dấu ấn từng quái vật (người dùng duyệt 2026-12-01)

**Nguyên tắc:** mỗi chiêu mượn sức từ chính nguồn sức mạnh của con vật trong truyền thuyết, nên nhìn cách gồng là biết con nào ra chiêu và vì sao chiêu đó mạnh.

| | Phượng hoàng | Hydra |
|---|---|---|
| Nguồn sức | Mặt trời. Khi gồng, nó **hút ánh sáng**: tia nắng uốn về phía nó, bóng đổ dài ra, đĩa mặt trời sau đầu sáng dần. | Đầm lầy và nọc độc. Khi gồng, nó **hút nước và sương**: mặt đầm rút hoặc lặng lại, sương bị kéo về, khe vảy phát sáng xanh độc. |
| Màu | vàng, cam, trắng | xanh lục, đen, tím |
| Hình | vòng tròn mặt trời, lông vũ lửa | xoắn ốc, chín điểm sáng |
| Tiếng | ngân sáng như chuông, lửa bùng | rít trầm, nước sục, nọc kêu xèo |
| Triện | mặt trời có cánh (`wingsun`) | chín chấm (`nine`) |

| Chiêu | Gồng (dấu hiệu thấy trước) | Tung (dấu ấn) | Hậu quả để lại |
|---|---|---|---|
| Bổ Nhào Lửa (cảnh 15) | Đĩa mặt trời xoay, sáng dần; lửa đầu lông bùng từ trong ra ngoài như làn sóng; ngọc 5 dải đuôi sáng | Xếp cánh thành mũi giáo, vệt lửa mang hình 5 dải đuôi | Lông lửa rơi như cánh hoa; cổ trúng lửa đỏ rồi nguội thành đen |
| Chín Cổ Siết (cảnh 25) | Mặt đầm lặng như gương; 9 cặp mắt xanh lần lượt sáng dưới nước; bong bóng xoắn ốc | Nước nổ tung, các cổ xoắn như lò xo rồi quấn | Vòng sóng lan ra; cột hơi nước ở chỗ lửa bị dập |
| Hơi Độc Lerna (cảnh 31) | Các đầu hít vào, thân phồng; vảy dựng lộ ánh xanh tuyến độc; nọc nhỏ xuống đá kêu xèo | 9 luồng sương nhập thành **một con rắn sương khổng lồ** hình Hydra | Cỏ héo rạp theo làn sóng; mặt nước xanh đục |
| Tái Sinh (cảnh 42–43) | Tro xoáy thành cột; tàn đỏ chạy theo vòng xoắn mặt trời | Tro kết thành quả trứng nhựa trầm; trứng nứt theo đường tia nắng; cánh mở từng lớp; đĩa mặt trời bừng thành vầng hoàn chỉnh | Ánh sáng tràn lại cả cảnh; đất in vòng tròn mặt trời cháy xém |
| Thiên Hoả (cảnh 54–55) | Bay vào mặt trời; tia nắng cả cảnh uốn về phía nó; bóng mọi vật dài ra; thân hoá bóng trắng vàng | Lao xuống như sao băng trong **một phượng hoàng lửa khổng lồ** (hồn chiêu) | Nổ hình chữ thập; vòng đất nung chảy thành thuỷ tinh |

**Quy tắc:**
1. **Gồng phải có dấu hiệu thấy trước.** Dấu hiệu là nguyên nhân thấy được, và đối thủ cũng có thể nhận ra.
2. **Ngôn ngữ của hai con không trộn lẫn:** màu, hình, tiếng và triện như bảng trên.
3. **Hiệu ứng mềm, phát sáng, không viền** (`lib/FxAnime.tsx`). Giữ hạn mức 2 hiệu ứng mạnh mỗi lúc. Riêng hai **hồn chiêu** (rắn sương, phượng hoàng lửa khổng lồ) là cao trào, được chiếm cả màn trong lúc tung.
4. **Lời đọc không đổi:** chỉ sửa cột hình trong kịch bản, không phải tạo lại giọng.

## Dàn dựng mượn từ anime (thư viện mới, tuỳ chọn bật thêm)
| Kỹ thuật | Dùng khi nào | Ghi chú |
|---|---|---|
| Khung gồng chiêu | Mọi chiêu đặc biệt | Nền tối, đường tốc độ toả ra từ nhân vật, hào quang theo màu nhân vật (cam lửa / xanh độc) |
| Khung va chạm đen trắng | Đòn trúng quan trọng, tối đa 1 lần mỗi hiệp | 2–3 khung, chỉ còn bóng đen trên nền trắng. Mở rộng từ khung va chạm 1 khung màu đang có |
| Chữ tên chiêu | Mọi chiêu đặc biệt | Chữ lớn đập ngang màn hình kèm dấu triện, có tiếng hô trong lời đọc |
| Cận mắt trước khi ra đòn | Tối đa 1 lần mỗi hiệp | Mắt loé sáng, ánh nhìn lệch đi |
| Màn biến hình | Chỉ cảnh tái sinh | Dựng riêng một lần |
| Đường tốc độ khi bổ nhào | Các pha bổ nhào của phượng hoàng | Nhẹ, không phủ kín màn |

- Hai con có tính cách, thể hiện qua dáng diễn và lời dẫn, không cho nhân vật nói:
  - **Hydra lì lợm**, các đầu như chế nhạo nhau, đầu này táp đầu kia khi bị đốt.
  - **Phượng hoàng kiêu hãnh**, ngã rồi đứng dậy.

## Góc máy và hiệu ứng (áp dụng `docs/GOC-MAY-VA-HIEU-UNG-SVG.md`)
Mỗi cảnh chọn một chuyển động máy chính. Chỉ dùng góc khác khi nó làm rõ nguyên nhân hoặc tầm vóc. Không cắt cảnh liên tục.

| Mẫu trong tài liệu | Dùng ở VS02 | Vì sao hợp |
|---|---|---|
| Toàn có vật làm chuẩn | Hiệp 1: đàn bò và hàng rào cạnh Hydra. Hiệp 5: phượng hoàng trên đỉnh núi, thung lũng xa bên dưới | Cho thấy tầm vóc |
| Máy sát đất ngước lên | Hydra trồi khỏi đầm (thị uy hiệp 2). Phượng hoàng tái sinh vươn lên (hiệp 4) | Hai khoảnh khắc hùng vĩ nhất của mỗi con |
| Quét dọc cơ thể | Hồ sơ Hydra: quét ngang qua chín cổ, dừng ở đầu giữa | Hé lộ "nhiều đầu" từng chút một |
| Ngang hông, giữ máy | Cú xé cổ mở đầu và hiệp 1, cổ mọc lại thành hai | Người xem phải đọc rõ luật mọc cổ ngay lần đầu |
| Qua cánh | Nhìn qua cánh lửa xuống Hydra trước mỗi lần bổ nhào. Dùng lại cho "Thiên Hoả" | Cho thấy phượng hoàng đang ngắm, thay cho góc nhìn chủ quan (POV) |
| Nhìn từ trên như bản đồ | Hiệp 2: nhìn từ trên đầm, vẽ dần đường cổ Hydra lặn dưới nước tới chỗ phượng hoàng sắp sà xuống. Hiệp 4: lửa lan quanh đầm thành vòng vây | Đây là **nguyên nhân thấy được** của cú phục kích và của vòng lửa |
| Cận cực rồi lùi máy | Mở đầu: cận móng xé cổ rồi lùi ra toàn cảnh. Kết hiệp 5: cận mắt dưới khe đá rồi lùi ra thấy tảng đá | Móc câu ở đầu, câu treo ở cuối |
| Đổi nét từ mắt sang mục tiêu | Hiệp 4: mắt đầu giữa Hydra, rồi đống tro còn ấm. Hiệp 5: mắt phượng hoàng, rồi mặt trời | Chỉ rõ con nào đang để ý cái gì trước biến cố |
| Đổi góc qua vật che | Lau sậy (hiệp 2), khói rừng cháy (hiệp 4), sương độc (hiệp 3) | Đổi góc mà không có vết cắt gắt |

| Hiệu ứng trong tài liệu | Dùng ở VS02 |
|---|---|
| Bóng xuất hiện trước | Lúc chọn đấu thủ, bóng chín cổ bò qua vách đấu trường trước khi Hydra hiện ra. Bóng cánh lửa phủ đầm trước khi phượng hoàng sà xuống |
| Hình khắc thành cảnh sống | Hồ sơ Hydra mở từ hình vẽ trên bình gốm Hy Lạp. Hồ sơ phượng hoàng mở từ phù điêu đền Heliopolis. Nối luôn với phần nguồn tư liệu |
| Cắt theo hình | Quả trứng tái sinh khớp với vầng mặt trời (nối hiệp 4 sang hiệp 5). Thân Hydra cuộn khớp với xoáy sương độc |
| Môi trường báo trước | Hiệp 2: lau sậy rạp và bong bóng nổi trước cú phục kích. Hiệp 4: tro rung, tàn đỏ loé trước khi tái sinh |
| Phản chiếu hé lộ | Hiệp 2: thấy phượng hoàng trong mặt nước đen trước, rồi mới thấy cổ rắn dưới bóng đó |
| Ánh chớp hé lộ | Hiệp 3, ban đêm: mỗi lần lửa phượng hoàng loé lên lần cuối lại soi ra thêm vài đầu Hydra trong sương. Dùng ánh lửa thay tia sét |
| Va chạm như tranh in | Gộp với khung va chạm anime: khựng 2–3 khung, giản màu thành nét mực in, vết cháy gắn vào bộ phận rối và giữ qua các cảnh sau |

**Phát triển thêm cho VS02**
- **Lửa là nguồn sáng.** Ở hiệp 3 và hiệp 4, độ sáng cả cảnh đi theo mức lửa của phượng hoàng. Lửa lụi thì cảnh tối dần, đến lúc chết thì tối hẳn. Lúc tái sinh, ánh sáng trở lại từ đống tro. Không cần chữ hay thanh máu, người xem vẫn đọc được sức của phượng hoàng.
- **Hơi nước là dấu vết.** Mỗi lần lửa chạm nước để lại một cột hơi nước bay chậm. Ở cảnh nhìn từ trên, các cột hơi cho thấy phượng hoàng đã bị dìm ở đâu.
- **Cổ cháy đen giữ nguyên.** Cổ đã cháy là một mảnh rối riêng, cụt và đen, ở nguyên đó qua mọi cảnh sau. Người xem tự đếm được còn bao nhiêu đầu mà không cần bảng.

## Thẻ chỉ số theo chủ đề từng quái vật
Người dùng yêu cầu: thẻ không được đơn giản. Mỗi quái vật có khung, viền, nền và thanh chỉ số theo đúng chủ đề của nó.
- **Giữ nguyên thẻ cũ.** Thẻ hiện tại (`lib/Card.tsx`, giấy da và thanh vàng) giữ làm mặc định để #001, #002 và VS01 không đổi pixel nào.
- **Chủ đề mới là tuỳ chọn bật thêm.** Thêm prop `theme` cho thẻ.
- **Dùng lại về sau.** Mỗi quái vật mới sẽ thêm một chủ đề, theo khung chung dưới đây.

| Phần | Hydra · "Bia đá đầm lầy" | Phượng hoàng · "Phù điêu mặt trời" |
|---|---|---|
| Nền | Phiến đá xanh rêu ẩm, vết nứt, rêu bám mép dưới | Đồng nung vàng, tia mặt trời toả từ đỉnh thẻ |
| Viền | Thân rắn vảy quấn quanh khung. Tám đầu rắn nhỏ thò ra ở mép, đầu giữa viền vàng ngự trên đỉnh thẻ | Lông vũ lửa xếp lớp quanh khung. Hai cánh dang từ hai góc trên, đĩa mặt trời Heliopolis trên đỉnh |
| Hoa văn | Dải meander Hy Lạp chạm khắc, phủ rêu | Dải meander vàng, tia mặt trời |
| Chữ tên | Khắc lõm vào đá, nhỏ giọt nước | Chữ vàng nóng, có viền ánh lửa |
| Thanh chỉ số | Thân rắn vảy lục độc trườn dần tới điểm số. Điểm 9–10 có đầu rắn há miệng ở cuối thanh | Vệt lửa cháy dần tới điểm số, đầu thanh có ngọn lửa liếm. Điểm 10 bùng sáng |
| Dòng điểm yếu | Biểu tượng ngọn lửa | Biểu tượng giọt nước |
| Lúc thẻ hiện ra | Sương xanh tràn qua rồi tan, lộ ra thẻ | Mép thẻ cháy sém rồi tự lành lại, gợi chuyện tái sinh |
| Dấu triện | Chín chấm xếp hình cái đầu | Vòng mặt trời có cánh |

- **Màn so hai thẻ.** Thay cho `TwoCards` của VS01. Hai thẻ đặt cạnh nhau, chỉ số nào cao hơn thì thanh bên đó sáng lên.
- **Giữ tính đọc được.** Hoa văn chỉ nằm ở viền. Vùng chữ và thanh giữ nền phẳng, tương phản rõ, đọc được trong 1–2 giây.

## Chất tranh và chiều sâu
Áp dụng mục "Làm SVG có chất tranh vẽ tay và chiều sâu nghệ thuật" trong `docs/CAM-NANG-HINH-ANH-SVG.md`.

**Nhân vật**
- Giữ nét mực liền từng mảnh.
- Thêm vài **nét nhấn dày mỏng**, vẽ bằng path kín thuôn đầu, chỉ ở chỗ có lực:
  - phượng hoàng: dưới mỏ, chỗ cổ gặp ngực, chân trụ;
  - Hydra: chỗ các cổ tách khỏi thân, dưới hàm đầu bất tử.
- Không vẽ thuôn cho mọi đường.

**Bối cảnh**
- **Phân 3 lớp sắc độ** gần, giữa, xa. Vùng tương phản chính dành cho hai sinh vật.
- **Phối cảnh khí quyển theo từng cảnh:**
  - đồng bằng Argos: nền xa nhạt về màu trời nóng;
  - đầm lầy: nền xa sáng và mờ trong sương;
  - đêm sương độc: nền xa chìm tối;
  - rừng cháy: khói cam phủ dày dần;
  - núi lúc bình minh: thung lũng xa nhạt về màu nắng sớm.
- **Màu loang:** mỗi nền 2–3 mảng lớn có biên hữu cơ cùng gradient thấp tương phản.
- **Nét theo thớ vật liệu:** vân đá theo mặt vỡ, lau sậy theo gió, sóng theo mặt nước.

**Ánh sáng và bóng**
- Bóng tiếp xúc nhỏ dưới chân phượng hoàng và dưới thân Hydra (`Shadow`), tách khỏi bóng đổ dài theo hướng nguồn sáng.
- Ở hiệp 3–4, nguồn sáng là lửa phượng hoàng, nên hướng bóng đổi theo vị trí của nó.

**Vân giấy**
- Chỉ dùng trên hai thẻ chỉ số theo chủ đề và trang hồ sơ đứng yên (bình gốm, phù điêu).
- Không dùng trong cảnh đánh, vì dễ moiré, nhấp nháy và thêm node.

**Không dùng**
- `feDisplacementMap` cho viền rối.
- Nét rung kiểu boil.

Chỉ được làm méo ở mép sương độc và mặt nước đầm, với vùng filter giới hạn theo đối tượng.

## Nhân vật (dựng trên khung có sẵn)
**Hydra**
- Thân to, nằm thấp.
- **Dùng lại rối Hydra của short #003** (tài khoản kia đang làm). VS02 chờ #003 xong rồi mới dựng phần Hydra. Phần phượng hoàng, bối cảnh và thư viện dàn dựng anime làm trước được.
- Trạng thái VS02 cần mà #003 có thể chưa có (cổ cháy đen, cổ xé rồi mọc thành hai, khổ 16:9) thì thêm bằng prop bật thêm, không đổi hình của #003.
- Nếu rối #003 chưa có: chín cổ dựng bằng bộ khung thân uốn của rồng phương Đông (`eastSpine`), các cổ lắc lệch pha.
- Đầu giữa to hơn, viền vàng.
- Cổ bị đốt có trạng thái riêng: cụt và cháy đen.
- Số đầu còn sống: vào trận 9 → hiệp 1 bị xé 1 mọc 2 (10), rồi bị đốt 1 (9) → hiệp 2, 3 giữ 9 → hiệp 4 rừng cháy đốt 4 (5) → hiệp 5 đốt 4 cổ còn lại, chỉ còn đầu bất tử (1).

**Phượng hoàng**

**Ảnh mẫu đã duyệt:** `docs/ref/vs02-phuong-hoang-6-goc.webp`. Người dùng tạo bằng ChatGPT để làm khuôn. Rối phải bám đúng ảnh này. Sáu ô trong ảnh:
- nghiêng phải;
- chính diện;
- sau lưng;
- từ trên;
- từ dưới;
- góc thấp 3/4 lúc vươn lên.

Nghiêng trái thì lật ngược ô nghiêng phải.

Các thông số rút từ ảnh:
- **Tỷ lệ:**
  - Thân nhỏ.
  - Sải cánh khoảng 4 lần bề ngang thân.
  - Đuôi dài khoảng 3 lần thân.
  - Cổ dài uốn chữ S, cao bằng thân.
- **Cánh:** dựng cao, 3 tầng.
  - Lông phủ vàng hình vảy ở vai.
  - Lông giữa màu cam.
  - Lông chính dài màu đỏ thẫm. Đầu lông cong thành lưỡi lửa.
- **Đầu:**
  - Chim ưng, mỏ vàng quặp, mắt dữ có gờ mày.
  - Mào gồm khoảng 6 dải lửa dài bay ngược ra sau.
  - Đĩa mặt trời vàng phẳng sau đầu.
- **Thân:**
  - Ngực và mặt trước cổ phủ vảy vàng.
  - Lưng và gáy màu đỏ thẫm.
  - Bụng vàng nhạt có các đốt ngang, thấy rõ ở góc từ dưới.
- **Chân:** vàng, có vảy, mỗi chân 4 vuốt cong.
- **Đuôi:** 5 dải đỏ và cam, có đường nét đứt dọc giữa. Cuối mỗi dải là một khối lửa vàng ôm viên ngọc xanh.
- **Khớp:** đinh tán đồng nhìn thấy được ở vai, khuỷu cánh, hông, gối và gốc đuôi. Đây đúng là các điểm xoay của rối.
- **Màu gần đúng:**

  | Vai trò | Màu |
  |---|---|
  | Đỏ thẫm | `#c62028` |
  | Cam | `#f07a1a` |
  | Hổ phách | `#f5a623` |
  | Vàng | `#f2c230` |
  | Vàng nhạt bụng | `#f7dc6f` |
  | Ngọc | `#2a5aa8` |
  | Đinh tán | `#b5651d` |
  | Viền | nâu đậm `#3a1a0a`, nét đứt |

- **Khung kỹ thuật:**
  - Khung cánh lấy từ `Dragon.tsx`, thay màng cánh bằng 3 tầng lông như trên.
- Đuôi dài dạng dải bay (`Ribbon`).
- Mào dựng như ngọn lửa.
- Trạng thái lửa từ 0 đến 1, nối với vết thương: ướt, lụi, tro, tái sinh.

## Cần làm mới
- Kịch bản `KICH-BAN-VS02-hydra-vs-phuong-hoang.md`, dạng bảng giống VS01.
- Thư mục code `spike-remotion/src/epvs02/`.
- Đăng ký `ShortVS02` và `EVS02S<n>` trong `Root.tsx`.
- Bối cảnh mới: đồng bằng Argos, đầm lầy Lerna (ngày và đêm), rừng cháy, đỉnh núi lúc bình minh.
- Tiếng động mới:
  - tiếng rít nhiều đầu, tiếng phượng hoàng kêu;
  - lửa tắt xèo, tàn lửa tí tách;
  - tiếng tái sinh, tiếng cồng hiệp.
- Nhạc tái sinh riêng.

## Không làm
- Không có thanh máu.
- Không có máu, không có cảnh chặt đầu bằng kiếm. Ở VS02 cổ chỉ bị lửa đốt.
- Không dùng phượng phương Đông, không dùng vân mây.
- Không có Heracles hay Iolaus trên màn hình. Chỉ nhắc đến khi cần.
- Không render trước khi người dùng duyệt trên Studio.

## Để người dựng tự quyết
- Bố cục từng khung hình và chuyển động camera cụ thể.
- Số cảnh cụ thể. Tổng độ dài phải trên 8 phút sau khi đo giọng thật.
- Màu chi tiết của hai nhân vật. Hướng chung: Hydra xanh rêu và lục độc, phượng hoàng cam, đỏ và vàng.
