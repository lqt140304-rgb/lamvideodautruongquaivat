# vs03 Minotaur vs Ngưu Ma Vương — bản đồ cảnh → thư viện

Nguồn: `KICH-BAN-vs03-minotaur-vs-nguu-ma-vuong.md` (62 cảnh, ~8,4 phút). Thư viện: `docs/vs02-vs03-lib-spec.md`. Số cảnh = số hàng trong bảng (`EVS03S{n}`, `woundsAt(side, n, t)`).
Quy ước: `B(n,i)` = `beat(subs, i)` của cảnh n; sides = `'mino'` (Minotaur, trái) và `'nguu'` (Ngưu Ma Vương, phải). **Không thanh máu**, **không POV**, cận mắt đúng 1 lần (cảnh 41).

## Không gian và bản sắc
- Sân: mê cung cung điện Knossos (Minoa): tường thạch cao, cột đỏ thon dần xuống dưới, tranh tường bò và xoắn ốc, giếng trời trên trần, sừng thánh ở cửa, cơ quan bánh răng đá của Daedalus. Khi sập: bầu trời Aegean và mây tường vân của Ngưu Ma Vương tụ tới.
- Màu: Minotaur nâu đỏ đất + ngà; nền đỏ Minoa, xanh Ai Cập, vàng đất, thạch cao. Ngưu Ma Vương giáp vàng đồng + đỏ + đen, mặt vằn kinh kịch; bản thể bò trắng mắt vàng.
- Họa tiết: Minoa (rìu đôi, xoắn ốc, sừng thánh) bên trái; Trung Hoa (tường vân, lôi văn) bên phải. Chi tiết ở §1 của spec.
- **Chi tiết xuyên suốt: vết xước vai Minotaur** (cảnh 22 gài → 29–30 giải đố → 49 trúng lại). Bản sao do Ngưu biến ra không có vết này.

## Mở đầu (cảnh 1–7, ~50 s vào trận)
| cảnh | thư viện | ghi chú |
|---|---|---|
| 1 Móc câu (không lời, 3 s) | hai `Minotaur` GIỐNG HỆT đối diện trong hành lang; cam thấp trượt giữa hai con; đuốc chập chờn; chữ "MỘT CON LÀ GIẢ"; âm "cốp" hai sừng chạm + `sub_thump` | kiểu hook HÌNH + CHỮ, không lời; cảnh này là bản gốc của hook |
| 2 Câu đố | `Freeze` hai con, vòng đỏ nhấp nháy, chữ "NHÌN KỸ" | giọng vào ở ~3 s |
| 3 Tiêu đề + ngẫu nhiên (6 s) | `SelectScreen`: con trỏ chạy ngẫu nhiên, dừng ở Minotaur (trái) / Ngưu Ma Vương (phải); `ui_tick`, `ui_lock`, `vs_slam` | |
| 4 Giới thiệu | hai thẻ trượt vào; mời chọn phe | |
| 5 Chỉ số game (6 s) | `TwoCards`: SỨC MẠNH, TỐC ĐỘ, PHÒNG THỦ, TRÍ KHÔN, SÂN NHÀ / BIẾN HÓA; ĐIỂM YẾU (RA KHỎI MÊ CUNG / NÓNG TÍNH, DỄ BỊ LỪA); VẬT PHẨM (Sừng thép / Hỗn Thiết Côn) | |
| 6 Đấu trường (6 s) | `MazeBack({state:'intact'})` pan vào; dơi bay (tầm vóc); `HornsOfConsecration` ở cửa; khung `origin` Minoa / Trung Hoa | |
| 7 Luật | bảng 4 dòng | |

