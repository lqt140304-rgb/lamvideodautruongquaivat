# KỊCH BẢN TikTok vs04 · v2 (chờ duyệt) · bản dọc 9:16 quảng cáo "Minotaur vs Ngưu Ma Vương"

Sửa theo góp ý 2026-12-02: (1) hook là cảnh đánh nhau rực lửa, lời kiểu bình luận trận; (2) lời liền mạch, KHÔNG ngắt nghỉ nhiều (bỏ hết thẻ `[short pause]` / `[long pause]`, mỗi hàng là một hơi dài, nối bằng "và", "vậy mà", "nhưng"); (3) kết bằng kêu gọi THEO DÕI KÊNH để video ra là xem ngay (không còn "xem ở link bên dưới"); (4) đổi giọng sang Vietnamese_Serene_Man.

Id `vstt04` (đã đăng ký). Giọng cũ của v1 (12 hàng Nhật Phong) sẽ xoá khi tạo lại. Thẻ `[ ]` tối đa 2 mỗi hàng, không thẻ ngắt nghỉ.

## Hình (lấy từ cảnh đã dựng, không vẽ mới)
- Hàng 1: vs04a cảnh 37–38 (Sừng Định Mệnh: tối màn, sừng đỏ rực, lao húc, Ngưu văng vùi vào gạch). Khung 0 đã là cảnh gồng/húc.
- Hàng 2: vs04a cảnh 96 hoặc 102 (Ngưu lồm cồm bò dậy / nằm lết trong đống đá).
- Hàng 3: vs04a cảnh 31–32 (Ngưu đứng dậy quật một côn, Minotaur văng xuyên tường).
- Hàng 4–7: `MoDau04` như bản v1 (chạy, lộn, húc tường, bị tóm, vung, ném, kẹp, sừng lao tới, nụ cười), cắt dọc theo hành động.
- Hàng 8: dừng hình nụ cười. Hàng 9: thẻ kết.

## Bảng

| số | tên | hình | lời đọc |
|---|---|---|---|
| 1 | Hook · húc | vs04a 37–38, sừng đỏ lao húc, Ngưu văng vào gạch | [dramatic tone] Và đó là Sừng Định Mệnh của Minotaur, cú húc đâm thẳng vào người Ngưu Ma Vương, liệu Ngưu có trụ nổi phát đánh này không? |
| 2 | Hook · lết | vs04a 96/102, Ngưu lết, bò dậy | [worried] Nó bị hất văng, lết trong đống gạch, đòn vừa rồi đủ khiến vị đại tướng năm nào khốn đốn, chuyện này thật hoang đường, |
| 3 | Hook · trả đòn | vs04a 31–32, Ngưu quật, Minotaur xuyên tường | [excited] vậy mà ngay lúc đó Ngưu Ma Vương đứng dậy, tung một đòn trả với hết sức bình sinh! |
| 4 | Chạy · lộn · húc tường | MoDau04 Chase, Vault, húc tường | [fast-paced] Hiệp cuối, Ngưu bị dồn chạy giữa hai bức tường đang khép, nó chống côn lộn qua đầu Minotaur, Minotaur đâm sầm vào tường, |
| 5 | Bắt · vung · ném | MoDau04 Sweep, Caught, Swing, Thrown | [amazed] nhưng Ngưu vừa quật trả thì côn đã bị tóm gọn, Minotaur vung cả Ngưu quét gãy hai cây cột rồi ném đi! |
| 6 | Kẹp · lao | MoDau04 Pinned, Run | [tense] Ngưu kẹt giữa hai bức tường, Minotaur hạ sừng lao tới, trúng cú này là hết trận, |
| 7 | Cười | MoDau04 Stop (sừng khựng, Ngưu cười) | [whispers] vậy mà Ngưu Ma Vương lại cười. |
| 8 | Móc treo | Dừng hình nụ cười, đẩy chậm | [curious] Nó biết gì mà Minotaur không biết? |
| 9 | Kêu gọi | Thẻ kết "THEO DÕI KÊNH · ĐẤU TRƯỜNG QUÁI VẬT · PHẦN 1" | [excited] Bấm theo dõi kênh để khi video ra là xem được ngay. |

## Ước lượng
- Khoảng 690 ký tự ÷ 15,5 ≈ 45 s (Serene_Man có thể đọc nhanh/chậm khác Nhật Phong; đo lại khi có giọng). Hơi dài so với mục tiêu 30–45 s: nếu vượt thì cắt hàng 4 thành một vế.
- Giọng: 9 hàng (~690 ký tự), tốn rất ít credit.

## Chờ người dùng
1. Duyệt lời trên.
2. Giọng Vietnamese_Serene_Man: tên này không có trong kho giọng Vibi tôi tìm được (chỉ thấy các giọng tiếng Việt khác như Trần Tùng, Trung Le, Cuong). Cần mã giọng hoặc tên model bên Vibi/MiniMax mà bạn đang dùng.

## Âm thanh (thêm 2026-12-02, dùng lại file có sẵn của vs04a, KHÔNG tạo mới)
Đặt theo mốc câu sau khi có giọng. Tiếng động ở mức 0,3–0,5 và nhạc ~0,2 để không lấn giọng.
- Nhạc: hàng 1–3 `m2_round1` (trống trận dồn dập, gay cấn); từ hàng 4 tới hết `m5_cliff` (rượt đuổi căng, dừng treo ở cuối). Chuyển bằng fade 0,3 s.
- Hàng 1: `power_charge` (gồng) → `hit_horn` + `hit_body` (húc trúng) → `rubble_shift`.
- Hàng 2: `rubble_shift` (lết trong gạch), thở dốc nhịp bước nặng `giant_step` nhỏ.
- Hàng 3: `staff_whoosh` (quật) → `hit_staff` → `wall_crack_spread` (Minotaur xuyên tường).
- Hàng 4: bước chân dồn `gallop_stone` suốt cảnh chạy, `wall_crack_spread` khi Minotaur đâm tường.
- Hàng 5: `staff_whoosh` khi quật, `hit_staff` khi côn bị tóm, `staff_whoosh` khi vung, `column_break` khi gãy cột.
- Hàng 6: `giant_step` (sừng hạ xuống, lao tới), `stone_scrape_horn`.
- Hàng 7–8: lặng nhạc một nhịp ở "lại cười", rồi `tape_rewind` nhẹ ở móc treo.
- Hàng 9: `title_slam` + `seal_stamp` khi thẻ kết hiện.
