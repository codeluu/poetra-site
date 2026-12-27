const savedLanguage = () => location.pathname==='/en/' || document.cookie.split('; ').includes('poetra_lang=en') ? 'en' : 'tr';
const labels: Record<string,string> = {
 'Düşünme Masası':'Thinking Table','Felsefe Bilgi Bankası':'Philosophy library','Düşünce Atlası':'Atlas of Thought',
 'Şiir':'Poetry','Yazılar':'Writings','Felsefe':'Philosophy','Sorgular':'Inquiries',
 'Medya':'Media','Hakkında':'About','Düşünürünü Seç':'Choose a thinker',
 'Düşünürünü seç ve sohbet etmeye başla':'Choose a thinker and start chatting',
 'Tüm düşünürleri gör':'All thinkers','Günün Dizesi':'Verse of the day','Arşivden':'From the archive',
 'Tüm şiirler':'All poems','Yazı':'Writing','Kitaplar · Müzik':'Books · Music',
 'Tüm medya':'All media','Kitap':'Book','Müzik':'Music','Detaylar yakında':'Details coming soon'
};
const originals = new Map<Text,string>();
document.querySelectorAll('header a,.thought-links a,footer a,#welcome-title,.all-thinkers,.stat-label,.kicker,.media-link,.archive-type,.shelf-grid span,.shelf-grid small').forEach(el=>{
 for(const child of el.childNodes) if(child instanceof Text && labels[child.data.trim()]) originals.set(child,child.data);
});
const isHome = location.pathname==='/';
if(location.pathname==='/en/')document.cookie='poetra_lang=en; Path=/; Max-Age=34560000; SameSite=Lax; Secure';
const hero = document.querySelector('.hero-copy h1');
const lede = document.querySelector('.hero-copy .lede');
const heading = hero?.innerHTML, intro = lede?.textContent;
function applyLanguage(){
 const lang=savedLanguage(),en=lang==='en';
 if(isHome)document.documentElement.lang=lang;
 originals.forEach((original,node)=>{node.data=en?labels[original.trim()]:original});
 if(hero&&heading)hero.innerHTML=en?'A <em>peaceful</em> place for words.':heading;
 if(lede&&intro)lede.textContent=en?'Poetry, inquiries, essays, art and the music of Muntra Versio, brought together by Kutlu Bilge.':intro;
 document.querySelectorAll('.site-lang').forEach(b=>{
  b.textContent=en?'TR':'ENG';
  b.setAttribute('aria-label',en?'Türkçeye geç':'Switch to English')
 });
 document.querySelector('.menu-toggle')?.setAttribute('aria-label',en?'Menu':'Menü');
 document.querySelector('#site-links')?.setAttribute('aria-label',en?'Main menu':'Ana menü');
 document.querySelector('.welcome-close')?.setAttribute('aria-label',en?'Close':'Kapat');
 document.querySelectorAll<HTMLAnchorElement>('.all-thinkers,.choose-thinker').forEach(a=>a.href='/beraber-dusun/'+(en?'?lang=en':''));
 window.dispatchEvent(new Event('poetra-language'));
}
document.querySelectorAll('.site-lang').forEach(b=>b.addEventListener('click',()=>{
 const next=savedLanguage()==='en'?'tr':'en';
 document.cookie='poetra_lang='+next+'; Path=/; Max-Age=34560000; SameSite=Lax; Secure';
 if(isHome||location.pathname==='/en/'){location.assign(next==='en'?'/en/':'/');return}
 applyLanguage()
}));
window.addEventListener('pageshow',e=>{if(e.persisted)applyLanguage()});
applyLanguage();
