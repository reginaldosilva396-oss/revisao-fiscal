'use strict';
// Revisões e reforços pendentes da meta do Guruja, com sessão curta e pronta. O app não cobra nada além do que o Guruja já pediu:
// as aulas antigas da mesma matéria entram na própria sessão (até 5 cartões), sem tarefa diária à parte.
// A lista vem de lotes/meta.json (sem notas nem percentuais: o repositório é público). O que você marca como feito fica em settings e sincroniza.
(function(){
 const R=Revisao,A=App,el=A.el,box=document.getElementById('hoje');
 const CKEY='rf-meta',SIZE=20,OLD=5,REST_DAYS=3,DAY=864e5,SHOW=3;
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

 // ---------- sessão ----------
 // Vencidos, depois os que estão sumindo da memória, depois os nunca vistos, depois o resto. O que já foi visto hoje não repete.
 function rank(list){
  const s=A.state,now=Date.now(),today=R.day(new Date()),P=c=>s.progress[c.id]||{};
  const lvl=c=>{const p=P(c);return !p.due?2:Date.parse(p.due)<=now?0:R.retrievability(p)<.85?1:3;};
  return list.filter(c=>!(P(c).lastReview&&R.day(P(c).lastReview)===today)).sort((a,b)=>lvl(a)-lvl(b)||R.retrievability(P(a))-R.retrievability(P(b))||b.priority-a.priority||a.id.localeCompare(b.id));
 }
 // Aulas antigas da mesma matéria. Fica fora: aula da própria atividade, aula com teste pendente e cartão visto há menos de 3 dias.
 function oldOnes(a,own){
  const s=A.state,now=Date.now(),set=new Set(meta.maintenance.flat()),skip=new Set([...(a.lessons||[]),...meta.tests.filter(t=>!isDone(t.id)).flatMap(t=>t.lessons)]),mine=new Set(own.map(c=>c.id));
  return rank(active().filter(c=>{const l=c.lessons||[],p=s.progress[c.id];
   return c.subject===a.subject&&!mine.has(c.id)&&l.some(x=>set.has(x))&&!l.some(x=>skip.has(x))&&!(p?.lastReview&&now-Date.parse(p.lastReview)<REST_DAYS*DAY);}));
 }
 function sessionOf(a){
  const all=cardsOf(a),own=rank(all);if(!own.length)return [];
  const old=oldOnes(a,all).slice(0,OLD);
  return [...own.slice(0,SIZE-old.length),...old].map(c=>c.id);
 }

 // ---------- tela ----------
 function row(a){
  const cs=cardsOf(a),ids=isDone(a.id)?[]:sessionOf(a),ps=pdfs(a),done=isDone(a.id);
  return el('li',{class:'hj-row'+(done?' done':'')},
   el('div',{class:'hj-txt'},el('small',{text:a.subject}),el('b',{text:a.title}),
    ps.length&&!done?el('div',{class:'hj-pdfs'},...ps.map(pdfLink)):null,
    !cs.length&&!done?el('span',{class:'hj-none',text:ps.length?'Ainda sem cartões. Use o resumo.':'Ainda sem cartões nem resumo no app.'}):null),
   el('div',{class:'hj-act'},
    ids.length?el('button',{class:'primary',text:'Revisar ('+Math.max(1,Math.round(ids.length*.75))+' min)','aria-label':'Revisar '+a.title+', '+ids.length+' cartões',onclick:()=>go('Revisão · '+a.title,ids)}):null,
    el('button',{text:done?'Desfazer':'Já fiz','aria-label':(done?'Desfazer: ':'Já fiz: ')+a.title,onclick:()=>toggle(a.id)})));
 }
 function section(title,list){
  const has=a=>cardsOf(a).length?0:1,open=list.filter(a=>!isDone(a.id)).sort((a,b)=>has(a)-has(b)),show=all?[...open,...list.filter(a=>isDone(a.id))]:open.slice(0,SHOW);
  return el('div',{class:'hj-sec'},el('h3',{},title,el('small',{text:open.length?open.length+(open.length>1?' pendentes':' pendente'):'em dia'})),
   show.length?el('ul',{},...show.map(row)):null);
 }
 function update(){
  if(!box||!A.state)return;
  box.hidden=!!A.session;if(A.session)return;
  if(!meta){box.replaceChildren(el('h2',{text:'Revisões do Guruja'}),el('p',{class:'note',text:'A lista da meta aparece aqui depois da primeira abertura com internet.'}));return;}
  const rev=meta.activities.filter(a=>a.kind==='revisao'),ref=meta.activities.filter(a=>a.kind==='reforco'),tests=meta.tests.filter(t=>all||!isDone(t.id));
  box.replaceChildren(
   el('div',{class:'hj-head'},el('h2',{text:'Revisões do Guruja'}),el('span',{text:'Meta '+meta.meta+' · lista de '+new Date(meta.updatedAt+'T12:00').toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit'})})),
   section('Revisões da meta',rev),section('Reforços',ref),
   tests.length?el('div',{class:'hj-sec'},el('h3',{text:'Testes pendentes'}),el('p',{class:'note',text:'O app não mistura estas aulas nas outras revisões até você fazer o teste.'}),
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
