(() => {
  'use strict';
  const tiles=[...document.querySelectorAll('[data-photo-category]')],filters=[...document.querySelectorAll('[data-photo-filter]')];
  filters.forEach(button=>button.addEventListener('click',()=>{
    const kind=button.dataset.photoFilter;let count=0;
    tiles.forEach(tile=>{tile.hidden=kind!=='all'&&tile.dataset.photoCategory!==kind;if(!tile.hidden)count++;});
    filters.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
    document.querySelector('#photo-count').textContent=count===6?'Explore all 6 sofa styles':`${count} ${count===1?'design':'designs'} shown`;
  }));
  const form=document.querySelector('#showcase-enquiry');
  if(form){
    const quote=document.querySelector('#showcase-quote');
    function sync(){
      const data=new FormData(form),text=['Hello SOFA GHAR, I would like a quotation.',`Name: ${String(data.get('customer')||'').trim()||'I will share on WhatsApp'}`,`Service: ${data.get('service')}`,`City / PIN code: ${String(data.get('city')||'').trim()||'I will share on WhatsApp'}`,`Requirement: ${String(data.get('requirement')||'').trim()||'Please help me choose a sofa.'}`,'Please confirm availability, logistics and a quotation.'].join('\n');
      quote.href='https://wa.me/919987750024?text='+encodeURIComponent(text);
    }
    form.addEventListener('input',sync);form.addEventListener('change',sync);form.addEventListener('submit',e=>{e.preventDefault();quote.click();});sync();

  }
})();
