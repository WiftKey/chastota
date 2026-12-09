"use strict";
(() => {
  const $=id=>document.getElementById(id);
  const canvas=$("screen"), formats=$("format"), seek=$("seek");
  const settings=["ink","bg","gain","density","weight","smooth","grid","glow","watermark","titleText","artist","position","letter","caption","ratio","quality","fps","format"];
  const nativeTypes=["video/mp4;codecs=avc1.42E01E,mp4a.40.2","video/mp4","video/webm;codecs=vp9,opus","video/webm;codecs=vp8,opus","video/webm"]
    .filter(mime=>window.MediaRecorder?.isTypeSupported(mime));
  const recordable=Boolean(window.MediaRecorder && canvas.captureStream);
  if(!recordable)$("export").title="Этот браузер не поддерживает запись видео";
  let mode="orbit", cover=null, fileName="Демотрек", buffer=null, ctx, analyser, monitorGain, freq, wave;
  let playing=null, offset=0, anchor=0, generation=0, coverGeneration=0, loading=false, coverLoading=false, muted=false;
  let recording=null, downloadURL="", dirty=true, lastFrame=-1, seekRevision=0;
  const duration=()=>buffer?.duration||12;
  const now=()=>playing?Math.min(duration(),ctx.currentTime-anchor):offset;
  const stamp=t=>Math.floor(t/60)+":"+String(Math.floor(t%60)).padStart(2,"0");
  const status=msg=>{$("status").textContent=msg;};
  function readScene(){
    return {mode,cover,title:$("titleText").value,artist:$("artist").value,position:$("position").value,
      letter:$("letter").value,caption:$("caption").checked,ink:$("ink").value,bg:$("bg").value,
      gain:+$("gain").value,density:+$("density").value,weight:+$("weight").value,
      grid:$("grid").checked,glow:$("glow").checked,watermark:$("watermark").checked};
  }
  function invalidateDownload(){
    if(downloadURL){URL.revokeObjectURL(downloadURL);downloadURL="";$("download").removeAttribute("href");$("download").hidden=true;}
    if(!recording)$("renderBox").hidden=true;
  }
  function sync(){
    dirty=true;
    const scene=readScene(), vertical=$("ratio").value==="tall", square=$("ratio").value==="square";
    const short=+$("quality").value,long=Math.round(short*16/9);
    const w=vertical||square?short:long,h=vertical?long:short;
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
    $("dimensions").textContent=w+" × "+h;
    $("trackName").textContent=scene.title||fileName;
    $("sourceName").textContent=fileName;
    $("formatHint").textContent=nativeTypes.some(type=>type.startsWith("video/"+formats.value))
      ?"Запись идёт в реальном времени от начала до конца трека. Звук входит в видео."
      :"После записи браузер преобразует видео на устройстве. При первом преобразовании потребуется интернет для загрузки кодировщика.";
    if(analyser)analyser.smoothingTimeConstant=+$("smooth").value/100;
    for(const id of ["gain","density","weight","smooth"]){
      document.querySelector('output[for="'+id+'"]').value=$(id).value+(id==="density"?"":"%");
    }
    document.querySelectorAll("[data-mode]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.mode===mode));
    document.querySelectorAll("[data-preset]").forEach(b=>{
      const p=Visuals.presets[+b.dataset.preset];
      b.setAttribute("aria-pressed",mode===p.mode&&p.ink===scene.ink&&p.bg===scene.bg);
    });
  }
  function miniature(target,scene){
    Visuals.paint(target,{...readScene(),glow:true,grid:false,density:48,...scene},null,null,1,true);
  }
  for(const [key,name] of Object.entries(Visuals.modes)){
    const b=document.createElement("button"),thumb=document.createElement("canvas");
    b.className="mode";b.dataset.mode=key;thumb.width=95;thumb.height=54;thumb.setAttribute("aria-hidden","true");
    miniature(thumb,{mode:key,bg:"#211f26",ink:"#d2c4e7",glow:false,density:20});
    b.append(thumb,document.createTextNode(name));$("modes").append(b);
    b.onclick=()=>{mode=key;invalidateDownload();sync();};
  }
  Visuals.presets.forEach((p,i)=>{
    const b=document.createElement("button"),thumb=document.createElement("canvas"),label=document.createElement("span");
    b.className="preset";b.dataset.preset=i;thumb.width=360;thumb.height=95;thumb.setAttribute("aria-hidden","true");
    miniature(thumb,p);label.textContent=p.name;b.append(thumb,label);$("presets").append(b);
    b.onclick=()=>{mode=p.mode;$("ink").value=p.ink;$("bg").value=p.bg;invalidateDownload();sync();};
  });
  document.querySelectorAll("[data-tab]").forEach(tab=>tab.onclick=()=>{
    document.querySelectorAll("[data-tab]").forEach(t=>{const show=t===tab;t.setAttribute("aria-pressed",show);$(t.dataset.tab).hidden=!show;});
  });
  settings.forEach(id=>$(id).addEventListener("input",()=>{invalidateDownload();sync();}));
  function controls(){
    const lock=Boolean(recording);
    $("settings").disabled=lock;$("upload").disabled=lock;$("reset").disabled=lock;
    $("play").disabled=lock||loading;seek.disabled=lock||loading;
    $("export").disabled=lock||loading||coverLoading||!recordable;
    document.querySelectorAll(".preset").forEach(b=>b.disabled=lock);
    $("play").classList.toggle("playing",Boolean(playing));$("play").setAttribute("aria-label",playing?"Пауза":"Воспроизвести");
  }
  function audio(){
    if(!ctx){
      ctx=new AudioContext();analyser=ctx.createAnalyser();analyser.fftSize=2048;
      analyser.smoothingTimeConstant=+$("smooth").value/100;
      monitorGain=ctx.createGain();monitorGain.gain.value=muted?0:1;analyser.connect(monitorGain);monitorGain.connect(ctx.destination);
      freq=new Uint8Array(analyser.frequencyBinCount);wave=new Uint8Array(analyser.fftSize);
    }
    return ctx.resume();
  }
  function demo(){
    const sr=22050, b=ctx.createBuffer(1,12*sr,sr), data=b.getChannelData(0);
    const tones=[130.81,155.56,196,233.08,174.61,155.56,116.54,146.83], tau=2*Math.PI;
    for(let i=0;i<data.length;i++){
      const t=i/sr, beat=t%.5, pulse=t%.25, f=tones[Math.floor(t*2)%tones.length];
      const bass=.22*Math.sin(tau*f*t*.5)*Math.exp(-4*beat);
      const bell=.12*(Math.sin(tau*f*2*t)+.35*Math.sin(tau*f*4*t))*Math.min(1,pulse*100)*Math.exp(-11*pulse);
      const kick=.28*Math.sin(tau*(49*beat+1.6*(1-Math.exp(-45*beat))))*Math.exp(-17*beat);
      data[i]=(bass+bell+kick)*Math.min(1,t*20,(12-t)*3);
    }
    return b;
  }
  function halt(){
    if(playing){offset=now();playing.onended=null;playing.stop();playing.disconnect();playing=null;}
    controls();dirty=true;
  }
  function start(at){
    if(!buffer)buffer=demo();
    const src=ctx.createBufferSource();src.buffer=buffer;src.connect(analyser);
    offset=at>=duration()?0:at;anchor=ctx.currentTime-offset;playing=src;
    src.onended=()=>{
      if(playing!==src)return;
      src.disconnect();playing=null;offset=duration();dirty=true;
      if(recording)endRecording(true);controls();
    };
    src.start(0,offset);controls();
  }
  $("play").onclick=async()=>{
    if(playing){halt();return;}
    try{await audio();if(!playing&&!loading&&!recording)start(offset);}catch{status("Не удалось запустить звук. Проверьте разрешение на воспроизведение.");}
  };
  async function analyseCursor(at){
    const revision=++seekRevision, track=buffer;
    if(!track)return;
    const frame=new OfflineAudioContext(1,2048,track.sampleRate);
    const probe=frame.createAnalyser(), source=frame.createBufferSource();
    source.buffer=track;probe.fftSize=2048;probe.smoothingTimeConstant=0;
    source.connect(probe);probe.connect(frame.destination);
    source.start(0,Math.min(at, Math.max(0,track.duration-2048/track.sampleRate)));
    await frame.startRendering();
    if(revision===seekRevision&&buffer===track&&!playing){
      probe.getByteFrequencyData(freq);probe.getByteTimeDomainData(wave);dirty=true;
    }
  }
  seek.oninput=()=>{
    const active=Boolean(playing), target=duration()*seek.value/1000;
    halt();offset=target;
    if(active&&offset<duration())start(offset);
    else if(buffer)analyseCursor(offset).catch(()=>{});
    dirty=true;
  };
  $("mute").onclick=()=>{muted=!muted;if(monitorGain)monitorGain.gain.value=muted?0:1;$("mute").setAttribute("aria-pressed",muted);$("mute").setAttribute("aria-label",muted?"Включить звук":"Выключить звук");};
  $("upload").onclick=()=>$("file").click();
  async function loadTrack(file){
    if(!file||recording)return;
    const revision=++generation;loading=true;halt();invalidateDownload();controls();status("Читаем аудиофайл…");
    try{
      await audio();const decoded=await ctx.decodeAudioData(await file.arrayBuffer());
      if(revision!==generation)return;
      if(!decoded.length)throw Error();
      buffer=decoded;offset=0;fileName=file.name;$("titleText").value=file.name.replace(/\.[^.]+$/,"").slice(0,100);$("artist").value="";
      coverGeneration++;coverLoading=false;cover=null;$("removeCover").hidden=true;$("cover").value="";
      sync();start(0);status("");
    }catch{if(revision===generation)status("Браузер не смог прочитать аудиофайл. Выберите MP3 или WAV.");}
    finally{if(revision===generation){loading=false;controls();}}
  }
  $("file").onchange=()=>{const f=$("file").files[0];$("file").value="";loadTrack(f);};
  $("stage").ondragover=e=>e.preventDefault();
  $("stage").ondrop=e=>{e.preventDefault();loadTrack(e.dataTransfer.files[0]);};
  $("cover").onchange=async()=>{
    const f=$("cover").files[0];if(!f)return;
    const rev=++coverGeneration,url=URL.createObjectURL(f);coverLoading=true;controls();
    try{const img=new Image();img.src=url;await img.decode();if(rev!==coverGeneration)return;
      cover=img;$("removeCover").hidden=false;invalidateDownload();sync();status("");
    }catch{if(rev===coverGeneration)status("Обложка не открылась. Попробуйте PNG, JPEG или WebP.");}
    finally{URL.revokeObjectURL(url);if(rev===coverGeneration){coverLoading=false;controls();}}
  };
  $("removeCover").onclick=()=>{coverGeneration++;coverLoading=false;cover=null;$("cover").value="";$("removeCover").hidden=true;invalidateDownload();sync();controls();};
  $("reset").onclick=()=>{
    for(const id of ["gain","density","weight","smooth","ink","bg","letter"]){$(id).value=$(id).defaultValue;}
    for(const id of ["grid","glow","watermark","caption"])$(id).checked=true;
    mode="orbit";$("position").selectedIndex=0;invalidateDownload();sync();
  };
  function render(force=false){
    const t=now();
    if(playing){analyser.getByteFrequencyData(freq);analyser.getByteTimeDomainData(wave);}
    if(playing||dirty||force){
      Visuals.paint(canvas,readScene(),buffer?freq:null,buffer?wave:null,t);
      dirty=false;seek.value=Math.round(t/duration()*1000);$("clock").textContent=stamp(t)+" / "+stamp(duration());
      if(recording&&!recording.worker)$("progress").value=100*t/duration();
    }
  }
  function tick(ts){
    if(ts-lastFrame>=1000/(+$("fps").value)-1||dirty){render();lastFrame=ts;}
    requestAnimationFrame(tick);
  }
  function endRecording(success,message){
    const job=recording;if(!job)return;
    job.success=success;if(message)job.message=message;
    if(job.rec?.state==="recording")job.rec.stop();
    if(!success)halt();
  }
  function finishJob(job,video){
    if(recording!==job)return;
    releaseStream(job);
    job.worker?.terminate();
    recording=null;controls();
    $("cancel").hidden=true;$("progress").hidden=true;
    if(video){
      downloadURL=URL.createObjectURL(video);
      const link=$("download");link.href=downloadURL;
      link.download=($("titleText").value.trim().replace(/[<>:"/\\|?*\x00-\x1f]/g,"_")||"chastota")+"."+job.format;
      link.hidden=false;$("renderTitle").textContent="Видео готово";$("renderNote").textContent="Запись завершена. Сохраните ролик со звуком.";
    }else{
      $("renderTitle").textContent=job.message||"Запись отменена";
      $("renderNote").textContent="Можно изменить настройки и запустить экспорт снова.";
    }
  }
  function releaseStream(job){
    if(job.dest){analyser.disconnect(job.dest);job.dest=null;}
    job.stream?.getTracks().forEach(track=>track.stop());
    job.stream=null;
  }
  function recordingStopped(job){
    if(recording!==job)return;
    releaseStream(job);
    if(!job.success||!job.chunks.length){finishJob(job);return;}
    const mime=(job.chunks[0].type||job.rec.mimeType).split(";")[0].toLowerCase();
    const source=new Blob(job.chunks,{type:mime});
    job.chunks.length=0;
    if(mime==="video/"+job.format){finishJob(job,source);return;}
    $("renderTitle").textContent="Подготовка "+job.format.toUpperCase();
    $("renderNote").textContent="Загружаем кодировщик. Оставьте вкладку открытой.";
    $("progress").removeAttribute("value");
    const fail=()=>{job.message="Не удалось преобразовать видео. Проверьте соединение и доступную память.";finishJob(job);};
    try{
      job.worker=new Worker("convert.js");
      job.worker.onerror=fail;
      job.worker.onmessage=({data})=>{
        if(recording!==job)return;
        if(data.video){finishJob(job,data.video);return;}
        if(data.error){fail();return;}
        $("renderNote").textContent="Преобразуем видео со звуком на вашем устройстве.";
        $("progress").value=Math.min(99,100*data.seconds/duration());
      };
      job.worker.postMessage({source,format:job.format,fps:+$("fps").value});
    }catch{fail();}
  }
  function recordStream(job){
    const wanted="video/"+job.format;
    const types=[...nativeTypes.filter(t=>t.startsWith(wanted)),...nativeTypes.filter(t=>!t.startsWith(wanted)),""];
    for(const type of types){
      try{
        const config={videoBitsPerSecond:+$("quality").value===1080?10000000:5000000};
        if(type)config.mimeType=type;
        const recorder=new MediaRecorder(job.stream,config);
        recorder.ondataavailable=event=>{if(event.data.size)job.chunks.push(event.data);};
        recorder.onerror=()=>endRecording(false,"Браузер прервал запись");
        recorder.onstop=()=>recordingStopped(job);
        recorder.start(500);job.rec=recorder;return;
      }catch{ /* Try the next encoder supported by this browser and stream. */ }
    }
    throw new Error("No suitable recorder");
  }
  $("export").onclick=async()=>{
    if(recording||loading||coverLoading||!recordable)return;
    halt();invalidateDownload();status("");
    const job={chunks:[],success:false,format:formats.value};recording=job;controls();
    $("renderBox").hidden=false;$("renderTitle").textContent="Идёт запись видео";
    $("renderNote").textContent="Не закрывайте вкладку и оставьте её на экране до конца трека.";
    $("progress").hidden=false;$("progress").value=0;$("cancel").hidden=false;
    $("renderBox").scrollIntoView({block:"nearest"});
    try{
      await audio();await document.fonts.ready;if(recording!==job)return;
      if(!buffer)buffer=demo();offset=0;render(true);
      job.stream=canvas.captureStream(+$("fps").value);job.dest=ctx.createMediaStreamDestination();analyser.connect(job.dest);
      job.stream.addTrack(job.dest.stream.getAudioTracks()[0]);
      recordStream(job);start(0);render(true);
    }catch{endRecording(false,"Не удалось начать запись в выбранном формате");if(!job.rec||job.rec.state==="inactive")finishJob(job);}
  };
  $("cancel").onclick=()=>{const job=recording;if(!job)return;endRecording(false);if(!job.rec||job.worker)finishJob(job);};
  window.addEventListener("beforeunload",e=>{if(recording){e.preventDefault();e.returnValue="";}});
  document.addEventListener("visibilitychange",()=>{
    if(document.hidden&&recording&&!recording.worker){
      const job=recording;endRecording(false,"Запись прервана, вкладка скрыта");if(!job.rec)finishJob(job);
    }
  });
  $("guideBtn").onclick=()=>$("guide").showModal();$("guide").querySelector("button").onclick=()=>$("guide").close();
  if(!recordable)status("Предпросмотр доступен. Для экспорта нужен браузер с поддержкой записи видео из Canvas.");
  sync();controls();requestAnimationFrame(tick);
  Promise.all([document.fonts.load('italic 32px "PT Serif"'),document.fonts.load('14px "IBM Plex Mono"'),document.fonts.ready]).then(()=>{dirty=true;});
})();
