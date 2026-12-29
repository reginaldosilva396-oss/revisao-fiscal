'use strict';
// Telas do app para o voltar.js: aba, modo de estudo, revisão em andamento e painel de dúvida (no celular).
(()=>{
const $=id=>document.getElementById(id),cel=matchMedia('(max-width:699px)');
const aba=()=>document.querySelector('[data-tab].active').dataset.tab;
const irAba=t=>{if(aba()!==t)document.querySelector(`[data-tab="${t}"]`).click();};
const emSessao=()=>!!App.session||!$('summary').hidden;
window.Telas={
 caminho(){
  const c=['review'];if(Modes.mode!=='pretest')c.push('modo:'+Modes.mode);if(emSessao())c.push('session');
  const a=aba();if(a!=='review')c.push(a);
  if(cel.matches&&!$('dv').hidden)c.push('duvida');
  if(cel.matches&&$('pt-tbox').open&&a==='review'&&!emSessao())c.push('assuntos');
  return c;
 },
 aplicar(c){
  if(!c.includes('assuntos'))$('pt-tbox').open=false;
  if(!c.includes('duvida')&&cel.matches&&!$('dv').hidden)window.Duvida.fechar();
  const m=c.find(x=>x.startsWith('modo:'))?.slice(5)||'pretest';
  if(c.includes('session')){if(!emSessao())Modes.resume();}
  else if(emSessao()||Modes.mode!==m)Modes.setMode(m); // a revisão em andamento fica salva em "Continuar"
  irAba(c.find(x=>document.querySelector(`[data-tab="${x}"]`)&&x!=='review')||'review');
 }
};
document.querySelector('.brand').onclick=e=>{e.preventDefault();irAba('review');scrollTo(0,0);};
// qualquer clique ou mudança nas telas atualiza o histórico
const ob=new MutationObserver(()=>window.Voltar?.mudou());
for(const e of [...document.querySelectorAll('[data-tab],[data-mode]')])ob.observe(e,{attributes:true,attributeFilter:['class']});
for(const id of ['summary','session-bar','dv'])ob.observe($(id),{attributes:true,attributeFilter:['hidden']});
ob.observe($('pt-tbox'),{attributes:true,attributeFilter:['open']});
})();
