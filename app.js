'use strict';
// Interface principal: estado, cartão atual, notas, desfazer, biblioteca, edição, importação e backup.
const R=Revisao,KEY='revisao-fiscal-v1',PREV=KEY+'-previous',BOLSO='revisao-de-bolso-2026-11-14';
const $=id=>document.getElementById(id);let s,current,editing,revealed=false,ceAnswer=null,lastUndo=null,session=null;
const notify=t=>$('message').textContent=t;
const el=(tag,props={},...kids)=>{const e=document.createElement(tag);for(const [k,v]of Object.entries(props)){if(k==='class')e.className=v;else if(k==='text')e.textContent=v;else if(k.startsWith('on'))e[k]=v;else e.setAttribute(k,v);}for(const k of kids)if(k!=null)e.append(k);return e;};
try{s=localStorage.getItem(KEY)?R.validateBackup(JSON.parse(localStorage.getItem(KEY))):R.empty();}catch(e){s=null;notify('Dados locais não puderam ser lidos. Exporte os dados brutos antes de restaurar um backup. '+e.message);}
function persist(next){try{localStorage.setItem(KEY,JSON.stringify(next));s=next;render();window.Sync?.changed();window.Dash?.refresh();return true;}catch(e){notify('Não foi possível salvar. A operação não foi aplicada: '+e.message);return false;}}
function download(name,data){const a=document.createElement('a'),url=URL.createObjectURL(new Blob([typeof data==='string'?data:JSON.stringify(data,null,2)],{type:'application/json'}));a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);}
function safety(withFile=true){const raw=localStorage.getItem(KEY);if(raw){localStorage.setItem(PREV,raw);if(withFile)download('revisao-fiscal-antes-da-alteracao.json',raw);}}

