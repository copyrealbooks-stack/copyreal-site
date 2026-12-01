#!/usr/bin/env node
// Core Copy Real site smoke tests. Offline, no third-party packages or account data.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
const root=path.resolve(import.meta.dirname,'..');
const core=[
'index.html','studio/index.html','studio/writers-block/index.html',
'studio/prose-audit/index.html','studio/ai-draft-editing/index.html',
'studio/review/index.html','publish/index.html','contact/index.html',
'toolbox/index.html','toolbox/kdp/index.html',
'toolbox/kdp/cover-builder/index.html',
'toolbox/kdp/rejection-decoder/index.html',
'toolbox/calculator/index.html','toolbox/adsense/index.html',
'toolbox/review/index.html','privacy/index.html','services/terms/index.html',
'services/kdp-upload-rescue/index.html','services/audiobook-production/index.html',
'author-services/index.html','ghostwriter/index.html'
];
const seoRoutes=["ghostwriter/life-story/","ghostwriter/unfinished-book/","ghostwriter/notes-to-book/","ghostwriter/love-story/","services/audiobook-production/own-voice/","services/audiobook-production/affordable-ai/"];
core.push(...seoRoutes.map(route=>route+'index.html'));
const bad=[];
function fail(message){bad.push(message);console.error('FAIL:',message)}
function fileExists(p){return fs.existsSync(path.resolve(root,p))&&fs.statSync(path.resolve(root,p)).isFile()}
function localTarget(from,href){
 if(!href||/^(?:#|mailto:|tel:|data:|javascript:)/i.test(href))return null;
 let target=href;
 if(/^https?:\/\//i.test(target)){
  try{const u=new URL(target);if(u.hostname!=='copyreal.com'&&u.hostname!=='www.copyreal.com')return null;target=u.pathname}
  catch{return null}
 }
 const cleaned=target.split(/[?#]/)[0];
 if(!cleaned||cleaned==='#')return null;
 if(cleaned.includes("'+"))return null; // dynamic JS string, not a static link
 let abs=cleaned.startsWith('/')?path.resolve(root,'.'+cleaned):path.resolve(root,path.dirname(from),cleaned);
 if(cleaned.endsWith('/'))abs=path.join(abs,'index.html');
 if(!abs.startsWith(root+path.sep)&&abs!==root){fail(from+': suspicious path escaping site root: '+href);return null}
 return abs;
}
for(const p of core){
 if(!fileExists(p)){fail('Missing core page: '+p);continue}
 const html=fs.readFileSync(path.join(root,p),'utf8');
 if(!/<title>[^<]+<\/title>/i.test(html))fail('Missing HTML title: '+p);
 if(!/name="description"/i.test(html)&&p!=='index.html')fail('Missing meta description: '+p);
 if(!/<\/html>/i.test(html))fail('HTML closing tag missing: '+p);
 for(const hit of html.matchAll(/\b(?:href|src)="([^"]+)"/g)){
  const dest=localTarget(p,hit[1]);
  if(dest&&!fs.existsSync(dest))fail(p+': missing local destination '+hit[1]);
 }
 for(const hit of html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/gi)){
  const attrs=hit[1]||'',body=hit[2].trim();if(!body)continue;
  if(/type=["']application\/ld\+json["']/i.test(attrs)){
   try{const json=JSON.parse(body);if(json['@context']!=='https://schema.org')fail(p+': unexpected JSON-LD context')}
   catch(e){fail(p+': invalid JSON-LD: '+e.message)}
  }else{
   try{new vm.Script(body,{filename:p})}catch(e){fail(p+': embedded JavaScript failed parse: '+e.message)}
  }
 }
 if(/NOT YET ACCEPTING PAYMENTS/.test(html)&&p==='toolbox/review/index.html')fail('Stale payment-preview copy');
}
const sitemap=path.join(root,'sitemap.xml');
if(!fs.existsSync(sitemap))fail('Missing sitemap.xml');
else{
 const xml=fs.readFileSync(sitemap,'utf8');
 for(const match of xml.matchAll(/<loc>([^<]+)<\/loc>/g)){
  const target=localTarget('index.html',match[1]);if(target&&!fs.existsSync(target))fail('Sitemap target missing: '+match[1])
 }
}
const seoSitemap=fs.existsSync(sitemap)?fs.readFileSync(sitemap,'utf8'):'';
for(const route of seoRoutes){
 const file=route+'index.html',url='https://copyreal.com/'+route;
 if(!seoSitemap.includes('<loc>'+url+'</loc>'))fail('SEO route missing from sitemap: '+route);
 if(!fileExists(file))continue;
 const html=fs.readFileSync(path.join(root,file),'utf8');
 if(!html.includes('rel="canonical" href="'+url+'"'))fail('Incorrect canonical URL: '+route);
 if(!html.includes('application/ld+json'))fail('Missing structured data: '+route);
 if(!html.includes('#enquiry"')&&!html.includes('#production-enquiry"'))fail('Missing enquiry link: '+route);
 const hub=route.startsWith('ghostwriter/')?'ghostwriter/index.html':'services/audiobook-production/index.html';
 const child=route.slice(0,-1).split('/').at(-1)+'/';
 if(!fs.readFileSync(path.join(root,hub),'utf8').includes('href="'+child+'"'))fail('SEO route not linked by parent service: '+route);
}
const sitemapUrls=[...seoSitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);
if(new Set(sitemapUrls).size!==sitemapUrls.length)fail('Duplicate sitemap URLs');
const links=[
['$7.99 USD title pack','https://buy.stripe.com/bJe9AVfpa61advCdv8aIM02'],
['$9.99 USD audio review','https://buy.stripe.com/4gMaEZfpafBKajq1MqaIM03']
];
const serviceHub=fs.readFileSync(path.join(root,'author-services/index.html'),'utf8');
const audioReview=fs.readFileSync(path.join(root,'toolbox/review/index.html'),'utf8');
for(const [name,url] of links)if(!(name.includes('title pack')?serviceHub:audioReview).includes(url))fail('Checkout link missing: '+name);

const requiredFunnels=[
 ['services/kdp-upload-rescue/index.html','https://buy.stripe.com/4gM3cx2Co3T263a2QuaIM04','KDP diagnostic checkout'],
 ['toolbox/index.html','https://buy.stripe.com/28E8wR3GsexGfDK9eSaIM05','Coffee support checkout'],
 ['toolbox/index.html','https://buy.stripe.com/28EcN71yk0GQgHO2QuaIM0b','Optional tool bundle checkout'],
 ['index.html','author-services/','Homepage to author services'],
 ['index.html','ghostwriter/','Homepage to ghostwriting'],
 ['author-services/index.html','../ghostwriter/','Author services to ghostwriting'],
 ['author-services/index.html','services/kdp-upload-rescue/','Author services to KDP help'],
 ['toolbox/calculator/index.html','https://copyreal.com/toolbox/review/','Audiobook calculator to review'],
 ['toolbox/kdp/rejection-decoder/index.html','https://copyreal.com/services/kdp-upload-rescue/','Decoder to paid repair'],
 ['studio/index.html','https://copyreal.com/services/audiobook-production/','Studio to audio service'],
 ['services/audiobook-production/index.html','https://buy.stripe.com/4gMaEZfpafBKajq1MqaIM03','Audio landing to checkout'],
 ['services/kdp-upload-rescue/index.html','copyrealbooks@gmail.com','KDP landing to enquiries']
];
for(const [file,required,description] of requiredFunnels){
 if(!fs.readFileSync(path.join(root,file),'utf8').includes(required))fail('Broken acquisition funnel: '+description);
}
console.log('Checked '+core.length+' core pages, HTML script syntax, static links, sitemap and payment link presence.');
if(bad.length){console.error(bad.length+' error(s).');process.exit(1)}
console.log('PASS: no static site errors detected. This does not validate public deployment, checkout payment completion or print-production quality.');
