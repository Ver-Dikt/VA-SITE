(() => {
'use strict';
const c=window.VA_CONTENT, $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const ext='target="_blank" rel="noopener noreferrer"';
$('[data-platforms]').innerHTML=c.platforms.map(([name,href])=>`<a href="${href}" ${ext}>${name} ↗</a>`).join('');
const playLabel='Воспроизвести';
const videoFrame=(name,id,play=false)=>`<iframe src="https://vkvideo.ru/video_ext.php?oid=-213504350&id=${id}&hd=2${play?'&autoplay=1':''}" title="${name} — live-сет Ver-Dikt & Andy Dav" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowfullscreen loading="${play?'eager':'lazy'}" referrerpolicy="strict-origin-when-cross-origin"></iframe>`;
const videoCard=([name,place,img,id],keepEmbed=false)=>`<article class="video"><div class="video-image">${keepEmbed?videoFrame(name,id):`<button class="video-start" type="button" data-video-id="${id}" aria-label="${playLabel}: ${name}"><img src="assets/images/${img}.webp" alt="" loading="lazy"><span aria-hidden="true">▶</span></button>`}</div><h3>${name}</h3><p>${place}</p></article>`;
$('[data-videos-outside]').innerHTML=c.videos.slice(0,2).map((video,index)=>videoCard(video,index===0)).join('');
$('[data-videos-club]').innerHTML=c.videos.slice(2).map(video=>videoCard(video)).join('');
$$('[data-video-id]').forEach(button=>button.addEventListener('click',()=>{
 const name=button.closest('.video').querySelector('h3').textContent;
 const parent=button.parentElement;
 parent.innerHTML=videoFrame(name,button.dataset.videoId,true);
 parent.querySelector('iframe').focus();
}));
$('[data-bio]').textContent=c.bio;
$('[data-year]').textContent=new Date().getFullYear();
$('[data-downloads]').innerHTML=c.downloads.map(([name,desc,href,mode])=>`<a href="${href}" ${mode==='open'?'':'download'}><span><strong>${name}</strong><small>${desc}</small></span><span class="arrow" aria-hidden="true">${mode==='open'?'→':'↓'}</span></a>`).join('');
const menu=$('.menu-toggle'),nav=$('#nav');
function closeMenu(){nav.classList.remove('open');menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label','Открыть меню')}
menu.addEventListener('click',()=>{const open=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'Закрыть меню':'Открыть меню')});nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',closeMenu));document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){closeMenu();menu.focus()}});document.addEventListener('click',e=>{if(!e.target.closest('.header'))closeMenu()});
$('[data-copy]').addEventListener('click',async()=>{const status=$('[data-copy-status]');try{await navigator.clipboard.writeText(window.VA_I18N.text(c.bio));status.textContent='Биография скопирована.'}catch{const selection=window.getSelection(),range=document.createRange();range.selectNodeContents($('[data-bio]'));selection.removeAllRanges();selection.addRange(range);status.textContent='Текст выделен. Скопируйте его вручную.'}});
})();

