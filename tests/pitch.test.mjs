import {test} from 'node:test';
import assert from 'node:assert/strict';
import {estimatePitch,pitchCents,nearestMidi,createHold} from '../public/trainer/pitch.js';
function signal(hz,rate=48000,partials=[1],gain=.18,config={}){
  return Float32Array.from({length:4096},(_,i)=>gain*partials.reduce((s,p,j)=>s+p*Math.sin(2*Math.PI*hz*(j+1)*i/rate),0)+(config.dc??0));
}
for(const rate of [44100,48000])test('frequency accuracy at '+rate+' Hz',()=>{
  for(const hz of [82.407,110,146.832,220,261.626,329.628,440,523.251,659.255,880]){
    const p=estimatePitch(signal(hz,rate,[1],.18,{dc:.02}),rate);
    assert.ok(p,'expected pitch for '+hz);
    assert.ok(Math.abs(pitchCents(p.frequency,hz))<8,JSON.stringify(p));
  }
});
test('strong harmonics do not automatically cause octave errors',()=>{
  for(const hz of [110,220,329.628,440]){
    const p=estimatePitch(signal(hz,48000,[.45,1,.6,.35],.15),48000);
    assert.ok(p);
    assert.ok(Math.abs(pitchCents(p.frequency,hz))<15,JSON.stringify(p));
  }
});
test('unvoiced/silent noise does not count as a note',()=>{
  assert.equal(estimatePitch(new Float32Array(4096),48000),null);
  assert.equal(estimatePitch(signal(440,48000,[1],.001),48000),null);
  let seed=783;const noise=Float32Array.from({length:4096},()=>{seed=(Math.imul(seed,1664525)+1013904223)|0;return seed/2147483648*.2;});
  assert.equal(estimatePitch(noise,48000),null);
});
test('signed cents and octave distinction',()=>{
  assert.equal(pitchCents(880,440),1200);
  assert.equal(pitchCents(220,440),-1200);
  assert.equal(pitchCents(0,440),null);
  assert.equal(nearestMidi(440),69);
  assert.equal(nearestMidi(220),57);
  assert.equal(nearestMidi(NaN),null);
});
test('hold needs 900 ms of continuous in-tune observations, never silence or a gap',()=>{
  const h=createHold();
  for(let i=0;i<10;i++)assert.equal(h.update(2,i*90).complete,false);
  assert.equal(h.update(2,900).complete,true);
  assert.equal(h.update(null,1000).complete,true); // one-shot completion is latched
  h.reset();
  assert.equal(h.update(0,100).fraction,0);
  assert.equal(h.update(0,180).fraction,80/900);
  assert.equal(h.update(46,250).fraction,0);
  assert.equal(h.update(0,300).fraction,0);
  assert.equal(h.update(0,800).fraction,0);
  assert.equal(h.update(null,900).fraction,0);
  assert.equal(h.update(1200,1000).complete,false);
});