# KỊCH BẢN vs04a v2 · PHẦN 1 · "MÊ CUNG CỦA MINOTAUR" · lời kể liền mạch (chờ duyệt)

Viết lại lời đọc bản 2026-12-02 sau góp ý: "lủng củng, thiếu mạch lạc, chỉ có chữ ý chính, không có từ ngữ phụ như người nói, nghe buồn ngủ". Giữ nguyên số hàng và hình của các cảnh đã dựng (cột hình chỉ ghi tắt, chi tiết ở `KICH-BAN-vs04a-phan1-me-cung-cua-minotaur.md`), chỉ thay lời. Nhiều hàng trước không lời nay có lời.

## Kết luận từ các video mẫu (đọc lại lời qua phụ đề in trên hình)

Đã đọc lời ba trận đối đầu trong `D:\New folder`: Minotaur đấu Chằn Tinh trong mê cung (7713175557428595986), Sơn Tinh – Thuỷ Tinh (7712110241269222664), Thánh Gióng (7712799254506376454).

1. **Câu nào cũng có nguyên nhân, có kết quả.** Họ không nói "Bổ rìu! Cột gãy!" rời rạc mà nối thành chuỗi: "Chằn Tinh dập đuốc… từng ngọn… một. Trong bóng tối, rắn nhìn thấy hơi nóng cơ thể. Minotaur… mù hoàn toàn!" Người xem luôn biết VÌ SAO chuyện xảy ra. Lời cũ của mình chỉ gọi tên hành động.
2. **Luật được nói ngay trong lúc đánh, gọn một vế câu**: "Nó lặn xuống nước lạnh… biến mất khỏi mắt nhiệt", "Loài máu lạnh chậm lại…", "Vách mê cung dày gấp mấy lần vách cũ… KẸT CỨNG!". Mình thì để dành giải thích cho đoạn "xem chậm" sau đó, nên lúc đánh người xem không hiểu, tới lúc hiểu thì hết hồi hộp.
3. **Lật kèo nằm ngay trong câu**: "Minotaur không chạy trốn… nó dụ theo!", "Chỉ là lớp da lột! Chằn Tinh thật… đang ở ngay sau lưng nó!". Có từ nối dẫn tới: "nhưng", "rồi", "và", "giờ thì", "thế là".
4. **Gần như không có khoảng lặng.** Cứ 1,5–3 s lại có một câu. Bản cũ của mình có khoảng 35 hàng không lời (cảnh 3–10 s), cộng lại gần 2 phút im: đây là chỗ buồn ngủ nhất.
5. **Người xem có phần trong chuyện**: cả ba video đặt "bạn" làm nhân vật (vật tế, đứa bé bị dụ), mỗi đòn đánh đều liên quan tới bạn. Bản này chưa thêm nhân vật "bạn" vì phải dựng hình mới; chỉ hỏi người xem ở vài chỗ. Nếu muốn thử thì làm từ tập sau.
6. **Đồ vật cụ thể**: đuốc, chiếc bình, nước lạnh, da lột, nanh độc. Mình đã có: hố trên sàn, lỗ tường, cột gãy, vết xước, khe trời. Lời mới gọi tên chúng và nhắc lại khi chúng quay lại.

Cách viết lời ở bản này: câu đủ chủ ngữ, vị ngữ, có từ nối; giọng người kể chuyện (không hét mọi câu, cảm thán chỉ ở cú lớn); mỗi câu tả đúng thứ đang hiện trên hình; giải thích luật ngay lúc nó xảy ra; bỏ phần "xem chậm" giảng lại (giữ hình nhưng lời ngắn, nói ý mới).

## Thẻ cảm xúc cho giọng đọc

Chữ trong `[ ]` ở cột lời là chỉ dẫn cách đọc cho model `eleven_v3` (đang dùng trong `eleven.py`). Thẻ viết bằng tiếng Anh vì v3 hiểu thẻ tiếng Anh ổn định nhất, kể cả khi lời là tiếng Việt. `timing_v2.py` đã bỏ thẻ khỏi phụ đề (sửa ngày 2026-12-02; các kịch bản cũ không có `[` trong cột lời nên không đổi).

