import sharp from 'sharp';import fs from 'fs';const n=['word','ev','veloura','resume','roast','ui','d','sun'];const c=[];let i=0;
for(const f of n){const P=JSON.parse(fs.readFileSync(`src/room/shapes/${f}.json`));let hy=0;for(const p of P)for(const l of p)for(const q of l)hy=Math.max(hy,Math.abs(q[1]));const s=Math.min(400,200/hy);
 const g=P.map((p,k)=>`<path fill="hsl(${k*137%360} 65% 45%)" fill-opacity=".8" fill-rule="evenodd" d="${p.map(l=>'M'+l.map(q=>(210+q[0]*s).toFixed(1)+' '+(215-q[1]*s).toFixed(1)).join('L')+'Z').join('')}"/>`).join('');
 c.push({input:Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="420" height="430"><rect width="420" height="430" fill="#fff"/>${g}</svg>`),left:(i%4)*430+5,top:(i/4|0)*440+5});i++}
await sharp({create:{width:1725,height:885,channels:3,background:'#ccc'}}).composite(c).jpeg().toFile(process.argv[2]);
