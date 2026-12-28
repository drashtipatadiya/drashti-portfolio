// Cuts every silhouette into sculpture pieces. usage: node tools/shapes.mjs [name...]
import sharp from 'sharp';import {execFileSync} from 'child_process';import fs from 'fs';import os from 'os';import path from 'path';
const K={word:24,ev:20,veloura:20,resume:26,roast:18,ui:25,d:11,sun:16};const W={word:760,ui:520,resume:560,d:560};
const names=process.argv.slice(2).length?process.argv.slice(2):Object.keys(K);
for(const n of names){const svg=`tools/silhouettes/${n}.svg`,png=`tools/silhouettes/${n}.png`;const t=path.join(os.tmpdir(),`sil-${n}.png`);
  await sharp(fs.existsSync(svg)?svg:png).flatten({background:'#fff'}).resize({width:1400}).png().toFile(t);
  process.stdout.write(n+' ');console.log(execFileSync('node',['tools/trace.mjs',t,`src/room/shapes/${n}.json`,String(K[n]),String(W[n]||720)]).toString().trim())}
