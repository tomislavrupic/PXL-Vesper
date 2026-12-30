'use strict';
const $=q=>document.querySelector(q);
const theme=$('#theme'), root=document.documentElement;
const video=$('#demo'), play=$('#play'), seek=$('#seek'), steps=$('#steps');
const chapters=[...document.querySelectorAll('[data-cue]')];
const captions=["Listen to the original solo voice.", "The second microphone adds an open fifth. Watch the wing move.", "The gold eye bends the voices. Listen for echoes and cable plucks.", "Seraph brings the choir back. Hold the throat to sustain a vowel."];
function reflectTheme(){
  const light=root.dataset.theme==='light';
  theme.setAttribute('aria-pressed',String(light));
  $('meta[name=theme-color]').content=light?'#f2f5fa':'#06070c';
}
reflectTheme();
theme.onclick=()=>{
  root.dataset.theme=root.dataset.theme==='light'?'dark':'light';
  try{localStorage.vesperTheme=root.dataset.theme}catch{}
  reflectTheme();
};
let chapter=0;
function position(t){
  const total=video.duration || 16;
  seek.value=t;
  seek.parentElement.style.setProperty('--progress',Math.min(100,t/total*100)+'%');
  $('#elapsed').textContent='0:'+String(t>=total-.02?16:Math.floor(t)).padStart(2,'0');
  seek.setAttribute('aria-valuetext',t.toFixed(1)+' seconds');
  const cue=chapters.reduce((n,button,i)=>t+.001>=Number(button.dataset.cue)?i:n,0);
  if(cue!==chapter){
    chapters[chapter].removeAttribute('aria-current');
    chapters[cue].setAttribute('aria-current','true');
    steps.textContent=captions[cue];
    chapter=cue;
  }
}
function filmUI(){
  play.querySelector('use').setAttribute('href',video.paused?'#start':'#pause');
  play.querySelector('span').textContent=video.paused?(video.ended?'Replay demo':'Play demo'):'Pause demo';
}
function filmError(){ $('#filmError').hidden=false; }
function watch(t){

  if(t!==undefined){
    video.currentTime=t;
    position(t);
  }
  const r=video.getBoundingClientRect();
  if(r.top<0 || r.bottom>innerHeight)video.scrollIntoView({block:'center'});
  $('#filmError').hidden=true;
  video.play().catch(e=>{if(e.name!=='AbortError')filmError();});
}
function toggle(){if(video.paused)watch();else video.pause()}
play.onclick=toggle;
video.onclick=()=>{if(!video.controls)toggle()};
video.onplay=()=>{filmUI()};
video.onpause=video.onended=filmUI;
video.ontimeupdate=video.onseeked=()=>position(video.currentTime);
video.onloadedmetadata=()=>{seek.max=video.duration;position(video.currentTime)};
video.onerror=filmError;
video.querySelector('source').onerror=filmError;
seek.oninput=()=>{
  if(video.networkState===0)video.load();
  video.currentTime=Number(seek.value);
  position(Number(seek.value));
};
chapters.forEach(button=>button.onclick=()=>watch(Number(button.dataset.cue)));
video.controls=false;
const full=$('#full');
full.onclick=async()=>{
  if(video.paused)watch();
  try{
    if(video.requestFullscreen)await video.requestFullscreen();
    else if(video.webkitEnterFullscreen)video.webkitEnterFullscreen();
    else video.controls=true;
  }catch{video.controls=true}
};
document.addEventListener('fullscreenchange',()=>video.controls=!!document.fullscreenElement);
video.addEventListener('webkitendfullscreen',()=>video.controls=false);

window.addEventListener('pagehide',()=>video.pause());

const details=[...document.querySelectorAll('[data-detail]')], crop=$('.detailCrop img');
const map=[
 ['8 microphones','Eight microphones on the crown of Vesper',$('#detail').textContent],
 ['Wings','Orange and blue wings on the Voice page','Drag each wing to tune its harmony. Move the gold light above the throat to blend the voices.'],
 ['Cables','The Creature holding the cables','Tap the rainbow. Sweep the three cables on either side to hear the last syllable backwards, at double speed and at half speed.']
];
details.forEach((button,index)=>button.onclick=()=>{
  details.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
  crop.src=index===2?'media/creature.jpg':'media/voice.png';
  crop.dataset.detail=index;
  crop.alt=map[index][1];
  $('#part').textContent='0'+(index+1)+' / '+map[index][0];
  $('#detail').textContent=map[index][2];
});
