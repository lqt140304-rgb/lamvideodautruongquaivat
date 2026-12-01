const {chromium}=require('/opt/node22/lib/node_modules/playwright');
const fs=require('fs');
const [,, svgPath, outDir, vbx, vby, vbw, vbh, scale, ...ids]=process.argv;
(async()=>{
 const b=await chromium.launch(); const S=+scale;
 let src=fs.readFileSync(svgPath,'utf8').replace(/(<svg[^>]*?) width="[0-9.]+" height="[0-9.]+"/,`$1 width="${Math.round(+vbw*S)}" height="${Math.round(+vbh*S)}"`);
 fs.mkdirSync(outDir,{recursive:true});
 const meta={};
 const p=await b.newPage({viewport:{width:Math.round(+vbw*S),height:Math.round(+vbh*S)},deviceScaleFactor:1});
 for(const id of ids){
   const css=`<style>svg>g[id]{display:none} svg>g[id="${id}"]{display:inline}</style>`;
   const html='<html><body style="margin:0;background:transparent">'+src.replace(/(<svg[^>]*>)/,'$1'+css)+'</body></html>';
   await p.setContent(html);
   // measure bbox of the visible group
   const bb=await p.evaluate((id)=>{const g=document.querySelector('svg>g[id="'+id+'"]');const r=g.getBoundingClientRect();return [r.x,r.y,r.width,r.height]},id);
   const pad=24; const x=Math.max(0,Math.floor(bb[0]-pad)), y=Math.max(0,Math.floor(bb[1]-pad));
   const w=Math.min(Math.round(+vbw*S)-x,Math.ceil(bb[2]+pad*2)), h=Math.min(Math.round(+vbh*S)-y,Math.ceil(bb[3]+pad*2));
   await p.screenshot({path:`${outDir}/${id}.png`,omitBackground:true,clip:{x,y,width:w,height:h}});
   meta[id]={x:x/S+ +vbx, y:y/S+ +vby, w:w/S, h:h/S};
 }
 fs.writeFileSync(outDir+'/parts.json',JSON.stringify(meta,null,1));
 await b.close(); console.log(Object.keys(meta).length,'parts');
})();