// ---------- exibição do cartão ----------
const PAT=R.PATTERNS;
function correctionNode(text){
 const p=document.createDocumentFragment();let rest=String(text||'');const re=/\[-(.*?)-\]|\{\+(.*?)\+\}/g;let m,last=0;
 while((m=re.exec(rest))){if(m.index>last)p.append(rest.slice(last,m.index));p.append(m[1]!==undefined?el('del',{text:m[1]}):el('ins',{text:m[2]}));last=re.lastIndex;}
 if(last<rest.length)p.append(rest.slice(last));return p;
}
// rótulo curto antes dos dois-pontos em destaque ("Ano 1: …")
// Cores com significado fixo: dourado = guardar, coral = armadilha. Escolha em core.js (destaques).
const ALERTA=/^(Cuidado|Atenção|Exceção|Exceções|Erro comum|Pegadinhas?|Pegadinhas? da banca|Outras pegadinhas.*|É o contrário)$/i;
function rico(x,d){return d?R.marcar(x,d.lista,d.feitos).map(p=>p.k?el('mark',{class:p.k==='w'?'mk-w':'mk-k',text:p.x}):document.createTextNode(p.x)):[document.createTextNode(x)];}
function labeled(tag,attrs,x,d){
 const m=String(x).match(/^([^:()]{2,48}):\s+(.+)$/s);
 return m?el(tag,attrs,el('b',ALERTA.test(m[1])?{class:'lb-w',text:m[1]+': '}:{text:m[1]+': '}),el('span',{},...rico(m[2],d))):el(tag,attrs,...rico(String(x),d));
}
function backNodes(text,subject){
 const d={lista:R.destaques(text,subject),feitos:new Set()};
 const nos=R.backBlocks(text).map(b=>{
  if(b.t==='ul'||b.t==='ol')return el(b.t,{class:'back-list'},...b.items.map(x=>labeled('li',{},x,d)));
  if(b.t==='entry')return el('div',{class:'back-entry'},...b.rows.map(([k,x])=>el('div',{class:k==='C'?'c':'d'},el('b',{text:k}),el('span',{text:x}))));
  if(b.t==='head')return el('p',{class:'back-intro'+(ALERTA.test(b.text.replace(/:$/,''))?' lb-w':''),text:b.text});
  if(b.t==='outro')return el('p',{class:'back-outro',text:b.text});
  return labeled('p',{},b.text,d);
 });
 // a resposta direta (primeira linha) ganha a faixa dourada
 const a=nos[0],r=a&&(a.tagName==='UL'?a.firstElementChild:a.tagName==='P'&&!a.classList.contains('back-outro')?a:null);
 if(r&&!/^(Fonte|Exemplo|Ex\.):/.test(r.textContent))r.classList.add('resposta');
 return nos;
}
function tableNode(t){
 // no celular a tabela vira blocos empilhados (critério → A e B), sem estourar a margem
 const wrap=el('div',{class:'pair-wrap'});
 const stack=el('div',{class:'pair-stack'},...t.rows.map(r=>el('div',{class:'ps-row'},el('b',{text:String(r[0])}),el('div',{class:'ps-line'},el('span',{class:'ps-k',text:t.a||'A'}),el('span',{text:String(r[1])})),el('div',{class:'ps-line'},el('span',{class:'ps-k b',text:t.b||'B'}),el('span',{text:String(r[2])})))));
 wrap.append(tableNode0(t),stack);return wrap;
}
function tableNode0(t){
 const tb=el('table',{class:'pair'}),head=el('tr',{},el('th',{text:'Critério'}),el('th',{text:t.a||'A'}),el('th',{text:t.b||'B'}));tb.append(head);
 for(const r of t.rows)tb.append(el('tr',{},...r.map((x,i)=>el(i?'td':'th',{text:String(x)}))));return tb;
}
function sources(c){$('sources').replaceChildren(...c.sources.map(src=>{const li=el('li');if(/^https?:\/\//.test(src))li.append(el('a',{href:src,target:'_blank',rel:'noopener',text:src.replace(/^https?:\/\/(www\.)?/,'')}));else li.textContent=src;return li;}));}
function patternLabel(c){const p=c.pattern||R.guessPattern(c);return p?(PAT[p]+(c.pattern?'':' (sugerido)')):'';}
const hintOf=c=>c?(c.hint||(window.DICAS&&Object.hasOwn(window.DICAS,c.id)?window.DICAS[c.id]:'')):'';
function toggleHint(){if(!hintOf(current)||revealed)return;const h=$('hint');h.hidden=!h.hidden;$('hint-btn').setAttribute('aria-expanded',String(!h.hidden));}
function showCard(c){
 current=c;revealed=false;ceAnswer=null;
 $('answer').hidden=true;$('grades').hidden=true;$('hint').hidden=true;
 const isCe=c&&c.type==='ce';
 $('reveal').hidden=!c||isCe;$('ce-choice').hidden=!isCe;$('hint-btn').hidden=!hintOf(c);$('hint-btn').setAttribute('aria-expanded','false');$('edit-current').hidden=!c;
 const pl=c?patternLabel(c):'';$('pattern-chip').hidden=!pl;$('pattern-chip').textContent=pl;
 if(!c)return;
 $('front').textContent=c.front;
 $('cardmeta').textContent=c.subject+' / '+c.topic+(isCe?' · Certo ou Errado?':'')+(c.kind==='complementar'?' · revisão complementar':c.kind==='erro'?' · erro no Tec':'');
 $('hint').replaceChildren(el('strong',{text:'Dica: '}),document.createTextNode(hintOf(c)));
 $('back').replaceChildren(...backNodes(R.cleanBack(c),c.subject));
 $('explanation').textContent=c.explanation||'';
 $('correction').replaceChildren();if(c.correction)$('correction').append(el('span',{class:'eyebrow',text:'CORREÇÃO '}),correctionNode(c.correction));
 $('table').replaceChildren();if(c.type==='par'&&c.table)$('table').append(tableNode(c.table));
 $('law-box').hidden=!c.law;$('law').textContent=c.law||'';
 $('verdict').textContent='';$('verdict').className='verdict';
 sources(c);
}
function reveal(){
 if(!current||revealed)return;revealed=true;
 $('answer').hidden=false;$('grades').hidden=false;$('hint-btn').hidden=true;$('reveal').hidden=true;$('ce-choice').hidden=true;
 const pv=R.preview(s,current.id);
 document.querySelectorAll('[data-grade]').forEach(b=>{b.querySelector('.when').textContent=R.intervalLabel(pv[b.dataset.grade]);b.classList.remove('suggest');});
 // errou hoje (reaprendendo): todas as notas positivas dão 'amanhã'; avisa o porquê
 {const p=s.progress[current.id];$('grade-note').hidden=!(p&&(p.state==='learning'||p.state==='relearning')&&pv[5]<=1);}
 if(current.type==='ce'&&!ceAnswer){$('verdict').replaceChildren(el('strong',{text:'Gabarito'}),el('span',{text:current.answer.toUpperCase()}));$('verdict').className='verdict neutral';}
 if(current.type==='ce'&&ceAnswer){
  const ok=ceAnswer===current.answer;
  $('verdict').replaceChildren(el('strong',{text:ok?'✓ Acertou':'✗ Errou'}),el('span',{text:'Gabarito: '+current.answer.toUpperCase()+(ok?'':' · você marcou '+ceAnswer)}));
  $('verdict').className='verdict '+(ok?'ok':'bad');
  document.querySelector(ok?'[data-grade="4"]':'[data-grade="0"]').classList.add('suggest');
 }
 const info=window.Infograficos?.match(current);$('info-link').hidden=!info;$('info-link').onclick=()=>info&&window.Infograficos.open(info);
 window.Material?.showFor(current);
}
// cartão novo ou sessão nova: começa pelo alto, sem ficar atrás do cabeçalho fixo
function aoTopo(e){setTimeout(()=>{const h=document.querySelector('header').offsetHeight+8,y=e.getBoundingClientRect().top;if(y<h||y>innerHeight*.6)scrollBy(0,y-h);},40);} // espera o Voltar entrar no cabeçalho
function grade(g){
 if(!current||!s||!revealed)return;
 const id=current.id,before=s,sess=session?structuredClone(session):null;
 const next=R.review(s,id,g);
 if(session)window.Modes?.record(id,g,ceAnswer?ceAnswer===current.answer:null);
 current=null;
 if(persist(next)){lastUndo={before,sess};$('undo').hidden=false;const p=s.progress[id];notify(p.interval===0?'Volta ainda hoje, no fim da fila.':'Revisão salva. Próxima: '+new Date(p.due).toLocaleDateString('pt-BR'));const fc=document.querySelector('.flashcard');if(!fc.hidden)aoTopo(fc);}
}
function undo(){
 if(!lastUndo||!s)return;
 try{const r=R.undo(s,lastUndo.before);if(lastUndo.sess&&window.Modes)window.Modes.restore(lastUndo.sess);lastUndo=null;$('undo').hidden=true;if(persist(r.state)){const c=s.cards.find(x=>x.id===r.cardId);if(c&&!session)showCard(c);notify('Última nota desfeita.');}}catch(e){notify(e.message);}
}

// ---------- revisão do dia ----------
function dayKeep(){return c=>(!$('subject').value||c.subject===$('subject').value)&&(!$('topic').value||c.topic===$('topic').value);}
function render(){
 if(!s)return;
 const filter=$('subject').value,subjects=[...new Set(s.cards.map(c=>c.subject))].sort();
 $('subject').replaceChildren(new Option('Todas as matérias',''),...subjects.map(x=>new Option(x,x)));$('subject').value=subjects.includes(filter)?filter:'';
 const tf=$('topic').value,topics=[...new Set(s.cards.filter(c=>!$('subject').value||c.subject===$('subject').value).map(c=>c.topic))].sort();
 $('topic').replaceChildren(new Option('Todos os assuntos',''),...topics.map(x=>new Option(x,x)));$('topic').value=topics.includes(tf)?tf:'';
 const q=R.queue(s,new Date(),dayKeep()),now=Date.now();
 const dueN=q.filter(c=>s.progress[c.id]?.due&&!R.isLearning(s.progress[c.id])).length,again=q.filter(c=>R.isLearning(s.progress[c.id])).length;
 const today=R.live(s).filter(h=>R.day(h.at)===R.day(new Date())).length;
 $('stats').replaceChildren(...[[dueN,'Vencidos para hoje'],[q.filter(c=>!s.progress[c.id]?.due).length,'Novos liberados'],[again,'Para refazer hoje'],[today,'Revisões hoje']].map(([n,t])=>el('div',{class:'stat'},el('b',{text:String(n)}),el('span',{text:t}))));
 if(session){window.Modes?.render();}
 else{
  const c=q.find(x=>!R.isLearning(s.progress[x.id])||Date.parse(s.progress[x.id].due)<=now)||q[0];
  if(!current||current.id!==c?.id||!revealed)showCard(c);
  if(!c){$('front').textContent=s.cards.length?'Sua fila está em dia.':'Seu primeiro lote começa aqui.';$('cardmeta').textContent=s.cards.length?'VOLTE NA PRÓXIMA REVISÃO':'IMPORTE UM ARQUIVO EM CONTEÚDO E BACKUP';}
  if(window.Foco)Foco.update(q);
 }
 $('limit').value=s.settings.newPerDay;
 $('imports').textContent=s.imports.slice(-5).map(x=>`${new Date(x.at).toLocaleString('pt-BR')} · ${x.batchId}: +${x.added}, ${x.updated} atualizados, ${x.ignored} ignorados${x.skipped?', '+x.skipped+' já cobertos':''}, ${x.conflicts?.length||0} conflitos`).join('\n')||'Nenhum lote importado.';
 library();window.Modes?.refresh();
}

// ---------- biblioteca ----------
function library(){
 if(!s)return;
 const sel=$('lib-pattern');if(sel.options.length<2)sel.append(...Object.entries(PAT).map(([k,v])=>new Option(v,k)),new Option('Sem tipo','0'));
 const query=$('search').value.toLocaleLowerCase('pt-BR'),pf=sel.value;
 const list=s.cards.filter(c=>[c.front,c.back,c.subject,c.topic].join(' ').toLocaleLowerCase('pt-BR').includes(query)&&(pf===''||String(R.patternOf(c))===pf));
 $('lib-count').textContent=list.length+' de '+s.cards.length+' cartões'+(list.length>150?' (mostrando 150; refine a busca)':'');
 $('cards').replaceChildren(...list.slice(0,150).map(c=>{
  const prog=s.progress[c.id];
  const meta=el('small',{text:c.subject+' · '+c.topic+' · '+(prog?.suspended?'Suspenso':prog?.due?'Revisão: '+new Date(prog.due).toLocaleDateString('pt-BR'):'Novo')+(patternLabel(c)?' · '+patternLabel(c):'')+(prog?.lapses?' · '+prog.lapses+' erro(s)':'')});
  const edit=el('button',{text:'Corrigir',onclick:()=>openEditor(c)});
  const suspend=el('button',{text:prog?.suspended?'Reativar':'Suspender',onclick:()=>{const n=structuredClone(s);n.progress[c.id]={...(n.progress[c.id]||{}),suspended:!prog?.suspended,changedAt:new Date().toISOString()};persist(n);}});
  return el('article',{class:'library-card'},meta,el('h3',{text:c.front}),el('p',{text:c.type==='ce'?c.answer+'. '+c.back:c.back}),edit,suspend);
 }));
}
function openEditor(c){editing=c.id;$('editFront').value=c.front;$('editBack').value=c.back;$('editExplanation').value=c.explanation||'';$('editPattern').value=String(c.pattern||0);$('editor').showModal();}

// ---------- eventos ----------
document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{const troca=!b.classList.contains('active');if(troca&&s)notify('');document.querySelectorAll('.panel').forEach(p=>p.hidden=p.id!==b.dataset.tab);document.querySelectorAll('[data-tab]').forEach(x=>{x.classList.toggle('active',x===b);x===b?x.setAttribute('aria-current','page'):x.removeAttribute('aria-current');});if(b.dataset.tab==='dash')window.Dash?.refresh();if(troca)scrollTo(0,0);});
$('reveal').onclick=reveal;
document.querySelectorAll('[data-ce]').forEach(b=>b.onclick=()=>{ceAnswer=b.dataset.ce;reveal();});
$('hint-btn').onclick=toggleHint;
document.querySelectorAll('[data-grade]').forEach(b=>b.onclick=()=>grade(Number(b.dataset.grade)));
$('undo').onclick=undo;
$('edit-current').onclick=()=>current&&openEditor(current);
$('subject').onchange=()=>{current=null;render();};$('topic').onchange=()=>{current=null;render();};$('search').oninput=library;$('lib-pattern').onchange=library;
document.addEventListener('keydown',e=>{
 if(e.target.closest('input,textarea,select,dialog')||e.ctrlKey&&e.key!=='z'||e.metaKey||e.altKey)return;
 if($('review').hidden)return;
 const k=e.key.toLowerCase();
 if(document.querySelector('.flashcard').hidden&&k!=='u'&&k!=='z')return; // sem cartão na tela, nada de nota por engano
 if((k===' '||k==='enter')&&current&&!revealed&&current.type!=='ce'&&e.target.tagName!=='BUTTON'){e.preventDefault();reveal();}
 else if((k==='c'||k==='e')&&current&&!revealed&&current.type==='ce'){ceAnswer=k==='c'?'Certo':'Errado';reveal();}
 else if(['1','2','3','4'].includes(k)&&revealed){e.preventDefault();grade([0,3,4,5][Number(k)-1]);}
 else if(k==='u'||(e.ctrlKey&&k==='z')){e.preventDefault();undo();}
 else if(k==='h')toggleHint();
});
$('saveSettings').onclick=()=>{const n=Number($('limit').value);if(!Number.isInteger(n)||n<0||n>100)return notify('Escolha um número inteiro de 0 a 100.');if(s){const next=structuredClone(s);next.settings.newPerDay=n;next.settings.changedAt=new Date().toISOString();if(persist(next))notify('Limite diário salvo.');}};
$('saveEdit').onclick=e=>{if(!$('editFront').value.trim()||!$('editBack').value.trim()){e.preventDefault();return;}const n=structuredClone(s),c=n.cards.find(c=>c.id===editing);c.front=$('editFront').value.trim();c.back=$('editBack').value.trim();c.explanation=$('editExplanation').value.trim();const pt=Number($('editPattern').value);if(pt)c.pattern=pt;else delete c.pattern;c.localEdited=true;c.editedAt=new Date().toISOString();if(current?.id===c.id)current=null;if(!persist(n))e.preventDefault();};
$('export').onclick=()=>download('revisao-fiscal-backup-'+new Date().toISOString().slice(0,10)+'.json',s||localStorage.getItem(KEY)||'{}');
$('recovery').onclick=()=>{const raw=localStorage.getItem(PREV);raw?download('revisao-fiscal-copia-anterior.json',raw):notify('Não há cópia anterior neste navegador.');};
async function readFile(input){const f=input.files[0];if(!f)return null;if(f.size>20000000)throw Error('Arquivo maior que 20 MB.');return JSON.parse(await f.text());}
$('batch').onchange=async e=>{try{if(!s)throw Error('Restaure um backup válido antes de importar.');const b=await readFile(e.target);if(!b)return;const result=R.importBatch(s,b);safety();if(persist(result.state)){const r=result.result;notify(`${r.added} adicionados; ${r.updated} atualizados; ${r.ignored} ignorados. ${r.conflicts.length?'Conflitos preservados: '+r.conflicts.join('; '):'Histórico preservado.'}`);}}catch(err){notify(err.message);}finally{e.target.value='';}};
$('restore').onchange=async e=>{try{const b=await readFile(e.target);if(!b)return;const v=R.validateBackup(b);if(!confirm('Restaurar '+v.cards.length+' cartões e '+v.history.length+' revisões? Isso substitui os dados deste navegador. A cópia anterior será baixada.'))return;safety();if(persist(v))notify('Backup restaurado.');}catch(err){notify(err.message);}finally{e.target.value='';}};
window.addEventListener('storage',e=>{if(e.key===KEY){try{s=R.validateBackup(JSON.parse(e.newValue));render();notify('Dados atualizados por outra aba.');}catch{notify('Os dados mudaram em outra aba. Reabra o aplicativo.');}}});
function connection(){$('connection').textContent=navigator.onLine?'Dados neste dispositivo':'Offline';}window.addEventListener('online',connection);window.addEventListener('offline',connection);connection();

// ---------- cartões do Revisão de Bolso (uma vez por aparelho) ----------
async function importBolso(){
 if(!s||s.imports.some(i=>i.batchId===BOLSO)||s.settings.bolsoDone)return;
 try{
  const res=await fetch('./lotes/revisao-de-bolso.json');if(!res.ok)return;
  const b=await res.json();if(s.imports.some(i=>i.batchId===BOLSO))return;
  const r=R.importBatch(s,b,{skipSameQuestion:true});safety(false);
  r.state.settings={...r.state.settings,bolsoDone:true,changedAt:new Date().toISOString()};
  if(persist(R.validateBackup(r.state)))notify(`Revisão de Bolso trazido para cá: ${r.result.added} cartões (com o progresso que você já tinha). ${r.result.skipped?r.result.skipped+' ficaram de fora porque a mesma questão do Tec já tinha cartão aqui. ':''}Os vencidos entram aos poucos, no limite diário.`);
 }catch(e){console.warn('Revisão de Bolso',e);}
}
async function importNovos(){
 if(!s||!navigator.onLine||importNovos.busy)return;importNovos.busy=true;
 try{
  const res=await fetch('./lotes/index.json?t='+Date.now(),{cache:'no-store'});if(!res.ok)return;
  const idx=await res.json();let tot=0,n=0,upd=0;
  for(const f of idx.batches||[]){
   const r1=await fetch('./lotes/'+f+'?t='+Date.now(),{cache:'no-store'});if(!r1.ok)continue;
   const b=await r1.json();if(!s||s.imports.some(i=>i.batchId===b.batchId))continue;
   const r=R.importBatch(s,b);if(persist(r.state)){tot+=r.result.added;upd+=r.result.updated||0;n++;}
  }
  // cartão aberto que acabou de ser corrigido: mostra o texto novo na hora
  if(upd&&current){const nc=s.cards.find(x=>x.id===current.id);if(nc&&(nc.back!==current.back||nc.front!==current.front)){const rv=revealed;showCard(nc);if(rv)reveal();}}
  if(tot)notify(`${tot} cartões novos chegaram automaticamente (${n} lote${n>1?'s':''}).`);
  if(upd)notify(`${upd} ${upd>1?'cartões':'cartão'} corrigido${upd>1?'s':''} automaticamente.`);
 }catch(e){console.warn('Lotes automáticos',e);}finally{importNovos.busy=false;}
}
window.App={aoTopo,get state(){return s;},persist,showCard,render,notify,el,reveal,get current(){return current;},setSession(v){session=v;current=null;},get session(){return session;},patternLabel,openEditor};
render();
if('serviceWorker'in navigator&&location.protocol!=='file:'){
 // Atualização automática: procura versão nova ao abrir e ao voltar para o app; quando ela assume, recarrega uma vez
 // (a revisão em andamento fica salva e aparece em "Continuar").
 let hadController=!!navigator.serviceWorker.controller,reloaded=false;
 // Nunca no meio do uso: se você já tocou na página, a versão nova só entra na próxima vez que o app for aberto.
 let emUso=false;for(const ev of ['pointerdown','keydown'])document.addEventListener(ev,()=>{emUso=true;},{capture:true,once:true});
 navigator.serviceWorker.addEventListener('controllerchange',()=>{if(hadController&&!reloaded&&!emUso){reloaded=true;location.reload();}hadController=true;});
 navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(reg=>{
  const check=()=>reg.update().catch(()=>{});
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')check();});
  window.addEventListener('online',check);
 }).catch(()=>notify('Cache offline indisponível; mantenha o servidor local aberto.'));
}
setTimeout(async()=>{await importBolso();await importNovos();},1500);
window.addEventListener('online',()=>setTimeout(importNovos,1000));
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')importNovos();});
