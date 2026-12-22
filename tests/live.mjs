import './env.mjs';
import {chromium} from 'playwright-core';
const url=process.argv[2]||'https://voparin.github.io/pok-utcai-rider/';
const b=await chromium.launch({channel:'chrome',headless:true,args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:1280,height:720},locale:'hu-HU'});const e=[],r=[];p.on('pageerror',x=>e.push(x.message));p.on('console',m=>m.type()=='error'&&e.push(m.text()));p.on('request',q=>/^http/.test(q.url())&&r.push(q.url()));
await p.goto(url);await p.waitForFunction(()=>document.body.classList.contains('ready'),null,{timeout:30000});await p.click('#intro [data-mode=car]');await p.click('#start');await p.waitForFunction(()=>document.body.dataset.state=='ride',null,{timeout:20000});await p.keyboard.down('w');await p.waitForTimeout(2000);console.log('speed',(await p.innerText('#speed')).replace(/\n/g,' '),'errors',e,'requests',r);await p.screenshot({path:'live.png'});await b.close();
