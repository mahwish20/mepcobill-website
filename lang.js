const f=document.querySelector('form.lookup');let ur=false;
const T={en:['Check your MEPCO bill online','Reference number','Consumer ID','Reference number (14 digits)','Consumer ID (10 digits)','Type it from your old bill','Remember on this device','View my bill'],
ur:['اپنا میپکو بل آن لائن چیک کریں','ریفرنس نمبر','کنزیومر آئی ڈی','ریفرنس نمبر (14 ہندسے)','کنزیومر آئی ڈی (10 ہندسے)','اپنے پرانے بل سے لکھیں','اس ڈیوائس پر یاد رکھیں','میرا بل دیکھیں']};
function paint(){const t=T[ur?'ur':'en'],tabs=f.querySelectorAll('[data-t]');f.dir=ur?'rtl':'ltr';f.lang=ur?'ur':'en';
f.querySelector(':scope>h2').textContent=t[0];tabs[0].textContent=t[1];tabs[1].textContent=t[2];
f.querySelector('label').textContent=tabs[0].classList.contains('on')?t[3]:t[4];f.querySelector('#num').placeholder=t[5];
f.querySelector('.rem').lastChild.textContent=' '+t[6];f.querySelector(':scope>.go').lastChild.textContent=' '+t[7];}
f.querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>{ur=b.dataset.l==='ur';paint();});
f.querySelectorAll('[data-t]').forEach(b=>b.addEventListener('click',paint));
f.addEventListener('submit',()=>{const e=f.querySelector('.err');if(ur&&e.textContent)e.textContent='براہ کرم تمام ہندسے درج کریں۔';});