| Thẻ | Nghĩa | Dùng ở đâu |
|---|---|---|
| `[storytelling]`, `[calm]`, `[thoughtful]` | kể bình thường, chậm rãi | giới thiệu, giải thích, xem lại |
| `[tense]`, `[suspenseful]`, `[building tension]` | hồi hộp, dồn dần | trước cú lớn, lúc rình rập |
| `[whispers]`, `[low voice]`, `[ominous]` | thì thầm, trầm, điềm gở | bí mật, mắt đỏ, nụ cười, chúa tể mê cung |
| `[excited]`, `[shouting]` | bùng nổ | đúng lúc trúng đòn, chỉ 1 câu ngắn |
| `[amazed]`, `[impressed]`, `[awe]` | phục, kinh ngạc | khi một bên ra đòn hay |
| `[mischievously]`, `[playful]`, `[amused]`, `[laughs softly]`, `[smug]`, `[sarcastic]` | tinh quái, buồn cười | Ngưu Ma Vương giở trò, ai đó tự hại mình |
| `[conspiratorial]`, `[curious]`, `[puzzled]` | thủ thỉ như kể bí mật, tò mò | gieo manh mối, hỏi người xem |
| `[worried]`, `[sympathetic]`, `[sad]`, `[frustrated]`, `[disappointed]` | lo, thương, hụt hẫng | bị dồn, bế tắc, thua hiệp |
| `[urgent]`, `[fast-paced]`, `[quick]` | gấp, nhanh | rượt đuổi, chuỗi đòn |
| `[dramatic tone]`, `[serious]` | trang trọng | tên chiêu, tỉ số quyết định |
| `[short pause]`, `[long pause]` | ngắt nghỉ | ngay trước lật kèo ("… lại cười") |

Quy tắc: mỗi câu tối đa một thẻ, cùng lắm 3 thẻ mỗi hàng; `[shouting]` chỉ cho một tiếng ngắn ("Rầm!", "Trúng rồi!"), không cả câu dài. Khi có hạn mức, thử trước 5 hàng (1, 10, 31, 38, 116) để nghe thẻ có ăn không. Nếu giọng không đổi đủ, hạ `stability` trong `eleven.py` từ 0,5 xuống 0,0 (v3 chỉ nhận 0,0 / 0,5 / 1,0), chỉ áp cho tập này.

## Bảng

