/*
 * Copy Real direct-download catalogue.
 * Prices are in US cents; Stripe and Cloudflare R2 are the only payment/file backends.
 * This file is authoritative for checkout prices. Never trust amounts from the browser.
 * A listed price does NOT mean a file is on sale: file, tax, territory and Stripe
 * activation checks are performed before Checkout can be launched.
 */
const PRICE = Object.freeze({
  educational: 99,
  publicDomain: 99,
  publicDomainIllustrated: 199,
  olderShortOriginal: 99,
  original: 199,
  substantialRecentOriginal: 299,
  digitalVoice: 399,
  pureNarration: 499,
  cinematic: 699,
  premiumAudio: 899
});

/*
 * These are WEBSITE EDITION CATEGORIES, not claims of worldwide copyright.
 * Public-domain and third-party-rights editions remain withheld from checkout
 * until a territorial rights clearance is explicitly entered below.
 */
const BOOKS = Object.freeze({
  "1984":                  {title:"Nineteen Eighty-Four", cents:199, rights:"review"},
  "42":                    {title:"42", cents:199, rights:"owned"},
  "actors-companion-2":    {title:"An Actor's Monologue Bible, Vol. 2", cents:99, rights:"owned"},
  "actors-companion-3":    {title:"Actors Companion, Vol. 3", cents:99, rights:"owned"},
  "actors-survival-guide": {title:"An Actor's Survival Guide", cents:99, rights:"owned"},
  "blood-that-binds":      {title:"The Blood That Binds", cents:199, rights:"owned"},
  "boy-they-wouldnt-name": {title:"The Boy They Wouldn't Name", cents:199, rights:"review"},
  "christmas-carol":       {title:"A Christmas Carol — Illustrated", cents:199, rights:"review"},
  "coming-race":           {title:"The Coming Race", cents:99, rights:"review"},
  "conditions":            {title:"Conditions", cents:199, rights:"owned"},
  "darkness-and-dawn":     {title:"Darkness & Dawn — Modern English Edition", cents:199, rights:"review"},
  "dead-famous":           {title:"Dead Famous", cents:199, rights:"owned"},
  "donny":                 {title:"Donny", cents:99, rights:"owned"},
  "flipside":              {title:"Flipside", cents:199, rights:"owned"},
  "frankenstein":          {title:"Frankenstein — Illustrated", cents:199, rights:"review"},
  "free-party":            {title:"Free Party", cents:199, rights:"owned"},
  "glitch":                {title:"Glitch", cents:199, rights:"owned"},
  "hooked":                {title:"Hooked", cents:199, rights:"owned"},
  "isan-bedtime-stories":  {title:"Isan Bedtime Stories for Children", cents:199, rights:"owned"},
  "its-only-me":           {title:"It's Only Me", cents:199, rights:"owned"},
  "last-exodus":           {title:"The Last Exodus", cents:199, rights:"owned"},
  "last-road-stroud":      {title:"Last Road to Stroud", cents:199, rights:"owned"},
  "lovelock-manor":        {title:"The Secret of Lovelock Manor", cents:199, rights:"owned"},
  "made-for-me":           {title:"Made for Me", cents:199, rights:"owned"},
  "monaloy":               {title:"Monaloy", cents:199, rights:"owned"},
  "murder-at-vicarage":    {title:"The Murder at the Vicarage", cents:99, rights:"review"},
  "nice-knowing-you":      {title:"Nice Knowing You", cents:199, rights:"owned"},
  "project-2025":          {title:"Project 2025", cents:99, rights:"owned"},
  "psychic-service":       {title:"His Majesty's Psychic Service", cents:199, rights:"owned"},
  "redacted-volume-i":     {title:"[REDACTED] — Volume I", cents:199, rights:"owned"},
  "redacted-volume-ii":    {title:"[REDACTED] — Volume II", cents:199, rights:"owned"},
  "sex-with-aliens":       {title:"Sex with Aliens", cents:299, rights:"owned"},
  "sleepless-man":         {title:"The Sleepless Man", cents:299, rights:"owned"},
  "sugar-dragon":          {title:"Sugar Dragon", cents:199, rights:"owned"},
  "time-machine":          {title:"The Time Machine — Illustrated", cents:199, rights:"review"},
  "trace":                 {title:"TRACE", cents:199, rights:"owned"},
  "trion":                 {title:"Trion: A New Genesis", cents:199, rights:"owned"},
  "trion-ascension":       {title:"Trion: Ascension", cents:299, rights:"owned"},
  "uncanny-valley":        {title:"Uncanny Valley", cents:199, rights:"owned"},
  "war-of-the-worlds":     {title:"The War of the Worlds — Illustrated", cents:199, rights:"review"},
  "what-is-happening-now": {title:"What Is Happening Now? — 2026 Edition", cents:99, rights:"owned"}
});

const AUDIO = Object.freeze({
  "1984":                   {pn:true,cfx:true,rights:"review"},
  "christmas-carol":        {cfx:true,rights:"review"},
  "coming-race":            {pn:true,rights:"review"},
  "frankenstein":           {pn:true,cfx:true,rights:"review"},
  "lion-witch-wardrobe":    {cfx:true,rights:"review"},
  "monaloy":                {pn:true,rights:"owned"},
  "mondaloy":               {pn:true,rights:"owned",book:"monaloy"},
  "murder-at-the-vicarage": {pn:true,rights:"review",book:"murder-at-vicarage"},
  "the-boy-they-wouldnt-name":{pn:true,rights:"review",book:"boy-they-wouldnt-name"},
  "the-coming-race":        {pn:true,rights:"review",book:"coming-race"},
  "time-machine":           {pn:true,cfx:true,rights:"review"},
  "war-of-the-worlds":      {pn:true,cfx:true,rights:"review"},
  "what-is-happening-now":  {digital:true,rights:"owned"}
});

