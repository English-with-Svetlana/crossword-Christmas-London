import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const runtime=readFileSync(new URL('../runtime.js',import.meta.url),'utf8');
function environment(){
 const timers=[],events={},gameEvents={},requests=[],storage=new Map();let reloads=0;
 const recovery={hidden:true},game={style:{setProperty(k,v){this[k]=v;}},addEventListener(n,f){gameEvents[n]=f;}};
 const retry={};const document={hidden:false,documentElement:{clientWidth:360,clientHeight:500},getElementById:id=>({recovery,game,'retry-startup':retry}[id]),querySelector:()=>({sheet:{}})};
 const context={document,console,Date,Math,JSON,sessionStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},XMLHttpRequest:function(){requests.push(this);this.open=()=>{};this.send=()=>{};},setTimeout:f=>(timers.push(f),timers.length),clearTimeout:()=>{}};
 context.window=context;context.addEventListener=(n,f)=>events[n]=f;context.location={reload:()=>reloads++,replace:()=>reloads++};context.crosswordRelease='aaaaaaaaaaaaaaaa';
 vm.createContext(context);vm.runInContext(runtime,context);
 return {context,timers,events,gameEvents,requests,recovery,retry,game,reloads:()=>reloads};
}
test('Failed/stalled startup, independent Retry, late success and single initialization',()=>{
 const e=environment();e.timers[0]();assert.equal(e.recovery.hidden,false);e.retry.onclick();assert.equal(e.reloads(),1);
 e.context.crosswordRuntime.ready();assert.equal(e.recovery.hidden,true);e.events.error();assert.equal(e.recovery.hidden,true);
 const count=e.timers.length;vm.runInContext(runtime,e.context);e.context.crosswordRuntime.ready();assert.equal(e.timers.length,count);
 const failed=environment();failed.events.unhandledrejection();assert.equal(failed.recovery.hidden,false);
});
function request(e){e.timers.at(-1)();return e.requests.at(-1);}
function response(r){r.status=200;r.responseText='{"release":"bbbbbbbbbbbbbbbb"}';r.onload();}
test('Manifest timeout/failure recovers; automatic reload is limited per tab',()=>{
 const e=environment();e.context.crosswordRuntime.ready();let r=request(e);assert.equal(r.timeout,5000);r.ontimeout();r=request(e);r.onerror();r=request(e);response(r);assert.equal(e.reloads(),1);response(request(e));assert.equal(e.reloads(),1);
});
test('Any game interaction protects entered and completed progress during updates',()=>{
 for(const event of ['input','paste','keydown','focusin','pointerdown','touchstart']){
  const e=environment();e.context.crosswordRuntime.ready();e.gameEvents[event]();response(request(e));assert.equal(e.reloads(),0);
 }
 const e=environment();e.context.sessionStorage.getItem=()=>{throw Error('blocked');};e.context.crosswordRuntime.ready();response(request(e));assert.equal(e.reloads(),0);
});
test('Sizing fallback remains square and scales cqw equivalents',()=>{
 const e=environment();assert.equal(e.game.style.width,'360px');assert.equal(e.game.style.height,'360px');assert.equal(e.game.style['--unit'],'3.492px');
 const css=readFileSync(new URL('../style.css',import.meta.url),'utf8');assert.match(css,/width:100vmin;height:100vmin/);assert.match(css,/var\(--unit, 1vw\)/);
});
test('Early watchdog runs before a stalled stylesheet or gameplay script',()=>{
 const html=readFileSync(new URL('../candidate/index.html',import.meta.url),'utf8');
 const early=html.match(/<script>([\s\S]*?)<\/script>/)[1];
 const e=environment();vm.runInContext(early,e.context);e.timers.at(-1)();assert.equal(e.recovery.hidden,false);e.retry.onclick();assert.equal(e.reloads(),1);
 assert.ok(html.indexOf(early)<html.indexOf('<link rel="stylesheet"'));
});
