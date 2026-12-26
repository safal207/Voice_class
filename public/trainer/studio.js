import {notes,staffY,hz,patterns,intervals,beatPatterns,gradeTaps,phrases} from './music.js';
import {estimatePitch,pitchCents,nearestMidi,createHold} from './pitch.js';

const $=id=>document.getElementById(id);
const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))??fallback;}catch{return fallback;}};
const save=(key,value)=>{try{localStorage.setItem(key,JSON.stringify(value));}catch{/* private mode */}};
const originLang=new URLSearchParams(location.search).get('lang');
const storedLanguage=()=>{try{return localStorage.getItem('voice-class-language-v1');}catch{return null;}};
let en=(['ru','en'].includes(originLang)?originLang:storedLanguage())==='en';
const tr=(ru,eng)=>en?eng:ru;
const choices={notes:['Ноты','Notes'],arpeggio:['Арпеджио','Arpeggios'],pitch:['Интонация','Pitch'],ear:['Слух','Ear'],rhythm:['Ритм','Rhythm']};
const hasMode=value=>value==='phrase'||Object.hasOwn(choices,value);
let mode=hasMode(location.hash.slice(1))?location.hash.slice(1):'notes';
const key='voice-class-trainer-progress-v1';
const saved=read(key,{});
const count=Object.fromEntries([...Object.keys(choices),'phrase'].map(id=>[id,Number.isSafeInteger(saved?.[id])&&saved[id]>=0?saved[id]:0]));
const pick=(length,previous=-1)=>{let value;do{value=Math.floor(Math.random()*length);}while(value===previous&&length>1);return value;};
let note=pick(notes.length),ear=pick(intervals.length),earRoot=55+pick(10),rhythm=0,tempo=76,root=60,pattern='major',played=false,solved=false;
let phraseIndex=0,phraseStep=0,phraseMisses=0;
let context, active=[], timers=[], version=0, tapState=null, installPrompt, installHelp=false, roundBusy=false;
const sum=()=>Object.values(count).reduce((a,b)=>a+b,0);
function progress(){$('progress').textContent=tr('Заданий выполнено: ','Exercises completed: ')+sum();}
function complete(){count[mode]++;save(key,count);progress();}
function status(value){$('status').textContent=value;}
function el(tag,props={},...children){
  const node=document.createElement(tag);for(const [k,v] of Object.entries(props)){if(k.startsWith('on'))node.addEventListener(k.slice(2),v);else node.setAttribute(k,v);}
  node.append(...children);return node;
}
const button=(text,action,attrs={})=>el('button',{type:'button',onclick:action,...attrs},text);
const pretty=midi=>{const names=tr(['До','До♯','Ре','Ми♭','Ми','Фа','Фа♯','Соль','Ля♭','Ля','Си♭','Си'],['C','C♯','D','E♭','E','F','F♯','G','A♭','A','B♭','B']);return names[midi%12]+(Math.floor(midi/12)-1);};

