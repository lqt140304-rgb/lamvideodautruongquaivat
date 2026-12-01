"""Build the side-view Ngưu v3 joints from the v2 painting's materials and details."""
import json
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageEnhance

ROOT = Path(__file__).resolve().parents[2]
ASSET = ROOT / "spike-remotion/public/chars/nguu"
META = ROOT / "spike-remotion/src/chars/nguu/parts-joints.json"
SCALE = 2
ORIGINAL = {
    "cape": (88.5, 412.5, 591, 1398), "torso": (623.5, 381.5, 588, 1011.5),
    "head": (808, 20, 409, 563), "neck": (685.5, 345, 364.5, 266),
    "arm_up": (519.5, 505, 402.7, 509.3), "arm_lo_fur": (627, 886.5, 269.3, 412),
    "arm_far_lo": (676, 787, 245.3, 449.3),
    "leg_near_up": (688.5, 1187, 512, 285.3), "leg_near_lo": (688.5, 1444, 512, 366.7),
    "leg_far_up": (673.5, 1210.5, 361.3, 261.3), "leg_far_lo": (673.5, 1444, 361.3, 360),
}
# All output boxes use sheet coordinates. Paths are rounded with deliberate
# overlap at the pivot. The paint supplies texture and existing outer details.
boxes = {}


def part(name, box, paint=None, polygon=None, caps=(), dark=1):
    x, y, w, h = box
    size = (w * SCALE, h * SCALE)
    image = Image.new("RGBA", size)
    d = ImageDraw.Draw(image)

    def xy(px, py):
        return (round((px - x) * SCALE), round((py - y) * SCALE))

    for cx, cy, rx, ry, color in caps:
        left, top = xy(cx - rx, cy - ry)
        right, bottom = xy(cx + rx, cy + ry)
        if isinstance(color, str):
            d.ellipse((left, top, right, bottom), fill=color)
        else:
            texture, (tx, ty, tw, th) = color
            px, py, pw, ph = ORIGINAL[texture]
            src = Image.open(ASSET / f"{texture}.png").convert("RGBA")
            crop = src.crop((round((tx-px)*src.width/pw), round((ty-py)*src.height/ph),
                             round((tx+tw-px)*src.width/pw), round((ty+th-py)*src.height/ph)))
            crop = crop.resize((right-left+1, bottom-top+1), Image.Resampling.LANCZOS)
            mask = Image.new("L", crop.size)
            ImageDraw.Draw(mask).ellipse((0, 0, crop.width-1, crop.height-1), fill=255)
            crop.putalpha(ImageChops.multiply(crop.getchannel("A"), mask))
            image.alpha_composite(crop, (left, top))
    if paint:
        px, py, pw, ph = ORIGINAL[paint]
        layer = Image.new("RGBA", size)
        src = Image.open(ASSET / f"{paint}.png").convert("RGBA")
        src = src.resize((round(pw * SCALE), round(ph * SCALE)), Image.Resampling.LANCZOS)
        layer.paste(src, xy(px, py))
        if polygon:
            mask = Image.new("L", size)
            ImageDraw.Draw(mask).polygon([xy(*p) for p in polygon], fill=255)
            layer.putalpha(ImageChops.multiply(layer.getchannel("A"), mask))
        image.alpha_composite(layer)
    if dark != 1:
        alpha = image.getchannel("A")
        image = ImageEnhance.Brightness(image).enhance(dark)
        image.putalpha(alpha)
    image = image.resize((round(w * 0.75), round(h * 0.75)), Image.Resampling.LANCZOS)
    image.save(ASSET / f"{name}.png", optimize=True)
    boxes[name] = list(box)


def extent(x0, y0, x1, y1):
    return (x0, y0, x1 - x0, y1 - y0)


part("chest", extent(570, 380, 1230, 1240), "torso",
     [(570, 380), (1230, 380), (1230, 1067), (1035, 1085), (943, 1062), (850, 1044), (570, 1039)],
     [(894, 1008, 224, 169, ("torso", (670, 710, 207, 275)))])
part("pelvis", extent(610, 932, 1230, 1404), "torso",
     [(610, 1047), (1230, 1047), (1230, 1404), (610, 1404)],
     [(900, 1073, 218, 131, ("torso", (670, 710, 207, 275)))])
part("throat", extent(665, 325, 1080, 675), "neck", caps=[
    (899, 514, 143, 118, ("neck", (747, 438, 212, 133))),
    (992, 412, 64, 70, ("neck", (747, 438, 212, 133)))])
