'use strict';
const $=(s,root=document)=>root.querySelector(s);
const $$=(s,root=document)=>[...root.querySelectorAll(s)];
const header=$('#header');
const updateHeader=()=>header.classList.toggle('scrolled',window.scrollY>16);
updateHeader();
window.addEventListener('scroll',updateHeader,{passive:true});
window.addEventListener('pageshow',updateHeader);window.addEventListener('resize',updateHeader,{passive:true});
const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
if('IntersectionObserver' in window&&!motion.matches){
 document.documentElement.classList.add('motion-ready');
 const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('in-view');observer.unobserve(entry.target)}}),{threshold:0.06,rootMargin:'0px 0px -12px 0px'});
 $$('.perspective-grid > div,.about-photo,.process-steps article,.faq-layout > div,.finish-contact-intro').forEach(el=>{if(!el.classList.contains('reveal'))el.classList.add('reveal')});
 $$('.work-grid .project,.process-steps article').forEach((el,i)=>el.style.setProperty('--reveal-delay',`${(i%2)*65}ms`));
 $$('.reveal').forEach(el=>observer.observe(el));
}
// Only one service expands at once; native details supports keyboard and no-script use.
const services=$$('.service-list details');
services.forEach(el=>el.addEventListener('toggle',()=>{if(el.open)services.forEach(other=>{if(other!==el&&other.open)other.open=false})}));
const concepts={
 hospitality:{name:'Hospitality',image:'hospitality.webp',alt:'Paris café table with coffee, flowers and croissant',description:'A proposed editorial approach for restaurants, cafés and hotels: inviting moments, considered details and imagery that captures the feeling of being there.',services:'Social-first photography / Content strategy / Brand storytelling'},
 beauty:{name:'Beauty & lifestyle',image:'beauty.webp',alt:'Amber skincare packaging on sculptural stone',description:'A visual direction built around ritual, texture and light. Thoughtful compositions and tactile details create a cohesive aesthetic across social formats.',services:'Art direction / Product photography / Social-first creative'},
 retail:{name:'Fashion & retail',image:'retail.webp',alt:'Neutral garments on a minimal atelier rail',description:'An editorial content concept for independent retail and fashion brands, translating product details and visual identity into an intentional social presence.',services:'Creative direction / Editorial photography / Content planning'},
 campaign:{name:'Brand campaigns',image:'campaign.webp',alt:'Pomegranate still life with dramatic shadows',description:'A campaign concept exploring how a single visual idea can evolve into a distinctive set of images, short-form content and brand stories.',services:'Campaign concepts / Art direction / Visual storytelling'}
};
const dialog=$('#project-dialog'),privacy=$('#privacy');
const projectKeys=Object.keys(concepts);let caseIndex=0,caseTrigger=null;
const approachTexts=[
 'Lead with the atmosphere, capture the rituals and translate the experience into a cohesive social-first visual language.',
 'Develop a consistent visual system around light, texture and the quiet details of a daily ritual.',
 'Create an editorial narrative that connects material, silhouette and the distinctive point of view of the brand.',
 'Begin with a single creative idea, then adapt its visual language across a coherent collection of social formats.'
];
function renderCase(index){caseIndex=(index+projectKeys.length)%projectKeys.length;const key=projectKeys[caseIndex],p=concepts[key];$('#project-title').textContent=p.name;$('#project-image').src=$(`[data-project="${key}"] img`).getAttribute('src');$('#project-image').alt=p.alt;$('#project-description').textContent=p.description;$('#project-services').textContent=p.services;$('#case-approach').textContent=approachTexts[caseIndex];const n=String(caseIndex+1).padStart(2,'0');$('#project-label').textContent='Concept study / '+n;$('#case-count').textContent=n+' / 04';dialog.scrollTop=0;}
$$('[data-project]').forEach(btn=>btn.addEventListener('click',()=>{caseTrigger=btn;renderCase(projectKeys.indexOf(btn.dataset.project));dialog.showModal();$('.dialog-close',dialog).focus({preventScroll:true});}));
$('#case-prev').addEventListener('click',()=>{renderCase(caseIndex-1);$('.dialog-close',dialog).focus({preventScroll:true});});$('#case-next').addEventListener('click',()=>{renderCase(caseIndex+1);$('.dialog-close',dialog).focus({preventScroll:true});});
dialog.addEventListener('close',()=>{if(caseTrigger)caseTrigger.focus({preventScroll:true});});
$$('[data-privacy]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();privacy.showModal();$('.dialog-close',privacy).focus()}));
[dialog,privacy].forEach(d=>{ $('.dialog-close',d).addEventListener('click',()=>d.close());d.addEventListener('click',e=>{if(e.target!==d)return;const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}) });
$('#project-contact').addEventListener('click',()=>dialog.close());
const form=$('#enquiry'),status=$('#form-status'),copy=$('#copy-enquiry');let draft='';
function closeReview(){form.classList.remove('reviewing');status.hidden=true;draft='';}
form.addEventListener('submit',e=>{e.preventDefault();if(!form.reportValidity())return;const data=new FormData(form);const get=k=>String(data.get(k)||'').trim();
 draft=`Hello Sososha,\n\nI’d love to discuss a potential project.\n\nName: ${get('name')}\nEmail: ${get('email')}\nCompany / Brand: ${get('company')}\nProject type: ${get('type')}\nEstimated budget: ${get('budget')||'Not specified'}\n\nProject details:\n${get('details')}\n\nThank you,\n${get('name')}`;
 const summary=$('#review-summary');summary.replaceChildren();for(const [label,key] of [['Name','name'],['Brand','company'],['Email','email'],['Service','type'],['Budget','budget']]){const dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=label;dd.textContent=get(key)||'Not specified';summary.append(dt,dd)}
 $('#review-description').textContent=get('details');$('.review-details').open=false;$('#email-draft').href='mailto:contact@so-sosha.com?subject='+encodeURIComponent('Project enquiry — '+get('company'))+'&body='+encodeURIComponent(draft);$('#review-feedback').textContent='';copy.textContent='Copy enquiry';form.classList.add('reviewing');status.hidden=false;$('h3',status).focus({preventScroll:true});if(form.getBoundingClientRect().top<65)form.scrollIntoView({block:'start',behavior:'auto'});
});
$('#edit-enquiry').addEventListener('click',()=>{closeReview();$('#enquiry-name').focus({preventScroll:true});});
form.addEventListener('input',()=>{if(!status.hidden)closeReview();});
copy.addEventListener('click',async()=>{if(!draft)return;try{if(navigator.clipboard&&window.isSecureContext){await navigator.clipboard.writeText(draft)}else{const t=document.createElement('textarea');t.value=draft;t.style.position='fixed';t.style.opacity='0';document.body.append(t);t.select();const ok=document.execCommand('copy');t.remove();if(!ok)throw Error('Copy unavailable')}$('#review-feedback').textContent='Enquiry copied.';copy.textContent='Copied'}catch{$('#review-feedback').textContent='Copy unavailable — open the email draft instead.'}});
$('#year').textContent=new Date().getFullYear();
// Native compact single-screen enquiry, with review and email handoff.
form.querySelector('button[type=submit]').disabled=false;
function updateParis(){try{const time=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Paris',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(new Date());$('#paris-time').textContent=`It’s ${time} there.`;}catch{}}
updateParis();setInterval(updateParis,30000);
// Keep a single answer expanded in the FAQ.
const questions = $$('.faq-list details');
questions.forEach(question => question.addEventListener('toggle', () => {
  if (question.open) questions.forEach(other => {
    if (other !== question) other.open = false;
  });
}));
