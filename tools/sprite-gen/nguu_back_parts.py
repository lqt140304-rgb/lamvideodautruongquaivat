"""Paint the NgÆ°u rear-view overlays in the front rig's sheet coordinate system."""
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


def horns(head):
    left = curve((626,220), ((557,195),(464,201),(402,178)),
        ((335,154),(317,125),(330,95)), ((344,64),(412,35),(455,34)),
        ((420,59),(402,85),(398,102)), ((390,130),(463,144),(503,142)),
        ((553,142),(583,161),(643,161)), ((648,177),(637,213),(626,220)))
    for mirrored in (False, True):
        to_side = lambda pts: [(1530-x if mirrored else x, y) for x, y in pts]
        edge = to_side(left)
        m = head.fill(edge, ((249,224,167),(143,101,51)), ((.08,.12,.08),(.90,.12,.08)))
        head.fur(m, 1900, [(186,134,80,91),(255,237,197,134),(116,72,37,61)], (2,9))
        head.line(edge, "#4e3528", 4)
        for x, y in [(419,171),(458,185),(499,191)]:
            head.line(to_side(curve((x-10,y+9), ((x+13,y-4),(x+13,y-11),(x+15,y-24)))), "#ac815b", 3)
        collar = to_side([(535,144),(604,153),(607,211),(539,202)])
        head.fill(collar, ((188,139,63),(133,85,38)))
        head.line(collar + collar[:1], "#554028", 3)
        head.line(to_side([(545,157),(590,162)]), "#e2ba79", 3)


face = Art("face", (295, 22, 940, 632))
horns(face)
ear = curve((609,185), ((536,157),(483,172),(473,210)), ((478,250),(557,275),(619,246)))
for mirrored in (False, True):
    form = [(1530-x if mirrored else x,y) for x,y in ear]
    face.fill(form, ((89,74,68),(43,35,39)))
    face.line(form, "#272124", 5)

skull = curve((592,165), ((613,111),(667,98),(713,88)), ((757,70),(827,79),(865,99)),
    ((924,112),(939,156),(950,207)), ((940,256),(966,286),(962,334)),
    ((960,341),(951,349),(945,353)), ((930,387),(931,422),(908,444)),
    ((877,488),(824,500),(765,507)), ((704,502),(658,487),(617,449)),
    ((597,426),(588,385),(584,354)), ((572,349),(565,340),(567,329)),
    ((561,301),(585,251),(581,203)), ((582,188),(585,176),(592,165)))
m = face.fill(skull, ((101,95,98),(40,35,40)), ((.25,.10,-.24),(.47,.12,.2),(.76,.10,-.2)))
face.fur(m, 14000, [(18,17,21,134),(139,105,76,85),(136,123,115,99),(47,42,48,130),(111,98,98,90)], (5,23))
face.line(skull,"#352725",4)
for sign in (-1,1):
    side = lambda points: [(765 + sign*x,y) for x,y in points]
    plane = side([(41,230),(55,204),(105,178),(151,178),(168,206),(147,220),(101,214),(62,247)])
    face.fill(plane, ((120,93,83),(65,48,51)))
    face.line(side([(54,225),(81,201),(122,186),(155,189)]), "#a18171", 4)
    brow = side(curve((40,243),((65,211),(112,188),(154,195)),((171,199),(172,210),(164,223)),
        ((135,235),(109,262),(68,267)),((57,265),(47,255),(40,243))))
    face.fill(brow, ((50,38,40),(27,20,24)))
    face.line(side(curve((52,234),((79,211),(116,197),(151,201)))), "#a18b78", 4)
    iris = 765 + sign*105
    face.oval((iris-15,232,iris+15,249),"#a53b27")
    face.oval((iris-5,231,iris+6,249),"#271319")
    face.oval((iris-4,234,iris,237),"#ffdcb4")

muzzle = curve((687,265), ((712,246),(814,246),(843,265)), ((847,294),(864,307),(893,322)),
    ((907,329),(923,347),(928,357)), ((932,374),(928,395),(923,403)),
    ((908,421),(882,435),(869,441)), ((846,449),(829,456),(810,453)),
    ((786,448),(738,448),(718,453)), ((693,453),(665,443),(650,434)),
    ((623,420),(609,402),(603,393)), ((596,376),(604,355),(614,343)), ((627,336),(638,330),(649,324)), ((665,312),(684,292),(687,265)))
m = face.fill(muzzle, ((151,133,117),(73,55,58)), ((.31,.12,-.14),(.48,.21,.2),(.71,.14,-.13)))
face.fur(m, 7400, [(171,154,137,116),(59,48,58,112),(90,74,73,105),(197,166,129,92)], (2,7))
face.line(muzzle, "#433238", 4)
face.line(curve((629,358),((674,339),(695,337),(765,333)),((831,334),(866,343),(902,359))), "#b49a83", 4)
for sign in (-1,1):
    side = lambda points: [(765+sign*x,y) for x,y in points]
    nostril = side(curve((29,369), ((51,344),(73,348),(95,359)), ((109,374),(91,395),(65,392)),
       ((47,391),(34,379),(29,369))))
    face.fill(nostril, ((59,40,42),(33,23,29)))
face.line(curve((662,413),((704,436),(742,418),(765,420)),((800,416),(822,437),(868,414))), "#492e32", 5)
face.oval((738,357,792,421),None,"#623410",12)
face.oval((739,358,791,419),None,"#eaca79",7)
face.image.save(ASSETS / "front_bovine.png", optimize=True)

head = Art("head", face.box)
horns(head)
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

elbow = Art("elbow", (202, 862, 230, 239))
joint = curve((211,979), ((211,918),(262,864),(311,869)), ((370,867),(422,914),(425,970)),
    ((436,1016),(395,1086),(365,1093)), ((302,1111),(235,1071),(211,979)))
m = elbow.fill(joint, ((56,49,52),(31,27,34)), ((.35,.19,.19),))
elbow.fur(m, 7900, [(24,20,23,148),(111,91,73,99),(71,60,63,100),(51,46,56,133)], (3,17))
elbow.image.save(ASSETS / "front_elbowL.png", optimize=True)
ImageOps.mirror(elbow.image).save(ASSETS / "front_elbowR.png", optimize=True)

# The old forearm sprites drew the decorative spur in a separate island.
# Seat it into the tapered plate while preserving the existing paint and sleeve.
for side in ("L", "R"):
    source = Image.open(ASSETS / f"front_arm{side}_lo.png").convert("RGBA")
    work = source if side == "L" else ImageOps.mirror(source)
    spur = work.crop((0, 0, 145, 194))
    work.paste((0, 0, 0, 0), (0, 0, 145, 194))
    sleeve = Image.new("RGBA", source.size)
    sleeve.alpha_composite(spur.resize((122, 162), Image.Resampling.LANCZOS), (48, 81))
    sleeve.alpha_composite(work)
    if side == "R":
        sleeve = ImageOps.mirror(sleeve)
    sleeve.save(ASSETS / f"front_arm{side}_fitted.png", optimize=True)

META.write_text("export const B_BACK: Record<string, [number, number, number, number]> = {\n" +
    "".join(f"  {name}: [{', '.join(map(str, box))}],\n" for name,box in BOXES.items()) + "};\n", encoding="utf8", newline="\n")
