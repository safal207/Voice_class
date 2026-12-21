import {chromium,devices} from 'playwright';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';

const base='http://127.0.0.1:4189/';
const server=spawn('node',['node_modules/vite/bin/vite.js','preview','--host','127.0.0.1','--port','4189','--strictPort'],{stdio:'ignore'});
let browser;
try{
  let ready=false;
  for(let i=0;i<60;i++){try{if((await fetch(base)).ok){ready=true;break;}}catch{}await new Promise(r=>setTimeout(r,200));}
  assert.ok(ready,'local preview ready');
  browser=await chromium.launch();
  const context=await browser.newContext({...devices['Pixel 7'],viewport:{width:320,height:740}});
  await context.addInitScript(()=>{
    window.playedHz=[];
    const create=AudioContext.prototype.createOscillator;
    AudioContext.prototype.createOscillator=function(){const oscillator=create.call(this);const start=oscillator.start;oscillator.start=function(t){window.playedHz.push(oscillator.frequency.value);return start.call(oscillator,t);};return oscillator;};
  });
  const errors=[];
  const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));
  await page.goto(base+'?lang=ru#basics');
  await page.getByRole('link',{name:/Открыть музыкальный тренажёр/}).click();
  await page.waitForURL(/\/trainer\//);
  const choice=page.locator('.answers button');
  const y=Number(await page.locator('.staff ellipse').getAttribute('cy'));
  const correct=(110-y)/10;
  await choice.nth((correct+1)%7).click();assert.match(await page.locator('#status').textContent(),/Не совсем/);
  await choice.nth(correct).click();assert.match(await page.locator('#progress').textContent(),/1$/);
  await page.getByRole('button',{name:'Арпеджио',exact:true}).click();
  await page.getByLabel('Упражнение').selectOption('minor');
  assert.match(await page.locator('#steps').textContent(),/Ми♭4/);
  await page.getByRole('button',{name:'Играть',exact:true}).click();
  await page.waitForFunction(()=>window.playedHz.length===7);
  const pitches=await page.evaluate(()=>window.playedHz);
  assert.deepEqual(pitches.map(f=>Math.round(69+12*Math.log2(f/440))),[60,63,67,72,67,63,60]);
  await page.getByRole('button',{name:'Стоп',exact:true}).click();
  await page.getByRole('button',{name:'Пропето',exact:true}).click();
  await page.getByRole('button',{name:'Слух',exact:true}).click();
  assert.ok(await page.locator('.answers button').first().isDisabled());
  await page.getByRole('button',{name:'Послушать',exact:true}).click();
  await page.waitForFunction(()=>!document.querySelector('.answers button').disabled);
  const distance=await page.evaluate(()=>Math.round(12*Math.log2(playedHz.at(-1)/playedHz.at(-2))));
  await page.locator('.answers button').nth([2,3,4,7,12].indexOf(distance)).click();
  assert.match(await page.locator('#status').textContent(),/Верно/);
  await page.getByRole('button',{name:'Ритм',exact:true}).click();
  await page.getByRole('button',{name:'Другой рисунок'}).click(); // pattern: hit, rest, hit, hit
  await page.locator('input[type=range]').evaluate(input=>{input.value=120;input.dispatchEvent(new Event('input',{bubbles:true}));});
  await page.evaluate(()=>{
    let last=null;
    const line=document.querySelector('#beats');
    new MutationObserver(()=>{
      const pos=Array.from(line.children).findIndex(e=>e.classList.contains('active'));
      if(pos>=0&&pos!==last&&!line.children[pos].classList.contains('rest'))document.querySelector('#tap').click();
      last=pos;
    }).observe(line,{subtree:true,attributes:true,attributeFilter:['class']});
  });
  await page.getByRole('button',{name:'Повторить',exact:true}).click();
  await page.waitForFunction(()=>document.querySelector('#status').textContent.includes('3/3'));
  assert.match(await page.locator('#progress').textContent(),/4$/);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  await page.getByRole('button',{name:'English',exact:true}).click();
  await page.getByRole('heading',{name:'Music practice studio'}).waitFor();
  await page.evaluate(()=>navigator.serviceWorker.ready);
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
  await context.setOffline(true);
  await page.reload();
  await page.getByRole('heading',{name:'Tap the rhythm'}).waitFor();
  assert.match(await page.locator('#progress').textContent(),/4$/);
  await page.getByRole('button',{name:'Русский',exact:true}).click();
  await page.getByRole('button',{name:'Ноты',exact:true}).click();
  await page.getByRole('link',{name:'Сыграть фразу →',exact:true}).click();
  await page.getByRole('heading',{name:'Сыграй фразу',exact:true}).waitFor();
  await page.locator('#piano-1').tap();
  await page.locator('#piano-1').tap();
  assert.match(await page.locator('#phrase-step').textContent(),/0\/3$/);
  assert.match(await page.locator('#piano-0').getAttribute('class'),/hint/);
  for(const key of [0,1,2])await page.locator('#piano-'+key).tap();
  assert.match(await page.locator('#phrase-step').textContent(),/3\/3$/);
  assert.match(await page.locator('#status').textContent(),/Фраза сыграна/);
  assert.match(await page.locator('#progress').textContent(),/5$/);
  await page.locator('#piano-2').tap();
  assert.match(await page.locator('#progress').textContent(),/5$/);
  await page.locator('#phrase-next').tap();
  assert.match(await page.locator('#phrase-step').textContent(),/0\/4$/);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  assert.deepEqual(errors,[]);
  console.log('PASS Voice Class: mobile entry, four modes, local progress, English, offline reload');
}finally{await browser?.close();server.kill();}
