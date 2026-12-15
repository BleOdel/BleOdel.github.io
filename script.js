'use strict';

const get = selector => document.querySelector(selector);
const all = selector => Array.from(document.querySelectorAll(selector));

const toggle = get('.nav-toggle');
const nav = get('.navlinks');
function menu(open) {
  nav.classList.toggle('open',open);
  toggle.setAttribute('aria-expanded',String(open));
}
toggle.addEventListener('click',()=>menu(!nav.classList.contains('open')));
document.addEventListener('click',event=>{
  if (!toggle.contains(event.target)) menu(false);
});
document.addEventListener('keydown',event=>{
  if(event.key==='Escape' && nav.classList.contains('open')) {
    menu(false);
    toggle.focus();
  }
});
document.addEventListener('focusin',event=>{
  if (!event.target.closest('.topbar')) menu(false);
});
if (get('.compare')) setupPortfolio();

function setupPortfolio(){
 const input=get('.compare input');
 let project=0;
 const text=get('.spotlight');
 const overview=text.textContent;
 const trail=get('.trajectory'),haze=get('.haze'),signal=get('.signal');
 const reduced=matchMedia('(prefers-reduced-motion:reduce)');
 function plotSignal(n){
   const centre=624+Math.min(reduced.matches?0:n,90)*3.85;
   const points=['M45 859'];
   for(let i=-50;i<=50;i++){
     const x=centre+i*11;
     if(x<52||x>1200)continue;
     const burst=99*Math.exp(-Math.abs(i)*.295)*Math.cos(i*2.33);
     const detail=(5+17*Math.exp(-Math.abs(i)*.14))*(.6*Math.sin(i*1.41)+.7*Math.sin(i*3.76));
     const y=859-(burst+detail)*Math.min(1,(x-50)/200,(1204-x)/200);
     points.push('L'+x.toFixed(1)+' '+y.toFixed(1));
   }
   const path=points.join(' ')+' L1209 859';
   trail.setAttribute('d',path);
   haze.setAttribute('d',path);
   signal.setAttribute('cx',centre);
   signal.setAttribute('cy',760);
 }
 const focusCopy=[
  'I developed spatial interfaces, object interactions and shared mixed-reality experiences in Unity and C#.',
  'I use machine learning to analyse system telemetry, spot unusual behaviour and investigate potential cyber threats.'
 ];
 // Reserve the tallest caption so the drag handle stays under the pointer.
 const phrase=document.createElement('span');
 phrase.className='phrase';
 text.replaceChildren(phrase);
 for(const copy of [overview,...focusCopy]){
   const measure=document.createElement('span');
   measure.setAttribute('aria-hidden','true');
   measure.className='measure';
   measure.textContent=copy;
   text.append(measure);
 }
 function compare(n){
   input.value=n;
   get('.compare').style.setProperty('--split',n+'%');
   plotSignal(n);
   all('[data-position]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.position===n)));
   input.setAttribute('aria-valuetext',n+'% XR engineering, '+(100-n)+'% cybersecurity');
   const content=n<28?focusCopy[1]:n>72?focusCopy[0]:overview;
   if(phrase.textContent!==content)phrase.textContent=content;
 }
 input.oninput=()=>compare(+input.value);
 all('[data-position]').forEach(b=>b.addEventListener('click',()=>compare(+b.dataset.position)));
 compare(+input.value);

 const items=all('#work > .page > .work-grid > .work-card');
 function pick(i){
   project=(i+3)%3;
   items.forEach((el,j)=>el.hidden=j!==project);
   all('[data-number]').forEach((b,j)=>b.setAttribute('aria-pressed',String(j===project)));
   get('.count').textContent='0'+(project+1)+' / 03'
 }
 const key='featuredProject';
 function selectProject(i) {
   pick(i);
   try { sessionStorage.setItem(key,String(project)); } catch {}
 }
 all('[data-step]').forEach(btn=>btn.addEventListener('click',()=>selectProject(project+Number(btn.dataset.step))));
 all('[data-number]').forEach(btn=>btn.addEventListener('click',()=>selectProject(+btn.dataset.number)));
 all('[data-jump]').forEach(link=>link.addEventListener('click',()=>selectProject(+link.dataset.jump)));
 get('.hero .primary').addEventListener('click',()=>selectProject(+input.value<28?1:0));
 let initial=0;
 try { if(location.hash==='#work') initial=Number(sessionStorage.getItem(key)); } catch {}
 pick([0,1,2].includes(initial)?initial:0);
 const links=all('.navlinks a');
 function markSection(){
   const visible=links.filter(link=>get(link.hash).getBoundingClientRect().top<=innerHeight*.28);
   const bottom=scrollY+innerHeight>=document.documentElement.scrollHeight-3;
   const active=bottom?links.at(-1):visible.at(-1);
   for (const link of links) {
     if (link===active) link.setAttribute('aria-current','location');
     else link.removeAttribute('aria-current');
   }
 }
 window.addEventListener('scroll',markSection,{passive:true});
 window.addEventListener('resize',markSection);
 window.addEventListener('pageshow',()=>{compare(+input.value);markSection();});
 document.body.classList.add('interactive');

}

// With scripting disabled the project examples stay visible.
for (const button of document.querySelectorAll('#toolkit .action')) {
  const example = document.getElementById(button.getAttribute('aria-controls'));
  const area = button.closest('.area').querySelector('h3').textContent;
  const label = button.querySelector('span');
  function setExpanded(expanded) {
    example.hidden = !expanded;
    label.textContent = expanded ? 'Hide example' : 'See example';
    button.setAttribute('aria-label', label.textContent + ' for ' + area);
    button.setAttribute('aria-expanded', String(expanded));
  }
  setExpanded(false);
  button.hidden = false;
  button.addEventListener('click', () => setExpanded(example.hidden));
}
