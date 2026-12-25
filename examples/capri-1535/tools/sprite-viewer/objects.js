// Inspection-scale action studies. All coordinates refer to one transparent cell.
async function objectStudies(sources) {
  const w=512,h=384;
  const canvas=(width,height)=>{
    const el=document.createElement('canvas');
    el.width=width;el.height=height;
    return el.getContext('2d',{willReadFrequently:true});
  };
  const clamp=t=>Math.max(0,Math.min(1,t));
  const ease=t=>clamp(t)**2*(3-2*clamp(t));
  function ellipse(c,x,y,rx,ry,color){
    c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill();
  }
  function crank(c,img,i){
    const insert=ease(i/6), turn=ease((i-6)/11);
    const stop=Math.sin(Math.PI*clamp((i-17)/4))*.045;
    c.translate(130+63*(1-insert),190-20*(1-insert));
    c.rotate(-.77*(1-turn)+stop);
    c.scale(.69,.69);
    c.drawImage(img,-47,-107,400,400);
  }
  function flask(c,img,i){
    const tilt=ease((i-5)/7)-ease((i-19)/6);
    c.save();
    c.translate(275+20*tilt,227-45*tilt);
    c.rotate(-2.06*tilt);c.scale(.79,.79);c.translate(-190,-225);
    // Keep the rim in front of the stopper.
    c.save();c.beginPath();c.rect(0,57,400,343);c.clip();c.drawImage(img,0,0,400,400);c.restore();
    ellipse(c,188,65,41,15,'#ae5124');ellipse(c,188,64,35,12,'#461f14');
    const lip=c.getTransform().transformPoint({x:151,y:65});
    c.restore();
    const t=clamp(i/11);
    c.save();c.translate(272+171*t,90-252*t+474*t*t-9*Math.sin(Math.PI*clamp((i-11)/3)));
    c.rotate(1.57*ease(t));c.scale(.79,.79);
    c.beginPath();c.roundRect(-34,-26,68,51,10);c.clip();c.drawImage(img,-186,-51,400,400);c.restore();
    if(i>=12&&i<=19){
      const f=clamp((i-12)/4),fall=clamp((i-16)/4);
      const x=lip.x-i*w, y=lip.y+10*f+100*fall*fall;
      const r=(3+6*f)*(1-fall**4);
      ellipse(c,x,y,r,1.38*r,'#a85e0a');ellipse(c,x,y,r*.81,r*1.22,'#eca71a');
      ellipse(c,x-2,y-2,1.8,3,'#fff5b4');
    }
  }
  function letter(c,img,i){
    const pass=ease(i/13),settle=ease((i-13)/6);
    c.translate(191+125*pass-8*settle,224-62*pass+22*settle);
    c.rotate(-.13+.44*pass-.065*settle);
    c.drawImage(img,-187,-125,374,250);
    // A passing reflection stays confined to the intact wax.
    if(i>9&&i<17){
      c.globalCompositeOperation='source-atop';
      c.beginPath();c.arc(10,-11,28,0,Math.PI*2);c.clip();
      const x=(i-13)*13+10,g=c.createLinearGradient(x-14,-6,x+14,-16);
      g.addColorStop(0,'#ffdea000');g.addColorStop(.5,'#ffdea066');g.addColorStop(1,'#ffdea000');
      c.fillStyle=g;c.fillRect(-21,-42,62,62);
    }
  }
  function bundle(c,img,i){
    // Pivot about the first corner to touch down, then rock onto the base.
    const fall=clamp(i/9),rock=ease((i-9)/3),rebound=Math.sin(Math.PI*clamp((i-12)/5));
    c.translate(86+4*rock,212+106*fall**2-4*rebound);
    c.rotate(-.128*(1-rock)+.021*rebound);
    c.drawImage(img,-29,-188,398,265);
    for(let n=0;n<16;n++){
      const side=n%2,t=clamp((i-9-3*side-n%3)/9);
      if(!t||t===1)continue;
      c.globalAlpha=.72*(1-t);
      ellipse(c,side?331+t*(22+n*2):5-t*(30+n*2),-4-(12+n*2)*4*t*(1-t),1+n%3,1.3,'#e1ba7d');
    }
  }
  const specs=[
    ['Manovella','winch-handle','Innesto e rotazione',crank,24,130,190],
    ['Ampolla','oil-flask','Una goccia per la carrucola',flask,27,275,227],
    ['Lettera','sealed-letter','Consegna a sigillo intatto',letter,22,256,192],
    ['Fagotto','oilskin-bundle','Appoggio della tela cerata',bundle,22,256,318]
  ];
  return Promise.all(specs.map(async ([name,id,action,paint,count,x,y],index)=>{
    const img=new Image();img.src=sources[id];await img.decode();
    const src=canvas(img.width,img.height);src.drawImage(img,0,0);
    if(index<2){
      const pixels=src.getImageData(0,0,img.width,img.height),d=pixels.data;
      for(let j=0;j<d.length;j+=4){
        const edge=Math.max(d[j],d[j+2]);
        d[j+3]*=1-clamp((d[j+1]-edge-8)/85);
        d[j+1]=Math.min(d[j+1],edge);
      }
      src.putImageData(pixels,0,0);
    }
    const clips=[1,count].map((length,k)=>{
      const sheet=canvas(w*length,h);
      for(let i=0;i<length;i++){
        sheet.save();sheet.translate(i*w,0);sheet.beginPath();sheet.rect(0,0,w,h);sheet.clip();
        paint(sheet,src.canvas,i);sheet.restore();
      }
      return {role:k?'action':'still',count:length,fps:12,url:sheet.canvas.toDataURL()};
    });
    return {name,id,w,h,x,y,action,clips};
  }));
}
