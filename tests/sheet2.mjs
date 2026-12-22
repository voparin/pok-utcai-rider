import './env.mjs';
import {chromium} from 'playwright-core';import fs from 'fs';
const [dir,re,out,w='470']=process.argv.slice(2);const f=fs.readdirSync(dir).filter(x=>new RegExp(re).test(x));fs.writeFileSync(dir+'/sheet.html','<body style="margin:0;display:flex;flex-wrap:wrap;gap:3px;font:16px sans-serif">'+f.map(x=>`<div>${x}<br><img src="${x}" width=${w}></div>`).join(''));
const b=await chromium.launch({channel:'chrome'});const p=await b.newPage({viewport:{width:1900,height:1000}});await p.goto('file://'+dir+'/sheet.html');await p.screenshot({path:dir+'/'+out,fullPage:true});await b.close();
