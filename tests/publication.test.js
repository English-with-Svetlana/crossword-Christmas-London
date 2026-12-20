import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {words,cells} from '../game.js';
const root=new URL('../',import.meta.url);
const read=p=>readFileSync(new URL(p,root));
test('Candidate immutable dependencies and preserved legacy bytes',()=>{
 const html=read('candidate/index.html').toString();
 for(const name of ['style.css','game.js']){
  assert.deepEqual(read('candidate/'+name),read('docs/'+name));
  const path=html.match(new RegExp('assets/'+name.split('.')[0]+'\\.([a-f0-9]{16})\\.'+name.split('.')[1]));
  assert.ok(path);
  const bytes=read('candidate/'+path[0]);
  assert.equal(createHash('sha256').update(bytes).digest('hex').slice(0,16),path[1]);
  const expected=read(name).toString();
  assert.equal(bytes.toString(),name==='game.js'?expected.replace(/export /g,''):expected);
 }
 const ledger=JSON.parse(read('candidate/retention.json'));
 assert.equal(ledger.minimumRetentionDays,30);
 for(const item of ledger.historical)for(const path of Object.values(item.dependencies))assert.ok(read('candidate/'+path).length);
 assert.ok(html.includes(JSON.parse(read('candidate/release.json')).release));
});
test('Exact clues, original positions and no stray adjacent crossword letters',()=>{
 assert.deepEqual(words.map(w=>[w.x,w.y]),[[6,0],[1,11],[1,6],[1,1],[0,3],[6,5],[3,5]]);
 assert.deepEqual(words.map(w=>w.question),['What kind of a tree is now used more often?','How many dishes were supposed to be on the table?','What kind of dishes were difficult to get?','What was red and black on the table?','What releases were watched on TV before New Year?','What do people use now to watch different films?',"What did mums sew for children's holidays themselves?"]);
 for(const [key,c]of cells){const [x,y]=key.split(',').map(Number);for(const neighbour of [`${x+1},${y}`,`${x},${y+1}`])if(cells.has(neighbour))assert.ok(c.members.some(w=>cells.get(neighbour).members.includes(w)));}
});