async function audio(){
  const Audio=window.AudioContext||window.webkitAudioContext;
  if(!Audio)throw Error('Audio unavailable');
  context??=new Audio();
  if(context.state!=='running')await context.resume();
  return context;
}
function tone(midi,time,duration=.32,click=false){
  const o=context.createOscillator(),g=context.createGain();
  o.type=click?'sine':'triangle';o.frequency.value=hz(midi);
  g.gain.setValueAtTime(.0001,time);g.gain.exponentialRampToValueAtTime(click?.15:.12,time+.015);
  g.gain.exponentialRampToValueAtTime(.0001,time+duration);
  o.connect(g);g.connect(context.destination);
  active.push(o);
  o.onended=()=>{active=active.filter(n=>n!==o);o.disconnect();g.disconnect();};
  o.start(time);o.stop(time+duration+.01);
}
function stop(){stopMic();document.body.dataset.playing='false';version++;for(const o of active){try{o.stop();}catch{}}active=[];for(const id of timers)clearTimeout(id);timers=[];tapState=null;roundBusy=false;document.querySelectorAll('.active').forEach(n=>n.classList.remove('active'));}
function later(fn,seconds){timers.push(setTimeout(fn,Math.max(0,seconds*1000)));}
async function play(sequence,seconds=.6,onStep,onEnd){
  stop();const token=version;
  try{
    await audio();
    if(token!==version)return;
    document.body.dataset.playing='true';const start=context.currentTime+.075;
    sequence.forEach((value,i)=>{tone(value,start+i*seconds,Math.min(.7,seconds*.83));if(onStep)later(()=>onStep(i),.075+i*seconds);});
    later(()=>{document.body.dataset.playing='false';onEnd?.();},.075+sequence.length*seconds);
  }catch{if(token===version)status(tr('Не удалось включить звук. Попробуй ещё раз.','Audio could not start. Tap again to retry.'));}
}
function staff(index,sequence=null){
  const indexes=sequence??[index];
  const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');
  const add=(name,attrs,content)=>{const n=document.createElementNS(ns,name);Object.entries(attrs).forEach(([k,v])=>n.setAttribute(k,v));if(content)n.textContent=content;svg.append(n);};
  svg.setAttribute('viewBox','0 0 300 128');svg.setAttribute('class','staff');svg.setAttribute('role','img');
  const locations=tr(['на добавочной линии под станом','под нижней линией','на первой линии','между первой и второй линиями','на второй линии','между второй и третьей линиями','на третьей линии'],['on the ledger line below the staff','in the space below the staff','on the first line','between the first and second lines','on the second line','between the second and third lines','on the third line']);
  svg.setAttribute('aria-label',tr('Скрипичный ключ: ','Treble clef: ')+indexes.map(i=>locations[i]).join(', '));
  [10,30,50,70,90].forEach(y=>add('line',{x1:24,x2:276,y1:y,y2:y,stroke:'currentColor','stroke-width':1.4}));
  // A treble clef drawn as a path so notation is independent of music-font availability.
  add('path',{d:'M50 104 C64 116 72 106 69 92 L57 31 C54 16 58 2 65 6 C77 13 61 39 48 52 C29 72 40 95 59 91 C76 87 76 65 61 64 C52 63 48 71 52 79',fill:'none',stroke:'currentColor','stroke-width':3,'stroke-linecap':'round'});
  indexes.forEach((value,i)=>{
    const y=staffY(value),x=sequence?98+i*(167/Math.max(4,indexes.length-1)):167;
    const cls=sequence?(i<phraseStep?'played':i===phraseStep?'current':'pending'):'current';
    if(value===0)add('line',{x1:x-18,x2:x+18,y1:y,y2:y,stroke:'currentColor','stroke-width':2});
    add('ellipse',{cx:x,cy:y,rx:11,ry:7,transform:'rotate(-19 '+x+' '+y+')',class:'note-head '+cls,fill:'currentColor'});
    add('line',{x1:x+10,x2:x+10,y1:y-2,y2:y-35,class:'note-stem '+cls,stroke:'currentColor','stroke-width':2});
  });
  return svg;
}
function next(){stop();solved=false;played=false;if(mode==='notes')note=pick(notes.length,note);if(mode==='ear'){ear=pick(intervals.length,ear);earRoot=55+pick(10);}render();}
function answers(labels,correct,feedback,enabled=true){
  return el('div',{class:'answers'},...labels.map((label,i)=>button(label,event=>{
    if(solved)return;
    const target=event.currentTarget;
    if(i===correct){
      solved=true;complete();target.classList.add('good');
      for(const b of target.parentElement.children)b.disabled=true;
      $('next').disabled=false;$('next').focus();status(feedback);
    }else{
      target.classList.add('try');target.disabled=true;
      const available=Array.from(target.parentElement.children).find(b=>!b.disabled);
      available?.focus();status(tr('Не совсем. Попробуй ещё.','Not quite. Try again.'));
    }
  },enabled?{}:{disabled:''})));
}
const heading=(label,help)=>[el('h2',{},label),el('p',{},help)];
function notesView(){
  return [...heading(tr('Прочитай ноту','Read the note'),tr('Найди ноту на нотном стане. Линии считаются снизу.','Name the note on the treble staff. Count the lines from the bottom.')),
    staff(note),answers(notes.map(n=>n.name[+en]),note,tr('Верно! Это ','Correct! That is ')+pretty(notes[note].midi)+'.'),
    el('div',{class:'row'},button(tr('Послушать ноту','Hear the note'),()=>play([notes[note].midi])),button(tr('Следующая','Next'),next,{id:'next',class:'primary',disabled:''})),el('a',{class:'phrase-link',href:'#phrase'},tr('Сыграть фразу →','Play a phrase →'))];
}
function phraseView(){
  const sequence=phrases[phraseIndex];
  const staffBox=el('div',{id:'phrase-staff'},staff(0,sequence));
  const next=button(tr('Следующая фраза','Next phrase'),()=>{
    phraseIndex=(phraseIndex+1)%phrases.length;phraseStep=0;phraseMisses=0;stop();render();
    $('piano-0').focus();
  },{id:'phrase-next',class:'primary',...(phraseStep===sequence.length?{}:{disabled:''})});
  const light=(right=false,wrong=-1)=>{
    staffBox.replaceChildren(staff(0,sequence));
    $('phrase-step').textContent=tr('Ноты: ','Notes: ')+phraseStep+'/'+sequence.length;
    notes.forEach((_,i)=>{const key=$('piano-'+i);key.classList.toggle('hint',phraseMisses>=2&&sequence[phraseStep]===i);key.classList.toggle('off-note',wrong===i);});
    if(right&&phraseStep===sequence.length){
      complete();next.disabled=false;
      status(tr('Фраза сыграна. Так держать!','Phrase complete. Nicely played!'));
    }
  };
  const pads=el('div',{class:'phrase-piano',role:'group','aria-label':tr('Белые клавиши','White keys')},...notes.map((n,i)=>button(n.name[+en],()=>{
    play([n.midi],.43);
    if(phraseStep===sequence.length)return;
    if(sequence[phraseStep]!==i){
      phraseMisses++;light(false,i);
      status(phraseMisses>=2?tr('Подсвечена нужная клавиша.','The right key is highlighted.'):tr('Посмотри на выделенную ноту и попробуй ещё.','Look at the highlighted note and try again.'));
      return;
    }
    phraseStep++;phraseMisses=0;status('');light(true);
  },{id:'piano-'+i,...(phraseMisses>=2&&sequence[phraseStep]===i?{class:'hint'}:{})})));
  return [...heading(tr('Сыграй фразу','Play the phrase'),tr('Нажимай белые клавиши. Следующая нота ждёт правильного ответа.','Tap the white keys. The next note waits for the correct answer.')),
    staffBox,el('div',{id:'phrase-step',class:'phrase-step','aria-live':'polite'},tr('Ноты: ','Notes: ')+phraseStep+'/'+sequence.length),pads,
    el('div',{class:'row'},button(tr('Послушать фразу','Hear the phrase'),()=>play(sequence.map(i=>notes[i].midi),.58)),next),
    el('a',{class:'phrase-link',href:'#notes'},tr('← К одиночным нотам','← Back to single notes'))];
}
function earView(){
  const labels=intervals.map(i=>i.name[+en]);
  return [...heading(tr('Узнай интервал','Name the interval'),tr('Послушай две ноты и определи расстояние между ними.','Listen to two notes and identify the distance between them.')),
    button(tr('Послушать','Listen'),()=>{const set=[earRoot,earRoot+intervals[ear].distance];play(set,.56,null,()=>{
      if(!played&&!solved){played=true;document.querySelectorAll('.answers button').forEach(b=>b.disabled=false);}
    });},{class:'primary'}),
    answers(labels,ear,tr('Верно! Полутонов: ','Correct! Semitones: ')+intervals[ear].distance+'.',played),
    button(tr('Следующий интервал','Next interval'),next,{id:'next',disabled:''})];
}
function select(label,values,value,change){
  const s=el('select',{onchange:e=>change(e.target.value)},...values.map(([k,t])=>el('option',{value:k},t)));s.value=value;
  return el('label',{},label,s);
}
function slider(label,change){
  const out=el('output',{},tempo+' BPM');
  return el('label',{},label+' ',out,el('input',{type:'range',min:50,max:120,value:tempo,'aria-label':label,oninput:e=>{tempo=Number(e.target.value);out.textContent=tempo+' BPM';change();}}));
}
function highlight(id,index){Array.from($(id).children).forEach((el,i)=>el.classList.toggle('active',i===index));}
function arpeggioView(){
  const label={major:tr('Мажорное арпеджио','Major arpeggio'),minor:tr('Минорное арпеджио','Minor arpeggio'),warm:tr('Распевка 1–2–3–4–5','Five-note warm-up')};
  const getNotes=()=>patterns[pattern].map(i=>root+i);
  function showSteps(){const list=$('steps');list.replaceChildren(...getNotes().map(n=>el('span',{},pretty(n))));}
  function changed(){stop();showSteps();status('');}
  return [...heading(tr('Спой по опоре','Sing along'),tr('Сначала послушай. Затем подпой на удобной высоте, не форсируя голос.','Listen first. Then sing along at a comfortable pitch without pushing.')),
    el('div',{class:'controls'},select(tr('Упражнение','Exercise'),Object.entries(label),pattern,v=>{pattern=v;changed();}),select(tr('Начальная нота','Starting note'),Array.from({length:25},(_,i)=>[48+i,pretty(48+i)]),root,v=>{root=Number(v);changed();}),slider(tr('Темп','Tempo'),()=>{stop();status('');})),
    el('div',{class:'steps',id:'steps'},...getNotes().map(n=>el('span',{},pretty(n)))),
    el('div',{class:'row'},button(tr('Играть','Play'),()=>{status('');play(getNotes(),60/tempo,i=>highlight('steps',i),()=>highlight('steps',-1));},{class:'primary'}),button(tr('Стоп','Stop'),()=>stop()),button(tr('Пропето','Practised'),e=>{stop();complete();e.currentTarget.disabled=true;status(tr('Практика отмечена. Высота голоса не измерялась.','Practice logged. Your vocal pitch was not measured.'));}))];
}
function rhythmView(){
  const beats=beatPatterns[rhythm];
  async function run(interactive){
    if(roundBusy)return;
    stop();const token=version;roundBusy=true;
    $('tap').disabled=true;status(tr('Приготовься…','Get ready…'));
    try{
      await audio();if(token!==version)return;
      document.body.dataset.playing='true';const beat=60/tempo,t0=context.currentTime+.08,first=t0+4*beat;
      for(let i=0;i<4;i++){tone(i===0?94:87,t0+i*beat,.075,true);later(()=>status(tr('Отсчёт: ','Count-in: ')+(i+1)),.08+i*beat);}
      if(interactive)later(()=>{tapState={first,beat,taps:[],expected:beats.map(i=>first+i*beat)};$('tap').disabled=false;status(tr('Тапай только там, где ●','Tap only where you see ●'));$('tap').focus();},.08+3.5*beat);
      for(let i=0;i<4;i++){
        if(!interactive&&beats.includes(i))tone(88,first+i*beat,.09,true);
        later(()=>{highlight('beats',i);if(!interactive)status(tr('Слушай рисунок','Listen to the pattern'));},.08+(4+i)*beat);
      }
      later(()=>{
        highlight('beats',-1);$('tap').disabled=true;roundBusy=false;document.body.dataset.playing='false';
        if(!interactive){status(tr('Теперь попробуй повторить.','Now try tapping it.'));return;}
        const result=gradeTaps(tapState.taps,tapState.expected,beat*.28);tapState=null;
        if(result.pass)complete();
        status(tr('Попадания: ','Hits: ')+result.hits+'/'+beats.length+tr('. Лишние: ','. Extra taps: ')+result.extra+'. '+(result.pass?tr('Точно!','Spot on!'):tr('Можно снизить темп.','Try slowing down.')));
      },.08+8*beat);
    }catch{if(token===version){roundBusy=false;status(tr('Звук недоступен. Попробуй ещё раз.','Audio unavailable. Try again.'));}}
  }
  return [...heading(tr('Повтори ритм','Tap the rhythm'),tr('Четыре щелчка для входа. Затем нажимай на ● и пропускай паузы ·.','Four clicks to count you in. Then tap on ● and skip the rests ·.')),
    el('div',{class:'controls'},slider(tr('Темп','Tempo'),()=>{stop();$('tap').disabled=true;status('');})),
    el('div',{class:'beats',id:'beats','aria-label':tr('Ритмический рисунок','Rhythm pattern')},...[0,1,2,3].map(i=>el('span',{class:beats.includes(i)?'':'rest'},beats.includes(i)?'●':'·'))),
    el('div',{class:'row'},button(tr('Послушать','Listen'),()=>run(false)),button(tr('Повторить','Try it'),()=>run(true),{class:'primary'}),button(tr('Другой рисунок','New pattern'),()=>{stop();rhythm=(rhythm+1)%beatPatterns.length;render();})),
    button(tr('Тапать здесь','Tap here'),()=>{if(tapState)tapState.taps.push(context.currentTime);},{class:'tap',id:'tap',disabled:''})];
}

