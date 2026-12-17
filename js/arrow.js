// Arrow Escape — first playable implementation
const arrowLevels = [
  [
    {id:'a1',c:'#e06a68',p:[[5,1],[5,2],[2,2],[2,4],[4,4],[4,1]],d:[0,-1]},
    {id:'a2',c:'#e5a33d',p:[[1,5],[3,5],[3,3],[7,3],[7,1]],d:[0,-1]},
    {id:'a3',c:'#4f91c9',p:[[1,8],[1,6],[5,6],[5,8],[8,8]],d:[1,0]},
    {id:'a4',c:'#6eae83',p:[[8,1],[8,4],[6,4],[6,7],[9,7]],d:[1,0]},
    {id:'a5',c:'#e06a68',p:[[2,9],[2,7],[4,7],[4,5],[9,5]],d:[1,0]},
    {id:'a6',c:'#e5a33d',p:[[9,3],[7,3],[7,5],[6,5],[6,9]],d:[0,1]},
    {id:'a7',c:'#4f91c9',p:[[4,9],[4,8],[3,8],[3,6],[0,6]],d:[-1,0]},
    {id:'a8',c:'#6eae83',p:[[0,1],[2,1],[2,0]],d:[0,-1]}
  ],
  [
    {id:'b1',c:'#6eae83',p:[[1,1],[3,1],[3,3],[6,3],[6,1],[8,1]],d:[1,0]},
    {id:'b2',c:'#e06a68',p:[[1,3],[2,3],[2,6],[4,6],[4,8]],d:[0,1]},
    {id:'b3',c:'#e5a33d',p:[[8,2],[7,2],[7,5],[9,5]],d:[1,0]},
    {id:'b4',c:'#4f91c9',p:[[6,9],[6,7],[8,7],[8,6]],d:[0,-1]},
    {id:'b5',c:'#6eae83',p:[[0,7],[2,7],[2,9]],d:[0,1]},
    {id:'b6',c:'#e06a68',p:[[4,0],[4,2],[5,2],[5,5],[3,5]],d:[-1,0]},
    {id:'b7',c:'#e5a33d',p:[[9,8],[7,8],[7,6],[5,6]],d:[-1,0]},
    {id:'b8',c:'#4f91c9',p:[[0,4],[2,4],[2,2],[5,2]],d:[1,0]},
    {id:'b9',c:'#e06a68',p:[[3,9],[5,7],[7,7]],d:[1,0],diagonal:true}
  ],
  [
    {id:'c1',c:'#e06a68',p:[[0,2],[2,2],[2,4],[4,4],[4,1],[6,1]],d:[1,0]},
    {id:'c2',c:'#e5a33d',p:[[9,2],[7,2],[7,4],[5,4],[5,6]],d:[0,1]},
    {id:'c3',c:'#4f91c9',p:[[1,9],[1,7],[3,7],[3,5],[6,5],[6,8]],d:[0,1]},
    {id:'c4',c:'#6eae83',p:[[8,9],[8,7],[9,7]],d:[1,0]},
    {id:'c5',c:'#e06a68',p:[[0,6],[2,6],[2,8],[5,8],[5,9]],d:[0,1]},
    {id:'c6',c:'#e5a33d',p:[[4,0],[4,2],[6,2],[6,4],[8,4]],d:[1,0]},
    {id:'c7',c:'#4f91c9',p:[[9,5],[7,5],[7,7],[5,7]],d:[-1,0]},
    {id:'c8',c:'#6eae83',p:[[2,0],[2,1],[1,2]],d:[-1,1],diagonal:true},
    {id:'c9',c:'#e06a68',p:[[9,0],[8,1],[8,3],[6,3]],d:[-1,0],diagonal:true},
    {id:'c10',c:'#4f91c9',p:[[3,9],[4,8],[6,8]],d:[1,0],diagonal:true}
  ]
];
let arrowLevel = Number(localStorage.getItem('stillroom-arrow-level') || 1);
let arrowPaths = [];
let arrowMistakes = 0;
let arrowHints = 0;
let arrowBusy = false;
let arrowGridOn = true;
let arrowPalette = 0;
const arrowPaletteSets = [null, ['#657e9d','#9a8cb8','#c38b70','#7d9b87']];
function arrowLevelData(level){ return arrowLevels[(level-1)%arrowLevels.length].map(a=>({...a,p:a.p.map(pt=>[...pt]),d:[...a.d],removed:false})); }
function arrowSpeak(message){ if(localStorage.getItem('stillroom-muted')==='true' || !('speechSynthesis' in window)) return; try { speechSynthesis.cancel(); const u=new SpeechSynthesisUtterance(message); u.rate=.92; u.pitch=1; u.volume=.45; speechSynthesis.speak(u); } catch(e){} }
function openArrowGame(){ arrowLevel=Math.max(1,Number(localStorage.getItem('stillroom-arrow-level')||1)); $('homeLevel').textContent=`LEVEL ${String(arrowLevel).padStart(2,'0')}`; startArrowLevel(); showView('arrowView'); }
function startArrowLevel(){ arrowPaths=arrowLevelData(arrowLevel); arrowMistakes=0; arrowHints=0; arrowBusy=false; $('arrowLevel').textContent=`LEVEL ${String(arrowLevel).padStart(3,'0')}`; $('arrowGameOver').classList.add('hidden'); $('arrowWin').classList.add('hidden'); renderArrowBoard(); updateArrowStatus(); }
function arrowPathD(points){ return points.map((p,i)=>`${i?'L':'M'} ${p[0]*10+50} ${p[1]*10+50}`).join(' '); }
function arrowPointBlocked(arrow){
  const [dx,dy]=arrow.d, end=arrow.p[arrow.p.length-1], sx=end[0]*10+50, sy=end[1]*10+50;
  const ex=sx+dx*1200, ey=sy+dy*1200;
  for(const other of arrowPaths){ if(other.removed||other.id===arrow.id) continue;
    for(let i=0;i<other.p.length-1;i++){
      const a=other.p[i],b=other.p[i+1], ax=a[0]*10+50, ay=a[1]*10+50, bx=b[0]*10+50, by=b[1]*10+50;
      if(raySegmentHit(sx,sy,dx,dy,ax,ay,bx,by)) return true;
    }
  } return false;
}
function raySegmentHit(px,py,dx,dy,x1,y1,x2,y2){
  const vx=x2-x1,vy=y2-y1,den=dx*vy-dy*vx; if(Math.abs(den)<.001) return false;
  const t=((x1-px)*vy-(y1-py)*vx)/den, u=((x1-px)*dy-(y1-py)*dx)/den;
  return t>2 && u>=.04 && u<=.96;
}
function renderArrowBoard(){
 const svg=$('arrowBoard'); const active=arrowPaths.filter(a=>!a.removed); let grid='';
 if(arrowGridOn){ for(const a of active){ for(let i=0;i<a.p.length-1;i++){ const p=a.p[i],q=a.p[i+1]; grid+=`<path class="arrow-grid-line" d="M ${p[0]*100+50} ${p[1]*100+50} L ${q[0]*100+50} ${q[1]*100+50}"/>`; } } }
 const paths=active.map(a=>{const pts=a.p.map(p=>`${p[0]*100+50},${p[1]*100+50}`).join(' ');const last=a.p[a.p.length-1],dx=a.d[0],dy=a.d[1],x=last[0]*100+50,y=last[1]*100+50,angle=Math.atan2(dy,dx)*180/Math.PI; const color=arrowPaletteSets[arrowPalette]?arrowPaletteSets[arrowPalette][arrowPaths.indexOf(a)%4]:a.c; return `<g class="arrow-path ${a.diagonal?'diagonal':''}" data-arrow="${a.id}" style="--arrow-color:${color}"><polyline points="${pts}"/><path class="arrow-head" d="M -12 -9 L 12 0 L -12 9 Z" transform="translate(${x} ${y}) rotate(${angle})"/><circle class="arrow-hit" cx="${x}" cy="${y}" r="24"/></g>`;}).join('');
 svg.innerHTML=`<svg viewBox="0 0 1100 1100" role="img" aria-label="Arrow Escape puzzle board">${grid}${paths}</svg>`;
 svg.querySelectorAll('[data-arrow]').forEach(g=>g.addEventListener('click',()=>selectArrow(g.dataset.arrow)));
 $('arrowRemaining').textContent=`${active.length} ARROWS LEFT`; $('arrowProgressFill').style.width=`${(arrowPaths.length-active.length)/arrowPaths.length*100}%`;
}
function updateArrowStatus(){ $('mistakeDots').innerHTML=[0,1,2].map(i=>`<i class="${i<arrowMistakes?'used':''}"></i>`).join(''); }
function selectArrow(id){ if(arrowBusy||$('arrowGameOver').classList.contains('hidden')===false) return; const a=arrowPaths.find(x=>x.id===id); if(!a||a.removed)return; arrowBusy=true;
 if(arrowPointBlocked(a)){ arrowMistakes++; updateArrowStatus(); const g=$(`arrowBoard`).querySelector(`[data-arrow="${id}"]`); if(g){g.classList.add('blocked');setTimeout(()=>g.classList.remove('blocked'),520);} arrowSpeak('Blocked'); showToast('That arrow is blocked. Try another path.'); if(arrowMistakes>=3){setTimeout(()=>{$('arrowGameOver').classList.remove('hidden');arrowSpeak('Game over');arrowBusy=false;},480);}else arrowBusy=false; return; }
 const g=$('arrowBoard').querySelector(`[data-arrow="${id}"]`); if(g){g.classList.add('escaping');} arrowSpeak(arrowPaths.filter(x=>!x.removed).length<=3?'Excellent':'Good'); setTimeout(()=>{a.removed=true;arrowBusy=false;renderArrowBoard();if(arrowPaths.every(x=>x.removed))completeArrowLevel();},460);
}
function completeArrowLevel(){ $('arrowWin').classList.remove('hidden'); arrowLevel++; localStorage.setItem('stillroom-arrow-level',String(arrowLevel)); $('homeLevel').textContent=`LEVEL ${String(arrowLevel).padStart(2,'0')}`; arrowSpeak('Great'); }
function useArrowHint(){ if(arrowBusy)return; const safe=arrowPaths.find(a=>!a.removed&&!arrowPointBlocked(a)); if(!safe){showToast('No clear path yet.');return;} arrowHints++; const g=$('arrowBoard').querySelector(`[data-arrow="${safe.id}"]`); if(g){g.classList.add('hinted');setTimeout(()=>g.classList.remove('hinted'),1500);} showToast('Try the highlighted arrow.'); }
function giveUpArrow(){ $('arrowGameOver').classList.add('hidden'); showView('homeView'); }
$('arrowRestart').addEventListener('click',startArrowLevel); $('arrowHint').addEventListener('click',useArrowHint); $('arrowGridToggle').addEventListener('click',()=>{arrowGridOn=!arrowGridOn;$('arrowGridToggle').classList.toggle('active',arrowGridOn);renderArrowBoard();}); $('arrowPaletteToggle').addEventListener('click',()=>{arrowPalette=1-arrowPalette;$('arrowPaletteToggle').classList.toggle('active',!!arrowPalette);renderArrowBoard();});
$('arrowRetry').addEventListener('click',startArrowLevel); $('arrowGiveUp').addEventListener('click',giveUpArrow); $('arrowNext').addEventListener('click',()=>{$('arrowWin').classList.add('hidden');startArrowLevel();}); $('arrowHome').addEventListener('click',()=>{ $('arrowWin').classList.add('hidden');showView('homeView');});
$('arrowBack').addEventListener('click',()=>showView('homeView'));
