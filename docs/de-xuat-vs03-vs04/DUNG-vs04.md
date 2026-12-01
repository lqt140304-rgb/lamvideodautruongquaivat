# Dựng vs04: tiến độ

- Khung tập: `epvs04/{index.ts,audio.ts,kit.tsx,scenes/}`; composition `ShortVS04`, `EVS04S<n>`. `duck: 0.35`, `sfxGain: 0.4`, nhãn "HIỆP x/6". Cảnh chưa dựng hiện thẻ số.
- 2026-12-01: dựng cảnh 1–4, 6, 7 (`scenes/Open.tsx`) và hiệp 1, cảnh 8–16 (`scenes/Round1.tsx`). Chờ người dùng duyệt nhịp.
- Quyết định: cảnh 67 dùng Song Phủ bản mới, cảnh 68 Pháp Tướng Bình Thiên, cảnh 37 Nguyên Thần Mê Cung; chỉ lấy thêm cảnh 76, bỏ 74 và 75 (76 chưa thêm vào kịch bản).
- Còn thiếu: nhạc, `gear_grind`, `power_charge`, `title_slam`, tiếng menu chọn (chờ phép tạo ElevenLabs); cảnh 39 chưa gắn vào khung tập (đang là composition thử).
- Chỉ kiểm bằng still; chưa xem chuyển động, chưa nghe. `tsc` đạt, `pixguard` 10/10.
- 2026-12-01 (góp ý hiệp 1): hook mới "Ai đang mặc da ai?" (Minotaur lao vỡ màn, con thứ hai bị rách mặt lộ mắt vàng); `epvs04/moves.ts`: côn cầm hai tay (`twoHands`), `nguuSweep`, `nguuWalk`, `minoGallop`, `nguuHitFromBehind`, `minoHitFront`.
- Kính vỡ: `ScreenRefract` (mỗi mảnh lệch hình, tách màu, đổi sáng; lớp DOM dùng `backdrop-filter`, đặt dưới `ScreenCrack` cùng x, y, k, seed). Aura: `AirWarp` (không khí méo như hơi nóng, giữa người để sạch), đặt ở `fx` của VShot.
- Hạn mức hiệu ứng (người dùng: đừng lạm dụng): mỗi hiệp kính nứt/vỡ chỉ ở chiêu chính (cộng hook), `AirWarp` chỉ ở thị uy và gồng chiêu, chữ tượng thanh 1 lần, nền đổi màu chỉ ở chiêu; đòn thường chỉ dừng hình và bụi đá.
- 2026-12-01: người dùng chê mở đầu khó hiểu, đánh tróng vánh, lời "thảo mai". Bản thử `MoDau04` (`epvs04/ColdOpen.tsx`, 24 s, chưa có giọng): mở ở 3–1, chuỗi đánh nhân quả, nụ cười, tua ngược về 0–0. Cảnh 1–16 cũ giữ trong `ShortVS04` tới khi duyệt. Giọng mới chưa tạo.
- 2026-12-01 (sửa chỗ cứng trong `MoDau04`):
  - Vung: rối Ngưu `armed={false}`, côn vẽ thành một thanh từ nắm tay Minotaur (`minoGripPoint`) tới tay Ngưu ở đầu thân đang xoay.
  - Lộn qua côn: duỗi người, tay vươn lên (`overhead`) → co tròn (`TUCK`) → mở chân đón đất (`stand`), thay cho chỉ xoay dáng co.
  - Nụ cười: thêm `grin` (tuỳ chọn, mặc định 0) vào `NguuViewPose`; khoé miệng và nanh nhếch lên trong rối, bỏ nét cười vẽ đè.
  - Cột: `BrokenColumn` trong `Breach.tsx`: gốc còn lại có răng cưa, thân đổ xoay quanh chân rồi nằm trên sàn (11 khung). Đoạn vung có hai cột gãy (x 520 lúc +0,7 s, x 1400 lúc +0,95 s).
  - Tường vỡ: mép còn lại thụt ra thụt vào từng hàng gạch, mặt cắt sau cũng răng cưa.
  - Kiểm: still khung 92, 100, 150, 205–236, 410; `tsc` đạt; `pixguard` 10/10. Chưa xem chuyển động trong Studio.
