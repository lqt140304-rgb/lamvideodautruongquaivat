# Dàn dựng vs04 (Minotaur vs Ngưu Ma Vương): góc máy, aura, dấu ấn hình và tiếng

Đề xuất 2026-12-01, CHƯA DUYỆT. Kịch bản: `KICH-BAN-DE-XUAT-minotaur-vs-nguu-ma-vuong.md` (đã duyệt, 8:33 gồm cảnh 65). Bối cảnh: `env/Maze.tsx`. Hiệu ứng: `lib/StoneFx.tsx`, `lib/Impact.tsx`.
Thủ pháp lấy từ ngữ pháp chung của phim hành động, võ thuật, phim quái vật khổng lồ và anime chiến đấu; không chép cảnh của phim nào.

## 1. Từ điển góc máy theo cảm xúc

Rối chỉ có 3 góc vẽ (ngang, chính diện, sau lưng) và không xoay quá ±15°. Mọi góc dưới đây tạo bằng camera 2.5D (`vcam`, `lib/Shots.ts`), đổi góc vẽ của rối, và sắp xếp lớp.

| Cảm xúc / nhịp | Góc máy | Công cụ có sẵn | Thêm mới |
|---|---|---|---|
| Choáng ngợp, tầm vóc | toàn cảnh rộng có vật chuẩn (dơi, cột, người nhỏ ở cửa) rồi lùi máy | `establishing`, `crane(up)` | |
| Uy quyền, áp đảo | góc thấp nhìn lên, ngược sáng, máy đẩy chậm | `lowHero`, `wormsEye` | viền sáng màu riêng (`Rim`) |
| Yếu thế, bị dồn | góc cao nhìn xuống, khung chật | `birdsEye`, `crane(down)` | |
| Căng thẳng trước đòn | máy đẩy rất chậm vào mặt, nghiêng 5–9° | `dutch`, `dollyZoom` | |
| Đối đầu | hai con đối xứng hai bên khung, cắt qua lại qua vai | `faceToFace`, `overShoulder` | **khung chia đôi** (2 khung dọc, mỗi con một nửa) |
| Đòn trúng | crash zoom + dừng hình + rung | `crashZoom`, `hitstop`, `withShake` | **đổi tốc độ**: chậm ở lúc chạm, nhanh lúc văng |
| Rượt đuổi | máy chạy ngang theo nhân vật qua hành lang (một cú dài, không cắt) | `chaseBehind`, `leadFront` | **cú máy dài xuyên tường vỡ** |
| Mê cung, mưu mẹo | nhìn thẳng từ trên xuống như bản đồ, thấy ngã rẽ và hai chấm đuổi nhau | `birdsEye` | **rối nhìn từ trên** (bóng đen đơn giản) |
| Hé lộ | chuyển nét từ tiền cảnh sang hậu cảnh; máy trượt ngang lộ dần | `rackFocus`, `orbit` | |
| Phản ứng | cắt sang thứ thứ ba phản ứng: dơi bay vọt, đá lăn, bụi rơi | | |
| Khoảnh khắc lớn | màn tối, chỉ còn bóng đen ngược sáng | `ImpactFrame mode="silhouette"` | |
| Chuyển cảnh | quét máy (whip pan) hoặc nối hình (sừng → sừng, bụi → mây) | `SpeedLines`, `MotionSmear` | |

Giữ luật đã có: mỗi cú máy trung bình ≥ 3–4 s, ưu tiên di máy thay vì cắt; cận mắt tối đa 3 lần cả tập; không POV; tối đa 2 hiệu ứng mạnh cùng lúc.

## 2. Aura (khoảnh khắc "ngầu", nhân vật khoe khí thế)

Mỗi con một bộ aura riêng, dùng ở: thị uy đầu hiệp, gồng chiêu, đứng dậy sau đòn, thắng hiệp.

