# Short #001 Rồng châu Âu (SVG animation) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Xuất `out/001-rong-chau-au.mp4`. Mọi hình trong video vẽ bằng SVG có chuyển động, giọng đọc tạo bằng VieNeu "Hải Đăng".

**Architecture:** Mỗi cảnh là một hàm `draw(t, dur) -> str`, trả về các phần tử SVG cho thời điểm `t`. `frame.py` ghép phần khung chung (nền, dòng hồ sơ, tiêu đề, phụ đề) với hình của cảnh. `render.py` chuyển từng SVG thành PNG rồi pipe thẳng vào ffmpeg. Cuối cùng ghép giọng và nhạc nền (nếu có).

**Tech Stack:** Python 3.12, `vieneu` 3.8.5, `resvg_py` (fallback `cairosvg`), ffmpeg, pytest.

**Spec:** `docs/superpowers/specs/2026-11-29-001-svg-animation-design.md`, kèm `KICH-BAN-001-rong-chau-au.md` và `MASTER-PROMPT.md`.

## Global Constraints
- 1080×1920, 30 fps, tổng dài 80–95 s. Mỗi cảnh dài bằng độ dài wav + 0,4 s.
- Màu: vàng đồng `#D6AC5C` cho nhãn/viền, kem `#F0E4C8` cho chữ, nền nâu đậm tối dần ra mép.
- Dòng trên cùng mọi cảnh: `HỒ SƠ SINH VẬT #001 · RỒNG CHÂU ÂU`.
- Dòng "Minh họa của kênh" ở vị trí chú thích cũ, trên hộp phụ đề, không bị phụ đề che.
- Phụ đề: font không chân đậm, có viền đen, hộp tối nằm trong 1/5 dưới màn hình (y ≥ 1536).
- Font Noto Serif / Noto Sans đủ dấu tiếng Việt, đặt trong `assets/fonts/`.
- Lời đọc và thẻ chỉ số lấy nguyên văn từ kịch bản. Không máu, không hiệu ứng tỏa sáng/hào quang.
- Nhạc nền nhỏ hơn giọng khoảng -22 dB. Không có file nhạc thì bỏ qua và ghi log.

## Review Focus
- Dòng phụ đề dài hơn hộp: phải tự xuống dòng, tối đa 2 dòng, không tràn (test ở Task 2).
- Ký tự có dấu như "ō", "ữ", "ặ" phải hiện đúng, không thành ô vuông (test render ở Task 2).
- Tổng thời lượng ngoài khoảng 80–95 s: báo lỗi rõ ràng, không xuất video im lặng (Task 4).
- Thiếu file wav của một cảnh: dừng với tên cảnh bị thiếu (Task 4).
- Thanh điểm 9/10 phải dài đúng 90% thanh khi chạy xong (Task 3).

---

### Task 1: Dữ liệu cảnh + giọng đọc
**Files:** Create `src/scenes_data.py`, `src/tts.py`, `tests/test_data.py`. Modify `KICH-BAN-001-rong-chau-au.md` (đổi cột ảnh thành "Minh họa SVG").
**Produces:**
- `SCENES: list[dict(id:int, title:str, text:str)]`, 9 phần tử, chép nguyên văn từ kịch bản.
- `STATS: list[tuple[str,int]]`, 7 chỉ số đúng thứ tự.
- `split_subs(text) -> list[str]`, chia phụ đề theo câu/cụm.
- `tts.py` tạo `audio/001-rong-chau-au/NN.wav`.

- [ ] Viết test: `len(SCENES)==9`, `SCENES[7]["text"].startswith("Hồ sơ sinh vật số một")`, `STATS[0]==("Sức mạnh thể chất",9)`, `[s for _,s in STATS]==[9,8,7,9,7,6,9]`, `split_subs` trả về các cụm ≤ 60 ký tự và nối lại bằng văn bản gốc.
- [ ] Chạy `pytest tests/test_data.py`. Kỳ vọng: FAIL.
- [ ] Viết code. Với `tts.py`, tra API `vieneu` (`python -c "import vieneu;help(vieneu)"`) và chọn voice "Hải Đăng".
- [ ] Chạy test (PASS), rồi `python src/tts.py`. Kỳ vọng: có 9 file wav.
- [ ] Commit.

