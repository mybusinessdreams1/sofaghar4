/* Editable demo catalogue. Photographs are local; no network/API is required. */
(function(root){
  'use strict';
  const colours=[
    {name:'Royal Blue',id:'blue',hex:'#3156a6',rgb:[49,86,166]},
    {name:'Grey',id:'grey',hex:'#83888b',rgb:[131,136,139]},
    {name:'Beige',id:'beige',hex:'#d1bfa4',rgb:[209,191,164]},
    {name:'Brown',id:'brown',hex:'#896047',rgb:[137,96,71]},
    {name:'Emerald Green',id:'green',hex:'#246f57',rgb:[36,111,87]}
  ];
  const products=[
    {id:'2-seater',style:'2-Seater',name:'2-Seater Sofa',tag:'Compact living',desc:'A compact starting point for a comfortable corner.',colour:'Royal Blue',source:'https://www.pexels.com/photo/2-seat-orange-leather-sofa-beside-wall-1866149/'},
    {id:'3-seater',style:'3-Seater',name:'3-Seater Sofa',tag:'Everyday living',desc:'A sofa idea with more room for everyday moments.',colour:'Beige',source:'https://www.pexels.com/photo/gray-sofa-in-living-room-19857224/'},
    {id:'l-shape',style:'L-Shape',name:'L-Shape Sofa',tag:'Corner comfort',desc:'Explore a corner layout with space to stretch out.',colour:'Grey',source:'https://www.pexels.com/photo/black-fabric-sectional-sofa-near-glass-window-276583/'},
    {id:'u-shape',style:'U-Shape',name:'U-Shape Sofa',tag:'Gather together',desc:'A generous seating idea for bringing the room together.',colour:'Emerald Green',source:'https://www.pexels.com/photo/living-room-with-white-sectional-sofa-6510974/'},
    {id:'sofa-cum-bed',style:'Sofa-cum-Bed',name:'Sofa-cum-Bed',tag:'Flexible living',desc:'Discuss a convertible sofa idea for sitting and sleeping.',colour:'Brown',source:'https://commons.wikimedia.org/wiki/File:Canap%C3%A9.jpg'},
    {id:'recliner',style:'Recliner',name:'Recliner Chair',tag:'Personal comfort',desc:'Explore a reclining seat for your own quiet corner.',colour:'Grey',source:'https://commons.wikimedia.org/wiki/File:Recliner.jpg'}
  ];
  const views=[{id:'front',name:'Front view'},{id:'angle',name:'Angled view'},{id:'side',name:'Side view'}];
  const fabric=['Velvet','Leatherette','Suede','Cotton','Jute'];
  const base=['Wooden','Metal'];
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const product=value=>products.find(p=>p.id===value||p.style===value)||products[0];
  const colour=value=>colours.find(c=>c.name===value||c.id===value)||colours[0];
  function renderSVG(id,view,colourName,uid){
    const p=product(id),c=colour(colourName),v=views.find(v=>v.id===view)||views[0];
    const filter='tone-'+String(uid).replace(/[^a-zA-Z0-9_-]/g,'');
    return `<svg class="sofa-render" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 700" role="img" aria-label="${esc(p.name+' in '+c.name+' — '+v.name+' sample visualisation')}" data-render-colour="${c.id}" data-render-view="${v.id}"><title>${esc(p.name+' · '+c.name+' · '+v.name)}</title><defs><filter id="${filter}" x="-5%" y="-5%" width="110%" height="110%" color-interpolation-filters="sRGB"><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncR type="linear" slope="${(c.rgb[0]/190).toFixed(4)}"/><feFuncG type="linear" slope="${(c.rgb[1]/190).toFixed(4)}"/><feFuncB type="linear" slope="${(c.rgb[2]/190).toFixed(4)}"/></feComponentTransfer></filter></defs><image href="assets/images/views/${p.id}-${v.id}.webp" x="0" y="0" width="1000" height="700" filter="url(#${filter})"/></svg>`;
  }
  const api={products,colours,views,fabric,base,esc,product,colour,renderSVG};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  else root.SG=api;
})(typeof window!=='undefined'?window:this);
