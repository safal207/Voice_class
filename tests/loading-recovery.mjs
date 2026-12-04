import assert from 'node:assert/strict';

export async function assertLoadingRecovery(browser,base,{screenshot=false}={}){
  for(const reducedMotion of ['no-preference','reduce']){
    const page=await browser.newPage({viewport:{width:320,height:640},isMobile:true,hasTouch:true,colorScheme:'dark',reducedMotion});
    const css='**/assets/*.css';
    const js='**/assets/*.js';
    try{
      // Check both a failure seen by the module and one that happens before it runs.
      let releaseScript,releaseStyles;
      const scriptGate=new Promise(resolve=>{releaseScript=resolve;});
      const stylesGate=new Promise(resolve=>{releaseStyles=resolve;});
      await page.route(js,async route=>{await scriptGate;await route.continue();});
      await page.route(css,async route=>{
        if(reducedMotion==='no-preference')await stylesGate;
        await route.abort();
      });
      try{
        await page.goto(new URL('#house',base).href,{waitUntil:'commit'});
        const boot=page.locator('#voice-boot');
        const fox=boot.locator('.fox-head');
        await fox.waitFor();
        const timing=await fox.evaluate(el=>[getComputedStyle(el).animationName,getComputedStyle(el).animationIterationCount]);
        assert.deepEqual(timing,reducedMotion==='reduce'?['none','1']:['fox-wait-look','2']);
        if(reducedMotion==='reduce')await page.locator('link[data-app-style-error]').waitFor({state:'attached'});
        releaseScript();
        if(reducedMotion==='no-preference'){
          await page.waitForLoadState('domcontentloaded');
          assert.equal(await boot.getAttribute('data-recovery'),null);
          releaseStyles();
        }
        await page.waitForFunction(()=>document.querySelector('#voice-boot')?.dataset.recovery==='error');
        assert.match(await boot.getByRole('status').textContent(),/Не удалось загрузить/);
        assert.equal(await fox.evaluate(el=>getComputedStyle(el).animationName),'none');
        assert.equal(await page.locator('.site').count(),0,'unstyled app must not mount');
        const retry=boot.getByRole('link',{name:'Обновить страницу'});
        await retry.waitFor();
        const box=await retry.boundingBox();
        assert.ok(box&&box.x>=0&&box.x+box.width<=320&&box.y+box.height<=640&&box.height>=44,'44px retry must fit above the fold at 320px');
        const contrast=await retry.evaluate(el=>{
          const luminance=color=>{
            const [r,g,b]=color.match(/[0-9.]+/g).slice(0,3).map(n=>Number(n)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);
            return .2126*r+.7152*g+.0722*b;
          };
          const values=[luminance(getComputedStyle(el).color),luminance(getComputedStyle(el.closest('#voice-boot')).backgroundColor)].sort((a,b)=>b-a);
          return (values[0]+.05)/(values[1]+.05);
        });
        assert.ok(contrast>=4.5,'retry needs contrast on the dark waiting screen');
        assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'waiting screen must not overflow');
        if(screenshot&&reducedMotion==='reduce')await page.screenshot({path:'artifacts/fox-loading-recovery-320.png'});
        await page.unroute(css);
        await retry.click();
        await page.locator('#house').waitFor();
        assert.equal(new URL(page.url()).hash,'#house','retry must retain a direct link');
        await boot.waitFor({state:'detached'});
      }finally{releaseScript();releaseStyles();}
    }finally{await page.close();}
  }

  const slow=await browser.newPage({viewport:{width:320,height:640},reducedMotion:'reduce'});
  let releaseStyles;
  const stylesGate=new Promise(resolve=>{releaseStyles=resolve;});
  try{
    await slow.clock.install();
    await slow.route('**/assets/*.css',async route=>{await stylesGate;await route.continue();});
    await slow.goto(base,{waitUntil:'domcontentloaded'});
    await slow.clock.fastForward(8050);
    const boot=slow.locator('#voice-boot[data-recovery="slow"]');
    await boot.getByRole('link',{name:'Обновить страницу'}).waitFor();
    assert.match(await boot.getByRole('status').textContent(),/дольше обычного/);
    releaseStyles();
    await slow.locator('.human-hero').waitFor();
    assert.equal(await slow.locator('#voice-boot').count(),0,'late CSS must still mount the app');
  }finally{releaseStyles();await slow.close();}
}
