"""Per-scene drawings. draw(t, dur) -> SVG fragment in art-frame coords (960x1200)."""
import math
from xml.sax.saxutils import escape
from frame import GOLD, CREAM, INK, SERIF, SANS
from scenes_data import STATS, WEAPONS, WEAK, NOTE

AW, AH = 960, 1200
FIRE, RUST, DIM = "#C8642E", "#8A3A1E", "#5a4530"


def clamp(x, a=0.0, b=1.0):
    return max(a, min(b, x))


def ease(x):
    x = clamp(x)
    return x * x * (3 - 2 * x)


def lerp(a, b, k):
    return a + (b - a) * k


def cam(body, t, dur, z0, z1, fx, fy):
    """Slow Ken Burns zoom toward (fx, fy)."""
    k = ease(t / dur)
    z = lerp(z0, z1, k)
    cx, cy = lerp(AW / 2, fx, k), lerp(AH / 2, fy, k)
    return f'<g transform="translate({AW / 2} {AH / 2}) scale({z:.4f}) translate({-cx:.1f} {-cy:.1f})">{body}</g>'


def txt(x, y, s, size, fill=CREAM, fam=SERIF, anchor="middle", extra=""):
    return f'<text x="{x}" y="{y}" font-family="{fam}" font-size="{size}" fill="{fill}" text-anchor="{anchor}" {extra}>{escape(s)}</text>'


def dragon(x, y, s=1.0, flap=0.0, fill=GOLD, flip=False, wings=True):
    """Side-view European dragon: 4 legs + 2 wings. Origin at belly center."""
    wy = -60 - 50 * flap
    wing = (f'<path d="M-20,-40 L40,{wy - 120} L70,{wy - 40} L110,{wy - 90} L120,{wy} L150,{wy - 30} L130,-20 Z" '
            f'fill="{fill}" opacity="0.55" stroke="{fill}" stroke-width="3"/>') if wings else ""
    body = (f'<path d="M-150,0 C-220,-10 -300,30 -360,10 C-330,0 -260,-30 -160,-35 L80,-45 C120,-50 140,-90 170,-110 '
            f'L200,-120 L235,-105 L240,-90 L205,-85 C185,-70 170,-40 150,-10 C120,15 40,20 -150,0 Z" fill="{fill}"/>'
            f'<circle cx="215" cy="-107" r="5" fill="{INK}"/>'
            f'<path d="M200,-120 L190,-145 L210,-122 Z M215,-118 L215,-142 L225,-115 Z" fill="{fill}"/>')
    legs = "".join(f'<path d="M{lx},-5 L{lx - 10},45 L{lx + 15},50" stroke="{fill}" stroke-width="16" fill="none" stroke-linecap="round"/>'
                   for lx in (-110, -70, 60, 100))
    spikes = "".join(f'<path d="M{sx},-38 L{sx + 12},-62 L{sx + 24},-40 Z" fill="{fill}"/>' for sx in range(-150, 80, 40))
    sx = -s if flip else s
    return f'<g transform="translate({x} {y}) scale({sx} {s})">{legs}{body}{spikes}{wing}</g>'


def hero(x, y, s=1.0, sword_angle=-60, fill=CREAM):
    return (f'<g transform="translate({x} {y}) scale({s})" fill="{fill}" stroke="{fill}">'
            f'<circle cx="0" cy="-130" r="24"/>'
            f'<path d="M-30,-100 L30,-100 L36,-20 L-36,-20 Z"/>'
            f'<path d="M-20,-20 L-30,40 M20,-20 L30,40" stroke-width="18" stroke-linecap="round"/>'
            f'<g transform="translate(28 -80) rotate({sword_angle})"><rect x="-4" y="-150" width="8" height="150"/>'
            f'<rect x="-18" y="-6" width="36" height="8"/></g></g>')


def flame(x, y, length, angle, t, spread=60):
    w = math.sin(t * 17) * 8
    pts = f"0,0 {length * 0.5},{-spread / 2 + w} {length},{-spread + w * 2} {length * 1.05},0 {length},{spread - w} {length * 0.5},{spread / 2 - w}"
    inner = f"0,0 {length * 0.6},{-spread / 4} {length * 0.8},0 {length * 0.6},{spread / 4}"
    return (f'<g transform="translate({x} {y}) rotate({angle})"><polygon points="{pts}" fill="{FIRE}" opacity="0.9"/>'
            f'<polygon points="{inner}" fill="{GOLD}"/></g>')


def hatch(y0, y1, step=28, color=DIM):
    return "".join(f'<line x1="{x}" y1="{y0}" x2="{x - 60}" y2="{y1}" stroke="{color}" stroke-width="3"/>'
                   for x in range(0, AW + 120, step))


