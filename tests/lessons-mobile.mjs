import {chromium,firefox,webkit} from 'playwright';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {mkdir} from 'node:fs/promises';

const engine=process.env.LESSON_BROWSER||'chromium';
const browserType={chromium,firefox,webkit}[engine];
assert.ok(browserType,'LESSON_BROWSER must name a Playwright engine');
const base='http://127.0.0.1:4182/';
const server=spawn('npm',['run','preview','--','--host','127.0.0.1','--port','4182','--strictPort'],{stdio:'inherit'});
const key='voice-by-ira-basics-v1';
async function visibleTapTarget(locator){
  const geometry=el=>{
    const r=el.getBoundingClientRect(),nav=document.querySelector('.app-tabbar').getBoundingClientRect();
    const hit=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);
    return {height:r.height,top:r.top,bottom:r.bottom,usableBottom:Math.min(innerHeight,nav.top),visibleHit:el===hit||el.contains(hit)};
  };
  let dimension;
  for(let i=0;i<20;i++){
    dimension=await locator.evaluate(geometry);
    if(dimension.top>=0&&dimension.bottom<=dimension.usableBottom+1&&dimension.visibleHit)break;
    await new Promise(resolve=>setTimeout(resolve,30));
  }
  assert.ok(dimension.height>=44&&dimension.top>=0&&dimension.bottom<=dimension.usableBottom+1&&dimension.visibleHit,'Touch CTA '+JSON.stringify(dimension));
}
try {
  let ready=false;
  for(let i=0;i<60&&!ready;i++){
    try { ready=(await fetch(base)).ok; } catch {}
    if(!ready)await new Promise(r=>setTimeout(r,200));
  }
  assert.ok(ready,'Preview did not start');
  const browser=await browserType.launch({headless:true});
  try {
    for(const viewport of [{width:320,height:568},{width:390,height:844}]){
      const page=await browser.newPage({viewport,hasTouch:true,...(engine==='firefox'?{}:{isMobile:true}),reducedMotion:'reduce'});
      const errors=[];page.on('pageerror',error=>errors.push(error.message));
      try {
        await page.addInitScript(()=>{
          window.__audio=new Array();
          window.AudioContext=class {
            resume(){return Promise.resolve()}
            close(){return Promise.resolve()}
            createOscillator(){const frequency={value:0};return {frequency,connect(){},start(){window.__audio.push(frequency.value)},stop(){}}}
            createGain(){return {gain:{setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}},connect(){}}}
          };
        });
        await page.goto(base);
        await page.locator('.app-bottom-nav a[href="#basics"]').tap();
        const basics=page.locator('#basics');
        await basics.waitFor();
        const button=name=>basics.getByRole('button',{name,exact:true});
        const text=id=>basics.locator(id).textContent();
        const notes=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)||'[]'),key);
        const score=()=>basics.locator('.lesson-points').getAttribute('aria-label');
        const step=()=>basics.locator('.lesson-steps [aria-current=step]').textContent();
        const focus=()=>page.evaluate(()=>document.activeElement?.id);
        const phase=basics.locator('.lesson-stage');
        const action=button('Я попробовал(а)');
        await action.waitFor();
        await visibleTapTarget(action);
        assert.equal(await basics.locator('.basic-options button').count(),0);
        assert.match(await step(),/Попробуй/);
        assert.equal(await score(),'Баллы: 0');
        await action.tap();
        assert.equal(await focus(),'basic-step-title');
        assert.match(await step(),/Проверь себя/);
        await button('Набрать как можно больше воздуха').tap();
        assert.match(await text('.basic-feedback'),/Не совсем.*длительность задержки/);
        assert.match(await focus(),/^basic-retry-/);
        assert.deepEqual(await notes(),[]);
        await button('Дышать спокойно, без усилия').tap();
        assert.equal(await focus(),'basic-feedback-title');
        assert.match(await text('.basic-feedback'),/Спокойное дыхание/);
        await visibleTapTarget(button('Завершить урок'));
        assert.equal(await score(),'Баллы: 0');
        await button('Завершить урок').tap();
        assert.match(await text('.game-celebration'),/\+1 музыкальная нота\+10 баллов/);
        assert.match(await step(),/Итог/);
        assert.equal(await focus(),'basic-reward-title');
        assert.equal(await score(),'Баллы: 10');
        assert.deepEqual(await notes(),['breath']);
        assert.deepEqual(await page.evaluate(()=>window.__audio),[],'No audio before an explicit request');
        if(viewport.width===390){
          await mkdir('artifacts',{recursive:true});
          await phase.screenshot({path:'artifacts/lessons-reward-mobile.png',animations:'disabled'});
        }
        await button('Повторить урок').tap();
        await action.tap();
        await button('Дышать спокойно, без усилия').tap();
        await button('Завершить урок').tap();
        assert.equal(await score(),'Баллы: 10');
        assert.deepEqual(await notes(),['breath']);
        assert.equal(await basics.locator('.game-celebration').count(),0);
        await button('Следующий урок →').tap();
        await page.waitForFunction(()=>location.hash==='#basics-pitch'&&document.activeElement?.id==='basic-lesson-title');
        assert.equal(await text('#basic-lesson-title'),'Высота звука');
        assert.deepEqual(await page.evaluate(()=>window.__audio),[]);
        await button('🔊 Низкая нота').tap();
        await button('🔊 Высокая нота').tap();
        assert.deepEqual(await page.evaluate(()=>window.__audio),[261.63,392]);
        await action.tap();
        await button('Высота звука').tap();
        await button('Завершить урок').tap();
        assert.equal(await score(),'Баллы: 20');
        assert.deepEqual(await notes(),['breath','pitch']);
        await button('Следующий урок →').tap();
        await button('Отбить удар').waitFor();
        for(let i=0;i<4;i++)await button('Отбить удар').tap();
        assert.match(await text('.lesson-tool-status'),/4 из 4 ударов/);
        await page.goBack();
        await page.waitForFunction(()=>location.hash==='#basics-pitch'&&document.activeElement?.id==='basic-lesson-title');
        assert.match(await text('#basic-reward-title'),/уже пройден/);
        await page.reload();
        await page.waitForFunction(()=>document.querySelector('#basic-lesson-title')?.textContent==='Высота звука');
        assert.equal(await score(),'Баллы: 20');
        assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'No horizontal overflow');
        assert.deepEqual(errors,[]);
        console.log('PASS lessons touch flow',engine,viewport.width);
      } finally {await page.close();}
    }
    const seeded=await browser.newPage({viewport:{width:360,height:800}});
    try {
      await seeded.addInitScript(k=>localStorage.setItem(k,JSON.stringify(['breath','breath','not-a-lesson','pitch'])),key);
      await seeded.goto(base+'#basics-expression');
      await seeded.locator('.lesson-link-notice').waitFor();
      assert.match(await seeded.locator('.lesson-link-notice').textContent(),/Выразительность.*после предыдущих/);
      assert.equal(await seeded.locator('.lesson-points').getAttribute('aria-label'),'Баллы: 20');
      assert.equal(await seeded.locator('#basic-lesson-title').textContent(),'Ритм');
      assert.equal(await seeded.locator('.game-node.game-done').count(),2);
      assert.equal(await seeded.locator('.game-node:disabled').count(),2);
      console.log('PASS legacy history and locked deep link',engine);
    } finally {await seeded.close();}
  } finally {await browser.close();}
} finally {server.kill();}