// In this mode the reference tone and microphone never run together.
// Each successful hold earns at most one completion; nothing is recorded.
let targetMidi=60,micSession=null,micPending=false,micFrame=0;
function micButtons(){
  const start=$('pitch-start'),end=$('pitch-stop');
  if(start)start.disabled=micPending||!!micSession;
  if(end)end.disabled=!micPending&&!micSession;
}
function stopMic(){
  if(micFrame)cancelAnimationFrame(micFrame);micFrame=0;
  if(micSession){
    const {stream,source,analyser}=micSession;micSession=null;
    try{source.disconnect();analyser.disconnect();}catch{}
    stream.getTracks().forEach(track=>track.stop());
  }
  micPending=false;micButtons();
}
function resetPitchReadout(){
  $('detected-note').textContent='—';
  $('pitch-cents').textContent='—';
  $('pitch-direction').textContent=tr('Ждём голос','Waiting for your voice');
  $('pitch-meter').dataset.state='waiting';
  $('pitch-meter').style.setProperty('--pos','50%');
  $('pitch-hold').value=0;
  $('pitch-hold-label').textContent='0%';
}
function displayPitch(result,hold,time){
  const deviation=result?pitchCents(result.frequency,hz(targetMidi)):null;
  const midi=result?nearestMidi(result.frequency):null;
  const glyph=deviation===null?'—':(deviation>0?'+':'')+Math.round(deviation)+tr(' центов',' cents');
  $('detected-note').textContent=midi===null?'—':pretty(midi);
  $('pitch-cents').textContent=glyph;
  const state=deviation===null?'waiting':Math.abs(deviation)<=45?'good':deviation<0?'low':'high';
  const hints={waiting:tr('Ждём голос','Waiting for your voice'),good:tr('В ноте — удерживай','On pitch — hold steady'),low:tr('Чуть выше','Sing a little higher'),high:tr('Чуть ниже','Sing a little lower')};
  $('pitch-direction').textContent=hints[state];
  $('pitch-meter').dataset.state=state;
  $('pitch-meter').style.setProperty('--pos',(deviation===null?50:Math.max(3,Math.min(97,50+deviation/4)))+'%');
  const held=hold.update(deviation,time);
  $('pitch-hold').value=held.fraction;
  $('pitch-hold-label').textContent=Math.round(100*held.fraction)+'%';
  return held.complete;
}
async function startPitch(){
  if(micPending||micSession)return;
  stop();const token=version;
  resetPitchReadout();
  if(!navigator.mediaDevices?.getUserMedia){
    status(tr('Микрофон недоступен. Открой тренажёр по HTTPS или продолжи без микрофона.','Microphone unavailable. Open via HTTPS or practise without a microphone.'));return;
  }
  micPending=true;micButtons();status(tr('Разреши доступ к микрофону…','Allow microphone access…'));
  let incoming;
  try{
    await audio();
    if(token!==version)return;
    incoming=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false},video:false});
    // A user may leave the page or cancel while the permission prompt is open.
    if(token!==version||mode!=='pitch'||document.hidden){incoming.getTracks().forEach(t=>t.stop());return;}
    const source=context.createMediaStreamSource(incoming);
    const analyser=context.createAnalyser();
    analyser.fftSize=4096;
    source.connect(analyser); // Never connect live input to the speakers.
    micSession={stream:incoming,source,analyser};micPending=false;micButtons();
    const samples=new Float32Array(analyser.fftSize),hold=createHold();
    let lastSample=-Infinity;
    incoming.getAudioTracks().forEach(track=>track.addEventListener('ended',()=>{
      if(token===version&&micSession){stop();status(tr('Микрофон отключён. Попробуй снова.','Microphone disconnected. Try again.'));}
    },{once:true}));
    status(tr('Пой на удобной гласной «а» или «у», не форсируй.','Sing a comfortable “ah” or “oo”, without pushing.'));
    const tick=time=>{
      if(token!==version||!micSession)return;
      if(time-lastSample>=65){
        lastSample=time;
        analyser.getFloatTimeDomainData(samples);
        const result=estimatePitch(samples,context.sampleRate);
        if(displayPitch(result,hold,time)){
          complete();stop();$('pitch-direction').textContent=tr('Нота удержана!','Note held!');
          status(tr('Получилось! Попробуй соседнюю ноту или повтори.','Nice! Choose a nearby note or try again.'));return;
        }
      }
      micFrame=requestAnimationFrame(tick);
    };
    micFrame=requestAnimationFrame(tick);
  }catch(error){
    incoming?.getTracks().forEach(t=>t.stop());
    if(token===version){
      stop();
      status(error?.name==='NotAllowedError'?tr('Доступ к микрофону не предоставлен. Можно повторить или заниматься в других режимах.','Microphone permission was not granted. Retry or use other practice modes.'):tr('Не удалось включить микрофон. Проверь устройство и попробуй снова.','Could not start the microphone. Check your device and retry.'));
    }
  }
}
function pitchView(){
  return [...heading(tr('Попади в ноту','Match the note'),tr('Выбери удобную высоту. Сначала послушай пример, затем нажми «Петь» и спокойно удерживай ноту около секунды.','Choose a comfortable pitch. Hear the example, then press “Sing” and gently hold the note for about one second.')),
    el('div',{class:'controls'},select(tr('Целевая нота','Target note'),Array.from({length:29},(_,i)=>[48+i,pretty(48+i)]),targetMidi,v=>{stop();targetMidi=Number(v);render();})),
    el('div',{class:'pitch-board'},
      el('div',{class:'pitch-pair'},
        el('div',{},el('small',{},tr('Цель','Target')),el('strong',{id:'target-note'},pretty(targetMidi))),
        el('div',{},el('small',{},tr('Твой голос','Your voice')),el('strong',{id:'detected-note'},'—'))),
      el('div',{class:'pitch-direction',id:'pitch-direction'},tr('Ждём голос','Waiting for your voice')),
      el('div',{class:'pitch-meter',id:'pitch-meter','data-state':'waiting','aria-hidden':'true'},el('span',{class:'pitch-center'}),el('span',{class:'pitch-pointer'})),
      el('div',{class:'pitch-scale'},el('span',{},tr('Ниже','Low')),el('span',{},tr('В ноте','On pitch')),el('span',{},tr('Выше','High'))),
      el('output',{class:'pitch-cents',id:'pitch-cents','aria-label':tr('Отклонение от цели','Pitch deviation')},'—'),
      el('label',{class:'pitch-hold-label'},tr('Удержание','Hold'),el('span',{id:'pitch-hold-label'},'0%'),el('progress',{id:'pitch-hold',max:'1',value:'0'}))
    ),
    el('div',{class:'row'},button(tr('Послушать ноту','Hear note'),()=>{resetPitchReadout();status('');play([targetMidi],.9);}),button(tr('Петь','Sing'),startPitch,{id:'pitch-start',class:'primary'}),button(tr('Стоп','Stop'),()=>{stop();status(tr('Микрофон выключен.','Microphone off.'));},{id:'pitch-stop',disabled:''})),
    el('p',{class:'pitch-note'},tr('Микрофон нужен только в этом упражнении. Анализ происходит на устройстве; голос не записывается и никуда не отправляется. Лучше заниматься в тишине, по одной ноте.','The microphone is only used in this exercise. Analysis stays on your device; voice is not recorded or uploaded. Practise one note at a time in a quiet room.')),
    el('p',{class:'pitch-note'},tr('Это тренажёр высоты, а не оценка техники вокала. Если нота неудобна — смени её.','This is a pitch exercise, not a vocal technique assessment. Change any uncomfortable note.'))];
}

