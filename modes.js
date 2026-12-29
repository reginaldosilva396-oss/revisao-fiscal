'use strict';
// Modos de treino: por padrão de erro, pré-teste de aula e contraste A × B.
// As notas dadas aqui contam como revisões normais (o FSRS lida com revisões antecipadas).
(function(){
 const R=Revisao,A=App,$=id=>document.getElementById(id),el=A.el,PAT=R.PATTERNS;
 const MAX={pattern:30,contrast:30};
 let mode='day';
 const active=()=>A.state.cards.filter(c=>!A.state.progress[c.id]?.suspended);
 // Ordem de treino: vencidos primeiro, depois os de memória mais fraca, depois os novos
 function order(list){
  const s=A.state,now=Date.now();
  const due=list.filter(c=>s.progress[c.id]?.due&&Date.parse(s.progress[c.id].due)<=now).sort((a,b)=>Date.parse(s.progress[a.id].due)-Date.parse(s.progress[b.id].due));
  const seen=list.filter(c=>s.progress[c.id]?.due&&Date.parse(s.progress[c.id].due)>now).sort((a,b)=>R.retrievability(s.progress[a.id])-R.retrievability(s.progress[b.id]));
  const fresh=list.filter(c=>!s.progress[c.id]?.due);
  return [...due,...seen,...fresh];
 }
 const lessonLabel=l=>{const m=l.match(/^([A-Z]+)-AULA-(\d+)$/);return m?m[1]+' · Aula '+m[2]:l;};
 function groups(){
  const c=active();
  if(mode==='pattern'){
   return Object.entries(PAT).map(([k,v])=>({value:k,label:v,cards:c.filter(x=>String(R.patternOf(x))===k)}));
  }
  if(mode==='contrast'){
   const pool=c.filter(x=>x.type==='par'||R.patternOf(x)===1);
   const subs=[...new Set(pool.map(x=>x.subject))].sort();
   return [{value:'',label:'Todas as matérias',cards:pool},...subs.map(x=>({value:x,label:x,cards:pool.filter(y=>y.subject===x)}))];
  }
  if(mode==='pretest'){
   const out=[],les=new Map(),top=new Map();
   for(const x of c){for(const l of x.lessons||[]){if(!les.has(l))les.set(l,[]);les.get(l).push(x);}const k=x.subject+' · '+x.topic;if(!top.has(k))top.set(k,[]);top.get(k).push(x);}
   for(const [l,v]of [...les.entries()].sort())out.push({value:'L:'+l,label:lessonLabel(l),cards:v,group:'Por aula'});
   for(const [k,v]of [...top.entries()].sort())out.push({value:'T:'+k,label:k,cards:v,group:'Por assunto'});
   return out;
  }
  return [];
 }
 // ---------- pré-teste: matéria → aulas (várias) ou assunto ----------
 const SEM='SEM-AULA'; // botão para os cartões da matéria que não são de uma aula (ex.: prova)
 const lessonNum=l=>{const m=l.match(/-AULA-(\d+)$/);return m?+m[1]:9999;};
 const shortLesson=l=>{const m=l.match(/-AULA-(\d+)$/);return m?'Aula '+m[1]:l===SEM?'Sem aula':l;};
 const ptMem=(k,v)=>{try{if(v===undefined)return JSON.parse(localStorage.getItem('rf-pretest')||'{}')[k];const o=JSON.parse(localStorage.getItem('rf-pretest')||'{}');o[k]=v;localStorage.setItem('rf-pretest',JSON.stringify(o));}catch(e){return undefined;}};
 let ptSel=new Set(),ptTop=new Set(); // aulas marcadas e assuntos marcados
 function ptData(subject){
  const c=active().filter(x=>x.subject===subject),les=new Map(),top=new Map();
  for(const x of c){for(const l of x.lessons?.length?x.lessons:[SEM]){if(!les.has(l))les.set(l,[]);les.get(l).push(x);}if(!top.has(x.topic))top.set(x.topic,[]);top.get(x.topic).push(x);}
  return {les:[...les.entries()].sort((a,b)=>lessonNum(a[0])-lessonNum(b[0])||a[0].localeCompare(b[0])),top:[...top.entries()].sort((a,b)=>a[0].localeCompare(b[0],'pt'))};
 }
 function ptInit(){
  ptN=active().length;const subs=new Map();for(const x of active())subs.set(x.subject,(subs.get(x.subject)||0)+1);
  const ss=$('pt-subject');ss.replaceChildren();
  for(const [k,n]of [...subs.entries()].sort((a,b)=>a[0].localeCompare(b[0],'pt')))ss.append(new Option(k+' ('+n+')',k));
  const last=R.subjectName(ptMem('subject'));if(last&&subs.has(last))ss.value=last;
  ss.onchange=()=>{ptMem('subject',ss.value);ptSel=new Set();ptTop=new Set();ptFill();};
  $('pt-tnone').onclick=()=>{ptTop=new Set();ptTopics();ptCount();};$('pt-weak').onchange=()=>{ptMem('weak',$('pt-weak').checked);ptCount();};$('pt-weak').checked=!!ptMem('weak');
  ptSel=new Set((ptMem('lessons')||[]).filter(l=>ptData(ss.value).les.some(([k])=>k===l)));
  ptFill();
 }
 function ptFill(){
  const d=ptData($('pt-subject').value),box=$('pt-lessons');box.replaceChildren();
  if(!d.les.length)box.append(el('span',{class:'empty',text:'Nenhum cartão desta matéria tem aula marcada. Use o assunto.'}));
  for(const [l,v]of d.les){const b=el('button',{type:'button',class:ptSel.has(l)?'on':''},shortLesson(l),el('small',{text:'('+v.length+')'}));
   b.onclick=()=>{ptSel.has(l)?ptSel.delete(l):ptSel.add(l);b.classList.toggle('on');b.setAttribute('aria-pressed',String(ptSel.has(l)));ptMem('lessons',[...ptSel]);ptTopics();ptCount();};box.append(b);}
  ptTopics();ptCount();
 }
 // cartões das aulas marcadas; sem aula marcada, vazio
 function ptLessonCards(d){const seen=new Set(),out=[];for(const [k,v]of d.les)if(ptSel.has(k))for(const x of v)if(!seen.has(x.id)){seen.add(x.id);out.push(x);}return out;}
 // Assuntos: vários de uma vez. Com aula marcada, só os assuntos dela; sem aula, todos os da matéria.
 function ptTopics(){
  const d=ptData($('pt-subject').value),ids=ptSel.size?new Set(ptLessonCards(d).map(x=>x.id)):null;
  const list=d.top.map(([k,v])=>[k,ids?v.filter(x=>ids.has(x.id)).length:v.length]).filter(([,n])=>n);
  ptTop=new Set([...ptTop].filter(k=>list.some(([t])=>t===k)));
  $('pt-topics').replaceChildren(...list.map(([k,n])=>{
   const i=el('input',{type:'checkbox'});i.checked=ptTop.has(k);i.onchange=()=>{i.checked?ptTop.add(k):ptTop.delete(k);ptTopN();ptCount();};
   return el('label',{class:'pt-opt'},i,el('span',{text:k+' ('+n+')'}));}));
  ptTopN();
 }
 function ptTopN(){const n=ptTop.size;$('pt-tcount').textContent=n>1?n+' assuntos marcados':n?[...ptTop][0]:ptSel.size?'Todos os das aulas marcadas':'Escolher assuntos';$('pt-tnone').hidden=!n;}
 function ptPicked(){
  const sub=$('pt-subject').value,d=ptData(sub),ls=d.les.filter(([k])=>ptSel.has(k)),weak=$('pt-weak').checked;
  let cards=ptSel.size?ptLessonCards(d):ptTop.size?d.top.flatMap(([,v])=>v):[],label=ptLabel(sub,ls);
  if(ptTop.size){cards=cards.filter(x=>ptTop.has(x.topic));label=sub+' · '+(ptTop.size>1?ptTop.size+' assuntos':[...ptTop][0]);}
  if(weak){const w=weakSet();cards=cards.filter(x=>w(x));label+=' · pontos fracos';}
  return {cards,label};
 }
 function ptLabel(sub,ls){const nums=ls.map(([k])=>shortLesson(k).replace('Aula ',''));return sub+' · '+(nums.length>1?'Aulas '+nums.join(', '):ls.length?shortLesson(ls[0][0]):'');}
 // ponto fraco: nunca visto, já errado no app (lapso ou última nota "Errei") ou com chance de lembrar abaixo de 85%
 function weakSet(){
  const s=A.state,last={};for(const h of s.history)if(!h.undone)last[h.cardId]=h.grade;
  return c=>{const p=s.progress[c.id];if(!p||!p.due)return true;if((p.lapses||0)>0||last[c.id]===0)return true;const r=R.retrievability(p);return Number.isFinite(r)&&r<.85;};
 }
 function ptCount(){
  const p=ptPicked(),n=p.cards.length;window.Material?.showPick($('pt-subject').value,[...ptSel].filter(l=>l!==SEM),!!ptTop.size&&!ptSel.size);
  ptRanked=ptRank(p.cards);$('pt-choose').hidden=!n;ptPickN();
 }
 // ---------- escolha dos cartões: quantidade e, se quiser, um por um ----------
 // Ordem: vencidos, os que estão sumindo da memória, os nunca vistos, o resto. Os já vistos hoje vão para o fim.
 let ptRanked=[],ptChosen=new Set(),ptLevel=()=>3;
 const PT_TAG=['vencido','esquecendo','novo','em dia','visto hoje'];
 function ptRank(list){
  const s=A.state,now=Date.now(),today=R.day(new Date()),P=c=>s.progress[c.id]||{},lv=new Map();
  for(const c of list){const p=P(c);lv.set(c.id,p.lastReview&&R.day(p.lastReview)===today?4:!p.due?2:Date.parse(p.due)<=now?0:R.retrievability(p)<.85?1:3);}
  ptLevel=c=>lv.get(c.id);
  return [...list].sort((a,b)=>lv.get(a.id)-lv.get(b.id)||R.retrievability(P(a))-R.retrievability(P(b))||b.priority-a.priority||a.id.localeCompare(b.id));
 }
 // Aplica a quantidade escolhida e refaz a lista de cartões
 function ptPickN(){
  const q=ptMem('qty')??20;
  document.querySelectorAll('#pt-qty button').forEach(b=>{const on=Number(b.dataset.n)===q;b.classList.toggle('on',on);b.setAttribute('aria-pressed',String(on));});
  ptChosen=new Set((q?ptRanked.slice(0,q):ptRanked).map(c=>c.id));
  $('pt-list').replaceChildren(...ptRanked.map(c=>{
   const i=el('input',{type:'checkbox'});i.checked=ptChosen.has(c.id);i.onchange=()=>{i.checked?ptChosen.add(c.id):ptChosen.delete(c.id);ptTotal();};
   return el('label',{class:'pt-card'},i,el('span',{},c.front,el('small',{text:PT_TAG[ptLevel(c)]})));}));
  ptTotal();
 }
 function ptTotal(){
  const n=ptChosen.size,t=ptRanked.length;
  $('pt-count').textContent=!t?ptSel.size||ptTop.size?'Nenhum cartão com essa escolha.':'Marque uma ou mais aulas, ou um ou mais assuntos.':n+' de '+t+(t>1?' cartões escolhidos':' cartão escolhido')+(n?', cerca de '+Math.max(1,Math.round(n*.75))+' min':'');
  $('setup-start').disabled=!n;$('setup-start').textContent=n?'Começar com '+n+(n>1?' cartões':' cartão'):'Começar';
 }
 document.querySelectorAll('#pt-qty button').forEach(b=>b.onclick=()=>{ptMem('qty',Number(b.dataset.n));ptPickN();});
 // lista de assuntos: fecha em Pronto, Esc ou toque fora
 const tbox=$('pt-tbox');$('pt-tok').onclick=()=>{tbox.open=false;};
 document.addEventListener('click',e=>{if(tbox.open&&e.target.isConnected&&!tbox.contains(e.target))tbox.open=false;});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&tbox.open){tbox.open=false;tbox.querySelector('summary').focus();}});
 $('pt-none').onclick=()=>{ptChosen=new Set();$('pt-list').querySelectorAll('input').forEach(i=>i.checked=false);ptTotal();};
 // cartões novos chegaram enquanto a tela de escolha está aberta
 let ptN=0;
 function refresh(){const n=active().length;if(mode==='pretest'&&!A.session&&!$('setup').hidden&&n!==ptN)ptInit();}
 const TEXT={
  pattern:['Tipo de erro','Até 30 cartões do tipo de erro escolhido: primeiro os vencidos, depois os de memória mais fraca. Cartões sem tipo marcado recebem uma sugestão do app; corrija na edição do cartão se estiver errado.'],
  contrast:['Matéria','Cartões de pares que você confunde e tabelas A × B, até 30 por vez.'],
  pretest:['Aula ou assunto','Escolha a matéria, as aulas, os assuntos e quantos cartões quer fazer.'],
 };
 function setMode(m){
  setTimeout(showResume,0);
  mode=m;document.querySelectorAll('[data-mode]').forEach(b=>b.classList.toggle('active',b.dataset.mode===m));
  if(A.session){saveSess();A.setSession(null);$('session-bar').hidden=true;}
  $('day-filters').hidden=m!=='day';$('setup').hidden=m==='day';$('summary').hidden=true;
  document.querySelector('.flashcard').hidden=m!=='day';window.Foco?.visible(m==='day');
  if(m==='day'){A.render();return;}
  const [label,text]=TEXT[m];$('setup-label').textContent=label;$('setup-text').textContent=text;
  $('setup-start').textContent='Começar';$('setup-generic').hidden=m==='pretest';$('pt-pick').hidden=m!=='pretest';
  if(m==='pretest'){ptInit();return;}
  const sel=$('setup-select');sel.replaceChildren();let og=null,grp=null;
  for(const g of groups()){
   if(g.group&&g.group!==grp){grp=g.group;og=el('optgroup',{label:grp});sel.append(og);}
   const o=new Option(g.label+' ('+g.cards.length+')',g.value);o.disabled=!g.cards.length;(og||sel).append(o);
  }
  const first=[...sel.options].find(o=>!o.disabled);if(first)sel.value=first.value;
  $('setup-start').disabled=!first;
 }

 // ---------- sessão salva: fechar o app não perde a revisão ----------
 const SKEY='rf-session';
 function saveSess(){try{const se=A.session;if(se&&se.pos<se.ids.length)localStorage.setItem(SKEY,JSON.stringify({...se,mode,savedAt:Date.now()}));}catch(e){}}
 function clearSess(){try{localStorage.removeItem(SKEY);}catch(e){}}
 function loadSess(){
  try{const x=JSON.parse(localStorage.getItem(SKEY)||'null');
   if(!x||!Array.isArray(x.ids)||!(x.pos<x.ids.length)||Date.now()-(x.savedAt||0)>7*864e5)return null;
   const have=new Set(A.state.cards.map(c=>c.id));if(!x.ids.slice(x.pos).some(id=>have.has(id)))return null;return x;}catch(e){return null;}
 }
 function showResume(){
  const box=$('resume');const x=!A.session&&loadSess();if(!x){box.hidden=true;return;}
  box.hidden=false;box.replaceChildren(
   el('div',{},el('b',{text:'Revisão em andamento'}),el('span',{text:x.title.replace(/^(Revisão|Treino|Contraste|Errados) · /,'')+' — '+x.pos+' / '+x.ids.length})),
   el('div',{class:'resume-actions'},el('button',{class:'primary',text:'Continuar',onclick:resume}),el('button',{text:'Descartar',onclick:()=>{clearSess();showResume();}})));
 }
 function resume(){
  const x=loadSess();if(!x)return showResume();
  mode=x.mode||x.kind||'pretest';delete x.mode;delete x.savedAt;
  document.querySelectorAll('[data-mode]').forEach(b=>b.classList.toggle('active',b.dataset.mode===mode));
  $('day-filters').hidden=true;$('setup').hidden=true;$('summary').hidden=true;$('resume').hidden=true;
  A.setSession(x);$('session-bar').hidden=false;document.querySelector('.flashcard').hidden=false;window.Foco?.visible(false);
  render();if(!$('session-bar').hidden)A.aoTopo($('session-bar'));
 }
 function start(title,ids,kind){
  if(!ids.length)return A.notify('Não há cartões para esse treino.');
  A.notify('');
  A.setSession({kind,title,ids,pos:0,results:{},firstTry:{},seen:{}});
  $('setup').hidden=true;$('summary').hidden=true;$('session-bar').hidden=false;$('resume').hidden=true;
  document.querySelector('.flashcard').hidden=false;window.Foco?.visible(false);
  render();if(!$('session-bar').hidden)A.aoTopo($('session-bar'));
 }
 $('setup-start').onclick=()=>{
  if(mode==='pretest'){const p=ptPicked();if(!ptChosen.size)return A.notify('Escolha pelo menos um cartão.');return start('Revisão · '+p.label,ptRanked.filter(c=>ptChosen.has(c.id)).map(c=>c.id),'pretest');}
  const g=groups().find(x=>x.value===$('setup-select').value);if(!g)return;
  const list=mode==='pretest'?g.cards:order(g.cards);
  start((mode==='pattern'?'Treino ':mode==='pretest'?'Revisão ':'Contraste ')+'· '+g.label,list.slice(0,MAX[mode]).map(c=>c.id),mode);
 };
 function render(){
  const se=A.session;if(!se)return;
  const total=se.ids.length,done=Math.min(se.pos,total);
  $('session-title').textContent=se.title;$('session-count').textContent=done+' / '+total;saveSess();
  $('session-fill').style.width=(total?done/total*100:0)+'%';
  if(se.pos>=total)return summary();
  const c=A.state.cards.find(x=>x.id===se.ids[se.pos]);
  if(!c){se.pos++;return render();}
  if(A.current?.id!==c.id)A.showCard(c);
 }
 function record(id,g,ceOk){
  const se=A.session;if(!se)return;
  if(!(id in se.firstTry))se.firstTry[id]=g>0&&ceOk!==false;
  se.results[id]=g;se.pos++;
  se.seen[id]=(se.seen[id]||0)+1;
  if(g===0&&se.seen[id]<3)se.ids.push(id); // volta no fim do treino
 }
 function summary(){
  const se=A.session,s=A.state;const ids=Object.keys(se.firstTry);
  document.querySelector('.flashcard').hidden=true;$('session-bar').hidden=true;
  const ok=ids.filter(id=>se.firstTry[id]).length,wrong=ids.filter(id=>!se.firstTry[id]);
  const byP=new Map();for(const id of ids){const c=s.cards.find(x=>x.id===id);if(!c)continue;const p=R.patternOf(c);if(!byP.has(p))byP.set(p,{ok:0,n:0});const a=byP.get(p);a.n++;if(se.firstTry[id])a.ok++;}
  const box=$('summary');box.hidden=false;
  const rows=[...byP.entries()].sort((a,b)=>a[0]-b[0]).map(([p,v])=>el('tr',{},el('td',{text:p?PAT[p]:'Sem tipo'}),el('td',{text:v.ok+'/'+v.n}),el('td',{text:Math.round(v.ok/v.n*100)+'%'})));
  // erros com a resposta certa; a matéria aparece uma vez por grupo
  const list=el('div');let lastSubj=null,ol=null;
  for(const id of wrong){const c=s.cards.find(x=>x.id===id);if(!c)continue;
   if(c.subject!==lastSubj){lastSubj=c.subject;list.append(el('p',{class:'wl-subj',text:c.subject}));ol=el('ol',{class:'wrong-list'});list.append(ol);}
   const ans=c.type==='ce'?el('span',{class:'wl-gab',text:c.answer.toUpperCase()}):null;
   const txt=R.cleanBack(c);const short=txt.length>260?txt.slice(0,txt.lastIndexOf(' ',250))+'…':txt;
   ol.append(el('li',{},el('span',{class:'wl-q',text:c.front}),ans,el('span',{class:'wl-a',text:short})));}
  box.replaceChildren(
   el('p',{class:'eyebrow',text:'RESULTADO'}),el('h2',{text:se.title}),
   el('p',{class:'score',text:ok+' de '+ids.length+' certos de primeira ('+(ids.length?Math.round(ok/ids.length*100):0)+'%)'}),
   rows.length?el('table',{class:'pair'},el('tr',{},el('th',{text:'Tipo de erro'}),el('th',{text:'Acertos'}),el('th',{text:'%'})),...rows):null,
   wrong.length?el('h3',{text:'O que você errou'}):el('p',{text:'Nenhum erro de primeira. Bom sinal para o Teste.'}),wrong.length?list:null,
   el('div',{class:'focus-actions'},
    wrong.length?el('button',{class:'primary',text:'Treinar só os errados',onclick:()=>start('Errados · '+se.title,wrong,se.kind)}):null,
    el('button',{text:'Voltar',onclick:()=>setMode(mode)}),
    el('button',{text:'Cartões avulsos',onclick:()=>setMode('day')}))
  );
  A.setSession(null);clearSess();A.aoTopo(box);
 }
 function stop(show=true){A.setSession(null);clearSess();$('session-bar').hidden=true;if(show)setMode(mode);}
 $('session-stop').onclick=()=>{const se=A.session;if(se&&Object.keys(se.firstTry).length){se.ids=se.ids.slice(0,se.pos);summary();}else stop();};
 document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>setMode(b.dataset.mode));
 window.Modes={get mode(){return mode;},resume,refresh,showResume,render,record,order,restore(sess){A.setSession(sess);$('summary').hidden=true;$('setup').hidden=true;$('resume').hidden=true;$('day-filters').hidden=true;window.Foco?.visible(false);$('session-bar').hidden=false;document.querySelector('.flashcard').hidden=false;},start:(title,ids,kind='pattern')=>{document.querySelector('[data-tab="review"]').click();mode=kind;document.querySelectorAll('[data-mode]').forEach(b=>b.classList.toggle('active',b.dataset.mode===kind));$('day-filters').hidden=true;start(title,ids,kind);},setMode};
 setMode('pretest'); // o app abre na escolha de matéria e assunto
})();
