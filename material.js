'use strict';
// Material: links para os PDFs de revisão teórica no Google Drive (aba Material, Revisão de aula e verso do cartão).
// Os PDFs resumem aulas pagas: o app guarda só o endereço; o arquivo abre no Drive com o login do usuário.
(function(){
 const $=id=>document.getElementById(id),el=window.App.el,PDFS=window.MATERIAL_PDFS||[];
 const SUBJ={DTRIB:'Direito Tributário',DCON:'Direito Constitucional',DADM:'Direito Administrativo',CTBGA:'Contabilidade Geral e Avançada',ECOFP:'Economia e Finanças Públicas',TINFO:'Tecnologia da Informação',AUD:'Auditoria Privada',PORT:'Português',RLOG:'Raciocínio Lógico',ESTAT:'Estatística',MATFI:'Matemática Financeira'};
 const url=p=>'https://drive.google.com/file/d/'+p.id+'/view';
 const link=(p,short)=>el('a',{class:'pdf-link',href:url(p),target:'_blank',rel:'noopener'},el('span',{class:'pdf-ico',text:'📄'}),el('span',{},el('b',{text:short?p.aulas:p.sigla+' · '+p.aulas}),' — '+p.assunto));
 // PDFs que cobrem alguma das aulas (sem repetir)
 function forLessons(lessons){const set=new Set(lessons||[]);return PDFS.filter(p=>p.lessons.some(l=>set.has(l)));}
 function forSubject(subject){return PDFS.filter(p=>SUBJ[p.sigla]===subject);}
 // Verso do cartão: link para a teoria da aula do cartão
 function showFor(card){
  const box=$('theory-links');if(!box)return;box.replaceChildren();
  const ps=card?forLessons(card.lessons):[];box.hidden=!ps.length;
  if(ps.length)box.append(el('span',{class:'pdf-label',text:'Reler a teoria:'}),...ps.map(p=>link(p)));
 }
 // Revisão de aula: PDFs das aulas marcadas (ou da matéria, se for por assunto)
 function showPick(subject,lessons,byTopic){
  const box=$('pt-theory');if(!box)return;box.replaceChildren();
  const ps=byTopic?[]:forLessons(lessons);
  if(ps.length){box.hidden=false;box.append(el('p',{class:'pt-step',text:'Teoria das aulas marcadas (abre no Drive):'}),...ps.map(p=>link(p)));}
  else if(!byTopic&&lessons.length){box.hidden=false;box.append(el('p',{class:'note',text:'Ainda não há PDF de revisão teórica para '+(lessons.length>1?'essas aulas.':'essa aula.')}));}
  else box.hidden=true;
 }
 // Aba Material
 function renderTab(){
  const box=$('material-list');if(!box)return;box.replaceChildren();
  const by=new Map();for(const p of PDFS){const s=SUBJ[p.sigla]||p.sigla;if(!by.has(s))by.set(s,[]);by.get(s).push(p);}
  for(const [s,ps]of [...by.entries()].sort((a,b)=>a[0].localeCompare(b[0],'pt'))){
   box.append(el('details',{class:'material-subj'},el('summary',{},el('b',{text:s}),el('small',{text:' · '+ps.length+' PDF'+(ps.length>1?'s':'')})),el('div',{class:'material-items'},...ps.map(p=>link(p,true)))));
  }
  $('material-count').textContent=PDFS.length+' PDFs de revisão teórica, por matéria e aula.';
 }
 window.Material={forLessons,forSubject,showFor,showPick,renderTab,count:PDFS.length};
 renderTab();
 // o cartão já pode estar na tela
 if(window.App.current)showFor(window.App.current);
})();
