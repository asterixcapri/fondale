// Browser-side authoring pass. The game consumes only the resulting sheets.
export async function renderMotion(sources) {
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
  function drift(c,t){
    // The camera is on deck. Apply inverse heave and roll to the distant world.
    c.save();c.translate(640,216-7*sin(t-1.1));c.rotate(-.015*sin(t)-.003*sin(2*t+.7));
    c.scale(1.065,1.1);c.translate(-640,-216);
    c.drawImage(art.dusk,0,0);
    // A long swell runs under the fine crests. Displacement dies off at the horizon.
    for(let y=222;y<445;y+=2){
      const depth=(y-222)/220;
      const phase=depth*21-2*t;
      const dx=depth*(7*sin(phase)+4*cos(2*phase+t));
      const dy=depth*(2*sin(phase+.4)+cos(phase*2));
      c.drawImage(art.dusk,12,y+dy,960,2,12+dx,y,960,2);
    }
    water(c,t,0,216,696,184,false);
    c.restore();
    {
      c.drawImage(hull,0,0);
      // The loose upper end and the lower end respond out of phase.
      pivot(c,209,46,.094*sin(2*t-.7)+.035*sin(3*t),()=>c.drawImage(ends,170,40,60,130,170,40,60,130));
      const sway=.13*sin(2*t+.5)+.04*sin(3*t);
      line(c,151,344,154+9*sin(2*t),315,159-23*sway,274);
      pivot(c,171,252,sway,()=>{
        cut(c,art.deck,'M154 282L166 246 182 179 190 177 181 246 171 274 166 265Z');
      });
      c.drawImage(ends,185,225,65,125,185,225,65,125);
    }
  }
  function moored(c,t){

    c.save();c.clip(new Path2D('M0 338L305 323 331 303 610 303 779 340 779 423 103 544 0 450Z'));
    water(c,t,0,320,785,190,true);
    c.translate(390,431+3*sin(t));
    c.scale(1,-.28);c.globalAlpha=.22;c.drawImage(art.gozzo,-190,-261);c.restore();
    const dy=4*sin(t)+1.2*sin(2*t),a=.012*sin(t+1)+.004*sin(2*t);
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
  function handle(c,t,f){
    const engage=smooth(f/5),turn=smooth((f-5)/17);
    c.translate(195+20*(1-engage),72+5*(1-engage));
    c.rotate(2*PI*turn);
    c.drawImage(art.arm,306,90,48,52,-3,-7,48,52);
  }
  function winch(c,t,f){
    c.drawImage(art.winch,0,0);
    // The Object stays in inventory until the sequence commits. Reuse its exact
    // motion on the winch, aligned to the installed socket on the final frame.
    c.save();c.translate(120,9);handle(c,t,f);c.restore();
    c.save();c.beginPath();c.ellipse(315,81,12,16,0,0,2*PI);c.clip();
    pivot(c,315,81,2*PI*smooth((f-5)/17),()=>c.drawImage(art.winch,0,0));c.restore();
  }
  function nets(c,t,f){


    const pull=smooth((f-5)/25),settle=smooth((f-30)/9);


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
  const output={};
  function atlas(path,w,h,n,cols,paint){
    const context=layer(w*cols,h*Math.ceil(n/cols),()=>{}).getContext('2d');
    for(let i=0;i<n;i++){
      context.save();context.translate(i%cols*w,Math.floor(i/cols)*h);
      context.beginPath();context.rect(0,0,w,h);context.clip();
      paint(context,i*2*PI/n,i);
      context.restore();
    }
    output[path]=context.canvas.toDataURL('image/webp',.94);
  }
  atlas('scenes/drifting-boat/swell',1280,440,27,3,drift);
  // Seen from the tower. Sample the swell at both ends of the keel so that
  // pitch leads heave. The reflected hull breaks up further from the waterline.
  const boat=layer(384,232,c=>{
    c.imageSmoothingQuality='high';
    c.drawImage(art.adrift,0,0,384,232);
  });
  function offshore(c,t){
    const wave=x=>2.8*sin(t+x)+.65*sin(2*t+1.6*x+.4);
    const stern=wave(-.98), bow=wave(.98);
    const y=72+(stern+bow)/2, x=68+2.6*cos(t-.65);
    const pitch=Math.atan2(bow-stern,76);
    const surface=layer(136,88,g=>{
      g.translate(x,y);g.rotate(pitch);
      g.imageSmoothingQuality='high';
      g.drawImage(boat,-48,-58,96,58);
    });
    c.fillStyle='rgba(28,38,57,.44)';
    c.beginPath();c.ellipse(x,y-2.5,43,4.2,pitch,0,2*PI);c.fill();
    for(let i=0;i<24;i++){
      const phase=i*1.65-3*t;
      c.globalAlpha=(.42+.16*cos(phase))*(1-i/24);
      const dx=(2+i*.28)*sin(phase)+2*cos(5*t+i);
      c.drawImage(surface,0,73-i*2.7,136,2.7,dx,69+i,136,1);
    }
    c.globalAlpha=.91;
    c.drawImage(surface,0,0);
    for(let i=0;i<42;i++){
      const u=(i*.618034%1)-.5, phase=i*37+(2+i%3)*t;
      const px=x+u*111+3*sin(phase), py=y+pitch*u*74+1+11*(i*.37%1)**2;
      c.globalAlpha=(.32+.24*cos(phase))*(1-Math.abs(u));
      c.fillStyle=i%3?'#ffe1ab':'#b0c1db';
      c.fillRect(px-3,py+sin(phase),3+3*cos(phase),.9);
    }
  }
  atlas('scenes/coastal-fortification/adrift',136,104,48,8,offshore);
  atlas('scenes/harbour/moored',540,360,32,4,(c,t)=>{
    c.translate(-180,-150);moored(c,t);
  });
  atlas('scenes/harbour/engaging',384,255,24,6,winch);
  atlas('objects/winch-handle/turn',284,320,25,5,(c,t,i)=>{if(i<24)handle(c,t,i)});
  atlas('scenes/harbour/gather',440,178,16,4,(c,t,i)=>nets(c,t,i*2.6));
  atlas('scenes/cloister/raise',295,360,24,6,(c,t,i)=>well(c,t,i*2.8));
  return output;
}
