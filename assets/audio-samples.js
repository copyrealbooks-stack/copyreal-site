/* Direct rights-cleared audio previews only. No YouTube player, private Drive URL, or full master. */
(function(){
  if(!/^\/(audio)(?:\/|$)/.test(location.pathname))return;
  const samples={
    'treasure-island':{title:'Treasure Island',part:'Official retail sample',lengthLabel:'2 minute 52 second retail preview',edition:'Pure Narration',src:'/assets/samples/treasure-island-retail-preview.mp3'},
    'ai-almanac-2027':{title:'A.I. Almanac 2027',part:'Official retail sample',lengthLabel:'5-minute retail preview',edition:'Pure Narration · AI voice of Chas Burns',src:'/assets/samples/ai-almanac-2027-retail-preview.mp3'},
    'atlas-universalis':{title:'Atlas Universalis',part:'Chapter 1 · Time Does Not Exist',lengthLabel:'Complete Chapter 1',edition:'Pure Narration · distribution pending',src:'/assets/samples/atlas-universalis-chapter-01-preview.mp3'},
    'what-is-happening-now':{title:'What Is Happening Now: How to Navigate It',part:'Opening narration',lengthLabel:'5-minute opening preview',edition:'Original 2026 audiobook',src:'/assets/samples/what-is-happening-now-2026-opening-preview.mp3'},
    'isan-bedtime-stories':{title:'Isan Bedtime Stories for Children',part:'The Clay Jar That Sang in the Rain',lengthLabel:'5-minute story preview',edition:'Audiobook preview',src:'/assets/samples/isan-bedtime-stories-clay-jar-preview.mp3'},
    'frankenstein':{title:'Frankenstein — Cinematic Edition',part:'Original distribution sample',lengthLabel:'2-minute distribution sample',edition:'Cinematic Edition',src:'/assets/samples/frankenstein-cfx-distribution-preview.mp3'},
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
  const info=document.createElement('div');info.className='sample-player-info';const details=document.createElement('a');details.className='sample-retail-link';details.textContent='Audiobook & buying options';details.hidden=true;info.append(heading,status,details);panel.append(info,audio,close);document.body.append(panel);
  let active=null,timer=null;
  function clear(){if(timer)clearTimeout(timer);timer=null;}
  function update(){document.querySelectorAll('[data-sample-slug]').forEach(b=>{const sample=samples[b.dataset.sampleSlug];if(!sample)return;const now=b.dataset.sampleSlug===active&&!audio.paused;b.textContent=(now?'❚❚':'▶')+(b.dataset.sampleEdition?' '+b.dataset.sampleEdition:'');b.setAttribute('aria-pressed',String(now));b.setAttribute('aria-label',(now?'Pause ':'Play ')+sample.title+' '+sample.part);});}
  function showError(){clear();status.textContent='Playback unavailable. Please try again or use the retailer links.';update();}
  function wait(){clear();status.textContent='Loading sample…';timer=setTimeout(()=>{audio.pause();showError();},15000);}
  audio.addEventListener('playing',()=>{if(!active)return;clear();status.textContent=samples[active].lengthLabel+' · '+samples[active].edition;update();});
  audio.addEventListener('pause',update);audio.addEventListener('ended',()=>{clear();status.textContent='Sample finished';update();});audio.addEventListener('waiting',()=>{if(active&&!audio.paused)wait();});audio.addEventListener('error',showError);
  function closePlayer(){clear();audio.pause();audio.removeAttribute('src');audio.load();active=null;details.hidden=true;details.removeAttribute('href');panel.hidden=true;update();}
  close.addEventListener('click',closePlayer);
  function play(slug,detail){const sample=samples[slug];if(!sample)return;if(detail){try{const u=new URL(detail,location.href);if(u.origin===location.origin){details.href=u.pathname+u.search+u.hash;details.hidden=u.pathname===location.pathname;}}catch{details.hidden=true;}}else{details.hidden=true;details.removeAttribute('href');}
    if(active===slug&&!audio.paused){audio.pause();status.textContent='Paused · '+sample.part;return;}
    panel.hidden=false;heading.textContent=sample.title+' — '+sample.part;
    if(active!==slug){audio.pause();active=slug;audio.src=sample.src;}
    wait();audio.play().catch(()=>{if(active===slug)showError();});
  }
  function button(slug,detail){const b=document.createElement('button');b.className='sample-cover-play';b.type='button';b.dataset.sampleSlug=slug;b.textContent='▶';b.setAttribute('aria-label','Play '+samples[slug].title+' '+samples[slug].part);b.setAttribute('aria-pressed','false');b.title='Listen to '+samples[slug].lengthLabel;b.addEventListener('click',event=>{event.preventDefault();event.stopPropagation();play(slug,detail);});return b;}
  function wrapCover(cover,slug,link){const slugs=Array.isArray(slug)?slug:[slug];const wrap=document.createElement('div');wrap.className='sample-cover-wrap';cover.parentNode.insertBefore(wrap,cover);if(link){const coverLink=document.createElement('a');coverLink.href=link.href;for(const attr of ['target','rel','title']){const value=link.getAttribute(attr);if(value)coverLink.setAttribute(attr,value);}coverLink.setAttribute('aria-label',link.getAttribute('aria-label')||link.getAttribute('title')||('View '+samples[slugs[0]].title+' details'));wrap.append(coverLink);coverLink.append(cover);}else wrap.append(cover);for(const key of slugs){const b=button(key,slugs.length>1?'/audio/'+key+'/':link?.href);if(slugs.length>1){const label=key.endsWith('-pn')||key==='lion-witch-wardrobe'?'PN':'CFX';b.dataset.sampleEdition=label;b.classList.add('sample-edition-play');b.textContent='▶ '+label;wrap.classList.add('sample-dual-cover');}wrap.append(b);}return wrap;}
  function wrapDetailCover(cover,keys){const anchor=cover.closest('a');const wrap=wrapCover(cover,keys,anchor);if(anchor)anchor.replaceWith(wrap);return wrap;}
  document.querySelectorAll('.audio-product-card').forEach(card=>{const link=card.querySelector('.audio-card-main');const cover=link?.querySelector('.cover-frame');if(!link||!cover)return;const slug=new URL(link.href).pathname.split('/').filter(Boolean).at(-1);const keys=(card.dataset.sampleSlugs||slug).split(/\s+/).filter(k=>Object.hasOwn(samples,k));const sample=samples[keys[0]];if(!sample){const hint=document.createElement('p');hint.className='sample-hint sample-pending';hint.textContent='Direct audio preview being prepared';link.insertAdjacentElement('afterend',hint);return;}
    // Cover link and the large play button are siblings, never nested interactive elements.
    const wrap=wrapCover(cover,keys.length===1?keys[0]:keys,link);card.insertBefore(wrap,link);const hint=document.createElement('p');hint.className='sample-hint';hint.textContent=keys.length>1?'Free previews · PN: Pure Narration · CFX: Cinematic Edition':'Free '+sample.lengthLabel.toLowerCase();link.insertAdjacentElement('afterend',hint);
  });
  const slug=location.pathname.split('/').filter(Boolean)[1];const cover=document.querySelector('.audio-detail .detail-cover');if(cover&&samples[slug]){const wrap=wrapDetailCover(cover,slug);const hint=document.createElement('p');hint.className='sample-hint';hint.textContent=samples[slug].lengthLabel+' · free sample';wrap.insertAdjacentElement('afterend',hint);}
})();