| | Minotaur: "Hơi thở đỏ" | Ngưu Ma Vương: "Mây vàng" |
|---|---|---|
| Hình | hơi thở đỏ như than hồng phụt từ mũi, xoáy bụi quanh móng, viền sáng đỏ, sừng loé một vệt sáng | mây tường vân vàng trắng cuộn quanh chân, áo choàng bay ngược gió, viền sáng vàng, gậy để lại vệt mây khi xoay |
| Tiếng | tiếng thở phì trầm + một nhịp tim trống trầm | một tiếng chiêng xa + tiếng cười khẩy trầm (không thành lời) |
| Dáng | khom, đầu hạ, móng cào đất, bất động rồi ngẩng phắt | đứng thẳng, nghiêng đầu, gậy vác vai, hờ hững |

Thủ pháp aura: chậm lại (đổi tốc độ), đá vụn nhỏ lơ lửng quanh chân, gió thổi một hướng, ngược sáng, máy thấp đẩy chậm, nhạc lặng đi một nhịp.

**Đề xuất thêm 3 cảnh aura không lời** (nối cuối bảng, `[chèn sau N]`, cần duyệt):
- **74 Ra sân** [chèn sau 7], 6 s: hai con bước vào từ hai đầu hành lang, máy thấp, ngược sáng, bụi lơ lửng; dừng ở thế đối đầu khung chia đôi.
- **75 Đứng dậy** [chèn sau 33], 3 s: Minotaur sau khi lật kèo hiệp 3 quay lưng bước đi chậm, hơi thở đỏ, máy thấp sau lưng.
- **76 Nguyên hình** [chèn sau 52], 4 s: Ngưu khổng lồ hiện từ mây, máy dưới chân lia lên tận đầu (`crane(up)` + `wormsEye`), Minotaur bé xíu ở góc khung.
Tổng thêm khoảng 15 s. (Số 66–73 đã dùng cho cảnh biến hình trong `BIEN-HINH-vs04.md`; số hàng phải liền mạch vì `eleven.py`/`timing_v2.py` đánh số theo vị trí hàng.)

## 3. Dấu ấn riêng của kênh (VFX + SFX) — "Giấy và Ấn"

Kênh là rối cắt giấy, nên dấu ấn đi theo chất giấy. Dùng lại ở mọi tập sau.
- **Giấy vụn trong đòn nặng**: ngoài bụi đá, vài mảnh giấy vụn cùng màu nhân vật bay ra (nhỏ, ít). Tiếng: một tiếng giấy phập rất nhẹ lẫn trong tiếng đòn.
- **Xé khung cho đòn quyết định** (thay khung tranh in, tối đa 1 lần mỗi hiệp): màn hình rách chéo như tờ giấy trong 4–6 khung, lộ nền mực đen trắng, rồi liền lại. Tiếng: xé giấy + tiếng trầm.
- **Ấn Đấu Trường khi thắng hiệp**: dấu triện đỏ "ĐẤU TRƯỜNG QUÁI VẬT" đóng xuống bảng tỉ số, mực loang. Tiếng: logo âm thanh của kênh, 3 tiếng trống taiko + một tiếng chiêng, cố định cho mọi tập.
- **Vết thương là vết giấy rách**: vết xước vai Minotaur là đường rách mép giấy để lộ lớp giấy màu sậm bên dưới (vẫn theo `woundsAt`, không máu).

## 4. Trộn tiếng (sửa lỗi "tiếng động to, lấn giọng" của vs01)
- vs04 bật `duck` (đã có trong `Short.tsx`): tiếng động và nhạc giảm khi có lời; đề xuất `duck: 0.35`, `sfxGain: 0.4`.
- Tiếng đòn: giữ phần trầm, bớt phần trung và cao, không dùng chuỗi PUNCH có `makeup=4` cho vs04 (đó là phần làm tiếng vs01 to). Đòn nặng nhất vẫn nhỏ hơn giọng.
- Cảnh không lời (thị uy, chiêu) mới được để tiếng động to hơn.