# ---- scenes ---------------------------------------------------------------

def s1(t, dur):
    ground = 640
    dx = lerp(1300, -400, t / dur)
    body = (f'<rect width="{AW}" height="{ground}" fill="#22180f"/>'
            f'<rect y="{ground}" width="{AW}" height="{AH - ground}" fill="#2e2114"/>{hatch(ground + 20, AH)}'
            f'<path d="M380,{ground} L380,{ground + 330} L600,{ground + 330} L600,{ground} Z" fill="{INK}"/>'
            f'<line x1="0" y1="{ground}" x2="{AW}" y2="{ground}" stroke="{GOLD}" stroke-width="5"/>'
            f'<line x1="370" y1="{ground}" x2="610" y2="{ground}" stroke="{GOLD}" stroke-width="5" stroke-dasharray="14 10"/>'
            f'{dragon(dx, ground - 52, 1.1, math.sin(t * 3) * 0.5)}'
            f'{hero(490, ground + 300, 1.0, -20)}')
    return cam(body, t, dur, 1.0, 1.7, 490, ground + 190)


def s2(t, dur):
    page = (f'<rect x="60" y="120" width="840" height="960" fill="#d9c49a"/>'
            f'<rect x="90" y="150" width="780" height="900" fill="none" stroke="{RUST}" stroke-width="6"/>'
            f'<rect x="104" y="164" width="752" height="872" fill="none" stroke="{RUST}" stroke-width="2"/>')
    ground = 860
    eleph = (f'<g fill="#5b4a3a" transform="translate(640 {ground})">'
             f'<ellipse cx="0" cy="-130" rx="140" ry="95"/><circle cx="-120" cy="-180" r="60"/>'
             f'<path d="M-170,-170 C-210,-120 -200,-40 -170,-10" stroke="#5b4a3a" stroke-width="26" fill="none"/>'
             f'<rect x="-100" y="-70" width="40" height="70"/><rect x="-40" y="-70" width="40" height="70"/>'
             f'<rect x="40" y="-70" width="40" height="70"/><rect x="90" y="-70" width="40" height="70"/>'
             f'<path d="M-90,-170 L-60,-230 L-30,-160 Z" fill="#7a6650"/></g>')
    fire = flame(410, ground - 190, 190, 8, t, 70) if t > 0.6 else ""
    word_k = ease((t - 1.5) / 1.2)
    word = (txt(480, 330, "drakōn", 120, RUST, extra=f'opacity="{word_k:.2f}" font-style="italic"') +
            txt(480, 400, "“con rắn lớn”", 44, "#5b4a3a", extra=f'opacity="{word_k:.2f}"'))
    body = (page + f'<line x1="120" y1="{ground}" x2="840" y2="{ground}" stroke="{RUST}" stroke-width="4"/>'
            + dragon(220, ground - 60, 0.75, 0.3, fill="#3a6b4a") + eleph + fire + word)
    return cam(body, t, dur, 1.25, 1.0, 480, 600)


def _card(x, y, w, h, title, count, icon, k, hi=False):
    stroke = GOLD if hi else DIM
    return (f'<g opacity="{k:.2f}" transform="translate(0 {(1 - k) * 40:.1f})">'
            f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="16" fill="#241911" stroke="{stroke}" stroke-width="{8 if hi else 3}"/>'
            f'{icon}{txt(x + 40, y + 70, title, 52, CREAM if hi else "#cbbf9f", anchor="start")}'
            f'{txt(x + w - 40, y + 80, count, 76, GOLD if hi else "#b89a60", SANS, "end", "font-weight=\"bold\"")}'
            f'{txt(x + w - 40, y + 125, "chi", 30, "#a08c68", SANS, "end")}</g>')


def s3(t, dur):
    step = dur / 3.4
    ks = [ease((t - i * step) / 0.6) for i in range(3)]
    bird = (f'<g transform="translate(260 245)" fill="#cbbf9f"><ellipse cx="0" cy="0" rx="70" ry="38"/>'
            f'<path d="M-20,-20 L40,-110 L60,-10 Z"/><circle cx="70" cy="-30" r="22"/>'
            f'<path d="M-10,35 L-15,80 M20,35 L25,80" stroke="#cbbf9f" stroke-width="8"/></g>')
    bat = (f'<g transform="translate(280 590)" fill="#cbbf9f"><ellipse cx="0" cy="0" rx="26" ry="45"/>'
           f'<path d="M-20,-20 L-150,-50 L-130,10 L-100,-5 L-80,30 L-20,15 Z M20,-20 L150,-50 L130,10 L100,-5 L80,30 L20,15 Z"/></g>')
    dr = f'<g transform="translate(250 960)">{dragon(0, 0, 0.55, 0.2)}</g>'
    return (_card(60, 110, 840, 260, "Chim", "4", bird, ks[0]) +
            _card(60, 450, 840, 260, "Dơi", "4", bat, ks[1]) +
            _card(60, 790, 840, 330, "Rồng châu Âu", "6", dr, ks[2], hi=True) +
            txt(480, 1060, "4 chân + 2 cánh", 38, GOLD, extra=f'opacity="{ks[2]:.2f}"'))


