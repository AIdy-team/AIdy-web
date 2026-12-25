const menu=document.querySelector('details');
const desktop=matchMedia('(min-width:901px)');
function layout(){menu.open=desktop.matches}
layout();
desktop.addEventListener('change',layout);
document.addEventListener('click',e=>{
 if(!desktop.matches && (!menu.contains(e.target)||e.target.closest('a')))menu.open=false;
});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!desktop.matches&&menu.open){
 menu.open=false;
 menu.querySelector('summary').focus();
 }
});
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const reveal=(element,frames,duration=350)=>{
 if(!reduced.matches)element.animate(frames,{duration,easing:'cubic-bezier(.2,.75,.2,1)'});
};
const photo=document.querySelector('.mainpic img');
const frame=document.querySelector('.finder');
reveal(frame,[{opacity:0,transform:'scale(.7)'},{opacity:1,transform:'scale(1)'}],850);
const picture=photo.parentElement;
picture.addEventListener('pointermove',event=>{
 if(reduced.matches||event.pointerType!=='mouse')return;
 const box=picture.getBoundingClientRect();
 const dx=(event.clientX-box.left)/box.width-.5;
 const dy=(event.clientY-box.top)/box.height-.5;
 photo.style.transform='scale(1.045) translate('+(-dx*3)+'%,'+(-dy*3)+'%)';
});
picture.addEventListener('pointerleave',()=>photo.style.transform='');
const markers=document.querySelectorAll('.structure b');
const openOrder=[];
function syncActiveMarker(){
 const activeIndex=openOrder[openOrder.length-1];
 markers.forEach((marker,idx)=>marker.classList.toggle('active',idx===activeIndex));
}
document.querySelectorAll('.spec details').forEach((item,i)=>{
 item.addEventListener('toggle',()=>{
  const pos=openOrder.indexOf(i);
  if(pos!==-1)openOrder.splice(pos,1);
  if(item.open){
   openOrder.push(i);
   reveal(item.querySelector('div'),[{opacity:0,transform:'translateY(-8px)'},{opacity:1,transform:'none'}]);
  }
  syncActiveMarker();
 });
});
const progress=document.querySelector('.progress');
function scrollProgress(){
 const max=document.documentElement.scrollHeight-innerHeight;
 const ratio=max>0?Math.min(Math.max(scrollY/max,0),1):0;
 progress.style.transform='scaleX('+ratio+')';
}
addEventListener('scroll',scrollProgress,{passive:true});
addEventListener('resize',scrollProgress);
reduced.addEventListener('change',()=>{photo.style.transform='';scrollProgress()});
scrollProgress();

const header=document.querySelector('header');
if(header){
 let lastY=Math.max(0,scrollY),dir=0,travel=0,headerRaf=0;
 const hideAfter=80,hideDelta=36,showDelta=24;
 function showHeader(){
  header.classList.remove('is-hidden');
  dir=0;
  travel=0;
 }
 function updateHeader(){
  headerRaf=0;
  const max=Math.max(0,document.documentElement.scrollHeight-innerHeight);
  const y=Math.min(Math.max(0,scrollY),max);
  const dy=y-lastY;
  lastY=y;
  if(desktop.matches||menu.open||y<=hideAfter){
   showHeader();
   return;
  }
  if(!dy)return;
  const nextDir=dy>0?1:-1;
  if(nextDir!==dir){dir=nextDir;travel=0}
  travel+=Math.abs(dy);
  if(dir===1&&travel>=hideDelta){
   header.classList.add('is-hidden');
   travel=0;
  }else if(dir===-1&&travel>=showDelta){
   header.classList.remove('is-hidden');
   travel=0;
  }
 }
 function onHeaderScroll(){
  if(!headerRaf)headerRaf=requestAnimationFrame(updateHeader);
 }
 menu.addEventListener('toggle',()=>{if(menu.open)showHeader()});
 header.addEventListener('focusin',showHeader);
 desktop.addEventListener('change',()=>{
  if(desktop.matches)showHeader();
  lastY=Math.max(0,scrollY);
 });
 addEventListener('scroll',onHeaderScroll,{passive:true});
 addEventListener('resize',()=>{
  if(desktop.matches)showHeader();
  lastY=Math.max(0,scrollY);
 });
}

