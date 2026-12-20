import {readFile,writeFile,mkdir,cp,readdir,stat} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
const root=new URL('../',import.meta.url), output=new URL('candidate/',root);
const hash=b=>createHash('sha256').update(b).digest('hex').slice(0,16);
const read=p=>readFile(new URL(p,root));
let previous={assets:{}};
try{previous=JSON.parse(await read('candidate/retention.json'));}catch(e){if(e.code!=='ENOENT')throw e;try{previous=JSON.parse(await read('docs/retention.json'));}catch(inner){if(inner.code!=='ENOENT')throw inner;}}
await mkdir(output,{recursive:true});
// Keep every existing published dependency and its exact bytes, including legacy paths.
await cp(new URL('docs/',root),output,{recursive:true,force:false});
await mkdir(new URL('assets/',output),{recursive:true});
const inventory=previous.assets, now=new Date().toISOString();
for(const item of Object.values(inventory)) if(!item.retiredAt)item.retiredAt=now;
async function asset(name,bytes,current=false){
 const path='assets/'+name.replace(/\.(\w+)$/,'.'+hash(bytes)+'.$1');
 await writeFile(new URL(path,output),bytes);
 inventory[path] ||= {bytes:bytes.length,retiredAt:now};
 if(current)inventory[path].retiredAt=null;
 return path;
}
// Exact historical bytes get distinct archival URLs; query URLs cannot select these versions.
const historical=[];
for(const commit of execFileSync('git',['rev-list','HEAD','--','docs/index.html'],{cwd:root,encoding:'utf8'}).trim().split('\n')){
 const dependencies={};
 for(const name of ['style.css','game.js'])dependencies[name]=await asset(name,execFileSync('git',['show',commit+':docs/'+name],{cwd:root}));
 historical.push({commit,dependencies});
}
const css=await asset('style.css',await read('style.css'),true);
const game=await asset('game.js',Buffer.from((await read('game.js')).toString().replace(/export /g,'')),true);
const runtime=(await read('runtime.js')).toString();
const release=hash(Buffer.concat([await read('index.html'),await read('style.css'),await read('game.js'),await read('runtime.js')]));
let html=(await read('index.html')).toString().replace(/\.\/style.css\?v=[^"\s]+/,'./'+css).replace(/\.\/game.js\?v=[^"\s]+/,'./'+game).replace('type="module" ','').replace('<!-- RUNTIME -->','<script>window.crosswordRelease="'+release+'";\n'+runtime+'</script>');
// Required files must exist; no age/cap cleanup can silently discard dependencies.
for(const [path,item] of Object.entries(inventory)){
 const bytes=await readFile(new URL(path,output));
 if(hash(bytes)!==path.split('.').at(-2))throw Error('Asset integrity failure: '+path);
 item.bytes=bytes.length;
}
const obsolete=Object.values(inventory).filter(x=>x.retiredAt).reduce((n,x)=>n+x.bytes,0);
if(obsolete>200*1024*1024)throw Error('Retention conflict: obsolete assets exceed 200 MiB. No required assets were deleted. Owner must resolve the shared global budget before publication.');
await writeFile(new URL('index.html',output),html);
await writeFile(new URL('release.json',output),JSON.stringify({release},null,2)+'\n');
await writeFile(new URL('retention.json',output),JSON.stringify({minimumRetentionDays:30,capBytes:200*1024*1024,policy:'Never automatically delete retained assets; report cap conflicts. This ledger covers this project only; shared global budget requires owner accounting.',assets:inventory,historical},null,2)+'\n');
await writeFile(new URL('.nojekyll',output),'');
console.log(JSON.stringify({release,output:output.pathname,obsoleteBytes:obsolete}));
