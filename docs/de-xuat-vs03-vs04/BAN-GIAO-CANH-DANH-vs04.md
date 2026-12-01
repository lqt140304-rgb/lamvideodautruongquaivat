# Bàn giao: dựng cảnh đánh vs04 theo kiểu mở đầu mới

Người dùng DUYỆT hook `MoDau04` (`epvs04/ColdOpen.tsx`, 24 s). Đọc kèm `DUNG-vs04.md`, `BIEN-HINH-vs04.md`.

## Yêu cầu của người dùng
- Sau hook vào đánh luôn. Bỏ câu đố A/B, menu chọn, toàn cảnh, bảng luật khỏi mở đầu.
- Đánh dồn dập, có lực: hai con rất khoẻ, sức tàn phá cao. Mỗi đòn nặng phải để lại hậu quả trên sân (tường thủng, hố đất, cột gãy) và GIỮ LẠI ở các cảnh sau.
- Mỗi động tác là hậu quả của động tác trước, không có cảnh đứng tạo dáng chen giữa. Né, chống, bắt vũ khí, ném, dùng tường và cột, không đứng vung qua lại.
- Lời là bình luận viên trận đấu: câu ngắn, bắt đầu đúng lúc hành động xảy ra; không "nhé", "nè", không giảng giải.
- Không nhìn ngang mãi. Không lạm dụng hiệu ứng (hạn mức trong `DUNG-vs04.md`): sức nặng đến từ lấy đà, dừng hình, rung, đá bụi, hố đất.
- Tường không được mỏng như giấy: dùng `HalfWall` (có bề dày) và cho vỡ thật bằng `Debris`.

## Việc
1. Đưa `ColdOpen` vào `ShortVS04` làm mở đầu: cần sửa kịch bản (các hàng 1–7), tạo giọng mới và chạy lại `timing_v2`. Hỏi người dùng trước khi tạo giọng. Mốc `B` trong `ColdOpen` đang đặt cứng: khi có giọng phải đổi sang `beat(subs, i)`.
2. Viết lại lời và biên đạo hiệp 1 (bản đề xuất dưới đây), người dùng duyệt rồi dựng; sau đó hiệp 2–6. `scenes/Round1.tsx` cũ dùng lại từng phần được.
3. Sửa còn cứng: trong đoạn vung, côn đứng thẳng chưa nằm theo tay; lúc lộn chỉ là dáng thu người xoay; nụ cười là nét vẽ thêm; cột trong đoạn vung chỉ văng đá, chưa gãy; mép tường còn lại sau khi vỡ phẳng, cần răng cưa.

## Hiệp 1 đề xuất (chờ duyệt)
| Hình | Bình luận |
|---|---|
| Ngưu phóng to, sừng cào trần | Ngưu Ma Vương phóng to ngay! Muốn kết thúc sớm! |
| Bổ côn, Minotaur lăn né, hố đất | Bổ xuống… trượt! Nứt cả sàn! |
| Bổ tiếp, Minotaur lùi vào lối hẹp | Lại một cú! Lùi… mà khoan, nó lùi vào lối hẹp! |
| Quật ngang, côn kẹt hai vách | Quật ngang… kẹt rồi! |
| Minotaur biến mất, mắt đỏ phía sau | Nó đâu rồi? Sau lưng! |
| Húc liên tiếp, mỗi cú một mảng tường đổ | Trúng! Thêm cú nữa! To quá, xoay không nổi! |
| Thu nhỏ, giật côn, quật Minotaur xuyên tường | Thu nhỏ! Rút được côn… quật! Xuyên tường luôn! |
| Minotaur đứng dậy từ gạch vụn, Sừng Định Mệnh | Đứng dậy rồi… Sừng Định Mệnh! |
| Ngưu nằm trong gạch vụn, 1–0 | Một không, Minotaur! |

## Công cụ sẵn
- `epvs04/moves.ts`: `twoHands`, `nguuReady`, `nguuSweep`, `nguuWalk`, `minoGallop`, `nguuHitFromBehind`, `minoHitFront`.
- `epvs04/Breach.tsx`: `HalfWall` (f ≥ 5 là vỡ), `Debris`, `DustBurst`, `Crater`, `Pile`. `epvs04/kit.tsx`: `MazeSet`, `Mino`, `Nguu`, `MinoFront`, `NguuFront`.
- `spinAt` trong `ColdOpen.tsx`: xoay người quanh giữa thân. `lib/Grapple.tsx`: vật nhau. `lib/SpiritSummon.tsx`, `WeaponCloseup.tsx`, `MoveTitle.tsx`, `ScreenBreak.tsx`, `BeamClash.tsx`: chiêu lớn.

## Luật nhắc lại
Không render video. Không tự chạy ElevenLabs. Kiểm bằng still, `npx tsc -p .`, `bash pixguard.sh check`. Xong thì ghi vào `DUNG-vs04.md`, commit, push.
