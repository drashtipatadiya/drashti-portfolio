// Traces a black-on-white mark into K overlapping vector pieces (geodesic Voronoi over the ink).
// usage: node trace.mjs in.png out.json K width [seed]
import sharp from 'sharp';import fs from 'fs';
const [,,inp,out,K0,W0,seed0]=process.argv;const EPS=.45,K=+K0,W=+W0||700;
const img=sharp(inp).flatten({background:'#fff'}).greyscale().resize({width:W});
const {data,info}=await img.raw().toBuffer({resolveWithObject:true});const w=info.width,h=info.height;
const val=new Float32Array(w*h);for(let i=0;i<w*h;i++)val[i]=1-data[i*info.channels]/255;
const ink=i=>val[i]>.5;
// farthest point sampling by geodesic BFS
const D=new Float32Array(w*h).fill(1e9),L=new Int16Array(w*h).fill(-1);
const nb=[[1,0,1],[-1,0,1],[0,1,1],[0,-1,1],[1,1,1.414],[1,-1,1.414],[-1,1,1.414],[-1,-1,1.414]];
function spread(src,label){ // Dijkstra-ish with buckets
  let q=[src];D[src]=0;L[src]=label;let head=0;const buckets=new Map();buckets.set(0,[src]);let d=0,maxD=0;
  while(buckets.size){while(!buckets.has(d)){d++;if(d>5000)return}const arr=buckets.get(d);buckets.delete(d);
    for(const i of arr){if(Math.round(D[i])!==d||L[i]!==label)continue;const x=i%w,y=(i/w)|0;for(const[a,b,c]of nb){const X=x+a,Y=y+b;if(X<0||Y<0||X>=w||Y>=h)continue;const j=Y*w+X;if(!ink(j))continue;const nd=D[i]+c;if(nd<D[j]-1e-3){D[j]=nd;L[j]=label;const k=Math.round(nd);if(!buckets.has(k))buckets.set(k,[]);buckets.get(k).push(j)}}}}
}
let first=-1;for(let i=0;i<w*h;i++)if(ink(i)){first=i;break}
spread(first,0);
// islands (dot on the i) keep D=1e9 so they are picked next
let far=()=>{let b=-1,bd=-1;for(let i=0;i<w*h;i++)if(ink(i)&&D[i]>bd){bd=D[i];b=i}return b};
for(let k=1;k<K;k++)spread(far(),k);
// contour each label with a 1.6px overlap, on a blurred field for smooth edges
function contour(field,iso=.5){ // marching squares -> closed loops
  const segs=new Map();const key=(x,y)=>x.toFixed(3)+','+y.toFixed(3);const add=(a,b)=>{const k=key(...a);if(!segs.has(k))segs.set(k,[]);segs.get(k).push(b)};
  const g=(x,y)=>x<0||y<0||x>=w||y>=h?0:field[y*w+x];const t=(a,b)=>(iso-a)/(b-a);
  for(let y=-1;y<h;y++)for(let x=-1;x<w;x++){const a=g(x,y),b=g(x+1,y),c=g(x+1,y+1),d=g(x,y+1);const n=(a>iso)|(b>iso)<<1|(c>iso)<<2|(d>iso)<<3;if(!n||n===15)continue;
    const T=()=>[x+t(a,b),y],R=()=>[x+1,y+t(b,c)],B=()=>[x+t(d,c),y+1],Lf=()=>[x,y+t(a,d)];
    const E={1:[[Lf,T]],2:[[T,R]],3:[[Lf,R]],4:[[R,B]],5:[[Lf,T],[R,B]],6:[[T,B]],7:[[Lf,B]],8:[[B,Lf]],9:[[B,T]],10:[[T,R],[B,Lf]],11:[[B,R]],12:[[R,Lf]],13:[[R,T]],14:[[T,Lf]]}[n];
    for(const[p,q]of E)add(p(),q())}
  const loops=[];while(segs.size){const k0=segs.keys().next().value;let k=k0;const loop=[];while(segs.has(k)){const arr=segs.get(k);const q=arr.pop();if(!arr.length)segs.delete(k);loop.push(q);k=key(...q);if(k===k0)break}if(loop.length>12)loops.push(loop)}
  return loops}
