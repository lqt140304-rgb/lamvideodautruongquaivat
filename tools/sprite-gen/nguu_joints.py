"""Build the side-view NgÆ°u v3 joints from the v2 painting's materials and details."""
import json
import random
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageEnhance, ImageOps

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
def curve(start, *segments):
    points = [start]
    for a, b, end in segments:
        p = points[-1]
        for step in range(1, 24):
            t = step / 23
            u = 1 - t
            points.append(tuple(u**3*p[k] + 3*u*u*t*a[k] + 3*u*t*t*b[k] + t**3*end[k] for k in (0, 1)))
    return points


class PaintedPart:
    def __init__(self, name, box):
        self.name, self.box = name, box
        self.image = Image.new("RGBA", (box[2]*SCALE, box[3]*SCALE))
        self.random = random.Random(281)

    def xy(self, point):
        return tuple(round((v - base) * SCALE) for v, base in zip(point, self.box))

    def line(self, points, color, width):
        ImageDraw.Draw(self.image).line([self.xy(point) for point in points], fill=color,
                                        width=round(width * SCALE), joint="curve")

    def paint(self, points, colors, grain=0, strokes=(), outline=None):
        mask = Image.new("L", self.image.size)
        coords = [self.xy(point) for point in points]
        ImageDraw.Draw(mask).polygon(coords, fill=255)
        gradient = Image.linear_gradient("L").resize(self.image.size)
        layer = ImageOps.colorize(gradient, *colors).convert("RGBA")
        layer.putalpha(mask)
        self.image.alpha_composite(layer)
        if grain:
            texture = Image.new("RGBA", self.image.size)
            pen = ImageDraw.Draw(texture)
            for _ in range(grain):
                x = self.random.randrange(texture.width)
                y = self.random.randrange(texture.height)
                if mask.getpixel((x, y)):
                    pen.line([(x, y), (x + self.random.randint(-4, 8), y + self.random.randint(2, 15))],
                             fill=self.random.choice(strokes), width=self.random.randrange(1, 4))
            texture.putalpha(ImageChops.multiply(mask, texture.getchannel("A")))
            self.image.alpha_composite(texture)
        if outline:
            self.line(points + points[:1], outline, 3)

    def oval(self, rect, fill=None, outline=None, width=1):
        ImageDraw.Draw(self.image).ellipse((*self.xy(rect[:2]), *self.xy(rect[2:])), fill, outline,
                                          width=round(width*SCALE))

    def save(self):
        w, h = self.box[2:]
        self.image.resize((round(w*0.75), round(h*0.75)), Image.Resampling.LANCZOS).save(
            ASSET / f"{self.name}.png", optimize=True)
        boxes[self.name] = list(self.box)


ivory = ("#f7dfaa", "#a16d38")
horn_grain = [(255, 243, 208, 120), (171, 121, 74, 101), (109, 73, 41, 79)]
fur_grain = [(151, 122, 107, 96), (18, 17, 22, 151), (109, 101, 105, 130), (78, 67, 70, 109)]
skin_grain = [(180, 158, 137, 114), (95, 81, 84, 103), (63, 53, 63, 96), (195, 174, 155, 80)]
skull = PaintedPart("skull", extent(755, 8, 1292, 600))
horn_far = curve((1041, 198), ((1105, 199),(1150, 143),(1144, 112)),
    ((1137, 82),(1110, 63),(1096, 62)), ((1104, 79),(1118, 106),(1112, 123)),
    ((1105, 146),(1066, 149),(1031, 158)), ((1021, 168),(1030, 190),(1041, 198)))
skull.paint(horn_far, ivory, 1600, horn_grain, "#68513e")
skull.paint(curve((910, 209), ((871, 186),(824, 175),(803, 205)), ((787, 244),(835, 280),(910, 259))),
    ("#695b5b", "#40373d"), 1400, fur_grain, "#3e3338")
head = curve((849, 202), ((879, 162),(924, 155),(986, 160)),
    ((1048, 158),(1087, 167),(1109, 199)), ((1128, 226),(1131, 250),(1153, 270)),
    ((1165, 287),(1210, 289),(1236, 309)), ((1265, 325),(1273, 358),(1259, 382)),
    ((1224, 399),(1187, 395),(1155, 389)), ((1119, 406),(1086, 409),(1052, 406)),
    ((1018, 424),(986, 474),(959, 500)), ((931, 512),(907, 519),(879, 494)),
    ((866, 454),(861, 425),(843, 385)), ((830, 341),(822, 246),(849, 202)))
skull.paint(head, ("#716b6e", "#38343a"), 17700, fur_grain, "#312a2d")
near_horn = curve((988, 199), ((909, 207),(847, 176),(845, 129)), ((836, 81),(899, 41),(960, 27)),
    ((993, 17),(1019, 19),(1040, 23)), ((1005, 32),(972, 50),(944, 65)),
    ((907, 84),(898, 103),(906, 121)), ((915, 146),(955, 152),(1004, 157)),
    ((1011, 171),(1005, 194),(988, 199)))
skull.paint(near_horn, ivory, 5200, horn_grain, "#5c4635")
for x, y in [(860, 132), (875, 161), (901, 180), (931, 188)]:
    skull.line(curve((x,y), ((x+15,y-2),(x+18,y-10),(x+22,y-18))), "#b08555", 3)