- 2026-12-01 (vòng sửa 2 `MoDau04`):
  - Lộn qua côn: khi Ngưu còn bám, côn vẽ từ chân cắm đất (880) tới đúng nắm tay (`nguuRigGeom(...).staffGrip` đổi sang toạ độ cảnh theo xoay của `spinAt`); buông tay ở 42% đường bay rồi côn mới đổ.
  - Đá vụn (`Stones`, mảnh văng lúc bị ném): đổi từ mảnh ngũ giác phẳng sang `Block` có mặt sáng và mặt tối (export từ `Breach.tsx`).
  - Bị kẹp: côn nằm ở tầm nắm tay thật (`nguuFrontGeom` thêm `nearInFrame`, `farInFrame`), chạy từ nắm tay này sang nắm tay kia, võng xuống ngực; trước đó côn nằm ngang bụng, tách khỏi tay.
  - Đã sửa nốt: côn buông ra đổ nằm sàn, đáp đất xong bay về nắm tay trong 0,3 s (Hỗn Thiết Côn nghe lệnh chủ), rối chỉ cầm côn lại khi côn đã tới tay; bị kẹp thì đầu ngẩng hơn, tay hạ chút, côn chạy dưới mõm.
  - Kiểm: still 29 khung toàn đoạn + khung sửa; `tsc` đạt; `pixguard` 10/10.
