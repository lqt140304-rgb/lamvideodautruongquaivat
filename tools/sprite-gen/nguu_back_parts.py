"""Paint the Ngưu rear-view overlays in the front rig's sheet coordinate system."""
import math
import random
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageOps

ROOT = Path(__file__).resolve().parents[2]
ASSETS = ROOT / "spike-remotion/public/chars/nguu-views"
META = ROOT / "spike-remotion/src/chars/nguu-views/NguuBackParts.ts"
S = 1.5
RNG = random.Random(917)
BOXES = {}


def curve(start, *segments):
    points = [start]
    for a, b, end in segments:
        p = points[-1]
        for i in range(1, 23):
            t = i / 22
            u = 1 - t
            points.append(tuple(u**3*p[j] + 3*u*u*t*a[j] + 3*u*t*t*b[j] + t**3*end[j] for j in (0, 1)))
    return points


class Art:
    def __init__(self, name, box):
        self.name, self.box = name, box
        self.image = Image.new("RGBA", tuple(round(n*S) for n in box[2:]))

    def xy(self, pt):
        return tuple(round((pt[i] - self.box[i])*S) for i in (0, 1))

    def mask(self, points):
        m = Image.new("L", self.image.size)
        ImageDraw.Draw(m).polygon([self.xy(p) for p in points], fill=255)
        return m

    def fill(self, points, colors, creases=()):
        m = self.mask(points)
        w, h = self.image.size
        length = h - 1
        creased = []
        for x in range(w):
            pos = x / max(1, w - 1)
            shade = 1 + sum(n * math.exp(-((pos-c)/f)**2) for c, f, n in creases)
            creased.append(shade)
        layer = Image.new("RGBA", self.image.size)
        layer.putdata([tuple(max(0, min(255, round((a+(b-a)*y/length)*creased[x]))) for a,b in zip(*colors)) + (255,)
                       for y in range(h) for x in range(w)])
        layer.putalpha(m)
        self.image.alpha_composite(layer)
        return m

    def line(self, points, color, width):
        ImageDraw.Draw(self.image).line([self.xy(p) for p in points], fill=color, width=round(width*S), joint="curve")

    def shape(self, points, color):
        ImageDraw.Draw(self.image).polygon([self.xy(p) for p in points], fill=color)

    def oval(self, box, fill, outline=None, width=1):
        ImageDraw.Draw(self.image).ellipse((*self.xy(box[:2]), *self.xy(box[2:])), fill, outline, width=round(width*S))

    def fur(self, mask, count, palette, length):
        layer = Image.new("RGBA", self.image.size)
        pen = ImageDraw.Draw(layer)
        for _ in range(count):
            x = RNG.randrange(layer.width)
            y = RNG.randrange(layer.height)
            if not mask.getpixel((x, y)):
                continue
            n = RNG.randint(*length)
            drift = round((x-layer.width/2)*0.025)+RNG.randrange(-8, 9)
            pen.line(((x, y), (x + drift / 2 + 2, y + n * 0.55), (x + drift, y + n)),
                     fill=RNG.choice(palette), width=RNG.randrange(1, 4))
        layer.putalpha(ImageChops.multiply(layer.getchannel("A"), mask))
        self.image.alpha_composite(layer)

    def save(self):
        self.image.save(ASSETS / f"back_{self.name}.png", optimize=True)
        BOXES[self.name] = self.box


head = Art("head", (320.5, 35.5, 889, 651))
horns = Image.open(ASSETS / "front_head.png").convert("RGBA")
horn_mask = Image.new("L", horns.size)
draw = ImageDraw.Draw(horn_mask)
left = [(315,-2),(315,103),(384,161),(405,244),(351,262),(300,296),(160,300),(0,270),(0,-2)]
draw.polygon([(round(x*S),round(y*S)) for x,y in left], fill=255)
draw.polygon([(horns.width-1-round(x*S),round(y*S)) for x,y in left], fill=255)
horns.putalpha(ImageChops.multiply(horns.getchannel("A"), horn_mask))
head.image.alpha_composite(horns)
cranium = curve((602,138), ((643,72),(728,58),(765,65)), ((842,61),(906,106),(934,173)),
 ((975,247),(961,354),(920,439)), ((904,470),(916,518),(933,545)), ((914,535),(889,522),(872,509)),
 ((880,555),(868,602),(840,628)), ((827,589),(818,563),(816,553)), ((811,606),(774,638),(758,667)),
 ((755,632),(739,600),(719,574)), ((710,591),(697,611),(678,630)), ((690,567),(678,534),(655,522)),
 ((649,546),(633,568),(602,587)), ((621,529),(621,482),(604,452)), ((553,384),(548,230),(602,138)))
