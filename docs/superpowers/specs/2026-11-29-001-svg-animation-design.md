# Thiết kế: Short #001 Rồng châu Âu dựng hoàn toàn bằng SVG animation

## Mục đích
Dựng Short #001 mà không cần ảnh tư liệu: mọi hình vẽ bằng code SVG có chuyển động. Đây cũng là khung dựng dùng lại cho #002 và video đối đầu.

## Cách tiếp cận đã cân nhắc
- **A. Toàn bộ bằng SVG (đã chọn):** không cần tải ảnh, không có rủi ro bản quyền. Đổi lại phải bỏ chú thích nguồn và mất chất tranh cổ.
- B. Ảnh tư liệu kết hợp đồ họa SVG: đúng MASTER-PROMPT hơn nhưng cần 6 ảnh. Người dùng không chọn.

## Giữ nguyên
- Lời đọc, tiêu đề cảnh, thẻ chỉ số và dòng ghi chú theo `KICH-BAN-001`.
- Định dạng 1080×1920, 30 fps, dài 80–95 giây. Thời lượng mỗi cảnh bằng độ dài giọng đọc + 0,4 giây.
- Giọng VieNeu-TTS "Hải Đăng". Nhạc nền nhỏ hơn giọng khoảng -22 dB.
- Bảng màu: nền giấy da tối, vàng đồng `#D6AC5C`, chữ kem `#F0E4C8`. Phụ đề trong hộp tối ở 1/5 dưới màn hình.

## Thay đổi so với kịch bản
- **Bỏ chú thích nguồn ảnh**, vì hình là tự vẽ. Chỗ đó thay bằng dòng nhỏ "Minh họa của kênh". Sẽ sửa file kịch bản cho khớp.
- Mỗi cảnh có hình SVG riêng, chuyển động nhẹ, phong cách khắc gỗ/tranh cổ và chỉ dùng 2–3 màu. Không máu me.
  1. Bóng rồng đi ngang trên đầu, người hùng nấp dưới hố. Máy quay zoom vào người hùng.
  2. Trang sách cổ, rồng phun lửa vào voi, chữ "drakōn" hiện dần.
  3. Ba thẻ chi: Chim, Dơi, Rồng (6 chi, nổi bật).
  4. Rồng nằm trên đống vàng, vàng lấp lánh nhẹ, có chiếc cốc.
  5. Chiến binh giơ khiên chắn luồng lửa.
  6. Hố trên lối đi, Fáfnir bò qua, thanh kiếm đâm lên. Hình cắt bóng, không có máu.
  7. Kỵ sĩ cưỡi ngựa đâm giáo kiểu kính màu nhà thờ.
  8. Thẻ chỉ số, các thanh điểm chạy lần lượt.
  9. Đường rồng không cánh uốn lượn vẽ dần ra, chữ nhá tập #002.

## Kỹ thuật (đề xuất của Claude)
- Python sinh SVG cho từng khung hình, nội suy tham số theo thời gian. Rasterize bằng `resvg` hoặc `cairosvg`, ghép bằng ffmpeg.
- Font: Noto Serif và Noto Sans (đủ dấu tiếng Việt), lưu trong `assets/fonts/`.
- Cấu trúc thư mục theo MASTER-PROMPT: `src/`, `audio/001-rong-chau-au/`, `out/001-rong-chau-au.mp4`.
- Nhạc nền: cần người dùng cung cấp file. Nếu không có, xuất video không nhạc và báo lại.

## Không làm
- Mascot (chưa có).
- Hiệu ứng tỏa sáng hay hào quang.
- Vẽ lại y hệt tranh của Rackham, Uccello...

## Phần để người dựng tự quyết
Chi tiết nét vẽ, đường cong chuyển động, màu phụ trong bảng màu đã cho.
