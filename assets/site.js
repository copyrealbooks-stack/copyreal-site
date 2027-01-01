const menu=document.querySelector('.menu-btn');const links=document.querySelector('.nav-links');if(menu&&links){menu.addEventListener('click',()=>{links.classList.toggle('open');menu.setAttribute('aria-expanded',links.classList.contains('open'))})}
document.querySelectorAll('[data-filter]').forEach(btn=>btn.addEventListener('click',()=>{document.querySelectorAll('[data-filter]').forEach(b=>b.classList.remove('active'));btn.classList.add('active');const f=btn.dataset.filter;document.querySelectorAll('[data-category]').forEach(card=>{card.style.display=(f==='all'||card.dataset.category.split(' ').includes(f))?'block':'none'})}));

const catalogueSearch=document.querySelector('[data-catalogue-search]');
if(catalogueSearch){catalogueSearch.addEventListener('input',()=>{const q=catalogueSearch.value.trim().toLowerCase();document.querySelectorAll('[data-search]').forEach(card=>{card.style.display=(!q||card.dataset.search.toLowerCase().includes(q))?'block':'none'})})}

/* Retail links -----------------------------------------------------------
   Book catalogue cards continue to open the Copy Real title page first.
   On each individual book page we add a purchase button for Amazon UK and
   make the displayed cover itself open the same purchase destination.
   Where a verified KDP ASIN is known we link directly to the product page;
   otherwise an exact KDP-style title + author Amazon Books search is used so
   no unverified ASIN is ever guessed. No affiliate tracking is applied. */
