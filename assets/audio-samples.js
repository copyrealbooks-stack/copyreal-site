/* Chapter 1 public derivatives only. Never point at a full paid book or private Drive URL. */
(function(){
  if(!/^\/audio(?:\/|$)/.test(location.pathname))return;
  const samples={
    'coming-race':{title:'The Coming Race',edition:'Pure Narration',src:'/assets/samples/coming-race-chapter-01.mp3'}
  };
  const panel=document.createElement('div');panel.className='sample-player';panel.hidden=true;
  panel.setAttribute('role','region');panel.setAttribute('aria-label','Audiobook chapter sample');
  const heading=document.createElement('strong');const status=document.createElement('span');status.className='sample-status';status.setAttribute('aria-live','polite');
  const audio=document.createElement('audio');audio.controls=true;audio.preload='none';audio.setAttribute('aria-label','Chapter one playback');
  const close=document.createElement('button');close.type='button';close.className='sample-close';close.textContent='Close';close.setAttribute('aria-label','Close audiobook sample');
  const info=document.createElement('div');info.className='sample-player-info';info.append(heading,status);panel.append(info,audio,close);document.body.append(panel);
  let active=null,timer=null;
  function clear(){if(timer)clearTimeout(timer);timer=null;}
  function update(){document.querySelectorAll('[data-sample-slug]').forEach(b=>{const now=b.dataset.sampleSlug===active&&!audio.paused;b.textContent=now?'❚❚':'▶';b.setAttribute('aria-pressed',String(now));b.setAttribute('aria-label',(now?'Pause ':'Play ')+samples[b.dataset.sampleSlug].title+' Chapter 1');});}
  function showError(){clear();status.textContent='Playback unavailable. Please try again or use the retailer links.';update();}
  function wait(){clear();status.textContent='Loading Chapter 1…';timer=setTimeout(()=>{audio.pause();showError();},15000);}
  audio.addEventListener('playing',()=>{if(!active)return;clear();status.textContent='Chapter 1 · '+samples[active].edition;update();});
  audio.addEventListener('pause',update);audio.addEventListener('ended',()=>{clear();status.textContent='Chapter 1 finished';update();});audio.addEventListener('waiting',()=>{if(active&&!audio.paused)wait();});audio.addEventListener('error',showError);
  close.addEventListener('click',()=>{clear();audio.pause();audio.removeAttribute('src');audio.load();active=null;panel.hidden=true;update();});
  function play(slug){const sample=samples[slug];if(!sample)return;
    if(active===slug&&!audio.paused){audio.pause();status.textContent='Paused · Chapter 1';return;}
    panel.hidden=false;heading.textContent=sample.title+' — Chapter 1';
    if(active!==slug){audio.pause();active=slug;audio.src=sample.src;}
    wait();audio.play().catch(()=>{if(active===slug)showError();});
  }
  function button(slug){const b=document.createElement('button');b.className='sample-cover-play';b.type='button';b.dataset.sampleSlug=slug;b.textContent='▶';b.setAttribute('aria-label','Play '+samples[slug].title+' Chapter 1');b.setAttribute('aria-pressed','false');b.title='Listen to Chapter 1';b.addEventListener('click',()=>play(slug));return b;}
  function wrapCover(cover,slug,link){const wrap=document.createElement('div');wrap.className='sample-cover-wrap';cover.parentNode.insertBefore(wrap,cover);if(link){const coverLink=document.createElement('a');coverLink.href=link.href;coverLink.setAttribute('aria-label','View '+samples[slug].title+' audiobook');wrap.append(coverLink);coverLink.append(cover);}else wrap.append(cover);wrap.append(button(slug));return wrap;}
  document.querySelectorAll('.audio-product-card').forEach(card=>{const link=card.querySelector('.audio-card-main');const cover=link?.querySelector('.cover-frame');if(!link||!cover)return;const slug=new URL(link.href).pathname.split('/').filter(Boolean).at(-1);const sample=samples[slug];if(!sample){const hint=document.createElement('p');hint.className='sample-hint sample-pending';hint.textContent='Chapter 1 sample not yet available';link.insertAdjacentElement('afterend',hint);return;}
    // Cover link and the large play button are siblings, never nested interactive elements.
    const wrap=wrapCover(cover,slug,link);card.insertBefore(wrap,link);const hint=document.createElement('p');hint.className='sample-hint';hint.textContent='Free Chapter 1 sample';link.insertAdjacentElement('afterend',hint);
  });
  const slug=location.pathname.split('/').filter(Boolean)[1];const cover=document.querySelector('.audio-detail .detail-cover');if(cover&&samples[slug]){const wrap=wrapCover(cover,slug);const hint=document.createElement('p');hint.className='sample-hint';hint.textContent='Listen to Chapter 1 · free sample';wrap.insertAdjacentElement('afterend',hint);}
})();
