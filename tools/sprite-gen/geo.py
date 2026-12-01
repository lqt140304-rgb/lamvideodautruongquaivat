import math
INK="#1b140e"
_uid=[0]
def uid(p="c"):
    _uid[0]+=1; return f"{p}{_uid[0]}"
def bez(p,n=48):
    x0,y0,x1,y1,x2,y2,x3,y3=p; out=[]
    for i in range(n+1):
        t=i/n; m=1-t
        out.append((m**3*x0+3*m*m*t*x1+3*m*t*t*x2+t**3*x3, m**3*y0+3*m*m*t*y1+3*m*t*t*y2+t**3*y3))
    return out
def catmull(pts,n=14):
    P=[pts[0]]+list(pts)+[pts[-1]]; out=[]
    for i in range(1,len(P)-2):
        p0,p1,p2,p3=P[i-1],P[i],P[i+1],P[i+2]
        for k in range(n):
            t=k/n; t2=t*t; t3=t2*t
            out.append(tuple(0.5*((2*p1[j])+(-p0[j]+p2[j])*t+(2*p0[j]-5*p1[j]+4*p2[j]-p3[j])*t2+(-p0[j]+3*p1[j]-3*p2[j]+p3[j])*t3) for j in (0,1)))
    out.append(pts[-1]); return out
def closed_d(pts):
    n=len(pts); d=f"M{pts[0][0]:.1f} {pts[0][1]:.1f} "
    for i in range(n):
        p0=pts[(i-1)%n]; p1=pts[i]; p2=pts[(i+1)%n]; p3=pts[(i+2)%n]
        c1=(p1[0]+(p2[0]-p0[0])/6, p1[1]+(p2[1]-p0[1])/6); c2=(p2[0]-(p3[0]-p1[0])/6, p2[1]-(p3[1]-p1[1])/6)
        d+=f"C{c1[0]:.1f} {c1[1]:.1f} {c2[0]:.1f} {c2[1]:.1f} {p2[0]:.1f} {p2[1]:.1f} "
    return d+"Z"
def widths_at(n,ws):
    out=[]
    for i in range(n):
        u=i/(n-1)*(len(ws)-1); k=min(int(u),len(ws)-2); f=u-k
        out.append(ws[k]*(1-f)+ws[k+1]*f)
    return out
def normals(c):
    out=[]
    for i in range(len(c)):
        a=c[max(0,i-1)]; b=c[min(len(c)-1,i+1)]
        dx,dy=b[0]-a[0],b[1]-a[1]; l=math.hypot(dx,dy) or 1
        out.append((-dy/l,dx/l))
    return out
def P(pts): return " ".join(f"{x:.1f} {y:.1f}" for x,y in pts)
def ribbon(c,ws,cap_end="round",cap_start="open"):
    n=len(c); w=widths_at(n,ws); N=normals(c)
    L=[(c[i][0]+N[i][0]*w[i]/2, c[i][1]+N[i][1]*w[i]/2) for i in range(n)]
    R=[(c[i][0]-N[i][0]*w[i]/2, c[i][1]-N[i][1]*w[i]/2) for i in range(n)]
    def cap(i,forward):
        cx,cy=c[i]; nx,ny=N[i]; r=w[i]/2; tx,ty=(ny,-nx) if forward else (-ny,nx)
        # tangent direction: N=(-dy,dx) -> t=(dx,dy)=(ny,-nx)
        pts=[]
        for k in range(1,12):
            a=math.pi*k/12
            # rotate from L side to R side through the tip
            px=cx+ (nx*math.cos(a)+tx*math.sin(a))*r; py=cy+(ny*math.cos(a)+ty*math.sin(a))*r
            pts.append((px,py))
        return pts
    endcap=cap(n-1,True) if cap_end=="round" else []
    startcap=[]
    if cap_start=="round":
        sc=cap(0,False); startcap=[(p) for p in reversed(sc)]
        # reversed: from R side to L side going around start
        startcap=[]
        cx,cy=c[0]; nx,ny=N[0]; r=w[0]/2; tx,ty=(-ny,nx)
        for k in range(1,12):
            a=math.pi*k/12
            startcap.append((cx+(-nx*math.cos(a)+tx*math.sin(a))*r, cy+(-ny*math.cos(a)+ty*math.sin(a))*r))
    outline=L+endcap+list(reversed(R))+startcap
    fill="M"+P(outline)+" Z"
    if cap_start=="open":
        edge="M"+P(L+endcap+list(reversed(R)))
    else:
        edge="M"+P(outline)+" Z"
    return dict(fill=fill,edge=edge,L=L,R=R,c=c,w=w,N=N)