## Hiệp 1 (cảnh 8–16): Minotaur thắng → 1–0
| cảnh | thư viện | ghi chú |
|---|---|---|
| 8 Thẻ | `RoundTitle({n:1, icon:'maze'})`, `Scoreboard 0–0` | |
| 9 Thị uy | `MN.scrapeSnort` (cào đất, phun khói mũi, gầm làm bụi rơi trần) vs `NG.staffSpin` (xoay gậy, cười khẩy, `CloudAura`) | hai kiểu khác hẳn |
| 10 Khổng lồ | `BullKing form='giant'` bước vào; đầu chạm trần; sừng cào tường (`WallCrack`) | |
| 11 Kẹt gậy (không lời) | `NG.stuckStaff`, mảnh đá rơi vì gậy cọ tường; Minotaur biến vào bóng tối | 8 s |
| 12 Sai lầm | Ngưu giằng gậy không ra; cặp mắt đỏ sáng lên phía sau | |
| 13 Đòn | `MN.shoulderBarge`/`hornCharge` từ sau; `H power:2 kind:'horn' victim:'nguu'`; `NG.struckFlank` + `thrash` (giãy, đạp, quẫy đập vách); `WallCrack` | `woundsAt('nguu',13)`: `bruise` sườn |
| 14 Phản đòn (không lời) | `NG.staffSweep` (hit 0.44); `H power:2 kind:'staff' victim:'mino'`; `MN.struckSide` trượt, đạp, quẫy va vách rồi bật dậy | 8 s |
| 15 Chiêu "Sừng Định Mệnh" (không lời) | `Special`, `MN.destinyHorn` (hạ đầu, sừng đỏ rực, cào đất, gồng 2 s, lao); `NG.staffGuard` đỡ; tường sau lưng vỡ; `H power:3 kind:'horn'` | 10 s |
| 16 Kết hiệp | `Scoreboard 1–0` (bump Minotaur) | |

## Hiệp 2 (cảnh 17–24): Ngưu Ma Vương thắng → 1–1
| cảnh | thư viện | ghi chú |
|---|---|---|
| 17 Thẻ | tỉ số 1–0 | |
| 18 Thị uy | `NG.staffTap3` (gõ ba nhịp, `shrink`, nháy mắt) vs `MN.crouchSniff` (hít mạnh, sừng gõ vách ba cái) | |
| 19 Ngửi mùi | `ScentTrail` (vệt mùi vàng nhạt); cam cao, không cắt nhiều | |
| 20 Đuổi (không lời) | đuổi bắt qua ngã rẽ; Ngưu bị dồn vào ngõ cụt | 10 s |
| 21 Ruồi | `NG.flyForm`: Ngưu biến mất, một con ruồi đậu lên vách (`mist_poof`) | |
| 22 Đòn tự hại | `MN.hornCharge` nhắm ruồi; húc vỡ vách; `H power:2 kind:'horn' victim:'mino'`; mảnh đá văng cào **vết xước vai**; `MN.struckSide` lảo đảo, giậm chân, lắc đầu | **`woundsAt('mino',22)`: `scarShoulder` bền từ đây** |
| 23 Chiêu "Bảy Mươi Hai Biến" (không lời) | `Special`, `NG.seventyTwo`, `SwarmSmall` (ruồi, chuột, chim); Minotaur quay cuồng | 8 s |
| 24 Kết hiệp | `Scoreboard 1–1` (bump Ngưu); vết xước sáng nhẹ | |

## Hiệp 3 (cảnh 25–33): Minotaur thắng → 2–1
| cảnh | thư viện | ghi chú |
|---|---|---|
| 25 Thẻ | tỉ số 1–1 | |
| 26 Thị uy | Ngưu cười khẩy chống gậy; Minotaur đá viên đá vào chân Ngưu | |
| 27 Chiêu "Hoán Diện" (không lời) | `Special`, `NG.faceSwap`: khói cuộn, hình dạng chảy thành `Minotaur` (`wounds=CLEAN`); tung: hai Minotaur đối diện | 7 s; tái hiện hook (cảnh 1) |
| 28 Câu đố | cam thấp giữa hai con (như cảnh 1), hai con bắt chước nhau | |
| 29 Vết xước (không lời) | cam lùi, hai con song song; `scarShoulder` chỉ ở con trái; `Freeze` 2 s, chữ "?" | 6 s; vết rõ ≥ 6 px |
| 30 Giải đố | `Isolate` vào vết xước, vòng sáng | |
| 31 Bản sao ra tay (không lời) | bản sao húc trước, Minotaur thật né, sừng sượt vách (tia lửa, đá vụn) | 8 s |
| 32 Đòn | `MN.hornCharge` vào con KHÔNG có vết xước; `H power:3 kind:'horn' victim:'nguu'`; bản sao rũ về dạng Ngưu (`morph`), giãy, đạp, quẫy văng vào vách | `impactPost` |
| 33 Kết hiệp | `Scoreboard 2–1` (bump Minotaur) | |