function rdp(p,e){if(p.length<3)return p;let m=0,ix=0;const[a,b]=[p[0],p[p.length-1]];const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1e-9;for(let i=1;i<p.length-1;i++){const d=Math.abs(dy*p[i][0]-dx*p[i][1]+b[0]*a[1]-b[1]*a[0])/l;if(d>m){m=d;ix=i}}if(m<e)return[a,b];return[...rdp(p.slice(0,ix+1),e).slice(0,-1),...rdp(p.slice(ix),e)]}
const area=p=>{let s=0;for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length];s+=a[0]*b[1]-b[0]*a[1]}return s/2};
const pieces=[];
// Soft ownership of every pixel, so cuts are clean curves instead of pixel stairs. o = how far neighbours overlap (px)
const SIG=+process.env.CUT||w/130,r=Math.ceil(SIG*2.4),ker=[];for(let i=-r;i<=r;i++)ker.push(Math.exp(-i*i/(2*SIG*SIG)));
const own=[];const tmp=new Float32Array(w*h);let top=new Float32Array(w*h),second=new Float32Array(w*h),who=new Int16Array(w*h).fill(-1);
for(let k=0;k<K;k++){let ax=w,ay=h,bx=0,by=0;for(let i=0;i<w*h;i++)if(L[i]===k){const x=i%w,y=i/w|0;if(x<ax)ax=x;if(x>bx)bx=x;if(y<ay)ay=y;if(y>by)by=y}
  if(bx<ax){own.push(null);continue}const X0=Math.max(0,ax-r),X1=Math.min(w-1,bx+r),Y0=Math.max(0,ay-r),Y1=Math.min(h-1,by+r),W1=X1-X0+1,H1=Y1-Y0+1;const o=new Float32Array(W1*H1);
  for(let y=Y0;y<=Y1;y++)for(let x=X0;x<=X1;x++){let s=0;for(let i=-r;i<=r;i++){const X=x+i;if(X>=0&&X<w&&L[y*w+X]===k)s+=ker[i+r]}tmp[y*w+x]=s}
  for(let y=Y0;y<=Y1;y++)for(let x=X0;x<=X1;x++){let s=0;for(let i=-r;i<=r;i++){const Y=y+i;if(Y>=Y0&&Y<=Y1)s+=ker[i+r]*tmp[Y*w+x]}o[(y-Y0)*W1+x-X0]=s;const j=y*w+x;if(s>top[j]){second[j]=top[j];top[j]=s;who[j]=k}else if(s>second[j])second[j]=s}
  own.push({o,X0,Y0,W1,H1})}
for(let k=0;k<K;k++){const f=new Float32Array(w*h);let n=0;if(!own[k])continue;const {o,X0,Y0,W1,H1}=own[k];
  for(let y=0;y<H1;y++)for(let x=0;x<W1;x++){const j=(y+Y0)*w+x+X0;if(val[j]<.02||top[j]<=0)continue;const mine=o[y*W1+x],other=who[j]===k?second[j]:top[j];const v=.5+(mine-other)/(mine+other+1e-9)*SIG*.62+.55;const q=Math.min(val[j],v);if(q>0){f[j]=q;if(q>.5)n++}}
  if(n<20)continue;const loops=contour(f).map(l=>{const half=l.length>>1;return[...rdp(l.slice(0,half+1),EPS).slice(0,-1),...rdp([...l.slice(half),l[0]],EPS).slice(0,-1)]}).filter(l=>l.length>3&&Math.abs(area(l))>14);
  if(!loops.length)continue;loops.sort((a,b)=>Math.abs(area(b))-Math.abs(area(a)));
  // separate islands become separate pieces, holes stay with their owner
  const inside=(p,l)=>{let c=false;for(let i=0,j=l.length-1;i<l.length;j=i++)if((l[i][1]>p[1])!==(l[j][1]>p[1])&&p[0]<(l[j][0]-l[i][0])*(p[1]-l[i][1])/(l[j][1]-l[i][1])+l[i][0])c=!c;return c};
  const outs=[];for(const l of loops){const host=outs.find(g=>inside(l[0],g[0]));if(host&&Math.sign(area(l))!==Math.sign(area(host[0])))host.push(l);else if(Math.abs(area(l))>60)outs.push([l])}
  pieces.push(...outs)}
let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const p of pieces)for(const l of p)for(const[x,y]of l){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
const s=1/(x1-x0),cx=(x0+x1)/2,cy=(y0+y1)/2;
const res=pieces.map(p=>p.map(l=>l.map(([x,y])=>[+((x-cx)*s).toFixed(5),+(-(y-cy)*s).toFixed(5)])));
fs.writeFileSync(out,JSON.stringify(res));console.log('pieces',res.length,'pts',res.flat(2).length,'aspect',((x1-x0)/(y1-y0)).toFixed(3),'bytes',JSON.stringify(res).length);
