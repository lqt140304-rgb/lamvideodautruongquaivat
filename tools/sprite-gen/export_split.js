const {chromium}=require('/opt/node22/lib/node_modules/playwright');
const fs=require('fs');
const S=2, VBX=300, VBW=1050, VBH=941;
// id -> [axis, cutValueInRefCoords, overlap]   (axis 'x' = vertical cut line, 'y' = horizontal cut line)
const CUTS={arm_near_a:['x',1000,28], arm_back:['y',420,28], leg_near:['y',700,28], leg_far:['y',710,28]};
(async()=>{
 const src=fs.readFileSync('sprites/mino/full-nobg.svg','utf8').replace(/(<svg[^>]*?) width="[0-9.]+" height="[0-9.]+"/,`$1 width="${VBW*S}" height="${VBH*S}"`);
 const b=await chromium.launch(); const p=await b.newPage({viewport:{width:VBW*S,height:VBH*S}});
 const meta=JSON.parse(fs.readFileSync('sprites/mino/png/parts.json'));
 fs.mkdirSync('sprites/mino/split',{recursive:true});
 const out={};
 for(const id in CUTS){
   const [axis,v,ov]=CUTS[id];
   const css=`<style>svg>g[id]{display:none} svg>g[id="${id}"]{display:inline}</style>`;
   await p.setContent('<html><body style="margin:0">'+src.replace(/(<svg[^>]*>)/,'$1'+css)+'</body></html>');
   const m=meta[id]; const pad=24;
   const X0=Math.max(0,Math.floor((m.x-VBX)*S-0)), Y0=Math.max(0,Math.floor(m.y*S));
   const W=Math.min(VBW*S-X0,Math.ceil(m.w*S)), H=Math.min(VBH*S-Y0,Math.ceil(m.h*S));
   const cut=axis==='x'?(v-VBX)*S:v*S;
   const regions={up:null,lo:null};
   if(axis==='x'){ regions.up={x:X0,y:Y0,w:Math.max(1,Math.floor(cut+ov*S/2)-X0),h:H}; regions.lo={x:Math.floor(cut-ov*S/2),y:Y0,w:X0+W-Math.floor(cut-ov*S/2),h:H}; }
   else { regions.up={x:X0,y:Y0,w:W,h:Math.max(1,Math.floor(cut+ov*S/2)-Y0)}; regions.lo={x:X0,y:Math.floor(cut-ov*S/2),w:W,h:Y0+H-Math.floor(cut-ov*S/2)}; }
   for(const k of ['up','lo']){
     const r=regions[k];
     await p.screenshot({path:`sprites/mino/split/${id}_${k}.png`,omitBackground:true,clip:{x:r.x,y:r.y,width:r.w,height:r.h}});
     out[`${id}_${k}`]={x:r.x/S+VBX-VBX, y:r.y/S, w:r.w/S, h:r.h/S}; // sheet space = ref - 300
   }
 }
 fs.writeFileSync('sprites/mino/split/parts.json',JSON.stringify(out,null,1));
 await b.close(); console.log(JSON.stringify(out));
})();