coupling = [(950,147),(994,155),(1002,164),(994,194),(979,202),(942,196)]
skull.paint(coupling, ("#b18750", "#785238"), 1350,
    [(160, 110, 56, 104),(203, 169, 107, 119),(91, 65, 47, 90)], "#66492f")
skull.line([(952,153),(983,160),(992,166)], "#d9b27c", 3)
brow = [(1002,250),(1027,218),(1071,212),(1112,230),(1125,247),(1104,252),(1071,241),(1039,251)]
skull.paint(brow, ("#87786d", "#5c4549"))
skull.line([(1018,243),(1040,227),(1072,221),(1109,234)], "#b28e78", 4)
eye = curve((1024, 258), ((1062, 241),(1092, 241),(1110, 251)), ((1105, 268),(1069, 280),(1047, 274)),
    ((1032, 269),(1028, 264),(1024, 258)))
skull.paint(eye, ("#21181e", "#291a21"))
skull.oval((1071, 251, 1093, 270), "#9e3a24")
skull.oval((1078, 252, 1087, 270), "#281318")
skull.oval((1080, 254, 1085, 259), "#ffd2aa")
muzzle = curve((1087, 292), ((1100, 279),(1123, 278),(1143, 280)),
    ((1167, 291),(1195, 288),(1223, 300)), ((1251, 306),(1269, 323),(1274, 342)),
    ((1279, 366),(1263, 382),(1243, 390)), ((1201, 402),(1168, 380),(1140, 382)),
    ((1115, 386),(1094, 371),(1088, 360)), ((1075, 337),(1063, 323),(1087, 292)))
skull.paint(muzzle, ("#a79685", "#5e4b51"), 6300, skin_grain, "#44343a")
skull.line(curve((1113,314), ((1152,321),(1166,302),(1208,310)), ((1231,317),(1249,324),(1261,337))),
    "#ba9e87", 4)
skull.paint(curve((1204,344), ((1219,327),(1245,330),(1250,342)),
    ((1255,358),(1238,369),(1223,364)), ((1212,362),(1206,357),(1204,344))),
    ("#34262b", "#281f28"))
skull.paint([(1132,376),(1245,379),(1234,393),(1165,394),(1136,390)], ("#452c31", "#2d2024"))
for x, y, thick in [(1168,384,9),(1190,385,11),(1220,385,13)]:
    skull.paint([(x-thick,y),(x+thick,y),(x+3,y+15)], ("#e2c69f","#a87756"), outline="#5d4436")
skull.oval((1230, 352, 1272, 402), None, "#6c451e", 10)
skull.oval((1231, 351, 1271, 401), None, "#e6c77e", 5)
skull.save()

jaw = PaintedPart("jaw", extent(976, 348, 1280, 560))
lower = curve((1001, 408), ((985, 381),(1015, 360),(1047, 364)),
    ((1087, 367),(1138, 388),(1183, 396)), ((1202, 394),(1228, 391),(1251, 384)),
    ((1255, 408),(1234, 430),(1211, 446)), ((1177, 467),(1152, 465),(1128, 471)),
    ((1103, 479),(1075, 500),(1050, 507)), ((1008, 498),(996, 468),(1001, 408)))
jaw.paint(lower, ("#746366", "#43363e"), 10600, fur_grain, "#3a2c32")
jaw.paint(curve((1054, 377), ((1102, 379),(1148, 407),(1184, 402)), ((1213, 398),(1239, 392),(1249, 391)),
    ((1239, 420),(1223, 427),(1205, 438)), ((1164, 462),(1109, 426),(1092, 418)),
    ((1065,405),(1060, 391),(1054, 377))), ("#381b24","#873c38"))
for x,y,w in [(1146,424,9),(1171,428,9),(1193,423,12),(1219,410,12)]:
    jaw.paint([(x-w,y),(x+3,y-16),(x+w,y-2),(x+5,y+3)], ("#f1d6ad","#aa8668"), outline="#5f4337")
jaw.save()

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
bracer = PaintedPart("bracer", extent(590, 910, 922, 1284))
taper = curve((700, 939), ((754, 926),(807, 937),(842, 963)), ((869, 1002),(884, 1045),(890, 1081)),
    ((896, 1131),(871, 1193),(843, 1227)), ((823, 1253),(785, 1261),(755, 1243)),
    ((716, 1228),(687, 1179),(669, 1137)), ((646, 1090),(647, 1035),(655, 996)),
    ((661, 965),(677, 951),(700, 939)))
metal = [(214, 162, 95, 88), (87, 59, 46, 115), (171, 126, 73, 112), (88, 58, 48, 101)]
bracer.paint(taper, ("#b08a5d", "#624434"), 8800, metal, "#4c3128")
bracer.line(curve((679, 1001), ((727, 981),(823, 979),(861, 1018)), ((858, 1097),(845, 1176),(810, 1225))),
    "#d1a371", 6)
bracer.line(curve((670, 1006), ((706, 1032),(758,1042),(794,1037)), ((827, 1040),(846, 1033),(853,1030))),
    "#594032", 3)
for x, y in [(681, 1008), (812, 1012), (848, 1102), (800, 1226)]:
    bracer.oval((x-6,y-6,x+6,y+6), "#c69664", "#614332", 2)
bracer.save()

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
