# Tach ban ve chinh dien Nguu Ma Vuong thanh cac manh PNG (khop cau) cho NguuFrontRig.tsx.
# Dung lai ma ve cua svg-nguu/src/bk_front.py (copy, KHONG sua file goc), bao tung phan bang <g> rieng -> ghep thanh manh.
# Mat cat khop: manh tren cat phang tai tam khop + DIA TRON (ban kinh = nua be rong chi); manh duoi = phan duoi + dia tron o khop. Khong ve bong do tung chi.
# Chay: python3 split_front.py   (can playwright qua node; render_parts.js)
import sys, os, json, subprocess, random, math
sys.path.insert(0,'/home/user/kich-ban/svg-nguu/src')
import bk
from bk import *
K=3.4; X0=340
def Y(y): return y if y<=120 else 120+(y-120)*1.14
def mp(pts): return [((x-X0)*K,Y(y)*K) for x,y in pts]
def mir(pts): return [(1130-x,y) for x,y in pts]
def pt(x,y): return ((x-X0)*K,Y(y)*K)
def ragged(pts,depth=26,seed=3,steps=5):
    R=random.Random(seed); out=[]
    for i in range(len(pts)):
        p=pts[i]; q=pts[(i+1)%len(pts)]; out.append(p)
        for k in range(1,steps):
            t=k/steps; x=p[0]+(q[0]-p[0])*t; y=p[1]+(q[1]-p[1])*t
            out.append((x+R.uniform(-depth,depth)*0.4,y+R.uniform(-depth,depth)))
    return out
def Fur(pts,angle,seed,**kw):
    return furry(mp(pts),angle,seed=seed,length=kw.pop("length",10)*K/3.4*1.6,**kw)
def Gold(pts,**kw):
    return gold(mp(pts),**kw)
def Lion(cx,cy,r,ring=False):
    x,y=pt(cx,cy); return lion(x,y,r*K,ring)
