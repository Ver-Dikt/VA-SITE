const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch({headless:true});
 const context=await browser.newContext({reducedMotion:'reduce'});
 const page=await context.newPage(),errors=[],missing=[];
 const site=process.env.SITE_URL||'http://127.0.0.1:5178/';
 const output=process.env.QA_OUTPUT||'tmp';fs.mkdirSync(output,{recursive:true});
 page.on('pageerror',e=>errors.push(e.message));
 page.on('response',r=>{if(r.url().startsWith(site)&&r.status()>=400)missing.push([r.url(),r.status()])});
 // Embedded providers are independent services; test our page without their network timing.
 await context.route(/https:\/\/(vkvideo\.ru|vk\.com)\//,r=>r.abort());
 const inspect=()=>page.evaluate(()=>({
   title:document.title,lang:document.documentElement.lang,
   h1:document.querySelectorAll('h1').length,
   missingAlt:[...document.images].filter(i=>!i.hasAttribute('alt')).length,
   noNames:[...document.querySelectorAll('button,a,input[type=range]')].filter(e=>!e.textContent.trim()&&!e.getAttribute('aria-label')&&!e.querySelector('img[alt]')).map(e=>e.outerHTML.slice(0,200)),
   canonical:document.querySelector('link[rel=canonical]')?.href,
   overflow:document.documentElement.scrollWidth>innerWidth+1
 }));
 // Collect untranslated visible text without counting proper artist names or PDF contents.
 const untranslated=()=>page.evaluate(()=>{
  const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),result=[];
  while(walker.nextNode()){
   const n=walker.currentNode;
   if(n.parentElement.closest('script,style,noscript,[data-language]'))continue;
   if(/[А-Яа-яЁё]/.test(n.textContent)&&n.parentElement.getClientRects().length)result.push(n.textContent.trim());
  }return [...new Set(result)];
 });
 await page.goto(site,{waitUntil:'domcontentloaded'});
 await page.waitForSelector('.metric-card');
 assert.equal((await inspect()).lang,'ru');
 await page.locator('[data-language=en]').click();
 await page.waitForURL('**/en/index.html');
 await page.waitForSelector('.metric-card');
 assert.equal((await inspect()).lang,'en');
 await page.waitForTimeout(250);
 assert.deepEqual(await untranslated(),[],'Untranslated main-page copy');
 for(const width of [360,390,768,1024,1440]){
  await page.setViewportSize({width,height:900});
  await page.waitForTimeout(100);
  assert.equal((await inspect()).overflow,false,'Horizontal overflow at '+width);
 }
 await page.setViewportSize({width:390,height:844});
 await page.locator('.menu-toggle').click();
 assert.equal(await page.locator('.menu-toggle').getAttribute('aria-label'),'Close menu');
 await page.keyboard.press('Escape');
 assert.equal(await page.locator('.menu-toggle').getAttribute('aria-expanded'),'false');
 await page.locator('.menu-toggle').click();
 await page.locator('#nav a[href$="#about"]').click();
 assert.match(page.url(),/\/en\/index.html#about$/);
 assert.equal(await page.locator('.menu-toggle').getAttribute('aria-expanded'),'false');
 assert(await page.locator('.journey-video').evaluate(v=>v.paused&&!v.currentSrc),'Reduced motion must avoid video loading');
 const old=await page.locator('[data-now]').textContent();
 await page.locator('[data-next]').click();
 assert.notEqual(await page.locator('[data-now]').textContent(),old);
 assert(await page.locator('[data-audio]').evaluate(a=>a.paused),'Track selection must not autoplay previews');
 await page.locator('[data-mute]').click();
 assert.match(await page.locator('[data-mute]').textContent(),/Sound off/);
 await page.locator('[data-mute]').click();
 const biography=await page.locator('[data-bio]').textContent();
 assert.match(biography,/electronic music duo/);
 await context.grantPermissions(['clipboard-read','clipboard-write']);
 await page.locator('[data-copy]').click();
 assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),biography);
 assert.equal(await page.locator('[data-copy-status]').textContent(),'Biography copied.');
 await page.goto(site,{waitUntil:'domcontentloaded'});
 await page.waitForURL('**/en/index.html');
 await page.waitForSelector('.metric-card');
 for(const name of ['photos.html','logos.html','rider.html?document=technical','rider.html?document=hospitality','rider.html?document=promoter']){
  await page.goto(site+'en/'+name,{waitUntil:'domcontentloaded'});
  await page.waitForTimeout(150);
  const info=await inspect();
  assert.equal(info.lang,'en');assert.equal(info.h1,1);assert.equal(info.missingAlt,0);
  assert.deepEqual(info.noNames,[]);assert.equal(info.overflow,false);
  assert.deepEqual(await untranslated(),[],name+' untranslated');
  assert(info.canonical.includes('/en/'));
  const links=await page.locator('a[download]').evaluateAll(as=>as.map(a=>a.href));
  for(const url of links){const r=await context.request.get(url);assert.equal(r.status(),200,'Download '+url)}
  if(name.startsWith('rider'))assert(!/[А-Яа-я]/.test(info.title),'Untranslated document title');
  await page.locator('[data-language=ru]').click();
  await page.waitForURL(u=>!u.pathname.includes('/en/'));
  assert.equal((await inspect()).lang,'ru');
  await page.locator('[data-language=en]').click();
  await page.waitForURL(u=>u.pathname.includes('/en/'));
 }
 await page.goto(site+'en/index.html',{waitUntil:'domcontentloaded'});
 await page.waitForSelector('.metric-card');
 const info=await inspect();assert.equal(info.h1,1);assert.equal(info.missingAlt,0);assert.deepEqual(info.noNames,[]);
 await page.evaluate(()=>scrollTo(0,0));
 await page.screenshot({path:output+'/va-en-mobile.png',fullPage:false});
 await page.setViewportSize({width:1440,height:1000});
 await page.screenshot({path:output+'/va-en-desktop.png',fullPage:false});
 await page.locator('[data-language=ru]').click();
 await page.waitForSelector('.metric-card');
 await page.reload({waitUntil:'domcontentloaded'});
 assert.equal((await inspect()).lang,'ru');
 // Storage is optional, including when disabled by privacy settings.
 const privateContext=await browser.newContext({reducedMotion:'reduce'});
 await privateContext.addInitScript(()=>{Object.defineProperty(window,'localStorage',{get(){throw new Error('Storage disabled')}})});
 const privatePage=await privateContext.newPage();
 await privatePage.goto(site+'en/',{waitUntil:'domcontentloaded'});
 await privatePage.waitForSelector('.metric-card');
 assert.equal(await privatePage.locator('html').getAttribute('lang'),'en');
 assert.deepEqual(errors,[]);assert.deepEqual(missing,[]);
 console.log(JSON.stringify({result:'PASS',widths:[360,390,768,1024,1440],pages:'RU/EN home, photos, logos, all three riders',checks:['language persistence and deep links','menu keyboard and Escape','English clipboard biography','track switching and mute','reduced-motion video','all local downloads HTTP 200','no unnamed controls or missing alt','no untranslated visible English copy','storage unavailable','no runtime errors or missing local assets']},null,2));
 await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