def shade_ribbon(rb,fill,ink_w=4.5,shade="#000",shade_op=.35,side=-1,hi="#fff",hi_op=.25,pattern=None,pat_op=1,outline=True,extra="",base_blend=None):
    cid=uid("rb")
    side_pts=rb["R"] if side<0 else rb["L"]; other=rb["L"] if side<0 else rb["R"]
    mw=sum(rb["w"])/len(rb["w"])
    o=f'<clipPath id="{cid}"><path d="{rb["fill"]}"/></clipPath>'
    o+=f'<path d="{rb["fill"]}" fill="{fill}"/>'
    o+=f'<g clip-path="url(#{cid})">'
    if pattern: o+=f'<path d="{rb["fill"]}" fill="url(#{pattern})" opacity="{pat_op}"/>'
    o+=f'<path d="M{P(side_pts)}" fill="none" stroke="{shade}" stroke-width="{mw*0.55:.1f}" stroke-opacity="{shade_op}" stroke-linecap="round" filter="url(#blur6)"/>'
    o+=f'<path d="M{P(other)}" fill="none" stroke="{hi}" stroke-width="{mw*0.18:.1f}" stroke-opacity="{hi_op}" stroke-linecap="round" filter="url(#blur3)"/>'
    o+=extra
    if base_blend:
        bx,by=rb['c'][0]; r0=rb['w'][0]
        o+=f'<circle cx="{bx:.1f}" cy="{by:.1f}" r="{r0*0.75:.1f}" fill="{base_blend}" filter="url(#blur14)"/>'
    o+='</g>'
    if outline: o+=f'<path d="{rb["edge"]}" fill="none" stroke="{INK}" stroke-width="{ink_w}" stroke-linejoin="round" stroke-linecap="round"/>'
    return o
def belly(rb,side,col,rib="#1b140e",t0=0.05,t1=0.95,frac=0.46,off=0.24,step=3,op=.9):
    c,w,N=rb["c"],rb["w"],rb["N"]; n=len(c); s=1 if side>0 else -1
    a=int(t0*(n-1)); b=int(t1*(n-1))
    cc=[(c[i][0]+N[i][0]*w[i]*off*s, c[i][1]+N[i][1]*w[i]*off*s) for i in range(a,b+1)]
    ww=[w[i]*frac for i in range(a,b+1)]
    sub=ribbon(cc,ww,cap_end="round",cap_start="round")
    o=f'<path d="{sub["fill"]}" fill="{col}" opacity="{op}"/>'
    for i in range(0,len(cc),step):
        nx,ny=normals(cc)[i]; hw=ww[i]/2
        x,y=cc[i]
        o+=f'<path d="M{x+nx*hw:.1f} {y+ny*hw:.1f} L{x-nx*hw:.1f} {y-ny*hw:.1f}" stroke="{rib}" stroke-width="1.8" opacity=".45"/>'
    o+=f'<path d="{sub["edge"]}" fill="none" stroke="{rib}" stroke-width="1.6" opacity=".45"/>'
    return o
def spikes(rb,side,n,size,col,t0=.08,t1=.9,grow=0.6,lean=0.55):
    c,w,N=rb["c"],rb["w"],rb["N"]; s=1 if side>0 else -1; o=""; m=len(c)
    for k in range(n):
        t=t0+(t1-t0)*k/max(1,n-1); i=int(t*(m-1))
        x,y=c[i]; nx,ny=N[i][0]*s,N[i][1]*s; tx,ty=ny*s*-1*s, -nx*s*-1*s
        a=c[min(m-1,i+1)]; b=c[max(0,i-1)]; dx,dy=a[0]-b[0],a[1]-b[1]; l=math.hypot(dx,dy) or 1; tx,ty=dx/l,dy/l
        hw=w[i]/2*0.82; sz=size*(1-grow*t+grow*0.5)
        bx,by=x+nx*hw,y+ny*hw
        p1=(bx-tx*sz*0.5,by-ty*sz*0.5); p2=(bx+tx*sz*0.5,by+ty*sz*0.5); tip=(bx+nx*sz-tx*sz*lean,by+ny*sz-ty*sz*lean)
        o+=f'<path d="M{P([p1,tip,p2])} Z" fill="{col}" stroke="{INK}" stroke-width="2.6" stroke-linejoin="round"/>'
    return o
def end_dir(c):
    a=c[-4]; b=c[-1]; return math.degrees(math.atan2(b[1]-a[1],b[0]-a[0]))
def place_head(c,s,back=34):
    ang=end_dir(c); a=math.radians(ang); x,y=c[-1]
    return x+math.cos(a)*back*s*0.2, y+math.sin(a)*back*s*0.2, ang

def belly_side(rb):
    c,N=rb["c"],rb["N"]; i=len(c)*6//10; nx,ny=N[i]
    ex=c[-1][0]-c[-4][0]; sx=1 if ex>=0 else -1
    return 1 if (ny+0.6*nx*sx)>0 else -1
