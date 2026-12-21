import React, { useState, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import { Upload, Sparkles, WandSparkles, MessageCircle, Film, Search, Play, Plus, Send, Settings2, Check, Image as ImageIcon, Clock3, Download, ChevronRight, Menu, X, Heart, AudioLines } from 'lucide-react';
import './styles.css';

function App(){
 const [photo,setPhoto]=useState(''); const [fileName,setFileName]=useState(''); const [brief,setBrief]=useState('Create a soft, feminine UGC advert for Mega Growth Leave-In Strengthener. Keep the packaging accurate.');
 const [chat,setChat]=useState([{role:'assistant',text:'Hey creator! ✨ Tell me what you’re making, upload your product reference, and we’ll shape the concept together. I can help refine hooks, scenes, captions and the visual direction.'}]);
 const [message,setMessage]=useState(''); const [tab,setTab]=useState('studio'); const [rendering,setRendering]=useState(false); const [progress,setProgress]=useState(0); const [videoUrl,setVideoUrl]=useState(''); const [renderError,setRenderError]=useState(''); const photoRef=useRef(null); const [scenes,setScenes]=useState([
  {time:'0–4s',name:'The hook',desc:'A warm, relatable hair-care moment. Natural light, confident energy.',tag:'OPENING'},
  {time:'4–9s',name:'Meet the product',desc:'Clean close-up of the exact bottle. Label faces camera and stays legible.',tag:'PRODUCT'},
  {time:'9–17s',name:'In the routine',desc:'Hands apply a small amount through natural hair. Intimate detail shots.',tag:'DEMO'},
  {time:'17–24s',name:'The beauty shot',desc:'Soft movement, healthy-looking hair texture and a bright vanity setting.',tag:'PAYOFF'},
  {time:'24–30s',name:'The close',desc:'Product in hand, simple call to action and readable end card.',tag:'CTA'}
 ]);
 const upload=e=>{const f=e.target.files?.[0];if(!f)return;setFileName(f.name);setPhoto(URL.createObjectURL(f));setVideoUrl('');setRenderError('');};
 const [aiBusy,setAiBusy]=useState(false);
 const send=async()=>{if(!message.trim()||aiBusy)return;const m=message.trim();setMessage('');setChat(c=>[...c,{role:'user',text:m}]);const endpoint=import.meta.env.VITE_AI_API_URL;if(!endpoint){setChat(c=>[...c,{role:'assistant',text:'The AI backend is not connected yet. The GitHub code is being prepared; the secure Cloudflare Worker and Gemini key still need to be configured.'}]);return;}setAiBusy(true);try{let image=null;if(photo){const response=await fetch(photo);const blob=await response.blob();const data=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(String(reader.result).split(',')[1]);reader.onerror=reject;reader.readAsDataURL(blob);});image={mimeType:blob.type||'image/jpeg',data};}const response=await fetch(endpoint.replace(/\\/$/, '')+'/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({message:m,brief,scenes,image})});const data=await response.json();if(!response.ok)throw new Error(data.error||'AI request failed.');setChat(c=>[...c,{role:'assistant',text:data.reply||'I could not create a reply. Please try again.'}]);}catch(err){setChat(c=>[...c,{role:'assistant',text:'I could not reach the AI service: '+err.message}]);}finally{setAiBusy(false);}};
 
 const makeVideo=async()=>{
  if(rendering)return;
  if(!photo){setRenderError('Upload a product photo first so your advert can feature the real product.');return;}
  if(!window.MediaRecorder||!HTMLCanvasElement.prototype.captureStream){setRenderError('This browser does not support video export. Try Chrome on Android or a desktop browser.');return;}
  setRendering(true);setProgress(0);setRenderError('');if(videoUrl)URL.revokeObjectURL(videoUrl);setVideoUrl('');
  try{
   const canvas=document.createElement('canvas');canvas.width=720;canvas.height=1280;
   const ctx=canvas.getContext('2d');
   const img=new Image();img.src=photo;await new Promise((resolve,reject)=>{img.onload=resolve;img.onerror=reject;});
   const stream=canvas.captureStream(24);
   const mime=MediaRecorder.isTypeSupported('video/webm;codecs=vp9')?'video/webm;codecs=vp9':'video/webm';
   const recorder=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:3500000});
   const chunks=[];recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};
   const done=new Promise(resolve=>recorder.onstop=()=>resolve(new Blob(chunks,{type:'video/webm'})));
   const palette=['#f7e8ed','#f3e3e8','#f8edf0','#ead8e0','#f6e8ec'];
   const drawCover=()=>{const scale=Math.max(560/img.width,430/img.height);const w=img.width*scale,h=img.height*scale;ctx.save();ctx.beginPath();ctx.roundRect(55,260,610,590,28);ctx.clip();ctx.drawImage(img,(720-w)/2,(550-h)/2,w,h);ctx.restore();};
   const draw=(scene,index,local)=>{
    ctx.fillStyle=palette[index%palette.length];ctx.fillRect(0,0,720,1280);
    const grad=ctx.createRadialGradient(600,180,10,600,180,550);grad.addColorStop(0,'#fff9fb');grad.addColorStop(1,palette[index%palette.length]);ctx.fillStyle=grad;ctx.fillRect(0,0,720,1280);
    ctx.fillStyle='#765365';ctx.font='600 22px sans-serif';ctx.fillText('CREATOR STUDIO  ✦  HAIR CARE',58,90);
    ctx.fillStyle='#9c647d';ctx.font='italic 54px Georgia';ctx.fillText(scene.name,58,185);
    drawCover();
    ctx.fillStyle='#4c3542';ctx.textAlign='center';ctx.font='500 29px sans-serif';
    const words=scene.desc.split(' ');let line='',y=950;for(const word of words){const test=line+word+' ';if(ctx.measureText(test).width>590){ctx.fillText(line.trim(),360,y);line=word+' ';y+=42;}else line=test;}if(line)ctx.fillText(line.trim(),360,y);
    ctx.textAlign='left';ctx.fillStyle='#9b6b80';ctx.font='600 20px sans-serif';ctx.fillText('A LITTLE LOVE FOR YOUR ROUTINE',58,1175);
    ctx.fillStyle='#765365';ctx.fillRect(58,1200,604,3);ctx.fillStyle='#765365';ctx.font='18px sans-serif';ctx.fillText('PRODUCT-LED • SOFT UGC • 9:16',58,1240);
   };
   recorder.start();const duration=30000;const start=performance.now();
   await new Promise(resolve=>{
    const frame=now=>{const elapsed=now-start;const index=Math.min(scenes.length-1,Math.floor(elapsed/(duration/scenes.length)));const local=(elapsed%(duration/scenes.length))/(duration/scenes.length);draw(scenes[index],index,local);setProgress(Math.min(99,Math.round(elapsed/duration*100)));if(elapsed<duration)requestAnimationFrame(frame);else resolve();};
    requestAnimationFrame(frame);
   });
   recorder.stop();const blob=await done;stream.getTracks().forEach(t=>t.stop());const url=URL.createObjectURL(blob);setVideoUrl(url);setProgress(100);
  }catch(err){setRenderError('The video could not be rendered in this browser. Please try Chrome and a smaller product image.');}
  finally{setRendering(false);}
 };

 const updateScene=(i,k,v)=>setScenes(s=>s.map((x,n)=>n===i?{...x,[k]:v}:x));
 return <div className="app"><aside className="sidebar"><div className="brand"><div className="brandmark"><Sparkles size={19}/></div><div><b>creator studio</b><small>MAKE IT FEEL REAL</small></div></div><div className="workspace-label">WORKSPACE</div><button className={tab==='studio'?'nav active':'nav'} onClick={()=>setTab('studio')}><WandSparkles size={17}/> Video studio</button><button className={tab==='library'?'nav active':'nav'} onClick={()=>setTab('library')}><ImageIcon size={17}/> My references</button><button className={tab==='projects'?'nav active':'nav'} onClick={()=>setTab('projects')}><Film size={17}/> Projects</button><div className="side-bottom"><div className="plan"><span className="plan-icon"><Heart size={15}/></span><div><b>Your creative space</b><small>Build your next idea</small></div></div><button className="nav"><Settings2 size={17}/> Settings</button><div className="profile"><div className="avatar">C</div><div><b>Creator</b><small>Personal workspace</small></div><Menu size={16}/></div></div></aside>
 <main className="main"><header className="topbar"><div className="crumb">Workspace <ChevronRight size={14}/> <b>{tab==='studio'?'Video studio':tab==='library'?'My references':'Projects'}</b></div><div className="top-actions"><span className="status-dot"></span><span>Creative workspace</span><button className="icon-btn"><Settings2 size={17}/></button></div></header>
 <div className="content"><div className="intro"><div><div className="eyebrow"><span></span> YOUR IDEAS, BEAUTIFULLY MADE</div><h1>Make content that <i>connects.</i></h1><p>From one product photo to a whole UGC concept. Let’s make something lovely.</p></div><div className="format-pill"><Film size={15}/> TIKTOK / REELS <b>9:16</b></div></div>
 <div className="layout"><section className="left-col"><div className="panel reference"><div className="panel-head"><div><span className="step">01</span><h2>Product reference</h2></div><span className="optional">YOUR SOURCE OF TRUTH</span></div><label className={'upload '+(photo?'has-photo':'')}>
 {photo?<><img src={photo} alt="Uploaded product reference"/><div className="photo-overlay"><span><Check size={14}/> Reference added</span><small>Tap to replace image</small></div></>:<><div className="upload-icon"><Upload size={20}/></div><b>Drop your product photo here</b><span>or browse files · JPG, PNG, WEBP</span><em>Keep the real packaging recognisable</em></>}
 <input type="file" accept="image/png,image/jpeg,image/webp" onChange={upload}/></label>{fileName&&<div className="fileline"><ImageIcon size={14}/>{fileName}<button onClick={()=>{setPhoto('');setFileName('')}}><X size={14}/></button></div>}
 <div className="tip"><Sparkles size={15}/><span><b>Consistency tip</b> Use a clear front-facing photo so the bottle, colours and label stay true to your product.</span></div></div>
 <div className="panel brief"><div className="panel-head"><div><span className="step">02</span><h2>Creative brief</h2></div><span className="optional">TELL US THE VIBE</span></div><textarea value={brief} onChange={e=>setBrief(e.target.value)} rows="4"/><div className="brief-footer"><span>Be as detailed or as casual as you like.</span><button className="small-action" onClick={()=>setBrief('Create a realistic, feminine UGC product advert. Natural daylight, authentic hands and hair, close-up product shots, tasteful captions, gentle transitions. Avoid exaggerated claims.')}>Use a starter brief</button></div></div>
 <div className="panel storyboard"><div className="panel-head"><div><span className="step">03</span><h2>Your scene plan</h2></div><button className="text-action" onClick={()=>setScenes(s=>[...s,{time:'New',name:'New scene',desc:'Describe what happens in this shot.',tag:'CUSTOM'}])}><Plus size={15}/> Add scene</button></div><div className="scene-list">{scenes.map((s,i)=><div className="scene" key={i}><div className="scene-time">{s.time}</div><div className="scene-body"><div className="scene-title"><input value={s.name} onChange={e=>updateScene(i,'name',e.target.value)}/><span>{s.tag}</span></div><input className="scene-desc" value={s.desc} onChange={e=>updateScene(i,'desc',e.target.value)}/></div><button className="scene-more" title="Scene options">···</button></div>)}</div></div>
 </section><section className="right-col"><div className="panel assistant"><div className="assistant-head"><div className="ai-orb"><Sparkles size={18}/></div><div><h2>Your creative assistant</h2><span><i></i> Ready to collaborate</span></div><button className="icon-btn"><Menu size={17}/></button></div><div className="chat-intro"><div className="mini-spark">✳</div><b>What are we creating today?</b><p>Ask for a hook, a new aesthetic, a scene change or help polishing your product story.</p></div><div className="chat-messages">{chat.map((c,i)=><div className={'bubble '+c.role} key={i}>{c.role==='assistant'&&<span className="bubble-mark">✳</span>}{c.text}</div>)}</div><div className="suggestions"><button onClick={()=>setMessage('Give me 3 scroll-stopping hooks for this product.')}>✦ Better hooks</button><button onClick={()=>setMessage('Make the visual style softer and more feminine.')}>♡ Softer aesthetic</button><button onClick={()=>setMessage('Suggest a natural-sounding Nigerian English voiceover.')}>♫ Voiceover idea</button></div><div className="chat-compose"><input value={message} onChange={e=>setMessage(e.target.value)} onKeyDown={e=>e.key==='Enter'&&send()} placeholder="Tell your assistant what to do…"/><button onClick={send} aria-label="Send message" disabled={aiBusy}><Send size={17}/></button></div><div className="chat-note">{aiBusy?"AI is thinking…":import.meta.env.VITE_AI_API_URL?"Gemini AI · free-tier usage limits apply":"AI setup pending · backend connection required"}</div></div>
 <div className="panel settings-card"><div className="panel-head"><div><span className="step">04</span><h2>Video settings</h2></div><Settings2 size={17}/></div><div className="setting-row"><div><b>Format</b><small>Made for short-form video</small></div><span className="setting-value">9:16 Vertical</span></div><div className="setting-row"><div><b>Length</b><small>Target duration</small></div><span className="setting-value">25–30 sec</span></div><div className="setting-row"><div><b>Visual direction</b><small>Overall feel</small></div><span className="setting-value">Soft UGC</span></div><div className="setting-row"><div><b>Product accuracy</b><small>Reference image priority</small></div><span className="good"><Check size={13}/> High</span></div><button className="generate" onClick={()=>alert('Your brief and storyboard are prepared. To render a real video, connect a secure AI video-generation provider in the next setup step. No fake preview or charge has been created.') }><WandSparkles size={17}/> Prepare my video <ChevronRight size={16}/></button><p className="generate-note"><Clock3 size={13}/> Creates a 30-second animated product advert in your browser.</p></div>
 <div className="research-note"><div className="research-icon"><Search size={17}/></div><div><b>Visual research, with care</b><p>Next connection: search licensed image and video libraries, check visual relevance, and keep reference sources attached to your project.</p></div></div>
 </section></div><footer>CREATOR AI STUDIO <span>·</span> A little more creative, every day.</footer></div></main></div>
}

createRoot(document.getElementById('root')).render(<App/>);
