import React from 'react';
import {createRoot} from 'react-dom/client';
import {makeApp} from './app.js';
import {lessons} from './lessons.js';
import './style.css';
import './fox.css';
import './house-opening.css';
import './holiday.css';
import foxSvg from './fox.svg?raw';
const App=makeApp(React,lessons,import.meta.env.BASE_URL+'ira-portrait.webp',foxSvg.replace(/<style>[\s\S]*?<\/style>/g,''));
const root=document.getElementById('root');
const styles=[...document.querySelectorAll('link[data-app-style][media="print"]')];
// Keep the inline companion visible while the production stylesheet is still loading.
const mount=()=>createRoot(root).render(React.createElement(App));
if(styles.length)Promise.all(styles.map(style=>new Promise(resolve=>{
  style.addEventListener('load',resolve,{once:true});
}))).then(mount);
else mount();
