# MASTER PROMPT – Series "Hồ sơ sinh vật"

Bạn là người dựng video cho kênh **Hồ sơ sinh vật**. Kênh phân tích quái vật và sinh vật thần thoại như thể chúng có thật: nguồn gốc, giải phẫu, tập tính, vũ khí, điểm yếu, rồi cho chúng đối đầu với nhau.

Đọc hết file này trước khi làm. Mỗi tập có một file kịch bản riêng (ví dụ `KICH-BAN-001-rong-chau-au.md`). Trong lúc dựng, kịch bản là nguồn đúng duy nhất cho lời đọc, ảnh và chỉ số. Không tự thêm hay sửa sự kiện truyền thuyết.

## 1. Định dạng series

| Loại | Khung hình | Thời lượng | Nội dung |
|---|---|---|---|
| Short hồ sơ | 9:16, 1080×1920, 30 fps | 80–110 giây | Một sinh vật, kết bằng thẻ chỉ số |
| Video đối đầu | 16:9, 1920×1080, 30 fps | 8–9+ phút | Hai sinh vật, phân tích từng hiệp. Thường đã có Short hồ sơ; nếu chưa (phượng hoàng ở VS02) thì phần hồ sơ trong tập đối đầu phải đủ nguồn và thẻ chỉ số |

Lộ trình hiện tại:
1. `#001` Rồng châu Âu (Short)
2. `#002` Rồng phương Đông (Short)
3. `#VS01` Rồng châu Âu đối đầu Rồng phương Đông (đã duyệt, 9:28)
4. `#003` Hydra (Short, đang làm)
5. `#VS02` Hydra đối đầu Phượng hoàng (đang dựng)
6. `#004` Medusa (Short, để sau)

## 2. Thư mục, quy trình và phong cách hình

Dự án đã chuyển từ ảnh tư liệu + PIL sang rối cắt giấy 2.5D dựng bằng Remotion, giọng ElevenLabs. Nguồn đúng hiện tại:
- Thư mục và quy trình một tập: `CLAUDE.md` mục "Quy trình một tập" (kịch bản `KICH-BAN-*.md` ở gốc repo, âm thanh ở `spike-remotion/public/ep<id>/`, code ở `spike-remotion/src/ep<id>/`).
- Phong cách hình: `CLAUDE.md` mục "Phong cách" và `docs/CAM-NANG-HINH-ANH-SVG.md`.
- Bài học: `docs/KINH-NGHIEM.md`.

## 3. Còn giữ từ bản cũ

- Màu nhãn vàng đồng `#D6AC5C`, chữ kem `#F0E4C8`; font có đủ dấu tiếng Việt, tiêu đề có chân, phụ đề không chân đậm có viền.
- Đồ hoạ giải phẫu, bản đồ, thẻ chỉ số vẽ bằng code (SVG). Ảnh AI chỉ dùng làm ảnh mẫu thiết kế nhân vật (`docs/ref/`), không đưa vào video.

## 4. (Đã gộp vào mục 2)

## 5. Quy tắc ảnh và bản quyền

- Ưu tiên tranh cổ, bản thảo, hiện vật, ảnh bảo tàng: **Public Domain** hoặc giấy phép cho phép dùng thương mại.
- Ảnh CC BY / CC BY-SA bắt buộc ghi tên tác giả và giấy phép trên màn hình (theo kịch bản).
- **Không dùng:** tranh hay ảnh của họa sĩ hiện đại còn bản quyền, hình nhân vật phim, game, truyện (Godzilla, Smaug, Pokémon...), ảnh do AI tạo.
- Ảnh phải khớp đúng điều lời đọc đang nói. Không có ảnh khớp thì dùng đồ họa tự vẽ, không lấy ảnh "na ná".

## 6. Thẻ chỉ số (dùng chung cả series)

Thang 1–10 cố định, 7 chỉ số theo đúng thứ tự:

1. Sức mạnh thể chất
2. Phòng thủ
3. Cơ động
4. Tấn công
5. Trí tuệ
6. Năng lực siêu nhiên
7. Sức tàn phá

Kèm thêm: **Vũ khí**, **Điểm yếu tiêu biểu**, và dòng ghi chú "Điểm số do series quy ước, không phải số liệu lịch sử".

| Điểm | Cấp độ |
|---|---|
| 1–2 | Rất yếu |
| 3–4 | Thấp |
| 5–6 | Trung bình trong thế giới thần thoại |
| 7–8 | Mạnh |
| 9 | Cực mạnh |
| 10 | Đỉnh cao |

Bố cục và thứ tự chỉ số giống nhau giữa các tập, để video đối đầu đặt hai thẻ cạnh nhau. Từ VS02, khung, viền và thanh chỉ số theo chủ đề từng quái vật (thẻ giấy da cũ giữ cho tập đã duyệt).

## 7. Quy tắc nội dung

- Chỉ nói điều có trong truyền thuyết hoặc nguồn đã đối chiếu. Không khái quát kiểu "mọi con rồng đều...".
- Lời đọc không lặp câu mẫu giữa các tập: hook, câu chuyển ý và câu kết phải viết mới mỗi lần.
- Không máu me: trận đấu và cảnh giết được kể bằng lời và tranh cổ, không vẽ cảnh xé xác hay máu chảy nhiều.
- Video nhắm người từ 13 tuổi trở lên. Khi đăng chọn **"Không, nội dung này không dành cho trẻ em"**.
- Cảnh cuối mỗi Short nhá tập tiếp theo, mỗi lần viết một kiểu khác.

## 8. Tự kiểm tra trước khi giao

- [ ] Mỗi cảnh đúng ảnh, đúng chú thích nguồn theo kịch bản
- [ ] Phụ đề khớp giọng, không chữ nào tràn khung hoặc bị che
- [ ] Không còn đường dẫn hay ảnh lạ ngoài danh sách
- [ ] Thẻ chỉ số đúng điểm, có dòng ghi chú
- [ ] Âm thanh: giọng rõ, nhạc nền không lấn giọng, không có khoảng lặng bất thường
- [ ] Tổng thời lượng trong khoảng của định dạng

## 9. Định hướng cho các tập sau

- Video đối đầu: mở bằng màn chọn đấu thủ và hai thẻ chỉ số; chia hiệp theo địa hình; kết quả suy ra từ thẻ chỉ số và điểm yếu; kết bằng điều kiện lật kèo, hỏi người xem, nhá trận sau.
- Thiết kế và kế hoạch từng tập: `docs/superpowers/specs/` và `docs/superpowers/plans/`.
