# Tach ban ve chinh dien / sau lung cua Minotaur thanh cac manh PNG (khop cau): tay (vai-khuyu-co tay-nam dam), chan (hong-goi-co chan-mong).
# Mat cat o khop: manh tren cat phang tai tam khop; manh duoi = phan duoi + DIA TRON (ban kinh = nua be rong chi) tai khop, ve chong len manh tren.
# Chay: python3 split_views.py   (can playwright qua node; xem render_parts.js)
import xml.etree.ElementTree as ET, json, os, subprocess, sys, re
NS='http://www.w3.org/2000/svg'; ET.register_namespace('',NS); ET.register_namespace('xlink','http://www.w3.org/1999/xlink')
SRC='svg-sheets/minotaur'
OUT='../../spike-remotion/public/chars/minotaur-views'
TMP='/tmp/mv_split'
CX2=1190  # mirror x -> 1190-x
def mx(x): return CX2-x
# ---- khop (toa do khong gian anh, viewer-left = 'L') ----
HIP=(515,560); KNEE=(480,676); ANK=(472,830)
SH=(418,240); ELB=(408,350); WR=(416,468)
R_KNEE=46; R_ANK=36; R_ELB=44; R_WR=38
def tag(e): return e.tag.split('}')[1]
def shapes(spec,mirror):
    o=''
    for s in spec:
        if s[0]=='r':
            _,x0,y0,x1,y1=s
            if mirror: x0,x1=mx(x1),mx(x0)
            o+=f'<rect x="{x0}" y="{y0}" width="{x1-x0}" height="{y1-y0}"/>'
        else:
            _,cx,cy,r=s
            if mirror: cx=mx(cx)
            o+=f'<circle cx="{cx}" cy="{cy}" r="{r}"/>'
    return o
BIG=(-2000,2000)
def up(y,disk=None):
    r=[('r',-2000,-2000,4000,y)]
    if disk: r.append(('c',)+disk)
    return r
def band(y0,y1,disk=None):
    s=[('r',-2000,y0,4000,y1)]
    if disk: s.append(('c',)+disk)
    return s
def run(view):
    tree=ET.parse(f'{SRC}/{view}-r1.svg'); root=tree.getroot()
    kids=list(root)
    defs=[k for k in kids if tag(k)=='defs'][0]
    body=[k for k in kids if tag(k)!='defs' and tag(k)!='title' and tag(k)!='rect']
    if len(body)==1 and tag(body[0])=='g' and not body[0].get('id'): body=list(body[0])   # back: bo the translate(420 0)
    byid={k.get('id'):k for k in body if k.get('id')}
    order=body
    def S(e): return ET.tostring(e,encoding='unicode')
    import copy
    def noshadow(e):
        e=copy.deepcopy(e)
        for c in list(e):
            if c.get('fill')=='#000' and c.get('filter'): e.remove(c)
        return e
    LIMB=('leg-near','leg-far','arm-near','arm-far')
    def els(*ids): return ''.join(S(noshadow(byid[i]) if i in LIMB else byid[i]) for i in ids)
    parts={}   # name -> (svgbody, clip shapes list or None, mirror)
    for side,m in (('L',False),('R',True)):
        legid='leg-near' if side=='L' else 'leg-far'
        foot=('hoof-near','fetlock-L') if side=='L' else ('hoof-far','fetlock-R')
        armid='arm-near' if side=='L' else 'arm-far'; cuf='cuff-L' if side=='L' else 'cuff-R'
        parts['leg'+side+'_up']=(els(legid),up(KNEE[1],KNEE+(R_KNEE,)),m)
        parts['leg'+side+'_lo']=(els(legid),band(KNEE[1],ANK[1]+8,KNEE+(R_KNEE,))+[('c',)+ANK+(R_ANK,)],m)
        parts['foot'+side]=(els(legid)+els(*foot),band(ANK[1]-12,3000,ANK+(R_ANK,)),m)
        parts['arm'+side+'_up']=(els(armid),up(ELB[1],ELB+(R_ELB,)),m)
        parts['arm'+side+'_lo']=(els(armid,cuf),band(ELB[1],WR[1]+6,ELB+(R_ELB,))+[('c',)+WR+(R_WR,)],m)
        parts['fist'+side]=(els(armid),band(WR[1],3000,WR+(R_WR,)),m)
    names=[i for i in ('tail','pelvis','torso','chest-fur','kilt','strap','mantle') if i in byid]
    for n in names: parts[n.replace('-','_')]=(els(n),None,False)
    if 'kilt-lappet' in byid: parts['kilt']=(els('kilt','kilt-lappet'),None,False)
    # belt (+ khoa tron) : cac phan tu sau 'belt' truoc 'head'
    bi=order.index(byid['belt']); bel=[byid['belt']]
    for e in order[bi+1:]:
        if e.get('id') in ('head','head-back'): break
        bel.append(e)
    parts['belt']=(''.join(S(e) for e in bel),None,False)
    parts['head']=(els('head' if 'head' in byid else 'head-back'),None,False)
    os.makedirs(TMP,exist_ok=True); os.makedirs(OUT,exist_ok=True)
    defsx=S(defs); vb=(330,0,530,941); SC=1.5
    jobs=[]
    for n,(b,clip,m) in parts.items():
        c=''; g1=''; g2=''
        if clip: c=f'<clipPath id="__cp">{shapes(clip,m)}</clipPath>'; g1='<g clip-path="url(#__cp)">'; g2='</g>'
        svg=f'<svg xmlns="{NS}" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="{vb[0]} {vb[1]} {vb[2]} {vb[3]}" width="{vb[2]*SC}" height="{vb[3]*SC}">{defsx}{c}{g1}{b}{g2}</svg>'
        p=f'{TMP}/{view}_{n}.svg'; open(p,'w').write(svg); jobs.append((n,p))
    json.dump({'view':view,'jobs':jobs,'vb':vb,'sc':SC,'out':OUT},open(f'{TMP}/{view}_jobs.json','w'))
    subprocess.check_call(['node',os.path.join(os.path.dirname(os.path.abspath(__file__)),'render_parts.js'),f'{TMP}/{view}_jobs.json'])
for v in (sys.argv[1:] or ['front','back']): run(v)
