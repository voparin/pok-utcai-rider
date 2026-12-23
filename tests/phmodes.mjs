import './env.mjs';
import {chromium,devices} from 'playwright-core';
const b=await chromium.launch({channel:'chrome',headless:true,args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist']});
for(const [n,w,h] of [['port',390,844],['land',844,390]]){const c=await b.newContext({...devices['iPhone 14'],viewport:{width:w,height:h},locale:'hu-HU'}),p=await c.newPage();p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto(`http://localhost:${process.env.PORT||5199}/#debug`);await p.waitForFunction(()=>document.body.classList.contains('ready'));await p.waitForTimeout(1300);await p.tap('#intro [data-mode=car]');await p.screenshot({path:`ph/m_${n}_0.png`});
console.log(n,'intro overflow',await p.evaluate(()=>document.querySelector('h1').getBoundingClientRect().top));
await p.tap('#start');await p.waitForFunction(()=>__ride.state()=='ride',null,{timeout:20000});
for(const m of n=='port'?['car','moto','scooter','pram']:['car','moto']){await p.evaluate(()=>__ride.set('pause'));await p.waitForTimeout(500);if(m=='car')await p.screenshot({path:`ph/m_${n}_pause.png`});await p.tap(`#pause [data-mode=${m}]`);await p.waitForTimeout(900);await p.screenshot({path:`ph/m_${n}_${m}.png`});console.log(n,m,await p.evaluate(()=>[__ride.bike.mode,__ride.state()].join()))}
await p.tap('#run');console.log('run pressed',await p.getAttribute('#run','aria-pressed'));await c.close()}
// the choice survives a reload
const p=await b.newPage();await p.goto(`http://localhost:${process.env.PORT||5199}/#debug`);await p.waitForFunction(()=>document.body.classList.contains('ready'));await p.click('#intro [data-mode=moto]');await p.reload();await p.waitForFunction(()=>document.body.classList.contains('ready'));console.log('after reload',await p.evaluate(()=>__ride.bike.mode));await b.close();
