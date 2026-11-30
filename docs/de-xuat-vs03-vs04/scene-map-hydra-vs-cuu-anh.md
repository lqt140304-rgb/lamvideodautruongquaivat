# vs02 Hydra vs Cửu Anh — bản đồ cảnh → thư viện

Nguồn: `KICH-BAN-vs02-hydra-vs-cuu-anh.md` (61 cảnh, ~8,3 phút). Thư viện: `docs/vs02-vs03-lib-spec.md`. Số cảnh = số hàng trong bảng (`EVS02S{n}`, `woundsAt(side, n, t)`).
Quy ước: `B(n,i)` = giây bắt đầu câu phụ đề thứ i của cảnh n (`beat(subs, i)`); `H` = `Hit {t, power, kind, x, y, victim, dmg:0}`; sides = `'hy'` (Hydra, trái) và `'nine'` (Cửu Anh, phải). **Không thanh máu**: chỉ `Scoreboard`.

## Không gian và bản sắc
- Đấu trường ghép: trái Lerna (Hy Lạp: cây tiêu huyền, đá vôi, cột Doric đổ, sương xanh xám), phải Hung Thủy (Trung Hoa: nước đen, núi mực, thông, tường vân), cầu gỗ mục ở giữa, khán đài đá tròn.
- Màu: Hydra ô liu + vàng đất, độc xanh lục (không tím); Cửu Anh chàm đen + chu sa, nước ngọc thẫm, lửa chu sa.
- Họa tiết: Hy Lạp (hồi văn, lá cọ) / Trung Hoa (vân văn, lôi văn, thao thiết). Chi tiết ở §1 của spec.

## Mở đầu (cảnh 1–7, vào trận trong ~50 s)
| cảnh | thư viện | ghi chú |
|---|---|---|
| 1 Móc câu (`hook: true`) | montage 3 s: hố xoáy, tảng đá, hơi nước (cắt 6–8 khung), bóng đổ che mặt; chữ "CHỈ VÌ MỘT THỨ NHỎ"; `sub_thump`, `shockwave` | giọng bắt đầu ở 0,0 s; cắt đen ở khung 75; không lộ con nào gục |
| 2 Tiêu đề + ngẫu nhiên | `SelectScreen` (12 ô, dừng ở Hydra trái / Cửu Anh phải), `ui_tick`, `ui_lock`, `vs_slam`; `CineFrame` | không chép game nào; tiêu đề đóng dấu |
| 3 Giới thiệu | hai thẻ trượt vào; `Hydra`, `NineHead` bóng đặc mắt sáng | nhạc nền bật |
| 4 Menu chọn | `TwoCards` (HỒI PHỤC 10 / LỬA+NƯỚC 10), dòng ĐIỂM YẾU, không thanh máu | ≤ 6 s |
| 5 Chọn phe | `VoteIcons` | một lời gọi |
| 6 Đấu trường | `ArenaBog` pan vào; chim bay xa (tầm vóc) | 6 s, `OrnateFrame` origin hai bên |
| 7 Luật | bảng 3 dòng: "6 HIỆP", "MỖI HIỆP MỘT ĐIỂM", "KHÔNG MÁU" | |

## Hiệp 1 (cảnh 8–17): Cửu Anh thắng điểm → 1–0
| cảnh | thư viện | ghi chú |
|---|---|---|
| 8 Thẻ | `RoundTitle({n:1, icon:'swamp'})`, `Scoreboard 0–0` | 2 s |
| 9 Thị uy | `HY.hissRaise`, `NH.wail`; `PoisonFog` nhẹ, nước và lửa phụt hai bên | hai kiểu khác hẳn, 5 s |
| 10 Khói độc | `HY.poisonFog` (hold), `PoisonFog` lan; cam `lowHero` ra sau Hydra | |
| 11 Khói lan (không lời) | `PoisonFog` phủ nửa sân; Cửu Anh ho, che mũi, lùi (`NH.shiver`) | 11 s, một máy dài |
| 12 Nước ép khói | `NH.waterJet` (đầu thủy), khói bị ép xuống sát bùn | nguyên nhân thấy được |
| 13 Chiêu "Nước Lửa Song Hành" (không lời) | `Special` (name, charge 2 s), `NH.twinElements`, `HY.struckNeck` | 11 s |
| 14 Cắn đứt | `NH.bite` (hit 0.42, `'head:i'`), `H = {kind:'bite', power:2, victim:'hy'}`; `HY.struckNeck` + `HeadSmoke`; `thrash` | Hydra giãy, quẫy; woundsAt('hy',14): `headsLost:1` |
| 15 Mọc hai (không lời) | `HY.regrow` + `Sprout`; `HeadCount 9→10→11` | 5 s, `hit_heavy` trầm |
| 16 Sốc | Cửu Anh khựng, các đầu quay nhìn nhau | khán đài ồ |
| 17 Kết hiệp | `Scoreboard 1–0` (bump Cửu Anh), chữ "?" | |

