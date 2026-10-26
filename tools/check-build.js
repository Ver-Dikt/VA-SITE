const fs=require('fs'),path=require('path'),assert=require('node:assert/strict');
const dist=path.resolve(__dirname,'../dist'),site='https://ver-dikt.github.io/VA-SITE/';
for(const name of ['index.html','photos.html','logos.html','rider.html']){
 for(const lang of ['ru','en']){
  const prefix=lang==='en'?'en/':'',file=path.join(dist,prefix,name),html=fs.readFileSync(file,'utf8');
  const canonical=site+prefix+(name==='index.html'?'':name);
  assert(html.includes(`<html lang="${lang}">`));assert(html.includes(`<link rel="canonical" href="${canonical}">`));
  for(const locale of ['ru','en','x-default'])assert(html.includes(`hreflang="${locale}"`));
  if(lang==='en'){
   assert(html.includes('<base href="../">'));assert(html.includes(`data-language="ru" href="${name}"`));
   assert(html.includes(`data-language="en" href="en/${name}"`));
  }
  for(const [,ref] of html.matchAll(/(?:src|href)="([^"]+)"/g)){
   if(/^(https?:|mailto:|#)/.test(ref)||ref==='../')continue;
   assert(fs.existsSync(path.join(dist,ref.split(/[?#]/)[0])),`Broken built reference ${prefix+name}: ${ref}`);
  }
 }
}
assert(fs.readFileSync(path.join(dist,'sitemap.xml'),'utf8').includes(site+'en/'));
assert(fs.readFileSync(path.join(dist,'robots.txt'),'utf8').includes('Allow: /'));
console.log('PASS: RU/EN built pages, canonicals, reciprocal language links, no-JS switch destinations and local assets');
