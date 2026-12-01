import math, random
def inside(pt,poly):
    x,y=pt; c=False; n=len(poly)
    for i in range(n):
        x1,y1=poly[i]; x2,y2=poly[(i+1)%n]
        if (y1>y)!=(y2>y) and x<(x2-x1)*(y-y1)/(y2-y1+1e-9)+x1: c=not c
    return c
def bbox(poly):
    xs=[p[0] for p in poly]; ys=[p[1] for p in poly]; return min(xs),min(ys),max(xs),max(ys)
def fur_strokes(poly,n,angle,spread,length,colors,seed=1,width=1.6,curve=0.25,field=None):
    """colors: list of (color,opacity). Returns svg path elements, one per color. angle in degrees (direction hair points). field(x,y)->angle optional"""
    R=random.Random(seed); x0,y0,x1,y1=bbox(poly); paths=[[] for _ in colors]; k=0
    tries=0
    while k<n and tries<n*30:
        tries+=1; x=R.uniform(x0,x1); y=R.uniform(y0,y1)
        if not inside((x,y),poly): continue
        a=math.radians((field(x,y) if field else angle)+R.gauss(0,spread)); L=length*R.uniform(.6,1.4)
        ex,ey=x+math.cos(a)*L,y+math.sin(a)*L; cx,cy=x+math.cos(a)*L*.5-math.sin(a)*L*curve*R.uniform(-1,1),y+math.sin(a)*L*.5+math.cos(a)*L*curve*R.uniform(-1,1)
        paths[R.randrange(len(colors))].append(f"M{x:.0f} {y:.0f}Q{cx:.0f} {cy:.0f} {ex:.0f} {ey:.0f}"); k+=1
    out=""
    for (c,o),p in zip(colors,paths):
        if p: out+=f'<path d="{"".join(p)}" fill="none" stroke="{c}" stroke-width="{width}" stroke-linecap="round" opacity="{o}"/>'
    return out
def edge_fur(poly,n,out_angle_fn,length,color,seed=2,width=1.8,every=1):
    """spiky hair along the silhouette (for mane / outline)"""
    R=random.Random(seed); out=[]; m=len(poly)
    for i in range(0,m,every):
        for _ in range(n):
            t=R.random(); p=poly[i]; q=poly[(i+1)%m]; x=p[0]+(q[0]-p[0])*t; y=p[1]+(q[1]-p[1])*t
            a=math.radians(out_angle_fn(x,y)+R.gauss(0,18)); L=length*R.uniform(.5,1.5)
            out.append(f"M{x:.0f} {y:.0f}q{math.cos(a)*L*.5+R.gauss(0,3):.0f} {math.sin(a)*L*.5+R.gauss(0,3):.0f} {math.cos(a)*L:.0f} {math.sin(a)*L:.0f}")
    return f'<path d="{"".join(out)}" fill="none" stroke="{color}" stroke-width="{width}" stroke-linecap="round"/>'