| số | tên | hình | lời đọc |
|---|---|---|---|
| 1 | Mở · đuổi | MoDau04 Chase | [tense] Tỉ số đang là ba một. [urgent] Ngưu Ma Vương bỏ chạy thục mạng, vì hai bên tường đang khép lại, còn Minotaur thì lao ra ngay sau lưng nó. |
| 2 | Mở · lộn | MoDau04 Vault | [fast-paced] Minotaur đuổi kịp, định húc, [excited] thì Ngưu cắm côn xuống đất, lộn một vòng qua đầu nó. |
| 3 | Mở · húc tường | Minotaur húc vỡ tường chắn | [excited] Minotaur không kịp dừng, thế là đâm sầm vào bức tường chắn đường. |
| 4 | Mở · quật | Ngưu quật ngang | [quick] Ngưu Ma Vương chớp ngay cơ hội, quật ngang một côn… |
| 5 | Mở · bắt côn | Minotaur tóm thân côn | [shocked] …nhưng Minotaur xoay người lại, tóm gọn thân côn bằng một tay. |
| 6 | Mở · vung | Vung Ngưu bằng côn, hai cột gãy | [amazed] Và nó không buông. [excited] Nó vung luôn cây côn, kéo theo cả Ngưu Ma Vương đang bám ở đầu kia, quét gãy hai cây cột. |
| 7 | Mở · ném | Ngưu bị ném về phía máy | [shouting] Rồi ném thẳng đi. |
| 8 | Mở · kẹp | Kẹp giữa hai tường, côn cong | [tense] Ngưu rơi đúng vào khe giữa hai bức tường đang khép. Nó chỉ kịp chống côn ngang người, [worried] mà cây côn thì đang cong dần. |
| 9 | Mở · lao | Minotaur lao từ cuối hành lang | [serious] Ở cuối hành lang, Minotaur hạ sừng xuống. [dramatic tone] Chỉ cần cú này trúng là hết trận. |
| 10 | Mở · cười | Sừng khựng, Ngưu cười | [whispers] Vậy mà đúng lúc ấy… [long pause] Ngưu Ma Vương lại cười. |
| 11 | Mở · tua | Tua ngược, tỉ số về 0 – 0 | [curious] Hừm… nó biết điều gì mà Minotaur không biết? [short pause] [calm] Muốn hiểu thì phải tua lại, về lúc hai con vừa bước vào mê cung. |
| 12 | Mở · chủ sân | Minotaur giậm chân, chữ MINOTAUR | [storytelling] Một bên là Minotaur, kẻ sinh ra và lớn lên ngay trong mê cung này. [impressed] Nó thuộc từng ngã rẽ, từng viên gạch. |
| 13 | Mở · khách | Ngưu giơ côn, chữ NGƯU MA VƯƠNG | [storytelling] Bên kia là Ngưu Ma Vương, yêu vương có bảy mươi hai phép biến hoá, [playful] muốn to thì to, muốn nhỏ thì nhỏ. |
| 14 | Mở · mê cung | MazeAerial, cổng sập | [calm] Luật đơn giản thôi: sáu hiệp, ai thắng bốn hiệp trước thì thắng. [ominous] Và một khi cổng đã sập xuống, không ai được ra ngoài. |
| 15 | Mở · hiệp 1 | Chữ HIỆP 1 | [excited] Hiệp một bắt đầu. |
| 16 | H1 phóng to | Ngưu khổng lồ, sừng cào trần | [excited] Vừa vào trận, Ngưu Ma Vương đã phóng to ngay, to tới mức sừng cào một rãnh dài trên trần đá. [amused] Rõ ràng nó muốn đè bẹp đối thủ thật nhanh. |
| 17 | H1 thị uy | Minotaur cào móng, ngước nhìn | [calm] Minotaur thì không vội. [suspenseful] Nó lùi nửa bước, cào móng xuống nền rồi ngước lên nhìn con bò khổng lồ. |
| 18 | H1 bổ | Bổ côn, Minotaur lăn né, hố A | [building tension] Ngưu giơ côn chạm tới trần rồi bổ thẳng xuống. [excited] Minotaur lăn sang một bên, thế là cây côn chỉ đập trúng sàn, nứt toác thành một cái hố. |
| 19 | H1 bụi | Bụi cuộn, Minotaur đứng mép hố | [impressed] Bụi còn chưa tan… [short pause] Minotaur đã đứng dậy ngay mép hố. |
| 20 | H1 sụt mép | Qua vai Ngưu, mép hố sụt | [storytelling] Ngưu bước tới định bổ tiếp, nhưng chân nó giẫm đúng mép cái hố mình vừa đập ra. [short pause] [gasps] Ái chà! Đá sụt xuống, và nó khuỵu một gối. |
| 21 | H1 húc gối | Húc vào gối | [mischievously] Minotaur chỉ chờ có thế. [excited] Nó cúi đầu, húc thẳng vào cái đầu gối đang khuỵu. |
| 22 | H1 gạt | Ngưu chống côn gạt văng | [sympathetic] Ui, đau đấy, [excited] nhưng Ngưu Ma Vương vẫn kịp chống côn xuống nền, gạt mạnh một cái, hất Minotaur văng ra xa. |
| 23 | H1 bổ hai | Bổ tiếp, Minotaur lùi | [fast-paced] Nó rút côn lên, bổ tiếp cú nữa. [curious] Minotaur lùi lại một bước… rồi thêm một bước. |
| 24 | H1 dụ | Góc cao, lối hẹp | [conspiratorial] Nhìn từ trên cao mới thấy: [short pause] Minotaur đâu có lùi bừa. [impressed] Nó đang dắt Ngưu Ma Vương vào một lối đi hẹp, hẹp vừa khít một con bò khổng lồ. |
| 25 | H1 kẹt | Côn cắm hai vách | [building tension] Ngưu xoay vai quật ngang, và đúng như Minotaur tính, [excited] cây côn cắm phập vào hai bên vách, kẹt cứng. |
| 26 | H1 bụi mù | Giật côn, bụi phủ | [tense] Ngưu giật mấy lần mà côn không nhúc nhích. Đá vụn rơi xuống từ hai vết nứt, bụi phủ kín cả hành lang. |
| 27 | H1 mất dấu | Ngưu nhìn quanh | [puzzled] Ơ… tới khi bụi lắng bớt thì Minotaur đã biến mất. |
| 28 | H1 mắt đỏ | Mắt đỏ trong ngách | [whispers] [short pause] Vì nó đang đứng ngay sau lưng Ngưu, trong một ngách tối. |
| 29 | H1 húc một | Từ sau lưng Minotaur, húc sườn | [shouting] Minotaur lao ra, húc thẳng vào sườn. [excited] Ngưu đau quá quẫy mạnh, đập cả vai vào vách, làm thủng một mảng tường. |
| 30 | H1 húc hai | Húc tiếp, không xoay được | [urgent] Cú thứ hai tới ngay. [worried] Mà trong lối hẹp thế này, con bò khổng lồ to quá, xoay người lại để đỡ cũng không được. |
| 31 | H1 thu nhỏ | Thu nhỏ, côn tuột, sừng cắm vách | [mischievously] Nhưng Ngưu Ma Vương đâu có ngốc. [excited] Nó thu nhỏ lại, cây côn cũng nhỏ theo và tuột khỏi hai vách. [amused] Cú húc của Minotaur trượt vào khoảng không, sừng cắm luôn vào tường. |
| 32 | H1 quật xuyên | Minotaur văng xuyên tường | [excited] Minotaur đang kẹt sừng, thế là ăn trọn một côn vào hông, [shouting] văng xuyên qua bức tường bên kia. |
| 33 | H1 quay lưng | Ngưu phủi vai bước đi | [smug] Phù… Ngưu phủi vai, gác côn lên vai rồi quay lưng đi thẳng. |
| 34 | H1 tưởng xong | Ngưu nhếch mép | [sarcastic] Nó nghĩ trận này coi như xong rồi. [short pause] Ừ, cứ cho là vậy đi. |
| 35 | H1 gạch động | Gạch rung, sừng nhô | [whispers] Nhưng… [short pause] phía sau lưng nó, đống gạch bắt đầu rung lên. [suspenseful] Một chiếc sừng nhô ra. |
| 36 | H1 sai lầm | Minotaur đứng dậy | [ominous] Minotaur đứng dậy, bụi rơi lả tả trên vai. [serious] Ở mê cung này, đối thủ chưa nằm im thì chưa thể gọi là thắng. |
| 37 | H1 gồng | Tối màn, sừng đỏ, tên chiêu | [low voice] Lần này nó cúi đầu thấp hơn, hai chiếc sừng đỏ rực lên. [dramatic tone] Đây là chiêu Sừng Định Mệnh. |
| 38 | H1 chiêu | Chiêu: lao, va chạm, Ngưu vùi trong gạch | [building tension] Nó cào đất lấy đà… rồi lao tới. Ngưu chỉ kịp quay lại đưa côn lên đỡ. [shouting] Rầm! [excited] Ngưu văng ngược vào đống gạch, bị vùi mất nửa người. |
| 39 | H1 xem chậm | Xem chậm lối hẹp | [thoughtful] Thật ra Minotaur thắng hiệp này từ trước khi tung chiêu, ngay từ lúc nó dụ được con bò khổng lồ vào lối hẹp. |
| 40 | H1 xem chậm 2 | Mũi tên vòng ra sau lưng | [calm] Ở đó côn bị kẹt, người không xoay được, còn nó chỉ việc vòng ra sau lưng mà húc. |
| 41 | H1 kết | ArenaSeal, 1 – 0 | [excited] Hiệp một về tay Minotaur. [amused] Nó không khoẻ hơn đâu, chỉ là nó thuộc đường hơn. |
| 42 | Thẻ hiệp 2 | (không lời, 2 s) Thẻ HIỆP 2 |  |
| 43 | H2 thị uy | Ngưu gõ côn, nháy mắt | [playful] Sang hiệp hai, Ngưu Ma Vương không phóng to nữa. Nó gõ côn xuống đất ba cái, còn nháy mắt trêu Minotaur. |
| 44 | H2 luồn | Lách qua lỗ tường cũ | [mischievously] Rồi nó lách qua đúng cái lỗ tường lúc nãy, biến sang hành lang bên cạnh. [amused] Người nhỏ thì luồn lách dễ hơn mà. |
| 45 | H2 đánh hơi | Minotaur cúi mũi, vệt mùi | [conspiratorial] Có điều, Minotaur đâu cần nhìn thấy. [short pause] [impressed] Nó cúi mũi sát đất, và mùi của Ngưu Ma Vương hiện ra thành một vệt dài. |
| 46 | H2 đuổi | Rượt qua các ngã rẽ | [fast-paced] Thế là một cuộc rượt đuổi bắt đầu. Ngưu rẽ trái, rẽ phải liên tục, [impressed] nhưng lần nào Minotaur cũng rẽ đúng, vì nó chỉ việc chạy theo mùi. |
| 47 | H2 quật cột | Quật gãy cột | [urgent] Bí quá, Ngưu ngoái lại quật gãy một cây cột cho đổ chắn ngang đường. |
| 48 | H2 xuyên cột | Minotaur húc xuyên cột | [amazed] Nhưng Minotaur chẳng thèm giảm tốc. Nó húc xuyên qua cây cột đổ… |
| 49 | H2 không chậm | Lao qua đám vụn | [impressed] …rồi đuổi tiếp như chưa có chuyện gì. |
| 50 | H2 ngõ cụt | Ngưu lưng sát vách | [tense] Cuối cùng Ngưu chạy vào một ngõ cụt. [worried] Lưng chạm tường, hết đường lùi. |
| 51 | H2 biến | Khói bung | [building tension] Minotaur cúi đầu lao tới. [gasps] Đúng lúc đó, một làn khói bung ra ngay chỗ Ngưu đang đứng… |
| 52 | H2 ruồi | Con ruồi bay ra | [surprised] …và chỉ còn một con ruồi bay ra. [laughs softly] Hà, Ngưu Ma Vương đã hoá thành ruồi. |
| 53 | H2 tự hại | Húc vỡ vách, đá cào vai | [excited] Minotaur gầm lên, húc theo con ruồi đang đậu trên vách. Bức vách vỡ tung, [amused] con ruồi thì bay mất. [serious] Ối, tệ hơn, một mảnh đá văng ra cào một vệt dài trên vai nó. |
| 54 | H2 vết xước | Cận vết xước | [calm] Minotaur liếc xuống vết xước trên vai. [short pause] [conspiratorial] Bạn nhớ lấy vết xước này, vì lát nữa nó sẽ quyết định cả một hiệp. |
| 55 | H2 gồng | Ruồi hoá lại Ngưu, tên chiêu | [storytelling] Con ruồi đậu xuống giữa hành lang rồi hoá lại thành Ngưu Ma Vương. [dramatic tone] Và giờ nó mới tung chiêu thật: Bảy Mươi Hai Biến. |
| 56 | H2 chiêu | Bầy ruồi, chuột, chim sẻ | [amazed] Cả hành lang bỗng đầy ruồi, chuột và chim sẻ, con nào cũng có thể là Ngưu Ma Vương. [amused] Minotaur húc bừa hai lần, lần nào cũng chỉ trúng tường. |
| 57 | H2 rối | Minotaur xoay đầu | [curious] Giữa cả bầy như thế… [short pause] cái sừng ấy biết húc vào đâu bây giờ? |
| 58 | H2 nhắm mắt | Nhắm mắt, vệt mùi tới con chuột | [whispers] Lần này Minotaur đứng yên. Nhắm mắt. [short pause] Hít một hơi thật sâu. [suspenseful] Giữa bao nhiêu mùi, chỉ có một con chuột mang mùi của Ngưu Ma Vương. |
| 59 | H2 trúng chuột | Húc trúng chuột | [excited] Và nó húc trúng ngay con chuột ấy. [amazed] Khói nổ ra, con chuột hoá lại thành Ngưu Ma Vương. |
| 60 | H2 lăn | Ngưu lăn, hoá ruồi | [fast-paced] Ngưu lăn mấy vòng, rồi lại tung khói hoá thành ruồi… |
| 61 | H2 thoát | Ruồi qua khe trần | [surprised] …bay vụt qua một khe sáng trên trần. |
| 62 | H2 ngửa đầu | Minotaur ngửa đầu, bóng côn | [tense] Minotaur ngửa cổ lên tìm. [conspiratorial] Mà ngửa cổ lên tức là để lộ cả cái gáy. |
| 63 | H2 giáng | Giáng côn vào gáy | [building tension] Ngưu Ma Vương hiện lại ngay miệng khe, nhảy xuống, [shouting] giáng một côn đúng vào gáy. [excited] Minotaur khuỵu xuống. |
| 64 | H2 xem chậm | Xem chậm, khoanh cổ | [thoughtful] Hừm, mấu chốt nằm ở đúng một nhịp Minotaur ngửa đầu tìm con ruồi. Chỉ một nhịp ấy là đủ. |
| 65 | H2 xem chậm 2 | (không lời, 2 s) Côn giáng, vết rách |  |
| 66 | H2 kết | ArenaSeal, 1 – 1 | [excited] Hiệp hai, Ngưu Ma Vương gỡ hoà một đều. [ominous] Còn vết xước trên vai Minotaur thì vẫn còn đó. |
| 67 | Thẻ hiệp 3 | (không lời, 2 s) Thẻ HIỆP 3 |  |
| 68 | H3 thị uy | Ngưu cười khẩy, Minotaur đá sỏi | [amused] Hiệp ba mở màn bằng một màn khiêu khích: Ngưu chống côn cười khẩy, Minotaur đá luôn một hòn sỏi vào chân nó. |
| 69 | H3 gồng | Gồng, tên chiêu HOÁN DIỆN | [mysterious] Rồi Ngưu Ma Vương gồng chiêu mới, Hoán Diện, nghĩa là đổi mặt. |
| 70 | H3 hai con | Ngưu chảy thành Minotaur | [amazed] Thân hình nó chảy ra, biến thành… [whispers] một con Minotaur thứ hai, giống hệt từ sừng tới móng. |
| 71 | H3 câu đố | Khoanh hai con | [curious] Giờ có tới hai con Minotaur. Một thật, một giả. [long pause] [playful] Bạn thử đoán xem, con nào là thật? |
| 72 | H3 đồng hồ | (không lời, 2.5 s) Chữ ?, đếm ngược |  |
| 73 | H3 bản sao ra tay | Con phải húc, con trái né | [excited] Con bên phải ra tay trước. Con bên trái né được, sừng sượt qua vách toé cả lửa. |
| 74 | H3 vờn | Vờn, móng cào vòng tròn | [suspenseful] Hai con vờn quanh nhau, móng cào thành hai vòng tròn trên nền đá. |
| 75 | H3 sừng chạm sừng | Sừng chạm sừng, đẩy nhau | [excited] Rồi húc thẳng vào nhau. [shouting] Sừng chạm sừng, đẩy nhau dọc cả hành lang, tường hai bên nứt toác. |
| 76 | H3 ngang sức | Tách ra, lắc đầu | [impressed] Khoẻ y như nhau. [sighs] [amused] Cứ thế này thì đánh tới sáng cũng chưa phân thắng bại. |
| 77 | H3 nhận ra | Con trái liếc vai | [conspiratorial] Nhưng con bên trái chợt liếc xuống vai mình, rồi liếc sang vai đối thủ. [excited] Nhớ vết xước ở hiệp hai chứ? Con giả không có nó. |
| 78 | H3 mẹo | Con phải cọ vai vào đá | [disappointed] Tiếc là con giả cũng bắt gặp ánh mắt ấy. [suspenseful] Nó quay lưng, cọ vai vào mép đá… [amazed] và thế là nó cũng có một vết xước y hệt. |
| 79 | H3 bế tắc | Hai vết xước | [frustrated] Giờ thì con nào cũng có vết xước. [sighs] Nhìn bằng mắt thì chịu. |
| 80 | H3 đừng nhìn | Minotaur nhắm mắt | [calm] Vậy thì Minotaur thôi không nhìn nữa. [short pause] Nó nhắm mắt lại. |
| 81 | H3 đánh hơi | Khói mùi bốc từ con giả | [whispers] Y như ở hiệp hai, nó đánh hơi. [impressed] Lốt bò thì chép được, nhưng mùi khói biến hình trên người con giả thì không giấu nổi. |
| 82 | H3 húc | Húc con giả | [building tension] Nó húc thẳng vào con bên phải. [short pause] [shouting] Trúng rồi! |
| 83 | H3 bong lốt | Lốt bong thành khói | [excited] Lớp lốt bò bung ra thành khói, Ngưu Ma Vương văng vào vách, hiện nguyên hình… |
| 84 | H3 quét chân | Quét chân, Minotaur bật dậy | [amazed] …nhưng vẫn kịp quét một côn vào chân Minotaur. [excited] Minotaur ngã xuống, chống sừng bật dậy ngay. |
| 85 | H3 xem chậm | Xem chậm cọ vai, đồng hồ | [laughs softly] Ha, nghĩ lại mới thấy Ngưu Ma Vương ranh thật: [impressed] chưa tới hai giây mà đã kịp tự cào cho mình một vết xước giả. |
| 86 | H3 xem chậm 2 | Mũi tên từ mũi tới khói | [amused] Chỉ tiếc là cái mũi của Minotaur còn nhanh hơn. |
| 87 | H3 kết | ArenaSeal, 2 – 1 | [excited] Hiệp ba về tay Minotaur, hai một. [amused] Bậc thầy biến hoá chép được cả vết thương, vậy mà vẫn thua một cái mũi bò. |
| 88 | Thẻ hiệp 4 | (không lời, 2 s) Thẻ HIỆP 4 |  |
| 89 | H4 thị uy | Minotaur đập sừng, mê cung kêu | [ominous] Sang hiệp bốn, Minotaur gầm lên, đập sừng vào vách. [low voice] Và lần đầu tiên, cả mê cung kêu ken két đáp lại nó. |
| 90 | H4 Chúa Tể | Tay trên vách, xoắn đỏ lan | [awe] Tới lúc này Minotaur mới cho thấy vì sao nó là chúa tể nơi đây. [whispers] Nó đặt tay lên vách… và cả mê cung bắt đầu thở theo nó. |
| 91 | H4 tường dịch | Bánh răng, tường trượt | [ominous] Bánh răng đá sau tường quay ken két. Tường dịch đi: lối này đóng lại, lối kia mở ra ở chỗ khác. |
| 92 | H4 nóng tính | Hai lần ngõ cụt | [frustrated] Ngưu Ma Vương bắt đầu nóng ruột, lao bừa vào một ngã rẽ: [short pause] ngõ cụt. Quay sang ngã kia: lại ngõ cụt. |
| 93 | H4 đập vách | Đập vách, côn nảy | [angry] Tức quá, nó đập thẳng côn vào vách. [serious] Nhưng tường ở đây dày lắm, chỉ nứt được một đường nhỏ, còn tay nó thì tê rần. |
| 94 | H4 trèo | Bám vách leo, liếc khe trời | [hopeful] Không phá được thì trèo. Ngưu bám vách leo lên, liếc nhanh về khe trời phía trên… |
| 95 | H4 kéo xuống | Tóm cổ chân, quật | [gasps] …nhưng Minotaur đã tóm được cổ chân nó, [excited] giật xuống, quật lưng xuống nền. |
| 96 | H4 bị kéo | Ngưu bò dậy thở dốc | [sympathetic] Ngưu lồm cồm bò dậy, thở dốc. [ominous] Trong mê cung của Minotaur, không ai được rời khỏi mặt đất. |
| 97 | H4 gồng rìu | Đá bay lên, tên chiêu | [tense] Chưa hết đâu. Minotaur xoay cây rìu đôi, đá vụn dưới chân bắt đầu bay lên: [dramatic tone] Song Phủ Lốc Xoáy. |
| 98 | H4 lốc | Lốc đá, Ngưu đập vách | [excited] Cây rìu xoay thành một cơn lốc đá cuốn dọc hành lang. [urgent] Ngưu bị cuốn vào trong, đập mạnh vào vách. |
| 99 | H4 cắm côn | Cắm côn, bị kéo | [tense] Nó cắm côn xuống đất để giữ mình, vậy mà vẫn bị kéo đi, côn cày thành một rãnh dài trên nền. |
| 100 | H4 xuyên tường | Xuyên hai tường, gãy cột | [building tension] Rồi Minotaur lùi một bước, hạ sừng và lao tới. [shouting] Ngưu Ma Vương văng xuyên một bức tường… [excited] thêm bức nữa… rồi quét gãy luôn một cây cột. |
| 101 | H4 xem chậm | Góc cao, đếm tường | [awe] Hai bức tường, một cây cột… [short pause] mà Minotaur không chậm lại chút nào. |
| 102 | H4 xem chậm 2 | Ngưu trong đống đá, tường khép | [sad] [sighs] Ngưu nằm im trong đống đá, còn tường mê cung thì từ từ khép lại xung quanh. |
| 103 | H4 kết | ArenaSeal, 3 – 1 | [serious] Ba một. [long pause] [dramatic tone] Minotaur chỉ cần thắng thêm một hiệp nữa thôi. |
| 104 | Thẻ hiệp 5 | (không lời, 2 s) Thẻ HIỆP 5 |  |
| 105 | H5 bỏ chạy | Bò dậy, chạy, tường khép | [urgent] Hiệp năm. Ngưu Ma Vương bò dậy từ đống đá và bỏ chạy, vì hai bên tường lại bắt đầu khép. |
| 106 | H5 đuổi | MoDau04 Chase | [conspiratorial] À, tới đây chắc bạn đã nhận ra cảnh này rồi. |
| 107 | H5 lộn | MoDau04 Vault | [fast-paced] Minotaur đuổi sát, và Ngưu lại chống côn lộn qua đầu nó. |
| 108 | H5 húc tường | Húc vỡ tường | [excited] Minotaur đâm sầm vào bức tường chắn, y như lúc đầu video. |
| 109 | H5 bắt côn | Sweep + Caught | [quick] Ngưu quật trả một côn… [shocked] và lại bị tóm gọn. |
| 110 | H5 vung | Swing | [excited] Minotaur vung nó vòng quanh, quét gãy hai cây cột… |
| 111 | H5 ném | Ném | [shouting] …rồi ném đi. |
| 112 | H5 rơi | (không lời, 2 s) Rơi vào lối hẹp |  |
| 113 | H5 kẹt | Pinned | [tense] Ngưu kẹt giữa hai bức tường đang khép, cây côn chống ngang người cong dần. |
| 114 | H5 lao | Minotaur lao tới | [dramatic tone] Minotaur hạ sừng, lao tới từ cuối hành lang. |
| 115 | H5 khựng | (không lời, 2 s) Sừng khựng |  |
| 116 | H5 cười | Ngưu cười | [whispers] Và Ngưu Ma Vương… [long pause] lại cười. |
| 117 | Còn tiếp | CÒN TIẾP · PHẦN 2 | [curious] Nó vừa nhìn thấy gì mà còn cười được trong tình thế này? [short pause] [friendly] Bạn đoán thử ở phần bình luận, phần hai sẽ có câu trả lời. |
| 118 | CTA đăng ký | Nút ĐĂNG KÝ, chuông | [friendly] Phần hai sẽ lên sóng sớm thôi. Bấm đăng ký và bật chuông [excited] để không lỡ lúc cả mê cung bị đập nát. |
| 119 | Màn hình kết thúc | (không lời, 10 s) Màn hình kết thúc |  |

## Còn phải làm sau khi duyệt
- Tạo lại giọng cho các hàng có lời (gần như tất cả) khi tài khoản ElevenLabs có hạn mức, rồi `timing_v2.py --ep vs04a`. Hàng 118 giữ nguyên chữ nên giữ giọng cũ.
- Các cảnh trước không lời nay có lời (17, 19, 26–28, 33, 35, 38, 40, 46, 48, 51, 54, 60, 74–76, 79, 83, 86, 89, 91, 95, 98, 102, 106, 108, 110) đang dựng theo giờ cứng: chuyển sang `beat(subs, i)` sau khi có timing mới.
- Lời phần 2 (`vs04b`) cần viết lại theo cùng cách.
