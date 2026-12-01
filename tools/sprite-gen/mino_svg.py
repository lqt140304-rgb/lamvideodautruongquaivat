import math, sys
from geo import *; from fur import *; from mino_shapes import *
VB=(300,0,1050,941)
DARK="#2e140c"; MID="#7a3a22"; LIGHT="#b4552e"; HI="#d9793a"; RIM="#ff9a4a"
def area(poly):
    a=0
    for i in range(len(poly)):
        x1,y1=poly[i]; x2,y2=poly[(i+1)%len(poly)]; a+=x1*y2-x2*y1
    return abs(a)/2
def rb_poly(rb): return list(rb["L"])+list(reversed(rb["R"]))
def circ(cx,cy,r,n=24): return [(cx+r*math.cos(2*math.pi*i/n),cy+r*math.sin(2*math.pi*i/n)) for i in range(n)]
def path_of(poly): return closed_d(poly)
_c=[0]
def cid():
    _c[0]+=1; return f"cp{_c[0]}"
def furry(poly,angle,tone=1.0,dens=1.0,seed=1,field=None,spread=22,length=15,shade_dir=None,extra="",rim=True,width=1.5):
    """one furry volume: gradient body + clipped hair strokes + rim light."""
    d=path_of(poly); c=cid(); a=area(poly)
    base=f'<linearGradient id="g{c}" gradientUnits="userSpaceOnUse" x1="{shade_dir[0]}" y1="{shade_dir[1]}" x2="{shade_dir[2]}" y2="{shade_dir[3]}"><stop offset="0" stop-color="{shade(LIGHT,tone)}"/><stop offset=".5" stop-color="{shade(MID,tone)}"/><stop offset="1" stop-color="{shade(DARK,tone)}"/></linearGradient>' if shade_dir else ""
    fill=f'url(#g{c})' if shade_dir else shade(MID,tone)
    n=int(a/38*dens)
    o=f'<defs>{base}<clipPath id="{c}"><path d="{d}"/></clipPath></defs><path d="{d}" fill="{fill}"/><g clip-path="url(#{c})">'
    o+=fur_strokes(poly,n,angle,spread,length,[(shade(DARK,tone),.55),(shade(MID,tone),.55),(shade(LIGHT,tone),.5),(shade(HI,tone),.35)],seed=seed,width=width,field=field)
    o+=fur_strokes(poly,int(n*.35),angle,spread*.7,length*.8,[(shade(DARK,tone),.7),(shade(RIM,tone),.28)],seed=seed+7,width=width*.8,field=field)
    o+=extra
    if rim: o+=f'<path d="{d}" fill="none" stroke="url(#rim)" stroke-width="16" filter="url(#b4)"/>'
    o+='</g>'
    return o
def shade(hexc,t):
    r,g,b=[int(hexc[i:i+2],16) for i in (1,3,5)]; return "#%02x%02x%02x"%(min(255,int(r*t)),min(255,int(g*t)),min(255,int(b*t)))
def limb(pts,ws,**kw):
    c=catmull(pts,16); rb=ribbon(c,ws,cap_end="round",cap_start="round"); poly=rb_poly(rb)
    return furry(poly,kw.pop("angle"),**kw),rb,c
def hoof(x,y,tone=1.0,flip=1):
    p=f"M{x-50} {y-8} C {x-20} {y-14} {x+30} {y-12} {x+56} {y-4} L {x+84} {y+26} L {x-66} {y+26} Z"
    return f'<g><path d="{p}" fill="#3a2a22" stroke="#120a06" stroke-width="3"/><path d="M{x-40} {y-4} C {x} {y-10} {x+30} {y-8} {x+54} {y}" fill="none" stroke="#8a7a6a" stroke-width="4" opacity=".7"/><path d="M{x+8} {y-8} L {x+14} {y+26}" stroke="#120a06" stroke-width="3"/><path d="M{x-60} {y+20} L {x+78} {y+20}" stroke="#6a5a4a" stroke-width="3" opacity=".7"/></g>'
def ellipse_poly(cx,cy,rx,ry,rot=0,n=28):
    a=math.radians(rot); out=[]
    for i in range(n):
        t=2*math.pi*i/n; x,y=rx*math.cos(t),ry*math.sin(t); out.append((cx+x*math.cos(a)-y*math.sin(a),cy+x*math.sin(a)+y*math.cos(a)))
    return out
