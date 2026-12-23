import './env.mjs';
import {chromium} from 'playwright-core';
const b=await chromium.launch({channel:'chrome',headless:true,args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:1280,height:720}});const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()=='error'&&errs.push(m.text()));
await p.goto(`http://localhost:${process.env.PORT||5199}/#debug`);await p.waitForFunction(()=>document.body.classList.contains('ready'));
await p.waitForTimeout(400);await p.click('#start');await p.waitForTimeout(2300);await p.screenshot({path:'s_fly.png'});await p.waitForTimeout(3200);
const S=()=>p.evaluate(()=>{const b=__ride.bike;return{st:__ride.state(),x:+b.x.toFixed(1),z:+b.z.toFixed(1),a:+b.a.toFixed(2),v:+b.v.toFixed(2),s:b.surf,bag:b.bag.visible,job:document.querySelector('#job').innerText.replace(/\n/g,' ')}});
console.log('landed',await S());
await p.keyboard.down('w');await p.waitForTimeout(4000);console.log('ride',await S());await p.keyboard.down('d');await p.waitForTimeout(700);await p.keyboard.up('d');console.log('right turn (a must fall)',await S());
await p.keyboard.down('Shift');await p.waitForTimeout(3000);await p.screenshot({path:'s_sprint.png'});console.log('sprint',await S());await p.keyboard.up('Shift');await p.keyboard.up('w');await p.keyboard.down('s');await p.waitForTimeout(1500);console.log('brake',await S());await p.keyboard.up('s');
// ride into a wall from every estate block; must never end up inside
console.log('walls',await p.evaluate(()=>{const {bike:b,go}=__ride;let bad=0,n=0;for(let i=0;i<300;i++){go(-450+Math.random()*880,-440+Math.random()*640);b.a=Math.random()*6.28;for(let k=0;k<400;k++){b.update(.033,{go:1,turn:Math.sin(k*.05+i),sprint:true,brake:false,movers:[]});if(!isFinite(b.x)||!isFinite(b.v)){bad+=1000;break}}n++;b.y=0;(window.__pos??=[]).push([b.x,b.z])}return{n,bad}}));
console.log('inside building',await p.evaluate(async()=>{const g=await import('/src/geo.js');return __pos.filter(q=>g.bld(...q)<.2).length}));
// all deliveries
console.log('jobs',await p.evaluate(()=>{const {bike:b,jobs}=__ride,o=[];let c=0;while(jobs.goal()&&c++<20){const g=jobs.goal();b.x=g.x;b.z=g.z;jobs.update(c);o.push(document.querySelector('#job').innerText.replace(/\n/g,' '))}return o}));
await p.keyboard.press('m');await p.waitForTimeout(600);await p.screenshot({path:'s_map.png'});await p.mouse.click(700,300);await p.waitForTimeout(500);console.log('map jump',await S());
await p.keyboard.press('Escape');await p.waitForTimeout(500);await p.screenshot({path:'s_pause.png'});console.log('pause',await S());
console.log('errors',errs);await b.close();
