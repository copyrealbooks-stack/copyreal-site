// Cloudflare Pages function. Configure RESEND_API_KEY and GHOSTWRITER_FROM in the Pages project.
const reply=(ok,message,status=200)=>new Response(JSON.stringify({ok,message}),{status,headers:{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store","X-Content-Type-Options":"nosniff"}});
export async function onRequestPost({request,env}){
 const origin=request.headers.get("Origin");if(origin!==new URL(request.url).origin)return reply(false,"Invalid origin.",403);
 const len=Number(request.headers.get("Content-Length")||0);if(len>16384)return reply(false,"Enquiry is too long.",413);
 if(!env.RESEND_API_KEY||!env.GHOSTWRITER_FROM)return reply(false,"Enquiry service not yet configured.",503);
 let f;try{f=await request.formData()}catch{return reply(false,"Invalid enquiry.",400)}
 const get=(k,n)=>{const v=f.get(k);return typeof v==="string"?v.trim().slice(0,n):""};
 if(get("website",100))return reply(false,"Invalid enquiry.",400);
 const name=get("name",100),email=get("email",254);
 if(!name||!/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(email)||f.get("consent")!=="yes")return reply(false,"Name, email and contact permission are required.",400);
 const audio=get("service",30)==="audiobook";
 const publishing=get("service",30)==="publishing";
 const subject=audio?"New Copy Real Audio production enquiry":publishing?"New Copy Real book publishing enquiry":"New private ghostwriting enquiry";
 const text=audio?[subject,"Name: "+name,"Reply email: "+email,"Book title: "+(get("title",150)||"Not supplied"),"Word count: "+(get("words",20)||"Not supplied"),"Language: "+(get("language",80)||"Not supplied"),"Narration preference: "+(get("kind",150)||"Not selected"),"Intended use: "+(get("distribution",150)||"Not selected"),"Manuscript status: "+(get("manuscript",150)||"Not supplied"),"Additional information: "+(get("summary",1000)||"Not supplied"),"Permission to reply: yes","Initial enquiry only; no commission or voice model consent."].join("\n\n"):publishing?[subject,"Name: "+name,"Reply email: "+email,"Working title: "+(get("title",150)||"Not supplied"),"Book category: "+(get("kind",150)||"Not supplied"),"Word count: "+(get("words",20)||"Not supplied"),"Manuscript status: "+(get("manuscript",150)||"Not supplied"),"Requested services: "+(f.getAll("services").filter(v=>typeof v==="string").slice(0,12).map(v=>v.slice(0,80)).join(", ")||"Not selected"),"Book description: "+(get("summary",1000)||"Not supplied"),"Permission to reply: yes","Initial enquiry only; no commission."].join("\n\n"):["New Copy Real ghostwriting enquiry","Preferred name: "+name,"Reply email: "+email,"Type of book: "+(get("kind",150)||"Not sure"),"Idea: "+(get("summary",1000)||"Not supplied"),"Preferred communication: "+(get("method",150)||"Not supplied"),"Package interest: "+(get("package",150)||"Not selected"),"Permission to reply: yes","This is an enquiry only, not an application or commission."].join("\n\n");
 try{
 const res=await fetch("https://api.resend.com/emails",{method:"POST",headers:{Authorization:"Bearer "+env.RESEND_API_KEY,"Content-Type":"application/json"},body:JSON.stringify({from:env.GHOSTWRITER_FROM,to:["copyrealbooks@gmail.com"],reply_to:email,subject,text})});
 if(!res.ok)return reply(false,"Delivery service unavailable.",502);
 return reply(true,"Accepted for delivery.");
 }catch{return reply(false,"Delivery service unavailable.",502)}
}
export function onRequestGet(){return reply(false,"Use the ghostwriting enquiry form.",405)}