## Hiệp 2 (cảnh 18–27): Hydra thắng điểm → 1–1
| cảnh | thư viện | ghi chú |
|---|---|---|
| 18 Thẻ | tỉ số 1–0 | |
| 19 Thị uy | `HY.hissRaise` (mười một đầu ngóc, xoay như đàn rắn); `NH.coilGuard` + thở hơi nước | |
| 20 Bao vây | `HY.multiBite`, cam `orbit` chậm | |
| 21 Chiêu "Mười Một Đầu Vây" (không lời) | `Special`, `HY.elevenWrap`; vảy Cửu Anh rụng (`woundsAt('nine',21)`: `scaleLoss`) | 13 s |
| 22 Trúng độc | `HY.bite` (`kind:'venom'`, power 2), `NH.poisoned` (giãy, đạp đuôi, quẫy) | `woundsAt('nine',22)`: `poison` |
| 23 Cuộn lại (không lời) | `NH.coilGuard`, thở dốc; Hydra lùi như đắc thắng | 9 s |
| 24 Ngộ ra | **cận mắt duy nhất của tập**: `NineHead` hoặc `DragonEye`-kiểu; phản chiếu lửa chu sa; im nhạc | một lần |
| 25 Gợn (không lời) | gốc cổ Hydra ở góc, tia lửa nhỏ lóe trong miệng Cửu Anh rồi tắt | gài lời giải |
| 26 Kết hiệp | `Scoreboard 1–1` (bump Hydra), dấu chấm hỏi | |
| 27 Dự đoán giữa trận | `Freeze` + đồng hồ 5 s, hai thẻ A/B (không số thật) | |

## Hiệp 3 (cảnh 28–34): Cửu Anh thắng điểm → 2–1
| cảnh | thư viện | ghi chú |
|---|---|---|
| 28 Thẻ | tỉ số 1–1 | |
| 29 Thị uy | `NH.wail` (khóc ré rồi gầm; lửa phụt lên trời) vs `HY.laughSnap` | |
| 30 Đốt gốc | `NH.sealStump`; cam thấp | |
| 31 Chiêu "Lửa Hàn Gốc Cổ" (không lời) | `Special`, `HY.burnedStump` + `StumpScorch`; `HeadCount 11→10→9` | 11 s; `woundsAt('hy',31)`: `stumpBurn` tăng dần |
| 32 Đếm ngược | Hydra còn 7 đầu, mắt vàng lục → đỏ | |
| 33 Hydra tụt (không lời) | `HY.submerge`; mặt nước phẳng dần | 11 s |
| 34 Biến mất | cam trượt rất chậm trên mặt nước; âm thanh chỉ nước nhỏ giọt | cliffhanger |

## Hiệp 4 (cảnh 35–42): Hydra thắng điểm → 2–2
| cảnh | thư viện | ghi chú |
|---|---|---|
| 35 Thẻ | tỉ số 2–1, viền đỏ sẫm | |
| 36 Thị uy | Hydra chìm; `NH.shiver` thở dốc, hơi nước lơ lửng | |
| 37 Đầu bất tử | mặt nước nổ; `Hydra.immortal` ngóc lên; rung màn hình mạnh nhất tập (`H power:3`) | |
| 38 Chiêu "Đầu Bất Tử" (không lời) | `Special`, `HY.immortalRoar`, `fx.shock` làm vỡ nền đá; `NH` bị đẩy lùi (`struckSide`) | 11 s |
| 39 Vô hiệu | `NH.fireJet` và `NH.waterJet` vào đầu bất tử: ánh vàng nuốt lửa, nước bị hất; tám đầu lao tới | |
| 40 Bị siết (không lời) | `HY.coilSqueeze` (hold), `NH.squeezed` (giãy, đạp đuôi, quẫy nhưng không thoát); vảy rụng, cháy xém, rách vây | 13 s; `woundsAt('nine',40)`: `scaleLoss + scorch + tear` |
| 41 Tiếng nước | cảnh rộng (không cận mắt): nước dâng nhẹ dưới chân, vòng sóng; nhạc dừng | |
| 42 Tình thế | hai bảng điểm (tỉ số 2–2), nhạc tối, flash hồi tưởng 3 khung | |

