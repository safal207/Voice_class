import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';

export async function assertHouseWindowExperience(browser, base, { screenshot = false } = {}) {
  for (const [width, height, reducedMotion] of [[320, 568, 'reduce'], [390, 844, 'no-preference']]) {
    const page = await browser.newPage({ viewport: { width, height }, isMobile: true, hasTouch: true, reducedMotion, timezoneId: 'UTC' });
    const label = width + 'px / ' + reducedMotion;
    try {
      await page.clock.setFixedTime(new Date('2026-12-01T12:00:00Z'));
      await page.addInitScript(() => {
        window.audioContextsOpened = 0;
        class CountingContext {
          constructor(){window.audioContextsOpened++;}
          resume(){return Promise.reject(new Error('Audio deliberately suppressed in test'));}
        }
        window.AudioContext = CountingContext;
        window.webkitAudioContext = CountingContext;
      });
      await page.goto(base);
      await page.locator('.app-bottom-nav a[href="#house"]').tap();
      const house = page.locator('#house');
      const windows = house.locator('.story-window');
      assert.equal(await windows.count(), 25, label);
      assert.equal(await house.locator('.story-window.locked').count(), 24, label);
      const locked = house.getByRole('button', { name: 'День 25, закрыто', exact: true });
      const dialog = page.getByRole('dialog');
      await locked.focus();
      await locked.press('Enter');
      await dialog.waitFor();
      assert.equal(await dialog.getByRole('heading', { name: 'Это окно ещё закрыто' }).count(), 1, label);
      assert.equal(await dialog.locator('.house-window-fox').count(), 0, label);
      assert.equal(await dialog.locator('.house-window-scene').evaluate(el => el.getAnimations({subtree:true}).length), 0);
      assert.ok(await dialog.getByRole('button', { name: 'Скоро откроется' }).isDisabled(), label);
      await page.keyboard.press('Escape');
      await dialog.waitFor({ state: 'hidden' });
      assert.equal(await page.evaluate(() => document.activeElement?.getAttribute('aria-label')), 'День 25, закрыто');
      const next = house.getByRole('button', {name:'Открыть следующее окно ↗'});
      await next.tap();
      await dialog.waitFor();
      const finish = dialog.getByRole('button', { name: 'Выполнено — зажечь ноту' });
      const fox = dialog.locator('.house-window-fox');
      assert.ok(await finish.isEnabled(), label);
      assert.ok(await fox.isVisible(), label);
      const animation = await dialog.locator('.house-window-scene').evaluate(el =>
        el.getAnimations({subtree:true}).map(a => [a.animationName, a.effect.getTiming().iterations]));
      if (reducedMotion === 'reduce') {
        assert.deepEqual(animation, [], label);
        assert.equal(await dialog.locator('.shutter-left').evaluate(el => new DOMMatrix(getComputedStyle(el).transform).m41 < 0), true);
      } else {
        for (const name of ['house-shutter-left', 'house-shutter-right', 'house-fox-help']) {
          assert.ok(animation.some(([animationName, iterations]) => animationName === name && iterations === 1), name);
        }
      }
      assert.equal(await dialog.getByRole('heading', {name:'Знакомство с голосом'}).isVisible(), true);
      const fit = await dialog.evaluate(el => ({
        height:el.getBoundingClientRect().height,
        viewport:visualViewport.height,
        width:document.documentElement.scrollWidth,
        innerWidth,
        target:el.querySelector('.close').getBoundingClientRect().height
      }));
      assert.ok(fit.height <= fit.viewport && fit.width <= fit.innerWidth+1 && fit.target>=44, JSON.stringify(fit));
      if (screenshot) {
        await mkdir('artifacts', { recursive: true });
        await page.screenshot({path:'artifacts/house-window-'+width+'.png', animations:'disabled'});
      }
      await dialog.getByRole('button', {name:'Старт', exact:true}).tap();
      assert.ok(await dialog.getByRole('button', {name:'Пауза', exact:true}).isEnabled());
      await dialog.getByRole('button', {name:'Сброс', exact:true}).tap();
      assert.equal(await dialog.locator('.practice strong').textContent(), '05:00');
      await finish.tap();
      await dialog.waitFor({ state:'hidden' });
      assert.equal(await house.getByRole('progressbar').getAttribute('aria-valuenow'), '1');
      assert.match(await house.locator('.house-notice').textContent(), /Нота за день 1 добавлена/);
      assert.equal(await page.evaluate(() => window.audioContextsOpened), 0, 'no audio without opt-in');
      assert.deepEqual(await page.evaluate(() => JSON.parse(localStorage.getItem('ira-vocal-react-live'))), [0]);
      const firstWindow = windows.first();
      await firstWindow.tap();
      await dialog.waitFor();
      assert.ok(await dialog.getByRole('button', {name:'Нота уже получена'}).isDisabled());
      assert.match(await dialog.locator('.house-window-greeting').textContent(), /Снова вместе/);
      await dialog.getByRole('button', {name:'Закрыть', exact:true}).tap();
      if (reducedMotion === 'no-preference') {
        await page.getByRole('button', {name:'♪ Звук выкл.'}).tap();
        await firstWindow.tap();
        await dialog.waitFor();
        assert.equal(await page.evaluate(() => window.audioContextsOpened), 1, 'opt-in chime uses audio context');
        await dialog.getByRole('button', {name:'Закрыть', exact:true}).tap();
      }
      const demo = house.getByLabel('Предпросмотр всех уроков');
      await demo.check();
      assert.equal(await house.getByRole('progressbar').getAttribute('aria-valuenow'), '0');
      assert.equal(await house.locator('.story-window.locked').count(), 0);
      await windows.last().tap();
      await dialog.waitFor();
      assert.ok(await dialog.getByRole('heading', {name:'Твой голос — твоя история'}).isVisible());
      await finish.tap();
      await dialog.waitFor({state:'hidden'});
      assert.deepEqual(await page.evaluate(() => JSON.parse(localStorage.getItem('ira-vocal-react-demo'))), [24]);
      await demo.uncheck();
      assert.equal(await house.locator('.story-window.locked').count(), 24);
      await page.reload();
      assert.equal(await house.getByRole('progressbar').getAttribute('aria-valuenow'), '1');
      assert.equal(await house.locator('.story-window.done').count(), 1);
      console.log('PASS House shutters, availability, immediate practice, persistence and muted-by-default', label);
    } finally { await page.close(); }
  }
  await assertVisibleClock(browser,base);
}

