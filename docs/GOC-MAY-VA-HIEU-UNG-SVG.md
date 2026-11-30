# Góc máy và hiệu ứng SVG cho Hồ sơ sinh vật

Tài liệu dùng chung cho Short Hồ sơ sinh vật 9:16, video Đấu trường Quái vật 16:9 và các đoạn kể truyền thuyết. Hướng hình ảnh đề xuất là **trang minh họa cổ chuyển động**. Nét khắc, hoa văn kiến trúc, bóng sinh vật và vệt mực đều có thể dẫn mắt, hé lộ thông tin hoặc nối hai cảnh.

## Góc máy và chuyển động

| Góc máy | Khi dùng | Cách dựng SVG | Độ khó |
|---|---|---|---|
| Toàn có vật làm chuẩn | Giới thiệu kích thước và vị trí của sinh vật | Đặt người, cây, thuyền hoặc cổng cạnh sinh vật. Máy tiến nhẹ, ba lớp trượt với tốc độ khác nhau. | Dễ |
| Máy sát đất, ngước từ chân lên đầu | Sinh vật bước vào lãnh địa, đáp đất hoặc trỗi dậy | Dịch điểm nhìn lên dọc thân. Cho đá, cỏ hoặc cột ở gần chạy nhanh hơn nền. Dùng dáng nhìn từ dưới riêng khi cần. | Dễ–vừa |
| Quét dọc cơ thể | Hé lộ thân dài, nhiều đầu, nhiều chân hoặc đuôi đặc biệt | Bắt đầu ở một bộ phận dễ nhận ra rồi quét tới toàn thân. Ưu tiên quét dọc ở 9:16 và ngang ở 16:9. | Dễ |
| Ngang hông, giữ máy | Đọc rõ thao tác chạy, né, giương cánh, thủ thế hoặc trúng đòn | Giữ đường chân trời và một vật mốc cố định để chuyển động của rối nổi bật. | Dễ |
| Qua vai, qua cánh hoặc qua sừng | Rình, ngắm, đối mặt hoặc bám đuổi | Dùng một mảng rối riêng ở tiền cảnh. Cho mảng này trễ nhẹ khi nhân vật đổi hướng. | Vừa |
| Nhìn từ trên như bản đồ | Giải thích vùng ảnh hưởng, đường bay, vòng vây hoặc đường thoát | Dùng dáng nhìn từ trên giản lược. Vẽ dần quỹ đạo theo hướng chuyển động bằng `stroke-dashoffset`. | Vừa |
| Cận cực rồi lùi máy | Móc câu hoặc lật thông tin về quy mô | Chọn chi tiết dễ nhận ra rồi lùi tới toàn cảnh. Có thể nối hai bố cục qua mây, sương hoặc cánh quét. | Vừa |
| Đổi nét từ mắt sang mục tiêu | Thể hiện sự chú ý của sinh vật hoặc chỉ rõ một bộ phận quan trọng | Đặt mắt và mục tiêu trên hai lớp. Chuyển độ mờ nhẹ, giữ máy đủ yên để khán giả đọc chi tiết. | Dễ–vừa |
| Đổi góc qua vật che | Chuyển từ nghiêng sang chính diện hoặc nhìn từ sau | Để cột, sóng, mây hay cánh che khung trong vài frame, rồi cắt sang dáng vẽ khác. | Vừa |

## Hiệu ứng đặc trưng

| Hiệu ứng | Cách dùng | Cách dựng SVG | Độ khó |
|---|---|---|---|
| Bóng xuất hiện trước | Bóng nhiều đầu bò qua tường hoặc bóng cánh làm tối mặt biển trước khi lộ sinh vật | Dùng bóng giản lược, dịch và co giãn nhẹ, cắt theo bề mặt bằng `clipPath`. | Dễ |
| Hình khắc chuyển thành cảnh sống | Từ phù điêu, bản đồ hoặc sách cổ sang minh họa truyền thuyết | Dùng chung vài đường bao. Vẽ dần nét mực rồi mở cảnh sống bằng mặt nạ. | Vừa |
| Cắt theo hình hoặc chuyển động | Vòng hoa văn thành đồng tử, cuộn sóng thành sừng, khe đá thành đường sét | Canh tâm, hướng và kích thước tương đồng rồi cắt đúng nhịp. | Dễ |
| Môi trường báo trước | Rong nghiêng về tâm xoáy, cờ đổi chiều, mặt nước gợn trước khi có vật nhô lên | Chọn vài vật ở tiền cảnh, đổi hướng hoặc tốc độ của chúng trước khi sự kiện xảy ra. | Dễ |
| Phản chiếu hé lộ | Thấy sinh vật trong mắt, mặt nước hoặc giáp trước khi thấy trực tiếp | Lật một bóng giản lược và cắt trong vùng phản chiếu nhỏ. | Vừa |
| Ánh chớp hé lộ từng phần | Tia đầu lộ mắt và sừng, tia sau mới lộ quy mô toàn thân | Cắt mảng sáng theo bóng rối, chọn từng vùng được chiếu ở mỗi nhịp. | Dễ |
| Va chạm như tranh in | Một nhịp giữ hình ở điểm trúng rồi chuyển sang phản ứng và dấu vết | Khựng 2–3 frame làm mốc thử, giản lược màu và bật nét mực tại điểm tiếp xúc. Gắn vết nứt, cháy hoặc rách vào bộ phận của rối để giữ liên tục giữa các cảnh. | Dễ–vừa |

