const fs=require('fs'),path=require('path');
const root=path.resolve(__dirname,'..'),dist=path.resolve(root,'dist');
if(path.dirname(dist)!==root||path.basename(dist)!=='dist')throw new Error('Unsafe output directory');
// Only this project's resolved build directory is replaced.
fs.rmSync(dist,{recursive:true,force:true});fs.mkdirSync(dist,{recursive:true});
const publishable=source=>path.basename(path.dirname(source))!=='audio'||path.extname(source).toLowerCase()!=='.mp3'||path.basename(source)==='sunrise-original-mix.mp3';
for(const entry of ['index.html','photos.html','logos.html','rider.html','src','assets'])fs.cpSync(path.join(root,entry),path.join(dist,entry),{recursive:true,filter:publishable});
console.log(`Built ${dist}`);

// Crawlable English mirrors share assets with the Russian pages.
const {text}=require('../src/translations.js');
const en=path.join(dist,'en');fs.mkdirSync(en,{recursive:true});
for(const name of ['index.html','photos.html','logos.html','rider.html']){
 let html=fs.readFileSync(path.join(root,name),'utf8').replace('<html lang="ru">','<html lang="en">').replace('<head>','<head><base href="../">');
 html=html.replace(/>[^<>]+</g,part=>'>'+text(part.slice(1,-1))+'<');
 html=html.replace(/(aria-label|alt|title|content)="([^"]*)"/g,(_,attr,value)=>`${attr}="${text(value)}"`);
 html=html.replace(/href="#([^"]*)"/g,(_,hash)=>`href="en/${name}#${hash}"`)
  .replace(/href="((?:index|photos|logos|rider)\.html[^"]*)"/g,'href="en/$1"');
 html=html.replace(/data-language="ru" href="[^"]*"/,`data-language="ru" href="${name}"`).replace(/data-language="en" href="[^"]*"/,`data-language="en" href="en/${name}"`);
 const ru='https://ver-dikt.github.io/VA-SITE/'+(name==='index.html'?'':name),eng='https://ver-dikt.github.io/VA-SITE/en/'+(name==='index.html'?'':name);
 html=html.replace(`<link rel="canonical" href="${ru}">`,`<link rel="canonical" href="${eng}">`).replace(`property="og:url" content="${ru}"`,`property="og:url" content="${eng}"`);
 html=html.replace('"Виталий Ткаченко"','"Vitaliy Tkachenko"').replace('"Андрей Долганов"','"Andrey Dolganov"');
 fs.writeFileSync(path.join(en,name),html);
}
const site='https://ver-dikt.github.io/VA-SITE/';
fs.writeFileSync(path.join(dist,'robots.txt'),'User-agent: *\nAllow: /\nSitemap: '+site+'sitemap.xml\n');
fs.writeFileSync(path.join(dist,'sitemap.xml'),'<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>'+site+'</loc></url><url><loc>'+site+'en/</loc></url></urlset>');
console.log('Built English mirrors, reciprocal hreflang, sitemap and robots.txt');
