import {chromium,devices} from 'playwright';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {resolve,extname} from 'node:path';

const root=resolve('public/trainer');
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.png':'image/png'};
const server=createServer(async(req,res)=>{
  const path=new URL(req.url,'http://localhost').pathname;
  if(!path.startsWith('/trainer/')){res.writeHead(404).end();return;}
  const file=resolve(root,path.slice('/trainer/'.length)||'index.html');
  if(!file.startsWith(root+'/')){res.writeHead(404).end();return;}
  try{const data=await readFile(file);res.writeHead(200,{'Content-Type':types[extname(file)]??'application/octet-stream'}).end(data);}catch{res.writeHead(404).end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const base='http://127.0.0.1:'+server.address().port+'/trainer/';
let browser;
try{
  browser=await chromium.launch(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE?{executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE}:undefined);
  const c=await browser.newContext({...devices['Pixel 7'],viewport:{width:320,height:740}});
  await c.addInitScript(()=>{
    window.mockPitch={calls:0,frequency:261.626,mode:'normal',records:[]};
    Object.defineProperty(navigator.mediaDevices,'getUserMedia',{value:async constraints=>{
      const mock=window.mockPitch;mock.calls++;
      if(constraints.video!==false)throw Error('unexpected video request');
      if(mock.mode==='deny')throw new DOMException('Denied','NotAllowedError');
      if(mock.mode==='delay')await new Promise(resolve=>{mock.resolve=resolve;});
      const ac=new AudioContext(),dest=ac.createMediaStreamDestination(),osc=ac.createOscillator(),gain=ac.createGain();
      osc.frequency.value=mock.frequency;gain.gain.value=.18;osc.connect(gain);gain.connect(dest);
      osc.start();await ac.resume();
      const track=dest.stream.getAudioTracks()[0],stop=track.stop.bind(track);
      const record={track,stopped:false};mock.records.push(record);
      track.stop=()=>{if(!record.stopped){record.stopped=true;try{osc.stop();}catch{}ac.close();}stop();};
      return dest.stream;
    }});
  });
  const errors=[],page=await c.newPage();page.on('pageerror',e=>errors.push(e.message));
  await page.goto(base+'?lang=ru#pitch');
  await page.getByRole('heading',{name:'Попади в ноту'}).waitFor();
  assert.equal(await page.evaluate(()=>mockPitch.calls),0);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  await page.getByRole('button',{name:'Послушать ноту',exact:true}).click();
  assert.equal(await page.evaluate(()=>mockPitch.calls),0);
  // In-tune synthetic single note: one completion only and immediate cleanup.
  await page.getByRole('button',{name:'Петь',exact:true}).click();
  await page.waitForFunction(()=>document.querySelector('#status').textContent.includes('Получилось'),{},{timeout:10000});
  assert.match(await page.locator('#progress').textContent(),/1$/);
  assert.equal(await page.evaluate(()=>mockPitch.records[0].track.readyState),'ended');
  // One octave too high: never count as a success.
  await page.evaluate(()=>mockPitch.frequency=523.251);
  await page.getByRole('button',{name:'Петь',exact:true}).click();
  await page.waitForFunction(()=>document.querySelector('#pitch-meter').dataset.state==='high');
  await page.waitForTimeout(1000);
  assert.match(await page.locator('#progress').textContent(),/1$/);
  await page.getByRole('button',{name:'Ноты',exact:true}).click();
  await page.getByRole('heading',{name:'Прочитай ноту'}).waitFor();
  assert.equal(await page.evaluate(()=>mockPitch.records[1].track.readyState),'ended');
  await page.getByRole('button',{name:'Интонация',exact:true}).click();
  // Denial is recoverable; no broken UI or increment.
  await page.evaluate(()=>mockPitch.mode='deny');
  await page.getByRole('button',{name:'Петь',exact:true}).click();
  await page.waitForFunction(()=>document.querySelector('#status').textContent.includes('не предоставлен'));
  assert.ok(await page.locator('#pitch-start').isEnabled());
  // Cancelling while permission is pending closes the subsequently returned stream.
  await page.evaluate(()=>mockPitch.mode='delay');
  await page.getByRole('button',{name:'Петь',exact:true}).click();
  await page.waitForFunction(()=>typeof mockPitch.resolve==='function');
  await page.getByRole('button',{name:'Стоп',exact:true}).click();
  await page.evaluate(()=>mockPitch.resolve());
  await page.waitForFunction(()=>mockPitch.records.length===3&&mockPitch.records[2].track.readyState==='ended');
  assert.match(await page.locator('#progress').textContent(),/1$/);
  // Alternate language and offline shell include the new module, without requesting microphone.
  await page.getByRole('button',{name:'English',exact:true}).click();
  await page.getByRole('heading',{name:'Match the note'}).waitFor();
  await page.evaluate(()=>navigator.serviceWorker.ready);
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
  await c.setOffline(true);await page.reload();
  await page.getByRole('heading',{name:'Match the note'}).waitFor();
  assert.equal(await page.evaluate(()=>mockPitch.calls),0);
  assert.match(await page.locator('#progress').textContent(),/1$/);
  assert.deepEqual(errors,[]);
  console.log('PASS pitch: mobile, synthetic stream, exact/incorrect note, denial, delayed permission cleanup, multilingual, offline');
}finally{await browser?.close();await new Promise(r=>server.close(r));}
