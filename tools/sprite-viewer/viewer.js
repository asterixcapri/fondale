import * as game from "fondale-project";
import { catalog, companions, frameAt, perspective, placement, sheetOf } from "./catalog.mjs";

const project = Reflect.get(game, "project") ?? Reflect.get(game, "default");
if (!project?.scenes) throw Error("Export a GameProject as project or default");
const groups = catalog(project);
const $ = selector => document.querySelector(selector);
const stage = $("#scene");
stage.width = 1280;
stage.height = 720;
const images = new Map();
const label = id => id.replace(/([a-z])([A-Z])/g, "$1 $2").replace(/[-_]/g, " ").replace(/^./, c => c.toUpperCase());
const itemName = item => {
  const labels=item.entity?.noun?.labels ?? [];
  return labels.find(l=>l.when?.equals===false)?.text ?? labels.find(l=>!l.when)?.text ?? label(item.id);
};
const length = clip => sheetOf(clip).frames.length;
const options = (select, list) => select.replaceChildren(...list.map(([text, value]) => new Option(text, value)));
let group, item, clip, facing, mode, frame, fps, layers, background, view;
let playing = !matchMedia("(prefers-reduced-motion: reduce)").matches, last = 0;
const anchor = (clip, cell) => clip.anchor ?? { x: cell.width / 2, y: cell.height };

function image(url) {
  if (!images.has(url)) {
    const img = new Image();
    images.set(url, img);
    img.onload = refresh;
    img.onerror = () => { $("#location").textContent = "Immagine non disponibile"; };
    img.src = String(url);
  }
  return images.get(url);
}

function sprite(c, entry, direction, time, x, y, scale) {
  const sheet = sheetOf(entry, direction);
  const img = image(sheet.image);
  if (!img.naturalWidth) return;
  const cell = frameAt(entry, time, direction), a = anchor(entry, cell);
  c.drawImage(img, cell.x, cell.y, cell.width, cell.height, x-a.x*scale, y-a.y*scale,
    cell.width*scale, cell.height*scale);
}

function isolate(canvas, entry, direction, time, grid) {
  const c = canvas.getContext("2d"), { width, height } = canvas;
  c.clearRect(0, 0, width, height);
  if (grid) {
    for (let y=0; y<height; y+=32) for (let x=0; x<width; x+=32) {
      c.fillStyle = (x+y)%64 ? "#314150" : "#3b4e5e";
      c.fillRect(x,y,32,32);
    }
  }
  const cell = frameAt(entry, time, direction), a = anchor(entry, cell);
  const z = .92 * Math.min(width/cell.width, height/cell.height);
  sprite(c, entry, direction, time, width/2+(a.x-cell.width/2)*z, height/2+(a.y-cell.height/2)*z, z);
}

function composition() {
  // A shared action can be staged elsewhere than the Object's initial position.
  const projection = group === "oggetti" && groups.scenari.find(s =>
    s.clips.some(entry => entry.animation === clip.animation));
  const selected = projection ? projection.clips.find(c => c.animation === clip.animation) : clip;
  const placed = group === "oggetti" && !projection && placement(project,item.id,clip.appearance);
  const sceneId = projection?.scene ?? placed?.scene ?? item.scene;
  const scene = project.scenes[sceneId];
  $("#location").textContent=(sceneId?label(sceneId)+" · ":"")+
    (clip.animation.timing.loop?"Ciclo":"Anteprima");

  background = scene && image(scene.background);
  layers = [];
  if (!scene) return;
  const linked = selected.entity ? companions(project, sceneId, selected) : [];
  function add(entity, position, depth, isScenery) {
    const active = entity === (selected.entity ?? item.entity);
    const cue = linked.find(d => scene.scenery[d.subject.scenery] === entity);
    const entry = active ? clip : entity && entity.appearances && entity.appearances[entity.initialAppearance];
    if (!entry || !position) return;
    if (entry.kind === "background-region") return;
    const name = cue?.animation ?? entry.roles?.default;
    const animation = active ? clip.animation : entry.animations?.[name];
    if (!animation) return;
    const data = active ? selected : { animation, anchor: entry.visualAnchor };
    const direction = active ? facing : entity.initialFacing;
    const scale = isScenery ? 1 : perspective(scene, position.y);
    layers.push({ data, direction, position, scale, depth, active });
    image(sheetOf(data, direction).image);
  }
  for (const entry of Object.values(scene.scenery ?? {})) {
    const appearance = entry.appearances[entry.initialAppearance];
    if (appearance.kind === "background-region" && entry !== selected.entity) {
      layers.push({ area: appearance.area, depth: entry.baseline });
    } else add(entry, entry.position, entry.baseline, true);
  }
  for (const entry of [...Object.values(project.objects ?? {}), ...Object.values(project.characters ?? {})]) {
    if (projection && entry === item.entity) continue;
    if (placed && entry === item.entity) add(entry, placed.groundPoint, placed.groundPoint.y, false);
    else if (entry.initialScene === sceneId) add(entry, entry.initialGroundPoint, entry.initialGroundPoint?.y, false);
  }
  layers.sort((a,b) => a.depth-b.depth);
  const target = layers.find(layer => layer.active);
  const { width, height } = scene.size;
  let x=width/2, y=height/2, z=Math.min(1280/width,720/height);
  if (target && mode === "detail") {
    const cell=sheetOf(selected,facing).frames[0], a=anchor(selected,cell);
    x=target.position.x+(cell.width/2-a.x)*target.scale;
    y=target.position.y+(cell.height/2-a.y)*target.scale;
    z=Math.max(z,Math.min(1100/cell.width,545/cell.height)/target.scale);
    x=Math.max(640/z,Math.min(width-640/z,x));
    y=Math.max(360/z,Math.min(height-360/z,y));
  }
  view={ x, y, z };
}

