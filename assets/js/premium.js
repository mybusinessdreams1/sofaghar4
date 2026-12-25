(() => {
  'use strict';
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
  const mobile=window.matchMedia('(max-width: 700px)');
  const header=document.querySelector('.site-header');
  const hero=document.querySelector('.cinema-hero');
  const scene=document.querySelector('.material-story');
  let pending=false;
  function paint(){
    pending=false;
    if(document.body.classList.contains('premium-home'))header?.classList.toggle('is-scrolled',scrollY>60);
    if(reduced.matches||mobile.matches){hero?.style.removeProperty('--hero-y');scene?.style.removeProperty('--scene-y');return;}
    if(hero){const r=hero.getBoundingClientRect();if(r.bottom>0)hero.style.setProperty('--hero-y',Math.min(90,Math.max(0,-r.top*.16))+'px');}
    if(scene){const r=scene.getBoundingClientRect();if(r.bottom>0&&r.top<innerHeight)scene.style.setProperty('--scene-y',Math.max(-60,Math.min(60,(innerHeight/2-r.top-r.height/2)*.12))+'px');}
  }
  function schedule(){if(!pending){pending=true;requestAnimationFrame(paint);}}
  window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule,{passive:true});
  reduced.addEventListener('change',schedule);mobile.addEventListener('change',schedule);paint();
  if('IntersectionObserver' in window&&!reduced.matches){
    document.documentElement.classList.add('motion-ready');
    const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('in-view');observer.unobserve(entry.target);}}),{threshold:.08});
    document.querySelectorAll('.reveal-content').forEach(el=>observer.observe(el));
  }
  const floating=document.querySelector('.floating-wa');
  if(floating&&'IntersectionObserver' in window){
    const visible=new Set();
    const ctaObserver=new IntersectionObserver(entries=>{
      entries.forEach(entry=>entry.isIntersecting?visible.add(entry.target):visible.delete(entry.target));
      floating.hidden=visible.size>0;
    },{threshold:0});
    document.querySelectorAll('.cinema-hero,#product-quote,#area-quote,#showcase-quote').forEach(el=>ctaObserver.observe(el));
  }
  const form=document.querySelector('#area-enquiry');
  if(form){
    const region=form.elements.region,service=form.elements.service,place=form.elements.locality,quote=document.querySelector('#area-quote');
    const q=new URLSearchParams(location.search);if([...region.options].some(o=>o.value===q.get('region')))region.value=q.get('region');
    function update(){const text=['Hello SOFA GHAR, I would like to enquire.',`Service: ${service.value}`,`Region: ${region.value}`,`Locality / PIN code: ${place.value.trim()||'I will share on WhatsApp'}`,'Please confirm service availability, logistics and a quotation.'].join('\n');quote.href='https://wa.me/919987750024?text='+encodeURIComponent(text);}
    form.addEventListener('change',update);form.addEventListener('input',update);form.addEventListener('submit',e=>{e.preventDefault();quote.click();});update();
  }
})();
