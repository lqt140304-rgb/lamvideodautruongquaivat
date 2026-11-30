"""Shared layout: parchment background (PIL, once) + SVG overlay per frame."""
import io
from functools import lru_cache
from xml.sax.saxutils import escape
import numpy as np
import resvg_py
from PIL import Image
from scenes_data import HEADER, CREDIT

W, H = 1080, 1920
GOLD, CREAM, INK = "#D6AC5C", "#F0E4C8", "#1b120a"
SERIF, SANS = "Times New Roman", "Arial"
FONTS = [r"C:\Windows\Fonts\times.ttf", r"C:\Windows\Fonts\timesbd.ttf",
         r"C:\Windows\Fonts\timesi.ttf", r"C:\Windows\Fonts\arialbd.ttf", r"C:\Windows\Fonts\arial.ttf"]
# art frame (body coordinates are 0..AW x 0..AH)
AX, AY, AW, AH = 60, 250, 960, 1200
SUB_Y = 1580  # subtitle box top; must stay >= 1536 (bottom fifth)


def wrap(text, max_chars=32):
    lines, cur = [], ""
    for w in text.split():
        if cur and len(cur) + 1 + len(w) > max_chars:
            lines.append(cur)
            cur = w
        else:
            cur = f"{cur} {w}".strip()
    return lines + [cur] if cur else lines


def frame_svg(scene_title, sub, body, credit=True):
    lines = wrap(sub)
    fs = 52
    ty = SUB_Y + 128 - (len(lines) - 1) * 34
    subs = "".join(
        f'<text x="540" y="{ty + i * 68}" text-anchor="middle" font-family="{SANS}" font-weight="bold" '
        f'font-size="{fs}" fill="{CREAM}" stroke="#000" stroke-width="7" paint-order="stroke">{escape(l)}</text>'
        for i, l in enumerate(lines))
    cr = (f'<text x="540" y="{AY + AH + 44}" text-anchor="middle" font-family="{SERIF}" font-style="italic" '
          f'font-size="28" fill="{GOLD}" opacity="0.85">{CREDIT}</text>') if credit else ""
    return f'''<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">
<text x="540" y="110" text-anchor="middle" font-family="{SANS}" font-weight="bold" font-size="30" letter-spacing="4" fill="{GOLD}">{escape(HEADER)}</text>
<line x1="160" y1="134" x2="920" y2="134" stroke="{GOLD}" stroke-width="2" opacity="0.6"/>
<text x="540" y="210" text-anchor="middle" font-family="{SERIF}" font-weight="bold" font-size="66" fill="{CREAM}">{escape(scene_title)}</text>
<clipPath id="art"><rect x="{AX}" y="{AY}" width="{AW}" height="{AH}"/></clipPath>
<rect x="{AX}" y="{AY}" width="{AW}" height="{AH}" fill="{INK}"/>
<g clip-path="url(#art)"><g transform="translate({AX} {AY})">{body}</g></g>
<rect x="{AX}" y="{AY}" width="{AW}" height="{AH}" fill="none" stroke="{GOLD}" stroke-width="6"/>
<rect x="{AX + 12}" y="{AY + 12}" width="{AW - 24}" height="{AH - 24}" fill="none" stroke="{GOLD}" stroke-width="1.5" opacity="0.6"/>
{cr}
<rect x="50" y="{SUB_Y}" width="980" height="220" rx="18" fill="#000" opacity="{0.55 if sub else 0}"/>
{subs}
</svg>'''


@lru_cache(1)
def background():
    rng = np.random.default_rng(1)
    y, x = np.mgrid[0:H, 0:W]
    d = np.sqrt(((x - W / 2) / (W / 2)) ** 2 + ((y - H / 2) / (H / 2)) ** 2)
    vign = np.clip(1.15 - 0.55 * d, 0.35, 1)
    noise = rng.normal(0, 1, (H // 8, W // 8))
    noise = np.array(Image.fromarray(noise.astype(np.float32)).resize((W, H), Image.BICUBIC))
    base = np.array([62, 40, 22], np.float32)
    img = base[None, None, :] * (vign * (1 + 0.06 * noise))[..., None]
    return Image.fromarray(np.clip(img, 0, 255).astype(np.uint8)).convert("RGBA")


def svg_to_png(svg):
    return bytes(resvg_py.svg_to_bytes(svg_string=svg, skip_system_fonts=True, font_files=FONTS,
                                       serif_family=SERIF, sans_serif_family=SANS))


def render_frame(svg):
    over = Image.open(io.BytesIO(svg_to_png(svg))).convert("RGBA")
    return Image.alpha_composite(background(), over).convert("RGB")