function draw(canvas, seconds) {
  if (mode === "grid" || !background) return isolate(canvas,clip,facing,seconds,true);
  const c=canvas.getContext("2d");
  c.fillStyle="#101923";c.fillRect(0,0,canvas.width,canvas.height);
  if (!background.naturalWidth) return;
  c.save();
  c.scale(canvas.width/1280,canvas.height/720);
  c.translate(640,360);c.scale(view.z,view.z);c.translate(-view.x,-view.y);
  c.drawImage(background,0,0);
  for (const layer of layers) {
    if (layer.area) {
      c.save();c.beginPath();
      for (const point of layer.area) c.lineTo(point.x,point.y);
      c.closePath();c.clip();c.drawImage(background,0,0);c.restore();
      continue;
    }
    const { data, direction, position, scale } = layer;
    sprite(c,data,direction,seconds,position.x,position.y,scale);
  }
  c.restore();
}

function button(text, fn) {
  const b=document.createElement("button");
  b.textContent=text;b.onclick=fn;
  return b;
}

function thumb(b) {
  const t=document.createElement("canvas");
  t.width=192;t.height=108;b.prepend(t);
  return t;
}

function refresh() {
  if (!clip) return;
  for (const [i,t] of document.querySelectorAll("nav canvas").entries()) {
    const other=groups[group][i];
    if (group==="scenari") {
      const img=image(project.scenes[other.scene].background);
      if (img.naturalWidth) {
        const z=Math.max(t.width/img.width,t.height/img.height);
        t.getContext("2d").drawImage(img,(t.width-img.width*z)/2,(t.height-img.height*z)/2,img.width*z,img.height*z);
      }
    } else {
      const first=other.clips.find(c=>c.defaultRole) ?? other.clips[0];
      if (other.entity.inventoryAppearance) {
        const icon=image(other.entity.inventoryAppearance);
        if(icon.naturalWidth) t.getContext("2d").drawImage(icon,48,6,96,96);
      } else isolate(t,first,other.entity.initialFacing,0,false);
    }
  }
  for (const [i,t] of document.querySelectorAll("#strip canvas").entries()) {
    if (group==="scenari" && mode!=="grid") draw(t,i/clip.animation.timing.framesPerSecond);
    else isolate(t,clip,facing,i/clip.animation.timing.framesPerSecond,false);
  }
  seek(frame);
}

function seek(value) {
  const count=length(clip);
  frame=(value+count)%count;
  $("input").value=frame;
  $("output").textContent=(frame+1)+" / "+count;
  const strip=$("#strip");
  strip.querySelector('[aria-pressed=true]')?.removeAttribute("aria-pressed");
  const b=strip.children[frame];
  b.setAttribute("aria-pressed","true");
  const left=b.offsetLeft-strip.children[0].offsetLeft;
  if (left<strip.scrollLeft || left+b.offsetWidth>strip.scrollLeft+strip.clientWidth) strip.scrollLeft=left;
  draw(stage,frame/clip.animation.timing.framesPerSecond);
}

function run(value) {
  playing=value;last=0;
  $("#play").innerHTML=playing
    ? '<svg width="20" height="20" fill="currentColor"><path d="M4 3h4v14H4zM12 3h4v14h-4z"/></svg>'
    : '<svg width="20" height="20" fill="currentColor"><path d="M5 2v16l13-8z"/></svg>';
  $("#play").setAttribute("aria-label",playing?"Pausa":"Riproduci");
}

function pauseAt(i) {run(false);seek(i)}
function speed() {
  fps=Number($("#speed").value);last=0;
  $("#duration").textContent=(length(clip)/fps).toLocaleString("it",{maximumFractionDigits:2})+" s";
}