(function addAmazonPurchaseLink(){
  const path=window.location.pathname.replace(/\/+$/,'/');
  if(!/^\/books\/[^/]+\/$/.test(path)) return;

  const titleEl=document.querySelector('main h1');
  if(!titleEl) return;
  const title=titleEl.textContent.trim();
  const author=(document.querySelector('.subtitle')?.textContent||'').trim();

  const verifiedAmazon={
    'Project 2025':'https://www.amazon.co.uk/dp/B0F6VLJBNC',
    'Project 2025: For The Balanced Individual':'https://www.amazon.co.uk/dp/B0F6VLJBNC',
    "The King's Road":'https://www.amazon.co.uk/dp/B0HHZGDBWQ'
  };

  const kdpSearchTitles={
    "It's Only Me":"It's Only Me: The Talk Radio Host Who Became Prime Minister",
    '42':'42: A Novel of Love, Data, and the Price of Certainty',
    'Hooked':'Hooked: The Secret Trade in Mermaids',
    'What Is Happening Now?':'What Is Happening Now: How to Navigate It',
    'Uncanny Valley':'Uncanny Valley',
    'Trion: Ascension':'Trion: Ascension',
    'Nice Knowing You':'Nice Knowing You',
    'Mondaloy':'Mondaloy',
    '[REDACTED] — Volume II':'[REDACTED] Volume II: A Compendium of Contemporary Folklore and Digital Myth',
    '[REDACTED]':'[REDACTED]: The Backrooms and Contemporary Digital Myth',
    'Nineteen Eighty-Four':'1984: The Illustrated 2025 Edition',
    '1984':'1984: The Illustrated 2025 Edition',
    'The Time Machine':'The Time Machine: A Scholarly Compendium Edition',
    'The War of the Worlds':'The War of the Worlds: A Scholarly Compendium Edition',
    'TRACE':'TRACE: Every Signal Leaves One',
    'Glitch':'GLITCH: It was never about the shooting',
    'Free Party':'Free Party: An Explicit Biographical Account of Rave and Free Party Culture in the Late Twentieth Century',
    "An Actor's Survival Guide":"An Actor's Survival Guide",
    "An Actor's Monologue Bible: Actors Companion — Vol. 2":"The Actor's Companion Volume 2: 101 Monologues",
    'Actors Companion — Vol. 3':"The Actor's Companion: 101 Monologues",
    'Frankenstein':'Frankenstein; or, the Modern Prometheus: A Scholarly Compendium Edition',
    'The Last Exodus':'The Last Exodus: A Chronicle of the First Interstellar Colony',
    'Made for Me':'Made for Me: Love demands a rewrite',
    'The Secret of Lovelock Manor':'The Secret of Lovelock Manor',
    'Last Road to Stroud':'Last Road Stroud',
    'Dead Famous':'Dead Famous: Afterlife Interviews, Volume 1',
    'The Murder at the Vicarage':'The Murder at the Vicarage: A Collector’s Edition',
    "The Boy They Wouldn't Name":"The Boy They Wouldn't Name",
    'A Christmas Carol':'A Christmas Carol',
    'Trion':'Trion: A New Genesis',
    'The Coming Race':'The Coming Race: Edward Bulwer-Lytton’s Classic',
    'The Blood That Binds':'The Blood That Binds',
    'Darkness and Dawn':'Darkness & Dawn: Modern English 2025 Edition',
    'Sex with Aliens':'Sex with Aliens: twenty-four REALLY close encounters',
    'Isan Bedtime Stories for Children':'Isan Bedtime Stories for Children'
  };

  const searchTitle=kdpSearchTitles[title]||title;
  const query=[searchTitle,author].filter(Boolean).join(' ');
  const confirmed=Array.from(document.querySelectorAll('main .actions a[href]')).find(a=>/https:\/\/www\.amazon\.(?:com|co\.uk)\/dp\//.test(a.href)&&!/paperback|hardback/i.test(a.textContent))||Array.from(document.querySelectorAll('main .actions a[href]')).find(a=>/https:\/\/www\.amazon\.(?:com|co\.uk)\/dp\//.test(a.href));
  const amazonUrl=confirmed?.href||verifiedAmazon[title]||('https://www.amazon.co.uk/s?k='+encodeURIComponent(query)+'&i=stripbooks');

  let actions=document.querySelector('main .actions');
  if(!actions){
    actions=document.createElement('div');
    actions.className='actions';
    const detail=document.querySelector('main .detail > div:last-child')||document.querySelector('main');
    detail.appendChild(actions);
  }

  const audioOnly=['/books/star-maker/','/books/picture-of-dorian-gray/'];
  const comingSoon=/coming soon|in development|in production|release details pending|not yet available/i.test(document.querySelector('main .kicker')?.textContent||'');
  if(!actions.querySelector('[data-amazon-buy]')&&!confirmed&&!comingSoon&&!audioOnly.includes(path)&&!['/books/treasure-island/','/books/trion-ascension/'].includes(path)){
    const buy=document.createElement('a');
    buy.className='btn primary';
    buy.href=amazonUrl;
    buy.target='_blank';
    buy.rel='noopener noreferrer';
    buy.dataset.amazonBuy='';
    buy.textContent=verifiedAmazon[title]?'Buy on Amazon':'Find on Amazon';
    buy.setAttribute('aria-label','Buy '+title+' on Amazon UK');
    actions.prepend(buy);

    const note=document.createElement('div');
    note.className='fine';
    note.style.marginTop='10px';
    note.textContent='Amazon availability and formats may vary by country.';
    actions.insertAdjacentElement('afterend',note);
  }

  const cover=document.querySelector('main .detail-cover');
  if(cover && !comingSoon&&!audioOnly.includes(path)&&!cover.closest('[data-amazon-cover]')&&!['/books/treasure-island/','/books/trion-ascension/'].includes(path)){
    const coverLink=document.createElement('a');
    coverLink.href=actions.querySelector('[data-amazon-buy]')?.href||amazonUrl;
    coverLink.target='_blank';
    coverLink.rel='noopener noreferrer';
    coverLink.dataset.amazonCover='';
    coverLink.title='Buy '+title+' on Amazon UK';
    cover.parentNode.insertBefore(coverLink,cover);
    coverLink.appendChild(cover);
  }
})();

/* Keep Last Road visible in the shared navigation on every Copy Real page. */
(function addLastRoadNav(){
  const nav=document.querySelector('.site-header .nav-links');
  if(!nav||[...nav.querySelectorAll('a[href]')].some(a=>new URL(a.href,location.href).pathname.replace(/\/+$/,'/')==='/last-road/')||nav.querySelector('a[href="./"]')) return;
  const link=document.createElement('a');
  link.href='/last-road/';
  link.textContent='Last Road';
  if(location.pathname.startsWith('/last-road/')){
    link.classList.add('active');
    link.setAttribute('aria-current','page');
  }
  const series=nav.querySelector('a[href$="series/"]');
  if(series) series.insertAdjacentElement('afterend',link);
  else nav.append(link);
})();

/* The Boy They Wouldn't Name — replace the temporary Copy Real Audio
   placeholder with the finished rebranded cover on catalogue and detail pages. */
(function refreshBoyAudiobookCover(){
  const coverUrl='/assets/covers/audio/copyreal-boy-they-wouldnt-name.jpg?v=20261230-audio3000';
  document.querySelectorAll('a[href$="the-boy-they-wouldnt-name/"]').forEach(link=>{
    const card=link.closest('.audio-product-card');
    const img=link.querySelector('img');
    if(img){
      img.src=coverUrl;
      img.alt="The Boy They Wouldn't Name audiobook cover";
    }
    const frame=link.querySelector('.cover-frame');
    if(frame) frame.classList.remove('brand-placeholder');
    const tag=card?.querySelector('.tag');
    if(tag&&/cover refresh pending/i.test(tag.textContent)) tag.textContent='Pure Narration';
  });

  const path=window.location.pathname.replace(/\/+$/,'/');
  if(path==='/audio/the-boy-they-wouldnt-name/'){
    const img=document.querySelector('.detail-cover');
    if(img){
      img.src=coverUrl;
      img.alt="The Boy They Wouldn't Name audiobook cover";
    }
    const copy=document.querySelector('.detail-copy');
    if(copy&&/cover is being refreshed/i.test(copy.textContent)){
      copy.textContent='The true story of Crimea Butler-Downton, presented in his own voice as an unabridged Pure Narration edition from Copy Real Audio.';
    }
  }
})();

/* The King's Road — released September 2026. Keep the live catalogue and
   author index aligned with the current KDP release while the original
   rectangular cover master is archived separately. */
(function addKingsRoadRelease(){
  const coverUrl='https://m.media-amazon.com/images/I/71fdQnnoIBL.jpg';
  const path=window.location.pathname.replace(/\/+$/,'/');

  if(path==='/books/'){
    const grid=document.querySelector('.catalogue-grid');
    if(grid&&!grid.querySelector('a[href="kings-road/"]')){
      const card=document.createElement('a');
      card.className='book-card';
      card.dataset.category='fiction historical military';
      card.href='kings-road/';
      card.innerHTML='<div class="cover-frame portrait"><img alt="The King\'s Road cover" loading="lazy" src="'+coverUrl+'"/></div><h3>The King\'s Road</h3><div class="author">William J. Dyson</div><div class="tag">Historical fiction / English Civil War</div>';
      grid.prepend(card);
    }
    const count=document.querySelector('.catalogue-count strong');
    if(count&&Number(count.textContent.trim())<42) count.textContent='42';
  }

  if(path==='/authors/'){
    const list=document.querySelector('.author-list');
    if(list&&![...list.querySelectorAll('h2')].some(h=>h.textContent.trim()==='William J. Dyson')){
      const panel=document.createElement('div');
      panel.className='author-panel';
      panel.innerHTML='<div><div class="kicker gold">Historical fiction</div><h2>William J. Dyson</h2><p>Author of <em>The King\'s Road</em>, a grounded English Civil War novel shaped by decades of research and re-enactment experience.</p><a class="text-link" href="../books/kings-road/">View title →</a></div><div class="mini-covers"><img alt="The King\'s Road" src="'+coverUrl+'"/></div>';
      const heritage=[...list.querySelectorAll('.author-panel')].find(p=>p.querySelector('h2')?.textContent.trim()==='Heritage Authors');
      if(heritage) list.insertBefore(panel,heritage); else list.appendChild(panel);
    }
  }
})();

/* Verified Amazon edition links on the Books catalogue; no guessed product IDs. */
(function(){
  if(location.pathname!=="/books/"&&location.pathname!=="/books")return;
  const urls={"trion":"https://www.amazon.com/dp/B0HQ1BP8QN","strategic-intuition":"https://www.amazon.com/dp/B0HSYFWYZH","sex-with-robots":"https://www.amazon.com/dp/B0HX48F45J","sex-with-aliens":"https://www.amazon.com/dp/B0HFFR82QY","mysterious-island":"https://www.amazon.com/dp/B0HX5N8RV8","kings-road":"https://www.amazon.co.uk/dp/B0HHZ8N3HJ","invisible-man":"https://www.amazon.com/dp/B0HWQ9VFM6","futility":"https://www.amazon.com/dp/B0HTKHHJKR","darkness-and-dawn":"https://www.amazon.com/dp/B0F26XNVBB","darkness-and-dawn-book-2":"https://www.amazon.com/dp/B0HWXJT2C4"};
  document.querySelectorAll(".catalogue-grid .book-card").forEach(el=>{
    let card=el;const a=el.matches("a[href]")?el:el.querySelector("a[href]");if(!a)return;
    const slug=new URL(a.href,location.href).pathname.split("/").filter(Boolean).at(-1);
    if(!Object.hasOwn(urls,slug))return;
    if(el===a){
      card=document.createElement("article");
      for(const attr of Array.from(a.attributes)){
        if(attr.name==="class"||attr.name==="style"||attr.name.startsWith("data-")){card.setAttribute(attr.name,attr.value);if(attr.name.startsWith("data-"))a.removeAttribute(attr.name);}
      }
      a.before(card);card.append(a);a.classList.remove("book-card");a.classList.add("book-preview-main");
    }
    const options=card.querySelector(".retail-choices")||document.createElement("div");options.className="retail-choices";
    const buy=document.createElement("a");buy.href=urls[slug];buy.target="_blank";buy.rel="noopener noreferrer";buy.textContent="Amazon edition ↗";options.append(buy);if(!options.parentNode)card.append(options);
  });
})();

/* Publisher-direct digital storefront — server-controlled availability. */
(function(){const s=document.createElement('script');s.src='/assets/direct-storefront.js?v=20261230-format-split';s.defer=true;document.head.appendChild(s);})();

/* Keep shared navigation and footer branding consistent across the audiobook section. */
(function applyCopyRealIdentity(){
  const audio=/^\/audio(?:\/|$)/.test(window.location.pathname);
  if(audio) document.body.classList.add('audio-page');
  const name=audio?'Copy Real Audio':'Copy Real Publishing';
  const logo=audio?'/assets/audio-brand/copy-real-audio-logo.png?v=20261211':'/assets/copyreal-logo.png?v=20261211';
  document.querySelectorAll('.brand img,.footer-brand img').forEach(img=>{img.src=logo;img.alt=name;});
  document.querySelectorAll('link[rel="icon"]').forEach(link=>{link.href='/assets/favicon.png?v=20261211';});
})();

/* Load only on actual audiobook pages. */
(function(){if(!/^\/(audio)(?:\/|$)/.test(location.pathname))return;const s=document.createElement('script');s.src='/assets/audio-samples.js?v=20270101-treasure-island';s.defer=true;document.head.append(s);})();

/* Combine title/author search with current Books category, including dynamically added cards. */
(function(){const q=document.querySelector('[data-book-query]'),count=document.querySelector('[data-book-count]');if(!q||!count)return;const filters=[...document.querySelectorAll('[data-filter]')];const norm=x=>String(x||'').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'');function apply(){const cards=[...document.querySelectorAll('.catalogue-grid .book-card')];const f=filters.find(x=>x.classList.contains('active'))?.dataset.filter||'all';let n=0;const words=norm(q.value).trim().split(/\s+/).filter(Boolean);for(const card of cards){const ok=(f==='all'||(card.dataset.category||'').split(/\s+/).includes(f))&&words.every(w=>norm(card.textContent+' '+card.dataset.category).includes(w));card.style.display=ok?'block':'none';if(ok)n++;}count.textContent=n;}q.addEventListener('input',apply);filters.forEach(b=>b.addEventListener('click',apply));apply();})();
