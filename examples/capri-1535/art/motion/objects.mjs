// Inspection-scale action studies. All coordinates refer to one transparent cell.
export async function renderObjects(sources) {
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
      const x=lip.x, y=lip.y+10*f+100*fall*fall;
      const r=(3+6*f)*(1-fall**4);
      ellipse(c,x,y,r,1.38*r,'#a85e0a');ellipse(c,x,y,r*.81,r*1.22,'#eca71a');
      ellipse(c,x-2,y-2,1.8,3,'#fff5b4');
    }
  }
  function letter(c,img,i){
    const pass=ease(i/13),settle=ease((i-13)/6);
    c.translate(321-125*pass+8*settle,224-62*pass+22*settle);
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
  const output={};
  for(const [id,paint,count] of [['oil-flask',flask,27],['sealed-letter',letter,22],['oilskin-bundle',bundle,22]]){
    const img=new Image();img.src=sources[id];await img.decode();
    const src=canvas(img.width,img.height);src.drawImage(img,0,0);
    if(id==='oil-flask'){
      const pixels=src.getImageData(0,0,img.width,img.height),d=pixels.data;
      for(let j=0;j<d.length;j+=4){
        const edge=Math.max(d[j],d[j+2]);
        d[j+3]*=1-clamp((d[j+1]-edge-8)/85);
        d[j+1]=Math.min(d[j+1],edge);
      }
      src.putImageData(pixels,0,0);
    }
    // One transparent cell for a consumed prop between performances.
    const sheet=canvas(128*7,96*Math.ceil((count+1)/7));
    for(let i=0;i<count;i++){
      const frame=canvas(w,h);
      paint(frame,src.canvas,i);
      sheet.imageSmoothingQuality='high';
      sheet.drawImage(frame.canvas,i%7*128,Math.floor(i/7)*96,128,96);
    }
    output['objects/'+id+'/action']=sheet.canvas.toDataURL('image/webp',.96);
  }
  return output;
}
