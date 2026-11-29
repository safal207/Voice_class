import test from 'node:test';
import assert from 'node:assert/strict';
import {makeApp} from '../src/app.js';
import {lessons} from '../src/lessons.js';
const storage=new Map();
globalThis.localStorage={getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)};
const React={Component:class{setState(v,cb){Object.assign(this.state,typeof v==='function'?v(this.state):v);if(cb)cb();}},createElement:(type,props,...children)=>({type,props:props||{},children})};
function instance(){const x=new (makeApp(React,lessons,'portrait.webp'))({});x.dialog.current={open:false,showModal(){this.open=true},close(){this.open=false}};return x;}
function nodes(root,fn){const found=[];function walk(n){if(Array.isArray(n)){n.forEach(walk);return;}if(!n||typeof n!=='object')return;if(fn(n))found.push(n);walk(n.children);}walk(root);return found;}
const pad=n=>String(n).padStart(2,'0');
test('25 distinct windows in four chapters',()=>{const x=instance(),h=x.renderHouse(0,0,pad);const windows=nodes(h,n=>n.type==='button'&&n.props.className?.includes('story-window'));assert.equal(windows.length,25);assert.equal(new Set(windows.map(n=>n.props['aria-label'])).size,25);assert.equal(nodes(h,n=>n.props?.className?.startsWith('house-room ')).length,4);for(let i=0;i<25;i++)assert.ok(x.houseChapter(i));});
test('rewards follow actual completion count',()=>{const x=instance();for(let n=0;n<=25;n++){const rewards=x.houseRewards(Array.from({length:n},(_,i)=>i));assert.equal(rewards.filter(r=>r.earned).length,Math.floor(n/5));}});
test('locked window cannot earn a note',()=>{const x=instance();x.unlocked=()=>false;x.open(4);x.complete();assert.equal(x.state.done.length,0);});
test('completion is idempotent and demo progress persists separately',()=>{storage.clear();const x=instance();x.state.demo=true;x.open(0);x.complete();x.complete();assert.deepEqual(x.state.done,[0]);assert.deepEqual(JSON.parse(storage.get('ira-vocal-react-demo')),[0]);assert.equal(storage.has('ira-vocal-react-live'),false);assert.equal(instance().state.done.length,0);});
test('collection and final scene reflect completed lessons',()=>{const x=instance();x.state.demo=true;x.state.done=Array.from({length:25},(_,i)=>i);const h=x.renderHouse(-1,24,pad);assert.equal(nodes(h,n=>n.props?.className==='house-finale').length,1);assert.equal(nodes(h,n=>n.type==='span'&&n.props['aria-label']?.endsWith(', получена')).length,25);assert.equal(nodes(h,n=>n.props?.role==='progressbar')[0].props['aria-valuenow'],25);});
test('main render retains sharing and music lab',()=>{const x=instance(),h=x.render();for(const id of ['house','share','lab','gift','contacts'])assert.equal(nodes(h,n=>n.props?.id===id).length,1);});
