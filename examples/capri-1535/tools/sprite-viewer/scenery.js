// Scene coordinates remain in the game's painted space. Only the camera crops change.
async function sceneryStudio(assets) {
  const sources={...assets.scenery,port:assets.backgrounds[0],court:assets.backgrounds[1],
    deck:assets.backgrounds[2],sailor:assets.people[3].clips[0].url};
  const art={};
  await Promise.all(Object.entries(sources).map(async ([id,url])=>{
    const image=new Image();image.src=url;await image.decode();art[id]=image;
  }));
  function layer(w,h,paint){
    const sheet=document.createElement('canvas');sheet.width=w;sheet.height=h;
    paint(sheet.getContext('2d'));return sheet;
  }
  function cut(c,image,path,x=0,y=0){
    c.save();c.clip(new Path2D(path));c.drawImage(image,x,y);c.restore();
  }
  function pivot(c,x,y,angle,paint){
    c.save();c.translate(x,y);c.rotate(angle);c.translate(-x,-y);paint();c.restore();
  }
  const {sin,cos,PI}=Math;
  const smooth=t=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t)};
  // Follow the painted rail, roof and standing rigging, leaving the sky and sea open.
  const hull=layer(1280,720,c=>{
    cut(c,art.deck,`M0 346L39 326 38 300 67 294 74 315 95 313 98 363 151 339 200 337 249 330 253 335
    317 327 327 276 320 0H396L411 282 425 314 567 294 570 280 601 277 609 286 908 245
    916 236 933 238 939 99 912 100 938 86 915 76 919 71 935 79 937 62 944 62 946 80
    Q1090 97 1280 76V720H0Z M102 433L98 374 164 348 158 427Z M948 112L943 241 974 237 962 159Z`);
    for(const [path,width] of [
      ['M124 0Q105 80 82 137L0 241 M162 0L84 138 M0 207Q132 132 210 37L227 0 M211 48L270 4',8],
      ['M270 0Q243 219 200 349 M405 0L427 316 M422 0Q441 235 480 282Q510 312 568 278',5],
      ['M415 171Q412 268 430 316 M426 169Q436 238 428 276',6]
    ]){
      const shape=new Path2D(path);c.lineWidth=width;c.strokeStyle='#251919';c.stroke(shape);
      c.save();c.globalCompositeOperation='source-atop';c.drawImage(art.deck,0,0);c.restore();
    }
    cut(c,art.deck,'M51 166Q56 130 87 130Q109 155 73 181L54 178Z M195 44L202 29 218 30 225 48 213 57Z M408 166L427 156 439 173 412 201Z');
  });
  const ends=layer(1280,460,c=>{
    cut(c,art.deck,`M205 45L213 45 217 104 221 127 211 115 207 149 202 135 191 161 188 153 204 103Z
    M197 347L227 240 232 244 242 294 230 269 225 258 201 348Z`);
  });
  // Small crest highlights. Phase, wavelength and lifetime vary with distance.
  function water(c,t,x,y,width,depth,day){
    c.save();
    for(let i=1;i<200;i++){
      const d=(i*.618034)%1,phase=(3+i%5)*t+i*41;
      const px=x+width*((i*.75487766)%1)+d*9*sin(phase);
      const py=y+depth*d*d+2*d*cos(phase);
      const length=(2+12*d)*(1+.5*sin(phase));
      c.globalAlpha=(.08+.24*d)*Math.pow(.5+.5*cos(phase),3);
      c.strokeStyle=day?'#d8fbff':px<210?'#ffc18a':'#93afce';
      c.lineWidth=.6+d;c.beginPath();c.moveTo(px,py);
      c.quadraticCurveTo(px+length*.4,py-2*d,px+length,py);c.stroke();
    }
    c.restore();
  }
  function line(c,x,y,u,v,a,b){
    c.save();c.lineCap='round';
    for(const [color,w,offset] of [['#19151a',4,0],['#846044',2,-.8],['#36241d',1.8,-1]]){
      if(w<2)c.setLineDash([1,3]);
      c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(x,y+offset);
      c.quadraticCurveTo(u,v+offset,a,b+offset);c.stroke();
    }
    c.restore();
  }
  function drift(c,t,frame){
    c.drawImage(art.dusk,0,0);
    // A long swell runs under the fine crests. Displacement dies off at the horizon.
    for(let y=222;y<445;y+=2){
      const depth=(y-222)/220;
      const phase=depth*21-4*t;
      const dx=depth*(7*sin(phase)+4*cos(2*phase+t));
      const dy=depth*(2*sin(phase+.4)+cos(phase*2));
      c.drawImage(art.dusk,12,y+dy,960,2,12+dx,y,960,2);
    }
    water(c,t,0,216,696,184,false);
    const roll=.016*sin(3*t)+.006*sin(5*t+.7);
    c.translate(3*sin(2*t),8*sin(3*t-1.1)+3*sin(5*t));
    pivot(c,640,540,roll,()=>{
      c.drawImage(hull,0,0);
      // The loose upper end and the lower end respond out of phase.
      pivot(c,209,46,.094*sin(5*t-.7)+.035*sin(8*t),()=>c.drawImage(ends,170,40,60,130,170,40,60,130));
      const sway=.13*sin(5*t+.5)+.04*sin(8*t);
      line(c,151,344,154+9*sin(5*t),315,159-23*sway,274);
      pivot(c,171,252,sway,()=>{
        cut(c,art.deck,'M154 282L166 246 182 179 190 177 181 246 171 274 166 265Z');
      });
      c.drawImage(ends,185,225,65,125,185,225,65,125);
      const cell=Math.floor(frame/3)%32;
      c.save();c.fillStyle='#100b0b80';c.beginPath();c.ellipse(1095,591,71,12,-.07,0,PI*2);c.fill();c.restore();
      c.drawImage(art.sailor,166*cell,0,166,166,1020,448,156,156);
      c.drawImage(art.post,1180,150);c.drawImage(art.rail,0,575);
    });
  }
  function moored(c,t){
    c.drawImage(art.port,0,0);
    c.save();c.clip(new Path2D('M0 338L305 323 331 303 610 303 779 340 779 423 103 544 0 450Z'));
    water(c,t,0,320,785,190,true);
    c.translate(390,431+3*sin(3*t));
    c.scale(1,-.28);c.globalAlpha=.22;c.drawImage(art.gozzo,-190,-261);c.restore();
    const dy=4*sin(3*t)+1.2*sin(7*t),a=.012*sin(3*t+1)+.004*sin(5*t);
    const dx=2*sin(2*t);
    c.save();c.translate(200+dx,170+dy);
    pivot(c,190,220,a,()=>cut(c,art.gozzo,'M0 0H398V241L383 259 380 292H0Z'));
    c.restore();
    // Both lines run to the same fixed spot on the quay.
    line(c,594+dx,368+dy+204*a,621,434+dy,681,459);
    line(c,583+dx,442+dy+193*a,623,456+dy,681,459);
    line(c,681,459,712,463,694,467);
    line(c,694,467,665,466,681,459);
    water(c,t,258,449,230,18,true);
  }
  function winch(c,t,f){
    c.drawImage(art.port,0,0);c.translate(1450,330);
    c.drawImage(art.winch,0,0);
    const engage=smooth((f-4)/13),turn=smooth((f-17)/39);
    c.translate(316+29*(1-engage),82+8*(1-engage));
    c.rotate(-.64+2*PI*turn);
    c.drawImage(art.arm,306,90,48,52,-3,-7,48,52);
  }
  function nets(c,t,f){
    c.drawImage(art.port,0,0);
    c.drawImage(art.winch,1450,330);
    const pull=smooth((f-5)/25),settle=smooth((f-30)/9);
    c.translate(1250,435);
    c.drawImage(art.oil,57,109,17,22);
    // Gather from the left. The heavy float trails the leading edge.
    for(let x=0;x<440;x+=4){
      const u=x/440,progress=smooth((f-5-u*6)/25);
      const left=x+(156-158*u)*progress;
      const lift=(1-u)*30*sin(progress*PI);
      const height=178*(1-.44*pull+.06*settle);
      c.globalAlpha=1-settle;
      c.drawImage(art.nets,x,0,4,178,left,155-height*.87-lift,4.2-1.42*progress,height);
    }
    c.globalAlpha=settle;c.drawImage(art.moved,0,0);
  }
  function well(c,t,f){
    c.drawImage(art.court,0,0);c.translate(875,270);
    const lift=smooth((f-5)/36),swing=sin(5*t)*sin(PI*smooth(f/64));
    c.drawImage(art.freed,0,0,295,142,0,0,295,142);
    for(const x of [0,169])c.drawImage(art.freed,x,142,x?126:104,110,x,142,x?126:104,110);
    c.save();c.beginPath();c.rect(102,131,69,120);c.clip();
    pivot(c,137,135,swing*.055,()=>{
      c.drawImage(art.freed,128,141,16,16,129,136,16,21+26*(1-lift));
      c.translate(0,26*(1-lift));cut(c,art.freed,'M130 155H145L165 207V251H106V207Z');
    });
    c.restore();
    c.drawImage(art.freed,0,251,295,109,0,251,295,109);
    pivot(c,247,118,-lift*PI*2,()=>cut(c,art.locked,'M243 115H251V167L295 168V183L243 181Z'));
  }
  const specs=[
    ['Alla deriva','Barca alla deriva','Al largo di Capri · Crepuscolo',288,drift,[640,360,1216],[1000,496,504]],
    ['Gozzo','Gozzo di Raffaele','Porto · All’ormeggio',288,moored,[425,338,840],[460,372,500]],
    ['Argano','Argano del porto','Innesto e giro di prova',72,winch,[1584,443,650],[1740,430,344]],
    ['Reti','Reti da pesca','Porto · Recupero dell’ampolla',60,nets,[1440,476,748],[1460,520,512]],
    ['Pozzo','Carrucola del pozzo','Chiostro · Risalita del secchio',72,well,[860,444,840],[1008,455,530]]
  ];
  return specs.map(([name,title,action,count,paint,...views])=>({
    name,title,action,count,
    render(canvas,f,mode){
      const c=canvas.getContext('2d'),[x,y,width]=views[mode],s=canvas.width/width;
      c.clearRect(0,0,canvas.width,canvas.height);c.save();c.setTransform(s,0,0,s,canvas.width/2-s*x,canvas.height/2-s*y);
      paint(c,2*PI*f/count,f);c.restore();
    }
  }));
}
