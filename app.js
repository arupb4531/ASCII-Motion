import * as L from 'lucide'
import * as M from 'mediabunny'
import {GIFEncoder,quantize,applyPalette} from 'gifenc'
import {zipSync} from 'fflate'
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],el=s=>document.createElement(s),canvas=()=>el('canvas'),clamp=(x,a=0,b=255)=>Math.min(b,Math.max(a,x)),icon=n=>L.createElement(L[n]).outerHTML
document.body.innerHTML=document.body.innerHTML.replace(/@(\w+)/g,(_,n)=>icon(n))
const [v,art,frame,screen,panel,modal,content,file,track]=['v','art','frame','screen','panel','modal','content','file','track'].map(id=>$('#'+id))
let blob,src,from=0,to=10,fps=24,mode=1,split=.5,tab=0,loop=true,history=[],future=[],drag,toastTimer,job,version=0
function toast(msg){$('#toast').textContent=msg;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').textContent='',4000)}
const sets={Standard:' .:-=+*#%@',Detailed:' .:;!i<>+xczX0OZmwqp#MW&8%B@',Binary:'01',Blocks:' ░▒▓█',Dots:' .·•●',Minimal:' .oO@',Symbols:' .+-=/$#%&@',Letters:' .abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ',Custom:''}
const groups=[
[['Typography','CaseSensitive',{font:['Font family',['JetBrains Mono','Fira Code','IBM Plex Mono','Courier New','monospace']],size:['Font size',6,42,13,'px'],spacing:['Letter spacing',-2,10,0,'px'],line:['Line spacing',-3,12,0,'px'],bold:['Bold characters',true]}],['Character set','Braces',{set:['Character set',Object.keys(sets)],ramp:['Characters','text',sets.Standard],invert:['Invert density',false],density:['Columns',30,450,164]}],['Background','Layers',{bg:['Canvas color','color','#000000'],fill:['Cell color blend',0,100,0,'%'],opacity:['Glyph opacity',0,100,100,'%']}]],
[['Color profile','Palette',{color:['Color mode',['Original RGB','Enhanced','Grayscale','Matrix','Neon','Sepia','Negative','Custom']],ink:['Custom ink','color','#c0fb67']}],['Light','Sun',{exposure:['Exposure',-30,30,0],bright:['Brightness',0,200,100,'%'],contrast:['Contrast',0,200,100,'%'],gamma:['Gamma',20,250,100,'%'],shadows:['Shadows',-100,100,0],highlights:['Highlights',-100,100,0]}],['Color balance','SlidersHorizontal',{sat:['Saturation',0,250,100,'%'],temp:['Temperature',-100,100,0],tint:['Tint',-100,100,0],hue:['Hue rotation',-180,180,0,'°'],red:['Red',0,200,100,'%'],green:['Green',0,200,100,'%'],blue:['Blue',0,200,100,'%']}]],
[['Optics','Aperture',{glow:['Glow',0,100,0,'%'],vignette:['Vignette',0,100,0,'%'],edges:['Edge detection',0,100,0,'%'],scan:['CRT scanlines',0,100,0,'%'],noise:['Film grain',0,100,0,'%']}],['Motion','Waves',{glitch:['Glitch',0,100,0,'%'],wave:['Wave distortion',0,100,0,'%'],rain:['Digital rain',0,100,0,'%'],scramble:['Character flicker',0,100,0,'%'],rate:['Effect speed',0,300,100,'%']}],['Transform','FlipHorizontal',{flip:['Mirror horizontally',false],vertical:['Flip vertically',false]}]]]
let defs=Object.assign({},...groups.flat().map(g=>g[2])),defaults=Object.fromEntries(Object.entries(defs).map(([k,[,a,b,c]])=>[k,Array.isArray(a)?a[0]:typeof a==='boolean'?a:c??b])),s={...defaults}
const presets={'Original RGB':{},'Ultra detail':{size:8,density:267,set:'Detailed'},'Matrix':{color:'Matrix',rain:72,set:'Binary'},'Neon':{color:'Neon',glow:55},'Cinema':{vignette:54,contrast:120,sat:80},'Retro CRT':{scan:76,noise:30,glow:32},'Monochrome':{color:'Grayscale'},'Binary':{set:'Binary'},'Dot print':{set:'Dots',size:18,density:119},'Color fidelity':{fill:48,size:10,density:213},'Glitch':{glitch:65,scramble:45},'Amber':{color:'Custom',ink:'#ffae32'}}
let saved=JSON.parse(localStorage.asciiPresets||'{}')
function paint(r){r.style.setProperty('--p',(r.value-r.min)/(r.max-r.min)*100+'%')}
function remember(){history.push({...s});if(history.length>100)history.shift();future=[]}
function update(){draw();$('#undo').disabled=!history.length;$('#redo').disabled=!future.length}
function apply(o){remember();s={...defaults,...o};if(!o.ramp)s.ramp=sets[s.set];show();update()}
function show(){
all('nav button').forEach((b,i)=>b.classList.toggle('on',i===tab))
panel.replaceChildren()
if(tab===3){const cards=el('div');cards.className='cards';panel.append(cards)
for(let [name,o] of Object.entries({...presets,...saved})){let b=el('button'),c=canvas();c.width=320;c.height=180;let p={...defaults,...o};p.ramp=o.ramp||sets[p.set];render(v,c,{...p,density:Math.min(75,p.density/3),size:p.size*2.5},v.currentTime);b.append(c,name);b.onclick=()=>apply(o);cards.append(b)}return}
for(let [title,ic,m] of groups[tab]){let d=el('details');d.open=true;d.innerHTML='<summary>'+icon(ic)+title+'</summary>';panel.append(d)
for(let [k,[name,a,b,c,unit='']] of Object.entries(m)){let label=el('label'),r=el(Array.isArray(a)?'select':'input');label.textContent=name;r.id=k;r.setAttribute('aria-label',name);if(k==='ramp')r.maxLength=100;r.dataset.key=k;d.append(label)
if(Array.isArray(a))a.forEach(x=>r.add(new Option(x,x)))
else if(typeof a==='boolean'){r.type='checkbox';r.checked=s[k]}
else if(typeof a==='string')r.type=a
else{r.type='range';r.min=a;r.max=b;let out=el('output');out.value=s[k]+unit;label.append(out);out.title='Double-click to reset';out.ondblclick=()=>{r.value=c;r.dispatchEvent(new Event('input'));r.dispatchEvent(new Event('change'))}}
r.value=s[k];label.append(r);if(r.type==='range')paint(r)
let active=false
r.onchange=()=>active=false
r.oninput=()=>{if(!active)remember();active=true;s[k]=r.type==='checkbox'?r.checked:r.type==='range'?+r.value:r.value
if(r.type==='range'){paint(r);r.previousSibling.value=s[k]+unit}
if(k==='set'){if(s.set!=='Custom')$('#ramp').value=s.ramp=sets[s.set]}
if(k==='ramp')$('#set').value=s.set='Custom'
if(['size','spacing','density'].includes(k)){let id=k==='density'?'size':'density',q=$('#'+id);q.value=id==='size'?Math.round((1280/s.density-s.spacing)/.6):Math.round(1280/(s.size*.6+s.spacing));s[id]=+q.value;paint(q);q.previousSibling.value=q.value+(defs[id][4]||'')}
update()}
}}}
all('nav button').forEach((b,i)=>b.onclick=()=>{tab=i;show();panel.scrollTop=0})
$('#undo').onclick=()=>{if(history.length){future.push(s);s=history.pop();show();update()}}
$('#redo').onclick=()=>{if(future.length){history.push(s);s=future.pop();show();update()}}
$('#reset').onclick=()=>apply({})
function dialog(title,html){$('#heading').textContent=title;content.innerHTML=html;modal.showModal()}
$('#save').onclick=()=>{dialog('Save preset','<label>Preset name<input id="name" maxlength="40" placeholder="My look"></label><button class="primary" id="ok">Save preset</button>');$('#ok').onclick=()=>{let n=$('#name').value.trim();if(!n)return;saved[n]={...s};localStorage.asciiPresets=JSON.stringify(saved);modal.close();tab=3;show()}}
const grid=canvas(),gc=grid.getContext('2d',{willReadFrequently:true}),atlas=canvas(),mask=canvas(),mc=mask.getContext('2d'),light=canvas()
let cache='',lastText=''
function render(input,out,p,t,txt=false){
let W=out.width,H=out.height,C=p.density,R=Math.max(1,Math.round(H/W*1280/(p.size+p.line))),w=W/C,h=H/R,sz=p.size*W/1280,chars=Array.from(p.ramp||sets.Standard),N=chars.length
if(grid.width!==C||grid.height!==R){grid.width=C;grid.height=R}
gc.save();gc.filter=p.hue?'hue-rotate('+p.hue+'deg)':'none';gc.translate(p.flip?C:0,p.vertical?R:0);gc.scale(p.flip?-1:1,p.vertical?-1:1)
if(input instanceof M.VideoSample)input.draw(gc,0,0,C,R);else gc.drawImage(input,0,0,C,R);gc.restore()
let data=gc.getImageData(0,0,C,R),d=data.data,x=out.getContext('2d'),key=[chars,p.font,p.bold,sz,w,h].join('|'),aw=Math.ceil(w),ah=Math.ceil(h)
if(key!==cache){atlas.width=aw*N;atlas.height=ah;let a=atlas.getContext('2d');a.font=(p.bold?'700 ':'')+sz+'px "'+p.font+'", monospace';a.textAlign='center';a.textBaseline='middle';a.fillStyle='white';chars.forEach((ch,i)=>a.fillText(ch,(i+.5)*aw,ah*.52,aw));cache=key}
if(mask.width!==W||mask.height!==H){mask.width=W;mask.height=H}
mc.clearRect(0,0,W,H);let time=t*p.rate/100,gain=p.bright/100*2**(p.exposure/10),sat=p.sat/100*(p.color==='Enhanced'?1.4:1),ink=parseInt(p.ink.slice(1),16),text='',prev=0
for(let j=0,i=0;j<R;j++){
let shift=(p.wave*.23*Math.sin(j*.13+time*4))+(Math.sin(j*34+Math.floor(time*13))>.87?p.glitch*.25*Math.sin(j+time*8):0)
for(let k=0;k<C;k++,i+=4){
let r=d[i],g=d[i+1],b=d[i+2],y=.2126*r+.7152*g+.0722*b,noise=Math.sin(i*12.123+Math.floor(time*25)*.91),add=p.shadows*(1-y/255)**2+p.highlights*(y/255)**2+noise*p.noise*.65
let val=clamp((y-128)*p.contrast/100+128+add),factor=gain*(1-p.vignette/100*Math.min(1,2.2*((k/C-.5)**2+(j/R-.5)**2)))
if(p.rain)factor*=1-p.rain/100*((j/R+3+Math.sin(k*54)-time*.56%1)%1)
val=255*(val/255)**(100/p.gamma)
if(p.edges)val+=p.edges/100*(Math.abs(y-prev)*4-val)
prev=y
let a=clamp(val*factor),lum=clamp(a/255,0,1)
r=(val+(r-y)*sat+p.temp)*factor*p.red/100;g=(val+(g-y)*sat+p.tint)*factor*p.green/100;b=(val+(b-y)*sat-p.temp)*factor*p.blue/100
switch(p.color){case'Grayscale':r=g=b=a;break;case'Matrix':r=a*.18;g=a*1.5;b=a*.42;break;case'Custom':r=(ink>>16)*lum;g=(ink>>8&255)*lum;b=(ink&255)*lum;break;case'Negative':r=255-r;g=255-g;b=255-b;lum=1-lum;break;case'Sepia':r=a*1.3;g=a;b=a*.68;break;case'Neon':r=a*1.7;g=a*.3;b=a*2.4;break}
d[i]=r;d[i+1]=g;d[i+2]=b
let n=Math.round((p.invert?1-lum:lum)**.68*(N-1));if(p.scramble&&noise>1-p.scramble/100)n=Math.abs(Math.floor(noise*123))%N
if(txt)text+=chars[n]
if(chars[n]!==' ')mc.drawImage(atlas,n*aw,0,aw,ah,Math.round((k+shift)*w),Math.round(j*h),aw,ah)
}if(txt)text+='\n'}
gc.putImageData(data,0,0);mc.globalCompositeOperation='source-in';mc.imageSmoothingEnabled=false;mc.drawImage(grid,0,0,W,H);mc.globalCompositeOperation='source-over'
x.fillStyle=p.bg;x.fillRect(0,0,W,H);if(p.fill){x.globalAlpha=p.fill/100;x.imageSmoothingEnabled=false;x.drawImage(grid,0,0,W,H)}
x.globalAlpha=p.opacity/100;x.drawImage(mask,0,0);if(p.glow){x.filter='blur(5px)';x.globalCompositeOperation='lighter';x.globalAlpha=p.glow/50>1?1:p.glow/50;x.drawImage(mask,0,0);x.filter='none';x.globalCompositeOperation='source-over'}x.globalAlpha=1
if(p.scan){x.fillStyle='rgba(0,0,0,'+p.scan/100+')';for(let y=0;y<H;y+=4)x.fillRect(0,y,W,2)}
return text}
const fmt=t=>String(Math.floor(t/60)).padStart(2,'0')+':'+String(Math.floor(t%60)).padStart(2,'0')
function fit(){let z=+$('#zoom').value*Math.min(screen.clientWidth/v.videoWidth,screen.clientHeight/v.videoHeight);frame.style.width=v.videoWidth*z+'px';frame.style.height=v.videoHeight*z+'px';art.style.clipPath='inset(0 0 0 '+(mode===2?split*100:mode===1?0:100)+'%)';$('#divider').style.display=mode===2?'block':'none';$('#divider').style.left=split*100+'%'}
new ResizeObserver(fit).observe(screen)
$('#zoom').onchange=fit
all('#modes button').forEach((b,i)=>b.onclick=()=>{mode=i;all('#modes button').forEach(q=>q.classList.toggle('on',q===b));fit();draw()})
screen.onpointerdown=e=>{if(mode!==2)return;screen.setPointerCapture(e.pointerId);screen.onpointermove=ev=>{let r=frame.getBoundingClientRect();split=clamp((ev.clientX-r.left)/r.width,0,1);fit()};screen.onpointermove(e)}
screen.onlostpointercapture=()=>screen.onpointermove=null
function draw(){if(v.readyState<2)return;if(mode!==0)render(v,art,s,v.currentTime);$('#now').textContent=fmt(v.currentTime);$('#cursor').style.left=v.currentTime/v.duration*100+'%'}
let cb;function tick(){if(v.paused)return;if(v.currentTime>=to-.005){if(loop)v.currentTime=from;else{v.pause();return}}draw();schedule()}
function schedule(){if(v.requestVideoFrameCallback){if(cb)v.cancelVideoFrameCallback(cb);cb=v.requestVideoFrameCallback(tick)}else{cancelAnimationFrame(cb);cb=requestAnimationFrame(tick)}}
v.onplay=()=>{$('#play').innerHTML=icon('Pause');schedule()}
v.onpause=()=>{$('#play').innerHTML=icon('Play');draw()}
v.onended=()=>{if(loop){v.currentTime=from;v.play()}}
v.onseeked=draw
function select(){let dur=v.duration;$('#selection').style.left=100*from/dur+'%';$('#selection').style.width=100*(to-from)/dur+'%';$('#start').title=from.toFixed(2)+'s';$('#end').title=to.toFixed(2)+'s'}
function seek(e){let r=track.getBoundingClientRect(),time=clamp((e.clientX-r.left)/r.width,0,1)*v.duration;if(!isFinite(time))return
if(drag==='start')time=from=clamp(time,0,to-.05);if(drag==='end')time=to=clamp(time,from+.05,v.duration)
select();v.currentTime=time;$('#cursor').style.left=time/v.duration*100+'%'}
track.onpointerdown=e=>{v.pause();drag=e.target.id;track.setPointerCapture(e.pointerId);seek(e);track.onpointermove=seek}
track.onlostpointercapture=()=>track.onpointermove=null
$('#markIn').onclick=()=>{from=Math.min(to-.05,v.currentTime);select()}
$('#markOut').onclick=()=>{to=Math.max(from+.05,v.currentTime);select()}
$('#restore').onclick=()=>{from=0;to=v.duration;select()}
$('#play').onclick=()=>{if(v.paused){if(v.currentTime>=to-.01||v.currentTime<from)v.currentTime=from;v.play()}else v.pause()}
screen.ondblclick=()=>$('#full').click()
$('#full').onclick=()=>document.fullscreenElement?document.exitFullscreen():$('#viewer').requestFullscreen()
$('#loop').onclick=()=>$('#loop').classList.toggle('accent',loop=!loop)
$('#speed').onchange=e=>v.playbackRate=parseFloat(e.target.value)
$('#prev').onclick=()=>{v.pause();v.currentTime-=1/fps}
$('#next').onclick=()=>{v.pause();v.currentTime+=1/fps}
v.volume=.7;paint($('#volume'))
$('#volume').oninput=e=>{v.volume=e.target.value/100;v.muted=!v.volume;paint(e.target)}
$('#sound').onclick=()=>v.muted=!v.muted
v.onvolumechange=()=>$('#sound').innerHTML=icon(v.muted?'VolumeX':'Volume2')
async function inspect(id){
let input=new M.Input({source:new M.BlobSource(blob),formats:M.ALL_FORMATS})
try{let video=await input.getPrimaryVideoTrack(),stats=await video.computePacketStats(100);if(id!==version)return;fps=stats.averagePacketRate||24
let sink=new M.CanvasSink(video,{width:120,height:84,fit:'cover'}),x=$('#strip').getContext('2d'),n=0
for await(let item of sink.canvasesAtTimestamps(Array.from({length:12},(_,i)=>i*v.duration/12+.001))){if(id!==version)return;if(item)x.drawImage(item.canvas,n*120,0);n++}
}catch{}
try{if(!await input.getPrimaryAudioTrack()||blob.size>80000000||v.duration>600)return
let a=await new OfflineAudioContext(1,1,11025).decodeAudioData(await blob.arrayBuffer());if(id!==version)return
let d=a.getChannelData(0),x=$('#wave').getContext('2d'),points=[],max=.001
for(let i=0;i<720;i++){let peak=0;for(let j=Math.floor(i*d.length/720);j<(i+1)*d.length/720;j+=3)peak=Math.max(peak,Math.abs(d[j]));max=Math.max(max,peak);points.push(peak)}
x.fillStyle='#60b5ba';points.forEach((p,i)=>x.fillRect(i*2,24-22*p/max,1.4,44*p/max))
}catch{}finally{input.dispose()}}
function load(b,name){v.pause();version++;if(src)URL.revokeObjectURL(src);blob=b;v.src=src=URL.createObjectURL(b);$('#filename').textContent=name;$('#filename').title=name;$('#strip').width=1440;$('#wave').width=1440;$('#speed').value='1x';v.playbackRate=1}
v.onloadeddata=()=>{from=0;to=v.duration;if(!isFinite(to))return toast('This file has no readable duration. Try an MP4.');let scale=Math.min(1,1920/Math.max(v.videoWidth,v.videoHeight));art.width=v.videoWidth*scale;art.height=v.videoHeight*scale;fit();select();$('#length').textContent=fmt(to);$('#ticks').innerHTML=Array.from({length:6},(_,i)=>'<span>'+fmt(to*i/5)+'</span>').join('');draw();inspect(version);if(tab===3)show()}
v.onerror=()=>toast('Cannot decode this video. Try H.264 MP4 or VP9 WebM.')
$('#upload').onclick=()=>file.click()
file.onchange=()=>{if(file.files.length)load(file.files[0],file.files[0].name);file.value=''}
window.ondragover=e=>e.preventDefault()
window.ondrop=e=>{e.preventDefault();if(modal.open)return;let b=e.dataTransfer.files[0];if(b)load(b,b.name)}
show();update();fetch('Flux.webm').then(r=>r.blob()).then(b=>{if(!blob)load(b,'Flux.webm')})
for(let family of ['JetBrains Mono','Fira Code','IBM Plex Mono'])for(let weight of ['400','700']){
let face=new FontFace(family,'url('+family.toLowerCase().replaceAll(' ','-')+weight+'.woff2)',{weight})
face.load().then(f=>{document.fonts.add(f);cache='';draw()})}
function download(b,n){let a=el('a');a.href=URL.createObjectURL(b);a.download=n;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),120000)}
function stop(){if(job){job.abort=true;job.conversion?.cancel().catch(()=>{});job=null}}
$('#closeBtn').onclick=()=>{stop();modal.close()}
modal.oncancel=stop
async function exportMenu(quick=false){
if(v.readyState<2)return toast('Load a video first')
v.pause()
let mp4=await M.canEncodeVideo('avc')&&await M.canEncodeAudio('aac')
dialog('Export ASCII','<p>'+v.videoWidth+' × '+v.videoHeight+' &nbsp; · &nbsp; '+from.toFixed(2)+'s – '+to.toFixed(2)+'s</p><label>File name<input id="outname"></label><label>Format<select id="format">'+(mp4?'<option>MP4</option>':'')+'<option>WebM</option><option>GIF</option><option>PNG</option><option>JPG</option><option>TXT</option><option>ZIP</option></select></label><label>Resolution<select id="res"><option value="0">Original</option>'+[480,720,1080,1440,2160].map(n=>'<option value="'+n+'">'+n+'p</option>').join('')+'</select></label><div id="timed"><label>Frame rate<select id="fr"><option value="0">Original</option>'+[12,15,24,30,60].map(n=>'<option value="'+n+'">'+n+' fps</option>').join('')+'</select></label></div><div id="av"><label>Video quality<select id="quality"><option value="2">Low</option><option value="5">Medium</option><option selected value="10">High</option><option value="24">Ultra</option></select></label><label>Preserve original audio<input id="audio" type="checkbox" checked></label></div><p id="hint"></p><button class="primary" id="go">Export & download</button>')
$('#outname').value=$('#filename').textContent.replace(/\.[^.]+$/,'')+'-ascii'
$('#format').onchange=()=>{let f=$('#format').value,movie=['MP4','WebM'].includes(f),sequence=['GIF','ZIP'].includes(f);$('#av').hidden=!movie;$('#timed').hidden=!(movie||sequence);$('#hint').textContent=movie?(!mp4?'MP4 encoding unavailable here. Using WebM.':''):sequence?'Silent sequence. Use a short trim to limit memory.':'Exports the current frame.';if(sequence){$('#res').value='480';$('#fr').value='12'}}
$('#format').onchange();$('#go').onclick=run;if(quick)run()}
$('#quick').onclick=()=>exportMenu(true)
$('#exportBtn').onclick=()=>exportMenu()
async function run(){
let f=$('#format').value,name=($('#outname').value||'ascii')+'.'+f.toLowerCase(),audio=$('#audio').checked,bitrate=+$('#quality').value*1e6,rate=+$('#fr').value||undefined,out=canvas(),scale=(+$('#res').value/Math.min(v.videoWidth,v.videoHeight))||1,W=out.width=2*Math.round(v.videoWidth*scale/2),H=out.height=2*Math.round(v.videoHeight*scale/2),p={...s},started=performance.now(),task=job={},result,input,count=0
content.innerHTML='<p id="status">Preparing frames…</p><progress max="1" value="0"></progress><button class="outline" id="cancel">Cancel export</button>';$('#cancel').onclick=()=>$('#closeBtn').click()
function progress(n){if(task.abort)return;let elapsed=(performance.now()-started)/1000;$('progress').value=n;$('#status').textContent=Math.floor(n*100)+'% · '+count+' frames · '+Math.round(elapsed)+'s elapsed'+(n>0?' · ~'+Math.ceil(elapsed*(1/n-1))+'s left':'')}
try{
if(['PNG','JPG','TXT'].includes(f)){let str=render(v,out,p,v.currentTime,true);result=f==='TXT'?new Blob([str]):await new Promise(r=>out.toBlob(r,f==='PNG'?'image/png':'image/jpeg',.96))}
else{
input=new M.Input({source:new M.BlobSource(blob),formats:M.ALL_FORMATS})
if(f==='GIF'||f==='ZIP'){
let total=Math.ceil((to-from)*(rate||fps));if(total*W*H>230e6)throw Error('Sequence too large. Trim the clip or lower resolution and FPS.')
let sink=new M.CanvasSink(await input.getPrimaryVideoTrack()),gif=GIFEncoder(),files={}
for await(let item of sink.canvasesAtTimestamps(Array.from({length:total},(_,i)=>from+i/(rate||fps)+.001))){if(task.abort)return;if(!item)continue;render(item.canvas,out,p,item.timestamp)
if(f==='GIF'){let pixels=out.getContext('2d').getImageData(0,0,W,H).data,palette=quantize(pixels,256);gif.writeFrame(applyPalette(pixels,palette),W,H,{palette,delay:1000/(rate||fps)})}
else files['frame-'+String(count).padStart(5,'0')+'.png']=new Uint8Array(await (await new Promise(r=>out.toBlob(r))).arrayBuffer())
progress(++count/total);await new Promise(r=>setTimeout(r,0))}
if(!count)throw Error('No decoded frames');gif.finish();result=f==='GIF'?new Blob([gif.bytes()],{type:'image/gif'}):new Blob([zipSync(files,{level:0})])}
else{
let mp=f==='MP4',output=new M.Output({format:mp?new M.Mp4OutputFormat():new M.WebMOutputFormat(),target:new M.BufferTarget()})
let conv=task.conversion=await M.Conversion.init({input,output,trim:{start:from,end:to},video:{codec:mp?'avc':'vp9',bitrate,frameRate:rate,processedWidth:W,processedHeight:H,process(sample){render(sample,out,p,sample.timestamp+from);count++;return out}},audio:audio?{codec:mp?'aac':'opus'}:{discard:true}})
if(!conv.isValid||!conv.utilizedTracks.some(q=>q.type==='video'))throw Error('Video codec unavailable. Try a smaller resolution or WebM.')
if(audio&&await input.getPrimaryAudioTrack()&&!conv.utilizedTracks.some(q=>q.type==='audio'))throw Error('Audio conversion unavailable. Disable audio or try WebM.')
if(task.abort)return;conv.onProgress=progress;await conv.execute();result=new Blob([output.target.buffer],{type:mp?'video/mp4':'video/webm'})
}}
if(task.abort)return;if(!result?.size)throw Error('Empty file')
job=null;download(result,name);dialog('Export ready','<p id="done"></p><button id="again" class="primary">Download again</button>');$('#done').textContent=name+' · '+(result.size/1e6).toFixed(2)+' MB';$('#again').onclick=()=>download(result,name)
if(['MP4','WebM'].includes(f)){let test=el('video');test.controls=true;test.style='position:static;height:auto;max-height:45vh';test.src=URL.createObjectURL(result);content.prepend(test);modal.addEventListener('close',()=>{test.pause();URL.revokeObjectURL(test.src)},{once:true})}
}catch(e){if(task.abort)return;console.error(e);job=null;dialog('Export failed','<p></p><button class="primary" id="retry">Change settings</button>');$('#content p').textContent=e.message;$('#retry').onclick=()=>exportMenu()}finally{input?.dispose()}}
window.onkeydown=e=>{if(modal.open||['INPUT','SELECT'].includes(e.target.tagName))return;let k=e.key.toLowerCase(),action=(e.ctrlKey||e.metaKey)?{s:()=>exportMenu(true),e:()=>exportMenu(),z:()=>$('#undo').click(),y:()=>$('#redo').click()}[k]:{' ':()=>$('#play').click(),f:()=>$('#full').click(),m:()=>$('#sound').click(),',':()=>$('#prev').click(),'.':()=>$('#next').click(),c:()=>all('#modes button')[(mode+1)%3].click(),arrowleft:()=>v.currentTime-=5,arrowright:()=>v.currentTime+=5}[k];if(action){e.preventDefault();action()}}
