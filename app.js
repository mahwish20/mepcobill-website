const read=()=>{try{return JSON.parse(localStorage.getItem('bills'))||[]}catch{return[]}};
const save=l=>{try{localStorage.setItem('bills',JSON.stringify(l))}catch{}};
const add=(box,text,fn)=>{const b=document.createElement('button');b.type='button';b.className='chip';b.textContent=text;b.onclick=fn;box.append(b);};
const menu=document.querySelector('details.menu');
if(menu){
  menu.querySelector('nav').addEventListener('click',event=>{
    if(event.target.closest('a'))menu.open=false;
  });
  addEventListener('scroll',()=>{if(menu.open)menu.open=false;},{passive:true});
}
// Bill lookup: reference number (refno) or Consumer ID (appno)
const BASE='https://mepcobillhub.pk/wp-content/plugins/mepco-core/view-bill-mepco.php?connection=U';
const billView=document.getElementById('bill-view');
if(billView){
  const params=new URLSearchParams(location.search),type=params.get('type'),value=params.get('value');
  const status=document.getElementById('bill-status'),openLink=document.getElementById('open-bill');
  if((type==='refno'&&/^\d{14}$/.test(value||''))||(type==='appno'&&/^\d{10}$/.test(value||''))){
    const billUrl=new URL(BASE);
    billUrl.searchParams.set(type,value);
    openLink.href=billUrl.href;
    openLink.hidden=false;
    status.textContent='Open your bill, then use its Print option or your browser’s print command and choose Save as PDF.';
  }else{
    status.textContent='Bill details are missing or invalid. Return to the bill form and try again.';
  }
}
document.querySelectorAll('form.lookup:not([id])').forEach(f=>{
  let type='refno';const i=f.querySelector('#num'),err=f.querySelector('.err');
  f.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{
    type=b.dataset.t;f.querySelectorAll('[data-t]').forEach(x=>x.classList.toggle('on',x===b));
    f.querySelector('label').textContent=type==='refno'?'Reference number (14 digits)':'Consumer ID (10 digits)';
    i.value='';err.textContent='';});
  const box=f.querySelector('.recent');
  const show=()=>{box.textContent='';const l=read();if(!l.length)return;
    l.forEach(([t,v])=>add(box,v,()=>{f.querySelector(`[data-t="${t}"]`).click();i.value=v;}));
    add(box,'Clear',()=>{save([]);show();i.value='';err.textContent='';});};
  show();
  f.onsubmit=e=>{e.preventDefault();
    const v=i.value.replace(/[\s-]/g,'').replace(/u$/i,''),n=type==='refno'?14:10;
    if(!new RegExp(`^\\d{${n}}$`).test(v)){err.textContent=`Enter all ${n} digits.`;return;}
    if(f.querySelector('.rem input').checked)save([[type,v],...read().filter(x=>x[1]!==v)].slice(0,3));
    ready(f,type,v);};
});
// Calculator
const c=document.getElementById('calc');
if(c){const run=()=>{
  const v=id=>c.querySelector('#'+id).value,u=Math.max(0,+v('u')),k=Math.max(1,+v('k'));let t=v('c'),e,fx;
  if(t==='l'&&u>100)t='p';
  if(t==='p'&&u>200)t='n';
  if(t==='l'){e=u*(u<=50?3.95:7.74);fx=0;}
  else if(t==='p'){e=Math.min(u,100)*10.54+Math.max(u-100,0)*13.01;fx=u>100?300:200;}
  else{const s=[[100,22.44,275],[200,28.91,300],[300,33.10,350],[400,36.46,400],[500,38.95,500],[600,40.22,675],[700,41.85,675],[1e9,47.69,675]].find(x=>u<=x[0]);e=u*s[1];fx=s[2];}
  const energy=e+u*(+v('f')),total=(energy*1.015+fx*k)*1.18;
  c.querySelector('#out').textContent='About Rs '+Math.round(total).toLocaleString('en-PK');};
  c.oninput=run;c.onsubmit=e=>e.preventDefault();run();}
// Live peak-hour countdown (Pakistan time)
const p=document.getElementById('peak');
if(p){const tick=()=>{const d=new Date(Date.now()+18e6),m=d.getUTCMonth(),h=d.getUTCHours();
  const s=[11,0,1].includes(m)?17:[5,6,7].includes(m)?19:18,on=h>=s&&h<s+4;
  const left=(((on?s+4:s)*3600-(h*3600+d.getUTCMinutes()*60+d.getUTCSeconds()))+86400)%86400;
  p.textContent=(on?'Peak hours are on. They end in ':'Off-peak now. Peak starts in ')+`${left/3600|0}h ${left%3600/60|0}m ${left%60}s`;};tick();setInterval(tick,1000);}
