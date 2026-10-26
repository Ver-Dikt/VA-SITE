(() => {
'use strict';
const english=document.documentElement.lang==='en';
const language=english?'en':'ru',text=value=>english?VA_TRANSLATIONS.text(value):value;
window.VA_I18N={language,text};
const base=new URL('.',document.baseURI),file=location.pathname.split('/').pop()||'index.html';
const destination=lang=>new URL((lang==='en'?'en/':'')+file+location.search+location.hash,base).href;
// Root pages honour the saved choice; an explicit /en/ link always opens English.
try{if(!english&&localStorage.getItem('va-language')==='en'){location.replace(destination('en'));return;}}catch{}
document.querySelectorAll('[data-language]').forEach(link=>{
 const lang=link.dataset.language;link.href=destination(lang);
 link.setAttribute('lang',lang);link.setAttribute('hreflang',lang);
 if(lang===language)link.setAttribute('aria-current','true');
 link.addEventListener('click',()=>{try{localStorage.setItem('va-language',lang)}catch{}});
});
if(!english)return;
const attrs=['aria-label','aria-valuetext','title','alt'];
function localLink(el){
 const href=el.getAttribute('href');if(!href||el.hasAttribute('data-language'))return;
 if(href.startsWith('#'))el.setAttribute('href','en/'+file+location.search+href);
 else if(/^(index|photos|logos|rider)\.html(?:[?#]|$)/.test(href))el.setAttribute('href','en/'+href);
}
function translate(node){
 if(node.nodeType===Node.TEXT_NODE){
  if(node.parentElement?.closest('script,style,[data-language]'))return;
  const value=text(node.nodeValue);if(value!==node.nodeValue)node.nodeValue=value;return;
 }
 if(node.nodeType!==Node.ELEMENT_NODE)return;
 for(const attr of attrs){if(node.hasAttribute(attr)){const value=text(node.getAttribute(attr));if(value!==node.getAttribute(attr))node.setAttribute(attr,value)}}
 if(node.tagName==='A')localLink(node);
 for(const child of node.childNodes)translate(child);
}
translate(document.documentElement);
new MutationObserver(records=>{for(const record of records){
 if(record.type==='childList')record.addedNodes.forEach(translate);
 else if(record.type==='characterData')translate(record.target);
 else translate(record.target);
}}).observe(document.documentElement,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:[...attrs,'href']});
})();