S={}   # id -> svg
def build():
    Wd,Hd=int(460*K),int(Y(505)*K)
    # ---- cape
    capeL=[(472,112),(432,132),(402,200),(394,300),(374,382),(354,440),(382,424),(398,474),(426,442),(442,482),(472,452),(492,384),(492,250)]
    for side,pts in (("L",capeL),("R",mir(capeL))):
        rp=ragged(pts,22,5 if side=="L" else 8,4)
        S['cape'+side]=f'<g filter="url(#cloth)"><path d="{D(mp(rp))}" fill="url(#capeg2)" stroke="#2a0606" stroke-width="4"/></g>'
    panel=[(522,330),(610,330),(622,400),(602,476),(566,458),(530,476),(510,400)]
    S['capePanel']=f'<g filter="url(#cloth)"><path d="{D(mp(ragged(panel,16,4,4)))}" fill="url(#capeg2)" stroke="#2a0606" stroke-width="4"/></g>'
    # ---- legs (khong bong do)
    lp=[(478,330),(532,326),(536,372),(528,430),(524,480),(450,482),(446,430),(460,372)]
    S['legL_fur']=Fur(lp,95,11); S['legR_fur']=Fur(mir(lp),95,12)
    gr=[(456,372),(526,368),(530,420),(520,472),(458,472),(452,420)]
    S['greaveL']=Gold(gr,shadow=False)+Lion(488,398,19)
    S['greaveR']=Gold(mir(gr),shadow=False)+Lion(642,398,19)
    hoof=[(430,470),(530,470),(540,490),(424,497)]
    S['hoofL']=furry(mp(hoof),95,seed=14,length=9*K/3,rim=False,tone=.6)
    S['hoofR']=furry(mp(mir(hoof)),95,seed=15,length=9*K/3,rim=False,tone=.6)
    # pelvis: long ao sau vay giap (de khong ho khi than nghieng / chan giang)
    S['pelvis']=Fur([(486,258),(644,258),(660,330),(650,352),(480,352),(470,330)],90,31,length=10)
    # ---- than + tay (long)
    S['torso_fur']=Fur([(470,130),(660,130),(682,210),(640,262),(490,262),(448,210)],90,21,length=11)
    uarm=[(418,150),(470,150),(476,214),(462,262),(424,264),(410,212)]
    S['uarmL_fur']=Fur(uarm,95,22); S['uarmR_fur']=Fur(mir(uarm),95,23)
    fore=[(402,274),(450,272),(446,312),(432,338),(408,338),(396,308)]
    S['foreL_fur']=Fur(fore,95,24,length=9); S['foreR_fur']=Fur(mir(fore),95,25,length=9)
    for nm,xs in (('L',[400,413,426]),('R',[1130-433,1130-420,1130-407])):
        S['foreL_fur' if nm=='L' else 'foreR_fur']+=''.join(f'<path d="{D(mp([(x,298),(x+7,298),(x+7,324),(x,324)]))}" fill="none" stroke="#0a0a0c" stroke-width="2.4" opacity=".6"/>' for x in xs)
    # ---- vay giap: fauld, tam giua, day luc lac
    o=''
    fauld=[(456,256),(524,250),(528,330),(504,344),(460,334),(448,300)]
    o+=Gold(fauld,pat="gscale")+Gold(mir(fauld),pat="gscale")
    o+=Gold([(526,252),(606,252),(616,330),(592,382),(566,400),(540,382),(516,330)],pat="gscale")
    o+=Gold([(552,300),(580,300),(584,350),(566,380),(548,350)],pat="scrl")
    for x1,y1,x2,y2 in [(520,255,520,340),(540,255,538,360),(592,255,594,360),(612,255,610,340)]:
        a=pt(x1,y1); b=pt(x2,y2)
        o+=f'<path d="M{a[0]:.0f} {a[1]:.0f} Q {(a[0]+b[0])/2-6:.0f} {(a[1]+b[1])/2:.0f} {b[0]:.0f} {b[1]:.0f}" fill="none" stroke="{RED}" stroke-width="{3.6*K}" stroke-linecap="round"/><path d="M{b[0]-5*K:.0f} {b[1]:.0f} l {5*K:.0f} {16*K:.0f} l {5*K:.0f} -{16*K:.0f} Z" fill="{RED}" stroke="#2a0606" stroke-width="2.6"/>'
    S['skirt']=o
    # ---- nguc
    o=Gold([(518,94),(612,94),(630,124),(500,124)],pat="scrl")
    o+=Gold([(510,118),(620,118),(632,166),(606,222),(524,222),(498,166)],pat="gscale")
    o+=Lion(565,170,27)+f'<circle cx="{pt(565,193)[0]:.0f}" cy="{pt(565,193)[1]:.0f}" r="{7*K}" fill="#c8202a" stroke="#1c1004" stroke-width="3"/>'
    o+=f'<path d="{D(mp([(498,236),(632,236),(636,254),(494,254)]))}" fill="{RED}" stroke="#2a0606" stroke-width="3"/>'
    o+=Lion(565,236,20,True)
    S['chest']=o
    # ---- vai (gai + giap vai + mat su tu), khuyu (gai + giap), co tay
    sp=[(412,110,-18,-30),(444,98,-6,-34),(478,96,8,-30),(398,138,-34,-8)]
    PL=[(404,124),(444,100),(498,104),(504,140),(490,168),(444,172),(410,158)]
    el=[(396,226),(444,220),(460,268),(406,278),(392,256)]
    br=[(398,284),(450,280),(454,306),(400,312)]
    for side,nm in ((0,'L'),(1,'R')):
        o=''
        for x,y,dx,dy in sp:
            pts=[(x,y),(x+dx,y+dy),(x+14,y+6)]
            if side: pts=mir(pts)
            o+=f'<path d="{D(mp(pts))}" fill="url(#gold)" stroke="#1c1004" stroke-width="3" stroke-linejoin="round"/>'
        pl=PL if not side else mir(PL)
        o+=Gold(pl,pat="gscale",shadow=False)+Lion(452 if not side else 678,136,20)
        S['paul'+nm]=o
        e=el if not side else mir(el)
        sk=[(398,214),(388,184),(412,212)]
        o=f'<path d="{D(mp(sk if not side else mir(sk)))}" fill="url(#gold)" stroke="#1c1004" stroke-width="3"/>'
        o+=Gold(e,pat="gscale",shadow=False)
        S['elbow'+nm]=o
        S['bracer'+nm]=Gold(br if not side else mir(br),pat="scrl",shadow=False)
        # nam dam (moi): co tay giap + nam long
        fist=[(404,336),(444,336),(452,360),(440,382),(412,382),(398,360)]
        cuff=[(400,330),(448,330),(450,346),(398,346)]
        fm=fist if not side else mir(fist); cm=cuff if not side else mir(cuff)
        fo=Fur(fm,95,41+side,length=8,tone=1.1)
        # khop ngon tay
        fx=[418,426,434] if not side else [1130-434,1130-426,1130-418]
        fo+=''.join(f'<path d="M{pt(x,350)[0]:.0f} {pt(x,350)[1]:.0f} q {2*K:.0f} {10*K:.0f} 0 {20*K:.0f}" fill="none" stroke="#0a0a0c" stroke-width="3" opacity=".75"/>' for x in fx)
        fo+=Gold(cm,pat="scrl",shadow=False)
        S['fist'+nm]=fo
    # ---- dau
    R=random.Random(7); mane=""
    for i in range(46):
        x0=R.uniform(520,610); y0=R.uniform(34,100); sgn=-1 if x0<565 else 1
        L=R.uniform(18,40); a=R.uniform(0.2,0.9)
        p0=pt(x0,y0); p1=pt(x0+sgn*L,y0+L*a)
        mane+=f'<path d="M{p0[0]:.0f} {p0[1]:.0f} Q {(p0[0]+p1[0])/2+sgn*20:.0f} {(p0[1]+p1[1])/2-18:.0f} {p1[0]:.0f} {p1[1]:.0f}" fill="none" stroke="{"#0a0a0c" if i%3 else "#3a3a42"}" stroke-width="{R.uniform(1.6,3.6):.1f}" stroke-linecap="round" opacity=".9"/>'
    o=mane
    SK=[(524,34),(565,22),(606,34),(620,72),(612,102),(588,120),(565,124),(542,120),(518,102),(510,72)]
    o+=furry(mp(SK),90,seed=51,length=9*K/3,dens=1.6)
    for sgn,cx in ((-1,512),(1,618)):
        p=[(cx,62),(cx+sgn*26,46),(cx+sgn*30,66),(cx+sgn*6,78)]
        o+=f'<path d="{D(mp(p))}" fill="#1a1a1e" stroke="#0a0a0c" stroke-width="3.4" stroke-linejoin="round"/><path d="{D(mp([(cx+sgn*3,64),(cx+sgn*22,52),(cx+sgn*24,64),(cx+sgn*6,72)]))}" fill="#7a2a2a" opacity=".6"/>'
    mz=[(540,74),(590,74),(600,100),(584,120),(546,120),(530,100)]
    o+=furry(mp(mz),90,seed=52,length=7*K/3,tone=1.15,rim=False)
    o+=f'<path d="{D(mp([(546,98),(584,98),(580,116),(550,116)]))}" fill="#7a1608" stroke="#0a0a0c" stroke-width="3"/>'+''.join(f'<path d="{D(mp([(x,98),(x+4,98),(x+2,98+h)]))}" fill="#fff6dc" stroke="#0a0a0c" stroke-width="1.8"/>' for x,h in ((549,9),(556,6),(570,6),(577,9)))
    o+=''.join(f'<ellipse cx="{pt(x,86)[0]:.0f}" cy="{pt(x,86)[1]:.0f}" rx="{5*K}" ry="{3.4*K}" fill="#0a0a0c"/>' for x in (557,573))
    rg=pt(565,92); o+=f'<circle cx="{rg[0]:.0f}" cy="{rg[1]+8*K:.0f}" r="{8*K}" fill="none" stroke="#5a3a0c" stroke-width="{4.4*K}"/><circle cx="{rg[0]:.0f}" cy="{rg[1]+8*K:.0f}" r="{8*K}" fill="none" stroke="#e8c868" stroke-width="{2.8*K}"/>'
    for sgn,cx in ((-1,546),(1,584)):
        e=pt(cx,60)
        o+=f'<path d="{D(mp([(cx-14,50),(cx+14,56),(cx+10,64),(cx-14,58)] if sgn<0 else [(cx+14,50),(cx-14,56),(cx-10,64),(cx+14,58)]))}" fill="#0a0a0c"/><ellipse cx="{e[0]:.0f}" cy="{e[1]+1:.0f}" rx="{8*K/1.4:.0f}" ry="{4.2*K/1.4:.0f}" fill="#ff3a1c"/><ellipse cx="{e[0]:.0f}" cy="{e[1]+1:.0f}" rx="{2*K/1.4:.0f}" ry="{4*K/1.4:.0f}" fill="#1a0000"/><circle cx="{e[0]:.0f}" cy="{e[1]:.0f}" r="{14*K/1.4:.0f}" fill="#ff3a1c" opacity=".4" filter="url(#b6)"/>'
    o+=fur_strokes(mp([(540,118),(590,118),(584,150),(565,160),(546,150)]),80,90,16,40,[("#0a0a0c",.85),("#3a3a42",.6)],seed=61,width=2.6)
    hornL=[(530,54),(490,60),(454,52),(444,32),(478,16),(502,14)]
    for side in (0,1):
        pts=hornL if not side else mir(hornL)
        rb=ribbon(catmull(mp(pts),10),[26*K,24*K,20*K,14*K,8*K,2*K],cap_end="round")
        c=cid(); o+=f'<defs><clipPath id="{c}"><path d="{rb["fill"]}"/></clipPath></defs><path d="{rb["fill"]}" fill="#1a1612"/><g clip-path="url(#{c})"><path d="{rb["fill"]}" fill="url(#gscale)" opacity=".4"/><path d="M{P(rb["L"])}" fill="none" stroke="#a89a78" stroke-width="{3*K}" stroke-opacity=".6" filter="url(#b3)"/></g><path d="{rb["edge"]}" fill="none" stroke="#000" stroke-width="3.4"/>'
        n=len(rb["c"]); k=int(n*0.3); sub=ribbon(rb["c"][:k],rb["w"][:k],cap_end="flat")
        o+=f'<path d="{sub["fill"]}" fill="url(#gold)" stroke="#1c1004" stroke-width="3"/><path d="{sub["fill"]}" fill="url(#scrl)" opacity=".7"/>'
    S['head']=o
    d=defs().replace("</defs>",'<linearGradient id="capeg2" gradientUnits="userSpaceOnUse" x1="0" y1="300" x2="0" y2="1700"><stop offset="0" stop-color="#b3221c"/><stop offset=".7" stop-color="#7a1210"/><stop offset="1" stop-color="#3e0808"/></linearGradient></defs>')
    return Wd,Hd,d
