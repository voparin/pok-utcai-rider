import './env.mjs';
import {chromium} from 'playwright-core';
const b=await chromium.launch({channel:'chrome',headless:true,args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:1000,height:640},locale:'hu-HU'});const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()=='error'&&errs.push(m.text().slice(0,500)));
await p.goto(`http://localhost:${process.env.PORT||5199}/#debug`);await p.waitForFunction(()=>document.body.classList.contains('ready'),null,{timeout:25000});await p.waitForTimeout(600);await p.screenshot({path:'md/0_intro.png'});
await p.click('#start');await p.waitForFunction(()=>__ride.state()=='ride',null,{timeout:15000});let i=0;
for(const m of ['walk','sled','bike','scooter','moto','car','dog','cat','gecko']){i++;await p.keyboard.press(String(i));await p.waitForTimeout(300);await p.evaluate(()=>{__ride.go(-200,-293);__ride.bike.bag.visible=true});await p.keyboard.down('w');await p.waitForTimeout(1500);await p.keyboard.down('d');await p.waitForTimeout(250);await p.screenshot({path:`md/${i}_${m}.png`});await p.keyboard.up('d');await p.keyboard.up('w');
const r=await p.evaluate(async()=>{const {bike:b,go,jobs}=__ride,g=await import('/src/geo.js'),I={go:1,turn:0,brake:false,sprint:false,movers:[]};
 // top speeds on an open straight: ignore position, keep putting it back
 const top=s=>{go(60,352);const x=b.x,z=b.z;let v=0;for(let k=0;k<500;k++){b.update(.033,{...I,sprint:s});v=Math.max(v,b.v);if(k%8==7){const q=b.v;b.x=x;b.z=z;b.v=q}}return Math.round(v*3.6)};const out={kmh:[top(false),top(true)]};
 let inside=0,nan=0,stuck=0;for(let i=0;i<60;i++){go(-450+Math.random()*880,-440+Math.random()*640);const x=b.x,z=b.z;let far=0;for(let k=0;k<240;k++){b.update(.033,{...I,sprint:k%90>40,turn:Math.sin(k*.05+i)});far=Math.max(far,Math.hypot(b.x-x,b.z-z));if(!isFinite(b.x+b.v)){nan++;break}}if(b.M.at.some(o=>g.bld(b.x+Math.sin(b.a)*o,b.z+Math.cos(b.a)*o)<.2))inside++;if(far<3)stuck++}
 out.inside=inside;out.nan=nan;out.stuck=stuck;return out});console.log(m,JSON.stringify(r))}
// can the car reach every stop from a road?
await p.evaluate(()=>__ride.set('ride'));console.log('auto celpontok',JSON.stringify(await p.evaluate(async()=>{const g=await import('/src/geo.js'),{jobs,bike:b}=__ride,o=[];let c=0;while(jobs.goal()&&c++<20){const q=jobs.goal(),s=g.snap(q.x,q.z,r=>g.DRIVE.has(r.k));o.push(+s.d.toFixed(1));b.x=q.x;b.z=q.z;jobs.update(c)}return o})));
await p.evaluate(()=>{__ride.setTime(2);__ride.go(-200,-293)});await p.waitForTimeout(700);await p.screenshot({path:'md/7_car_night.png'});await p.keyboard.press('Escape');await p.waitForTimeout(500);await p.screenshot({path:'md/8_pause.png'});console.log('errors',JSON.stringify([...new Set(errs)]));await b.close();
