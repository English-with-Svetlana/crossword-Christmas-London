import test from 'node:test';
import assert from 'node:assert/strict';
class Element {
 constructor(){this.children=[];this.style={};this.listeners={};this.classList={toggle(){},add(){},remove(){}};this.value='';this.textContent='';}
 append(e){this.children.push(e);}setAttribute(){}addEventListener(name,fn){this.listeners[name]=fn;}focus(){document.activeElement=this;this.listeners.focus?.();}showModal(){this.open=true;}
}
const ids=Object.fromEntries(['game','grid','question','counter','secret','status','previous','next','check','restart','confirmation'].map(id=>[id,new Element()]));
globalThis.document={getElementById:id=>ids[id],createElement:()=>new Element()};
const {words,cells,mappings}=await import('../game.js');
const reveal=()=>ids.secret.children.map(e=>e.textContent||'_').join('');
function enter(w,text){const keys=words[w].keys;while(ids.counter.textContent!==`${w+1} / 7`)ids.next.onclick();cells.get(keys[0]).input.focus();for(let i=0;i<text.length;i++){const input=cells.get(keys[i]).input;input.value=text[i];input.listeners.input();}}
test('Initial state, incomplete and incorrect checking, per-word reveal, editing, navigation and restart',()=>{
 assert.equal(ids.question.textContent,'1. '+words[0].question);assert.equal(reveal(),'_F_______K__');ids.check.onclick();assert.match(ids.status.textContent,/Finish/);
 enter(0,'ZZZZZZZZZZ');ids.check.onclick();assert.match(ids.status.textContent,/Not quite/);assert.equal(reveal(),'_F_______K__');
 enter(0,words[0].answer);ids.check.onclick();assert.equal(reveal(),'_FF______K__');
 const input=cells.get(words[0].keys[4]).input;input.focus();input.value='X';input.listeners.input();assert.equal(reveal(),'_F_______K__');
 for(let w=0;w<7;w++){enter(w,words[w].answer);ids.check.onclick();}
 assert.equal(reveal(),'OFFICEWORKER');assert.match(ids.status.textContent,/All seven/);
 ids.next.onclick();assert.equal(ids.question.textContent,'1. '+words[0].question);assert.equal(reveal(),'OFFICEWORKER');ids.previous.onclick();assert.equal(ids.question.textContent,'7. '+words[6].question);
 ids.restart.onclick();assert.equal(ids.confirmation.open,true);ids.confirmation.returnValue='cancel';ids.confirmation.listeners.close();assert.equal(reveal(),'OFFICEWORKER');ids.confirmation.returnValue='restart';ids.confirmation.listeners.close();assert.equal(reveal(),'_F_______K__');assert.ok([...cells.values()].every(c=>!c.value));
});
test('Every secret mapping reveals only after its source word is checked',()=>{
 for(let w=0;w<7;w++){enter(w,words[w].answer);for(const [p,wi]of mappings)if(wi===w)assert.equal(reveal()[p],'_');ids.check.onclick();for(const [p,wi,i]of mappings)if(wi===w)assert.equal(reveal()[p],words[w].answer[i]);}
});

test('Direct grid keyboard, paste, navigation focus and intersection selection',()=>{
 ids.restart.onclick();ids.confirmation.returnValue='restart';ids.confirmation.listeners.close();
 const key=(input,name)=>input.listeners.keydown({key:name,preventDefault(){}});
 const first=cells.get(words[0].keys[0]).input,second=cells.get(words[0].keys[1]).input;
 first.focus();first.value='a';first.listeners.input();assert.equal(first.value,'A');assert.equal(document.activeElement,second);
 key(second,'Backspace');assert.equal(document.activeElement,first);assert.equal(first.value,'');
 first.listeners.paste({preventDefault(){},clipboardData:{getData:()=>words[0].answer}});key(first,'Enter');assert.equal(reveal()[2],'F');
 first.focus();key(first,'Delete');assert.equal(reveal()[2],'_');
 first.focus();key(first,'ArrowDown');assert.equal(document.activeElement,second);
 second.listeners.pointerdown();assert.equal(ids.counter.textContent,'4 / 7');second.listeners.pointerdown();assert.equal(ids.counter.textContent,'1 / 7');
 ids.next.onclick();assert.equal(ids.counter.textContent,'2 / 7');assert.equal(document.activeElement,cells.get(words[1].keys[0]).input);
 ids.previous.onclick();assert.equal(ids.counter.textContent,'1 / 7');assert.equal(document.activeElement,first);
});

test('Restart fallback confirms or cancels without dialog support',()=>{
 const original=ids.confirmation.showModal;ids.confirmation.showModal=undefined;
 globalThis.window={confirm:()=>false};enter(0,'ARTIFICIAL');ids.check.onclick();const before=reveal();ids.restart.onclick();assert.equal(reveal(),before);
 window.confirm=()=>true;ids.restart.onclick();assert.ok([...cells.values()].every(c=>!c.value));
 ids.confirmation.showModal=()=>{throw Error('unsupported');};enter(0,'ARTIFICIAL');ids.restart.onclick();assert.ok([...cells.values()].every(c=>!c.value));
 ids.confirmation.showModal=original;delete globalThis.window;
});
test('Repeated gameplay module evaluation does not duplicate cells or handlers',async()=>{
 const count=ids.grid.children.length;const handler=ids.next.onclick;
 await import('../game.js?duplicate-evaluation');assert.equal(ids.grid.children.length,count);assert.equal(ids.next.onclick,handler);
});