export async function assertVisibleClock(browser,base){
  const page=await browser.newPage({viewport:{width:320,height:640},isMobile:true,hasTouch:true,timezoneId:'UTC',reducedMotion:'reduce'});
  const navigate=hash=>page.locator('.app-bottom-nav a[href="'+hash+'"]').tap();
  const advance=async ms=>{
    await page.clock.fastForward(ms);
    await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
  };
  const setHidden=hidden=>page.evaluate(hidden=>{
    Object.defineProperty(document,'hidden',{value:hidden,configurable:true});
    document.dispatchEvent(new Event('visibilitychange'));
  },hidden);
  try{
    await page.clock.install({time:new Date('2026-12-01T12:00:00Z')});
    await page.goto(base);
    await page.locator('.human-hero').waitFor();
    const countdown=page.locator('#house .advent-clock strong');
    const initial=await countdown.textContent();
    await advance(3100);
    assert.equal(await countdown.textContent(),initial,'Home must not tick the hidden House clock');
    await navigate('#basics');
    await page.locator('#basics').waitFor();
    await advance(3100);
    assert.equal(await countdown.textContent(),initial,'Learning must not tick the hidden House clock');

    await page.clock.setSystemTime(new Date('2026-12-02T18:00:00Z'));
    await navigate('#house');
    await countdown.waitFor();
    assert.equal(await page.locator('#house .story-window.locked').count(),23,'House uses the current day when opened');
    assert.match(await countdown.textContent(),/^00 : 0[56] : /,'House refreshes a stale countdown on entry');
    const active=await countdown.textContent();
    await advance(3100);
    assert.notEqual(await countdown.textContent(),active,'Visible House countdown must tick');

    await page.locator('#house .story-window').first().tap();
    const dialog=page.getByRole('dialog');
    const timer=dialog.locator('.practice strong');
    await dialog.getByRole('button',{name:'Старт',exact:true}).tap();
    const visibleValue=await timer.textContent();
    await setHidden(true);
    const hiddenCountdown=await countdown.textContent();
    await advance(12000);
    assert.equal(await timer.textContent(),visibleValue,'A background tab must not render practice ticks');
    assert.equal(await countdown.textContent(),hiddenCountdown,'A background tab must not render Advent ticks');
    await setHidden(false);
    await page.waitForFunction(()=>document.querySelector('.practice strong').textContent!=='05:00');
    assert.match(await timer.textContent(),/^04:[34]\d$/,'Practice catches up using real elapsed time when visible again');
    await dialog.getByRole('button',{name:'Пауза',exact:true}).tap();
    const pausedValue=await timer.textContent();
    await advance(5100);
    assert.equal(await timer.textContent(),pausedValue,'Pausing does not consume practice time');
    await dialog.getByRole('button',{name:'Старт',exact:true}).tap();
    await advance(300000);
    assert.equal(await timer.textContent(),'00:00');
    await dialog.getByRole('button',{name:'Начать снова',exact:true}).tap();
    assert.equal(await timer.textContent(),'05:00');
    await dialog.getByRole('button',{name:'Закрыть',exact:true}).tap();

    await navigate('#top');
    await page.locator('.human-hero').waitFor();
    const leftHouse=await countdown.textContent();
    await advance(3100);
    assert.equal(await countdown.textContent(),leftHouse,'Leaving the House stops its hidden timer');
    console.log('PASS clock sleeps on Home, Learning and background tabs, and catches up in House and practice');
  }finally{await page.close();}
}
