const menuButton=document.querySelector('.menu-toggle');
const menu=document.querySelector('#menu');
function closeMenu(){menu.classList.remove('open');menuButton.setAttribute('aria-expanded','false')}
menuButton.addEventListener('click',()=>{const open=menuButton.getAttribute('aria-expanded')!=='true';menuButton.setAttribute('aria-expanded',String(open));menu.classList.toggle('open',open)});
menu.querySelectorAll('a').forEach(a=>a.addEventListener('click',closeMenu));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.classList.contains('open')){closeMenu();menuButton.focus()}});
const dialog=document.querySelector('#lightbox');
if(dialog){
 document.querySelectorAll('[data-photo]').forEach(button=>button.addEventListener('click',()=>{dialog.querySelector('img').src=button.dataset.photo;dialog.querySelector('img').alt=button.querySelector('img').alt;dialog.querySelector('p').textContent=button.dataset.caption;dialog.showModal()}));
 dialog.querySelector('.close').addEventListener('click',()=>dialog.close());
 dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close()});
}
function buildInquiryUrl(data, now=new Date()){
 const name=String(data.name||'').trim();const event=String(data.event||'');const date=String(data.date||'');const extra=String(data.message||'').trim();const guests=Number(data.guests);
 const allowed=['Aniversário','Encontro familiar','Confraternização','Outro evento','Pernoite'];
 if(!name||name.length>100)throw new Error('Informe um nome com até 100 caracteres.');
 if(!allowed.includes(event))throw new Error('Selecione um tipo de encontro válido.');
 const parts=date.split('-').map(Number);const selected=new Date(parts[0],parts[1]-1,parts[2]);const today=new Date(now.getFullYear(),now.getMonth(),now.getDate());
 if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||selected.getFullYear()!==parts[0]||selected.getMonth()!==parts[1]-1||selected.getDate()!==parts[2]||selected<today)throw new Error('Informe uma data válida, a partir de hoje.');
 if(!Number.isInteger(guests)||guests<1||guests>(event==='Pernoite'?100:180))throw new Error('Confira a quantidade de pessoas: até 100 para pernoite ou 180 para eventos.');
 if(extra.length>1500)throw new Error('Use até 1.500 caracteres na mensagem.');
 let message=`Olá! Gostaria de consultar a disponibilidade do Lima’s Village. Meu nome é ${name}. Tenho interesse em ${event.toLowerCase()} em ${date.split('-').reverse().join('/')}, para ${guests} pessoas. Poderiam me enviar um orçamento?`;
 if(extra)message+=`\n\n${extra}`;
 return `https://wa.me/5521997199999?text=${encodeURIComponent(message)}`;
}
const form=document.querySelector('#inquiry');
if(form){
 const dateField=form.querySelector('#date');const today=new Date();dateField.min=`${today.getFullYear()}-${String(today.getMonth()+1).padStart(2,'0')}-${String(today.getDate()).padStart(2,'0')}`;
 const eventField=form.querySelector('#event');const guestField=form.querySelector('#guests');
 const updateLimit=()=>{guestField.max=eventField.value==='Pernoite'?'100':'180'};eventField.addEventListener('change',updateLimit);updateLimit();
 const submitButton=form.querySelector('button[type="submit"]');submitButton.disabled=false;
 form.addEventListener('submit',event=>{event.preventDefault();updateLimit();if(!form.reportValidity())return;const status=form.querySelector('#form-status');try{const url=buildInquiryUrl(Object.fromEntries(new FormData(form)));window.open(url,'_blank','noopener,noreferrer');status.textContent='Continue no WhatsApp e envie a mensagem para iniciar a consulta. Se a conversa não abrir, use o botão de WhatsApp ao lado.'}catch(error){status.textContent=error.message}});
}
const reviewTrack=document.querySelector('#review-track');
if(reviewTrack){
 const previous=document.querySelector('#review-prev');const next=document.querySelector('#review-next');
 const count=reviewTrack.querySelectorAll('.review-card').length;
 const step=()=>reviewTrack.querySelector('.review-card').getBoundingClientRect().width+parseFloat(getComputedStyle(reviewTrack).gap);
 function update(){const first=Math.round(reviewTrack.scrollLeft/step())+1;const visible=Math.max(1,Math.round(reviewTrack.clientWidth/step()));previous.disabled=reviewTrack.scrollLeft<4;next.disabled=reviewTrack.scrollLeft+reviewTrack.clientWidth>=reviewTrack.scrollWidth-4;document.querySelector('#review-position').textContent=`Depoimentos ${first}${visible>1?'–'+Math.min(count,first+visible-1):''} de ${count}`}
 function move(direction){reviewTrack.scrollBy({left:direction*step(),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})}
 previous.addEventListener('click',()=>move(-1));next.addEventListener('click',()=>move(1));reviewTrack.addEventListener('scroll',update,{passive:true});window.addEventListener('resize',update);reviewTrack.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();move(e.key==='ArrowRight'?1:-1)}});update();
}
const video=document.querySelector('video');
if(video)new IntersectionObserver(entries=>{if(!entries[0].isIntersecting)video.pause()},{threshold:0.1}).observe(video);
const footer=document.querySelector('footer');
const floating=document.querySelector('.floating');
if(footer&&floating)new IntersectionObserver(entries=>floating.classList.toggle('at-footer',entries[0].isIntersecting),{threshold:0.05}).observe(footer);
// A restrained opening animation keeps the inquiry buttons fully readable.
if (document.body.classList.contains('page-index') && typeof Element.prototype.animate === 'function') {
 const homeHero=document.querySelector('.hero');
 const homePhoto=homeHero?.querySelector('.hero-photo');
 const homeMotion=matchMedia('(prefers-reduced-motion: reduce)');
 let photoMotion=null,homeFrame=0;
 function updateHomeOpening(){homeFrame=0;if(!photoMotion)return;const top=homeHero.getBoundingClientRect().top;const headerHeight=document.querySelector('header').offsetHeight;const progress=Math.max(0,Math.min(1,(headerHeight-top)/homeHero.offsetHeight));photoMotion.currentTime=progress*1000}
 function queueHomeOpening(){if(!homeFrame)homeFrame=requestAnimationFrame(updateHomeOpening)}
 function setupHomeOpening(){if(photoMotion)photoMotion.cancel();photoMotion=null;if(homePhoto&&!homeMotion.matches){photoMotion=homePhoto.animate([{transform:'scale(1.045)'},{transform:'scale(1)'}],{duration:1000,fill:'both',easing:'linear'});photoMotion.pause();updateHomeOpening()}}
 window.addEventListener('scroll',queueHomeOpening,{passive:true});window.addEventListener('resize',queueHomeOpening,{passive:true});homeMotion.addEventListener('change',setupHomeOpening);setupHomeOpening();
}