- 2026-12-01 (mê cung nhìn từ trên, người dùng chê không nhận ra nếu không có lời): thay góc cao của hành lang (chỉ có hoa văn mê cung dưới sàn) bằng `epvs04/MazeAerial.tsx`: mê cung tròn kiểu Crete nhìn chéo từ trên lúc hoàng hôn, 8 vòng tường đồng tâm có bề dày và tường ngang nối vòng, một cổng đá Minoan (sừng thánh trên mái, không phải hai cột đỏ kiểu torii) và cầu qua hào nước, đấu trường ở tâm có hai đấu thủ nhỏ, cung điện cột đỏ trên vách, biển, mặt trời, chim, cây ô liu khung hai góc; máy đẩy chậm vào tâm trong 1,2 s đầu của `Bell`. Bố cục lấy ý từ tranh khắc mê cung Crete người dùng gửi, vẽ mới theo nét cắt giấy.
- 2026-12-02 (vs04 chia 2 phần, kịch bản DUYỆT): tập `vs04a` (Phần 1, 117 hàng) và `vs04b` (Phần 2, 83 hàng) đăng ký trong `eleven.py`, `timing_v2.py` (SILENT_STRETCH 1,2). Giọng Nhật Phong (`6adFm46eyy74snVn6YrT`): 77 câu mới phần 1, 35 câu mới phần 2; 15 câu giữ nguyên chữ chép từ `epvs04/vo` (bảng cuối mỗi kịch bản). File giọng từ hàng 100 trở đi tên 3 chữ số (`116.mp3`), `timing_v2` đọc đúng. Thời lượng thật theo `timing_v2`: phần 1 7:58, phần 2 7:36 (chưa có tiếng động, nhạc). Chưa dựng cảnh, chưa đăng ký composition `ShortVS04A/B` trong `Root.tsx`.
- 2026-12-02 (CTA cuối video): phần 1 thêm hàng 118 (đăng ký, bật chuông chờ phần 2) và 119 (màn hình kết thúc 10 s cho thẻ YouTube); phần 2 thêm hàng 83 (mời xem phần 1 và vs01), 84 (đăng ký), Kết thành 85, 86 màn hình kết thúc 10 s. Giọng hàng 118 đã tạo; hàng 83, 84 của `vs04b` CHƯA có giọng vì tài khoản ElevenLabs hết hạn mức (còn 3 credit, cần 45): khi có hạn mức chạy `python src/eleven.py vo 6adFm46eyy74snVn6YrT 83 84 --ep vs04b` rồi `timing_v2.py --ep vs04b`. Thời lượng theo timing hiện tại: phần 1 8:17, phần 2 8:00 (hai câu CTA chưa có giọng).
- 2026-12-02 (dựng `vs04a` đủ 119 cảnh, CHƯA duyệt, chưa render): `epvs04a/scenes/{Open, Round1, Round2, Round3, Round4, Finale}.tsx`, đồ dùng chung `epvs04a/bits.tsx`.
  - Cảnh 1–15 và 106–116 phát lại `MoDau04` (`ColdOpenAt`), bảng tỉ số 3–1 có sẵn trong đó.
  - `bits.tsx`: ruồi, chuột, chim sẻ cắt giấy (vẽ lại kỹ theo góp ý, bản đầu bị chê đơn giản); `Poof` khói biến hình một đám mây có viền mực chung, xoắn bên trong (bản đầu là các hình tròn rời, người dùng không nhận ra); `WallHole` lỗ thủng nằm trên vách (thay `HalfWall` đứng giữa sàn, bị chê không khớp bộ cảnh); `Colonnade` cột dùng đúng `Column` của bộ cảnh, chỉ đổi sang `BrokenColumn` lúc gãy; `Scar` vết rách mới trên vai Minotaur (rối đã có 3 vạch sẹo cũ nên vết mới phải đỏ, rõ); `slow` xem chậm trên giấy; `EndRound`, `Card`; `minoChop` (thủ → giơ rìu thẳng lưng → bổ) thay dáng `overhead` lắc gập người bị chê kỳ cục; `nguuWalkHere` (dáng `nguuWalk` tự tiến theo thời gian nên rối trôi khỏi khung ở cảnh dài).
  - Bài học: đạo cụ mới phải gắn vào bộ cảnh (trên vách, cùng kiểu cột), không đặt rời giữa sàn; đo vị trí trên still có lưới trước khi vẽ đè lên rối.
  - Hậu quả trên sân: lỗ tường 1 (hiệp 2 luồn qua, hành lang hẹp như hiệp 1), cột gãy 47–49, vách ngõ cụt + vết xước 53 trở đi, vệt cào vách 78–86, vòng móng 74–76, tường thủng 3–4 và cột gãy 100–105.
  - 2026-12-02: người dùng chê lời đọc "lủng củng, buồn ngủ"; DUYỆT lời đọc v2 `KICH-BAN-vs04a-v2-ke-chuyen.md` (kể liền mạch, có thẻ cảm xúc `[ ]` cho `eleven_v3`). `eleven.py` và `timing_v2.py` đã trỏ `vs04a` sang v2; `timing_v2` bỏ thẻ khỏi phụ đề. CHƯA tạo giọng (ElevenLabs hết hạn mức). Khi có hạn mức:
    1. Dời giọng cũ: `git mv spike-remotion/public/epvs04a/vo spike-remotion/public/epvs04a/vo_v1`, chép lại `vo_v1/118.mp3` vào `vo/` (hàng 118 giữ nguyên chữ). `eleven.py` bỏ qua file đã có, nên không dời thì giọng cũ bị giữ.
    2. Thử 5 hàng trước: `python src/eleven.py --ep vs04a vo 6adFm46eyy74snVn6YrT 1 10 31 38 116`, nghe thẻ có ăn không; nếu giọng vẫn đều thì hạ `stability` xuống 0,0 cho riêng tập này.
    3. Tạo phần còn lại, chạy `python src/timing_v2.py --ep vs04a`.
    4. Các cảnh trước không lời nay có lời (danh sách cuối kịch bản v2) đổi sang `beat(subs, i)`; xem lại still.
  - Kiểm: `tsc` sạch; bảng still `spike-remotion/out/vs04a/bang_*.png` (khung 60% mỗi cảnh). Chưa xem chuyển động trong Studio, chưa có tiếng động/nhạc. Không sửa file dùng chung ngoài `epvs04a/` nên không cần `pixguard`.

- 2026-12-02: thêm composition `TikTokVS04` (`spike-remotion/src/epvs04/TikTok.tsx`, 1080×1920, ~27 s): câu 1–10 MoDau04 cắt dọc theo hành động, chữ móc "ĐANG THUA 3–1… VÀ NÓ CƯỜI?", dừng nụ cười 1 s, thẻ "XEM TRẬN ĐẦY ĐỦ" 2,5 s. Chưa render.