## Hiệp 4 (cảnh 34–42): Minotaur thắng → 3–1
| cảnh | thư viện | ghi chú |
|---|---|---|
| 34 Thẻ | tỉ số 2–1, viền đỏ sẫm | |
| 35 Thị uy | `MN.hornHammer` (gầm dài, đập sừng vào vách, cơ quan ken két) vs Ngưu thở dốc, lắc cổ, cố cười | |
| 36 Khép lại | `GearWalls` dịch chuyển (`walls[]` điều khiển), `gear_grind` | hành lang hẹp dần |
| 37 Chiêu "Chúa Tể Mê Cung" (không lời) | `Special`, `MN.mazeLord` (giậm chân), bốn bức tường ép về một điểm; Ngưu chống gậy, gậy cong; tung: Minotaur húc xuyên hành lang | 10 s |
| 38 Thử đập vách | `NG.staffSmash` vào vách: chỉ nứt một đường nhỏ, gậy nảy ngược (`NG.numbHand`); vách khép sát thêm | gài: vách dày, cần nhiều hơn một cú |
| 39 Đòn | `MN.hornCharge`; `H power:3 kind:'horn' victim:'nguu'`; `NG.struckThrough` xuyên hai bức tường (hitstop mỗi bức); giãy, đạp, quẫy rồi rơi xuống đống đá | `woundsAt('nguu',39)`: `staffDent` |
| 40 Kết hiệp | `Scoreboard 3–1` (bump Minotaur); chữ "CHỈ CẦN 1 ĐIỂM" đỏ | |
| 41 Ngẩng lên (không lời) | **cận mắt duy nhất của tập**: mắt Ngưu nhìn lên; khe sáng chính là giếng trời (`LightWell`) | 6 s |
| 42 Trần | cam lia từ mắt lên giếng trời | |

## Hiệp 5 (cảnh 43–50): Ngưu Ma Vương thắng → 3–2
| cảnh | thư viện | ghi chú |
|---|---|---|
| 43 Thẻ | tỉ số 3–1 | |
| 44 Thị uy | `NG.staffTap3` (mỗi nhịp một vết nứt chạy ra) vs Minotaur lùi nửa bước | |
| 45 Chuẩn bị | Ngưu giơ gậy, bóng gậy phủ trần | |
| 46 Chiêu "Bạch Ngưu Phá Sơn" (không lời) | `Special`, `NG.mountainBreaker` (gậy phình to, ánh trắng gồng 2 s, đập xuống); `MazeBack breakK 0→1`, vách vỡ lan thành dãy; `H power:3 kind:'staff'`; `wall_collapse` | 10 s; ánh trời lọt vào |
| 47 Sập | `Rubble`, bụi đá cuộn, ánh trời rọi xuống | `AegeanSky` lộ ra |
| 48 Trời (không lời) | `MazeBack state='collapsed'`, `CloudGathering`, chim bay (tầm vóc); Minotaur đứng giữa bãi đá | 8 s |
| 49 Đòn | `NG.staffSweep`/`staffSmash`; `H power:2 kind:'staff' victim:'mino'` đúng **vết xước vai** (nguyên nhân thấy được); `MN.kneeDrop` khuỵu, đạp, quẫy | `woundsAt('mino',49)`: `scarShoulder fresh` |
| 50 Kết hiệp | `Scoreboard 3–2` (bump Ngưu) | |