const cinema=document.querySelector('.cinema');
const bg=cinema?.querySelector('.cinema-bg');
if(cinema&&bg){
 const defaultBg=bg.getAttribute('src');
 const isImage=path=>/\.(jpe?g|png|webp|avif)$/i.test(path);
 const customBg=[asset('background'),asset('poster')].find(p=>p&&isImage(p));
 const baseDeg=-16,rotAmp=3.5,zoomAmp=.08;
 let state=null,rafId=0,lastTime=0,elapsed=0,inView=true;
 function maxProj(a,b,lo,hi){
  let m=Math.max(a*Math.cos(lo)+b*Math.sin(lo),a*Math.cos(hi)+b*Math.sin(hi));
  const peak=Math.atan2(b,a);
  if(peak>lo&&peak<hi)m=Math.max(m,Math.hypot(a,b));
  return m;
 }
 function pose(sec){
  if(!state)return;
  const x=state.ax*Math.cos(sec*(Math.PI*2/16));
  const y=state.ay*Math.sin(sec*(Math.PI*2/12.5));
  const deg=baseDeg+rotAmp*Math.sin(sec*(Math.PI*2/19)+.5);
  const scale=state.baseScale+zoomAmp*(.5+.5*Math.sin(sec*(Math.PI*2/15)));
  bg.style.transform=`translate(-50%,-50%) translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0) rotate(${deg.toFixed(3)}deg) scale(${scale.toFixed(4)})`;
 }
 function measure(){
  const w=cinema.clientWidth,h=cinema.clientHeight;
  const nw=bg.naturalWidth,nh=bg.naturalHeight;
  if(!w||!h||!nw||!nh)return;
  const cover=Math.max(w/nw,h/nh);
  const coverW=nw*cover,coverH=nh*cover;
  bg.style.width=coverW+'px';
  bg.style.height=coverH+'px';
  bg.style.minWidth='0';
  bg.style.minHeight='0';
  const ax=w*.08;
  const ay=Math.min(h*.26,Math.max(h*.12,(coverH-h)*.22));
  const lo=Math.max(0,Math.abs(baseDeg)-rotAmp)*Math.PI/180;
  const hi=(Math.abs(baseDeg)+rotAmp)*Math.PI/180;
  const bw=w+ax*2,bh=h+ay*2;
  const needX=maxProj(bw,bh,lo,hi)/coverW;
  const needY=maxProj(bh,bw,lo,hi)/coverH;
  state={ax,ay,baseScale:Math.max(1.44,Math.max(needX,needY)*1.03)};
  pose(elapsed/1000);
 }
 function stop(){
  if(rafId){cancelAnimationFrame(rafId);rafId=0}
  lastTime=0;
 }
 function tick(now){
  rafId=0;
  if(!inView||document.hidden)return;
  if(lastTime)elapsed+=Math.min(now-lastTime,100);
  lastTime=now;
  pose(elapsed/1000);
  rafId=requestAnimationFrame(tick);
 }
 function sync(){
  if(state&&inView&&!document.hidden){
   if(!rafId)rafId=requestAnimationFrame(tick);
  }else{
   stop();
   if(state)pose(elapsed/1000);
  }
 }
 bg.addEventListener('error',()=>{
  if(bg.getAttribute('src')!==defaultBg)bg.src=defaultBg;
 });
 bg.addEventListener('load',()=>{measure();sync()});
 if(customBg)bg.src=customBg;
 if(bg.complete&&bg.naturalWidth){measure();sync()}
 if(typeof ResizeObserver==='function')new ResizeObserver(measure).observe(cinema);
 else addEventListener('resize',measure);
 if(typeof IntersectionObserver==='function'){
  new IntersectionObserver(entries=>{
   inView=entries[0].isIntersecting;
   sync();
  }).observe(cinema);
 }
 document.addEventListener('visibilitychange',sync);
}

{
 const scope=document.querySelectorAll('#app,#story');
 if(scope.length){
  const dialog=document.createElement('dialog');
  dialog.className='lightbox';
  dialog.setAttribute('aria-label','拡大画像');
  dialog.innerHTML='<div class="lightbox-inner"><button type="button" class="lightbox-close" aria-label="閉じる">×</button><figure><img alt=""><figcaption></figcaption></figure></div>';
  document.body.append(dialog);
  const inner=dialog.querySelector('.lightbox-inner');
  const full=dialog.querySelector('img');
  const caption=dialog.querySelector('figcaption');
  const closeBtn=dialog.querySelector('.lightbox-close');
  let trigger=null;

  function labelFor(img){
   const fig=img.closest('figure');
   const text=fig?.querySelector('figcaption')?.textContent.trim()||'';
   if(img.closest('#story')){
    const figures=[...document.querySelectorAll('#story .record')];
    const index=figures.indexOf(fig);
    const prefix=index!==-1?'FIG. '+String(index+2).padStart(2,'0')+'　/　':'';
    return text?prefix+text:prefix.replace(/　\/　$/,'');
   }
   return text||img.alt||'';
  }

  function enhance(root){
   root.querySelectorAll('figure.mobile img,figure.record img').forEach(img=>{
    if(img.hidden||img.dataset.zoomReady)return;
    img.dataset.zoomReady='1';
    img.tabIndex=0;
    img.setAttribute('role','button');
    img.setAttribute('aria-haspopup','dialog');
    const name=img.alt||img.closest('.pair')?.querySelector('h3')?.textContent.trim()||'画像';
    img.setAttribute('aria-label',name+' を拡大表示');
   });
  }

  function open(img){
   if(!img||img.hidden||!img.getAttribute('src')||(img.complete&&!img.naturalWidth))return;
   trigger=img;
   full.src=img.currentSrc||img.src;
   full.alt=img.alt||'';
   const text=labelFor(img);
   caption.textContent=text;
   caption.hidden=!text;
   dialog.showModal();
   closeBtn.focus();
  }

  function findImage(target){
   if(target.closest('figcaption'))return null;
   const direct=target.closest('figure.mobile img,figure.record img');
   if(direct)return direct;
   const frame=target.closest('#story .record .mount,#app .mobile');
   return frame?.querySelector('img:not([hidden])')||null;
  }

  for(const section of scope){
   enhance(section);
   if(typeof MutationObserver==='function'){
    new MutationObserver(()=>enhance(section)).observe(section,{childList:true,subtree:true});
   }
   section.addEventListener('click',e=>{
    const img=findImage(e.target);
    if(img)open(img);
   });
   section.addEventListener('keydown',e=>{
    if(e.key!=='Enter'&&e.key!==' ')return;
    const img=e.target.closest('figure.mobile img,figure.record img');
    if(!img)return;
    e.preventDefault();
    open(img);
   });
  }

  closeBtn.addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',e=>{
   if(e.target===dialog||e.target===inner)dialog.close();
  });
  dialog.addEventListener('close',()=>{
   full.removeAttribute('src');
   if(trigger&&trigger.isConnected)trigger.focus();
   trigger=null;
  });
 }
}
