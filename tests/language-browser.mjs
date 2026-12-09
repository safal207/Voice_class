import {chromium,devices} from 'playwright';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';

const base=process.env.VOICE_SITE_URL||'http://127.0.0.1:4189/';
const server=process.env.VOICE_SITE_URL?null:spawn('npm',['run','preview','--','--host','127.0.0.1','--port','4189','--strictPort'],{stdio:'inherit'});
try{
  if(server){
    let ready=false;
    for(let i=0;i<60&&!ready;i++){try{ready=(await fetch(base)).ok;}catch{}if(!ready)await new Promise(r=>setTimeout(r,150));}
    assert.ok(ready,'Production preview did not start');
  }
  const browser=await chromium.launch({executablePath:process.env.VOICE_CHROMIUM_PATH||undefined});
  try{
    for(const viewport of [{width:1280,height:900},{width:390,height:844},{width:320,height:698}]){
      const narrow=viewport.width<600;
      const page=await browser.newPage({viewport,locale:'en-US',hasTouch:narrow,isMobile:narrow,reducedMotion:'reduce'});
      const errors=[];page.on('pageerror',error=>errors.push(error.message));
      try{
        const ru=page.getByRole('button',{name:'Русский',exact:true});
        const en=page.getByRole('button',{name:'English',exact:true});
        async function expectLanguage(code){
          await page.waitForFunction(value=>document.documentElement.lang===value,code);
          assert.equal(await (code==='en'?en:ru).getAttribute('aria-pressed'),'true');
          assert.equal(await (code==='en'?ru:en).getAttribute('aria-pressed'),'false');
        }
        await page.goto(base);
        await page.locator('#human-title').waitFor();
        await expectLanguage('ru');
        const hero=page.locator('.human-photo img');
        await hero.evaluate(img=>img.decode());
        const portrait=await hero.getAttribute('src');
        assert.equal(await page.title(),'Петь — это легко!');
        await en.press('Enter');
        await expectLanguage('en');
        assert.match((await page.locator('#human-title').innerText()).replace(/\s+/gu,' '),/Singing made easy!/i);
        assert.equal(await page.title(),'Singing Made Easy!');
        assert.equal(await hero.getAttribute('src'),portrait);
        assert.equal(await hero.getAttribute('alt'),'Festive portrait of the voice teacher with a jazz microphone');
        assert.match(decodeURIComponent(await page.locator('.human-primary').first().getAttribute('href')),/book my first singing lesson/);
        const box=await page.locator('.header-controls').boundingBox();
        assert.ok(box.x>=0&&box.x+box.width<=viewport.width,'Header controls must stay on-screen');
        assert.equal(await page.locator('.feed-slide').count(),12);
        const firstPost=page.locator('#post-voice-dream');
        await firstPost.scrollIntoViewIfNeeded();
        await firstPost.getByRole('button',{name:'Like: 4 reasons to start singing'}).click();
        const likes=firstPost.locator('.feed-stat-count').first();
        assert.equal(await likes.textContent(),'1');
        await firstPost.getByRole('button',{name:'Next card: 4 reasons to start singing'}).click();
        await page.waitForFunction(()=>document.querySelector('#post-voice-dream .feed-counter').textContent==='2/4');
        await ru.click();
        await expectLanguage('ru');
        assert.equal(await likes.textContent(),'1');
        assert.equal(await firstPost.locator('.feed-counter').textContent(),'2/4');
        await en.click();
        await page.reload();
        await en.waitFor();
        await expectLanguage('en');
        assert.equal(await likes.textContent(),'1');
        assert.equal(new URL(page.url()).searchParams.get('lang'),'en');

        await page.goto(base+'?lang=en#journey');
        await page.getByRole('button',{name:'Sing a favorite song'}).click();
        await page.getByRole('button',{name:"I've never taken singing lessons"}).click();
        await page.getByRole('button',{name:"I'd like to understand singing technique"}).click();
        const draft=page.locator('#route-draft');
        const message=await draft.inputValue();
        assert.match(message,/My goal: Sing a favorite song/);
        await ru.click();
        assert.match(await draft.inputValue(),/Моя цель: Спеть любимую песню/);
        await en.click();
        assert.equal(await draft.inputValue(),message);

        await page.goto(base+'?lang=en#basics');
        await page.getByRole('button',{name:'I tried it'}).click();
        await page.getByRole('button',{name:'Breathe calmly and without effort'}).click();
        await page.getByRole('button',{name:'Finish lesson',exact:true}).click();
        assert.match(await page.locator('.game-progress-label strong').textContent(),/Lessons: 1\/5/);
        await ru.click();
        assert.match(await page.locator('.game-progress-label strong').textContent(),/Уроки: 1\/5/);
        await en.click();
        await page.goto(base+'?lang=en#house');
        assert.equal(await page.locator('.story-window').count(),25);
        await page.getByText('Preview all lessons',{exact:true}).click();
        await page.getByRole('button',{name:'Day 1, Get to Know Your Voice'}).click();
        assert.equal(await page.locator('#lessonTitle').textContent(),'Get to Know Your Voice');
        assert.match(await page.locator('.lesson-type').textContent(),/Window 1 · December 1 · First Sounds/);
        await page.getByRole('button',{name:'Mark complete and light up a note'}).click();
        assert.match(await page.locator('.house-notice').textContent(),/Note for day 1 added/);
        await ru.click();
        assert.match(await page.locator('.house-notice').textContent(),/Нота за день 1 добавлена/);
        assert.equal(await page.getByRole('progressbar',{name:'Выполненные задания'}).getAttribute('aria-valuenow'),'1');

        await page.goto(base+'advent/?lang=en');
        await expectLanguage('en');
        assert.equal(await page.locator('h1').textContent(),'Musical Advent Calendar');
        await page.getByRole('link',{name:'Open the Music House ↗'}).click();
        await page.locator('.story-window').first().waitFor();
        await expectLanguage('en');
        const untranslated=await page.locator('#root').textContent();
        assert.doesNotMatch(untranslated,/[а-яё]/iu,'English app should not render untranslated Cyrillic text');
        assert.deepEqual(errors,[],'No uncaught browser errors');
        console.log('PASS bilingual site at '+viewport.width+'×'+viewport.height);
      }finally{await page.close();}
    }
  }finally{await browser.close();}
}finally{server?.kill();}