def s4(t, dur):
    coins = []
    for i in range(140):
        x = 480 + math.cos(i * 2.39) * (i ** 0.5) * 34
        y = 1000 - abs(math.sin(i * 1.7)) * (300 - abs(x - 480) * 0.7)
        y = max(y, 720 + abs(x - 480) * 0.55)
        tw = 0.6 + 0.4 * math.sin(t * 5 + i)
        coins.append(f'<ellipse cx="{x:.0f}" cy="{y:.0f}" rx="22" ry="12" fill="{GOLD}" opacity="{tw:.2f}" stroke="#8a6a2a" stroke-width="2"/>')
    cave = (f'<rect width="{AW}" height="{AH}" fill="#130d07"/>'
            f'<path d="M0,0 L{AW},0 L{AW},{AH} L860,{AH} C900,700 820,300 480,250 C140,300 60,700 100,{AH} L0,{AH} Z" fill="#2e2114"/>'
            f'<path d="M100,{AH} C60,700 140,300 480,250 C820,300 900,700 860,{AH}" fill="none" stroke="{DIM}" stroke-width="6"/>')
    cup = (f'<g transform="translate(330 1060)"><path d="M-40,-80 L40,-80 L28,-20 L-28,-20 Z" fill="{GOLD}"/>'
           f'<rect x="-6" y="-20" width="12" height="30" fill="{GOLD}"/><rect x="-30" y="8" width="60" height="10" fill="{GOLD}"/></g>')
    body = cave + "".join(coins) + dragon(540, 690, 0.95, 0.1, fill="#6f8a5a") + cup
    return cam(body, t, dur, 1.0, 1.45, 470, 880)


def s5(t, dur):
    shield = (f'<g transform="translate(250 650)"><circle r="150" fill="#5b4a3a" stroke="{GOLD}" stroke-width="10"/>'
              f'<circle r="30" fill="{GOLD}"/><path d="M0,-150 L0,150 M-150,0 L150,0" stroke="{GOLD}" stroke-width="5"/></g>')
    warrior = hero(150, 900, 1.4, -10)
    body = (f'<rect width="{AW}" height="{AH}" fill="#1e150c"/><rect y="900" width="{AW}" height="300" fill="#2e2114"/>'
            f'{hatch(920, AH)}{warrior}' + flame(880, 640, 560, 180, t, 160) + shield)
    return cam(body, t, dur, 1.5, 1.0, 420, 640)


def s6(t, dur):
    ground = 560
    k = ease((t - dur * 0.55) / (dur * 0.2))
    fx = lerp(1200, 520, ease(t / (dur * 0.6)))
    body = (f'<rect width="{AW}" height="{ground}" fill="#22180f"/>'
            f'<rect y="{ground}" width="{AW}" height="{AH - ground}" fill="#2e2114"/>{hatch(ground + 20, AH)}'
            f'<path d="M330,{ground} L330,{ground + 380} L560,{ground + 380} L560,{ground} Z" fill="{INK}"/>'
            f'<path d="M0,{ground} L{AW},{ground}" stroke="{GOLD}" stroke-width="5"/>'
            f'{dragon(fx, ground - 48, 1.0, 0.0, fill="#6f8a5a", flip=True, wings=False)}'
            f'<g transform="translate(0 {-k * 120:.1f})">{hero(445, ground + 350, 1.0, lerp(-20, 0, k))}</g>')
    return cam(body, t, dur, 1.0, 1.6, 470, ground + 40)