Wd,Hd,DEFS=build()
# ---- khop (toa do ban ve) ----
HIP=(490,336); KNEE=(489,398); ANK=(486,470)
SH=(445,148); ELB=(433,268); WR=(423,336)
R_KNEE=40; R_ANK=37; R_ELB=34; R_WR=30
def disk(c,r): p=pt(*c); return ('c',p[0],p[1],r*K)
def rect(x0,y0,x1,y1): return ('r',x0,y0,x1,y1)   # toa do px (da qua pt)
def up(c,r): p=pt(*c); return [rect(-3000,-3000,3000,p[1])]+[disk(c,r)]
def band(c0,c1,r0,r1=None):
    p0=pt(*c0); p1=pt(*c1); s=[rect(-3000,p0[1],3000,p1[1])]+[disk(c0,r0)]
    if r1: s.append(disk(c1,r1))
    return s
def mirc(c): return (1130-c[0],c[1])
def shapes(spec,mirror):
    o=''
    for s in spec:
        if s[0]=='r':
            o+=f'<rect x="{s[1]}" y="{s[2]}" width="{s[3]-s[1]}" height="{s[4]-s[2]}"/>'
        else: o+=f'<circle cx="{s[1]}" cy="{s[2]}" r="{s[3]}"/>'
    return o
