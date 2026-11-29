import React from 'react';
import {createRoot} from 'react-dom/client';
import {makeApp} from './app.js';
import {lessons} from './lessons.js';
import './style.css';
const App=makeApp(React,lessons,import.meta.env.BASE_URL+'ira-portrait.webp');
createRoot(document.getElementById('root')).render(React.createElement(App));
