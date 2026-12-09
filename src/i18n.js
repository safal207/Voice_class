import {englishCopy} from './english-copy.js';

const storageKey='voice-class-language-v1';
const isLanguage=value=>value==='ru'||value==='en';
export function readLanguage(){
  const requested=new URLSearchParams(globalThis.location?.search||'').get('lang');
  if(isLanguage(requested))return requested;
  try{
    const saved=globalThis.localStorage?.getItem(storageKey);
    return isLanguage(saved)?saved:'ru';
  }catch{return 'ru';}
}
export function persistLanguage(language){
  if(!isLanguage(language))return;
  try{globalThis.localStorage?.setItem(storageKey,language);}catch{}
  // Preserve deep links and unrelated query parameters. Explicit English links also
  // keep their language on refresh when storage is disabled.
  try{
    const url=new URL(globalThis.location.href);
    if(language==='en'||url.searchParams.has('lang'))url.searchParams.set('lang',language);
    globalThis.history.replaceState(globalThis.history.state,'',url);
  }catch{}
}
export function localizeText(language,source='',variables){
  const text=language==='en'&&Object.hasOwn(englishCopy,source)?englishCopy[source]:source;
  return variables?text.replace(/\{(\w+)\}/g,(_,name)=>variables[name]??''):text;
}
export function localizeCopy(value){
  if(typeof value==='string')return localizeText('en',value);
  if(Array.isArray(value))return value.map(localizeCopy);
  if(value&&typeof value==='object')return Object.fromEntries(Object.entries(value).map(([key,item])=>[key,localizeCopy(item)]));
  return value;
}
const mainMeta={
  title:'Петь — это легко!',
  description:'Индивидуальные занятия вокалом. Дыхание, опора, эмоции и музыка. Запишись на индивидуальное занятие.',
  alt:'Педагог по вокалу с микрофоном.'
};
export function applyDocumentLanguage(language){
  if(typeof document==='undefined')return;
  document.documentElement.lang=language;
  document.title=localizeText(language,mainMeta.title);
  for(const [selector,copy] of [
    ['[name="description"],[property="og:description"],[name="twitter:description"]',localizeText(language,mainMeta.description)],
    ['[property="og:site_name"],[property="og:title"],[name="twitter:title"]',document.title],
    ['[property="og:image:alt"],[name="twitter:image:alt"]',localizeText(language,mainMeta.alt)],
    ['[property="og:locale"]',language==='en'?'en_US':'ru_RU']
  ])document.querySelectorAll('meta'+selector.split(',').join(',meta')).forEach(meta=>meta.content=copy);
}
