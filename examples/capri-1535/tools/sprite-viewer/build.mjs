import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
const root = new URL('../../', import.meta.url);
const file = path => new URL(path, root);
const doc = readFileSync(file('DESIGN.md'), 'utf8');
const colors = Object.fromEntries([...doc.matchAll(/^\| (\w+) \| (#[0-9a-f]{6}) \|/gmi)].map(m => [m[1], m[2]]));
const tokens = ['backing','inventoryWell','border','text','preferred','selected'];
const css = tokens.map(k => {
  if (!colors[k]) throw Error('Missing DESIGN.md color: ' + k);
  return '--' + k + ':' + colors[k];
}).join(';');
const encode = (type, buffer) => 'data:' + type + ';base64,' + buffer.toString('base64');
const font = encode('font/ttf', readFileSync(file('src/hud/alegreya-sans-medium.ttf')));
const backgrounds = ['harbour','cloister','drifting-boat'].map(scene => {
  const path = name => file('src/scenes/' + scene + '/' + name + '.png').pathname;
  const args = [path('background')];
  if (scene === 'drifting-boat') {
    for (const [part,offset] of [['mast-rigging','+0+0'],['shelter-roof','+895+35'],['shelter-post','+1180+150'],['foreground-hull','+0+575']])
      args.push(path(part + '-overlay'), '-geometry', offset, '-composite');
  }
  return encode('image/jpeg',execFileSync('magick',[...args,'-quality','90','jpg:-'],{maxBuffer:8000000}));
});
const people = [
  ['Raffaele','raffaele',96,288,48,288,0,850,560],
  ['Michele','michele',256,292,128,288,0,610,585],
  ['Frate Elia','brother-elia',256,256,128,252,1,790,620],
  ['Marinaio ferito','wounded-sailor',166,166,83,164,2,1098,602]
].map(([name,id,w,h,x,y,scene,gx,gy]) => {
  const hero = id === 'michele';
  const clips = (hero ? ['idle','speaking','walking'] : ['idle-loop','speaking']).map((role,i) => {
    const path = hero ? 'runtime-workwear-' + role + '-right' : role;
    const png = readFileSync(file('src/characters/' + id + '/' + path + '.png'));
    const count = png.readUInt32BE(16) / w;
    if (!Number.isInteger(count) || png.readUInt32BE(20) !== h) throw Error(path);
    return {role, count, fps:i===2?16:8, url:encode('image/png',png)};
  });
  return {name,id,w,h,x,y,scene,gx,gy,clips};
});
const objects = Object.fromEntries(['winch-handle','oil-flask','sealed-letter','oilskin-bundle'].map(id=>{
  const path = id==='oilskin-bundle' ? 'tools/sprite-viewer/bundle-study.png' : 'art/objects/'+id+'/master.png';
  return [id,encode('image/png',execFileSync('magick',[file(path).pathname,'-resize','800x800','png:-'],{maxBuffer:4000000}))];
}));
const out = process.argv[2];
const scenery = Object.fromEntries(Object.entries({
  dusk:'../tools/sprite-viewer/dusk.jpg',post:'scenes/drifting-boat/shelter-post-overlay.png',
  rail:'scenes/drifting-boat/foreground-hull-overlay.png',gozzo:'scenes/harbour/gozzo.png',
  winch:'scenes/harbour/winch-missing-handle.png',arm:'objects/winch-handle/installed.png',
  nets:'scenes/harbour/nets-covering.png',moved:'scenes/harbour/nets-moved.png',
  oil:'objects/oil-flask/scene.png',locked:'scenes/cloister/well-lubricated.png',
  freed:'scenes/cloister/well-freed.png'
}).map(([key,path])=>[key,encode(key==='dusk'?'image/jpeg':'image/png',readFileSync(file('src/'+path)))]));
if (!out || !out.endsWith('.html')) throw Error('Provide an output .html path');
writeFileSync(out,readFileSync(new URL('viewer.html',import.meta.url),'utf8')
  .replace('/*palette*/',css).replace('FONT_DATA',font)
  .replace('/*STUDIES*/',()=>readFileSync(new URL('objects.js',import.meta.url),'utf8'))
  .replace("/*SCENERY*/",()=>readFileSync(new URL("scenery.js",import.meta.url),"utf8"))
  .replace('/*ASSETS*/',JSON.stringify({backgrounds,people,objects,scenery})));