## Hiệp 6 (cảnh 51–58): Ngưu Ma Vương KO → 4–2
| cảnh | thư viện | ghi chú |
|---|---|---|
| 51 Thẻ | "HIỆP CUỐI", tỉ số 3–2 | 3 s |
| 52 Thị uy (8 s) | Minotaur gầm lớn nhất, đàn dơi vọt ra; Ngưu hiện `giant`, bóng đổ phủ bãi đá; mây tụ (`CloudGathering`) | cam thấp một lần |
| 53 Đối mặt | hai con đối mặt giữa bãi đá, gió bụi | |
| 54 Giẫm đạp (không lời) | `NG.stomp` (bản thể), `MN.dodgeBack` lăn, nhảy, trượt dưới gót; `H power:1 kind:'stomp'` (không trúng) | 10 s |
| 55 Chiêu "Sừng Định Mệnh · Tận Cùng" (không lời) | `Special` (gồng 2 s), `MN.destinyHornFinal`: đá nhỏ rung bay lên, sừng đỏ rực; lao vào chân Ngưu, mặt đất nứt | 10 s |
| 56 Va chạm (không lời) | sừng chạm sừng, `Freeze`, sóng xung kích thổi bụi thành vòng; **sừng Minotaur nứt** (`hornChip`, nguyên nhân: va chạm với sừng đá khổng lồ) | 6 s; `woundsAt('mino',56)`: `hornChip` |
| 57 Kết quả | Ngưu lùi nửa bước rồi `NG.staffSmash`; `H power:3 kind:'staff'`; `MN.slumpKO` (giãy, đạp, quẫy, cố chống sừng gãy rồi nằm yên); Ngưu thu nhỏ lại | `impactPost`, `speedRamp` |
| 58 Chung cuộc | `Scoreboard 4–2`, bảng "NGƯU MA VƯƠNG THẮNG" | |

## Kết (cảnh 59–62)
| cảnh | thư viện |
|---|---|
| 59 Vì sao | biểu đồ 3 bước (ĐỔI HÌNH → NHẬN RA VẾT XƯỚC → PHÁ MÊ CUNG) |
| 60 Hỏi lại | hai thẻ, dấu tích; nhắc câu đố "con giả" |
| 61 Mồi cặp sau | hai cổng: Griffin và Kraken / Đại Bằng và Thuồng luồng |
| 62 Kết | `CineFrame` |

## Danh sách `Hit` (dmg = 0)
| cảnh | power | kind | nạn nhân |
|---|---|---|---|
| 13 | 2 | horn | nguu |
| 14 | 2 | staff | mino |
| 15 | 3 | horn | nguu (qua gậy đỡ) |
| 22 | 2 | horn (tự hại vào tường) | mino |
| 32 | 3 | horn | nguu (bản sao) |
| 39 | 3 | horn | nguu |
| 46 | 3 | staff | tường (không nạn nhân) |
| 49 | 2 | staff | mino |
| 56 | 3 | horn vs horn | hai bên |
| 57 | 3 | staff | mino |

## SFX theo cảnh
1: `sub_thump`, tiếng hai sừng chạm · 9: `hoof_scrape`, `bull_snort`, `staff_whoosh` · 10: `stomp_giant`, `wall_crack` · 13/22/32/39: `hit_horn` · 14/49/57: `hit_staff` · 15/23/27/37/46/55: `special_name`, `special_charge`, `special_release` · 21/27: `mist_poof` · 23: `insect_buzz` · 36: `gear_grind` · 46/47: `wall_collapse`, `rubble_fall` · 54: `stomp_giant` · 56: `horn_crack` · 57: `bull_roar_low`.
Nhạc: bản nền mỗi tập hai âm sắc theo nguồn gốc (Hy Lạp bên Minotaur; Trung Hoa bên Ngưu Ma Vương); hạ nhỏ khi `Special`.

## Kiểm tra riêng cho vs03
- Không thanh máu; tỉ số đúng 1–0, 1–1, 2–1, 3–1, 3–2, KO.
- Cảnh 1 và 27 là cùng một hình (hook): hai Minotaur giống hệt, khác nhau CHỈ ở vết xước; cảnh 29 và 30 phải đọc rõ vết xước ở khung rộng.
- Họa tiết và màu đúng nguồn gốc: Minoa (đỏ, xanh Ai Cập, vàng đất, rìu đôi, xoắn ốc) cho mê cung và Minotaur; Trung Hoa (tường vân, lôi văn, vàng đỏ kinh kịch) cho Ngưu Ma Vương. Không knotwork, rune, trống đồng, torii.
- Mỗi đòn có phản ứng; vách vỡ vì gậy đập, đá rơi vì cọ tường hoặc bị húc, sừng nứt vì va chạm: mọi sự kiện có nguyên nhân.
- Cận mắt chỉ ở cảnh 41; không POV; cảnh đánh ít cắt.