def s7(t, dur):
    cols = ["#7a2a22", "#2a4a7a", "#3a6b4a", "#8a6a2a", "#4a2a6a"]
    glass = "".join(f'<rect x="{x}" y="{y}" width="120" height="150" fill="{cols[(x // 120 + y // 150) % 5]}" opacity="0.55"/>'
                    for x in range(0, AW, 120) for y in range(0, AH, 150))
    lead = "".join(f'<line x1="{x}" y1="0" x2="{x}" y2="{AH}" stroke="#0e0905" stroke-width="8"/>' for x in range(0, AW + 1, 120)) + \
        "".join(f'<line x1="0" y1="{y}" x2="{AW}" y2="{y}" stroke="#0e0905" stroke-width="8"/>' for y in range(0, AH + 1, 150))
    arch = f'<path d="M0,0 L{AW},0 L{AW},{AH} L0,{AH} Z M80,{AH} L80,380 C80,120 880,120 880,380 L880,{AH} Z" fill="#0e0905" fill-rule="evenodd"/>'
    horse = (f'<g transform="translate(380 760)" fill="{CREAM}"><ellipse cx="0" cy="0" rx="150" ry="70"/>'
             f'<path d="M110,-30 L190,-160 L240,-140 L170,0 Z"/><path d="M-110,40 L-130,190 M-60,50 L-70,190 M70,50 L80,190 M120,40 L140,190" stroke="{CREAM}" stroke-width="24"/></g>')
    knight = (f'<g transform="translate(360 640)" fill="{GOLD}"><circle cx="0" cy="-110" r="32"/>'
              f'<path d="M-40,-80 L40,-80 L50,40 L-50,40 Z"/></g>')
    lance = '<line x1="300" y1="560" x2="760" y2="960" stroke="#e8d8b0" stroke-width="12"/><polygon points="760,960 735,925 790,950" fill="#e8d8b0"/>'
    body = glass + lead + dragon(700, 1040, 0.8, 0.4, fill="#3a6b4a", flip=True) + horse + knight + lance + arch
    return cam(body, t, dur, 1.0, 1.5, 720, 930)


BAR_X, BAR_MAX = 400, 380


def bar_width(score, t, i):
    return BAR_MAX * score / 10 * ease((t - 0.3 - i * 0.5) / 0.6)


def s8(t, dur):
    out = [f'<rect x="40" y="40" width="880" height="1120" rx="20" fill="#241911" stroke="{GOLD}" stroke-width="4"/>',
           txt(480, 130, "RỒNG CHÂU ÂU", 64, GOLD, SANS, extra='font-weight="bold" letter-spacing="3"'),
           txt(480, 180, "European Dragon · nguyên mẫu tổng hợp", 30, "#cbbf9f", SERIF, extra='font-style="italic"')]
    for i, (name, score) in enumerate(STATS):
        y = 270 + i * 92
        out += [txt(80, y + 30, name, 34, CREAM, SANS, "start"),
                f'<rect x="{BAR_X}" y="{y}" width="{BAR_MAX}" height="40" rx="6" fill="#3a2a1a"/>',
                f'<rect x="{BAR_X}" y="{y}" width="{bar_width(score, t, i):.1f}" height="40" rx="6" fill="{GOLD}"/>',
                txt(880, y + 31, f"{score}/10", 32, GOLD, SANS, "end", 'font-weight="bold"')]
    k = ease((t - 3.5) / 0.8)
    out += [f'<g opacity="{k:.2f}">',
            txt(80, 960, "Vũ khí:", 32, GOLD, SANS, "start", 'font-weight="bold"'),
            txt(80, 1004, WEAPONS, 32, CREAM, SANS, "start"),
            txt(80, 1060, "Điểm yếu tiêu biểu:", 32, GOLD, SANS, "start", 'font-weight="bold"'),
            txt(80, 1104, WEAK, 30, CREAM, SANS, "start"), "</g>",
            txt(480, 1145, NOTE, 24, "#a08c68", SERIF, extra='font-style="italic"')]
    return "".join(out)


def s9(t, dur):
    pts = [(80 + i * 8, 640 + math.sin(i * 0.09) * 180 * (1 - i / 140)) for i in range(101)]
    d = "M" + " L".join(f"{x:.0f},{y:.0f}" for x, y in pts)
    total = 1400
    k = ease(t / (dur * 0.6))
    head = pts[-1]
    tk = ease((t - dur * 0.55) / 0.8)
    return (f'<rect width="{AW}" height="{AH}" fill="#0c0805"/>'
            f'<path d="{d}" fill="none" stroke="{GOLD}" stroke-width="34" stroke-linecap="round" '
            f'stroke-dasharray="{total}" stroke-dashoffset="{total * (1 - k):.0f}"/>'
            f'<path d="{d}" fill="none" stroke="{INK}" stroke-width="4" stroke-dasharray="18 22" opacity="{k:.2f}"/>'
            f'<circle cx="{head[0]}" cy="{head[1]}" r="34" fill="{GOLD}" opacity="{ease((k - 0.95) / 0.05):.2f}"/>'
            f'<g opacity="{tk:.2f}">' + txt(480, 960, "HỒ SƠ #002", 64, GOLD, SANS, extra='font-weight="bold" letter-spacing="4"') +
            txt(480, 1050, "RỒNG PHƯƠNG ĐÔNG", 72, CREAM, SERIF, extra='font-weight="bold"') + "</g>")


DRAW = [s1, s2, s3, s4, s5, s6, s7, s8, s9]
CREDITED = {1, 2, 4, 5, 6, 7}  # scenes with an illustration (credit line shown)
