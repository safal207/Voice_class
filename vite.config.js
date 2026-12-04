import {readFileSync} from 'node:fs';
import {defineConfig} from 'vite';

const bootFox=readFileSync(new URL('./src/fox.svg',import.meta.url),'utf8')
  .replace(/<style>[\s\S]*?<\/style>/g,'');
const waitStyles=readFileSync(new URL('./src/fox.css',import.meta.url),'utf8')
  .split('/* shared wait motion */')[1];
if(!waitStyles)throw new Error('Missing waiting mascot styles');
export default defineConfig({base:'./',plugins:[{
  name:'inline-boot-fox',
  transformIndexHtml:{
    order:'pre',
    handler(html){
      return html.replace('<!-- voice-boot-fox -->',()=>bootFox)
        .replace('</style></head>',()=>waitStyles+'</style></head>');
    }
  }
},{
  name:'defer-app-css-until-ready',
  apply:'build',
  transformIndexHtml:{
    order:'post',
    handler(html){
      return html.replace(/<link rel="stylesheet" crossorigin href="([^"]+\.css)">/g,
        `<link rel="stylesheet" crossorigin href="$1" media="print" data-app-style onload="this.media='all'" onerror="this.setAttribute('data-app-style-error','')">`);
    }
  }
}]});
