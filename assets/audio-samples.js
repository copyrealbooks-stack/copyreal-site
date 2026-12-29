/* Public rights-cleared samples only: full first chapter up to 20 minutes, first five minutes above 20. Never expose paid masters or private Drive URLs. */
(function(){
  if(!/^\/(audio|coming-soon|public-domain)(?:\/|$)/.test(location.pathname))return;
  const samples={
    'trion-genesis-cfx':{title:'Trion: A New Genesis — Cinematic Edition',part:'Chapter 1 · The City Was Dying',lengthLabel:'Complete Chapter 1',edition:'Cinematic Edition',src:'/assets/samples/trion-genesis-cfx-chapter-01.mp3'},
    'trion-genesis-pn':{title:'Trion: A New Genesis — Pure Narration',part:'Chapter 1 · The City Was Dying',lengthLabel:'Complete Chapter 1',edition:'Pure Narration',src:'/assets/samples/trion-genesis-pn-chapter-01.mp3'},
    'coming-race':{title:'The Coming Race',part:'Chapter 1',lengthLabel:'Complete Chapter 1',edition:'Pure Narration',src:'/assets/samples/coming-race-chapter-01.mp3'},
    'christmas-carol':{title:'A Christmas Carol',part:'Stave 1',lengthLabel:'5-minute Stave 1 preview',edition:'Cinematic Edition',src:'/assets/samples/christmas-carol-stave-01-preview.mp3'},
    'trion-ascension-pn':{title:'Trion: Ascension — Pure Narration',part:'Chapter 1',lengthLabel:'5-minute Chapter 1 preview',edition:'Pure Narration · coming soon',src:'/assets/samples/trion-ascension-pn-preview.mp3'},
    'trion-ascension-cfx':{title:'Trion: Ascension — Cinematic Edition',part:'Chapter 1',lengthLabel:'5-minute Chapter 1 preview',edition:'Cinematic Edition · coming soon',src:'/assets/samples/trion-ascension-cfx-preview.mp3'}
  };
  const panel=document.createElement('div');panel.className='sample-player';panel.hidden=true;
  panel.setAttribute('role','region');panel.setAttribute('aria-label','Audiobook chapter sample');
  const heading=document.createElement('strong');const status=document.createElement('span');status.className='sample-status';status.setAttribute('aria-live','polite');
  const audio=document.createElement('audio');audio.controls=true;audio.preload='none';audio.setAttribute('aria-label','Audiobook sample playback');
  const close=document.createElement('button');close.type='button';close.className='sample-close';close.textContent='Close';close.setAttribute('aria-label','Close audiobook sample');
  const info=document.createElement('div');info.className='sample-player-info';info.append(heading,status);panel.append(info,audio,close);document.body.append(panel);
  let active=null,timer=null;
  function clear(){if(timer)clearTimeout(timer);timer=null;}
  function update(){document.querySelectorAll('[data-sample-slug]').forEach(b=>{const now=b.dataset.sampleSlug===active&&!audio.paused;b.textContent=now?'❚❚':'▶';b.setAttribute('aria-pressed',String(now));b.setAttribute('aria-label',(now?'Pause ':'Play ')+samples[b.dataset.sampleSlug].title+' '+samples[b.dataset.sampleSlug].part);});}
  function showError(){clear();status.textContent='Playback unavailable. Please try again or use the retailer links.';update();}
  function wait(){clear();status.textContent='Loading sample…';timer=setTimeout(()=>{audio.pause();showError();},15000);}
  audio.addEventListener('playing',()=>{if(!active)return;clear();status.textContent=samples[active].lengthLabel+' · '+samples[active].edition;update();});
  audio.addEventListener('pause',update);audio.addEventListener('ended',()=>{clear();status.textContent='Sample finished';update();});audio.addEventListener('waiting',()=>{if(active&&!audio.paused)wait();});audio.addEventListener('error',showError);
  close.addEventListener('click',()=>{clear();audio.pause();audio.removeAttribute('src');audio.load();active=null;panel.hidden=true;update();});
  function play(slug){const sample=samples[slug];if(!sample)return;
    if(active===slug&&!audio.paused){audio.pause();status.textContent='Paused · '+sample.part;return;}
    panel.hidden=false;heading.textContent=sample.title+' — '+sample.part;
    if(active!==slug){audio.pause();active=slug;audio.src=sample.src;}
    wait();audio.play().catch(()=>{if(active===slug)showError();});
  }
  function button(slug){const b=document.createElement('button');b.className='sample-cover-play';b.type='button';b.dataset.sampleSlug=slug;b.textContent='▶';b.setAttribute('aria-label','Play '+samples[slug].title+' '+samples[slug].part);b.setAttribute('aria-pressed','false');b.title='Listen to '+samples[slug].lengthLabel;b.addEventListener('click',()=>play(slug));return b;}
  function wrapCover(cover,slug,link){const wrap=document.createElement('div');wrap.className='sample-cover-wrap';cover.parentNode.insertBefore(wrap,cover);if(link){const coverLink=document.createElement('a');coverLink.href=link.href;coverLink.setAttribute('aria-label','View '+samples[slug].title+' audiobook');wrap.append(coverLink);coverLink.append(cover);}else wrap.append(cover);wrap.append(button(slug));return wrap;}
  document.querySelectorAll('.audio-product-card').forEach(card=>{const link=card.querySelector('.audio-card-main');const cover=link?.querySelector('.cover-frame');if(!link||!cover)return;const slug=new URL(link.href).pathname.split('/').filter(Boolean).at(-1);const sample=samples[slug];if(!sample){if(slug==='treasure-island')return;const hint=document.createElement('p');hint.className='sample-hint sample-pending';hint.textContent='Chapter 1 sample not yet available';link.insertAdjacentElement('afterend',hint);return;}
    // Cover link and the large play button are siblings, never nested interactive elements.
    const wrap=wrapCover(cover,slug,link);card.insertBefore(wrap,link);const hint=document.createElement('p');hint.className='sample-hint';hint.textContent='Free '+sample.lengthLabel.toLowerCase();link.insertAdjacentElement('afterend',hint);
  });
  document.querySelectorAll('.classics-card[data-preview]').forEach(card=>{const slug=card.dataset.preview,link=card.querySelector('.classics-title-link'),cover=link?.querySelector('.cover-frame');if(!samples[slug]||!link||!cover)return;const wrap=wrapCover(cover,slug,link);card.insertBefore(wrap,link);const hint=document.createElement('p');hint.className='sample-hint';hint.textContent=samples[slug].lengthLabel+' · '+samples[slug].edition;link.insertAdjacentElement('afterend',hint);});
  const slug=location.pathname.split('/').filter(Boolean)[1];const cover=document.querySelector('.audio-detail .detail-cover');if(cover&&samples[slug]){const wrap=wrapCover(cover,slug);const hint=document.createElement('p');hint.className='sample-hint';hint.textContent=samples[slug].lengthLabel+' · free sample';wrap.insertAdjacentElement('afterend',hint);}
})();
