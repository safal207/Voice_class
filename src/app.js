export function makeApp(React, lessons, portrait, foxArtwork='') {
  const h=React.createElement;
  // foxArtwork is the bundled local SVG, never user- or remotely supplied markup.
  const foxMarkup={__html:foxArtwork};
  const mascot=(className,mood='rest')=>h('span',{className:'vocal-fox '+className,'data-fox-mood':mood,'aria-hidden':true,dangerouslySetInnerHTML:foxMarkup});
  const vocalGoals=[['joy','Петь для радости','Начать с комфортных звуков и любимых мелодий.'],['song','Спеть любимую песню','Выбрать песню и разобрать её небольшими фразами.'],['confidence','Звучать увереннее','Постепенно исследовать свободное звучание и удобный диапазон.'],['emotion','Выражать эмоции','Исследовать интонацию, смысл слов и выразительность.'],['dream','Осуществить давнюю мечту','Выбрать посильную первую музыкальную цель.'],['stage','Подготовиться к выступлению','Обсудить репертуар, фразировку и подготовку к выступлению.']];
  const experiences=[['new','Никогда не занимался вокалом'],['return','Когда-то пел, хочу вернуться'],['active','Уже занимаюсь или выступаю']];
  const obstacles=[['confidence','Стесняюсь своего голоса'],['technique','Хочу понять технику'],['time','Трудно найти время'],['unknown','Пока не знаю / просто хочу попробовать']];

  const feedPosts=[
    {id:'voice-dream',tag:'ЗНАКОМСТВО',title:'4 повода начать петь',tone:'rose',slides:[
      ['Хочется петь, но ты стесняешься?','Начать можно с любимой мелодии и комфортного для тебя темпа.'],
      ['Мечтаешь спеть любимую песню?','Выбери песню, которая вызывает эмоции. Не обязательно начинать с самой сложной.'],
      ['Хочешь звучать увереннее?','На занятиях можно исследовать свой диапазон и постепенно знакомиться с техникой.'],
      ['У каждого голоса своя история','Ответь на три вопроса и обсуди первый шаг с преподавателем.']]},
    {id:'voice-breath',tag:'МАЛЕНЬКАЯ ПРАКТИКА',title:'Три минуты для знакомства с голосом',tone:'forest',slides:[
      ['Начни без спешки','Устройся удобно. Не нужно брать высокие ноты или петь громко.'],
      ['Послушай своё дыхание','Дыши естественно, без задержек и усилия.'],
      ['Выбери удобный звук','Попробуй негромко напеть знакомую мелодию. При дискомфорте остановись.'],
      ['Хочешь индивидуальную обратную связь?','Обсуди с преподавателем упражнения, которые подойдут именно тебе.']]},
    {id:'voice-song',tag:'МУЗЫКАЛЬНАЯ ИСТОРИЯ',title:'Как выбрать свою первую песню',tone:'gold',slides:[
      ['Песня, которую хочется петь','Вспомни мелодию, которую любишь слушать.'],
      ['Не обязательно петь как оригинал','На первом шаге важнее комфорт, чем подражание исполнителю.'],
      ['Начни с одной фразы','Послушай короткий фрагмент, затем попробуй напеть его в удобном темпе.'],
      ['Давай обсудим твою песню','Выбери цель в личном маршруте и познакомься с преподавателем.']]}
  ];
  const basics=[
    {id:'breath',title:'Дыхание',icon:'joy',theory:'Для начала достаточно спокойного естественного дыхания. Не нужно набирать воздух через силу или задерживать дыхание.',practice:'Сделай два обычных вдоха и выдоха. Дыши без усилия. При дискомфорте остановись.',question:'Как начать знакомство с дыханием?',options:['Набрать как можно больше воздуха','Дышать спокойно, без усилия','Задержать дыхание надолго'],answer:1,explanation:'Спокойное дыхание без усилия — подходящий первый шаг. Индивидуальные дыхательные упражнения лучше обсудить с педагогом.'},
    {id:'pitch',title:'Высота звука',icon:'song',theory:'Высота звука — то, насколько низким или высоким он воспринимается. Громкость — другое свойство звука.',practice:'Послушай две ноты ниже. Сравни их высоту: сначала низкая, потом высокая. Повторять голосом не нужно.',question:'Что изменяется, когда нота становится выше?',options:['Только громкость','Только длительность','Высота звука'],answer:2,explanation:'Высота и громкость независимы: высокую ноту можно спеть тихо, а низкую — громче.'},
    {id:'rhythm',title:'Ритм',icon:'active',theory:'Ритм — организация звуков и пауз во времени. Пульс помогает держать равномерное движение.',practice:'Отбей четыре спокойных удара. Нажми кнопку в одном темпе или постучи пальцем по столу. Заметь паузы между ударами.',question:'Что помогает почувствовать равномерный пульс?',options:['Повторять удары через примерно равные интервалы','Каждый раз резко менять темп','Петь только громкие звуки'],answer:0,explanation:'Равномерные интервалы помогают почувствовать пульс. Ритмический рисунок может быть разнообразнее.'},
    {id:'diction',title:'Дикция',icon:'emotion',theory:'Дикция помогает слушателю различать слова. Чёткость речи не требует напряжения челюсти или чрезмерной громкости.',practice:'Произнеси одну короткую фразу из любимой песни в обычном разговорном темпе, затем повтори чуть медленнее.',question:'Что важно при знакомстве с дикцией?',options:['Сильно сжимать челюсть','Произносить слова понятно, без лишнего напряжения','Ускоряться любой ценой'],answer:1,explanation:'Понятное и комфортное произнесение слов важнее скорости и громкости.'},
    {id:'expression',title:'Выразительность',icon:'dream',theory:'Музыкальная выразительность связана со смыслом текста, фразировкой и изменением динамики. Не существует единственного правильного чувства для песни.',practice:'Прочитай одну строку песни с двумя разными эмоциональными оттенками. Не нужно петь, если не хочется.',question:'Как исследовать выразительность?',options:['Всегда петь одинаково громко','Копировать чужую манеру без изменений','Попробовать разные интонации и подумать о смысле слов'],answer:2,explanation:'Разные интонации помогают исследовать смысл и собственную интерпретацию.'}
  ];
  const basicsHints={
    breath:'Начни с привычного вдоха и выдоха. Ни объём воздуха, ни длительность задержки здесь не цель.',
    pitch:'Представь одну и ту же ноту сначала тихо, потом громко. Её высота не меняется.',
    rhythm:'Представь равномерное тиканье часов. Обрати внимание на промежутки между ударами.',
    diction:'Слушателю должно быть понятно каждое слово. Сильнее сжимать челюсть или ускоряться для этого не нужно.',
    expression:'Подумай, как одна фраза звучит с разным настроением. Не обязательно менять громкость или копировать певца.'
  };
  const basicsKey='voice-by-ira-basics-v1';
  const pointsPerLesson=10;
  const loadBasics=()=>{try{const values=JSON.parse(localStorage.getItem(basicsKey)||'[]');return Array.isArray(values)?basics.filter(l=>values.includes(l.id)).map(l=>l.id):[];}catch{return [];}};
  const appNav=[['home','#top','Главная','home'],['seasonal','#house','Домик','house'],['learn','#basics','Учиться','learn']];
  const pageForHash=hash=>{const key=String(hash||'').replace(/^#/,'');if(key==='basics'||basics.some(l=>key==='basics-'+l.id))return 'learn';if(['lab','studio','basic-route'].includes(key))return 'learn';if(['feed','share','journey','contacts','start'].includes(key)||key.startsWith('post-voice-'))return 'home';if(['house','gift','advent'].includes(key))return 'seasonal';return 'home';};
  const trainerItems={school:{title:'Основы вокала',hash:'#basics'},lab:{title:'Музыкальная лаборатория',hash:'#lab'},...Object.fromEntries(basics.map(l=>[l.id,{title:'Урок вокала: '+l.title,hash:'#basics-'+l.id}]))};
  const trainerStorage='voice-by-ira-trainer-likes-v1';
  const loadTrainerLikes=()=>{try{const value=JSON.parse(localStorage.getItem(trainerStorage)||'{}');return Object.fromEntries(Object.keys(trainerItems).map(id=>[id,value?.[id]===true]));}catch{return {};}};
  const feedStorage='voice-by-ira-feed-v1';
  const loadFeedLikes=()=>{try{const value=JSON.parse(localStorage.getItem(feedStorage)||'{}');return Object.fromEntries(feedPosts.map(p=>[p.id,value?.[p.id]===true]));}catch{return {};}};
  const feedCountsKey='voice-class-story-counts-v1';
  const emptyCounts={views:0,likes:0,shares:0};
  const loadFeedCounts=()=>{try{
    const saved=JSON.parse(localStorage.getItem(feedCountsKey)||'{}'),legacy=loadFeedLikes();
    return Object.fromEntries([...feedPosts.map(p=>p.id),'teacher'].map(id=>[id,Object.fromEntries(Object.keys(emptyCounts).map(key=>{
      const value=saved?.[id]?.[key];return [key,Number.isSafeInteger(value)&&value>=0?value:key==='likes'&&legacy[id]?1:0];
    }))]));
  }catch{return {};}};
  const chapters=[{title:'Первые звуки',start:0,end:6,symbol:'✧',theme:'breath'},{title:'Комната голоса',start:6,end:13,symbol:'♫',theme:'voice'},{title:'Музыкальная гостиная',start:13,end:20,symbol:'♥',theme:'emotion'},{title:'Чердак мечты',start:20,end:25,symbol:'★',theme:'dream'}];
  const adventEnd=+new Date(2026,11,25);
  const ornaments=['Золотая гирлянда','Звезда на крыше','Рождественский венок','Праздничные фонари','Финальное сияние'];
  const contact={instagram:'https://www.instagram.com/iren_sonora/',name:'Педагог по вокалу',telegram:'https://t.me/Sunrise1604',handle:'@Sunrise1604',phone:'+7 (985) 969-11-50',tel:'tel:+79859691150'};
  const load=(demo)=>{try {const a=JSON.parse(localStorage.getItem('ira-vocal-react-'+(demo?'demo':'live'))||'[]');return Array.isArray(a)?[...new Set(a.filter(x=>Number.isInteger(x)&&x>=0&&x<25))]:[]}catch{return []}};
  const save=(demo,done)=>{try{localStorage.setItem('ira-vocal-react-'+(demo?'demo':'live'),JSON.stringify(done))}catch{}};
  return class App extends React.Component {
    constructor(props){super(props);const savedBasics=loadBasics();this.state={appView:pageForHash(typeof location==='undefined'?'':location.hash),demo:false,portraitState:'loading',done:load(false),selected:null,sound:false,now:Date.now(),practiceEnd:0,practiceRemaining:300,labNote:null,beatTaps:[],goal:'',feeling:'',labError:'',shareStatus:'',houseNotice:'',houseFoxReward:null,feedIndex:{},feedLikes:loadFeedLikes(),feedCounts:loadFeedCounts(),feedStatus:{},trainerLikes:loadTrainerLikes(),trainerStatus:{},basicsDone:savedBasics,basicsIndex:Math.max(0,basics.findIndex(l=>!savedBasics.includes(l.id))),basicsPractice:false,basicsAnswer:null,basicsCelebrate:'',basicsReplay:false,basicsTaps:0,basicsLinkNotice:'',journeyStep:0,experience:'',obstacle:'',routeStatus:''};this.dialog={current:null};this.setDialog=node=>{this.dialog.current=node};}
    unlocked(i){return this.state.demo||new Date()>=new Date(2026,11,i+1);}
    playChime(){if(!this.state.sound)return;try{const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;const ctx=this.audio||(this.audio=new Audio());ctx.resume().then(()=>{[523.25,659.25,783.99].forEach((freq,j)=>{const t=ctx.currentTime+j*.11,o=ctx.createOscillator(),g=ctx.createGain();o.type='sine';o.frequency.value=freq;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.035,t+.025);g.gain.exponentialRampToValueAtTime(.0001,t+.4);o.connect(g);g.connect(ctx.destination);o.start(t);o.stop(t+.42);});}).catch(()=>{});}catch{}}
    open(i){
      if(i!=='booking'&&(!Number.isInteger(i)||i<0||i>=lessons.length))return;
      if(Number.isInteger(i)&&this.unlocked(i))this.playChime();
      this.setState({selected:i,practiceEnd:0,practiceRemaining:300},()=>{
        if(this.dialog.current&&!this.dialog.current.open)this.dialog.current.showModal();
      });
    }
    close(){this.dialog.current.close();}
    complete(){const i=this.state.selected;if(!Number.isInteger(i)||!this.unlocked(i)||this.state.done.includes(i))return;const done=[...this.state.done,i];save(this.state.demo,done);const ornament=done.length%5===0?ornaments[done.length/5-1]:'';
      this.setState({done,houseNotice:'Нота за день '+(i+1)+' добавлена. '+(ornament?'Открыто украшение: '+ornament+'.':''),houseFoxReward:{day:i+1,ornament}});
      this.close();
      clearTimeout(this.houseFoxTimeout);
      this.houseFoxTimeout=setTimeout(()=>this.setState({houseFoxReward:null}),2600);}
    syncClock(){
      const {appView,now,practiceEnd}=this.state;
      // The seasonal countdown and an active practice are the only second-by-second UI.
      const ticks=!document.hidden&&((appView==='seasonal'&&now<adventEnd)||practiceEnd>now);
      if(ticks&&this.clock==null)this.clock=setInterval(()=>this.setState({now:Date.now()}),1000);
      if(!ticks&&this.clock!=null){clearInterval(this.clock);this.clock=null;}
    }
    componentDidMount(){
      this.feedSeen=new Set();
      if(typeof IntersectionObserver==='function'){
        this.feedObserver=new IntersectionObserver(entries=>{
          for(const entry of entries){
            if(!entry.isIntersecting||entry.intersectionRatio<.5||document.hidden)continue;
            const id=entry.target.id.slice('slides-'.length);
            if(this.feedSeen.has(id))continue;
            this.feedSeen.add(id);this.feedObserver.unobserve(entry.target);this.bumpFeed(id,'views');
          }
        },{threshold:.5});
        for(const post of feedPosts){const stage=document.getElementById('slides-'+post.id);if(stage)this.feedObserver.observe(stage);}
      }
      this.onClockVisibility=()=>{
        if(!document.hidden&&(this.state.appView==='seasonal'||this.state.practiceEnd)){
          this.setState({now:Date.now()},()=>this.syncClock());
        }else this.syncClock();
      };
      document.addEventListener('visibilitychange',this.onClockVisibility);
      this.onAppHash=()=>{
        const hash=window.location.hash,view=pageForHash(hash),lessonIndex=basics.findIndex(l=>hash==='#basics-'+l.id);
        const locked=lessonIndex>=0&&!this.basicUnlocked(lessonIndex);
        this.setState({appView:view,basicsLinkNotice:locked?'Урок «'+basics[lessonIndex].title+'» откроется после предыдущих. Пока можно пройти доступный урок.':'',...(view==='seasonal'?{now:Date.now()}:{houseFoxReward:null}),...(view!=='learn'?{basicsCelebrate:''}:{})},()=>{
          if(lessonIndex>=0&&!locked){
            this.selectBasic(lessonIndex,{focus:true});
            return;
          }
          requestAnimationFrame(()=>{
            const storyLink=hash.match(/^#post-(voice-[a-z]+)-slide-([1-4])$/);
            if(storyLink&&feedPosts.some(post=>post.id===storyLink[1])){
              this.feedGo(storyLink[1],Number(storyLink[2])-1,true);
              document.getElementById('post-'+storyLink[1])?.scrollIntoView({block:'start',behavior:'instant'});
              return;
            }
            const target=document.getElementById(locked?'basics':hash==='#gallery'?'lessons':['#gift','#advent'].includes(hash)?'house':['#post-christmas-sheet-music','#post-christmas-music-light'].includes(hash)?'feed':hash.slice(1));
            if(target)target.scrollIntoView({block:'start',behavior:'instant'});else window.scrollTo(0,0);
          });
        });
      };
      window.addEventListener('hashchange',this.onAppHash);
      if(window.location.hash)this.onAppHash();
      this.syncClock();
    }
    componentDidUpdate(_props,prev){
      const {appView,now,practiceEnd}=this.state;
      if(prev.appView!==appView||prev.now!==now||prev.practiceEnd!==practiceEnd)this.syncClock();
    }
    componentWillUnmount(){this.feedObserver?.disconnect();if(this.onAppHash)window.removeEventListener('hashchange',this.onAppHash);if(this.onClockVisibility)document.removeEventListener('visibilitychange',this.onClockVisibility);clearInterval(this.clock);clearTimeout(this.noteTimeout);clearTimeout(this.houseFoxTimeout);if(this.audio)this.audio.close().catch(()=>{});}
    countdown(){const now=this.state.now;const first=+new Date(2026,11,1);let target=first,label='До первого окна';if(now>=first&&now<adventEnd){const t=new Date(now);t.setHours(24,0,0,0);target=+t;label='До следующего окна';}else if(now>=adventEnd)return null;const n=Math.max(0,Math.ceil((target-now)/1000));return {label,parts:[Math.floor(n/86400),Math.floor(n/3600)%24,Math.floor(n/60)%60,n%60]};}
    practiceLeft(now=this.state.now){return Math.max(0,this.state.practiceEnd?Math.ceil((this.state.practiceEnd-now)/1000):this.state.practiceRemaining);}
    togglePractice(){const now=Date.now(),n=this.practiceLeft(now);if(this.state.practiceEnd&&n>0)this.setState({practiceEnd:0,practiceRemaining:n,now});else this.setState({practiceEnd:now+(n||300)*1000,now,practiceRemaining:n||300});}
    contactLinks(){return h('div',{className:'contact-links'},h('a',{className:'cta contact-primary',href:contact.telegram,target:'_blank',rel:'noopener noreferrer'},'Написать в Telegram ↗'),h('a',{className:'contact-phone',href:contact.tel},'Позвонить: '+contact.phone));}
    playNote(i){const notes=[261.63,293.66,329.63,349.23,392,440,493.88,523.25];if(!Number.isInteger(i)||i<0||i>=notes.length)return;this.setState({labNote:i,labError:''});clearTimeout(this.noteTimeout);this.noteTimeout=setTimeout(()=>this.setState({labNote:null}),350);try{const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)throw Error('audio');const ctx=this.audio||(this.audio=new Audio());ctx.resume().then(()=>{const t=ctx.currentTime,o=ctx.createOscillator(),g=ctx.createGain();o.type='sine';o.frequency.value=notes[i];g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.085,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+.55);o.connect(g);g.connect(ctx.destination);o.start(t);o.stop(t+.56);}).catch(()=>this.setState({labError:'Звук недоступен. Проверь настройки устройства.'}));}catch{this.setState({labError:'Звук недоступен в этом браузере.'});}}
    tapRhythm(t=Date.now()){this.setState(s=>({beatTaps:[...s.beatTaps.slice(-5),t]}));}
    rhythmBpm(taps){if(taps.length<3)return null;const span=taps[taps.length-1]-taps[0];return span>0?Math.round(60000*(taps.length-1)/span):null;}
    routeResult(){
      const g=vocalGoals.find(x=>x[0]===this.state.goal),e=experiences.find(x=>x[0]===this.state.experience),o=obstacles.find(x=>x[0]===this.state.obstacle);
      if(!g||!e||!o)return null;
      const start=e[0]==='new'?'Знакомство с голосом и комфортная разминка.':e[0]==='return'?'Мягкое возвращение к пению без сравнения с прошлым.':'Обсуждение текущего опыта и следующей музыкальной цели.';
      const support=o[0]==='confidence'?'Спокойный темп и бережная обратная связь.':o[0]==='technique'?'Вопросы о дыхании, опоре и технике.':o[0]==='time'?'Обсудить удобный формат и время занятий.':'Начать с знакомства и уточнить потребности.';
      return {goal:g[1],experience:e[1],obstacle:o[1],steps:[start,g[2],support],message:'Здравствуйте! Хочу обсудить индивидуальные занятия вокалом. Моя цель: '+g[1]+'. Мой опыт: '+e[1]+'. Что важно: '+o[1]+'. Подскажите, пожалуйста, подходящий формат, стоимость и время.'};
    }
    resetRoute(){this.setState({journeyStep:0,goal:'',experience:'',obstacle:'',routeStatus:''});}
    chooseRoute(key,value,step){this.setState({[key]:value,journeyStep:step,routeStatus:''});}
    nativeRouteHref(){const route=this.routeResult();return route?'tg://resolve?domain='+encodeURIComponent(contact.handle.slice(1))+'&text='+encodeURIComponent(route.message):'tg://resolve?domain='+encodeURIComponent(contact.handle.slice(1));}
    async copyRoute(){const route=this.routeResult();if(!route)return;try{await navigator.clipboard.writeText(route.message);this.setState({routeStatus:'Текст скопирован. Открой чат преподавателя, вставь сообщение и нажми «Отправить».'});}catch{const field=this.routeDraftField;if(field){field.focus();field.select();try{if(document.execCommand('copy')){this.setState({routeStatus:'Текст скопирован. Вставь его в чат преподавателя и отправь.'});return;}}catch{}}this.setState({routeStatus:'Скопируй выделенный текст вручную, затем открой чат преподавателя.'});}}
    studioIcon(name){
      const paths={
        mic:['M9 5a3 3 0 0 1 6 0v7a3 3 0 0 1-6 0Z','M5 10v2a7 7 0 0 0 14 0v-2M12 19v4M8 23h8','M9 7h3m-3 3h3m3-3h-1m1 3h-1'],
        headphones:['M3 13v-2a9 9 0 0 1 18 0v2','M3 13h3a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Zm18 0h-3a2 2 0 0 0-2 2v4a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2Z'],
        speaker:['M6 2h12a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Z','M12 5a2 2 0 1 0 0 4 2 2 0 0 0 0-4Zm0 6a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z'],
        joy:['M12 3v3m0 12v3M3 12h3m12 0h3M5.6 5.6l2 2m8.8 8.8 2 2m0-12.8-2 2m-8.8 8.8-2 2','M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z'],
        song:['M10 18V5l10-2v13M10 8l10-2','M10 18a3.5 2.5 0 1 1-7 0 3.5 2.5 0 0 1 7 0Zm10-2a3.5 2.5 0 1 1-7 0 3.5 2.5 0 0 1 7 0Z'],
        confidence:['M12 2l2.9 6.1 6.6.9-4.8 4.7 1.1 6.6-5.8-3.1-5.8 3.1 1.1-6.6L2.5 9l6.6-.9Z'],
        emotion:['M12 20 4.5 12.5C-1 7 6.2 1.3 12 7c5.8-5.7 13 0 7.5 5.5Z','M4 13h4l2-4 3 7 2-3h5'],
        dream:['M12 2l2 6 6 2-6 2-2 6-2-6-6-2 6-2Z','M20 15v6m-3-3h6M5 17v4m-2-2h4'],
        stage:['M4 3h16M5 3v16m14-16v16M3 21h18','M5 4c0 6 2 8 6 9H5m14-9c0 6-2 8-6 9h6'],
        new:['M3 20c0-6 4-9 9-9s9 3 9 9','M12 3a3 3 0 1 0 0 6 3 3 0 0 0 0-6Zm7 7v5m-2.5-2.5h5'],
        return:['M4 9a9 9 0 1 1 0 7M4 9V3m0 6h6','M12 7v6l4 2'],
        active:['M3 17h4V9H3ZM10 17h4V4h-4Zm7 0h4v-6h-4ZM2 21h20'],
        technique:['M2 12h3l2-7 4 14 3-10 3 5 2-2h3'],
        time:['M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Z','M12 6v6l4 2'],
        unknown:['M9 7a3 3 0 1 1 5 2.2c-2 1.2-2 1.8-2 3.8M12 17h.01','M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Z'],
        shy:['M3 12s3-7 9-7 9 7 9 7-3 7-9 7-9-7-9-7Z','M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6ZM3 3l18 18']
      };
      return h('svg',{className:'studio-icon',viewBox:'0 0 24 24',fill:'none',stroke:'currentColor',strokeWidth:1.55,strokeLinecap:'round',strokeLinejoin:'round','aria-hidden':true},(paths[name]||paths.mic).map((d,i)=>h('path',{key:i,d})));
    }
    routeArt(key,id){return key==='obstacle'&&id==='confidence'?'shy':id;}
    renderStudio(){
      const playing=this.state.labNote!==null;
      return h('section',{className:'studio-experience',id:'studio','aria-labelledby':'studio-title'},
        h('div',{className:'studio-scene'+(playing?' playing':'')},h('div',{className:'studio-speaker left'},this.studioIcon('speaker')),h('div',{className:'studio-console'},h('div',{className:'studio-halo'},this.studioIcon('headphones')),h('div',{className:'studio-mic'},this.studioIcon('mic')),h('div',{className:'studio-wave','aria-hidden':true},Array.from({length:15},(_,i)=>h('i',{key:i,style:{'--bar':(8+(i*19)%28)+'px','--delay':(i%5*.08)+'s'}})))),h('div',{className:'studio-speaker right'},this.studioIcon('speaker'))),
        h('div',{className:'studio-copy'},h('div',{className:'human-kicker'},'МУЗЫКАЛЬНОЕ ПРОСТРАНСТВО'),h('h2',{id:'studio-title'},'Услышь себя.'),h('p',null,'Микрофон, наушники, звук. Сделай первое маленькое музыкальное открытие прямо здесь.'),h('div',{className:'studio-actions'},h('button',{className:'human-primary',onClick:()=>this.playNote(0)},'Прослушать ноту До'),h('a',{href:'#lab'},'Открыть музыкальную лабораторию →')),h('p',{className:'studio-note',role:'status'},this.state.labError||'Демонстрационный звук. Микрофон устройства не включается, запись не ведётся. Иллюстрация студийной атмосферы.')));
    }
    renderHumanHero(){
      return h('section',{className:'human-hero story-hero',id:'intro','aria-labelledby':'human-title'},
        h('div',{className:'human-photo'},
          h('img',{src:'./ira-gallery/voice-by-ira-hero.webp',alt:'Праздничный портрет преподавателя с джазовым микрофоном',width:900,height:985,fetchPriority:'high',
            onLoad:()=>this.setState({portraitState:'ready'}),
            onError:e=>{const img=e.currentTarget;if(!img.dataset.fallback){img.dataset.fallback='1';img.src='./ira-gallery/ira-smile.webp';}else this.setState({portraitState:'failed'});}}),
          this.state.portraitState!=='ready'&&h('div',{className:'portrait-fox-wait'+(this.state.portraitState==='failed'?' portrait-fox-failed':''),'aria-hidden':true},mascot('portrait-wait-fox',this.state.portraitState==='failed'?'rest':'waiting'))),
        h('div',{className:'human-copy story-copy'},h('div',{className:'story-identity'},h('strong',null,'Педагог по вокалу')),h('h1',{id:'human-title'},'Петь',h('br'),h('em',null,'— это легко!')),h('p',null,'Спой любимую песню. Раскрой свой голос на индивидуальных занятиях с преподавателем.'),h('a',{className:'human-primary',href:this.bookingHref(),target:'_blank',rel:'noopener noreferrer'},'Записаться на занятие ↗'),h('a',{className:'human-secondary',href:'#journey'},'Подобрать занятия по моей цели →'),h('a',{className:'human-advent',href:'#house'},h('span',{'aria-hidden':true},'✦'),h('span',null,h('strong',null,'Рождественский музыкальный дом'),h('small',null,'25 открытий · 5 минут в день')),h('span',{'aria-hidden':true},'→'))));
    }
    renderJourney(){
      const s=this.state,steps=[{title:'О чём мечтает твой голос?',key:'goal',options:vocalGoals},{title:'Какой у тебя музыкальный опыт?',key:'experience',options:experiences},{title:'Что важно учесть на первом занятии?',key:'obstacle',options:obstacles}];
      const step=steps[s.journeyStep],route=this.routeResult();
      let content;
      if(step){content=h('div',{className:'route-step'},h('h3',{id:'route-question'},step.title),h('div',{className:'route-options',role:'group','aria-labelledby':'route-question'},step.options.map(([id,label])=>h('button',{key:id,type:'button',className:'visual-answer answer-'+this.routeArt(step.key,id),'aria-pressed':s[step.key]===id,onClick:()=>this.chooseRoute(step.key,id,s.journeyStep+1)},h('span',{className:'answer-art'},this.studioIcon(this.routeArt(step.key,id))),h('span',{className:'answer-label'},label)))),s.journeyStep>0&&h('button',{className:'route-back',onClick:()=>this.setState({journeyStep:s.journeyStep-1,routeStatus:''})},'← Назад'));}
      else if(route){content=h('div',{className:'route-result'},h('div',{className:'route-result-icon'},this.studioIcon(s.goal)),h('h3',null,route.goal),h('p',null,'Три возможные опоры для твоего первого шага:'),h('ol',null,route.steps.map((value,i)=>h('li',{key:i},value))),h('p',{className:'route-disclaimer'},'Это ориентир для знакомства, не готовая программа. Преподаватель уточнит упражнения, формат, стоимость и расписание лично.'),h('div',{className:'route-handoff'},h('p',{className:'handoff-instruction'},'Открой Telegram и нажми «Отправить» в чате преподавателя. Ответы автоматически не отправляются.'),h('a',{className:'human-primary',href:this.bookingHref()},'Обсудить мой маршрут с преподавателем ↗'),h('a',{className:'route-native',href:this.nativeRouteHref()},'Открыть в приложении Telegram'),h('div',{className:'route-message'},h('label',{htmlFor:'route-draft'},'Если текст не появился в чате, скопируй его:'),h('textarea',{id:'route-draft',readOnly:true,value:route.message,rows:6,ref:node=>{this.routeDraftField=node}}),h('button',{className:'route-copy-button',type:'button',onClick:()=>this.copyRoute()},'Скопировать сообщение'),h('a',{className:'route-native',href:contact.telegram},'Открыть чат @Sunrise1604')),h('a',{className:'route-phone',href:contact.tel},'Не открывается Telegram? Позвонить преподавателю'),h('p',{role:'status','aria-live':'polite'},s.routeStatus)),h('button',{className:'route-back',onClick:()=>this.resetRoute()},'Начать подбор заново'));}
      else{content=h('button',{className:'human-primary',onClick:()=>this.resetRoute()},'Начать подбор');}
      return h('section',{className:'human-journey',id:'journey'},h('div',{className:'human-kicker'},'01 / ТВОЙ ЛИЧНЫЙ МАРШРУТ'),h('h2',null,'Сначала — твоя мечта.'),h('p',{className:'route-intro'},'Три коротких вопроса. Без регистрации и оценок. Ответы остаются на этой странице, пока ты сам не решишь обратиться к преподавателю.'),h('div',{className:'route-panel'},h('div',{className:'route-progress','aria-label':'Шаг '+Math.min(s.journeyStep+1,3)+' из 3'},[0,1,2].map(n=>h('i',{key:n,className:n<=s.journeyStep?'active':''}))),h('p',{className:'route-counter','aria-live':'polite'},s.journeyStep<3?'ШАГ '+(s.journeyStep+1)+' / 3':'ТВОЙ МАРШРУТ'),content),h('div',{className:'human-pillars'},[['Дыхание','Свободное звучание'],['Опора','Комфорт и техника'],['Эмоции','Выразительность'],['Мечта','Личная цель']].map(([t,d])=>h('div',{key:t},h('strong',null,t),h('small',null,d)))));
    }
    renderLab(){const bpm=this.rhythmBpm(this.state.beatTaps);return h('section',{className:'music-lab',id:'lab'},h('div',{className:'eyebrow'},'МУЗЫКАЛЬНАЯ ЛАБОРАТОРИЯ / 02'),h('h2',null,'Почувствуй музыку.'),h('p',null,'Играй, слушай и находи свой ритм. Здесь нет экзамена.'),this.trainerSocial('lab'),h('div',{className:'lab-grid'},h('article',{className:'lab-panel'},h('h3',null,'Восемь нот'),h('p',null,'Нажми клавишу и послушай её звучание. Можно тихо напеть, если комфортно.'),h('div',{className:'piano'},['До','Ре','Ми','Фа','Соль','Ля','Си','До²'].map((n,i)=>h('button',{key:i,className:this.state.labNote===i?'key active':'key',onClick:()=>this.playNote(i),'aria-label':'Нота '+n},n))),h('p',{className:'note'},this.state.labError||'Звук включается только по нажатию клавиши.')),h('article',{className:'lab-panel'},h('h3',null,'Твой ритм'),h('p',null,'Нажимай в удобном равномерном темпе. После трёх нажатий увидишь средний темп.'),h('div',{className:'rhythm-number','aria-live':'polite'},bpm===null?'—':bpm,h('small',null,' BPM')),h('button',{className:'tap-button',onClick:()=>this.tapRhythm()},'Отбить ритм'),h('button',{className:'secondary',onClick:()=>this.setState({beatTaps:[]})},'Сбросить'),h('p',{className:'note'},'Нажатий в расчёте: '+this.state.beatTaps.length+' / 6'))),h('div',{className:'emotion-panel'},mascot('lab-fox'),h('div',null,h('h3',null,'С каким настроением ты сегодня?'),h('p',null,'Выбери настроение для себя. Ответ никуда не отправляется.'),h('div',{className:'goal-options'},['Спокойствие','Радость','Волнение','Вдохновение'].map(n=>h('button',{key:n,'aria-pressed':this.state.feeling===n,onClick:()=>this.setState({feeling:n})},n))),this.state.feeling&&h('p',{role:'status'},'Можно выразить это настроение одной нотой или маленькой мелодией. Без оценок.'))));}
    shareUrl(kind='main'){return kind==='advent'?'https://safal207.github.io/Voice_class/advent/':'https://safal207.github.io/Voice_class/';}
    shareMessage(kind='main'){return kind==='advent'?'Открой музыкальный адвент: 25 маленьких музыкальных открытий, дыхание, голос и эмоции. А если захочешь развивать свой голос — запишись на индивидуальное занятие.':'Петь — это легко! Индивидуальные занятия вокалом: дыхание, опора, эмоции и музыка. Познакомься с преподавателем и запишись на занятие.';}
    async copyShareLink(kind='main'){const text=this.shareMessage(kind)+'\n'+this.shareUrl(kind);try{if(navigator.clipboard&&navigator.clipboard.writeText){await navigator.clipboard.writeText(text);}else{const field=document.createElement('textarea');field.value=text;field.setAttribute('readonly','');field.style.position='fixed';field.style.opacity='0';document.body.appendChild(field);field.select();const ok=document.execCommand('copy');field.remove();if(!ok)throw Error('copy');}if(kind==='main')this.bumpFeed('teacher','shares');this.setState({shareStatus:'Приглашение скопировано — осталось отправить его.'});}catch{this.setState({shareStatus:'Не удалось скопировать. Попробуй Telegram или WhatsApp.'});}}
    async sharePage(kind='main'){const url=this.shareUrl(kind),title=kind==='advent'?'Рождественский музыкальный адвент':'Петь — это легко! Индивидуальные занятия вокалом';const data={title,text:this.shareMessage(kind),url};if(typeof navigator!=='undefined'&&typeof navigator.share==='function'){try{await navigator.share(data);if(kind==='main')this.bumpFeed('teacher','shares');this.setState({shareStatus:'Спасибо, что делишься!'});return;}catch(error){if(error&&error.name==='AbortError')return;}}await this.copyShareLink(kind);}
    renderShare(){const card=(kind,title,description)=>{const url=this.shareUrl(kind),message=this.shareMessage(kind),telegram='https://t.me/share/url?url='+encodeURIComponent(url)+'&text='+encodeURIComponent(message),whatsapp='https://wa.me/?text='+encodeURIComponent(message+'\n'+url);return h('article',{className:'share-card'},h('div',{className:'share-card-copy'},h('h3',null,title),h('p',null,description)),h('div',{className:'share-actions'},h('button',{className:'share-primary',onClick:()=>this.sharePage(kind)},'Поделиться ↗'),h('a',{href:telegram,target:'_blank',rel:'noopener noreferrer',onClick:()=>kind==='main'&&this.bumpFeed('teacher','shares')},'Telegram'),h('a',{href:whatsapp,target:'_blank',rel:'noopener noreferrer',onClick:()=>kind==='main'&&this.bumpFeed('teacher','shares')},'WhatsApp'),h('button',{className:'share-copy',onClick:()=>this.copyShareLink(kind)},'Скопировать приглашение')),kind==='main'&&h('p',{className:'note'},'Твои отправки и копирования: '+this.feedCount('teacher','shares')))};return h('section',{className:'share-section',id:'share'},h('div',{className:'eyebrow'},'ПОДЕЛИТЬСЯ / ПРИГЛАШЕНИЕ'),h('h2',null,'Музыка звучит лучше вместе.'),h('p',{className:'share-intro'},'Отправь страницу близкому человеку. В предпросмотре ссылки появится фотография преподавателя и приглашение познакомиться с её занятиями.'),h('div',{className:'share-grid'},card('main','Познакомься с преподавателем','Фотография, знакомство с преподавателем и приглашение записаться на индивидуальное занятие.'),card('advent','Пригласи в музыкальный адвент','25 маленьких музыкальных открытий. Открой рождественский дом и попробуй практику.')),h('p',{className:'share-status','aria-live':'polite',role:'status'},this.state.shareStatus||''));}
    bookingHref(){
      const route=this.routeResult();
      return contact.telegram+'?text='+encodeURIComponent(route?route.message:'Здравствуйте! Хочу записаться на первое занятие вокалом. Подскажите, пожалуйста, формат, стоимость и удобное время.');
    }

    feedScroll(id,e){
      const el=e.currentTarget,items=Array.from(el.children);
      let index=0;
      items.forEach((card,i)=>{if(Math.abs(card.offsetLeft-items[0].offsetLeft-el.scrollLeft)<Math.abs(items[index].offsetLeft-items[0].offsetLeft-el.scrollLeft))index=i;});
      if((this.state.feedIndex[id]||0)!==index)this.setState(s=>({feedIndex:{...s.feedIndex,[id]:index}}));
    }
    feedGo(id,index,instant=false){
      const el=typeof document==='undefined'?null:document.getElementById('slides-'+id);
      if(!el||!el.children[index])return;
      const left=el.children[index].offsetLeft-el.children[0].offsetLeft;
      el.scrollTo({left,behavior:instant||typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
    }
    feedCount(id,key){return this.state.feedCounts[id]?.[key]||0;}
    bumpFeed(id,key){
      this.setState(s=>{
        const current=s.feedCounts[id]||emptyCounts;
        return {feedCounts:{...s.feedCounts,[id]:{...current,[key]:Math.min(Number.MAX_SAFE_INTEGER,current[key]+1)}}};
      },()=>{try{localStorage.setItem(feedCountsKey,JSON.stringify(this.state.feedCounts));}catch{}});
    }
    toggleFeedLike(id){
      if(!feedPosts.some(p=>p.id===id))return;
      this.bumpFeed(id,'likes');
      if(!this.state.feedLikes[id])this.setState(s=>({feedLikes:{...s.feedLikes,[id]:true}}),()=>{try{localStorage.setItem(feedStorage,JSON.stringify(this.state.feedLikes));}catch{}});
    }
    feedUrl(id,index=0){return this.shareUrl()+'#post-'+id+'-slide-'+(index+1);}
    feedIcon(type,filled=false){
      const shape=type==='eye'?h('path',{d:'M2 12s3.6-6 10-6 10 6 10 6-3.6 6-10 6-10-6-10-6Z M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z'}):
        type==='share'?h('path',{d:'m22 2-7 20-4-9-9-4 20-7ZM11 13 22 2'}):
        h('path',{d:'M20.8 4.7a5.4 5.4 0 0 0-7.6 0L12 5.9l-1.2-1.2a5.4 5.4 0 0 0-7.6 7.6L12 21l8.8-8.7a5.4 5.4 0 0 0 0-7.6Z'});
      return h('svg',{viewBox:'0 0 24 24',fill:filled?'currentColor':'none',stroke:'currentColor',strokeWidth:1.75,strokeLinejoin:'round',strokeLinecap:'round','aria-hidden':true},shape);
    }
    async shareFeed(post,index){
      const url=this.feedUrl(post.id,index),title=post.slides[index][0];
      const status=text=>this.setState(s=>({feedStatus:{...s.feedStatus,[post.id]:text}}));
      try{if(typeof navigator.share==='function'){await navigator.share({title,text:title,url});this.bumpFeed(post.id,'shares');status('');return;}}catch(e){if(e?.name==='AbortError')return;}
      try{await navigator.clipboard.writeText(url);this.bumpFeed(post.id,'shares');status('Ссылка на эту карточку скопирована.');}catch{status('Скопируй ссылку из поля ниже или выбери Telegram.');}
    }
    basicUnlocked(index,done=this.state.basicsDone){return Number.isInteger(index)&&index>=0&&index<basics.length&&(index===0||done.includes(basics[index].id)||basics.slice(0,index).every(l=>done.includes(l.id)));}
    focusBasic(id){
      if(typeof document==='undefined')return;
      const target=document.getElementById(id);
      if(!target)return;
      target.focus({preventScroll:true});
      const stage=target.closest('.lesson-stage'),action=stage?.querySelector('.basic-action');
      const box=target.getBoundingClientRect(),nav=document.querySelector('.app-tabbar');
      const usableBottom=Math.min(window.innerHeight,nav?.getClientRects().length?nav.getBoundingClientRect().top:window.innerHeight);
      const actionBelow=action&&action.getBoundingClientRect().bottom>usableBottom-12;
      if(box.top<12||box.bottom>usableBottom-16||actionBelow||id==='basic-lesson-title'){
        (actionBelow&&stage?stage:target).scrollIntoView({block:'start',behavior:'instant'});
      }
    }
    selectBasic(index,{focus=false}={}){
      if(!this.basicUnlocked(index))return;
      const show=()=>{if(focus)this.focusBasic('basic-lesson-title');};
      if(index===this.state.basicsIndex){show();return;}
      this.setState({basicsIndex:index,basicsPractice:false,basicsAnswer:null,basicsCelebrate:'',basicsReplay:false,basicsTaps:0},show);
    }
    navigateBasic(index){
      if(!this.basicUnlocked(index))return;
      const hash='#basics-'+basics[index].id;
      this.setState({basicsLinkNotice:''});
      this.selectBasic(index,{focus:true});
      if(typeof window!=='undefined'&&window.location.hash!==hash)window.location.hash=hash;
    }
    confirmBasicPractice(){
      const l=basics[this.state.basicsIndex];
      if(this.state.basicsPractice||(!this.state.basicsReplay&&this.state.basicsDone.includes(l.id)))return;
      this.setState({basicsPractice:true},()=>this.focusBasic('basic-step-title'));
    }
    answerBasic(index){
      const lesson=basics[this.state.basicsIndex];
      if(!lesson||!Number.isInteger(index)||index<0||index>=lesson.options.length||!this.state.basicsPractice||this.state.basicsAnswer===lesson.answer)return;
      this.setState({basicsAnswer:index},()=>{
        if(index===lesson.answer)this.focusBasic('basic-feedback-title');
        else this.focusBasic('basic-retry-'+index);
      });
    }
    completeBasic(){
      const index=this.state.basicsIndex,l=basics[index];
      if(!l||!this.basicUnlocked(index)||!this.state.basicsPractice||this.state.basicsAnswer!==l.answer)return;
      if(this.state.basicsReplay){
        this.setState({basicsReplay:false,basicsPractice:false,basicsAnswer:null,basicsCelebrate:''},()=>this.focusBasic('basic-reward-title'));
        return;
      }
      this.setState(s=>{
        if(s.basicsIndex!==index||s.basicsDone.includes(l.id))return null;
        const saved=loadBasics();
        const done=basics.filter(item=>item.id===l.id||saved.includes(item.id)||s.basicsDone.includes(item.id)).map(item=>item.id);
        return {basicsDone:done,basicsCelebrate:saved.includes(l.id)?'':l.id,basicsPractice:false,basicsAnswer:null};
      },()=>{
        try{localStorage.setItem(basicsKey,JSON.stringify(this.state.basicsDone));}catch{}
        this.focusBasic('basic-reward-title');
      });
    }
    replayBasic(){
      const l=basics[this.state.basicsIndex];
      if(!this.state.basicsDone.includes(l.id))return;
      this.setState({basicsReplay:true,basicsPractice:false,basicsAnswer:null,basicsCelebrate:'',basicsTaps:0},()=>this.focusBasic('basic-lesson-title'));
    }
    renderBasicPractice(l){
      if(l.id==='pitch')return h('div',{className:'lesson-practice-tools',role:'group','aria-label':'Пример высоты звука'},
        h('button',{type:'button',className:'lesson-secondary','data-playing':this.state.labNote===0,onClick:()=>this.playNote(0)},'🔊 Низкая нота'),
        h('button',{type:'button',className:'lesson-secondary','data-playing':this.state.labNote===4,onClick:()=>this.playNote(4)},'🔊 Высокая нота'),
        h('p',{className:'lesson-tool-status',role:'status'},this.state.labError||(this.state.labNote===0?'Звучит низкая нота.':this.state.labNote===4?'Звучит высокая нота.':'')));
      if(l.id==='rhythm')return h('div',{className:'lesson-practice-tools',role:'group','aria-label':'Четыре удара'},
        h('button',{type:'button',className:'lesson-secondary',onClick:()=>this.setState(s=>({basicsTaps:s.basicsTaps===4?1:s.basicsTaps+1}))},this.state.basicsTaps===4?'Начать заново':'Отбить удар'),
        h('p',{className:'lesson-tool-status',role:'status'},this.state.basicsTaps+' из 4 ударов'+(this.state.basicsTaps===4?'. Получилось! Можно перейти к вопросу.':'')));
      return null;
    }
    musicalMedallion(index){
      const drawings=[
        [h('path',{d:'M16 28h23c13 0 13-16 3-16-5 0-8 3-8 6'}),h('path',{d:'M12 37h37c13 0 13 16 3 16-5 0-8-3-8-6'}),h('path',{d:'M21 45h12'})],
        [h('path',{d:'M28 48V19l25-6v29M28 28l25-6'}),h('ellipse',{cx:21,cy:49,rx:9,ry:6,fill:'currentColor',stroke:'none'}),h('ellipse',{cx:46,cy:43,rx:9,ry:6,fill:'currentColor',stroke:'none'})],
        [h('path',{d:'M17 53 28 12h16l12 41z'}),h('path',{d:'M36 42 48 20M29 36h9M23 47h25'}),h('circle',{cx:48,cy:20,r:3,fill:'currentColor'})],
        [h('path',{d:'M8 36h8l6-14 8 28 8-36 8 28 6-12h11'}),h('path',{d:'M19 58h35M19 10h35',opacity:.45})],
        [h('path',{d:'M13 18q22 11 44 0v16c0 16-12 24-22 26-10-2-22-10-22-26z'}),h('path',{d:'M21 32q5-6 10 0M41 32q5-6 10 0M25 42q11 13 22 0'})]
      ];
      return h('svg',{viewBox:'0 0 72 72',fill:'none',stroke:'currentColor',strokeWidth:3.5,strokeLinecap:'round',strokeLinejoin:'round','aria-hidden':true},...drawings[index].map((node,i)=>React.cloneElement?React.cloneElement(node,{key:i}):node));
    }
    renderMusicStaff(){
      const earned=this.state.basicsDone.length;
      return h('div',{className:'music-staff','aria-label':'Музыкальная коллекция: '+earned+' из '+basics.length+' нот'},
        h('div',{className:'staff-title'},h('strong',null,'Твоя музыкальная коллекция'),h('small',null,'Одна нота за каждый пройденный урок')),
        h('svg',{viewBox:'0 0 320 88',className:'staff-graphic','aria-hidden':true},
          ...[24,34,44,54,64].map(y=>h('line',{key:y,x1:15,y1:y,x2:305,y2:y,stroke:'#b89b70',strokeWidth:1,opacity:.65})),
          ...[0,1,2,3,4].map(i=>h('g',{key:i,className:i<earned?'staff-note staff-note-earned':'staff-note staff-note-empty',transform:'translate('+(42+i*58)+' '+(64-i*5)+')'},h('ellipse',{cx:0,cy:0,rx:8,ry:5,transform:'rotate(-22)',fill:i<earned?'#b47b22':'none',stroke:i<earned?'#895914':'#b89b70',strokeWidth:1.6}),h('path',{d:'M7 -2V-28l8 5',fill:'none',stroke:i<earned?'#895914':'#b89b70',strokeWidth:2,strokeLinecap:'round'})))));
    }
    trainerUrl(id){return trainerItems[id]?'https://safal207.github.io/Voice_class/'+trainerItems[id].hash:'';}
    toggleTrainerLike(id){if(!Object.hasOwn(trainerItems,id))return;this.setState(s=>({trainerLikes:{...s.trainerLikes,[id]:!s.trainerLikes[id]}}),()=>{try{localStorage.setItem(trainerStorage,JSON.stringify(this.state.trainerLikes));}catch{}});}
    async shareTrainer(id){
      if(!Object.hasOwn(trainerItems,id))return;
      const title=trainerItems[id].title,url=this.trainerUrl(id),status=text=>this.setState(s=>({trainerStatus:{...s.trainerStatus,[id]:text}}));
      try{if(typeof navigator.share==='function'){await navigator.share({title,text:title+' — ПЕТЬ — ЭТО ЛЕГКО!',url});status('');return;}}catch(e){if(e?.name==='AbortError')return;}
      try{await navigator.clipboard.writeText(url);status('Ссылка скопирована.');}catch{status('Скопируй ссылку из поля или отправь через Telegram.');}
    }
    trainerSocial(id){
      const item=trainerItems[id],liked=!!this.state.trainerLikes[id],status=this.state.trainerStatus[id]||'',url=this.trainerUrl(id);
      return h('div',{className:'trainer-social','data-trainer':id},h('div',{className:'trainer-actions'},h('button',{type:'button',className:'trainer-like','aria-pressed':liked,'aria-label':'Нравится: '+item.title,onClick:()=>this.toggleTrainerLike(id)},h('span',{'aria-hidden':true},liked?'♥':'♡'),liked?'Нравится':'Лайк'),h('button',{type:'button',className:'trainer-share',onClick:()=>this.shareTrainer(id),'aria-label':'Поделиться: '+item.title},h('svg',{viewBox:'0 0 24 24',fill:'none',stroke:'currentColor',strokeWidth:1.8,'aria-hidden':true},h('path',{d:'M12 16V3m-5 5 5-5 5 5M5 12v8h14v-8',strokeLinecap:'round',strokeLinejoin:'round'})),'Поделиться'),h('a',{href:'https://t.me/share/url?url='+encodeURIComponent(url)+'&text='+encodeURIComponent(item.title+' — ПЕТЬ — ЭТО ЛЕГКО!'),target:'_blank',rel:'noopener noreferrer','aria-label':'Поделиться в Telegram: '+item.title},'Telegram')),h('small',{className:'trainer-local-note'},'Лайк сохраняется на твоём устройстве.'),h('p',{className:'trainer-share-status',role:'status'},status),status.startsWith('Скопируй')&&h('input',{className:'trainer-share-link',readOnly:true,value:url,'aria-label':'Ссылка: '+item.title}));}
    renderBasics(){
      const s=this.state,l=basics[s.basicsIndex],done=s.basicsDone.includes(l.id),correct=s.basicsAnswer===l.answer;
      const earned=s.basicsDone.length,next=basics.findIndex(v=>!s.basicsDone.includes(v.id)),all=next===-1;
      const summary=done&&!s.basicsReplay,step=summary||correct?3:s.basicsPractice?2:1,fresh=s.basicsCelebrate===l.id;
      const title=summary?(fresh?'Урок пройден! +1 музыкальная нота':'Урок уже пройден'):null;
      return h('section',{id:'basics',className:'vocal-basics','aria-labelledby':'basics-title'},
        h('div',{className:'human-kicker'},'ПЕТЬ — ЭТО ЛЕГКО! / МИНИ-ШКОЛА'),
        h('h2',{id:'basics-title'},'Основы вокала'),
        h('div',{className:'basics-progress game-progress lesson-progress'},h('div',{className:'game-progress-label'},h('strong',null,'Уроки: '+earned+'/'+basics.length),h('span',{className:'lesson-totals'},h('span',{className:'game-notes','aria-label':'Получено музыкальных нот: '+earned},'♫ '+earned),h('span',{className:'lesson-points','aria-label':'Баллы: '+(earned*pointsPerLesson)},'✦ '+(earned*pointsPerLesson)+' б.')),h('a',{href:'#basic-route'},'Все уроки')),h('div',{className:'game-progress-track','aria-hidden':true},h('div',{style:{width:(100*earned/basics.length)+'%'}})),h('progress',{value:earned,max:basics.length,'aria-label':'Прогресс основ вокала'})),
        s.basicsLinkNotice&&h('p',{className:'lesson-link-notice',role:'status'},s.basicsLinkNotice),
        h('article',{className:'basics-card game-lesson game-tone-'+s.basicsIndex,key:l.id,'aria-labelledby':'basic-lesson-title'},
          h('div',{className:'basic-heading game-heading'},h('div',{className:'basic-icon','aria-hidden':true},this.musicalMedallion(s.basicsIndex)),h('div',null,h('small',null,'УРОК '+(s.basicsIndex+1)+' / '+basics.length+' · ≈1 МИН'),h('h3',{id:'basic-lesson-title',tabIndex:-1},l.title))),
          h('ol',{className:'lesson-steps','aria-label':'Этапы урока'},['Попробуй','Проверь себя','Итог'].map((name,i)=>h('li',{key:name,'aria-current':step===i+1?'step':undefined},h('span',{'aria-hidden':true},step>i+1?'✓':String(i+1)),name))),
          step===1&&h('div',{className:'basic-practice lesson-stage'},
            h('h4',null,'Попробуй сейчас'),h('p',{className:'lesson-exercise'},l.practice),
            this.renderBasicPractice(l),
            h('button',{type:'button',className:'basic-action',onClick:()=>this.confirmBasicPractice()},'Я попробовал(а)'),
            h('small',{className:'lesson-under-action'},'Дальше один вопрос. Микрофон не нужен.'),
            h('details',{className:'lesson-theory'},h('summary',null,'Почему так?'),h('p',null,l.theory))),
          step===2&&h('div',{className:'basic-quiz lesson-stage'},
            h('h4',{id:'basic-step-title',tabIndex:-1},l.question),
            h('div',{className:'basic-options',role:'group','aria-labelledby':'basic-step-title'},l.options.map((label,i)=>h('div',{key:i,className:'lesson-answer'},
              h('button',{type:'button','aria-pressed':s.basicsAnswer===i,'aria-describedby':s.basicsAnswer===i?'basic-retry-'+i:undefined,className:s.basicsAnswer===i?'basic-retry':'',onClick:()=>this.answerBasic(i)},label),
              s.basicsAnswer===i&&h('div',{className:'game-feedback game-feedback-retry',key:l.id+'-'+i},mascot('feedback-fox','encourage'),h('div',null,h('p',{className:'basic-feedback',id:'basic-retry-'+i,tabIndex:-1},'Не совсем. '+basicsHints[l.id]+' Попробуй ещё раз.')))))),
            h('details',{className:'lesson-theory'},h('summary',null,'Напомнить главное'),h('p',null,l.theory))),
          step===3&&!summary&&h('div',{className:'lesson-stage'},
            h('div',{className:'game-feedback game-feedback-good'},mascot('feedback-fox','nod'),h('div',null,h('h4',{id:'basic-feedback-title',tabIndex:-1},'Верно!'),h('p',{className:'basic-feedback'},l.explanation))),
            h('button',{type:'button',className:'basic-action',onClick:()=>this.completeBasic()},'Завершить урок')),
          summary&&h('div',{className:'lesson-stage lesson-summary'},
            h('div',{className:fresh?'game-celebration':'lesson-previous-reward'},fresh&&mascot('lesson-reward-fox','celebrate'),h('h4',{id:'basic-reward-title',tabIndex:-1,'aria-describedby':fresh?'basic-points-reward':undefined},title),fresh&&h('strong',{className:'lesson-points-reward',id:'basic-points-reward'},'+'+pointsPerLesson+' баллов'),h('small',null,fresh?(all?'Вся дорожка завершена.':'Следующий шаг на дорожке открыт.'):'Нота и баллы за этот урок уже получены.')),
            h('p',{className:'lesson-principle'},h('strong',null,'Что запомнить. '),l.explanation),
            all?h('a',{className:'basic-action',href:'#lab'},'В музыкальную лабораторию →'):h('button',{type:'button',className:'basic-action',onClick:()=>this.navigateBasic(next)},'Следующий урок →'),
            h('button',{type:'button',className:'lesson-secondary lesson-replay',onClick:()=>this.replayBasic()},'Повторить урок')),
          this.trainerSocial(l.id)),
        h('div',{id:'basic-route',className:'lesson-route','aria-labelledby':'basic-route-title'},
          h('h3',{id:'basic-route-title'},'Твоя дорожка'),h('p',null,'За первый проход урока: 1 музыкальная нота и '+pointsPerLesson+' баллов. Повторять можно без ограничений.'),
          h('div',{className:'basics-topics game-path musical-winding-path',role:'group','aria-label':'Выбрать урок'},basics.map((v,i)=>{
            const finished=s.basicsDone.includes(v.id),open=this.basicUnlocked(i),selected=i===s.basicsIndex;
            return h('button',{key:v.id,type:'button',className:'game-node game-tone-'+i+(finished?' game-done':'')+(selected?' game-current':''),disabled:!open,'aria-pressed':selected,'aria-label':v.title+(finished?', пройден':open?', доступен':', пока закрыт'),onClick:()=>this.navigateBasic(i)},h('span',{className:'game-disc','aria-hidden':true},this.musicalMedallion(i),h('span',{className:'medallion-state'},finished?'✓':open?'':h('svg',{viewBox:'0 0 24 24',fill:'none',stroke:'currentColor',strokeWidth:2},h('rect',{x:5,y:10,width:14,height:11,rx:2}),h('path',{d:'M8 10V7a4 4 0 0 1 8 0v3'})))),h('strong',null,v.title),h('small',null,finished?'Пройден':selected?'Сейчас':open?'Открыт':'После предыдущего'));
          })),this.renderMusicStaff(),this.trainerSocial('school')),
        all&&h('div',{className:'basics-complete'},h('span',{className:'game-final-star','aria-hidden':true},'✦'),h('strong',null,'Твой первый музыкальный шаг!'),h('p',null,'Все пять уроков пройдены. Собрано пять нот и '+(basics.length*pointsPerLesson)+' баллов.'),h('a',{href:'#journey',className:'lesson-secondary'},'Подобрать занятия с преподавателем →')),
        h('p',{className:'note'},'Прогресс хранится на этом устройстве. Тест проверяет понимание, а не качество голоса. Упражнения ознакомительные, без записи звука.'));
    }
    renderFeed(){
      return h('section',{className:'vocal-feed',id:'feed','aria-labelledby':'feed-title'},
        h('div',{className:'human-kicker'},'ПЕТЬ — ЭТО ЛЕГКО! / МУЗЫКАЛЬНЫЕ ИСТОРИИ'),
        h('h2',{id:'feed-title'},'Маленькие открытия для твоего голоса.'),
        h('p',{className:'feed-intro'},'Листай карточки внутри каждой истории и найди то, что близко тебе.'),
        h('div',{className:'feed-list'},feedPosts.map(post=>{
          const index=this.state.feedIndex[post.id]||0,liked=!!this.state.feedLikes[post.id],url=this.feedUrl(post.id,index);
          const media=h('div',{className:'feed-stage'},
              h('div',{className:'feed-slides',id:'slides-'+post.id,tabIndex:0,role:'region','aria-label':'Карточки: '+post.title,onScroll:e=>this.feedScroll(post.id,e)},post.slides.map(([title,copy],i)=>h('div',{className:'feed-slide feed-tone-'+post.tone,key:i,'aria-label':'Карточка '+(i+1)+' из '+post.slides.length},h('div',{className:'feed-slide-brand'},'ПЕТЬ — ЭТО ЛЕГКО!'),h('div',{className:'feed-slide-copy'},i===post.slides.length-1?h('img',{className:'feed-teacher-photo',src:'./ira-gallery/teacher-portrait.webp',alt:'Педагог по вокалу',width:900,height:882,loading:'lazy',decoding:'async'}):h('div',{className:'feed-slide-art','aria-hidden':true},this.studioIcon(post.id==='voice-breath'?'joy':post.id==='voice-song'?'song':'dream')),h('h3',null,title),h('p',null,copy),i===post.slides.length-1&&h('a',{className:'feed-cta',href:'#journey'},'Подобрать занятия →')),h('div',{className:'feed-slide-footer'},'ТВОЙ ГОЛОС · ТВОЯ ИСТОРИЯ')))),
              h('span',{className:'feed-counter','aria-live':'polite'},String(index+1)+'/'+post.slides.length));
          return h('article',{className:'feed-post',id:'post-'+post.id,key:post.id,'aria-label':post.title},
            h('div',{className:'feed-author'},h('img',{src:'./ira-gallery/voice-by-ira-hero.webp',alt:'',width:44,height:44,loading:'lazy'}),h('div',null,h('strong',null,'Петь — это легко!'),h('small',null,'Музыкальные заметки')),h('span',{className:'feed-tag'},post.tag)),
            media,
            h('div',{className:'feed-pagination'},h('button',{type:'button',className:'feed-arrow',disabled:index===0,'aria-label':'Предыдущая карточка: '+post.title,onClick:()=>this.feedGo(post.id,index-1)},'‹'),h('div',{className:'feed-dots'},post.slides.map((_,i)=>h('button',{type:'button',key:i,className:'feed-dot','aria-label':'Карточка '+(i+1)+': '+post.title,'aria-current':i===index?'true':undefined,onClick:()=>this.feedGo(post.id,i)},h('span',null)))),h('button',{type:'button',className:'feed-arrow',disabled:index===post.slides.length-1,'aria-label':'Следующая карточка: '+post.title,onClick:()=>this.feedGo(post.id,index+1)},'›')),
            h('div',{className:'feed-meta'},h('h3',null,post.title),h('div',{className:'feed-reactions'},h('button',{type:'button','aria-pressed':liked,'aria-label':'Нравится: '+post.title,onClick:()=>this.toggleFeedLike(post.id)},this.feedIcon('heart',liked),h('span',{className:'feed-stat-count'},this.feedCount(post.id,'likes'))),
              h('button',{type:'button','aria-label':'Поделиться текущей карточкой: '+post.title,onClick:()=>this.shareFeed(post,index)},this.feedIcon('share'),h('span',{className:'feed-stat-count'},this.feedCount(post.id,'shares'))),
              h('span',{className:'feed-stat-views','aria-label':'Твои просмотры: '+this.feedCount(post.id,'views')},this.feedIcon('eye'),h('span',{className:'feed-stat-count'},this.feedCount(post.id,'views'))),
              h('a',{href:'https://t.me/share/url?url='+encodeURIComponent(url)+'&text='+encodeURIComponent(post.slides[index][0]),target:'_blank',rel:'noopener noreferrer',onClick:()=>this.bumpFeed(post.id,'shares')},'Telegram')),h('p',{className:'feed-status',role:'status'},this.state.feedStatus[post.id]||''),this.state.feedStatus[post.id]?.startsWith('Скопируй')&&h('input',{className:'feed-link',readOnly:true,value:url,'aria-label':'Ссылка на публикацию'})));
        })),h('p',{className:'note'},'Это твои счётчики в этом браузере: просмотры, нажатия на сердечко, отправки и копирования ссылок.'));
    }

    renderFinalBooking(){
      return h('section',{className:'final-booking',id:'start','aria-labelledby':'start-title'},h('div',{className:'human-kicker'},'ТВОЙ ПЕРВЫЙ ШАГ'),h('h2',{id:'start-title'},'Давай начнём твою музыкальную историю.'),h('p',null,'Расскажи преподавателю, какую песню хочешь спеть или чему хочешь научиться. Вместе вы сможете обсудить подходящий формат, стоимость и время первого занятия.'),h('a',{className:'human-primary',href:this.bookingHref(),target:'_blank',rel:'noopener noreferrer'},'Записаться на занятие ↗'),h('a',{className:'final-phone',href:contact.tel},'Позвонить преподавателю'),h('p',{className:'final-note'},'Откроется чат с готовым текстом. Отправляешь сообщение только ты.'));
    }
    houseChapter(i){return chapters.find(c=>i>=c.start&&i<c.end);}
    houseRewards(done=this.state.done){return ornaments.map((name,i)=>({name,threshold:(i+1)*5,earned:done.length>=(i+1)*5}));}
    renderHouse(next,today,pad){
      const {done,demo,houseNotice}=this.state;
      const rewards=this.houseRewards();
      const rooms=chapters.map(c=>{
        const amount=done.filter(i=>i>=c.start&&i<c.end).length;
        const windows=lessons.slice(c.start,c.end).map((lesson,j)=>{
          const i=c.start+j,open=this.unlocked(i),finished=done.includes(i);
          return h('button',{key:i,type:'button',className:'window story-window'+(!open?' locked':'')+(finished?' done':'')+(i===next?' next-window':''),'aria-haspopup':'dialog','aria-label':'День '+(i+1)+(open?', '+lesson[0]:', закрыто')+(finished?', выполнено':''),onClick:()=>this.open(i)},h('span',{className:'window-number'},pad(i+1)),h('small',{'aria-hidden':true},finished?'♫':open?'✦':'·'));
        });
        return h('div',{className:'house-room '+c.theme,key:c.theme},h('div',{className:'room-label'},h('span',{'aria-hidden':true},c.symbol),h('strong',null,c.title),h('small',null,amount+'/'+(c.end-c.start))),h('div',{className:'room-windows'},windows));
      });
      const heading=h('div',{className:'section-heading'},h('div',null,h('div',{className:'eyebrow'},'01 / МУЗЫКАЛЬНЫЙ ДОМ'),h('h2',null,'Дом, который',h('br'),h('em',null,'оживает.'))),h('div',null,h('p',null,'25 окон, четыре музыкальные главы. Каждое выполненное задание зажигает новую ноту.'),h('button',{type:'button',className:'today-button','aria-haspopup':'dialog',onClick:()=>this.open(next>=0?next:today)},next>=0?'Открыть следующее окно ↗':done.length===25?'Повторить урок ↗':'Проверить окно дня ↗')));
      const facade=h('div',{className:'house story-house'},h('div',{className:'house-sign'},'М У З Ы К А Л Ь Н Ы Й  Д О М'),h('div',{className:'house-garland','aria-hidden':true},Array.from({length:15},(_,i)=>h('i',{key:i}))),h('div',{className:'story-rooms'},rooms),h('div',{className:'house-entry'},mascot('house-entry-fox'),h('a',{className:'door',href:'#lessons'},'Вокальная студия'),h('span',{className:'house-lantern','aria-hidden':true},'✦')));
      const scene=h('div',{className:'scene story-scene'},h('div',{className:'snow','aria-hidden':true}),h('div',{className:'chimney','aria-hidden':true},h('i',{className:'smoke'}),h('i',{className:'smoke smoke-two'})),h('div',{className:'roof story-roof'},h('span',{'aria-hidden':true},'★'),h('div',{className:'roof-medallion','aria-hidden':true},'♫')),facade,h('div',{className:'ground'}),h('div',{className:'evergreen left','aria-hidden':true}),h('div',{className:'evergreen right','aria-hidden':true}));
      const notes=h('div',{className:'note-collection','aria-label':'Коллекция музыкальных нот'},lessons.map((_,i)=>h('span',{key:i,className:done.includes(i)?'earned':'','aria-label':'Нота '+(i+1)+(done.includes(i)?', получена':', ещё не получена')},done.includes(i)?'♫':'·')));
      const decorations=h('div',{className:'ornament-collection'},rewards.map(x=>h('div',{key:x.threshold,className:x.earned?'earned':''},h('span',{'aria-hidden':true},x.earned?'✦':'◇'),h('strong',null,x.name),h('small',null,x.earned?'Получено':x.threshold+' нот'))));
      const collection=h('div',{className:'house-collection'},h('h3',null,'Твоя мелодия'),h('p',null,done.length+' из 25 нот · '+rewards.filter(x=>x.earned).length+' из 5 украшений'),notes,decorations);
      const finale=done.length===25&&h('div',{className:'house-finale',role:'status'},h('strong',null,'Твой музыкальный дом сияет!'),h('p',null,'Все окна пройдены. Сохрани свою музыкальную мечту и при желании обсуди её с преподавателем.'),h('a',{className:'cta',href:'#contacts'},'Познакомиться с преподавателем ↗'));
      const stage=h('div',{className:'calendar-stage story-stage reward-level-'+Math.floor(done.length/5)},h('div',{className:'stage-caption'},h('span',null,'ДОМ ТВОЕГО ГОЛОСА'),h('span',null,demo?'ДЕМО':'1–25 ДЕКАБРЯ')),h('div',{className:'story-sky','aria-hidden':true},h('span',null,'✦'),h('span',null,'✧'),h('span',null,'✦'),h('span',null,'✧')),scene,h('div',{className:'progress'},h('span',{'aria-live':'polite'},done.length+' / 25 выполнено'),h('div',{className:'track',role:'progressbar','aria-label':'Выполненные задания','aria-valuemin':0,'aria-valuemax':25,'aria-valuenow':done.length},h('div',{style:{width:done.length/25*100+'%'}}))),h('div',{className:'legend'},'✦ Доступно    · Скоро    ♫ Выполнено'),h('div',{className:'fox-companion'},mascot('house-companion-fox'),h('div',null,h('strong',null,done.length===25?'Дом сияет благодаря тебе!':done.length?'Твой голос зажигает огни.':'Добро пожаловать в музыкальный дом.'),h('p',null,done.length===25?'Все 25 нот собраны. Возвращайся к любимым упражнениям.':'Лисёнок поможет открыть доступное окно. Пропущенные дни не исчезают.'))),h('p',{className:'house-notice',role:'status','aria-live':'polite'},houseNotice),collection,finale);
      const reward=this.state.houseFoxReward;
      // The note's real status is already announced by .house-notice. This short-lived
      // visual companion also works when the window was opened from the page heading.
      const rewardToast=reward&&h('div',{className:'house-fox-toast',key:reward.day,'aria-hidden':true},
        mascot('house-reward-fox','celebrate'),
        h('div',null,h('small',null,reward.ornament?'УКРАШЕНИЕ ПОЛУЧЕНО':'ДОМ ТВОЕГО ГОЛОСА'),h('strong',null,reward.ornament||'Новая нота · день '+reward.day)));
      const preview=h('div',{className:'preview-row'},h('label',{className:'preview'},h('input',{type:'checkbox',checked:demo,onChange:e=>{const demo=e.target.checked;this.setState({demo,done:load(demo),houseNotice:'',houseFoxReward:null})}}),'Предпросмотр всех уроков'),h('span',null,'Прогресс режимов сохраняется отдельно.'));
      const nudge=done.length>0&&h('aside',{className:'nudge'},h('div',null,h('strong',null,done.length===25?'Ты завершил адвент!':'Первый шаг уже сделан.'),h('p',null,'Если хочется обратной связи и индивидуального подхода, познакомься с форматом уроков.')),h('button',{className:'cta',onClick:()=>this.open('booking')},'Узнать о занятиях ↗'));
      const count=this.countdown();const timer=count?h('div',{className:'advent-clock'},h('span',null,count.label),h('strong',null,count.parts.map(pad).join(' : ')),h('small',null,'дни · часы · минуты · секунды')):h('p',{className:'advent-clock'},'Все окна адвента открыты.');return h('section',{className:'calendar',id:'house'},heading,timer,stage,preview,nudge,rewardToast);
    }
    renderHouseWindowScene(selected,available,finished){
      const chapter=this.houseChapter(selected);
      return h('div',{key:selected,className:'house-window-scene house-window-'+chapter.theme+(available?' is-openable':' is-locked'),'aria-hidden':true},
        h('div',{className:'house-window-sparks'},h('i',null,'✧'),h('i',null,'✦'),h('i',null,'✧')),
        available&&h('div',{className:'house-window-greeting'},
          mascot('house-window-fox','opening'),
          h('div',null,h('small',null,'ЛИСЁНОК РЯДОМ'),h('strong',null,finished?'Снова вместе!':'Открываем вместе!'))),
        h('i',{className:'house-window-shutter shutter-left'}),
        h('i',{className:'house-window-shutter shutter-right'}),
        available
          ?h('i',{className:'house-window-latch'},'✧')
          :h('svg',{className:'house-window-lock',viewBox:'0 0 24 24',fill:'none',stroke:'currentColor',strokeWidth:1.75,strokeLinecap:'round',strokeLinejoin:'round'},h('rect',{x:5,y:10,width:14,height:11,rx:2}),h('path',{d:'M8 10V7a4 4 0 1 1 8 0v3m-4 5v1'})));
    }
    renderAdventDialog(pad){
      const {selected,done,practiceEnd}=this.state;
      const booking=selected==='booking',valid=Number.isInteger(selected)&&selected>=0&&selected<lessons.length;
      const available=valid&&this.unlocked(selected),finished=valid&&done.includes(selected);
      const left=this.practiceLeft(),running=!!practiceEnd&&left>0;
      return h('dialog',{className:valid?'house-window-dialog':undefined,ref:this.setDialog,'aria-labelledby':'lessonTitle','aria-describedby':'lessonDescription',onClose:()=>this.setState({practiceEnd:0,practiceRemaining:300})},
        h('button',{type:'button',className:'close','aria-label':'Закрыть',onClick:()=>this.close()},'×'),
        valid&&this.renderHouseWindowScene(selected,available,finished),
        h('div',{className:'lesson-type'},booking?'Индивидуальный вокал':valid?`Окно ${selected+1} · ${selected+1} декабря · ${this.houseChapter(selected)?.title||''}`:''),
        h('h2',{id:'lessonTitle'},booking?'Хочу заниматься вокалом':available?lessons[selected][0]:'Это окно ещё закрыто'),
        h('p',{className:'lesson-text',id:'lessonDescription'},booking?'Напишите преподавателю, чтобы обсудить знакомство с вокалом, индивидуальные занятия, стоимость и удобное время.':available?lessons[selected][1]:valid?`Возвращайся ${selected+1} декабря.`:''),
        available&&h('div',{className:'practice'},
          h('div',null,h('small',null,'ТАЙМЕР ПРАКТИКИ'),h('strong',null,pad(Math.floor(left/60))+':'+pad(left%60))),
          h('button',{type:'button',className:'secondary',onClick:()=>this.togglePractice()},running?'Пауза':left===0?'Начать снова':'Старт'),
          h('button',{type:'button',className:'secondary',onClick:()=>this.setState({practiceEnd:0,practiceRemaining:300})},'Сброс')),
        h('p',{className:'note'},booking?'Напрямую преподавателю. Условия занятий согласовываются лично.':available?'Черновик упражнения. При дискомфорте остановись. Таймер необязателен.':''),
        booking?this.contactLinks():h('button',{type:'button',className:'lesson-button',disabled:!available||finished,onClick:()=>this.complete()},!available?'Скоро откроется':finished?'Нота уже получена':'Выполнено — зажечь ноту'));
    }
    appPage(hash){return pageForHash(hash);}
    appIcon(id){
      const drawings={home:'M3 11 12 3l9 8v10h-6v-7H9v7H3z',house:'M3 10.5 12 3l9 7.5v10H3z M9 20v-6h6v6',learn:'M3 7l9-4 9 4-9 4z M6 10v7l6 3 6-3v-7 M21 7v9',practice:'M3 12h3l3-7 4 14 4-10 2 3h2',stories:'M4 5h16v14H4z M9 9l7 3-7 3z',booking:'M4 6h16v15H4z M8 3v6 M16 3v6 M4 11h16 M9 16l2 2 4-4',seasonal:'M4 10h16v11H4z M3 6h18v4H3z M12 6v15 M12 6c-9 0-7-8-2-4z M12 6c9 0 7-8 2-4z',teacher:'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8 M4 21v-2a8 8 0 0 1 16 0v2'};
      return h('svg',{viewBox:'0 0 24 24',fill:'none',stroke:'currentColor',strokeWidth:1.75,strokeLinecap:'round',strokeLinejoin:'round','aria-hidden':true},h('path',{d:drawings[id]||drawings.home}));
    }
    appNavigation(mobile=false){
      const items=appNav;
      return h('nav',{className:mobile?'app-bottom-nav':'app-top-nav','aria-label':mobile?'Нижняя навигация':'Основная навигация'},items.map(([id,href,label,icon])=>h('a',{key:id,href,'aria-current':this.state.appView===id?'page':undefined,className:'app-nav-item'},this.appIcon(icon),h('span',null,label))));
    }
    appPanel(id,...children){return h('div',{className:'app-panel',id:'view-'+id,hidden:this.state.appView!==id,'data-view':id},...children);}
    renderHomeMenu(){
      const entries=[['#journey','booking','Твой музыкальный маршрут','Персональный опрос'],['#basics','learn','Музыкальная школа','Уроки, уровни и тренажёры'],['#feed','stories','Истории','Полезные публикации и советы'],['#house','house','Рождественский музыкальный дом','25 окошек · 5 минут в день'],['#lessons','teacher','О преподавателе','Методика и индивидуальные занятия']];
      return h('section',{className:'app-home-menu','aria-labelledby':'app-menu-title'},h('div',{className:'human-kicker'},'ТВОЙ ГОЛОС / ТВОЙ ВЫБОР'),h('h2',{id:'app-menu-title'},'С чего начнём?'),h('div',{className:'app-shortcuts'},entries.map(([href,icon,title,description])=>h('a',{key:href,href,className:'app-shortcut app-shortcut-'+icon},h('span',{className:'app-shortcut-icon'},this.appIcon(icon)),h('span',{className:'app-shortcut-copy'},h('strong',null,title),h('small',null,description)),h('span',{className:'app-shortcut-arrow','aria-hidden':true},'›')))));
    }
    render(){
      const {demo,done,sound}=this.state;
      const next=lessons.findIndex((_,i)=>this.unlocked(i)&&!done.includes(i));
      const date=new Date(this.state.now);const today=date<new Date(2026,11,1)?0:date>=adventEnd?24:date.getDate()-1;
      const pad=n=>String(n).padStart(2,'0');
      return h('div',{className:'site '+(this.state.appView==='home'?'app-home':'app-inner')},
        h('header',{className:'nav'},h('a',{className:'brand',href:'#top','aria-label':'Петь — это легко! Главная'},mascot('brand-fox','hello'),h('span',{className:'brand-wordmark'},'Вокал')),this.appNavigation(),h('button',{className:'sound-toggle','aria-pressed':sound,onClick:()=>this.setState(s=>({sound:!s.sound}))},sound?'♫ Звук вкл.':'♪ Звук выкл.')),
        h('main',{id:'top'},
          this.appPanel('home',this.renderHumanHero(),this.renderHomeMenu(),this.renderFeed(),h('section',{className:'teacher',id:'lessons'},h('div',{className:'teacher-copy'},h('div',{className:'eyebrow'},'03 / ИНДИВИДУАЛЬНЫЙ ВОКАЛ'),h('h2',null,'Твой голос.',h('br'),h('em',null,'Твоя история.')),h('p',null,'Адвент — первый шаг. Индивидуальный урок может помочь разобраться с техникой, выбрать упражнения и получить обратную связь.'),h('button',{className:'cta',onClick:()=>this.open('booking')},'Хочу познакомиться с преподавателем ↗'),h('p',{className:'note'},'Формат, стоимость и расписание уточняйте у преподавателя.'),h('p',{className:'note'},'Видеоприветствие появится после записи преподавателем.')),h('div',{className:'teacher-portraits',role:'group','aria-label':'Фотографии преподавателя'},
            ...[['teacher-stage.webp','Педагог по вокалу на сцене',900,894],['teacher-portrait.webp','Портрет педагога по вокалу',900,882]].map(([src,alt,width,height])=>h('img',{key:src,src:'./ira-gallery/'+src,alt,width,height,loading:'lazy',decoding:'async'})))),h('section',{className:'faq'},h('div',{className:'eyebrow'},'05 / ВОПРОСЫ'),h('h2',null,'Перед первым шагом'),[['Нужен ли опыт?','Демонстрационные упражнения рассчитаны на знакомство с вокалом; программу утверждает преподаватель.'],['Сколько времени нужно?','Выдели около пяти минут. В уроке можно включить таймер или заниматься без него.'],['Что если пропущу день?','Окна предыдущих дней остаются доступны. Можно вернуться к ним в удобное время.'],['Как записаться на урок?','Напишите преподавателю в Telegram или позвоните по номеру, указанному в разделе контактов.']].map(([q,a])=>h('details',{key:q},h('summary',null,q),h('p',null,a)))),this.renderShare(),this.renderJourney(),h('section',{className:'contacts',id:'contacts'},h('div',null,h('div',{className:'eyebrow'},'04 / КОНТАКТЫ'),h('h2',null,'Педагог по вокалу'),h('p',null,'Преподаватель вокала. Вопросы о занятиях.')),h('div',null,this.contactLinks(),h('p',{className:'note'},contact.handle),h('p',{className:'note'},h('a',{href:contact.instagram,target:'_blank',rel:'noopener noreferrer'},'Instagram: @iren_sonora ↗')))),this.renderFinalBooking()),
          this.appPanel('learn',this.renderBasics(),h('section',{className:'method'},h('div',{className:'eyebrow'},'02 / МАЛЕНЬКИЕ РИТУАЛЫ'),h('h2',null,'Не нужно быть певцом,',h('br'),h('em',null,'чтобы начать петь.')),h('div',{className:'tiles'},[['01','Дыхание','Мягкие упражнения для дыхания и голоса.'],['02','Музыка','Ритм, интонация и эмоциональная выразительность.'],['03','Открытие','Небольшое задание в своём темпе.']].map(([n,t,d])=>h('article',{className:'tile',key:n},h('span',{className:'tile-num'},n+' /'),h('h3',null,t),h('p',null,d))))),h('nav',{className:'learning-tools','aria-label':'Тренажёры внутри обучения'},h('a',{href:'#studio'},'Виртуальная студия →'),h('a',{href:'#lab'},'Музыкальные тренажёры →')),this.renderStudio(),this.renderLab()),
          this.appPanel('seasonal',h('a',{className:'app-back',href:'#top'},'← Главная'),this.renderHouse(next,today,pad))),
        h('div',{className:'mobile-booking app-tabbar'},this.appNavigation(true)),
        h('footer',null,h('span',null,'Петь — это легко! / 2026'),h('span',null,'Демонстрационная версия'),h('button',{className:'secondary',onClick:()=>{if(window.confirm('Сбросить прогресс в текущем режиме?')){save(demo,[]);this.setState({done:[],houseNotice:'',houseFoxReward:null})}}},'Сбросить прогресс')),
        this.renderAdventDialog(pad));
    }
  };
}
