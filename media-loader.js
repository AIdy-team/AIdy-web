/* Replacement media. Original markup remains usable without JavaScript. */
const settings=window.aidyMedia || {};
function asset(key){
 const name=settings[key]?.file;
 return name && !/[\\/]/.test(name)?'assets/'+encodeURIComponent(name):'';
}
function replacePhoto(img){
 const key=img.dataset.media;
 const original=img.getAttribute('src'),alt=img.alt;
 const caption=img.closest('figure')?.querySelector('figcaption');
 const label=caption && [...caption.childNodes].find(n=>n.nodeType===3 && n.textContent.trim());
 const oldLabel=label?.textContent;
 const custom=asset(key);
 function fail(){
  if(img.getAttribute('src')!==original){
   img.alt=alt;
   if(label)label.textContent=oldLabel;
   img.removeAttribute('data-fit');img.closest('figure')?.classList.remove('new-diagram');
   img.src=original;
   return;
  }
  img.hidden=true;
  const msg=document.createElement('span');
  msg.className='missing-photo';
  msg.textContent=key==='logo'?'AIdy':'画像準備中';
  img.after(msg);
 }
 img.addEventListener('error',fail);
 if(custom){
  img.alt=settings[key].alt||alt;
  if(label && (settings[key].caption||key==='exploded'))label.textContent=settings[key].caption||'分解図';
  img.dataset.fit=settings[key].crop?'crop':'whole';
  if(key==='exploded')img.closest('figure').classList.add('new-diagram');
  img.src=custom;
 }else if(img.complete&&!img.naturalWidth)fail();
}
document.querySelectorAll('img[data-media],#story img').forEach(img=>{
 if(!img.dataset.media)img.dataset.media=img.getAttribute('src').slice(7);
 replacePhoto(img);
});
const appSection=document.querySelector('#app');
const samples=[...appSection.querySelectorAll('.pair')];
const features=Array.isArray(settings.apps)?settings.apps:samples.map((el,i)=>{
 const sample=['home','diary'][i];
 return {sample,title:el.querySelector('h3').textContent,body:el.querySelector('article').lastChild.textContent,...settings[sample]};
});
samples.forEach(el=>el.remove());
for(const feature of features){
 const original=feature.sample==='home'?samples[0]:feature.sample==='diary'?samples[1]:null;
 const item=(original||samples[0]).cloneNode(true);
 const box=item.querySelector('figure'),caption=box.querySelector('figcaption');
 if(!original){
  const placeholder=document.createElement('span');
  placeholder.className='app-placeholder';
  placeholder.textContent='画像準備中';
  box.querySelector('div').replaceWith(placeholder);
  caption.textContent='';
 }
 if(feature.caption)caption.textContent=feature.caption;
 if(feature.file&&!/[\\/]/.test(feature.file)){
  const img=new Image();
  img.alt=feature.alt||feature.title;
  img.onload=()=>{
   box.firstElementChild.replaceWith(img);
   caption.textContent=feature.caption||img.alt;
  };
  img.dataset.fit=feature.crop?'crop':'whole';
  img.src='assets/'+encodeURIComponent(feature.file);
 }
 const title=item.querySelector('h3');
 title.textContent=feature.title;
 item.querySelector('article').replaceChildren(title,document.createTextNode(feature.body));
 appSection.append(item);
}
document.querySelectorAll('#try .video-placeholder').forEach((box,i)=>{
 const key=['partsVideo','voiceVideo'][i];
 if(!asset(key))return;
 const video=document.createElement('video');
 video.controls=true;
 video.playsInline=true;
 video.preload='metadata';
 video.setAttribute('aria-label',box.closest('article').querySelector('h3').textContent);
 video.addEventListener('loadedmetadata',()=>box.replaceChildren(video));
 video.addEventListener('play',()=>document.querySelectorAll('#try video').forEach(other=>{if(other!==video)other.pause()}));
 video.addEventListener('error',()=>box.textContent=i?'coming soon':'coming soon...');
 video.src=asset(key);
});


/* Keep manual HTML additions after the managed timeline. */
const timeline=document.querySelector('#story');
const unified=settings.historyVersion===2 && Array.isArray(settings.records);
if(unified){
 for(const key of ['sketch','board','prototype']){
  timeline.querySelector('img[data-media="'+key+'"]')?.closest('.pair')?.remove();
 }
}
const manual=unified?timeline.querySelector('.pair'):null;
for(const record of Array.isArray(settings.records)?settings.records:[]){
 if(!record?.title?.trim()||!record.body?.trim())continue;
 const item=document.createElement('div');
 item.className='pair added-record';
 item.innerHTML='<figure class="record"><div class="mount"><div class="aperture"></div></div><figcaption></figcaption></figure><article><h3></h3><p></p></article>';
 const frame=item.querySelector('.aperture');
 function noPhoto(){
  const label=document.createElement('span');
  label.className='missing-photo';
  label.textContent='画像準備中';
  frame.replaceChildren(label);
 }
 if(record.file&&!/[\\/]/.test(record.file)){
  const image=new Image();
  image.loading='lazy';
  image.alt=record.alt||record.caption||record.title;
  image.dataset.fit=record.crop?'crop':'whole';
  image.onerror=noPhoto;
  image.src='assets/'+encodeURIComponent(record.file);
  frame.append(image);
 }else noPhoto();
 item.querySelector('figcaption').textContent=record.caption||record.title;
 item.querySelector('h3').textContent=record.title;
 item.querySelector('p').textContent=record.body;
 timeline.insertBefore(item,manual);
}

