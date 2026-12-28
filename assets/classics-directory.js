(function(){
 const grid=document.querySelector('[data-classics-grid]');if(!grid)return;
 const query=document.querySelector('[data-classics-query]'),format=document.querySelector('[data-classics-format]'),sort=document.querySelector('[data-classics-sort]'),count=document.querySelector('[data-classics-count]'),empty=document.querySelector('[data-classics-empty]');
 const cards=[...grid.querySelectorAll('[data-classics-card]')];const more=document.querySelector('[data-classics-more]');let limit=48; const normal=x=>String(x||'').normalize('NFKD').toLowerCase().replace(/[\u0300-\u036f]/g,'');
 function apply(){const words=normal(query.value).trim().split(/\s+/).filter(Boolean),f=format.value,sorting=sort.value;let shown=0;
  const order=sorting==='default'?cards:[...cards].sort((a,b)=>String(a.dataset[sorting]).localeCompare(String(b.dataset[sorting]),'en',{sensitivity:'base'}));
  for(const card of order){let hay=normal(card.dataset.classicsSearch),ok=words.every(w=>hay.includes(w))&&(f==='all'||card.dataset.formats.split(/\s+/).includes(f));if(ok)shown++;card.hidden=!ok||shown>limit;grid.appendChild(card);}
  count.textContent=String(shown);empty.hidden=shown!==0;if(more)more.hidden=shown<=limit;
  const url=new URL(location.href);for(const [k,v,d] of [['q',query.value,''],['format',f,'all'],['sort',sorting,'default']]){if(v===d)url.searchParams.delete(k);else url.searchParams.set(k,v);}history.replaceState(null,'',url);
 }
 const params=new URLSearchParams(location.search);query.value=params.get('q')||'';if(['all','book','audio','kindle','paperback','hardback'].includes(params.get('format')))format.value=params.get('format');if(['default','title','author'].includes(params.get('sort')))sort.value=params.get('sort');const reset=()=>{limit=48;apply();};query.addEventListener('input',reset);format.addEventListener('change',reset);sort.addEventListener('change',reset);more?.addEventListener('click',()=>{limit+=48;apply();});apply();
})();
