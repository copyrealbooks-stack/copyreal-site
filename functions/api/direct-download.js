import {paidOrder,json} from "../_shared/direct-catalogue.js";

export async function onRequestGet({request,env}){
  const url=new URL(request.url);
  const sid=url.searchParams.get("session_id")||"";
  const fileParam=url.searchParams.get("file")||"";
  if(!/^\d{1,2}$/.test(fileParam))return json({error:"Invalid file selection."},400);
  let order;
  try{order=await paidOrder(sid,env);}catch{return json({error:"Payment verification unavailable."},503);}
  if(!order)return json({error:"No eligible paid order found; links are valid for 30 days."},403);
  const idx=Number(fileParam),entry=order.offer.files[idx];
  if(!entry)return json({error:"The requested file is not included in this purchase."},403);
  let file;
  try{file=await env.STORE_FILES.get(entry.key);}catch{return json({error:"Download storage is unavailable."},503);}
  if(!file)return json({error:"The edition is temporarily unavailable. Contact Copy Real support."},503);
  const safeName=entry.name.replace(/[^A-Za-z0-9._-]/g,"_");
  const headers=new Headers({
    "Content-Type":entry.type,
    "Content-Disposition":'attachment; filename="'+safeName+'"',
    "Cache-Control":"private, no-store, max-age=0",
    "X-Content-Type-Options":"nosniff",
    "X-Robots-Tag":"noindex, nofollow"
  });
  if(file.size)headers.set("Content-Length",String(file.size));
  return new Response(file.body,{status:200,headers});
}