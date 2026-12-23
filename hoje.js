'use strict';
// Hoje: revisões e reforços pendentes da meta do Guruja, com a sessão pronta, e manutenção diária das aulas antigas.
// A lista vem de lotes/meta.json (sem notas nem percentuais: o repositório é público). O que você marca como feito fica em settings e sincroniza.
(function(){
 const R=Revisao,A=App,el=A.el,box=document.getElementById('hoje');
 const CKEY='rf-meta',MKEY='rf-manutencao',MAX=40,MAINT=15,REST_DAYS=3,DAY=864e5,SHOW=3;
 let meta=null,all=false;
 const read=k=>{try{return JSON.parse(localStorage.getItem(k)||'null');}catch{return null;}};
 const write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));}catch{}};
 const valid=m=>m&&m.schemaVersion===1&&['activities','tests','maintenance'].every(k=>Array.isArray(m[k]));
 const doneMap=()=>A.state?.settings?.metaDone||{};
 const isDone=id=>!!doneMap()[id];
 function toggle(id){
  const n=structuredClone(A.state),d={...(n.settings.metaDone||{})};
  if(d[id])delete d[id];else d[id]=new Date().toISOString();
  // guarda só o que ainda está na lista, para não crescer a cada meta
  const ids=new Set([...meta.activities,...meta.tests].map(x=>x.id));for(const k of Object.keys(d))if(!ids.has(k))delete d[k];
  n.settings={...n.settings,metaDone:d,changedAt:new Date().toISOString()};A.persist(n);
 }
 const active=()=>A.state.cards.filter(c=>!A.state.progress[c.id]?.suspended);
 function cardsOf(a){
  const ls=new Set(a.lessons||[]),tp=new Set(a.topics||[]);
  return active().filter(c=>(c.lessons||[]).some(l=>ls.has(l))||(c.subject===a.subject&&tp.has(c.topic)));
 }
 const pdfs=a=>window.Material?.forLessons(a.lessons)||[];
 const pdfLink=p=>el('a',{class:'hj-pdf',href:'https://drive.google.com/file/d/'+p.id+'/view',target:'_blank',rel:'noopener',text:'Resumo: '+p.aulas});
 function go(title,ids){Modes.start(title,ids,'pretest');document.getElementById('session-bar').scrollIntoView({block:'start'});}

 // ---------- manutenção ----------
 // Um cartão por bloco de aulas, em rodízio: primeiro o que a memória está perdendo. Fica fora: aula com teste pendente e cartão visto há menos de 3 dias.
 function pick(){
  const s=A.state,now=Date.now(),blocked=new Set(meta.tests.filter(t=>!isDone(t.id)).flatMap(t=>t.lessons));
  const used=new Set(),groups=meta.maintenance.map(ls=>{
   const set=new Set(ls);
   return active().filter(c=>{const l=c.lessons||[],p=s.progress[c.id];
    return l.some(x=>set.has(x))&&!l.some(x=>blocked.has(x))&&!(p?.lastReview&&now-Date.parse(p.lastReview)<REST_DAYS*DAY);
   }).sort((a,b)=>R.retrievability(s.progress[a.id])-R.retrievability(s.progress[b.id])||b.priority-a.priority||a.id.localeCompare(b.id));
  });
  const out=[];
  while(out.length<MAINT&&groups.some(g=>g.length))for(const g of groups){
   let c;while((c=g.shift())&&used.has(c.id));
   if(c&&out.length<MAINT){used.add(c.id);out.push(c.id);}
  }
  return out;
 }
 // A lista do dia não muda depois de começada
 function maintenance(){
  const today=R.day(new Date()),have=new Set(active().map(c=>c.id));let m=read(MKEY);
  if(!m||m.day!==today||!Array.isArray(m.ids)||!m.started)m={day:today,ids:pick(),started:false};
  const seen=new Set(R.live(A.state).filter(h=>R.day(h.at)===today).map(h=>h.cardId));
  const ids=m.ids.filter(id=>have.has(id));
  return {ids,left:m.started?ids.filter(id=>!seen.has(id)):ids,start(){write(MKEY,{day:today,ids,started:true});}};
 }

 // ---------- tela ----------
 function row(a){
  const cs=cardsOf(a),ps=pdfs(a),done=isDone(a.id);
  return el('li',{class:'hj-row'+(done?' done':'')},
   el('div',{class:'hj-txt'},el('small',{text:a.subject}),el('b',{text:a.title}),
    ps.length&&!done?el('div',{class:'hj-pdfs'},...ps.map(pdfLink)):null,
    !cs.length&&!done?el('span',{class:'hj-none',text:ps.length?'Ainda sem cartões. Use o resumo.':'Ainda sem cartões nem resumo no app.'}):null),
   el('div',{class:'hj-act'},
    cs.length&&!done?el('button',{class:'primary',text:'Revisar '+Math.min(MAX,cs.length),'aria-label':'Revisar '+a.title,onclick:()=>go('Revisão · '+a.title,Modes.order(cs).slice(0,MAX).map(c=>c.id))}):null,
    el('button',{text:done?'Desfazer':'Já fiz','aria-label':(done?'Desfazer: ':'Já fiz: ')+a.title,onclick:()=>toggle(a.id)})));
 }
 function section(title,list){
  const open=list.filter(a=>!isDone(a.id)),show=all?[...open,...list.filter(a=>isDone(a.id))]:open.slice(0,SHOW);
  return el('div',{class:'hj-sec'},el('h3',{},title,el('small',{text:open.length?open.length+(open.length>1?' pendentes':' pendente'):'em dia'})),
   show.length?el('ul',{},...show.map(row)):null);
 }
 function update(){
  if(!box||!A.state)return;
  box.hidden=!!A.session;if(A.session)return;
  if(!meta){box.replaceChildren(el('h2',{text:'Hoje'}),el('p',{class:'note',text:'A lista da meta aparece aqui depois da primeira abertura com internet.'}));return;}
  const m=maintenance(),rev=meta.activities.filter(a=>a.kind==='revisao'),ref=meta.activities.filter(a=>a.kind==='reforco'),tests=meta.tests.filter(t=>all||!isDone(t.id));
  const finished=m.ids.length>0&&!m.left.length;
  box.replaceChildren(
   el('div',{class:'hj-head'},el('h2',{text:'Hoje'}),el('span',{text:'Meta '+meta.meta+' · lista de '+new Date(meta.updatedAt+'T12:00').toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit'})})),
   el('div',{class:'hj-maint'+(finished?' done':'')},
    el('div',{},el('b',{text:'Manutenção das aulas antigas'}),el('span',{text:finished?'Feita hoje.':m.ids.length?m.left.length+' cartões, cerca de 10 minutos':'Nada para hoje.'})),
    m.left.length?el('button',{class:'primary',text:m.left.length<m.ids.length?'Continuar':'Começar',onclick:()=>{m.start();go('Manutenção das aulas antigas',m.left);}}):null),
   section('Revisões da meta',rev),section('Reforços',ref),
   tests.length?el('div',{class:'hj-sec'},el('h3',{text:'Testes pendentes'}),el('p',{class:'note',text:'Estas aulas ficam fora da manutenção até você fazer o teste.'}),
    el('ul',{},...tests.map(t=>el('li',{class:'hj-row'+(isDone(t.id)?' done':'')},el('div',{class:'hj-txt'},el('small',{text:t.subject}),el('b',{text:t.title})),el('div',{class:'hj-act'},el('button',{text:isDone(t.id)?'Desfazer':'Já fiz','aria-label':(isDone(t.id)?'Desfazer teste: ':'Já fiz o teste: ')+t.title,onclick:()=>toggle(t.id)})))))):null,
   el('button',{class:'link-btn hj-all',text:all?'Mostrar menos':'Ver a lista completa','aria-expanded':String(all),onclick:()=>{all=!all;update();}}));
 }
 async function load(){
  if(!navigator.onLine)return;
  try{const r=await fetch('./lotes/meta.json?t='+Date.now(),{cache:'no-store'});if(!r.ok)return;const m=await r.json();if(!valid(m))return;meta=m;write(CKEY,m);update();}catch(e){console.warn('Meta',e);}
 }
 // a janela some durante uma sessão, para o cartão ficar no topo
 const set=A.setSession;A.setSession=v=>{set(v);update();};
 const c=read(CKEY);if(valid(c))meta=c;
 window.Hoje={update};
 update();load();
 window.addEventListener('online',load);
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')load();});
})();