# manh -> [(id phan, clip hoac None)]. Doi xung: cung toa do, phan R da mirror san trong ve; khop R = mirc.
P={}
for sd in 'LR':
    m=(lambda c:c) if sd=='L' else mirc
    P['leg'+sd+'_up']=[(f'leg{sd}_fur',up(m(KNEE),R_KNEE))]
    P['leg'+sd+'_lo']=[(f'leg{sd}_fur',band(m(KNEE),m(ANK),R_KNEE,R_ANK)),(f'greave{sd}',None)]
    P['foot'+sd]=[(f'hoof{sd}',None)]
    P['arm'+sd+'_up']=[(f'uarm{sd}_fur',up(m(ELB),R_ELB))]
    P['arm'+sd+'_lo']=[(f'fore{sd}_fur',band(m(ELB),m(WR),R_ELB,R_WR)),(f'elbow{sd}',None),(f'bracer{sd}',None)]
    P['fist'+sd]=[(f'fist{sd}',None)]
    P['paul'+sd]=[(f'paul{sd}',None)]
for k in ('capeL','capeR','capePanel','pelvis','skirt','chest','head'): P[k]=[(k,None)]
P['torso']=[('torso_fur',None)]
OUT='/home/user/kich-ban/sprites-nguu-views/public-chars-nguu-views'
TMP='/tmp/claude-0/-home-user/9835cd76-712b-5f57-aa40-697277b08e67/scratchpad/ng_split'
os.makedirs(TMP,exist_ok=True)
jobs=[]
for n,secs in P.items():
    body=''
    for i,(sid,clip) in enumerate(secs):
        if clip: body+=f'<clipPath id="cp_{n}_{i}">{shapes(clip,False)}</clipPath><g clip-path="url(#cp_{n}_{i})">{S[sid]}</g>'
        else: body+=S[sid]
    svg=f'<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 {Wd} {Hd}" width="{Wd}" height="{Hd}">{DEFS}{body}</svg>'
    p=f'{TMP}/front_{n}.svg'; open(p,'w').write(svg); jobs.append((n,p))
json.dump({'jobs':jobs,'W':Wd,'H':Hd,'out':OUT},open(f'{TMP}/jobs.json','w'))
print('svg ok',len(jobs),Wd,Hd)
subprocess.check_call(['node',os.path.join(os.path.dirname(os.path.abspath(__file__)),'render_parts.js'),f'{TMP}/jobs.json'])
