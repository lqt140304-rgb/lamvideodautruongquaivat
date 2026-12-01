"""Build the articulated rear Minotaur sprites from the painted rear sheet."""
from pathlib import Path
from PIL import Image, ImageChops, ImageDraw, ImageEnhance, ImageOps

ROOT = Path(__file__).resolve().parents[2] / 'spike-remotion/public/chars/minotaur-views'
SCALE = 3


def canvas(width, height):
    return Image.new('RGBA', (width * SCALE, height * SCALE))


def pts(coords):
    return [(round(x * SCALE), round(y * SCALE)) for x, y in coords]


def save(image, name):
    image.resize((round(image.width / 2), round(image.height / 2)), Image.Resampling.LANCZOS).save(ROOT / f'back_{name}.png')


def curve(a, b, c, d):
    return [tuple((1-t)**3*a[i] + 3*(1-t)**2*t*b[i] + 3*(1-t)*t*t*c[i] + t*t*t*d[i]
                  for i in range(2)) for t in (n / 30 for n in range(31))]


# The rear head shows the muzzle in profile when it rolls to roar.
muzzle = canvas(137, 116)
draw = ImageDraw.Draw(muzzle)
top = curve((13,51),(46,26),(72,40),(105,43))
front = curve((105,43),(137,41),(134,78),(112,79))
bottom = curve((112,79),(82,74),(53,73),(17,84))
cap = curve((17,84),(-5,91),(-4,65),(13,51))
draw.polygon(pts(top+front+bottom+cap),fill='#764637')
draw.line(pts(top[9:]+front+bottom[:17]),fill='#322018',width=3*SCALE)
shine = curve((46,54),(64,46),(97,50),(111,51))
draw.line(pts(shine),fill='#976450',width=3*SCALE)
draw.ellipse(pts([(111,52),(124,64)]),fill='#3d2422')
draw.polygon(pts([(94,76),(101,77),(99,83)]),fill='#edcca0')
save(muzzle,'muzzle')

jaw = canvas(132, 116)
draw = ImageDraw.Draw(jaw)
upper = curve((20,48),(51,34),(90,41),(106,43))
edge = curve((106,43),(120,49),(111,68),(99,72))
lower = curve((99,72),(79,85),(56,93),(28,74))
hinge = curve((28,74),(-6,57),(4,35),(20,48))
draw.polygon(pts(upper+edge+lower+hinge),fill='#543526')
draw.line(pts(upper[13:]),fill='#291917',width=4*SCALE)
draw.line(pts(edge+lower[:24]),fill='#351d14',width=3*SCALE)
draw.line(pts(curve((41,75),(61,83),(88,73),(102,62))),fill='#88573b',width=3*SCALE)
draw.polygon(pts([(91,44),(98,44),(95,39)]),fill='#c69a6f')
save(jaw,'jaw')

# The rear view continues the front shoulder mane, with the light from the opposite side.
mantle = Image.open(ROOT / 'front_mantle.png').convert('RGBA')
ImageEnhance.Brightness(ImageOps.mirror(mantle)).enhance(.9).save(ROOT / 'back_hump.png')

# Uninked overlapping elbows. The limb art supplies the outer line.
for view in ('front', 'back'):
    fur = Image.open(ROOT / f'{view}_armL_lo.png').convert('RGBA').crop((32, 43, 130, 134))
    fur = fur.resize((110 * SCALE, 104 * SCALE), Image.Resampling.BICUBIC)
    contour = Image.new('L', fur.size)
    ImageDraw.Draw(contour).ellipse(pts([(2, 2), (108, 102)]), fill=255)
    fur.putalpha(contour)
    fur.resize((165, 156), Image.Resampling.LANCZOS).save(ROOT / f'{view}_elbow_cap.png')

# Keep a continuous paint surface and cap the internal ends around the pivots.
source = Image.open(ROOT / 'back_tail.png').convert('RGBA').resize((113*SCALE, 398*SCALE),Image.Resampling.LANCZOS)
for name, y, height, start, end in (
    ('tailBase',429,122,None,532), ('tailMid',511,127,532,620), ('tailTip',598,230,620,None),
):
    dest = canvas(113,height)
    dest.paste(source, (0,(429-y)*SCALE))
    alpha = Image.new('L', dest.size)
    draw = ImageDraw.Draw(alpha)
    top = 0 if start is None else start-y
    bottom = height if end is None else end-y
    draw.rectangle(pts([(0,top),(113,bottom)]),fill=255)
    for pivot in (start,end):
        if pivot is None:
            continue
        cy=pivot-y
        draw.ellipse(pts([(42,cy-18),(69,cy+18)]),fill=255)
    dest.putalpha(ImageChops.multiply(dest.getchannel('A'),alpha))
    save(dest,name)
