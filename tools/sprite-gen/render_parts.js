// Ve tung svg ra PNG trong suot o 2x, cat theo bbox alpha, thu nho 75% (=> 1.5 px / don vi ban ve), ghi parts-front.json (x,y,w,h theo don vi ban ve).
const {chromium}=require('/opt/node22/lib/node_modules/playwright');
const fs=require('fs'); const {execFileSync}=require('child_process');
const J=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));
(async()=>{
 const b=await chromium.launch(); const DS=2;
 const p=await b.newPage({viewport:{width:J.W,height:J.H},deviceScaleFactor:DS});
 const meta={};
 for(const [n,f] of J.jobs){
   const svg=fs.readFileSync(f,'utf8');
   await p.setContent('<html><body style="margin:0;background:transparent">'+svg+'</body></html>');
   const tmp=`${J.out}/front_${n}.png`;
   await p.screenshot({path:tmp,omitBackground:true});
   const bb=execFileSync('python3',['-c',`
from PIL import Image
im=Image.open('${tmp}').convert('RGBA'); a=im.split()[3].point(lambda v:255 if v>6 else 0); bb=a.getbbox()
if bb is None: print('0 0 1 1')
else:
    x0,y0,x1,y1=bb; x0=max(0,x0-2);y0=max(0,y0-2);x1=min(im.width,x1+2);y1=min(im.height,y1+2)
    c=im.crop((x0,y0,x1,y1)); c=c.resize((max(1,round(c.width*0.75)),max(1,round(c.height*0.75))),Image.LANCZOS); c.save('${tmp}',optimize=True); print(x0,y0,x1-x0,y1-y0)
`]).toString().trim().split(' ').map(Number);
   meta['front_'+n]=[+(bb[0]/DS).toFixed(2),+(bb[1]/DS).toFixed(2),+(bb[2]/DS).toFixed(2),+(bb[3]/DS).toFixed(2)];
 }
 fs.writeFileSync(`${J.out}/parts-front.json`,JSON.stringify(meta));
 await b.close(); console.log(Object.keys(meta).length,'parts');
})();