const views={pitch:pitchView,notes:notesView,phrase:phraseView,arpeggio:arpeggioView,ear:earView,rhythm:rhythmView};
function render(){
  document.body.dataset.mode=mode;
  document.documentElement.lang=en?'en':'ru';
  document.title=tr('Музыкальный тренажёр · Voice Class','Music trainer · Voice Class');
  $('back').href='../?lang='+(en?'en':'ru')+'#basics';$('back').textContent=tr('← К урокам','← Back to lessons');
  $('language').textContent=en?'Русский':'English';
  $('title').textContent=tr('Музыкальный тренажёр','Music practice studio');
  $('intro').textContent=tr('Ноты, голос, слух, ритм','Notes, voice, ear, rhythm');
  $('privacy').textContent=tr('Без аккаунта. Микрофон только в режиме интонации с твоего разрешения. Прогресс сохраняется в браузере.','No account. Microphone only in pitch mode with permission. Progress stays in this browser.');
  $('install').textContent=tr('На главный экран','Add to Home Screen');
  $('install').hidden=matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
  $('install-help').textContent=installHelp?tr('На iPhone: Safari → Поделиться → На экран «Домой». На Android: меню Chrome → Установить приложение или Добавить на главный экран.','On iPhone: Safari → Share → Add to Home Screen. On Android: Chrome menu → Install app or Add to Home screen.'):'';
  $('modes').setAttribute('aria-label',tr('Режим тренировки','Practice mode'));
  const marks={notes:'♫',arpeggio:'⌁',pitch:'◎',ear:'◉',rhythm:'▥'};
  $('modes').replaceChildren(...Object.entries(choices).map(([id,label])=>{
    const tab=button(label[+en],()=>{if(mode!==id)location.hash=id;},{'aria-pressed':String(id===mode||(id==='notes'&&mode==='phrase'))});
    tab.prepend(el('span',{class:'mode-mark','aria-hidden':'true'},marks[id]));
    return tab;
  }));
  const labels={notes:['01 / ЧТЕНИЕ С ЛИСТА','01 / SIGHT READING'],phrase:['01 / ПРАКТИКА НА КЛАВИШАХ','01 / KEYBOARD PRACTICE'],arpeggio:['02 / ГОЛОС','02 / VOICE'],pitch:['03 / ИНТОНАЦИЯ','03 / PITCH'],ear:['04 / ТРЕНИРОВКА СЛУХА','04 / EAR TRAINING'],rhythm:['05 / ПУЛЬС','05 / TIMING']};
  $('exercise').replaceChildren(el('div',{class:'mode-label'},labels[mode][+en]),...views[mode](),el('p',{id:'status',class:'status',role:'status'}));

  progress();
}
$('language').onclick=()=>{stop();en=!en;try{localStorage.setItem('voice-class-language-v1',en?'en':'ru');}catch{}const url=new URL(location.href);url.searchParams.set('lang',en?'en':'ru');history.replaceState(null,'',url);played=false;solved=false;render();};
window.addEventListener('hashchange',()=>{stop();const value=location.hash.slice(1);mode=hasMode(value)?value:'notes';solved=false;played=false;render();$('modes').querySelector('[aria-pressed=true]')?.focus();});
window.addEventListener('pagehide',stop);
document.addEventListener('visibilitychange',()=>{if(document.hidden){stop();const tap=$('tap');if(tap)tap.disabled=true;status('');}});
window.addEventListener('beforeinstallprompt',event=>{event.preventDefault();installPrompt=event;});
window.addEventListener('appinstalled',()=>{$('install').hidden=true;$('install-help').textContent='';});
$('install').onclick=async()=>{if(installPrompt){const p=installPrompt;installPrompt=null;try{await p.prompt();return;}catch{/* use manual instructions */}}installHelp=!installHelp;$('install-help').textContent=installHelp?tr('На iPhone: Safari → Поделиться → На экран «Домой». На Android: меню Chrome → Установить приложение или Добавить на главный экран.','On iPhone: Safari → Share → Add to Home Screen. On Android: Chrome menu → Install app or Add to Home screen.'):'';};
render();
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});