head.fur(head.fill(cranium, ((65,62,68),(23,21,26)), ((.4,.15,.21),(.59,.13,-.25),(.74,.14,.07))),
         14800, [(18,16,19,150),(103,87,70,112),(77,75,83,135),(134,106,77,83),(46,41,50,143)], (9,35))
for x, drift in [(624,-32),(674,-17),(728,8),(783,15),(837,0),(887,31)]:
    head.line(curve((x,281), ((x-22,423),(x+drift/2,496),(x+drift,557))), "#322925",3)
head.save()

cloak = Art("cloak", (365, 385, 800, 1360))
edge = curve((414,431), ((477,402),(610,414),(711,441)), ((748,482),(786,487),(819,445)),
 ((946,426),(1050,403),(1111,431)), ((1097,636),(1099,836),(1133,1116)),
 ((1122,1145),(1112,1158),(1137,1226)), ((1118,1243),(1097,1303),(1123,1351)),
 ((1113,1433),(1095,1531),(1105,1669)), ((1087,1652),(1072,1665),(1044,1721)),
 ((1038,1686),(1025,1660),(1001,1652)), ((982,1703),(967,1695),(951,1685)),
 ((913,1728),(890,1710),(878,1692)), ((855,1719),(819,1715),(810,1730)),
 ((795,1701),(785,1681),(762,1690)), ((741,1680),(729,1722),(698,1728)),
 ((684,1680),(677,1665),(658,1682)), ((637,1717),(626,1732),(606,1717)),
 ((594,1681),(567,1693),(557,1710)), ((539,1681),(529,1670),(502,1713)),
 ((484,1715),(464,1693),(461,1658)), ((432,1685),(423,1652),(408,1668)),
 ((431,1494),(412,1469),(405,1378)), ((427,1325),(407,1291),(396,1257)),
 ((415,1197),(399,1171),(389,1136)), ((430,862),(418,629),(414,431)))
m = cloak.fill(edge, ((179,45,32),(72,12,20)),
    ((.07,.08,-.38),(.22,.08,.23),(.33,.036,-.42),(.42,.065,.19),(.56,.055,-.35),(.71,.11,.28),(.84,.03,-.36),(.94,.07,.03)))
cloak.line(edge, "#381317", 5)
cloak.fur(m, 3600, [(53,9,15,53),(228,100,78,49),(120,21,22,76)], (2,14))
for x,start,tip in [(420,469,510),(452,467,489),(1110,469,1020),(1078,467,1043)]:
    thread = curve((x,start), ((x,750),(x+(tip-x)*0.25,1280),(tip,1607)))
    cloak.line(thread, "#742821",5)
    cloak.line([(a+4,b) for a,b in thread], "#c6733d", 1.8)
for x in (461,1069):
    knot = curve((x-21,426), ((x-35,432),(x-33,473),(x,491)), ((x+43,477),(x+40,437),(x+21,426)))
    cloak.fill(knot, ((202,154,62),(111,59,24)))
    cloak.line(knot, "#4a2812", 4)
    cloak.oval((x-6,443,x+8,457), "#e8bb66", "#75481c", 2)
# Stitched flame crest, visible against the folds and different from the chest plate.
for d in (-1,1):
    crest = curve((765,923), ((765+d*105,901),(765+d*117,1005),(765+d*147,1018)),
       ((765+d*98,1038),(765+d*81,999),(765+d*60,1006)),
       ((765+d*101,1067),(765+d*88,1122),(765+d*57,1126)),
       ((765+d*68,1085),(765+d*30,1097),(765,1168)))
    cloak.line(crest,"#6b241f",9)
    cloak.line(crest,"#c07944",2.7)
cloak.line(curve((765,947), ((712,998),(816,1025),(765,1112))), "#c07944",3)
cloak.save()

heel = Art("footL", (314, 1747, 360, 127))
boot = curve((331,1839), ((330,1806),(357,1787),(386,1771)), ((403,1757),(437,1755),(470,1757)),
 ((530,1748),(579,1756),(611,1785)), ((640,1801),(661,1829),(658,1848)), ((631,1871),(366,1872),(331,1839)))
heel.fur(heel.fill(boot, ((41,36,39),(16,14,19)), ((.5,.2,.36),)), 3400,
    [(102,74,56,110),(7,8,10,130),(73,65,68,122)], (3,15))
heel.line(curve((349,1841), ((432,1854),(579,1857),(639,1845))), "#664133", 3)
heel.line(curve((494,1774), ((504,1797),(493,1825),(494,1859))), "#141319", 6)
heel.save()
other = Art("footR", (856, 1747, 360, 127))
other.image = ImageOps.mirror(heel.image)
other.save()

META.write_text("export const B_BACK: Record<string, [number, number, number, number]> = {\n" +
    "".join(f"  {name}: [{', '.join(map(str, box))}],\n" for name,box in BOXES.items()) + "};\n", encoding="utf8")
