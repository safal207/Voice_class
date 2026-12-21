import {chromium,firefox,webkit,devices} from 'playwright';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {mkdir} from 'node:fs/promises';
import {assertHouseWindowExperience} from './house-browser.mjs';
import {assertLoadingRecovery} from './loading-recovery.mjs';
async function assertStory(page,hero,label){
  const scene=await hero.evaluate(el=>{
    const img=el.querySelector('img'),media=el.querySelector('.human-photo'),heading=el.querySelector('h1'),cta=el.querySelector('.human-primary'),sticky=document.querySelector('.mobile-booking'),nav=document.querySelector('.nav');
    const r=img.getBoundingClientRect(),h=el.getBoundingClientRect(),title=heading.getBoundingClientRect(),button=cta.getBoundingClientRect(),style=getComputedStyle(cta);
    const lum=color=>{const a=color.match(/[0-9.]+/g).slice(0,3).map(x=>Number(x)/255).map(x=>x<=.04045?x/12.92:Math.pow((x+.055)/1.055,2.4));return .2126*a[0]+.7152*a[1]+.0722*a[2]};
    const colors=[lum(style.color),lum(style.backgroundColor)].sort((a,b)=>b-a);
    const hit=document.elementFromPoint(button.left+button.width/2,button.top+button.height/2);
    return {image:img.currentSrc,ratio:Math.abs(r.width/r.height-img.naturalWidth/img.naturalHeight),fit:getComputedStyle(img).objectFit,mediaBorder:getComputedStyle(media).borderTopWidth,heroBorder:getComputedStyle(el).borderTopWidth,radius:getComputedStyle(el).borderRadius,fullWidth:Math.abs(h.width-innerWidth)<2&&Math.abs(h.left)<2,overlay:title.top<r.bottom&&title.bottom>r.top,top:Math.abs(r.top-h.top)<2,ctaVisible:button.top>=0&&button.bottom<=Math.min(innerHeight,sticky.getBoundingClientRect().top)+1,ctaHit:hit===cta||cta.contains(hit),contrast:(colors[0]+.05)/(colors[1]+.05),navOverlay:getComputedStyle(nav).position==='absolute'};
  });
  assert.ok(scene.image.includes('voice-by-ira-hero.webp'),label+' approved image');
  assert.ok(scene.ratio<.005&&scene.fit==='contain',label+' portrait crop '+JSON.stringify(scene));
  assert.ok(scene.mediaBorder==='0px'&&scene.heroBorder==='0px'&&scene.radius==='0px'&&scene.fullWidth&&scene.top,label+' full bleed '+JSON.stringify(scene));
  assert.ok(scene.overlay&&scene.navOverlay,label+' overlay '+JSON.stringify(scene));
  assert.ok(scene.ctaVisible&&scene.ctaHit&&scene.contrast>=4.5,label+' primary CTA '+JSON.stringify(scene));
}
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
        await assertStory(page,hero,name+' '+width);
        assert.equal(await hero.locator('h1').innerText().then(s=>s.replace(/\s+/g,' ')),'Петь — это легко!');
        const portraits=page.locator('.teacher-portraits img');
        assert.equal(await portraits.count(),2);
        for(const img of await portraits.all()){
          await img.scrollIntoViewIfNeeded();
          await page.waitForFunction(el=>el.complete&&el.naturalWidth>0,await img.elementHandle());
          assert.ok(await img.evaluate(el=>el.naturalWidth===900 && el.naturalHeight===Number(el.getAttribute('height'))));
        }
        assert.doesNotMatch(await page.locator('body').textContent(),/Ирина Сафонова|Открой свой голос/i);
        await page.evaluate(()=>window.scrollTo(0,0));
        assert.equal(await hero.evaluate(el=>getComputedStyle(el).backgroundColor),'rgb(16, 43, 34)',name+' holiday pine hero');
        const cta=hero.getByRole('link',{name:'Записаться на занятие ↗'});const box=await cta.boundingBox();assert.ok(box&&box.y+box.height<=800,'primary CTA below fold '+name+' '+width);
        assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'horizontal overflow '+name+' '+width);
        await page.screenshot({path:'artifacts/'+name+'-'+width+'.png'});
        await page.emulateMedia({colorScheme:'dark'});await assertStory(page,hero,name+' dark '+width);await page.emulateMedia({colorScheme:'light'});
        assert.match(await cta.getAttribute('href'),/^https:\/\/t\.me\/Sunrise1604\?text=/);await page.locator('#lessons').getByRole('button',{name:'Хочу познакомиться с преподавателем ↗'}).click();await page.locator('dialog[open]').waitFor();await page.getByRole('button',{name:'Закрыть',exact:true}).click();
        assert.equal(await page.locator('#gallery,.gallery-track').count(),0);assert.ok(await hero.locator('img').evaluate(img=>img.naturalWidth>0));await page.locator('.app-home-menu a[href="#journey"]').click();await page.locator('#start').waitFor({state:'visible'});assert.match(await page.locator('#start').getByRole('link',{name:'Записаться на занятие ↗'}).getAttribute('href'),/^https:\/\/t\.me\//);
        await page.locator('.app-home-menu a[href="#feed"]').click();await page.locator('#feed').waitFor({state:'visible'});assert.equal(await page.locator('#intro').isVisible(),true);assert.equal(await page.locator('.app-bottom-nav a[aria-current=page]').getAttribute('href'),'#top');assert.equal(await page.locator('.app-bottom-nav a').count(),3);
        const post=page.locator('#post-voice-dream');assert.equal(await page.locator('.feed-post').count(),3);
        assert.equal(await post.locator('.feed-slide').first().evaluate(el=>getComputedStyle(el).backgroundColor),'rgb(88, 27, 45)',name+' cranberry story');
        assert.equal(await page.locator('.feed-reel-preview, .reel-dialog, .feed-post video').count(),0);
        assert.equal(await post.locator('.feed-slide').count(),4);await post.getByRole('button',{name:'Следующая карточка: 4 повода начать петь'}).click();await page.waitForFunction(()=>document.querySelector('#post-voice-dream .feed-counter').textContent==='2/4');assert.equal(await page.locator('#post-voice-breath .feed-counter').textContent(),'1/4');
        await post.getByRole('button',{name:'Карточка 4: 4 повода начать петь',exact:true}).click();await page.waitForFunction(()=>document.querySelector('#post-voice-dream .feed-counter').textContent==='4/4');
        await post.getByRole('button',{name:'Нравится: 4 повода начать петь'}).click();assert.equal(await post.getByRole('button',{name:'Нравится: 4 повода начать петь'}).getAttribute('aria-pressed'),'true');assert.equal(await page.locator('#post-voice-breath').getByRole('button',{name:'Нравится: Три минуты для знакомства с голосом'}).getAttribute('aria-pressed'),'false');assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('voice-by-ira-feed-v1'))['voice-dream']),true);
        await post.getByRole('button',{name:'Нравится: 4 повода начать петь'}).click();
        assert.equal(await post.locator('.feed-reactions button').first().innerText().then(s=>s.trim()),'2');
        await page.waitForFunction(()=>Number(document.querySelector('#post-voice-dream .feed-stat-views').textContent)>=1);
        await page.waitForFunction(img=>img.complete&&img.naturalWidth>0,await post.locator('.feed-teacher-photo').elementHandle());
        await page.evaluate(()=>{
          Object.defineProperty(navigator,'share',{configurable:true,value:async data=>{window.sharedStory=data.url;}});
        });
        await post.getByRole('button',{name:'Поделиться текущей карточкой: 4 повода начать петь'}).click();
        assert.match(await page.evaluate(()=>window.sharedStory),/#post-voice-dream-slide-4$/);
        assert.equal(await post.locator('.feed-reactions button').nth(1).innerText().then(s=>s.trim()),'1');
        await page.evaluate(()=>{
          Object.defineProperty(navigator,'share',{configurable:true,value:async()=>{throw new DOMException('Cancelled','AbortError');}});
        });
        await post.getByRole('button',{name:'Поделиться текущей карточкой: 4 повода начать петь'}).click();
        assert.equal(await post.locator('.feed-reactions button').nth(1).innerText().then(s=>s.trim()),'1');
        await page.goto(base+'#post-voice-dream-slide-4');await page.reload();
        await page.waitForFunction(()=>document.querySelector('#post-voice-dream .feed-counter')?.textContent==='4/4');
        await page.waitForFunction(()=>Number(document.querySelector('#post-voice-dream .feed-stat-views').textContent)>=2);
        assert.equal(await post.locator('.feed-reactions button').first().innerText().then(s=>s.trim()),'2');
        assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'feed overflow');
        await post.getByRole('link',{name:'Подобрать занятия →',exact:true}).click();assert.equal(await page.evaluate(()=>location.hash),'#journey');
        await page.locator('.app-bottom-nav a[href="#basics"]').click();await page.locator('#basics').waitFor({state:'visible'});
        const basics=page.locator('#basics');assert.equal(await basics.locator('.game-lesson').evaluate(el=>getComputedStyle(el).getPropertyValue('--game-dark').trim()),'#1b503d',name+' pine lesson');assert.equal(await basics.locator('progress').getAttribute('value'),'0');const schoolLike=basics.getByRole('button',{name:'Нравится: Основы вокала',exact:true});await schoolLike.click();assert.equal(await schoolLike.getAttribute('aria-pressed'),'true');const breathLike=basics.getByRole('button',{name:'Нравится: Урок вокала: Дыхание',exact:true});assert.equal(await breathLike.getAttribute('aria-pressed'),'false');await breathLike.click();assert.equal(await breathLike.getAttribute('aria-pressed'),'true');assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('voice-by-ira-trainer-likes-v1')).school),true);const share=basics.getByRole('link',{name:'Поделиться в Telegram: Основы вокала',exact:true});assert.equal(new URL(await share.getAttribute('href')).searchParams.get('url'),'https://safal207.github.io/Voice_class/#basics');assert.ok(await basics.locator('.musical-winding-path').evaluate(el=>{const [a,b,c]=Array.from(el.children).map(x=>x.getBoundingClientRect());return b.top>a.top&&c.top>b.top&&a.left<b.left&&c.left<b.left;}));assert.equal(await basics.locator('.game-node:disabled').count(),4);assert.equal(await basics.getByRole('button',{name:'Дышать спокойно, без усилия',exact:true}).count(),0);await basics.getByRole('button',{name:'Я попробовал(а)',exact:true}).click();await basics.getByRole('button',{name:'Набрать как можно больше воздуха',exact:true}).click();assert.match(await basics.locator('.basic-feedback').textContent(),/Не совсем/);assert.equal(await basics.locator('progress').getAttribute('value'),'0');await basics.getByRole('button',{name:'Дышать спокойно, без усилия',exact:true}).click();await basics.getByRole('button',{name:'Завершить урок',exact:true}).click();assert.equal(await basics.locator('progress').getAttribute('value'),'1');assert.equal(await basics.locator('.game-node:disabled').count(),3);assert.equal(await basics.locator('.game-node.game-done').count(),1);assert.match(await basics.locator('.game-celebration').textContent(),/\+1 музыкальная нота/);assert.match(await basics.locator('.game-celebration').textContent(),/\+10 баллов/);assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem('voice-by-ira-basics-v1'))),['breath']);await basics.getByRole('button',{name:'Следующий урок →',exact:true}).click();await basics.getByRole('heading',{name:'Высота звука',exact:true}).waitFor();assert.equal(await basics.locator('#basic-lesson-title').textContent(),'Высота звука');assert.equal(await basics.locator('.game-celebration').count(),0);assert.equal(await basics.locator('.basic-options').count(),0);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'basics overflow');


        await page.locator('.learning-tools a[href="#lab"]').click();await page.locator('#lab').waitFor({state:'visible'});assert.equal(await page.locator('.app-bottom-nav a[aria-current=page]').getAttribute('href'),'#basics');await page.locator('.app-bottom-nav a[href="#top"]').click();await page.locator('.app-home-menu a[href="#journey"]').click();await page.locator('#journey').waitFor({state:'visible'});
        assert.equal(await page.locator('.route-options .visual-answer svg').count(),6);
        assert.ok(await page.locator('#studio .studio-mic svg').count());
        await page.getByRole('button',{name:'Спеть любимую песню',exact:true}).click();
        await page.getByRole('button',{name:'Никогда не занимался вокалом',exact:true}).click();
        await page.getByRole('button',{name:'Хочу понять технику',exact:true}).click();
        const href=await page.getByRole('link',{name:'Обсудить мой маршрут с преподавателем ↗'}).getAttribute('href');assert.ok(decodeURIComponent(href).includes('Спеть любимую песню'));const routeLink=page.getByRole('link',{name:'Обсудить мой маршрут с преподавателем ↗'});assert.equal(await routeLink.getAttribute('target'),null);const draft=page.locator('#route-draft');assert.equal(await draft.inputValue(),new URL(href).searchParams.get('text'));const native=await page.getByRole('link',{name:'Открыть в приложении Telegram',exact:true}).getAttribute('href');assert.equal(new URL(native).searchParams.get('text'),await draft.inputValue());assert.equal(new URL(native).searchParams.get('domain'),'Sunrise1604');assert.equal(await page.getByRole('link',{name:'Открыть чат @Sunrise1604'}).getAttribute('href'),'https://t.me/Sunrise1604');
        await page.locator('.app-bottom-nav a[href="#house"]').click();await page.locator('#house').waitFor({state:'visible'});assert.equal(await page.locator('.app-bottom-nav a[aria-current=page]').getAttribute('href'),'#house');assert.equal(await page.locator('#house .story-window').count(),25);assert.equal(await page.locator('#gift,.gift-form').count(),0);
        await page.getByLabel('Предпросмотр всех уроков').check();await page.locator('#house .story-window').first().click();await page.getByRole('button',{name:'Выполнено — зажечь ноту'}).click();assert.equal(await page.locator('#house .story-window.done').count(),1);
        await page.close();console.log('PASS',name,width);
      }
    }finally{await browser.close();}
  }
  // Hold real network resources, not fake component state, to test the transitions.
  const loadingBrowser=await chromium.launch({headless:true});
  try {
    await assertLoadingRecovery(loadingBrowser,base,{screenshot:true});
    for (const reducedMotion of ['no-preference','reduce']) {
      const page=await loadingBrowser.newPage({viewport:{width:390,height:800},reducedMotion});
      let releaseScript,releaseStyles,releasePortrait;
      const scriptGate=new Promise(resolve=>{releaseScript=resolve;});
      const portraitGate=new Promise(resolve=>{releasePortrait=resolve;});
      const stylesGate=new Promise(resolve=>{releaseStyles=resolve;});
      await page.route('**/assets/*.js',async route=>{await scriptGate;await route.continue();});
      await page.route('**/assets/*.css',async route=>{await stylesGate;await route.continue();});
      await page.route('**/voice-by-ira-hero.webp',async route=>{await portraitGate;await route.continue();});
      try {
        await page.goto(base,{waitUntil:'commit'});
        const boot=page.locator('#voice-boot');
        await boot.locator('svg').waitFor();
        assert.match(await boot.getByRole('status').textContent(),/я рядом/);
        const expected=reducedMotion==='reduce'?'none':'fox-wait-look';
        assert.equal(await boot.locator('.fox-head').evaluate(el=>getComputedStyle(el).animationName),expected);
        releaseScript();
        await page.locator('link[data-app-style][media=print]').waitFor({state:'attached'});
        assert.ok(await boot.isVisible());
        releaseStyles();
        await boot.waitFor({state:'detached'});
        const portrait=page.locator('.human-photo .portrait-fox-wait');
        await portrait.waitFor();
        assert.equal(await portrait.locator('.fox-head').evaluate(el=>getComputedStyle(el).animationName),expected);
        await page.locator('.app-bottom-nav a[href="#basics"]').click();
        await page.locator('#basics').waitFor({state:'visible'});
        await page.locator('.app-bottom-nav a[href="#top"]').click();
        releasePortrait();
        await portrait.waitFor({state:'detached'});
        assert.ok(await page.locator('.human-photo img').evaluate(img=>img.naturalWidth>0));
        console.log('PASS waiting companion',reducedMotion);
      } finally { releaseScript(); releaseStyles(); releasePortrait(); await page.close(); }
    }
    const errorPage=await loadingBrowser.newPage();
    try {
      await errorPage.route('**/ira-gallery/*.webp',route=>route.abort());
      await errorPage.goto(base);
      const fallback=errorPage.locator('.human-photo .portrait-fox-failed');
      await fallback.waitFor();
      assert.equal(await fallback.locator('.fox-head').evaluate(el=>getComputedStyle(el).animationName),'none');
    } finally { await errorPage.close(); }
  } finally { await loadingBrowser.close(); }
  const foxBrowser=await chromium.launch({headless:true});
  try{
    const page=await foxBrowser.newPage({viewport:{width:360,height:800},isMobile:true,hasTouch:true,reducedMotion:'no-preference'});
    try{
      await page.goto(base+'#basics');
      const brand=page.locator('.brand-fox');
      await brand.locator('svg').waitFor({state:'attached'});
      const hello=await brand.evaluate(el=>el.getAnimations({subtree:true}).map(a=>[a.animationName,a.effect.getTiming().iterations]));
      assert.ok(hello.some(([name,count])=>name==='fox-blink'&&count===1));
      const basics=page.locator('#basics');
      await basics.getByRole('button',{name:'Я попробовал(а)',exact:true}).click();
      await basics.getByRole('button',{name:'Набрать как можно больше воздуха',exact:true}).click();
      const feedback=basics.locator('.feedback-fox');
      assert.equal(await feedback.getAttribute('data-fox-mood'),'encourage');
      assert.match(await basics.locator('.basic-feedback').textContent(),/Не совсем/);
      await basics.getByRole('button',{name:'Дышать спокойно, без усилия',exact:true}).click();
      assert.equal(await feedback.getAttribute('data-fox-mood'),'nod');
      await basics.getByRole('button',{name:'Завершить урок',exact:true}).click();
      const celebrate=basics.locator('.lesson-reward-fox');
      const motion=await celebrate.evaluate(el=>el.getAnimations({subtree:true}).map(a=>a.animationName));
      assert.ok(motion.includes('fox-sing')&&motion.includes('fox-tail'));
      await celebrate.screenshot({path:'artifacts/fox-lesson.png',animations:'disabled'});
      const part=await celebrate.locator('svg').elementHandle();
      await page.waitForFunction(()=>document.querySelector('.lesson-reward-fox')?.getAnimations({subtree:true}).every(a=>a.playState==='finished'));
      assert.ok(await part.evaluate(e=>e.isConnected));
      await page.emulateMedia({colorScheme:'dark',reducedMotion:'reduce'});
      assert.equal(await celebrate.evaluate(el=>el.getAnimations({subtree:true}).length),0);
      assert.ok(await celebrate.locator('.fox-grin').isVisible());
      assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem('voice-by-ira-basics-v1'))),['breath']);
      await page.locator('.app-bottom-nav a[href="#house"]').click();
      await page.getByLabel('Предпросмотр всех уроков').check();
      await page.locator('#house .story-window').first().click();
      await page.getByRole('button',{name:'Выполнено — зажечь ноту'}).click();
      const toast=page.locator('.house-fox-toast');
      await toast.waitFor();
      assert.match(await toast.innerText(),/Новая нота · день 1/);
      assert.equal(await page.locator('#house').getByRole('progressbar',{name:'Выполненные задания'}).getAttribute('aria-valuenow'),'1');
      const a=await toast.boundingBox(), b=await page.locator('.app-tabbar').boundingBox();
      assert.ok(a&&b&&a.y+a.height<=b.y+1,'fox notification covers bottom navigation');
      await toast.screenshot({path:'artifacts/fox-house.png'});
      await toast.waitFor({state:'detached',timeout:5000});
      assert.equal(await page.locator('#house .story-window.done').count(),1);
      assert.equal(await page.locator('.reel-dialog').count(),0);
      console.log('PASS mascot: quiz, reduced motion, stable SVG, house reward and nav');
    }finally{await page.close();}
    await assertHouseWindowExperience(foxBrowser,base,{screenshot:true});
  }finally{await foxBrowser.close();}
  const iphoneBrowser=await webkit.launch({headless:true});
  try{
    for(const device of ['iPhone SE','iPhone 13','iPhone 14 Pro Max']){
      assert.ok(devices[device],'Missing device profile '+device);
      const page=await iphoneBrowser.newPage({...devices[device],reducedMotion:'reduce'});
      await page.goto(base);
      const hero=page.locator('.human-hero');await hero.waitFor();
      await hero.locator('img').evaluate(img=>img.decode());
      await assertStory(page,hero,device);
      const viewport=page.viewportSize();
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'iPhone overflow '+device);
      const sticky=page.locator('.mobile-booking').getByRole('link',{name:'Домик',exact:true});
      const bounds=await sticky.boundingBox();assert.ok(bounds&&bounds.y>=0&&bounds.y+bounds.height<=viewport.height+1&&bounds.height>=44,'iPhone booking bounds '+device);
      await page.screenshot({path:'artifacts/'+device.replaceAll(' ','-')+'.png'});
      assert.equal(await sticky.getAttribute('href'),'#house');await page.locator('#lessons').getByRole('button',{name:'Хочу познакомиться с преподавателем ↗'}).tap();
      await page.locator('dialog[open]').waitFor();
      assert.ok(await page.locator('dialog[open]').getByRole('link',{name:'Написать в Telegram ↗',exact:true}).isVisible());
      await page.getByRole('button',{name:'Закрыть',exact:true}).tap();
      await hero.getByRole('link',{name:'Подобрать занятия по моей цели →'}).tap();
      assert.equal(await page.locator('.route-options .visual-answer svg').count(),6);
      await page.getByRole('button',{name:'Спеть любимую песню',exact:true}).tap();
      await page.getByRole('button',{name:'Никогда не занимался вокалом',exact:true}).tap();
      await page.getByRole('button',{name:'Хочу понять технику',exact:true}).tap();
      await page.getByRole('link',{name:'Обсудить мой маршрут с преподавателем ↗'}).waitFor();assert.ok((await page.locator('#route-draft').inputValue()).includes('Спеть любимую песню'));await page.getByRole('button',{name:'Скопировать сообщение',exact:true}).tap();await page.waitForFunction(()=>document.querySelector('.route-handoff [role=status]').textContent.length>0);
      await page.goto(base+'#post-voice-song');await page.locator('#post-voice-song').waitFor({state:'visible'});assert.equal(await page.locator('#intro').isVisible(),true);assert.equal(await page.locator('.app-bottom-nav a[aria-current=page]').getAttribute('href'),'#top');
      await page.goto(base+'#gift');await page.locator('#house').waitFor({state:'visible'});assert.equal(await page.locator('#gift,.gift-form').count(),0);assert.equal(await page.locator('.app-bottom-nav a[aria-current=page]').getAttribute('href'),'#house');
      await page.close();
      console.log('PASS iPhone profile',device,viewport.width,viewport.height);
    }
  }finally{await iphoneBrowser.close();}
}finally{server.kill();}

// Exercise the complete tap-to-reward lesson path against the same production build.
await import('./lessons-mobile.mjs');

// Validate the installed/offline practice studio alongside the course.
await import("./trainer-browser.mjs");
