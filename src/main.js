import React from 'react';
import {createRoot} from 'react-dom/client';
import {makeApp} from './app.js';
import {localizeText,readLanguage} from './i18n.js';
import {lessons} from './lessons.js';
import './style.css';
import './fox.css';
import './house-opening.css';
import './holiday.css';
import './language.css';
import foxSvg from './fox.svg?raw';
const App=makeApp(React,lessons,import.meta.env.BASE_URL+'ira-portrait.webp',foxSvg.replace(/<style>[\s\S]*?<\/style>/g,''));
const root=document.getElementById('root');
const styles=[...document.querySelectorAll('link[data-app-style][media="print"]')];
// Keep the inline companion visible while the production stylesheet is still loading.
const mount=()=>createRoot(root).render(React.createElement(App));
function showBootRecovery(state,message){
  const boot=root.querySelector('#voice-boot');
  if(!boot)return;
  boot.dataset.recovery=state;
  boot.querySelector('[role="status"]').textContent=localizeText(readLanguage(),message);
}
function waitForStyle(style){
  return new Promise((resolve,reject)=>{
    // The inline handler also catches a cached error before this module runs.
    if(style.hasAttribute('data-app-style-error')){
      reject(new Error('App stylesheet did not load'));
      return;
    }
    style.addEventListener('load',resolve,{once:true});
    style.addEventListener('error',()=>reject(new Error('App stylesheet did not load')),{once:true});
  });
}
if(styles.length){
  const timeout=setTimeout(()=>showBootRecovery('slow','Загрузка дольше обычного. Можно подождать или попробовать снова.'),8000);
  Promise.all(styles.map(waitForStyle)).then(mount,()=>showBootRecovery('error','Не удалось загрузить оформление. Обнови страницу, чтобы продолжить.'))
    .finally(()=>clearTimeout(timeout));
}else mount();
