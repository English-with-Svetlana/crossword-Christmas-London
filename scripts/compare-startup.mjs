// DOM-harness timing only; this is not browser rendering or network emulation.
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import vm from 'node:vm';
import {performance} from 'node:perf_hooks';
const harness=readFileSync(new URL('../tests/interaction.test.js',import.meta.url),'utf8');
const setup=harness.slice(harness.indexOf('class Element'),harness.indexOf('const {words,cells,mappings}'));
const original=execFileSync('git',['show','373f7e8:docs/game.js'],{encoding:'utf8'}).replace(/export /g,'');
const candidate=readFileSync(new URL('../game.js',import.meta.url),'utf8').replace(/export /g,'');
const runtime=readFileSync(new URL('../runtime.js',import.meta.url),'utf8');
const results={original:[],candidate:[]};
for(let i=0;i<11;i++)for(const [name,source]of Object.entries({original,candidate})){
 const c=vm.createContext({setTimeout:()=>1,clearTimeout:()=>{},addEventListener:()=>{},CSS:{supports:()=>true}});c.window=c;vm.runInContext(setup,c);vm.runInContext("ids.recovery=new Element();ids['retry-startup']=new Element();",c);c.document.querySelector=()=>({sheet:{}});const start=performance.now();if(name==='candidate')vm.runInContext(runtime,c);vm.runInContext(source,c);const initialized=performance.now();
 vm.runInContext("const input=cells.get(words[0].keys[0]).input;input.focus();for(let n=0;n<100;n++){input.focus();input.value='A';input.listeners.input();}",c);
 if(i)results[name].push({startupMs:initialized-start,input100Ms:performance.now()-initialized});
}
for(const [name,rows]of Object.entries(results))console.log(name,Object.fromEntries(['startupMs','input100Ms'].map(k=>[k,rows.map(x=>x[k]).sort((a,b)=>a-b)[5].toFixed(3)])));