### Task 2: Khung chung + render một khung hình
**Files:** Create `src/frame.py`, `src/render.py`, `tests/test_frame.py`. Tải font Noto vào `assets/fonts/` (hỏi người dùng trước khi tải).
**Produces:**
- `frame_svg(scene_title:str, sub:str, body:str) -> str`, ra SVG 1080×1920 hoàn chỉnh.
- `wrap(text, max_chars=28) -> list[str]`.
- `svg_to_png(svg:str) -> bytes`.

- [ ] Test: `frame_svg` có chứa dòng hồ sơ và "Minh họa của kênh". `wrap` của câu dài nhất cho ≤ 2 dòng ≤ 28 ký tự. `svg_to_png` ra ảnh đúng 1080×1920.
- [ ] Chạy test, kỳ vọng FAIL. Viết code. Chạy test, kỳ vọng PASS.
- [ ] Render thử một khung có chữ "drakōn ữ ặ" ra `out/check_font.png` và xem bằng mắt.
- [ ] Commit.

### Task 3: Hình 9 cảnh
**Files:** Create `src/scenes/s01.py` … `s09.py`, `tests/test_scenes.py`.
**Consumes:** `STATS`. **Produces:** mỗi module có `draw(t:float, dur:float) -> str`, trả về phần tử SVG trong vùng y 220–1480.
- Nội dung từng cảnh theo spec mục "Thay đổi". Chuyển động dùng easing, máy quay zoom bằng `transform scale` hướng vào chi tiết lời đọc nhắc tới. Đổi hướng zoom giữa các cảnh liền nhau.
- Cảnh 8: mỗi thanh chạy trong 0,6 s, các thanh lệch nhau 0,5 s. Dưới thẻ có dòng ghi chú bắt buộc.

- [ ] Test: mọi `draw(0,5)` và `draw(5,5)` ra chuỗi SVG hợp lệ (parse được bằng `xml.etree`). `s08.bar_width(score=9, t=dur)` bằng `0.9*BAR_MAX`. `s08.draw` chứa "Điểm số do series quy ước, không phải số liệu lịch sử".
- [ ] Viết từng cảnh, mỗi cảnh xuất `out/preview/sNN.png` tại t = dur/2 để xem bằng mắt.
- [ ] Chạy test, kỳ vọng PASS. Commit.

### Task 4: Ghép video
**Files:** Create `src/build.py`, `tests/test_build.py`.
**Produces:** `timeline(wav_durs:list[float]) -> list[tuple[start,dur]]` và `main()`.
- Phụ đề trong một cảnh chia thời gian theo tỉ lệ số ký tự của từng cụm.
- Pipe PNG vào `ffmpeg -f image2pipe -r 30`, nối các wav, trộn `assets/music/*.mp3` (nếu có) với `volume=-22dB`, xuất H.264 yuv420p + AAC.

- [ ] Test: `timeline([1,2])==[(0,1.4),(1.4,2.4)]`. Tổng ngoài 80–95 s thì raise `ValueError`. Thiếu wav thì raise lỗi có chứa tên `NN.wav`.
- [ ] Viết code. Chạy `python src/build.py`. Kỳ vọng: có `out/001-rong-chau-au.mp4`, `ffprobe` báo 1080x1920, 30 fps, dài trong khoảng 80–95 s.
- [ ] Trích 6 khung: `ffmpeg -i out/001-rong-chau-au.mp4 -vf fps=1/15 out/check_%02d.png`. Đối chiếu từng khung với checklist mục 8 của MASTER-PROMPT.
- [ ] Tạo `docs/KINH-NGHIEM.md` và ghi bài học rút ra. Commit.
