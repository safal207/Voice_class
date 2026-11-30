import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { readFile, readdir, mkdir, writeFile, stat } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';
import path from 'node:path';

const budget=JSON.parse(await readFile(new URL('../performance-budget.json',import.meta.url),'utf8'));
const report={schema:1,profile:budget,commit:process.env.GITHUB_SHA||'local',method:'Cold Chromium navigation, local production preview, CDP throttling; lab only',assets:{},samples:[],metrics:{},checks:[]};
const check=(name,value,limit)=>{
  const pass=Number.isFinite(value)&&value<=limit;
  report.checks.push({name,value,limit,pass});
  console.log((pass?'PASS ':'FAIL ')+name+': '+value+' <= '+limit);
};
const median=values=>values.slice().sort((a,b)=>a-b)[Math.floor(values.length/2)];
const kib=n=>Math.ceil(n/1024*100)/100;
const root='dist',base='http://127.0.0.1:4178/Voice_class/';
let server,browser;
try{
  const files=await readdir(path.join(root,'assets'));
  for(const [ext,limit] of [['.js',budget.gzipJsKiB],['.css',budget.gzipCssKiB]]){
    const selected=files.filter(f=>f.endsWith(ext));
    if(!selected.length)throw Error('Missing built '+ext+' assets');
    const entries=await Promise.all(selected.map(async file=>({file,gzipBytes:gzipSync(await readFile(path.join(root,'assets',file))).length})));
    const size=kib(entries.reduce((n,x)=>n+x.gzipBytes,0));
    report.assets[ext]=entries;check('bundle '+ext+' gzip KiB',size,limit);
  }
  const gallery=path.join(root,'ira-gallery');
  const hero=await stat(path.join(gallery,'voice-by-ira-hero.webp'));
  check('hero KiB',kib(hero.size),budget.heroKiB);
  for(const file of (await readdir(gallery)).filter(f=>/\.(webp|jpg|jpeg|png|avif)$/i.test(f))){
    const size=kib((await stat(path.join(gallery,file))).size);
    check('gallery '+file+' KiB',size,budget.galleryImageKiB);
  }
  server=spawn('npm',['run','preview','--','--host','127.0.0.1','--port','4178','--strictPort'],{stdio:'inherit',detached:true});
  let ready=false;
  for(let i=0;i<60;i++){try{if((await fetch(base)).ok){ready=true;break;}}catch{}await new Promise(r=>setTimeout(r,500));}
  if(!ready)throw Error('Production preview failed to start: '+base);
  browser=await chromium.launch({headless:true});
  for(let i=0;i<budget.samples;i++){
    const context=await browser.newContext({viewport:budget.viewport,deviceScaleFactor:2,isMobile:true,hasTouch:true,reducedMotion:'reduce',serviceWorkers:'block'});
    try{
      const page=await context.newPage();
      const session=await context.newCDPSession(page);
      await session.send('Network.enable');
      await session.send('Network.setCacheDisabled',{cacheDisabled:true});
      await session.send('Network.emulateNetworkConditions',{offline:false,latency:budget.network.latencyMs,downloadThroughput:budget.network.downloadKbps*1000/8,uploadThroughput:budget.network.uploadKbps*1000/8,connectionType:'cellular4g'});
      await session.send('Emulation.setCPUThrottlingRate',{rate:budget.cpuSlowdown});
      await page.addInitScript(()=>{
        const data=window.__perfGate={lcp:0,cls:0,shiftTime:0,shiftStart:0,shiftWindow:0,tasks:[]};
        const observers=[];
        const watch=(type,fn)=>{const observer=new PerformanceObserver(list=>list.getEntries().forEach(fn));observer.observe({type,buffered:true});observers.push(observer);};
        watch('largest-contentful-paint',e=>{data.lcp=e.startTime;});
        watch('layout-shift',e=>{if(e.hadRecentInput)return;if(e.startTime-data.shiftTime>1000||e.startTime-data.shiftStart>5000){data.shiftStart=e.startTime;data.shiftWindow=0;}data.shiftTime=e.startTime;data.shiftWindow+=e.value;data.cls=Math.max(data.cls,data.shiftWindow);});
        watch('longtask',e=>{data.tasks.push({start:e.startTime,duration:e.duration});});
      });
      const failures=[];
      page.on('pageerror',e=>failures.push(e.message));
      page.on('response',response=>{if(response.url().startsWith(base)&&response.status()>=400)failures.push(response.status()+' '+response.url());});
      await page.goto(base,{waitUntil:'load',timeout:45000});
      await page.locator('.human-hero img').evaluate(img=>img.decode());
      await page.locator('.human-hero h1').waitFor();
      await page.waitForFunction(()=>window.__perfGate.lcp>0&&performance.getEntriesByName('first-contentful-paint').length>0,{},{timeout:20000});
      await page.waitForTimeout(1500);
      const measured=await page.evaluate(()=>{
        const data=window.__perfGate,fcp=performance.getEntriesByName('first-contentful-paint')[0].startTime;
        const nav=performance.getEntriesByType('navigation')[0];
        const resources=performance.getEntriesByType('resource');
        const tbt=data.tasks.filter(t=>t.start>=fcp).reduce((sum,t)=>sum+Math.max(0,t.duration-50),0);
        return {lcpMs:Math.round(data.lcp),fcpMs:Math.round(fcp),cls:Number(data.cls.toFixed(5)),tbtMs:Math.round(tbt),transferBytes:(nav.transferSize||0)+resources.reduce((n,r)=>n+(r.transferSize||0),0),resources:resources.length};
      });
      if(failures.length)throw Error('Page errors: '+failures.join('; '));
      if(!measured.transferBytes||!measured.lcpMs||!measured.fcpMs)throw Error('Missing performance measurements');
      report.samples.push(measured);
      console.log('Sample '+(i+1)+': '+JSON.stringify(measured));
    }finally{await context.close();}
  }
  const samples=report.samples;
  report.metrics={medianLcpMs:median(samples.map(x=>x.lcpMs)),medianFcpMs:median(samples.map(x=>x.fcpMs)),maxCls:Math.max(...samples.map(x=>x.cls)),medianTbtMs:median(samples.map(x=>x.tbtMs)),maxInitialTransferKiB:kib(Math.max(...samples.map(x=>x.transferBytes)))};
  for(const key of ['medianLcpMs','medianFcpMs','maxCls','medianTbtMs'])check(key,report.metrics[key],budget[key]);
  check('max initial transfer KiB',report.metrics.maxInitialTransferKiB,budget.initialTransferKiB);
}catch(error){report.error=String(error?.stack||error);console.error(report.error);}
finally{
  if(browser)await browser.close().catch(()=>{});
  if(server?.pid){try{process.kill(-server.pid,'SIGTERM');}catch{}}
  report.pass=!report.error&&report.samples.length===budget.samples&&report.checks.length>0&&report.checks.every(c=>c.pass);
  await mkdir('artifacts',{recursive:true});
  await writeFile('artifacts/performance.json',JSON.stringify(report,null,2)+'\n');
  if(process.env.GITHUB_STEP_SUMMARY){
    const lines=['## Performance gate — '+(report.pass?'PASS':'FAIL'),'','Cold mobile Chromium; 3 samples; local lab, not field Core Web Vitals.','','| Metric | Value | Budget | Result |','|---|---:|---:|---|',...report.checks.map(c=>'| '+c.name+' | '+c.value+' | '+c.limit+' | '+(c.pass?'PASS':'FAIL')+' |'),'','Full details: performance-report artifact.'];
    const {appendFile}=await import('node:fs/promises');
    await appendFile(process.env.GITHUB_STEP_SUMMARY,lines.join('\n')+'\n');
  }
  if(!report.pass)process.exitCode=1;
}
