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
document.querySelectorAll('.spec details').forEach((item,i)=>{
 item.addEventListener('toggle',()=>{
  markers[i].classList.toggle('active',item.open);
  if(item.open)reveal(item.querySelector('div'),[{opacity:0,transform:'translateY(-8px)'},{opacity:1,transform:'none'}]);
 });
});
const progress=document.querySelector('.progress');
function scrollProgress(){
 const max=document.documentElement.scrollHeight-innerHeight;
 progress.style.transform='scaleX('+(max>0&&!reduced.matches?scrollY/max:0)+')';
}
addEventListener('scroll',scrollProgress,{passive:true});
addEventListener('resize',scrollProgress);
reduced.addEventListener('change',()=>{photo.style.transform='';scrollProgress()});
scrollProgress();

const film=document.querySelector('.cinema video');
const background=asset('background');
film.muted=true;
film.poster=asset('poster')||'assets/board.webp';
function startBackground(){
 if(film.paused && !film.error)film.play().catch(()=>{});
}
film.addEventListener('error',()=>{
 if(background && film.getAttribute('src')===background){
  film.src=film.dataset.default;
  startBackground();
 }
});
film.src=background||film.dataset.default;
startBackground();
// Retry when autoplay was blocked or the browser suspended playback.
for(const event of ['pointerdown','keydown','pageshow','focus']){
 window.addEventListener(event,startBackground,{passive:true});
}
document.addEventListener('visibilitychange',()=>{
 if(!document.hidden)startBackground();
});
