import {chromium,firefox,webkit,devices} from 'playwright';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {mkdir} from 'node:fs/promises';
const server=spawn('npm',['run','preview','--','--host','127.0.0.1','--port','4173','--strictPort'],{stdio:'inherit'});
const base='http://127.0.0.1:4173/';
try{
  let ready=false;for(let i=0;i<60;i++){try{if((await fetch(base)).ok){ready=true;break;}}catch{}await new Promise(r=>setTimeout(r,500));}assert.ok(ready,'preview did not start');
  await mkdir('artifacts',{recursive:true});
  for(const [name,engine] of Object.entries({chromium,firefox,webkit})){
    const browser=await engine.launch({headless:true});
    try{
      for(const width of [360,390,430]){
        const page=await browser.newPage({viewport:{width,height:800},reducedMotion:'reduce'});
        await page.goto(base);const hero=page.locator('.human-hero');await hero.waitFor();
        await hero.locator('img').evaluate(img=>img.decode());assert.ok(await hero.locator('img').evaluate(img=>img.naturalWidth>0&&img.currentSrc.includes('voice-by-ira-hero.webp')));
        const cta=hero.getByRole('link',{name:'Записаться на занятие ↗'});const box=await cta.boundingBox();assert.ok(box&&box.y+box.height<=800,'primary CTA below fold '+name+' '+width);
        assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'horizontal overflow '+name+' '+width);
        await page.screenshot({path:'artifacts/'+name+'-'+width+'.png'});
        assert.match(await cta.getAttribute('href'),/^https:\/\/t\.me\/Sunrise1604\?text=/);await page.locator('#lessons').getByRole('button',{name:'Хочу познакомиться с преподавателем ↗'}).click();await page.locator('dialog[open]').waitFor();await page.getByRole('button',{name:'Закрыть',exact:true}).click();
        const gallery=page.locator('.gallery-track');assert.equal(await gallery.locator('figure').count(),4);await page.getByRole('button',{name:'Следующая фотография'}).click();await page.waitForFunction(()=>document.querySelector('.gallery-track').scrollLeft>0);assert.match(await page.locator('#start').getByRole('link',{name:'Записаться на занятие ↗'}).getAttribute('href'),/^https:\/\/t\.me\//);
        await hero.getByRole('link',{name:'Подобрать занятия по моей цели →'}).click();
        assert.equal(await page.locator('.route-options .visual-answer svg').count(),6);
        assert.ok(await page.locator('#studio .studio-mic svg').count());
        await page.getByRole('button',{name:'Спеть любимую песню',exact:true}).click();
        await page.getByRole('button',{name:'Никогда не занимался вокалом',exact:true}).click();
        await page.getByRole('button',{name:'Хочу понять технику',exact:true}).click();
        const href=await page.getByRole('link',{name:'Обсудить мой маршрут с Ириной ↗'}).getAttribute('href');assert.ok(decodeURIComponent(href).includes('Спеть любимую песню'));
        assert.equal(await page.locator('#house .story-window').count(),25);
        await page.getByLabel('Предпросмотр всех уроков').check();await page.locator('#house .story-window').first().click();await page.getByRole('button',{name:'Выполнено — зажечь ноту'}).click();assert.equal(await page.locator('#house .story-window.done').count(),1);
        await page.close();console.log('PASS',name,width);
      }
    }finally{await browser.close();}
  }
  const iphoneBrowser=await webkit.launch({headless:true});
  try{
    for(const device of ['iPhone SE','iPhone 13','iPhone 14 Pro Max']){
      assert.ok(devices[device],'Missing device profile '+device);
      const page=await iphoneBrowser.newPage({...devices[device],reducedMotion:'reduce'});
      await page.goto(base);
      const hero=page.locator('.human-hero');await hero.waitFor();
      await hero.locator('img').evaluate(img=>img.decode());
      const viewport=page.viewportSize();
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'iPhone overflow '+device);
      const sticky=page.locator('.mobile-booking').getByRole('link',{name:'Записаться ↗'});
      const bounds=await sticky.boundingBox();assert.ok(bounds&&bounds.y>=0&&bounds.y+bounds.height<=viewport.height+1&&bounds.height>=44,'iPhone booking bounds '+device);
      await page.screenshot({path:'artifacts/'+device.replaceAll(' ','-')+'.png'});
      assert.match(await sticky.getAttribute('href'),/^https:\/\/t\.me\/Sunrise1604\?text=/);await page.locator('#lessons').getByRole('button',{name:'Хочу познакомиться с преподавателем ↗'}).tap();
      await page.locator('dialog[open]').waitFor();
      assert.ok(await page.locator('dialog[open]').getByRole('link',{name:'Написать в Telegram ↗',exact:true}).isVisible());
      await page.getByRole('button',{name:'Закрыть',exact:true}).tap();
      await hero.getByRole('link',{name:'Подобрать занятия по моей цели →'}).tap();
      assert.equal(await page.locator('.route-options .visual-answer svg').count(),6);
      await page.getByRole('button',{name:'Спеть любимую песню',exact:true}).tap();
      await page.getByRole('button',{name:'Никогда не занимался вокалом',exact:true}).tap();
      await page.getByRole('button',{name:'Хочу понять технику',exact:true}).tap();
      await page.getByRole('link',{name:'Обсудить мой маршрут с Ириной ↗'}).waitFor();
      await page.close();
      console.log('PASS iPhone profile',device,viewport.width,viewport.height);
    }
  }finally{await iphoneBrowser.close();}
}finally{server.kill();}
