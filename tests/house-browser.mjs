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
}
