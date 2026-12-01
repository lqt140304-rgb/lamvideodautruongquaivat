// Ve tung svg ra PNG nen trong suot, cat theo bbox alpha; ghi parts-<view>.json (x,y,w,h theo don vi svg).
const {chromium}=require('/opt/node22/lib/node_modules/playwright');
const fs=require('fs'); const {execFileSync}=require('child_process');
const J=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));
(async()=>{
 const b=await chromium.launch(); const S=J.sc; const [vx,vy,vw,vh]=J.vb;
 const p=await b.newPage({viewport:{width:Math.ceil(vw*S),height:Math.ceil(vh*S)},deviceScaleFactor:1});
 const meta={};
 for(const [n,f] of J.jobs){
   const svg=fs.readFileSync(f,'utf8');
   await p.setContent('<html><body style="margin:0;background:transparent">'+svg+'</body></html>');
   const tmp=`${J.out}/${J.view}_${n}.png`;
   await p.screenshot({path:tmp,omitBackground:true});
   const bb=execFileSync('python3',['-c',`
from PIL import Image
im=Image.open('${tmp}').convert('RGBA'); a=im.split()[3].point(lambda v:255 if v>6 else 0); bb=a.getbbox()
if bb is None: print('0 0 1 1')
else:
    x0,y0,x1,y1=bb; x0=max(0,x0-2);y0=max(0,y0-2);x1=min(im.width,x1+2);y1=min(im.height,y1+2)
    im.crop((x0,y0,x1,y1)).save('${tmp}'); print(x0,y0,x1-x0,y1-y0)
`]).toString().trim().split(' ').map(Number);
   meta[J.view+'_'+n]=[+(vx+bb[0]/S).toFixed(2),+(vy+bb[1]/S).toFixed(2),+(bb[2]/S).toFixed(2),+(bb[3]/S).toFixed(2)];
 }
 fs.writeFileSync(`${J.out}/parts-${J.view}.json`,JSON.stringify(meta));
 await b.close(); console.log(J.view,Object.keys(meta).length,'parts');
})();
