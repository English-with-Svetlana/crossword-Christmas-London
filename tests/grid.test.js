import test from 'node:test';
import assert from 'node:assert/strict';
import {words,cells,mappings} from '../game.js';
test('Original answers, numbering, directions and consistent intersections',()=>{
assert.deepEqual(words.map(w=>w.answer),['ARTIFICIAL','TWELVE','EXOTIC','CAVIAR','DOMESTIC','INTERNET','COSTUMES']);assert.deepEqual(words.map(w=>!!w.down),[true,false,false,false,false,false,true]);const shared=[...cells.values()].filter(c=>c.members.length>1);assert.equal(shared.length,6);for(const cell of shared)for(const wi of cell.members){const key=[...cells].find(([,c])=>c===cell)[0];assert.equal(words[wi].answer[words[wi].keys.indexOf(key)],cell.letter);}});
test('Ten mapped letters and two starters spell OFFICE WORKER',()=>{const result=Array(12).fill('');result[1]='F';result[9]='K';assert.equal(mappings.length,10);assert.equal(new Set(mappings.map(m=>m[0])).size,10);for(const [p,w,i] of mappings)result[p]=words[w].answer[i];assert.equal(result.join(''),'OFFICEWORKER');});
