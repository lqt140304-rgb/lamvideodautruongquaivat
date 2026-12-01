# Joint-first limbs: every segment is drawn as a COMPLETE tapered ribbon with a round ball end sitting on the joint pivot,
# so when the lower segment rotates its ball end stays inside the upper segment's ball end: no seam, no gap (like a real cut-out puppet).
import math, sys
from geo import ribbon, catmull
from mino_svg import furry, shade, hoof, DARK, MID, LIGHT, HI, RIM
from base import defs2
sd=(300,0,1000,941)
def seg(a,b,wa,wb,angle,seed,tone=1.0,bend=0.0,length=16,extra=""):
    mx,my=(a[0]+b[0])/2,(a[1]+b[1])/2; dx,dy=b[0]-a[0],b[1]-a[1]; l=math.hypot(dx,dy) or 1
    mid=(mx-dy/l*bend, my+dx/l*bend)
    c=catmull([a,mid,b],16); rb=ribbon(c,[wa+(wb-wa)*i/(len(c)-1) for i in range(len(c))],cap_end="round",cap_start="round")
    import re
    nums=[float(x) for x in re.findall(r"-?\d+\.?\d*",rb["fill"])]
    poly=list(zip(nums[0::2],nums[1::2]))
    # 3 rows of caps closing the ends fully (ribbon caps already round)
    o=furry(poly,angle,tone=tone,seed=seed,shade_dir=sd,length=length,extra=extra)
    # form lines: dark crease on the lower edge, light streak on the upper edge
    Lp=" L".join(f"{x:.0f} {y:.0f}" for x,y in rb["L"][4:-4]); Rp=" L".join(f"{x:.0f} {y:.0f}" for x,y in rb["R"][4:-4])
    o+=f'<path d="M{Rp}" fill="none" stroke="#1a0a05" stroke-width="{wa*0.22:.0f}" opacity=".35" style="filter:blur(5px)"/><path d="M{Lp}" fill="none" stroke="#ffb878" stroke-width="{wa*0.07:.0f}" opacity=".35" style="filter:blur(2px)"/>'
    o+=f'<path d="M{" L".join(f"{x:.0f} {y:.0f}" for x,y in poly[:len(rb["L"])+11]+[])}  M{" L".join(f"{x:.0f} {y:.0f}" for x,y in poly[len(rb["L"])+11:len(rb["L"])+11+len(rb["R"])])}" fill="none" stroke="#1a0a05" stroke-width="2.6" stroke-linejoin="round" opacity=".9"/>'
    return o,rb
def bracer(a,b,w):
    dx,dy=b[0]-a[0],b[1]-a[1]; l=math.hypot(dx,dy); ux,uy=dx/l,dy/l; nx,ny=-uy,ux
    p=lambda t,s:(a[0]+ux*l*t+nx*w*s, a[1]+uy*l*t+ny*w*s)
    pts=[p(0.38,-1),p(0.78,-1),p(0.78,1),p(0.38,1)]
    d="M"+" L".join(f"{x:.0f} {y:.0f}" for x,y in pts)+"Z"
    mid=" ".join(f"M{p(0.38,s)[0]:.0f} {p(0.38,s)[1]:.0f}" for s in (0,))
    bands="".join(f'<path d="M{p(t,-1)[0]:.0f} {p(t,-1)[1]:.0f} L{p(t,1)[0]:.0f} {p(t,1)[1]:.0f}" stroke="#7a5418" stroke-width="3"/>' for t in (0.5,0.62))
    shine=f'<path d="M{p(0.4,-0.7)[0]:.0f} {p(0.4,-0.7)[1]:.0f} L{p(0.76,-0.7)[0]:.0f} {p(0.76,-0.7)[1]:.0f}" stroke="#fff2b8" stroke-width="3" opacity=".8"/>'
    return f'<path d="{d}" fill="#c8963a" stroke="#120a06" stroke-width="3.6" stroke-linejoin="round"/>{bands}{shine}'
def build(path):
    G=[]
    # ---- far leg, back arm (darker), near leg, near arm; each: upper then lower
    far=[(905,590),(958,722),(905,845)]; near=[(560,575),(478,705),(452,850)]
    G.append(("leg_far_up",)+seg(far[0],far[1],148,104,85,11,tone=.72,bend=-8))
    G.append(("leg_far_lo",)+seg(far[1],far[2],92,62,95,12,tone=.72,bend=6))
    G.append(("leg_near_up",)+seg(near[0],near[1],176,112,125,21,bend=10))
    G.append(("leg_near_lo",)+seg(near[1],near[2],94,66,95,22,bend=-6))
    ab=[(528,258),(535,420),(525,545)]; an=[(850,300),(1000,345),(1100,405)]
    G.append(("arm_back_up",)+seg(ab[0],ab[1],132,104,100,41))
    G.append(("arm_back_lo",)+seg(ab[1],ab[2],100,86,105,42))
    G.append(("arm_near_up",)+seg(an[0],an[1],124,98,60,61,bend=-8))
    G.append(("arm_near_lo",)+seg(an[1],an[2],96,84,10,62,bend=6))
    out=[]
    for gid,svg,rb in G:
        extra=""
        if gid=="arm_near_lo": extra=bracer(an[1],an[2],50)
        if gid=="arm_back_lo": extra=bracer(ab[1],ab[2],46)
        if gid.endswith("leg_near_lo") or gid=="leg_near_lo": extra=hoof(430,872)
        if gid=="leg_far_lo": extra=hoof(905,858,.8)
        out.append(f'<g id="{gid}">{svg}{extra}</g>')
    defs=defs2()+f'<defs><linearGradient id="rim" gradientUnits="userSpaceOnUse" x1="300" y1="100" x2="1100" y2="900"><stop offset="0" stop-color="{RIM}" stop-opacity=".95"/><stop offset=".42" stop-color="{RIM}" stop-opacity="0"/></linearGradient><filter id="b4" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="4"/></filter></defs>'
    open(path,"w",encoding="utf-8").write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="300 0 1050 941" width="1050" height="941">{defs}{"".join(out)}</svg>')
build("sprites/mino/limbs-nobg.svg"); print("ok")