function paidFile(key,name,type){
  return {key,name,type};
}
function editionsFor(slug,kind){
  const b=BOOKS[slug];
  const a=AUDIO[slug];
  if(!b && !a) return [];
  const title=b?.title || BOOKS[a?.book]?.title || slug.replace(/-/g," ");
  const rights=b?.rights || a?.rights || "review";
  const out=[];
  if(b){
    out.push({sku:"epub:"+slug,slug,kind:"epub",label:"EPUB download",title,amount:b.cents,rights,
      files:[paidFile("epub/"+slug+".epub",slug+".epub","application/epub+zip")]});
  }
  if(a){
    const audioBook=AUDIO[slug];
    const audioRights=audioBook.rights;
    const modes=[["digital","Digital-voice audiobook",PRICE.digitalVoice],
                 ["pn","Pure Narration audiobook",PRICE.pureNarration],
                 ["cfx","Cinematic audiobook",PRICE.cinematic]];
    for(const [mode,label,amount] of modes){
      if(!a[mode])continue;
      const audioSlug=slug;
      const file=paidFile("audio/"+audioSlug+"-"+mode+".zip",audioSlug+"-"+mode+".zip","application/zip");
      const sku="audio:"+slug+":"+mode;
      out.push({sku,slug,kind:"audio",label,title,amount,rights:audioRights,files:[file]});
      const epubSlug=a.book||slug;
      const ebook=BOOKS[epubSlug];
      if(ebook){
        const combined=ebook.cents+amount;
        // A bundle always undercuts purchasing both files separately.
        const bundleCap=(mode==="cfx"?799:mode==="pn"?699:599);
        const bundleAmount=Math.min(combined-99,bundleCap);
        const bookFile=paidFile("epub/"+epubSlug+".epub",epubSlug+".epub","application/epub+zip");
        out.push({sku:"bundle:"+slug+":"+mode,slug,kind:"bundle",label:"EPUB + "+label,title,
          amount:bundleAmount,rights:ebook.rights==="owned"&&audioRights==="owned"?"owned":"review",
          files:[bookFile,file]});
      }
    }
  }
  return kind==="book"?out.filter(e=>e.kind==="epub"||e.kind==="bundle"||e.kind==="audio"):
         kind==="audio"?out.filter(e=>e.kind==="audio"||e.kind==="bundle"||e.kind==="epub"):out;
}
function findSku(sku){
  if(typeof sku!=="string"||sku.length>140)return null;
  const sections=sku.split(":");
  const kind=sections[0],slug=sections[1];
  if(!slug||!/^[a-z0-9-]+$/.test(slug))return null;
  const o=editionsFor(slug).find(x=>x.sku===sku);
  return o||null;
}
function canSellTerritorially(offer,request,env){
  if(offer.rights==="owned")return true;
  // No guessed public-domain territories. A separate reviewed allowlist is required.
  const country=request.cf?.country || "";
  let approvedBySku;
  try{approvedBySku=JSON.parse(String(env.STORE_RIGHTS_BY_SKU_JSON||"{}"));}catch{return false;}
  const allowed=approvedBySku?.[offer.sku];
  return Boolean(country)&&Array.isArray(allowed)&&allowed.includes(country)&&
    String(env.STORE_RIGHTS_APPROVED||"")==="yes";
}
function storeConfigured(env){
  return env.STORE_SALES_ENABLED==="yes" &&
    env.STORE_TAX_CONFIRMED==="yes" &&
    typeof env.STRIPE_SECRET_KEY==="string" &&
    env.STRIPE_SECRET_KEY.startsWith("sk_live_") &&
    Boolean(env.STORE_FILES&&env.STORE_FILES.head&&env.STORE_FILES.get);
}
async function ready(offer,request,env){
  if(!canSellTerritorially(offer,request,env)||!storeConfigured(env))return false;
  try{
    for(const file of offer.files)if(!(await env.STORE_FILES.head(file.key)))return false;
    return true;
  }catch{return false;}
}
function json(data,status=200){
  return new Response(JSON.stringify(data),{status,headers:{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store","X-Content-Type-Options":"nosniff"}});
}
async function stripeGet(env,path){
  return fetch("https://api.stripe.com/v1/"+path,{headers:{Authorization:"Bearer "+env.STRIPE_SECRET_KEY}});
}
async function paidOrder(sessionId,env){
  if(!env.STRIPE_SECRET_KEY?.startsWith("sk_live_")||!env.STORE_FILES?.get||!/^cs_live_[A-Za-z0-9]+$/.test(sessionId||""))return null;
  const response=await stripeGet(env,"checkout/sessions/"+encodeURIComponent(sessionId));
  if(!response.ok)return null;
  const session=await response.json();
  const offer=findSku(session.metadata?.sku);
  if(!offer||session.payment_status!=="paid"||session.status!=="complete"||
      session.currency!=="usd"||session.amount_subtotal!==offer.amount)return null;
  // Access is maintained for 30 days; manual reissue remains available via Copy Real.
  if(typeof session.created!=="number"||Date.now()/1000-session.created>30*86400)return null;
  return {session,offer};
}
export {PRICE,BOOKS,AUDIO,editionsFor,findSku,ready,json,paidOrder,storeConfigured};