/* Optional: node tools/configure-seo.mjs https://USERNAME.github.io/REPOSITORY/ */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const raw=process.argv[2];
if(!raw)throw Error('Provide your actual public website URL.');
const base=new URL(raw);
if(!['http:','https:'].includes(base.protocol)||base.username||base.password)throw Error('Use a public HTTP(S) URL without credentials.');
if(!base.pathname.endsWith('/'))base.pathname+='/';
base.search='';base.hash='';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const all=fs.readdirSync(root).filter(f=>f.endsWith('.html')&&f!=='404.html'&&!f.startsWith('qa-'));
const files=all.filter(f=>!/<meta name="robots" content="noindex/.test(fs.readFileSync(path.join(root,f),'utf8')));
const xml=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const absolute=value=>typeof value==='string'&&!/^[a-z]+:/i.test(value)?new URL(value,base).href:value;
function urls(value){
  if(Array.isArray(value))return value.map(urls);
  if(value&&typeof value==='object')return Object.fromEntries(Object.entries(value).map(([k,v])=>[k,['@id','image','logo','item','url'].includes(k)&&typeof v==='string'?absolute(v):urls(v)]));
  return value;
}
for(const name of all){
  const file=path.join(root,name);let html=fs.readFileSync(file,'utf8');
  html=html.replace(/<!-- DEPLOYMENT-SEO -->[\s\S]*?<!-- END-DEPLOYMENT-SEO -->\n?/g,'');
  const pageURL=new URL(name==='index.html'?'./':name,base).href;
  const meta=`<!-- DEPLOYMENT-SEO --><link rel="canonical" href="${xml(pageURL)}"><meta property="og:url" content="${xml(pageURL)}"><meta property="og:image" content="${xml(new URL('assets/brand/social-share.jpg',base).href)}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="SOFA GHAR — sofa manufacturing, custom design and repair"><!-- END-DEPLOYMENT-SEO -->`;
  html=html.replace('</head>',meta+'</head>');
  html=html.replace(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g,(_,text)=>{
    const data=urls(JSON.parse(text));
    for(const item of data['@graph']||[]){
      if(item['@type']==='WebPage')item.url=pageURL;
      if(item['@type']==='LocalBusiness'){item.url=base.href;item.logo=new URL('assets/brand/logo.svg',base).href;}
    }
    return '<script type="application/ld+json">'+JSON.stringify(data).replaceAll('<','\\u003c')+'</script>';
  });
  fs.writeFileSync(file,html);
}
const entries=files.map(f=>new URL(f==='index.html'?'./':f,base).href);
fs.writeFileSync(path.join(root,'sitemap.xml'),'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+entries.map(u=>'  <url><loc>'+xml(u)+'</loc></url>').join('\n')+'\n</urlset>\n');
fs.writeFileSync(path.join(root,'robots.txt'),'User-agent: *\nAllow: /\nSitemap: '+new URL('sitemap.xml',base).href+'\n');
console.log('Configured '+files.length+' sitemap URLs, canonical/social URLs and structured-data URLs for '+base.href);