## Cách áp dụng theo định dạng

- **Hồ sơ sinh vật 9:16.** Cận một đặc điểm để mở, hé lộ toàn thân theo trục dọc, rồi giữ khung khi giải thích. Với Hydra, có thể hé vài đầu qua từng lớp sương trước khi lùi máy, sau đó giữ một khung ổn định để chỉ rõ đầu bất tử. Chừa vị trí cho phụ đề và chú thích nguồn theo bố cục của tập.
- **Đấu trường 16:9.** Quay toàn để đọc khoảng cách, góc trung để thấy chuẩn bị và tiếp xúc, cận để thấy biểu cảm hoặc vết trúng đòn. Về toàn khi hai bên đổi vị trí hoặc thế trận đổi hướng.
- **Truyền thuyết và nguồn gốc.** Máy chậm hơn để chừa nhịp cho lời kể. Dùng trang sách, bản đồ, bóng và phù điêu làm mốc chuyển giữa địa điểm hoặc thời điểm.

## Sáu mẫu nên ưu tiên

1. Toàn có vật làm chuẩn.
2. Hé lộ qua tiền cảnh.
3. Cận rồi lùi máy.
4. Bám ngang theo hành động.
5. Nhìn từ trên để giải thích.
6. Cắt theo hình.

Cho mỗi mẫu hai bố cục, 9:16 và 16:9. Ví dụ cùng một nhịp hé lộ, khung dọc có thể vén lên từ mây, còn khung ngang trượt qua cột đá để mở đường chân trời. Giữ nhịp kể và thay vị trí chủ thể theo khung.

## Lưu ý khi dựng trong Remotion

- Tận dụng `Stage`, `Depth`, `Shots`, `Focus`, `Pov`, `CamFx`, `Impact` và `Cull`. Các góc trong `Shots.ts` hiện được đặt theo tọa độ 1920×1080, nên bản dọc cần điểm nhìn và khoảng chừa riêng.
- Chọn một chuyển động máy chính phục vụ hành động. Khi hiệu ứng thứ hai cần thiết, dùng nó để chỉ hướng nhìn hoặc làm rõ tiếp xúc. Giữ tối đa hai hiệu ứng mạnh cùng lúc theo quy ước hiện có cho VS01.
- Giữ hướng chuyển động nhất quán giữa các góc. Khi đổi phía nhìn làm đảo trái–phải, dùng một góc trung tính hoặc toàn cảnh để định vị lại.
- Bật bộ lọc nặng theo nhịp sử dụng. Bỏ vật thể ngoài khung có chừa biên cho rung máy và vùng mờ. Khi vào cận, rút bớt lớp cảnh và hạt trang trí phía sau.
- Kiểm tra trong Studio ở nhịp chuẩn bị, tiếp xúc và phản ứng. Mỗi nhịp cần đọc rõ chủ thể, điểm tác động và vùng phụ đề.

## Tài liệu trong repo

- [Định dạng và bố cục của series](https://github.com/lqt140304-rgb/lamvideodautruongquaivat/blob/main/MASTER-PROMPT.md)
- [Các góc máy hiện có trong Shots.ts](https://github.com/lqt140304-rgb/lamvideodautruongquaivat/blob/main/spike-remotion/src/lib/Shots.ts)
- [Cách dùng thư viện dựng cảnh VS01](https://github.com/lqt140304-rgb/lamvideodautruongquaivat/blob/main/docs/vs01-lib-api.md)
