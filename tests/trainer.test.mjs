import { test } from 'node:test';
import assert from 'node:assert/strict';
import {notes, staffY, hz, patterns, intervals, gradeTaps} from '../public/trainer/music.js';

test('treble staff: C4 ledger and E4/G4/B4 on the first three lines',()=>{
  assert.deepEqual(notes.map(n=>n.midi),[60,62,64,65,67,69,71]);
  assert.deepEqual(notes.map((_,i)=>staffY(i)),[110,100,90,80,70,60,50]);
  assert.equal(hz(69),440);
  assert.equal(hz(81),880);
});
test('major/minor third, scale, and interval distances',()=>{
  assert.deepEqual(patterns.major,[0,4,7,12,7,4,0]);
  assert.deepEqual(patterns.minor,[0,3,7,12,7,3,0]);
  assert.deepEqual(patterns.warm,[0,2,4,5,7,5,4,2,0]);
  assert.deepEqual(intervals.map(i=>i.distance),[2,3,4,7,12]);
});
test('timing tolerance is symmetric; rests and duplicate taps are errors',()=>{
  assert.deepEqual(gradeTaps([.88,2.1,3],[1,2,3],.15),{hits:3,extra:0,pass:true});
  assert.deepEqual(gradeTaps([1,2,2.01,3],[1,2,3],.15),{hits:3,extra:1,pass:false});
  assert.deepEqual(gradeTaps([1.2,2],[1,2,3],.15),{hits:1,extra:1,pass:false});
  assert.deepEqual(gradeTaps([],[1,2],.15),{hits:0,extra:0,pass:false});
});
