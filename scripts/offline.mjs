// Create a portable file with no server, remote scripts or external assets.
// The three modules have a fixed order, named exports and single-line imports.
import {readFileSync, writeFileSync, mkdirSync} from 'node:fs';
import {Script} from 'node:vm';
import { examples } from '../src/examples.mjs';
const read = file => readFileSync(new URL('../'+file,import.meta.url),'utf8');
const contents = name => read('src/'+name+'.mjs')
  .replace(/^import .*;$/gm,'').replace(/^export (const|function) /gm,'$1 ');
const script = "'use strict';\nconst registry = "+read('data/providers.json')+';\n'+
  ['traffic','model','report','calculator'].map(contents).join('\n')+
  "\nmountCalculator(document.getElementById('calculator'), { examples: "+JSON.stringify(examples)+" });";
new Script(script);
const inline = name => 'data:'+(name.endsWith('.svg')?'image/svg+xml':'font/woff2')+
  ';base64,'+readFileSync(new URL('../assets/'+name,import.meta.url)).toString('base64');
const css = read('src/demo.css').replace(/\.\.\/assets\/([\w-]+\.woff2)/g,(_,file)=>inline(file)) + '\n' + read('src/calculator.css');
const notices = ['LICENSE','assets/inter-OFL.txt','assets/jetbrainsmono-OFL.txt','assets/redhatdisplay-OFL.txt']
  .map(read).join('\n').replaceAll('--','—');
const html = read('index.html').replace('</body>',()=> '<!--\n'+notices+'\n-->\n</body>').replace(/\.\/assets\/([\w-]+\.svg)/g,(_,file)=>inline(file))
  .replace(/<link rel="stylesheet"[^>]+>\s*<link rel="stylesheet"[^>]+>/,()=>'<style>'+css+'</style>')
  .replace(/<script type="module">[^]*?<\/script>/,()=>'<script>'+script.replace(/<\/script/gi,'<\\/script')+'</script>');
const dir = new URL('../dist/',import.meta.url);
mkdirSync(dir,{recursive:true});
writeFileSync(new URL('voice-limits.html',dir),html);
console.log('Open dist/voice-limits.html in a browser.');
