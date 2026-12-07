const slides=[...document.querySelectorAll('.slide')];
let current=0, reveal=0;
let zoomSettleTimer;
let firstShow=true;
const revealCount=[0,0,1,3,2,0,5,5,13,5,0,0,0,0,0];
const specNotes=[
  "",
  "Published measurements report about 80% less energy on a KV260 than on a Jetson for small image classifiers. This action expert is about four times larger than the largest of those models, repeats its calculation ten times per request and reads its weights from board memory, and the GPU here is newer. A quarter of the published saving is a reasonable target for this harder workload.",
  "This follows from test 1. The action expert takes about 57% of the time of a GPU-only request, and its energy is assumed to split the same way. Saving 20% of that share saves 0.57 × 0.20 = 11% of the total. The target is 10%, which leaves 1 point for the link and the second board.",
  "Moving the expert to a second board adds a transfer: sending the scene context over the link takes about 25 ms. A 10% faster expert saves 0.10 × 323 = 32 ms, which offsets that transfer, so the whole request does not get slower.",
  "The robot takes 20 commands per second and each request supplies 10, so the next request must return within 10 ÷ 20 = 0.5 s (500 ms) or the robot runs out of commands. The second condition stops the split design from being less responsive than the GPU alone.",
  "A failed task has to be repeated, so the real cost is energy per completed task: energy per attempt ÷ success rate. A 10% energy saving (test 2) is cancelled once success falls by 10% of its starting value. For any model that succeeds at least half the time, that is a fall of 5 points or more, so a 5-point limit always leaves a net saving. The 95% confidence bound ensures that chance is not hiding a larger fall."
];
const laundryVideo=document.getElementById('laundry-video');
const prototypeVideo=document.getElementById('prototype-video');
laundryVideo.addEventListener('timeupdate',()=>{if(laundryVideo.currentTime>0.05)laundryVideo.closest('.robot-video').classList.add('has-frame')});
prototypeVideo?.addEventListener('timeupdate',()=>{if(prototypeVideo.currentTime>0.05)prototypeVideo.closest('.prototype-figure').classList.add('has-frame')});
function fit(){const scale=Math.min(innerWidth/1600,innerHeight/900);const stage=document.getElementById('stage');stage.style.transform=`scale(${scale})`;stage.style.left=`${(innerWidth-1600*scale)/2}px`;stage.style.top=`${(innerHeight-900*scale)/2}px`}
function show(){
  clearTimeout(zoomSettleTimer);
  slides.forEach((s,i)=>s.classList.toggle('active',i===current));
  const s=slides[current];
  s.querySelectorAll('[data-reveal]').forEach(el=>el.classList.toggle('visible',Number(el.dataset.reveal)<=reveal));
  s.querySelector('.model-overview')?.classList.toggle('zoomed',reveal>0);
  if(current===4){
    const caseBox=s.querySelector('.gpu-case');
    const box=s.querySelector('.model-box');
    const overview=s.querySelector('.model-overview');
    const sourceX=overview.offsetLeft+caseBox.offsetLeft+box.offsetLeft;
    const sourceY=overview.offsetTop+caseBox.offsetTop+box.offsetTop;
    const target={x:300,y:216,width:1000,height:570};
    box.style.setProperty('--zoom-x',`${target.x+target.width/2-sourceX-box.offsetWidth/2}px`);
    box.style.setProperty('--zoom-y',`${target.y+target.height/2-sourceY-box.offsetHeight/2}px`);
    box.style.setProperty('--zoom-sx',target.width/box.offsetWidth);
    box.style.setProperty('--zoom-sy',target.height/box.offsetHeight);
    box.classList.toggle('expanded',reveal>0);
    caseBox.classList.toggle('expanded',reveal>0);
  }
  const wasSettled=s.classList.contains('zoom-settled');
  s.classList.remove('zoom-settled');
  s.classList.toggle('split',current===4&&reveal>1);
  if(current===4&&reveal>0){
    if(firstShow||wasSettled||reveal>1)s.classList.add('zoom-settled');
    else zoomSettleTimer=setTimeout(()=>s.classList.add('zoom-settled'),780);
  }
  s.classList.toggle('zoom-circuit',current===5&&reveal>0);
  s.querySelectorAll('.spec-row').forEach((row,i)=>{row.classList.toggle('shown',i<reveal);row.classList.toggle('current',i===reveal-1)});
  s.querySelector('.spec-table')?.style.setProperty('--revealed',reveal);
  s.querySelector('.spec-table')?.classList.toggle('final-focus',reveal===5);
  s.querySelector('.spec-justification')?.classList.toggle('shown',reveal>0);
  s.classList.toggle('composed',(s.classList.contains('setup2-slide')&&reveal>=4)||(s.classList.contains('choices-slide')&&reveal===4));
  s.classList.toggle('tasks',s.classList.contains('setup2-slide')&&reveal>=5);
  if(s.classList.contains('walk-slide')){
    const subs=[3,3,3];let d=0,k=0,r=reveal,done=0;
    for(let i=0;i<subs.length;i++){const span=subs[i]+1;if(r>=1&&r<=span){d=i+1;k=r;break}if(r>span)done=i+1;r-=span}
    const zoomed=d>0&&k>1, sub=zoomed?k-1:0;
    [1,2,3].forEach(i=>{s.classList.toggle('f'+i,d===i);s.classList.toggle('done'+i,done>=i)});
    s.classList.toggle('zoomed',zoomed);
    s.querySelectorAll('.walk-panel').forEach(p=>{const on=zoomed&&Number(p.dataset.d)===d;p.classList.toggle('on',on);p.classList.toggle('decided',on&&sub===subs[d-1]);p.querySelectorAll('[data-sub]').forEach(el=>{el.classList.toggle('visible',on&&Number(el.dataset.sub)<=sub);el.classList.toggle('gone',on&&el.dataset.hide!==undefined&&sub>=Number(el.dataset.hide))})});
  }
  const specNote=document.getElementById('spec-note-text');
  if(current===6)specNote.textContent=specNotes[reveal]||'';
  location.hash=`${current+1}${reveal?'.'+reveal:''}`;
  document.querySelectorAll('video').forEach(v=>{if(v.closest('.slide')===s)v.play().catch(()=>{});else v.pause()});
  firstShow=false;
}
function next(){if(reveal<revealCount[current])reveal++;else if(current<slides.length-1){current++;reveal=0}show()}
function prev(){if(reveal>0)reveal--;else if(current>0){current--;reveal=revealCount[current]}show()}
addEventListener('keydown',e=>{if(e.shiftKey&&e.key.toLowerCase()==='f'){e.preventDefault();if(document.fullscreenElement||document.webkitFullscreenElement){(document.exitFullscreen||document.webkitExitFullscreen).call(document)}else{const el=document.documentElement;(el.requestFullscreen||el.webkitRequestFullscreen).call(el)}return}if(e.shiftKey&&['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();current=Math.max(0,Math.min(slides.length-1,current+(e.key==='ArrowRight'?1:-1)));reveal=0;show();return}if(['ArrowRight','PageDown',' '].includes(e.key)){e.preventDefault();next()}if(['ArrowLeft','PageUp'].includes(e.key)){e.preventDefault();prev()}});
addEventListener('resize',fit);
const requested=location.hash.slice(1).match(/^(\d+)(?:\.(\d+))?$/);
if(requested){current=Math.max(0,Math.min(slides.length-1,Number(requested[1])-1));reveal=Math.max(0,Math.min(revealCount[current],Number(requested[2]||0)))}
fit();show();
