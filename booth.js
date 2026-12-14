function boothSource(item){
 if(!item)return null;
 if(!item.kind||item.kind==='file'){
  if(!item.file||/[\\/]/.test(item.file))return null;
  return {src:'assets/'+encodeURIComponent(item.file)};
 }
 let url;
 try{url=new URL(item.url)}catch{return null}
 if(url.protocol!=='https:'||url.username||url.password||url.port)return null;
 const host=url.hostname.replace(/^(www|m|music)\./,'');
 const youtube=['youtube.com','youtube-nocookie.com','youtu.be'].includes(host);
 if(item.kind==='direct')return youtube?null:{src:url.href};
 if(!youtube||item.kind!=='youtube')return null;
 const id=host==='youtu.be'?url.pathname.slice(1):url.pathname==='/watch'?url.searchParams.get('v'):url.pathname.match(/^\/(?:embed|shorts|live)\/([^/]+)\/?$/)?.[1];
 if(!id||!/^[-_a-zA-Z0-9]{11}$/.test(id))return null;
 return {src:'https://www.youtube-nocookie.com/embed/'+id,link:'https://www.youtube.com/watch?v='+id};
}
function mountBooth(box,item,title){
 const source=boothSource(item);
 box.replaceChildren();
 if(!source){box.textContent='coming soon...';return}
 const player=document.createElement(source.link?'iframe':'video');
 player.title=title;
 player.setAttribute('aria-label',title);
 if(source.link){
  player.loading='lazy';
  player.referrerPolicy='strict-origin-when-cross-origin';
  player.allow='encrypted-media; picture-in-picture; fullscreen';
  player.allowFullscreen=true;
  const link=document.createElement('a');
  link.href=source.link;link.target='_blank';link.rel='noopener';
  link.textContent='YouTubeで開く ↗';
  link.setAttribute('aria-label',title+'をYouTubeで開く');
  link.className='watch-link';
  (box.closest('.booth-frame')||box).after(link);
 }else{
  player.controls=true;player.playsInline=true;player.preload='metadata';
  player.onplay=()=>document.querySelectorAll('#try video').forEach(other=>{if(other!==player)other.pause()});
  player.onerror=()=>{if(box.contains(player))box.textContent=box.closest('#try')?'coming soon...':'動画を読み込めません。ファイル名や配信元を確認してください。'};
 }
 box.append(player);
 player.src=source.src;
}
