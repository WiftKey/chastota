"use strict";
const Visuals = (() => {
  const modes = {orbit:"Орбита",bars:"Спектр",wave:"Волна",ring:"Кольцо",mirror:"Зеркало",dots:"Точки",ribbon:"Лента",halo:"Импульс"};
  const presets = [
    {name:"Фиолетовая орбита",mode:"orbit",ink:"#a35cff",bg:"#101119"},
    {name:"Ледяной спектр",mode:"bars",ink:"#abd8ff",bg:"#101622"},
    {name:"Красный импульс",mode:"ribbon",ink:"#ef7185",bg:"#201219"}
  ];
  const tau = 2*Math.PI;
  const sign = new Path2D("M390.50 51.17 L393.50 50.66 L396.75 51.50 L398.54 54.50 L398.89 56.50 L398.69 59.50 L395.14 71.50 L394.48 72.50 L389.50 87.58 L387.08 100.50 L384.01 112.50 L383.64 115.50 L379.35 131.50 L376.93 143.50 L374.53 151.50 L371.44 159.50 L370.50 160.44 L369.82 159.50 L371.16 143.50 L371.10 128.50 L372.10 115.50 L371.12 101.50 L371.54 95.50 L370.50 95.70 L369.28 96.50 L365.34 103.50 L360.02 110.50 L359.75 111.50 L358.50 112.46 L352.50 119.97 L348.13 126.50 L335.50 149.46 L329.97 158.50 L314.69 189.50 L315.50 191.53 L320.50 193.80 L335.50 199.14 L343.50 203.10 L351.50 208.03 L356.74 212.50 L359.50 215.11 L367.59 224.50 L372.50 232.10 L375.50 235.76 L387.16 256.50 L390.33 264.50 L395.06 284.50 L397.48 304.50 L398.24 319.50 L397.95 331.50 L395.78 347.50 L392.55 359.50 L388.56 367.50 L383.50 375.65 L382.50 376.11 L381.68 377.50 L371.50 388.13 L368.79 391.50 L359.50 399.73 L358.50 400.00 L343.50 410.28 L334.78 415.50 L328.50 418.38 L327.50 419.26 L297.50 431.62 L287.50 435.20 L271.50 439.70 L267.50 440.27 L263.50 441.61 L239.50 447.42 L218.50 449.04 L179.50 448.96 L162.50 447.17 L144.50 443.26 L128.50 436.94 L112.50 429.65 L104.50 424.52 L97.50 418.66 L81.50 399.98 L80.48 399.50 L76.50 393.34 L70.50 383.06 L64.33 369.50 L61.91 360.50 L61.18 359.50 L60.14 354.50 L58.61 337.50 L59.38 320.50 L60.78 307.50 L62.05 300.50 L64.17 293.50 L66.27 288.50 L67.13 287.50 L71.48 278.50 L75.28 272.50 L81.50 264.54 L102.50 240.22 L103.50 239.72 L104.33 238.50 L112.50 230.87 L135.50 214.43 L137.53 211.50 L138.10 209.50 L138.19 197.50 L140.81 192.50 L142.50 191.23 L143.50 190.93 L146.25 192.50 L147.68 194.50 L150.50 200.29 L152.50 202.40 L154.50 203.03 L159.50 201.33 L160.50 200.30 L162.50 199.75 L168.50 196.53 L176.50 193.30 L184.92 190.50 L208.50 184.21 L215.50 183.75 L216.50 183.25 L223.50 182.72 L232.50 181.15 L248.50 180.06 L257.50 180.16 L267.50 180.98 L290.50 184.93 L292.50 184.78 L295.27 183.50 L297.58 180.50 L300.40 175.50 L308.39 157.50 L316.03 143.50 L323.20 128.50 L322.50 127.68 L321.50 127.89 L319.91 129.50 L311.50 135.54 L309.31 133.50 L309.05 131.50 L310.25 128.50 L312.18 125.50 L315.89 121.50 L316.35 120.50 L317.72 119.50 L320.50 115.05 L329.25 104.50 L337.14 96.50 L361.50 75.61 L368.50 68.17 L379.50 58.00 L384.50 54.19 Z M243.50 198.47 L247.50 197.83 L251.50 197.74 L255.50 198.55 L252.50 199.91 L248.50 200.56 L232.50 208.31 L231.50 209.27 L225.50 210.22 L222.50 209.65 L219.50 208.45 L216.50 208.18 L215.50 207.62 L211.50 208.46 L208.50 210.81 L206.24 216.50 L204.28 223.50 L200.00 231.50 L198.53 232.50 L191.50 239.97 L184.24 246.50 L183.87 247.50 L182.50 248.47 L177.00 255.50 L175.78 256.50 L170.54 264.50 L171.50 268.38 L172.50 268.00 L174.44 264.50 L177.50 261.56 L181.12 256.50 L187.36 250.50 L192.50 246.12 L195.50 244.33 L199.50 242.66 L200.25 243.50 L199.78 250.50 L197.83 258.50 L196.31 268.50 L194.43 295.50 L193.10 302.50 L192.05 307.50 L188.99 317.50 L186.65 335.50 L185.50 336.48 L184.91 335.50 L183.95 328.50 L182.08 320.50 L180.83 317.50 L177.35 305.50 L171.50 283.12 L169.04 268.50 L165.79 260.50 L162.43 249.50 L160.52 239.50 L158.98 226.50 L157.98 223.50 L158.34 222.50 L160.50 220.65 L176.50 212.78 L184.50 209.63 L189.50 208.11 L191.50 207.93 L192.50 207.24 L200.50 204.96 L208.50 202.76 L213.50 201.94 Z M273.50 211.47 L283.50 210.94 L284.56 211.50 L284.85 212.50 L284.00 215.50 L283.21 216.50 L281.68 223.50 L279.30 231.50 L272.83 248.50 L270.83 255.50 L270.12 256.50 L267.87 265.50 L264.44 275.50 L259.01 295.50 L256.00 304.50 L254.83 311.50 L254.26 312.50 L253.69 319.50 L252.23 327.50 L249.29 338.50 L248.50 340.58 L247.50 340.12 L245.28 333.50 L242.68 327.50 L240.57 320.50 L239.92 319.50 L238.34 311.50 L235.76 288.50 L232.21 268.50 L231.70 262.50 L230.72 256.50 L227.12 241.50 L226.14 231.50 L226.35 228.50 L226.84 226.50 L228.85 224.50 L231.89 222.50 L240.50 218.76 L248.50 216.07 L251.50 215.70 L256.50 214.25 L264.50 212.57 Z M306.50 213.28 L311.50 213.81 L312.50 214.36 L319.50 215.82 L327.50 219.35 L335.50 223.82 L341.50 227.86 L347.04 232.50 L352.65 238.50 L359.65 248.50 L363.90 256.50 L367.29 264.50 L370.07 272.50 L374.81 293.50 L375.92 304.50 L375.99 328.50 L375.76 335.50 L374.29 343.50 L370.02 353.50 L366.72 359.50 L362.17 365.50 L356.50 371.82 L355.33 372.50 L343.50 384.06 L335.50 389.69 L319.50 398.72 L315.50 400.27 L305.50 405.31 L298.50 408.04 L296.50 408.30 L295.50 409.02 L287.50 412.05 L269.50 418.05 L248.50 423.32 L247.50 423.88 L223.50 427.77 L215.50 428.63 L200.50 429.17 L191.50 429.05 L172.50 427.80 L160.50 426.13 L150.50 423.85 L144.50 421.69 L130.54 415.50 L122.50 411.00 L110.50 401.84 L109.58 400.50 L108.50 399.96 L99.50 391.65 L93.50 385.47 L89.25 379.50 L85.43 372.50 L81.78 364.50 L79.99 359.50 L77.00 343.50 L76.37 335.50 L79.97 312.50 L82.39 304.50 L92.20 284.50 L107.25 262.50 L114.50 254.91 L123.47 247.50 L124.03 246.50 L125.64 245.50 L132.18 239.50 L136.50 235.62 L137.50 235.37 L139.50 233.86 L141.50 233.78 L142.35 234.50 L148.16 261.50 L153.03 280.50 L156.40 299.50 L158.80 308.50 L161.37 321.50 L165.85 336.50 L167.40 344.50 L168.13 351.50 L174.53 376.50 L176.26 386.50 L179.53 400.50 L180.31 407.50 L182.50 412.85 L184.50 414.74 L187.50 415.79 L191.50 416.22 L195.50 416.00 L197.50 415.35 L199.36 413.50 L200.84 409.50 L201.84 403.50 L202.10 392.50 L203.08 383.50 L203.43 368.50 L204.14 358.50 L206.00 344.50 L207.73 335.50 L208.00 328.50 L209.20 317.50 L213.07 295.50 L213.47 286.50 L214.50 284.36 L215.75 288.50 L217.06 297.50 L219.89 309.50 L222.32 324.50 L225.36 338.50 L235.83 376.50 L241.42 401.50 L243.84 408.50 L244.13 410.50 L246.50 415.73 L248.50 416.72 L251.50 417.04 L257.50 416.53 L261.50 415.09 L262.83 412.50 L263.93 407.50 L265.19 376.50 L267.57 359.50 L268.30 349.50 L270.23 336.50 L272.48 327.50 L275.43 312.50 L279.39 296.50 L280.00 295.50 L280.32 292.50 L281.90 287.50 L283.17 280.50 L285.43 272.50 L287.90 266.50 L290.98 256.50 L298.56 235.50 L303.89 216.50 L304.68 214.50 L305.50 213.59 Z");

  function sample(array, x, fallback) {
    if (!array) return fallback;
    const bin = Math.min(array.length-1, Math.floor(1 + Math.pow(x,1.8)*(array.length-2)*.85));
    return array[bin]/255;
  }
  function paint(canvas, s, freq, wave, time, miniature=false) {
    const g=canvas.getContext("2d"), w=canvas.width, h=canvas.height, unit=Math.min(w,h);
    g.save();
    g.fillStyle=s.bg; g.fillRect(0,0,w,h);
    const orb=s.mode==="orbit", cx=w*(orb && w>h*1.35 ? .62 : .5), cy=h*(miniature?.5:.48);
    if(s.glow){
      const aura=g.createRadialGradient(cx,cy,0,cx,cy,unit*.68);
      aura.addColorStop(0,s.ink+"35"); aura.addColorStop(.58,s.ink+"12"); aura.addColorStop(1,s.ink+"00");
      g.fillStyle=aura;g.fillRect(0,0,w,h);
    }
    if(s.grid && !miniature){
      g.fillStyle=s.ink+"38";
      const pitch=Math.max(12,unit/26);
      for(let y=pitch/2;y<h;y+=pitch)for(let x=pitch/2;x<w;x+=pitch)g.fillRect(x,y,Math.max(1,unit*.0018),Math.max(1,unit*.0018));
      g.strokeStyle=s.ink+"75";g.lineWidth=Math.max(1,unit/600);
      for(const x of [w*.035,w*.965])for(const y of [h*.06,h*.94]){
        let dx=x<w/2?1:-1, dy=y<h/2?1:-1;
        g.beginPath();g.moveTo(x,y+dy*unit*.016);g.lineTo(x,y);g.lineTo(x+dx*unit*.016,y);g.stroke();
      }
    }
    const n=s.density, strength=s.gain/100, thickness=s.weight/100;
    const amp=x=>Math.min(1.25,sample(freq,x,.22+.38*Math.pow(Math.sin(x*11+time*.65),2)+.18*Math.cos(x*31+time))*strength);
    const bass=amp(.09), r=unit*(miniature?.39:.35);
    g.strokeStyle=s.ink;g.fillStyle=s.ink;g.lineCap="round";g.lineJoin="round";
    if(orb){
      // A twisted toroidal ribbon sampled into points, with the rim lit from the right.
      const rows=miniature?12:Math.round(n/3)+8, cols=miniature?65:Math.round(n*1.25)+36;
      const spin=time*.16+.32;
      for(let j=0;j<rows;j++){
        const v=j/rows*tau;
        g.fillStyle=j%7===0?"#e8f3ff":s.ink;
        for(let i=0;i<cols;i++){
          const a=i/cols*tau, tube=.29+.06*Math.sin(3*a+spin)+.08*amp(i/cols);
          const twist=v+2*a+spin, radius=.74+tube*Math.cos(twist)+.13*Math.sin(3*a+spin);
          const px=radius*Math.cos(a), py=radius*Math.sin(a), pz=tube*Math.sin(twist)+.42*Math.cos(2*a+spin);
          const yy=py*.65-pz*.76, z=py*.76+pz*.65;
          const x=cx+r*(px*.87+yy*.49),y=cy+r*(-px*.49+yy*.87);
          const light=(1+Math.cos(twist-.45))*.5;
          g.globalAlpha=Math.max(.08,Math.min(1,.23+.48*light+.27*z));
          const dot=Math.max(.75,unit*(.0011+.0018*light+.0008*bass)*(.55+thickness));
          g.fillRect(x,y,dot,dot);
        }
      }
      g.globalAlpha=1;
    }else if(["bars","mirror","dots"].includes(s.mode)){
      const start=w*.085, span=w*.83, step=span/n, baseline=s.mode==="mirror"?cy:h*.72;
      for(let i=0;i<n;i++){
        const a=amp(i/n),height=Math.max(unit*.008,a*unit*(s.mode==="mirror"?.28:.49));
        if(s.mode==="dots"){
          const gap=Math.max(3,unit*.021), d=Math.max(1,Math.min(step*thickness,gap*.78));
          for(let y=baseline;y>baseline-height;y-=gap)g.fillRect(start+i*step,y,d,d);
        }else g.fillRect(start+i*step,baseline-height,Math.max(1,step*thickness),height*(s.mode==="mirror"?2:1));
      }
    }else if(s.mode==="ring"||s.mode==="halo"){
      const pulse=s.mode==="halo"; const layers=pulse?5:1;
      for(let k=0;k<layers;k++){
        g.beginPath();g.lineWidth=Math.max(1,unit*.006*thickness);g.globalAlpha=pulse?1-k*.15:1;
        for(let i=0;i<=n;i++){
          const x=i/n, a=x*tau, mag=amp(Math.abs(2*x-1)), len=r*(.62+mag*.46+k*.10);
          const dx=Math.cos(a),dy=Math.sin(a);
          if(!pulse){g.moveTo(cx+dx*r*.58,cy+dy*r*.58);g.lineTo(cx+dx*len,cy+dy*len);}
          else if(i===0)g.moveTo(cx+dx*len,cy+dy*len);else g.lineTo(cx+dx*len,cy+dy*len);
        }
        g.stroke();
      }g.globalAlpha=1;
    }else{
      const layers=s.mode==="ribbon"?9:1;
      for(let k=0;k<layers;k++){
        g.globalAlpha=layers===1?1:.25+.7*(k/layers);g.beginPath();g.lineWidth=Math.max(1,unit*.008*thickness);
        for(let i=0;i<=n*3;i++){
          const x=i/(n*3), phase=x*11+time*2+k*.19;
          const val=wave?(wave[Math.floor(x*(wave.length-1))]-128)/128:Math.sin(phase)*.58+Math.sin(phase*2.35)*.19;
          const y=cy+(val*strength*.32+(layers>1?Math.sin(phase)*(.035+k*.012):0))*unit;
          if(i)g.lineTo(w*(.06+.88*x),y);else g.moveTo(w*.06,y);
        }g.stroke();
      }g.globalAlpha=1;
    }
    if(!miniature){
      const pad=unit*.082;
      if(s.watermark){
        g.save();g.globalAlpha=.8;g.fillStyle=s.ink;g.translate(w-pad-unit*.043,pad*.76);
        g.scale(unit*.043/344,unit*.043/344);g.translate(-57,-49);g.fill(sign,"evenodd");g.restore();
      }
      if(s.caption||s.cover){
        const top=s.position==="top", center=s.position==="center", size=unit*.115;
        let x=center?w/2:pad,y=top?pad:h-pad-size;
        if(s.cover){
          const side=Math.min(s.cover.width,s.cover.height);
          const coverX=center?w/2-size/2:x, coverY=center?y-size-unit*.025:y;
          g.drawImage(s.cover,(s.cover.width-side)/2,(s.cover.height-side)/2,side,side,coverX,coverY,size,size);
          if(!center)x+=size+unit*.025;
        }
        if(s.caption){
          g.fillStyle=s.letter;g.textAlign=center?"center":"left";g.textBaseline="top";
          g.shadowColor=s.bg;g.shadowBlur=unit*.01;
          g.font='italic '+Math.round(unit*.062)+'px "PT Serif",Georgia,serif';
          g.fillText(s.title,x,y,w-(center?2*pad:x+pad));
          g.font=Math.round(unit*.021)+'px "IBM Plex Mono",monospace';g.globalAlpha=.8;
          g.fillText(s.artist.toUpperCase(),x,y+unit*.085,w-(center?2*pad:x+pad));
        }
      }
    }
    g.restore();
  }
  return {modes,presets,paint};
})();
