import './env.mjs';
import {chromium,devices} from 'playwright-core';
const b=await chromium.launch({channel:'chrome',headless:true,args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist']});
for(const [n,w,h] of [['port',390,844],['land',844,390]]){const c=await b.newContext({...devices['iPhone 14'],viewport:{width:w,height:h},locale:'hu-HU'}),p=await c.newPage();p.on('pageerror',e=>console.log(e.message));
await p.goto(`http://localhost:${process.env.PORT||5199}/#debug`);await p.waitForFunction(()=>document.body.classList.contains('ready'));await p.waitForTimeout(1300);await p.screenshot({path:`s_${n}0.png`});await p.tap('#start');await p.waitForFunction(()=>__ride.state()=="ride",null,{timeout:20000});
const r=await p.evaluate(()=>{const q=document.querySelector('#go').getBoundingClientRect();return[q.x+q.width/2,q.y+q.height/2]});const cd=await c.newCDPSession(p);await cd.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:r[0],y:r[1]}]});await p.waitForTimeout(2000);await p.screenshot({path:`s_${n}.png`});console.log(n,await p.evaluate(()=>[__ride.bike.v,JSON.stringify(__ride.info())]));await cd.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await c.close();}
await b.close();
