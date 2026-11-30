import re

HEADER = "HỒ SƠ SINH VẬT #001 · RỒNG CHÂU ÂU"
CREDIT = "Minh họa của kênh"
NOTE = "Điểm số do series quy ước, không phải số liệu lịch sử"

SCENES = [dict(id=i + 1, title=t, text=x) for i, (t, x) in enumerate([
    ("Người hùng nấp dưới đất", "Người hùng giỏi nhất Bắc Âu không đánh rồng trực diện. Anh nấp dưới đất, và chờ."),
    ("Nguồn gốc", "Chữ dragon bắt nguồn từ tiếng Hy Lạp cổ drakōn, nghĩa là con rắn lớn. Thời Trung cổ, sách thú vật còn tin rồng là kẻ thù truyền kiếp của loài voi."),
    ("Giải phẫu", "Hình tượng quen thuộc nhất có bốn chân và hai cánh, tức sáu chi. Chim và dơi chỉ có bốn. Không loài có xương sống nào ngoài đời mang cơ thể như vậy."),
    ("Tập tính: canh kho báu", "Rồng thường sống trong hang, nằm trên kho báu. Trong sử thi Beowulf, một con rồng canh vàng suốt ba trăm năm. Chỉ một chiếc cốc bị lấy trộm, nó bay ra thiêu rụi nhà cửa cả vùng."),
    ("Vũ khí: lửa và nọc độc", "Lửa chưa phải tất cả. Beowulf cùng người đồng đội Wiglaf đã giết được con rồng, nhưng vết cắn có nọc độc của nó khiến ông chết ngay sau đó."),
    ("Điểm yếu", "Còn Fáfnir vốn không phải rồng. Hắn giết cha để cướp kho vàng, rồi hóa thành rồng để giữ nó một mình. Sigurd đào hố trên lối Fáfnir bò ra uống nước, nấp dưới đó và đâm lên phần thân dưới."),
    ("Biểu tượng của cái ác", "Trong nghệ thuật Kitô giáo, rồng trở thành biểu tượng của cái ác. Cảnh Thánh George đâm giáo vào rồng được vẽ đi vẽ lại suốt nhiều thế kỷ."),
    ("Hồ sơ sức mạnh", "Hồ sơ sinh vật số một. Sức mạnh, tấn công và sức tàn phá đều chín trên mười. Điểm yếu: phần thân dưới, và lòng tham."),
    ("Tập sau", "Nhưng ở phương Đông có một loài rồng không cần cánh vẫn bay. Và người ta không giết nó, mà thờ nó."),
])]

STATS = [("Sức mạnh thể chất", 9), ("Phòng thủ", 8), ("Cơ động", 7), ("Tấn công", 9),
         ("Trí tuệ", 7), ("Năng lực siêu nhiên", 6), ("Sức tàn phá", 9)]
WEAPONS = "lửa · nọc độc · móng vuốt · răng nanh"
WEAK = "phần thân dưới (trong một số truyện) · lòng tham"


def split_subs(text, max_len=60):
    """Split into sentences, then at commas if a sentence is too long."""
    out = []
    for sent in re.findall(r"[^.]+\.?\s*", text):
        sent = sent.strip()
        if len(sent) <= max_len:
            out.append(sent)
            continue
        cur = ""
        for part in re.findall(r"[^,]+,?", sent):
            part = part.strip()
            if cur and len(cur) + 1 + len(part) > max_len:
                out.append(cur)
                cur = part
            else:
                cur = f"{cur} {part}".strip()
        out.append(cur)
    # a chunk still too long (no comma): split at the space nearest the middle
    res = []
    for s in out:
        while len(s) > max_len:
            mid = len(s) // 2
            i = min((j for j, c in enumerate(s) if c == " "), key=lambda j: abs(j - mid))
            res.append(s[:i])
            s = s[i + 1:]
        res.append(s)
    return [s for s in res if s]
