/*
 * Copy Real storefront display.
 * Checkout buttons are enabled ONLY when the server confirms: live Stripe
 * credentials, tax readiness, territory clearance, and a private R2 file.
 */
(function(){
  const request=async(url,options={})=>{const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),12000);try{return await fetch(url,{...options,signal:controller.signal});}finally{clearTimeout(timer);}};
  const path=window.location.pathname.replace(/\/+$/,"/");
  const bookMatch=path.match(/^\/books\/([a-z0-9-]+)\/$/);
  const audioMatch=path.match(/^\/audio\/([a-z0-9-]+)\/$/);
  const isBook=Boolean(bookMatch),isAudio=Boolean(audioMatch);
  const isCatalogue=(path==="/books/"||path==="/audio/");
  const nav=document.querySelector(".nav-links");
  if(nav&&!Array.from(nav.querySelectorAll("a")).some(a=>a.getAttribute("href")==="/store/")){
    const a=document.createElement("a");a.href="/store/";a.textContent="Digital Store";
    const about=Array.from(nav.querySelectorAll("a")).find(a=>/about/i.test(a.textContent));
    nav.insertBefore(a,about||null);
  }
  if(path==="/"){
    const actions=document.querySelector("main .hero .actions");
    if(actions&&!actions.querySelector('a[href="/store/"]')){
      const a=document.createElement("a");a.href="/store/";a.className="btn";
      a.textContent="Buy digital editions";actions.appendChild(a);
    }
  }

  const css=document.createElement("style");
  css.textContent=[
    ".direct-store-panel{margin:25px 0 15px;border:1px solid #6c5a36;border-radius:8px;padding:20px;background:linear-gradient(135deg,#171815,#101211);color:#e7e0d4}",
    ".direct-store-panel h2{font-size:1.38rem;margin:5px 0 9px;color:#fff0d5}",
    ".direct-store-panel p{color:#c6c0b4;line-height:1.55;margin:6px 0 14px}",
    ".direct-store-kicker{color:#d4ad65;font-size:.76rem;letter-spacing:.11em;text-transform:uppercase;font-weight:700}",
    ".direct-store-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:10px;margin:15px 0}",
    ".direct-store-offer{border:1px solid #403c31;background:#10110f;border-radius:6px;padding:14px;display:flex;flex-direction:column;gap:9px}",
    ".direct-store-name{font-size:.95rem;line-height:1.45;font-weight:600}",
    ".direct-store-price{font-size:1.65rem;color:#f1ce8d;font-weight:700;font-variant-numeric:tabular-nums}",
    ".direct-store-action{border:1px solid #ba914e;background:#c19a5e;color:#151410;border-radius:4px;cursor:pointer;font-weight:700;padding:10px 12px;font:inherit}",
    ".direct-store-action:disabled{border-color:#55504a;background:#2c2b27;color:#c3bfb7;cursor:default}",
    ".direct-store-note{font-size:.79rem;color:#bbb3a7;line-height:1.5}",
    ".direct-store-banner{margin:17px 0 0;padding:12px 16px;border-left:3px solid #b99754;background:#171713;color:#e3d7c0}",
    ".direct-store-banner strong{color:#f2d39b}"
  ].join("\n");
  document.head.appendChild(css);

  function noteBanner(){
    const target=path==="/books/"?document.querySelector("main .page-hero .container"):
      path==="/audio/"?document.querySelector("main .page-hero .container"):
      path==="/"?document.querySelector("main .hero > div:first-child"):null;
    if(!target||target.querySelector(".direct-store-banner"))return;
    const box=document.createElement("div");
    box.className="direct-store-banner";
    box.innerHTML="<strong>Buy directly from Copy Real.</strong> "+(path==="/books/"?"EPUB editions from US$0.99.":path==="/audio/"?"Audiobooks from US$3.99.":"EPUBs from US$0.99 and audiobooks from US$3.99.")+" Download when the edition is available.";
    target.appendChild(box);
  }
  if(isCatalogue||path==="/")noteBanner();

  if(isCatalogue){
    request("/api/direct-store?catalogue=all",{credentials:"same-origin",cache:"no-store"})
      .then(r=>{if(!r.ok)throw Error("Store catalogue unavailable");return r.json();})
      .then(data=>{
        const books=path==="/books/";const rows=books?data.books:data.audio;
        if(!Array.isArray(rows))return;
        const bySlug=new Map(rows.map(x=>[x.slug,x]));
        document.querySelectorAll(books?".catalogue-grid .book-card":".audio-product-card").forEach(card=>{
          const a=card.matches("a[href]")?card:card.querySelector("a[href]");
          if(!a)return;const slug=new URL(a.href,location.href).pathname.split("/").filter(Boolean).at(-1);
          const row=bySlug.get(slug);if(!row||!Number.isInteger(row.price))return;
          const note=document.createElement("span");note.className="direct-store-note";note.style.display="block";
          note.textContent="Copy Real direct · from US$"+(row.price/100).toFixed(2)+" · check availability";
          // Avoid nested links on the older book card anchors.
          if(card.matches("a[href]"))card.append(note);
          else {
            const actions=card.querySelector(".retail-choices")||card;
            const link=document.createElement("a");link.href=row.url;link.textContent="Direct pricing · US$"+(row.price/100).toFixed(2);
            link.setAttribute("aria-label","Check Copy Real direct-price availability for "+row.title);
            actions.append(link);
          }
        });
      }).catch(()=>{});
  }

  if(!isBook&&!isAudio)return;
  const slug=(bookMatch||audioMatch)[1];
  const kind=isAudio?"audio":"book";
  const target=isBook?document.querySelector("main .detail > div:last-child"):
    document.querySelector("main .audio-detail > div:last-child");
  if(!target)return;

  const card=document.createElement("section");
  card.className="direct-store-panel";
  card.setAttribute("aria-label","Direct digital edition prices");
  const k=document.createElement("div");k.className="direct-store-kicker";k.textContent="Direct from the publisher";
  const h=document.createElement("h2");h.textContent="Own the digital edition";
  const p=document.createElement("p");p.textContent="Publisher-direct prices in US dollars. "+(isBook?"EPUB files":"Audiobook files")+" are yours to keep after purchase, without a subscription.";
  const grid=document.createElement("div");grid.className="direct-store-grid";
  const small=document.createElement("p");small.className="direct-store-note";
  small.textContent="Secure checkout is available only for editions with approved rights and verified delivery files. If direct sales are not available, use the retailer options on this page.";
  card.append(k,h,p,grid,small);
  target.appendChild(card);

  request("/api/direct-store?slug="+encodeURIComponent(slug)+"&kind="+kind,{credentials:"same-origin",cache:"no-store"})
    .then(r=>{if(!r.ok)throw Error("Store API unavailable");return r.json();})
    .then(data=>{
      if(!Array.isArray(data.offers)){card.remove();return;}
      data.offers=data.offers.filter(o=>o.kind===(isBook?"epub":"audio"));
      if(!data.offers.length){card.remove();return;}
      // Prioritise EPUBs on book pages, audio on audiobook pages; bundles always follow.
      const order={epub:isBook?0:2,audio:isAudio?0:1,bundle:3};
      data.offers.sort((a,b)=>(order[a.kind]??4)-(order[b.kind]??4));
      data.offers.forEach(offer=>{
        const item=document.createElement("div");item.className="direct-store-offer";
        const label=document.createElement("div");label.className="direct-store-name";label.textContent=offer.label;
        const cost=document.createElement("div");cost.className="direct-store-price";
        cost.textContent="$"+(offer.amount/100).toFixed(2);
        const btn=document.createElement("button");
        btn.className="direct-store-action";
        btn.type="button";
        if(offer.available){
          btn.textContent="Buy direct & download";
          btn.addEventListener("click",async()=>{
            btn.disabled=true;btn.textContent="Opening secure checkout…";
            try{
              const res=await request("/api/direct-store",{method:"POST",headers:{"Content-Type":"application/json"},
                credentials:"same-origin",body:JSON.stringify({sku:offer.sku,source:kind})});
              const result=await res.json();
              const dest=new URL(result.url||"",window.location.origin);
              if(!res.ok||dest.protocol!=="https:"||
                (dest.hostname!=="checkout.stripe.com"&&!dest.hostname.endsWith(".checkout.stripe.com")))
                throw Error(result.error||"Checkout unavailable.");
              window.location.assign(dest.href);
            }catch(e){
              btn.disabled=false;btn.textContent="Try secure checkout again";
              small.textContent=e.name==="AbortError"?"Checkout timed out before opening. No payment has been taken here; you can try again or use a retailer.":(e.message||"Checkout could not be opened; no payment taken.");
            }
          });
        }else{
          btn.textContent="Direct download unavailable";
          btn.disabled=true;
        }
        item.append(label,cost,btn);grid.appendChild(item);
      });
    })
    .catch(()=>{grid.textContent="Direct checkout is temporarily unavailable. No payment has been taken. Please use the retailer links or contact Copy Real.";});
})();