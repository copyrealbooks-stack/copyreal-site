import {BOOKS,AUDIO,editionsFor,findSku,ready,json,paidOrder} from "../_shared/direct-catalogue.js";

export async function onRequestGet({request,env}){
  const url=new URL(request.url);
  if(url.searchParams.get("catalogue")==="all"){
    const books=Object.entries(BOOKS).map(([slug,b])=>({
      slug,title:b.title,price:b.cents,kind:"epub",
      url:"/books/"+slug+"/"
    }));
    const audio=Object.entries(AUDIO).filter(([slug])=>slug!=="the-coming-race"&&slug!=="monaloy").map(([slug,a])=>({
      slug,title:BOOKS[slug]?.title||BOOKS[a.book]?.title||
        slug.split("-").map(w=>w[0].toUpperCase()+w.slice(1)).join(" "),
      price:a.digital?399:a.pn?499:699,kind:"audio",url:"/audio/"+slug+"/"
    }));
    return json({books,audio,currency:"USD"});
  }
  const sessionId=url.searchParams.get("session_id");
  if(sessionId){
    try{
      const order=await paidOrder(sessionId,env);
      if(!order)return json({paid:false,message:"No paid, valid order was found."},404);
      const {offer}=order;
      return json({paid:true,title:offer.title,sku:offer.sku,amount:offer.amount,currency:"USD",
        downloads:offer.files.map((f,i)=>({name:f.name,url:"/api/direct-download?session_id="+
          encodeURIComponent(sessionId)+"&file="+i})),
        note:"Download access expires 30 days after purchase; contact Copy Real for reissue."});
    }catch{return json({paid:false,message:"Unable to verify the order currently."},503);}
  }
  const slug=url.searchParams.get("slug");
  const kind=url.searchParams.get("kind")==="audio"?"audio":"book";
  if(!slug||!/^[a-z0-9-]{1,90}$/.test(slug))return json({offers:[]});
  const offers=editionsFor(slug,kind);
  const output=await Promise.all(offers.map(async o=>({
    sku:o.sku,kind:o.kind,label:o.label,title:o.title,
    amount:o.amount,currency:"USD",available:await ready(o,request,env)
  })));
  return json({slug,offers:output,notice:"Publisher-direct digital editions. Only ready, rights-cleared files have an enabled checkout."});
}

export async function onRequestPost({request,env}){
  const current=new URL(request.url);
  const origin=request.headers.get("origin");
  if(origin!==current.origin)return json({error:"Origin not permitted."},403);
  if((request.headers.get("content-type")||"").split(";")[0].trim()!=="application/json")
    return json({error:"JSON required."},415);
  if(Number(request.headers.get("content-length")||"0")>4000)
    return json({error:"Request too large."},413);
  let body;
  try{body=await request.json();}catch{return json({error:"Invalid request."},400);}
  const offer=findSku(body?.sku);
  if(!offer)return json({error:"Unrecognised edition."},404);
  if(!(await ready(offer,request,env)))
    return json({error:"This edition is not yet available for secure direct purchase in your location."},409);
  const data=new URLSearchParams();
  data.set("mode","payment");
  data.set("billing_address_collection","required");
  data.set("customer_creation","always");
  data.set("success_url",current.origin+"/store/thanks/?session_id={CHECKOUT_SESSION_ID}");
  const audioSlug=offer.slug==="the-coming-race"?"coming-race":offer.slug==="monaloy"?"mondaloy":offer.slug;
  const bookSlug=AUDIO[offer.slug]?.book|| (offer.slug==="the-coming-race"?"coming-race":offer.slug);
  data.set("cancel_url",current.origin+(body.source==="audio"?"/audio/"+audioSlug:"/books/"+bookSlug)+"/");
  data.set("client_reference_id",offer.sku);
  data.set("metadata[sku]",offer.sku);
  data.set("payment_intent_data[metadata][sku]",offer.sku);
  data.set("line_items[0][quantity]","1");
  data.set("line_items[0][price_data][currency]","usd");
  data.set("line_items[0][price_data][unit_amount]",String(offer.amount));
  data.set("line_items[0][price_data][product_data][name]",offer.title+" — "+offer.label);
  data.set("line_items[0][price_data][product_data][description]","Direct digital download from Copy Real.");
  if(env.STORE_STRIPE_AUTOMATIC_TAX==="yes")data.set("automatic_tax[enabled]","true");
  try{
    const response=await fetch("https://api.stripe.com/v1/checkout/sessions",{
      method:"POST",
      headers:{Authorization:"Bearer "+env.STRIPE_SECRET_KEY,"Content-Type":"application/x-www-form-urlencoded"},
      body:data.toString()
    });
    const result=await response.json();
    if(!response.ok||!result.url)return json({error:"Checkout is unavailable; no payment has been taken."},503);
    return json({url:result.url});
  }catch{return json({error:"Checkout is unavailable; no payment has been taken."},503);}
}