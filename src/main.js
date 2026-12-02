import React from 'react';
import {createRoot} from 'react-dom/client';
import {makeApp} from './app.js';
import {lessons} from './lessons.js';
import './style.css';
import './fox.css';
import foxSvg from './fox.svg?raw';
const App=makeApp(React,lessons,import.meta.env.BASE_URL+'ira-portrait.webp',foxSvg.replace(/<style>[\s\S]*?<\/style>/g,''));
createRoot(document.getElementById('root')).render(React.createElement(App));
