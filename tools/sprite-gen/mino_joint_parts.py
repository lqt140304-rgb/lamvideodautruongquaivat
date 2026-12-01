from pathlib import Path
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageChops
import random

# Draw the new joint outlines first, then reuse the existing painted surfaces inside them.
ROOT = Path(__file__).resolve().parents[2] / 'spike-remotion/public/chars/minotaur'
S = 3
SOURCES = {
    'torso': (150, 0, 505, 627), 'head': (555, 0, 303, 325),
    'leg_near_lo': (52, 646, 192, 269), 'leg_far_lo': (527, 664, 193, 240),
    'fist_near': (768, 342, 144, 156), 'tail': (0, 484, 217, 386),
}


def points(coords):
    return [(round(x * S), round(y * S)) for x, y in coords]


def cubic(a, b, c, d):
    return [tuple((1-t)**3 * a[i] + 3*(1-t)**2*t*b[i] + 3*(1-t)*t*t*c[i] + t**3*d[i]
                  for i in (0, 1)) for t in (j / 40 for j in range(41))]


def canvas(box):
    return Image.new('RGBA', (box[2]*S, box[3]*S))


def path(canvas, sides, cap, colors, seed, stroke=True):
    left, right = sides
    shape = left + cap + right
    mask = Image.new('L', canvas.size)
    ImageDraw.Draw(mask).polygon(points(shape), fill=255)
    paint = Image.new('RGBA', canvas.size, colors[0])
    draw = ImageDraw.Draw(paint)
    rng = random.Random(seed)
    for _ in range(canvas.width*canvas.height//135):
        x, y = rng.randrange(canvas.width), rng.randrange(canvas.height)
        draw.line((x, y, x+rng.randrange(-6, 7), y+rng.randrange(3, 23)),
                  fill=rng.choice(colors), width=rng.randrange(1, 4))
    if stroke:
        for side in [left, right]:
            draw.line(points(side), fill='#24120d', width=S*2, joint='curve')
    canvas.paste(paint, (0, 0), mask)


def png(img, name):
    img.resize((round(img.width / 2), round(img.height / 2)), Image.Resampling.LANCZOS).save(ROOT / f'{name}.png')


def original(name, box):
    ox, oy, w, h = SOURCES[name]
    x, y, bw, bh = box
    src = Image.open(ROOT / f'{name}.png').convert('RGBA').resize((w*S, h*S), Image.Resampling.LANCZOS)
    out = canvas(box)
    out.paste(src, ((ox-x)*S, (oy-y)*S))
    return out


def textured(img, name, box, polygon, darkness=1, feather=0):
    mask = Image.new('L', img.size)
    ImageDraw.Draw(mask).polygon(points(polygon), fill=255)
    layer = original(name, box)
    if darkness != 1:
        layer = ImageEnhance.Brightness(layer).enhance(darkness)
    if feather:
        mask = mask.filter(ImageFilter.GaussianBlur(S * feather))
    mask = ImageChops.multiply(ImageChops.multiply(layer.getchannel('A'), img.getchannel('A')), mask)
    img.paste(layer, (0, 0), mask)


FUR = ['#803b20', '#482514', '#b16034', '#945230', '#673319']
FAR = ['#582815', '#30180e', '#814125', '#683820', '#482311']

# Feet: inset spherical proximal cap and individually painted cloven hooves.
for id, box, c, colors in [
    ('ankleN', (44, 793, 226, 90), (108, 57), FUR),
    ('ankleF', (508, 790, 216, 93), (97, 55), FAR),
]:
    img = canvas(box)
    x, y = c
    left = cubic((x-32,y), (x-33,y+10), (x-41,y+15), (x-58,72))
    right = cubic((x+66,72), (x+40,y+8), (x+30,y+6), (x+32,y))
    top = cubic((x+32,y), (x+32,y-43), (x-32,y-43), (x-32,y))
    path(img, (right+top, left), [], colors, 10, False)
    d = ImageDraw.Draw(img)
    crest = cubic((x-65,72), (x-20,61), (x+26,64), (x+62,70))
    sole = box[3]-3
    d.polygon(points(crest+[(x+87,sole),(x-82,sole)]), fill='#32231b', outline='#160d09', width=S*3)
    d.line(points(cubic((x-59,75),(x-24,67),(x+26,68),(x+58,73))), fill='#837365' if id.endswith('N') else '#67594e', width=S*3)
    d.line(points([(x+6,69),(x+13,sole)]), fill='#150b07', width=S*3)
    d.line(points([(x-69,sole-5),(x+74,sole-5)]), fill='#554438', width=S*2)
    png(img,id)

for id, box, xs, colors in [
    ('shinN', (54, 646, 194, 251), (124,98),FUR),
    ('shinF', (527, 664, 193, 233), (131,78),FAR),
]:
    img = canvas(box)
    x,k = xs
    ky=705-box[1] if id.endswith('N') else 722-box[1]
    ay=850-box[1] if id.endswith('N') else 845-box[1]
    left=cubic((x-47,ky),(x-45,ky+55),(k-38,ay-37),(k-33,ay))
    lower=cubic((k-33,ay),(k-33,ay+44),(k+33,ay+44),(k+33,ay))
    right=cubic((k+33,ay),(k+42,ay-36),(x+47,ky+43),(x+47,ky))
    upper=cubic((x+47,ky),(x+47,ky-62),(x-47,ky-62),(x-47,ky))
    path(img,(left,right),lower,colors,28)
    cap=canvas(box)
    path(cap,(right+upper,left),lower,colors,28,False)
    # Put the uninked knee cap behind the two side contours.
    cap.alpha_composite(img)
    textured(cap,'leg_near_lo' if id.endswith('N') else 'leg_far_lo',box,
             [(0,0),(box[2],0),(box[2],ay-25),(0,ay-25)], feather=11)
    png(cap,id)

# Wrist artwork sits between the forearm and its separate fist.
for id, box, colors in [('wristN',(750,355,125,113),FUR),('wristB',(181,501,125,137),FAR)]:
    img=canvas(box)
    if id.endswith('N'):
        left=cubic((32,24),(46,16),(93,19),(105,41))
        end=cubic((105,41),(131,77),(80,107),(62,83))
        right=cubic((62,83),(43,72),(24,65),(20,52))
        proximal=cubic((20,52),(14,39),(18,30),(32,24))
    else:
        left=cubic((22,46),(16,60),(23,76),(36,78))
        end=cubic((36,78),(83,98),(107,76),(100,58))
        right=cubic((100,58),(99,45),(92,34),(82,28))
        proximal=cubic((82,28),(61,6),(33,12),(22,46))
    path(img,(proximal+left,right),end,colors,40,False)
    d=ImageDraw.Draw(img)
    d.line(points(left[11:]+end+right[:19]),fill='#21120d',width=S*2)
    png(img,id)

box=(181,501,125,137)
img=canvas(box)
left=cubic((31,59),(20,81),(24,104),(43,115))
end=cubic((43,115),(77,134),(110,115),(104,86))
right=cubic((104,86),(109,67),(94,53),(79,51))
cap=cubic((79,51),(58,41),(40,45),(31,59))
path(img,(cap+left,right),end,FAR,44,False)
d=ImageDraw.Draw(img)
d.line(points(left[19:]+end+right[:18]), fill='#21120d', width=S*2)
for i in range(3):
    d.line(points(cubic((42+i*12,98),(46+i*12,104),(51+i*12,107),(56+i*12,108))),fill='#291710',width=S*2)
png(img,'fist_back')

# Reuse the upper facial features and paint an overlapping lower jaw behind the muzzle.
box=(555,0,303,325)
head=original('head',box)
m=Image.new('L',head.size,255)
ImageDraw.Draw(m).polygon(points([(116,260),(151,249),(223,255),(244,270),(245,325),(112,325)]),fill=0)
head.putalpha(Image.composite(head.getchannel('A'),Image.new('L',head.size),m))
png(head,'headUpper')
box=(657,211,159,116)
img=canvas(box)
jaw_top=cubic((29,23),(49,36),(97,46),(133,38))
jaw_tip=cubic((133,38),(135,66),(106,105),(82,105))
jaw_low=cubic((82,105),(54,93),(39,77),(22,63))
jaw_hinge=cubic((22,63),(-8,44),(3,15),(29,23))
path(img,(jaw_hinge+jaw_top,jaw_low),jaw_tip,FUR,45,False)
d=ImageDraw.Draw(img)
d.line(points(jaw_tip+jaw_low), fill='#21100c', width=S*3)
d.line(points(jaw_top[10:]),fill='#240e0b',width=S*7)
for i in range(6):
    x=61+10*i
    d.polygon(points([(x,43),(x+6,45),(x+5,52)]),fill='#bc9a72')
png(img,'jaw')

box=(503,150,244,231)
img=canvas(box)
left=cubic((26,119),(32,77),(134,46),(164,46))
cap=cubic((164,46),(224,44),(231,118),(198,140))
right=cubic((198,140),(147,195),(70,195),(29,177))
base=cubic((29,177),(-4,159),(5,132),(26,119))
path(img,(base+left,right),cap,FUR,48,False)
png(img,'neck')

# Mane follows independently. Locks are painted with rooted ends under the chest edge.
box=(381,0,246,200)
img=canvas(box)
d=ImageDraw.Draw(img)
rng=random.Random(21)
for i in range(51):
    x=24+i*4
    y=101+(x-163)**2/210
    tip=(x+rng.randrange(-10,11),y-rng.randrange(35,100))
    d.polygon(points([(x-7,y+29),tip,(x+8,y+23),(x+12,y+55)]),fill=rng.choice(FUR))
png(img,'mane')

box=(150,0,505,695)
img=canvas(box)
# Rounded lumbar end stays covered by the pelvic mass at the chest pivot.
left=cubic((83,498),(135,489),(255,493),(345,524))
cap=cubic((345,524),(366,579),(342,673),(251,673))
right=cubic((251,673),(133,674),(76,643),(72,587))
upper=cubic((72,587),(60,550),(61,515),(83,498))
path(img,(upper+left,right),cap,FUR,49,False)
chest = original('torso', box)
# The original exposed wisps are replaced by the independently animated mane.
alpha = Image.new('L', chest.size)
ImageDraw.Draw(alpha).polygon(points([(0,418),(61,257),(137,175),(226,70),(320,26),(403,27),(473,73),(505,130),(505,695),(0,695)]), fill=255)
chest.putalpha(ImageChops.multiply(chest.getchannel('A'), alpha.filter(ImageFilter.GaussianBlur(2*S))))
img.alpha_composite(chest)
png(img,'chest')

for name, box, paths, texture in [
    ('tailBase',(61,474,160,214),[
        [(103,28),(111,12),(153,8),(150,37)],
        [(150,37),(150,64),(67,114),(66,159)],
        [(66,159),(65,194),(21,198),(19,166)],
        [(19,166),(17,101),(51,76),(103,28)],
    ],[(0,0),(160,0),(160,214),(69,214),(69,160),(0,160)]),
    ('tailMid',(13,587,140,211),[
        [(55,42),(70,5),(125,10),(118,50)],
        [(118,50),(116,101),(84,119),(75,165)],
        [(75,165),(67,209),(15,199),(16,166)],
        [(16,166),(14,105),(34,86),(55,42)],
    ],[(0,49),(140,49),(140,171),(0,171)]),
    ('tailTip',(0,697,106,171),[
        [(21,57),(15,4),(74,2),(78,50)],
        [(78,50),(80,83),(64,117),(61,135)],
        [(61,135),(48,164),(22,168),(12,137)],
        [(12,137),(0,113),(20,89),(21,57)],
    ],[(0,47),(106,47),(106,171),(0,171)]),
]:
    img=canvas(box)
    upper,left,lower,right=map(lambda ps:cubic(*ps),paths)
    path(img,(upper+left,right),lower,FAR,63,False)
    textured(img,'tail',box,texture,.84,feather=9)
    if name == 'tailTip':
        tip = original('tail', box)
        tip_clean = Image.new('L', tip.size)
        ImageDraw.Draw(tip_clean).rectangle((0, 70*S, tip.width, tip.height), fill=255)
        tip.putalpha(ImageChops.multiply(tip.getchannel('A'), tip_clean.filter(ImageFilter.GaussianBlur(8*S))))
        img.alpha_composite(tip)
    png(img,name)
