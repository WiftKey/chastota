"use strict";

// Load the single-threaded encoder only when MediaRecorder cannot make the requested container.
const mirrors=[
  "https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.10/dist/umd/",
  "https://unpkg.com/@ffmpeg/core@0.12.10/dist/umd/"
];
async function loadAsset(extension,hash){
  for(const base of mirrors){
    try{
      const response=await fetch(base+"ffmpeg-core."+extension,{credentials:"omit",integrity:"sha256-"+hash});
      if(response.ok)return await response.arrayBuffer();
    }catch{ /* Try the other mirror of the same pinned package. */ }
  }
  throw new Error("Encoder download failed");
}

self.onmessage=async({data:{source,format,fps}})=>{
  try{
    const [script,wasmBinary]=await Promise.all([
      loadAsset("js","smarW5UlVYgd1jEGY5hplKGCrLK3/yXPEKJfejesKyE="),
      loadAsset("wasm","n1eUelvVMNjwDFs/LLKjSS+qfl2CMxU0LWqGVtCmt7c=")
    ]);
    const url=URL.createObjectURL(new Blob([script],{type:"text/javascript"}));
    try{importScripts(url);}finally{URL.revokeObjectURL(url);}
    const core=await self.createFFmpegCore({wasmBinary});
    const output="output."+format;
    core.FS.writeFile("recording",new Uint8Array(await source.arrayBuffer()),{canOwn:true});
    core.setProgress(({time})=>self.postMessage({seconds:time/1000000}));
    self.postMessage({seconds:0});
    const codecOptions=format==="mp4"
      ? ["-c:v","libx264","-preset","ultrafast","-crf","20","-c:a","aac","-movflags","+faststart"]
      : ["-c:v","libvpx","-deadline","realtime","-cpu-used","8","-lag-in-frames","0","-crf","12","-b:v","5M","-c:a","libvorbis"];
    core.exec("-threads","1","-i","recording","-map","0:v:0","-map","0:a:0","-threads","1","-pix_fmt","yuv420p",
      ...codecOptions,"-r",String(fps),"-b:a","160k",output);
    if(core.ret!==0)throw new Error("Encoder failed");
    const video=new Blob([core.FS.readFile(output)],{type:"video/"+format});
    self.postMessage({video});
  }catch{self.postMessage({error:true});}
};