## 5. Bản đồ góc máy theo cảnh

Thứ tự theo timing (63 sau 23, 64 sau 54, 65 sau 60). Cột "góc" dùng tên ở mục 1.

| cảnh | góc máy chính | cảm xúc, nhịp |
|---|---|---|
| 01 Móc câu | máy thấp trượt giữa hai Minotaur, đối xứng, rồi crash zoom vào hai sừng chạm | sốc, bí ẩn |
| 02 Câu đố | dừng hình, máy lùi chậm, vòng đỏ | tò mò |
| 03 Chọn ngẫu nhiên | giao diện, nhịp nhanh | hào hứng |
| 04 Giới thiệu | mỗi con một góc thấp ngược sáng (aura ngắn) | uy |
| 06 Đấu trường | nhìn thẳng từ trên xuống mê cung như bản đồ, rồi cần cẩu hạ xuống hành lang | choáng ngợp, quy mô |
| 07 Luật | máy trôi dọc hành lang, đuốc | bình |
| 74 Ra sân (mới) | khung chia đôi, máy thấp, ngược sáng | aura |
| 08 Thẻ hiệp 1 | | |
| 09 Thị uy | Minotaur: máy thấp, bụi rơi từ trần; Ngưu: góc ngang, xoay gậy | aura, khác kiểu |
| 10 Khổng lồ | máy thấp từ chân Ngưu lia lên đầu chạm trần | áp đảo |
| 11 Kẹt gậy | góc ngang, cú máy dài; Minotaur lẩn vào bóng tối hậu cảnh | trớ trêu |
| 12 Sai lầm | chuyển nét từ Ngưu sang đôi mắt đỏ trong bóng tối | căng |
| 13 Đòn | từ sau lưng Minotaur nhìn tới Ngưu, crash zoom lúc chạm | bất ngờ |
| 14 Phản đòn | góc ngang rộng, Minotaur văng ra khỏi khung rồi đứng dậy (aura "như chưa có gì") | đáp trả |
| 15 Chiêu Sừng Định Mệnh | gồng: máy thấp chính diện, hơi thở đỏ; tung: chạy ngang theo, đổi tốc độ lúc chạm | đỉnh hiệp |
| 16 Kết hiệp | Ấn Đấu Trường | |
| 18 Thị uy H2 | Ngưu thu nhỏ: góc cao nhìn xuống (nhỏ bé nhưng ranh mãnh) | ranh mãnh |
| 19 Ngửi mùi | nhìn từ trên xuống bản đồ, vệt mùi vàng nối hai chấm | mưu mẹo |
| 20 Đuổi | cú máy dài chạy ngang, xuyên góc rẽ | dồn dập |
| 21 Ruồi | máy đẩy vào ngõ cụt trống, con ruồi bay qua vai (chuyển nét) | hụt hẫng |
| 22 Đòn tự hại | chính diện Minotaur, tường vỡ, cận vai khi vết xước xuất hiện | đau |
| 23 Chiêu 72 Biến | quay vòng quanh Minotaur giữa bầy, máy nghiêng | hỗn loạn |
| 63 Đánh hơi | máy đẩy rất chậm vào mặt Minotaur nhắm mắt, rồi crash zoom vào con chuột | tập trung → bùng |
| 24 Kết hiệp | Ấn; vết xước sáng nhẹ | |
| 26 Thị uy H3 | qua vai Minotaur nhìn Ngưu cười khẩy | khiêu khích |
| 27 Chiêu Hoán Diện | chính diện Ngưu, khói cuộn, nối hình sang cảnh 1 | bí ẩn |
| 28 Câu đố | lặp đúng góc máy cảnh 1 (người xem nhận ra) | trả lời móc câu |
| 29 Vết xước | máy lùi, dừng hình, chữ "?" | hồi hộp |
| 30 Giải đố | cận vai, vòng sáng | vỡ lẽ |
| 31 Bản sao ra tay | góc ngang, tia lửa khi sừng sượt vách | |
| 32 Đòn | khung chia đôi → hợp làm một lúc húc; xé khung | lật kèo |
| 33 Kết hiệp | Ấn | |
| 75 Đứng dậy (mới) | máy thấp sau lưng Minotaur bước đi, hơi thở đỏ | aura |
| 35 Thị uy H4 | Minotaur góc thấp; Ngưu thở dốc góc cao | đảo vị thế |
| 36 Khép lại | nhìn từ trên xuống: tường dịch chuyển như bàn cờ, Ngưu chạy lạc | ngột ngạt |
| 37 Chiêu Chúa Tể Mê Cung | dolly zoom vào Ngưu khi bốn bức tường ép tới | ngạt thở |
| 38 Thử đập vách | góc ngang, gậy nảy ngược | bất lực |
| 39 Đòn | máy đi theo Ngưu xuyên hai bức tường (cú máy dài xuyên tường vỡ) | áp đảo |
| 40 Kết hiệp | Ấn, chữ "CHỈ CẦN 1 ĐIỂM" | gần hết |
| 41 Ngẩng lên | cận mắt Ngưu (lần 1 trong 3) | lặng |
| 42 Trần | máy lia từ mắt lên khe sáng trên trần | hy vọng |
| 44 Thị uy H5 | Ngưu góc thấp, vết nứt toả theo nhịp gõ gậy | đảo chiều |
| 45 Chuẩn bị | máy thấp, bóng gậy phủ trần | |
| 46 Chiêu Bạch Ngưu Phá Sơn | gồng: màn tối, ngược sáng; tung: toàn cảnh rộng, tường đổ dây chuyền | bùng nổ |
| 47 Sập | cần cẩu lên khỏi mê cung, lộ trời lần đầu | choáng ngợp |
| 48 Trời | góc cao: Minotaur nhỏ giữa bãi đá, chim bay | trơ trọi |
| 49 Đòn | crash zoom vào vết xước, dừng hình | đau |
| 50 Kết hiệp | Ấn | |
| 52 Thị uy H6 | Minotaur gầm, dơi bay vọt; khung chia đôi với Ngưu | cao trào |
| 76 Nguyên hình (mới) | máy dưới chân lia lên tận đầu Ngưu khổng lồ, Minotaur bé ở góc | aura lớn nhất |
| 53 Đối mặt | góc thấp giữa hai con, gió thổi bụi | |
| 54 Giẫm đạp | máy thấp sát đất, chân khổng lồ giẫm xuống sát máy | nguy hiểm |
| 64 Bật nhảy | máy theo Minotaur chạy lên dốc đá, đổi tốc độ lúc húc mõm | bất ngờ |
| 55 Chiêu cuối | cận mắt Minotaur (lần 2), gồng, đá lơ lửng; tung: chạy ngang | quyết tử |
| 56 Va chạm | dừng hình, ngược sáng, sóng xung kích, xé khung | đỉnh tập |
| 57 Kết quả | góc cao nhìn xuống Minotaur ngã | buồn |
| 58 Chung cuộc | Ngưu thu nhỏ, đứng giữa bãi đá ngược sáng, áo choàng bay (aura thắng) | |
| 59 Vì sao | sơ đồ ba bước | |
| 60, 65, 61, 62 | giao diện, cổng đóng | |

## Cần thêm để làm được
- Rối: dáng nhìn từ trên (bóng đen đơn giản) cho cảnh bản đồ; dáng ngồi/ngã cho cảnh 57. (Codex)
- Thư viện: khung chia đôi, đổi tốc độ (speed ramp), xé khung giấy, Ấn Đấu Trường, aura hai con.
- Tiếng: logo âm thanh, tiếng giấy, tiếng aura hai con.