## Hiệp 5 (cảnh 43–50): Cửu Anh thắng điểm → 3–2
| cảnh | thư viện | ghi chú |
|---|---|---|
| 43 Thẻ | tỉ số 2–2 | |
| 44 Thị uy | `NH.wail` thấp, hơi nước trắng; `HY.hissRaise` giằng nhau muốn xông | |
| 45 Phun nước | `NH.waterJet` cả chín đầu hướng xuống; cam từ trên cao nhìn xuống | |
| 46 Chiêu "Chín Nguồn Nước" (không lời) | `Special`, `NH.nineSprings`; `Sinkhole`, nền lún, đầu bất tử chìm trước | 13 s; vòng siết lỏng dần |
| 47 Hố | `Sinkhole` nuốt; `HY.thrash` | |
| 48 Tảng đá | `RockFall` đổ miệng hố (hitstop 1 khung, `rock_crash`); `HY.buried` | tảng đá nhắc Heracles (bóng rối nhỏ ở góc) |
| 49 Mất hồi phục | `HeadCount` đóng băng ở 7; biểu tượng HỒI PHỤC tắt; vết cũ không lành lại | `woundsAt('hy',49)`: `headsLost` |
| 50 Nhắc lại | hình đóng băng: đầu bất tử bị đè; chữ "ĐẦU BẤT TỬ = NGUỒN TÁI SINH" | |

## Hiệp 6 (cảnh 51–57): Cửu Anh KO
| cảnh | thư viện | ghi chú |
|---|---|---|
| 51 Thẻ | "HIỆP CUỐI", vàng, tỉ số 3–2 | 3 s |
| 52 Thị uy | hai con gầm cùng lúc; sương rách; vết thương rõ trên cả hai (`woundsAt` đầy đủ) | |
| 53 Đối mặt | thở hổn hển; cam `lowHero` | |
| 54 Im lặng (không lời) | gió, sương, hoa văn rung nhẹ; tiếng tim đập tăng dần | 11 s |
| 55 Liều | `HY.multiBite` dốc toàn lực; `NH` ba đầu giữ, đầu cuối gồng (cổ họng sáng xanh bên này, đỏ bên kia) | gồng của chiêu cuối |
| 56 Chiêu "Lửa Nước Hợp Nhất" (không lời) | `Special` (đã gồng ở 55), `NH.fusion`, `SteamBurst` trắng màn hình; `H power:3 kind:'steam'`, `impactPost` | 9 s; không chồng zoom blur |
| 57 Kết quả | hơi nước tan; `HY.slumped` (gục giữa bùn, khói xanh lục nhạt); `NH` đứng 4 đầu thở dốc; chữ "CỬU ANH THẮNG" | không máu |

## Kết (cảnh 58–61)
| cảnh | thư viện |
|---|---|
| 58 Vì sao | biểu đồ 3 bước (LỬA chặn mọc lại → NƯỚC phá nơi ẩn → ĐẦU BẤT TỬ BỊ CHÔN) |
| 59 Hỏi lại | hai thẻ, dấu tích; không thanh máu |
| 60 Mồi trận sau | hai cổng đấu trường, bóng Minotaur và Ngưu Ma Vương (cặp 2) nối vào vs03 |
| 61 Kết | cổng đóng, `CineFrame` |

## Danh sách `Hit` (không có `dmg`)
| cảnh | power | kind | nạn nhân |
|---|---|---|---|
| 14 | 2 | bite | hy |
| 22 | 2 | venom | nine |
| 39 | 1 | fire / water vào đầu bất tử (chỉ chớp nhẹ, không shake) | — |
| 40 | 2 | slam (siết) | nine |
| 48 | 3 | stomp (tảng đá) | hy |
| 56 | 3 | steam | hy |

## SFX theo cảnh (mỗi file tạo 1 lần)
1: `sub_thump`, `shockwave`, `crowd_roar` thấp · 2: `ui_tick`, `ui_lock`, `vs_slam` · 9: `hydra_hiss`, `child_wail` · 13/21/31/38/46/56: `special_name`, `special_charge`, `special_release` · 14: `hit_bite` + `head_vanish_puff` · 15: `regrow_squelch` · 22: `hit_venom` · 31: `fire_whoosh` · 37: `bass_roar` · 46: `mud_suck`, `water_jet` · 48: `rock_crash` · 56: `steam_blast`.

## Kiểm tra riêng cho vs02
- Màu khói và độc là xanh lục, không tím; họa tiết khung Hy Lạp trái / Trung Hoa phải, không knotwork hoặc rune.
- Không thanh máu trong bất kỳ cảnh nào; `HeadCount` chỉ là bộ đếm đầu.
- Mỗi hiệp có thị uy khác nhau cho từng con và đúng một chiêu có tối màn, tên, gồng, tung.
- Mọi đòn trúng có phản ứng (giãy, đạp, quẫy); tảng đá, hố sụt, hơi nước đều có nguyên nhân thấy được (Cửu Anh phun nước làm đất lún; lửa gặp nước tạo hơi).
- Cận mắt chỉ ở cảnh 24; không POV.