function selectClip() {
  clip=item.clips[$("#roles").value];
  frame=0;
  const directions=Object.keys(clip.animation.sheets ?? {});
  $("#facing").hidden=!directions.length;
  options($("#direction"),directions.map(d=>[label(d),d]));
  facing=directions.includes(item.entity?.initialFacing)?item.entity.initialFacing:directions[0];
  if (facing) $("#direction").value=facing;
  const cell=sheetOf(clip,facing).frames[0], a=anchor(clip,cell);
  $("#cell").textContent=cell.width+" × "+cell.height+" px";
  $("#anchor").textContent=a.x+", "+a.y;
  const rate=clip.animation.timing.framesPerSecond;
  options($("#speed"),[...new Set([2,4,8,12,16,24,rate])].sort((a,b)=>a-b).map(n=>[n+" fps",n]));
  $("#speed").value=rate;
  speed();
  $("input").max=length(clip)-1;
  $("#strip").replaceChildren(...Array.from({length:length(clip)},(_,i)=>{
    const b=button(String(i+1),()=>pauseAt(i));thumb(b);return b;
  }));
  run(playing);
  selectMode(mode);
}

function selectMode(value) {
  mode=value;
  const modes=project.scenes[item.scene]?[["Scena","scene"],["Dettaglio","detail"],["Griglia","grid"]]:[["Griglia","grid"]];
  $("#modes").replaceChildren(...modes.map(([text,id])=>{
    const b=button(text,()=>selectMode(id));
    b.setAttribute("aria-pressed",mode===id);return b;
  }));
  composition();refresh();
}

function selectItem(next) {
  item=next;
  mode=group==="scenari"?"scene":group==="oggetti"||!project.scenes[item.scene]?"grid":"detail";
  [...$("nav").children].forEach((b,i)=>b.setAttribute("aria-pressed",groups[group][i]===item));
  $("h1").textContent=itemName(item);
  options($("#roles"),item.clips.map((c,i)=>[[c.id,c.appearance,c.name].filter(Boolean).map(label).join(" · "),i]));
  const preferred=item.clips.find(c=>c.defaultRole && length(c)>1) ??
    item.clips.find(c=>length(c)>1) ?? item.clips.find(c=>c.defaultRole) ?? item.clips[0];
  $("#roles").value=item.clips.indexOf(preferred);
  selectClip();
}

function navigate() {
  const [requested, target]=location.hash.slice(1).split("/");
  group=Object.hasOwn(groups,requested)&&groups[requested].length?requested:Object.keys(groups).find(k=>groups[k].length);
  for (const a of document.querySelectorAll("header a")) {
    a.hidden=!groups[a.hash.slice(1)].length;
    a.toggleAttribute("aria-current",a.hash==="#"+group);
  }
  if (!group) { $("main").textContent="Nessuna risorsa disponibile";return; }
  $("aside small").textContent=label(group);
  $("nav").setAttribute("aria-label",label(group));
  $("nav").replaceChildren(...groups[group].map(entry=>{
    const b=button(itemName(entry),()=>{location.hash=group+"/"+entry.id});thumb(b);return b;
  }));
  selectItem(groups[group].find(i=>i.id===target) ?? groups[group][0]);
}

$("#roles").onchange=selectClip;
$("#direction").onchange=e=>{facing=e.target.value;composition();refresh()};
$("#speed").onchange=speed;
$("#prev").onclick=()=>pauseAt(frame-1);
$("#next").onclick=()=>pauseAt(frame+1);
$("#play").onclick=()=>run(!playing);
$("input").oninput=e=>pauseAt(Number(e.target.value));
$("#sheet").onclick=()=>{
  const canvas=document.createElement("canvas");
  const sheet=sheetOf(clip,facing), cell=sheet.frames[0];
  const cols=Math.min(sheet.frames.length,Math.max(1,Math.floor(4096/cell.width)));
  canvas.width=cols*cell.width;canvas.height=Math.ceil(sheet.frames.length/cols)*cell.height;
  const c=canvas.getContext("2d");
  sheet.frames.forEach(({x,y,width,height},i)=>{
    c.drawImage(image(sheet.image),x,y,width,height,i%cols*width,Math.floor(i/cols)*height,width,height);
  });
  $("#sheet").href=canvas.toDataURL();
  $("#sheet").download=item.id+"-"+clip.name+".png";
};
$("#export").onclick=()=>{
  $("#export").href=stage.toDataURL();
  $("#export").download=item.id+"-"+clip.name+"-"+(frame+1)+".png";
};
document.onkeydown=e=>{
  if(e.target.matches("input,select,button,a"))return;
  if(e.code==="Space"){e.preventDefault();run(!playing)}
  if(e.key==="ArrowRight"||e.key==="ArrowLeft")pauseAt(frame+(e.key==="ArrowRight"?1:-1));
};
window.onhashchange=navigate;
function tick(t) {
  if (playing && clip && length(clip)>1) {
    if(!last)last=t;
    const n=Math.floor((t-last)*fps/1000);
    if(n>0){last+=n*1000/fps;seek(frame+n)}
  }
  requestAnimationFrame(tick);
}
navigate();requestAnimationFrame(tick);