head_mask = [(805, 16), (1220, 16), (1220, 558), (1145, 380), (1100, 362),
             (1060, 366), (1030, 397), (1000, 425), (805, 440)]
part("skull", extent(805, 16, 1220, 586), "head", head_mask)
part("jaw", extent(976, 312, 1200, 586), "head",
     [(1010, 382), (1050, 372), (1100, 357), (1154, 345), (1155, 583), (975, 583), (975, 435)],
     [(1037, 389, 44, 52, "#383344"), (1090, 386, 64, 42, "#421819")])
part("forearmN", extent(624, 885, 912, 1299), "arm_lo_fur",
     [(624, 885), (912, 885), (912, 1222), (831, 1244), (695, 1260), (624, 1245)],
     [(756, 1022, 115, 110, "#332d31"), (792, 1225, 76, 65, "#332d31")])
part("forearmB", extent(662, 755, 936, 1234), "arm_far_lo",
     [(662, 755), (936, 755), (936, 1134), (662, 1134)],
     [(799, 857, 99, 90, "#312b30"), (805, 1122, 84, 69, "#302b31")], dark=0.83)
part("wristN", extent(696, 1145, 889, 1308), caps=[
    (786, 1228, 77, 73, "#342c30"), (803, 1242, 78, 57, "#45383a")])
part("wristB", extent(709, 1048, 913, 1219), caps=[
    (805, 1126, 83, 67, "#2e272a"), (821, 1144, 76, 60, "#392e2f")])
part("fistB", extent(707, 1082, 926, 1257), "arm_far_lo",
     [(707, 1122), (926, 1113), (926, 1257), (707, 1257)],
     [(806, 1135, 66, 44, "#282328")], dark=0.82)

for side, old, x, ankle, ankle_w, base in [
    ("N", "near", 902, 1690, 118, "#252229"), ("F", "far", 835, 1690, 89, "#211e24"),
]:
    dark = 1 if side == "N" else 0.80
    part(f"thigh{side}", extent(x-240, 1104, x+310, 1555), f"leg_{old}_up",
         caps=[(x-2, 1235, 116 if side == "N" else 104, 105, base),
               (x, 1458, 116 if side == "N" else 101, 87, base)], dark=dark)
    part(f"shin{side}", extent(x-244, 1339, x+307, 1764), f"leg_{old}_lo",
         [(x-244, 1339), (x+307, 1339), (x+307, ankle-5), (x-244, ankle-5)],
         [(x, 1458, 118 if side == "N" else 102, 116, base), (x, ankle, ankle_w, 70, base)], dark=dark)
    # Use dark boot fur for the rounded shin overlap in oblique action.
    part(f"shin{side}Turn", extent(x-244, 1339, x+307, 1764), f"leg_{old}_lo",
         [(x-244, 1339), (x+307, 1339), (x+307, ankle-21),
          (x+82, ankle-8), (x, ankle+6), (x-91, ankle-10), (x-244, ankle-24)],
         [(x, 1458, 118 if side == "N" else 102, 116, base),
          (x, ankle-11, ankle_w, 66, (f"leg_{old}_lo", (x-70, 1741, 143, 34)))], dark=dark)
    part(f"ankle{side}", extent(x-231, 1584, x+306, 1812), f"leg_{old}_lo",
         [(x-231, ankle-8), (x+306, ankle-8), (x+306, 1812), (x-231, 1812)],
         [(x, ankle, ankle_w, 83, base)], dark=dark)

part("cape1", extent(341, 403, 788, 1010), "cape",
     [(341, 403), (788, 403), (788, 842), (630, 871), (341, 842)],
     [(623, 480, 140, 67, "#751813"), (526, 815, 142, 164, "#841b16")])
part("cape2", extent(231, 654, 714, 1444), "cape",
     [(231, 803), (714, 803), (714, 1285), (547, 1329), (231, 1285)],
     [(526, 815, 123, 144, "#861c17"), (433, 1240, 160, 151, "#6c1512")])
part("cape3", extent(85, 1080, 666, 1820), "cape",
     [(85, 1240), (666, 1220), (666, 1820), (85, 1820)],
     [(433, 1240, 145, 147, "#6e1512")])

META.write_text(json.dumps(boxes, separators=(",", ":")) + "\n", encoding="utf-8", newline="\n")
