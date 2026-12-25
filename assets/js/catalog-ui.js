(() => {
  'use strict';
  const SG=window.SG;if(!SG)return;
  const urlFor=(p,c)=>p.id+'-sofa.html?colour='+encodeURIComponent(c);
  const cards=[...document.querySelectorAll('.shop-card')];
  function paintCard(card,view='front'){
    const p=SG.product(card.dataset.product),c=SG.colour(card.dataset.colour);
    card.dataset.colour=c.name;card.dataset.view=view;
    card.querySelector('.shop-drawing').innerHTML=SG.renderSVG(p.id,view,c.name,'card-'+p.id);
    card.querySelectorAll('[data-product-link]').forEach(a=>a.href=urlFor(p,c.name));
    const name=card.querySelector('.card-colour-name');if(name)name.textContent='Colour: '+c.name;
    card.querySelectorAll('[data-card-colour]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.cardColour===c.name)));
  }
  cards.forEach(card=>{
    card.querySelectorAll('[data-card-colour]').forEach(b=>b.addEventListener('click',()=>{card.dataset.colour=b.dataset.cardColour;paintCard(card,card.dataset.view||'front');}));
    const media=card.querySelector('.shop-media');
    media.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')paintCard(card,'angle');});
    media.addEventListener('pointerleave',()=>paintCard(card,'front'));
    paintCard(card);
  });
  const grid=document.querySelector('#catalog-grid');
  if(grid){
    const search=document.querySelector('#catalog-search');
    const sort=document.querySelector('#catalog-sort');
    const filters=[...document.querySelectorAll('.style-filter')];
    const count=document.querySelector('#catalog-count');
    const empty=document.querySelector('#catalog-empty');
    function updateResults(){
      const q=search.value.trim().toLowerCase();const selected=filters.filter(i=>i.checked).map(i=>i.value);
      let visible=0;
      cards.forEach(card=>{const p=SG.product(card.dataset.product);card.hidden=!((!selected.length||selected.includes(p.id))&&(!q||(p.name+' '+p.desc).toLowerCase().includes(q)));if(!card.hidden)visible++;});
      const ordered=[...cards].sort((a,b)=>sort.value==='az'?SG.product(a.dataset.product).name.localeCompare(SG.product(b.dataset.product).name):sort.value==='za'?SG.product(b.dataset.product).name.localeCompare(SG.product(a.dataset.product).name):SG.products.findIndex(p=>p.id===a.dataset.product)-SG.products.findIndex(p=>p.id===b.dataset.product));
      ordered.forEach(card=>grid.append(card));
      count.textContent=visible===6?'Explore all 6 sofa styles':`${visible} ${visible===1?'style':'styles'} found`;
      empty.hidden=visible!==0;
    }
    search.addEventListener('input',updateResults);sort.addEventListener('change',updateResults);filters.forEach(i=>i.addEventListener('change',updateResults));
    document.querySelector('#reset-filters').addEventListener('click',()=>{search.value='';sort.value='featured';filters.forEach(i=>i.checked=false);updateResults();});
    const globalButtons=[...document.querySelectorAll('[data-global-colour]')];
    globalButtons.forEach(b=>b.addEventListener('click',()=>{globalButtons.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));cards.forEach(card=>{card.dataset.colour=b.dataset.globalColour;paintCard(card);});}));
    document.querySelector('#as-shown').addEventListener('click',()=>{globalButtons.forEach(x=>x.setAttribute('aria-pressed','false'));cards.forEach(card=>{card.dataset.colour=SG.product(card.dataset.product).colour;paintCard(card);});});
    const toggle=document.querySelector('#filter-toggle'),sidebar=document.querySelector('#catalog-sidebar');
    toggle.addEventListener('click',()=>{const open=toggle.getAttribute('aria-expanded')!=='true';toggle.setAttribute('aria-expanded',String(open));sidebar.classList.toggle('is-open',open);});
    updateResults();
  }

  const form=document.querySelector('#product-form');if(!form)return;
  const params=new URLSearchParams(location.search),initial=SG.product(params.get('style')||document.body.dataset.productId);
  const current={id:initial.id,colour:SG.colours.some(c=>c.name===params.get('colour'))?params.get('colour'):initial.colour,fabric:SG.fabric.includes(params.get('fabric'))?params.get('fabric'):'Velvet',base:SG.base.includes(params.get('base'))?params.get('base'):'Wooden'};
  let view='front',dialogOpen=false,scale=1,panX=0,panY=0;
  const main=document.querySelector('#main-product-view'),thumbs=[...document.querySelectorAll('[data-gallery-view]')];
  const dialog=document.querySelector('#image-dialog'),zoomArt=document.querySelector('#zoom-art'),stage=document.querySelector('#zoom-stage');
  const quote=document.querySelector('#product-quote'),styleSelect=document.querySelector('#product-style');
  let oldOverflow='';
  function gallery(){
    main.innerHTML=SG.renderSVG(current.id,view,current.colour,'main-product');
    document.querySelector('#view-label').textContent=SG.views.find(v=>v.id===view).name;
    thumbs.forEach(b=>{b.setAttribute('aria-pressed',String(b.dataset.galleryView===view));b.querySelector('.thumb-render').innerHTML=SG.renderSVG(current.id,b.dataset.galleryView,current.colour,'thumb-'+b.dataset.galleryView);});
    if(dialogOpen){zoomArt.innerHTML=SG.renderSVG(current.id,view,current.colour,'zoom-product');document.querySelector('#zoom-subtitle').textContent=current.colour+' · '+SG.views.find(v=>v.id===view).name;document.querySelectorAll('[data-zoom-view]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.zoomView===view)));}
  }
  function syncForm(){
    styleSelect.value=current.id;
    for(const key of ['colour','fabric','base'])form.querySelectorAll(`input[name="${key}"]`).forEach(i=>i.checked=i.value===current[key]);
  }
  function update(writeURL=false){
    const p=SG.product(current.id);current.id=p.id;current.colour=SG.colour(current.colour).name;
    document.querySelector('#product-title').textContent=p.name;
    document.querySelector('#product-crumb').textContent=p.name;
    document.querySelector('#product-description').textContent=p.desc;
    document.querySelector('#selected-colour').textContent=current.colour;
    document.querySelector('#zoom-title').textContent=p.name;
    for(const key of ['style','fabric','colour','base']){const el=document.querySelector(`[data-product-summary="${key}"]`);if(el)el.textContent=key==='style'?p.style:current[key];}
    const text=['Hello SOFA GHAR, I would like a sofa quotation.',`Style: ${p.style}`,`Fabric: ${current.fabric}`,`Colour: ${current.colour}`,`Legs/Base: ${current.base}`,'Please share the available options and quotation.'].join('\n');
    quote.href='https://wa.me/919987750024?text='+encodeURIComponent(text);
    document.title=p.name+' · '+current.colour+' | SOFA GHAR';
    document.querySelector('#source-image').src='assets/images/stock/'+p.id+'.webp';
    document.querySelector('#source-image').alt=p.name+' reference photograph — sample inspiration';
    document.querySelector('#source-credit').href=p.source;
    syncForm();gallery();
    if(writeURL&&location.protocol!=='file:'){
      const url=new URL(location.href);url.pathname=url.pathname.replace(/[^/]+$/,current.id+'-sofa.html');url.search='';for(const [key,value]of Object.entries({style:current.id,colour:current.colour,fabric:current.fabric,base:current.base}))url.searchParams.set(key,value);history.replaceState(null,'',url);
    }
  }
  form.addEventListener('change',e=>{const t=e.target;if(t.name==='style'){current.id=SG.product(t.value).id;view='front';}else if(['colour','fabric','base'].includes(t.name)){const list=t.name==='colour'?SG.colours.map(c=>c.name):SG[t.name];if(list.includes(t.value))current[t.name]=t.value;}update(true);});
  form.addEventListener('submit',e=>{e.preventDefault();quote.click();});
  thumbs.forEach(b=>b.addEventListener('click',()=>{view=b.dataset.galleryView;gallery();}));
  function clampPan(){const box=stage.getBoundingClientRect();const x=box.width*(scale-1)/2,y=box.height*(scale-1)/2;panX=Math.min(x,Math.max(-x,panX));panY=Math.min(y,Math.max(-y,panY));}
  function transform(){clampPan();zoomArt.style.transform=`translate(${panX}px,${panY}px) scale(${scale})`;stage.dataset.zoom=String(scale);document.querySelector('#zoom-level').textContent=Math.round(scale*100)+'%';document.querySelector('#zoom-out').disabled=scale<=1;document.querySelector('#zoom-in').disabled=scale>=3;}
  function setScale(value){scale=Math.max(1,Math.min(3,value));if(scale===1){panX=0;panY=0;}transform();}
  function resetZoom(){panX=0;panY=0;setScale(1);}
  document.querySelector('#open-zoom').addEventListener('click',()=>{dialogOpen=true;gallery();oldOverflow=document.body.style.overflow;document.body.style.overflow='hidden';dialog.showModal();resetZoom();});
  document.querySelector('#close-zoom').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('close',()=>{dialogOpen=false;document.body.style.overflow=oldOverflow;stage.classList.remove('is-dragging');});
  dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
  document.querySelector('#zoom-in').addEventListener('click',()=>setScale(scale+.5));
  document.querySelector('#zoom-out').addEventListener('click',()=>setScale(scale-.5));
  document.querySelector('#reset-zoom').addEventListener('click',resetZoom);
  document.querySelectorAll('[data-zoom-view]').forEach(b=>b.addEventListener('click',()=>{view=b.dataset.zoomView;resetZoom();gallery();}));
  stage.addEventListener('dblclick',()=>setScale(scale===1?2:1));
  stage.addEventListener('wheel',e=>{e.preventDefault();setScale(scale+(e.deltaY<0?.15:-.15));},{passive:false});
  const points=new Map();let gesture=null;
  const pairDistance=()=>{const [a,b]=[...points.values()];return Math.hypot(a.x-b.x,a.y-b.y);};
  stage.addEventListener('pointerdown',e=>{points.set(e.pointerId,{x:e.clientX,y:e.clientY});stage.setPointerCapture(e.pointerId);stage.classList.add('is-dragging');gesture=points.size===2?{distance:pairDistance(),scale}: {x:e.clientX,y:e.clientY,panX,panY};});
  stage.addEventListener('pointermove',e=>{if(!points.has(e.pointerId)||!gesture)return;points.set(e.pointerId,{x:e.clientX,y:e.clientY});if(points.size===2&&gesture.distance){setScale(gesture.scale*pairDistance()/Math.max(1,gesture.distance));}else if(points.size===1&&scale>1&&gesture.x!==undefined){panX=gesture.panX+e.clientX-gesture.x;panY=gesture.panY+e.clientY-gesture.y;transform();}});
  function endPointer(e){points.delete(e.pointerId);if(points.size===1){const p=[...points.values()][0];gesture={x:p.x,y:p.y,panX,panY};}else gesture=null;if(!points.size)stage.classList.remove('is-dragging');}
  stage.addEventListener('pointerup',endPointer);stage.addEventListener('pointercancel',endPointer);
  dialog.addEventListener('keydown',e=>{if(e.key==='+'||e.key==='='){e.preventDefault();setScale(scale+.5);}if(e.key==='-'){e.preventDefault();setScale(scale-.5);}if(e.key==='0'){e.preventDefault();resetZoom();}});
  window.addEventListener('resize',()=>{if(dialogOpen)transform();});
  update();
})();