// Tap-to-explain: sample bill and troubleshooter
document.querySelectorAll('[data-say]').forEach(b=>b.onclick=()=>b.closest('section').querySelector('.say').textContent=b.dataset.say);
const calc=(id,fn)=>{const f=document.getElementById(id);if(!f)return;f.oninput=()=>f.querySelector('output').textContent=fn(s=>f.querySelector('#'+s).value);f.onsubmit=e=>{e.preventDefault();f.oninput();};f.onchange=f.oninput;f.oninput();};
calc('appl',v=>`About ${Math.round(v('w')*v('hr')*v('q')*30/1000)} units a month`);
calc('high',v=>{if(v('a')===''||v('b')==='')return'Enter both months to compare.';const d=v('b')-v('a');return d>0?`You used ${d} more units.`+(v('b')>200?' You are above 200 units, where higher rates can apply.':''):'Units did not rise. Check adjustments, arrears and billing days.';});

// Motion (skipped for reduced-motion users)
if(window.gsap&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
  gsap.registerPlugin(ScrollTrigger);
  gsap.from('.hero .container>*',{y:30,opacity:0,stagger:.15,duration:.8});
  gsap.utils.toArray('.reveal').forEach(el=>gsap.from(el,{y:35,opacity:0,duration:.6,scrollTrigger:{trigger:el,start:'top 90%'}}));}


// Back to top and "On this page" highlight
const up=document.createElement('button');up.type='button';up.className='totop';up.textContent='↑';up.setAttribute('aria-label','Back to top');up.onclick=()=>scrollY<400?location.assign('/'):scrollTo({top:0,behavior:'smooth'});document.body.append(up);
const spy=[...document.querySelectorAll('aside a')];
const mark=()=>{const atTop=scrollY<400;up.textContent=atTop?'⌂':'↑';up.setAttribute('aria-label',atTop?'Back to home page':'Back to top');up.hidden=atTop&&/(\/|index\.html)$/.test(location.pathname);let cur=spy[0];spy.forEach(a=>{const s=document.querySelector(a.hash);if(s&&s.getBoundingClientRect().top<innerHeight*.35)cur=a;});spy.forEach(a=>a.classList.toggle('on',a===cur));};
addEventListener('scroll',mark,{passive:true});mark();

// "Bill is ready" panel shown in place of the bill form
function ready(f,type,v){
  const ur=f.lang==='ur',url=new URL(BASE);url.searchParams.set(type,v);
  const t=ur?['آپ کا بل تیار ہے',type==='refno'?'ریفرنس نمبر':'کنزیومر آئی ڈی','بل دیکھیں، پھر پرنٹ کے آپشن سے پرنٹ یا ڈاؤن لوڈ کریں۔','بل کھولیں','ڈاؤن لوڈ / پرنٹ کے لیے بل کھولیں','دوسرا بل چیک کریں']
  :['Your bill is ready',type==='refno'?'Reference number':'Consumer ID','Open your bill, then use the Print option to print it or save it as PDF.','Open bill','Open bill to download / print','Check another bill'];
  const d=document.createElement('div');d.className='ready';d.setAttribute('role','status');
  d.innerHTML=`<span class="tick">✓</span><h2>${t[0]}</h2><p class="num">${t[1]} <strong dir="ltr">${v}</strong></p><p>${t[2]}</p><button type="button" class="go">${t[3]}</button><button type="button" class="alt">${t[4]}</button><button type="button" class="again">${t[5]}</button>`;
  const open=()=>{
    const remember=f.querySelector('.rem input').checked;
    history.replaceState({billReturn:{source:location.pathname,remember,type,value:remember?v:''}},'','/');
    location.assign(url.href);
  };
  d.querySelector('.go').onclick=open;d.querySelector('.alt').onclick=open;
  d.querySelector('.again').onclick=()=>{d.remove();f.classList.remove('done');f.querySelector('#num').value='';};
  f.classList.add('done');f.append(d);
}

// Prefill the remembered number and focus the bill box
document.querySelectorAll('form.lookup').forEach((f,i)=>{
  const box=f.querySelector('.rem input'),num=f.querySelector('#num'),last=read()[0];
  if(!num)return;
  if(last){f.querySelector(`[data-t="${last[0]}"]`)?.click();num.value=last[1];if(box)box.checked=true;}
  box?.addEventListener('change',()=>{if(!box.checked)save([]);});
  if(!i&&!location.hash)num.focus({preventScroll:true});
});

addEventListener('pageshow',()=>{
  const back=history.state?.billReturn;
  if(!back)return;
  history.replaceState(null,'','/');
  if(back.source!=='/'&&!back.source.endsWith('/index.html')&&!back.source.endsWith('/')){location.replace('/');return;}
  const f=document.querySelector('form.lookup:not([id])');
  if(!f)return;
  f.querySelector('.ready')?.remove();
  f.classList.remove('done');
  const num=f.querySelector('#num'),remember=f.querySelector('.rem input');
  if(!num)return;
  if(back.remember){
    f.querySelector(`[data-t="${back.type}"]`)?.click();
    num.value=back.value;
    if(remember)remember.checked=true;
  }else{
    num.value='';
    if(remember)remember.checked=false;
  }
});

// Show / instead of /index.html in the address bar
if(location.protocol!=='file:'&&location.pathname.endsWith('/index.html'))history.replaceState(null,'',location.pathname.slice(0,-10)+location.search+location.hash);
