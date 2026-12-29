/* Public rights-cleared samples only: full first chapter up to 20 minutes, first five minutes above 20. Never expose paid masters or private Drive URLs. */
(function(){
  if(!/^\/(audio|coming-soon|public-domain|books|series)(?:\/|$)/.test(location.pathname))return;
  const samples={
    'body-snatcher':{title:"The Body Snatcher",part:'Opening preview',lengthLabel:'5-minute opening preview',edition:"Existing narration · Chas Burns",video:'Myep-7ePmQE'},
    'legend-of-sleepy-hollow':{title:"The Legend of Sleepy Hollow",part:'Opening preview',lengthLabel:'5-minute opening preview',edition:"Existing narration · Chas Burns",video:'Zd2KVMttLC0'},
    'canterville-ghost':{title:"The Canterville Ghost",part:'Opening preview',lengthLabel:'5-minute opening preview',edition:"Existing Copy Real Audio recording",video:'sKhGzOBn22M'},
    'what-is-happening-now':{title:"What Is Happening Now: How to Navigate It",part:"Opening preview",lengthLabel:'5-minute opening preview',edition:"Original 2026 audiobook",video:'sRaHyuZL8S4'},
    'blood-that-binds':{title:"The Blood That Binds",part:"Part 1, Chapter 1",lengthLabel:'5-minute opening preview',edition:"Original serialised reading · Chas Burns",video:'lZOdZOhH00A'},
    'picture-of-dorian-gray':{title:"The Picture of Dorian Gray",part:"Opening preview",lengthLabel:'5-minute opening preview',edition:"Pure Narration · Chas Burns",video:'K6EkTm4tE-k'},
    'futility':{title:"Futility: The Wreck of the Titan",part:"Opening preview",lengthLabel:'5-minute opening preview',edition:"Existing Copy Real Audio recording",video:'r0ehNA2eZb0'},
    'isan-bedtime-stories':{title:'Isan Bedtime Stories for Children',part:'The Clay Jar That Sang in the Rain',lengthLabel:'5-minute story preview',edition:'Audiobook preview',src:'/assets/samples/isan-bedtime-stories-clay-jar-preview.mp3'},
    'treasure-island':{title:'Treasure Island — Pure Narration',part:'Opening preview',lengthLabel:'5-minute opening preview',edition:'Pure Narration · Copy Real Classics',video:'HUw3bOXC95g'},
    'echoes-of-eternity':{title:'Echoes of Eternity',part:'Opening preview',lengthLabel:'5-minute opening preview',edition:'Copy Real Audio',video:'ivJKV8JJPoU'},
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
  const frame=document.createElement('iframe');frame.hidden=true;frame.className='sample-video';frame.title='Audiobook video preview';frame.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';frame.allowFullscreen=true;frame.referrerPolicy='strict-origin-when-cross-origin';
  const close=document.createElement('button');close.type='button';close.className='sample-close';close.textContent='Close';close.setAttribute('aria-label','Close audiobook sample');
  const info=document.createElement('div');info.className='sample-player-info';info.append(heading,status);panel.append(info,audio,frame,close);document.body.append(panel);
  let active=null,timer=null;
  function clear(){if(timer)clearTimeout(timer);timer=null;}
  function update(){document.querySelectorAll('[data-sample-slug]').forEach(b=>{const video=!!samples[b.dataset.sampleSlug].video;const now=b.dataset.sampleSlug===active&&(video?!frame.hidden:!audio.paused);b.textContent=(now?(video?'■':'❚❚'):'▶')+(b.dataset.sampleEdition?' '+b.dataset.sampleEdition:'');b.setAttribute('aria-pressed',String(now));b.setAttribute('aria-label',(now?(video?'Close ':'Pause '):'Play ')+samples[b.dataset.sampleSlug].title+' '+samples[b.dataset.sampleSlug].part);});}
  function showError(){clear();status.textContent='Playback unavailable. Please try again or use the retailer links.';update();}
  function wait(){clear();status.textContent='Loading sample…';timer=setTimeout(()=>{audio.pause();showError();},15000);}
  audio.addEventListener('playing',()=>{if(!active)return;clear();status.textContent=samples[active].lengthLabel+' · '+samples[active].edition;update();});
  audio.addEventListener('pause',update);audio.addEventListener('ended',()=>{clear();status.textContent='Sample finished';update();});audio.addEventListener('waiting',()=>{if(active&&!audio.paused)wait();});audio.addEventListener('error',showError);
  function stopVideo(){frame.hidden=true;frame.removeAttribute('src');audio.hidden=false;}
  function closePlayer(){clear();audio.pause();audio.removeAttribute('src');audio.load();stopVideo();active=null;panel.hidden=true;update();}
  close.addEventListener('click',closePlayer);
  function play(slug){const sample=samples[slug];if(!sample)return;
    if(sample.video){if(active===slug&&!frame.hidden){closePlayer();return;}clear();audio.pause();audio.removeAttribute('src');audio.load();audio.hidden=true;active=slug;panel.hidden=false;heading.textContent=sample.title+' — '+sample.part;status.textContent=sample.lengthLabel+' · '+sample.edition;frame.title=sample.title+' — five-minute preview';frame.src='https://www.youtube-nocookie.com/embed/'+sample.video+'?autoplay=1&start=0&end=300&rel=0';frame.hidden=false;update();return;}
    if(!frame.hidden)stopVideo();
    if(active===slug&&!audio.paused){audio.pause();status.textContent='Paused · '+sample.part;return;}
    panel.hidden=false;heading.textContent=sample.title+' — '+sample.part;
    if(active!==slug){audio.pause();active=slug;audio.src=sample.src;}
    wait();audio.play().catch(()=>{if(active===slug)showError();});
  }
  function button(slug){const b=document.createElement('button');b.className='sample-cover-play';b.type='button';b.dataset.sampleSlug=slug;b.textContent='▶';b.setAttribute('aria-label','Play '+samples[slug].title+' '+samples[slug].part);b.setAttribute('aria-pressed','false');b.title='Listen to '+samples[slug].lengthLabel;b.addEventListener('click',()=>play(slug));return b;}
  function wrapCover(cover,slug,link){const slugs=Array.isArray(slug)?slug:[slug];const wrap=document.createElement('div');wrap.className='sample-cover-wrap';cover.parentNode.insertBefore(wrap,cover);if(link){const coverLink=document.createElement('a');coverLink.href=link.href;coverLink.setAttribute('aria-label',link.getAttribute('aria-label')||('View '+samples[slugs[0]].title+' details'));wrap.append(coverLink);coverLink.append(cover);}else wrap.append(cover);for(const key of slugs){const b=button(key);if(slugs.length>1){const label=key.endsWith('-pn')?'PN':'CFX';b.dataset.sampleEdition=label;b.classList.add('sample-edition-play');b.textContent='▶ '+label;wrap.classList.add('sample-dual-cover');}wrap.append(b);}return wrap;}
  document.querySelectorAll('.audio-product-card').forEach(card=>{const link=card.querySelector('.audio-card-main');const cover=link?.querySelector('.cover-frame');if(!link||!cover)return;const slug=new URL(link.href).pathname.split('/').filter(Boolean).at(-1);const sample=samples[slug];if(!sample){if(slug==='treasure-island')return;const hint=document.createElement('p');hint.className='sample-hint sample-pending';hint.textContent='Chapter 1 sample not yet available';link.insertAdjacentElement('afterend',hint);return;}
    // Cover link and the large play button are siblings, never nested interactive elements.
    const wrap=wrapCover(cover,slug,link);card.insertBefore(wrap,link);const hint=document.createElement('p');hint.className='sample-hint';hint.textContent='Free '+sample.lengthLabel.toLowerCase();link.insertAdjacentElement('afterend',hint);
  });
  document.querySelectorAll('.classics-card[data-preview]').forEach(card=>{const slug=card.dataset.preview,link=card.querySelector('.classics-title-link'),cover=link?.querySelector('.cover-frame');if(!samples[slug]||!link||!cover)return;const wrap=wrapCover(cover,slug,link);card.insertBefore(wrap,link);const hint=document.createElement('p');hint.className='sample-hint';hint.textContent=samples[slug].lengthLabel+' · '+samples[slug].edition;link.insertAdjacentElement('afterend',hint);});
  const slug=location.pathname.split('/').filter(Boolean)[1];const cover=document.querySelector('.audio-detail .detail-cover');if(cover&&samples[slug]){const wrap=wrapCover(cover,slug);const hint=document.createElement('p');hint.className='sample-hint';hint.textContent=samples[slug].lengthLabel+' · free sample';wrap.insertAdjacentElement('afterend',hint);}
  const bookSamples={'body-snatcher':['body-snatcher'],'legend-of-sleepy-hollow':['legend-of-sleepy-hollow'],'canterville-ghost':['canterville-ghost'],'what-is-happening-now':['what-is-happening-now'],'blood-that-binds':['blood-that-binds'],'picture-of-dorian-gray':['picture-of-dorian-gray'],'futility':['futility'],'isan-bedtime-stories':['isan-bedtime-stories'],'treasure-island':['treasure-island'],'echoes-of-eternity':['echoes-of-eternity'],'frankenstein':['frankenstein'],'trion':['trion-genesis-pn','trion-genesis-cfx'],'trion-ascension':['trion-ascension-pn','trion-ascension-cfx'],'coming-race':['coming-race'],'christmas-carol':['christmas-carol']};
  function hintFor(wrap,slugs){const hint=document.createElement('p');hint.className='sample-hint';hint.textContent=slugs.length>1?'Free audiobook previews · PN: Pure Narration · CFX: Cinematic Edition':samples[slugs[0]].lengthLabel+' · '+samples[slugs[0]].edition;wrap.insertAdjacentElement('afterend',hint);}
  document.querySelectorAll('.book-card[data-book-preview]').forEach(card=>{const keys=bookSamples[card.dataset.bookPreview],link=card.querySelector('.book-preview-main'),image=link?.querySelector('.cover-frame');if(!keys||!image)return;const wrap=wrapCover(image,keys,link);card.insertBefore(wrap,link);hintFor(wrap,keys);});
  if(location.pathname.startsWith('/books/')){const keys=bookSamples[slug],image=document.querySelector('.detail .detail-cover');if(keys&&image){const wrap=wrapCover(image,keys);hintFor(wrap,keys);}}
  document.querySelectorAll('.series-covers a[data-book-preview]').forEach(link=>{const keys=bookSamples[link.dataset.bookPreview],image=link.querySelector('img');if(!keys||!image)return;const wrap=wrapCover(image,keys,link);link.replaceWith(wrap);/* PN and CFX buttons are individually labelled; native buttons remain keyboard and touch accessible. */});
})();
