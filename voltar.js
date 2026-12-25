'use strict';
// Voltar: botão no topo e o "voltar" do aparelho. Usado no app e na página de áudio.
// Cada página define window.Telas = {caminho():[...], aplicar(caminho), fora?():void}. O caminho é a pilha de telas abertas
// (ex.: ['review','session']) e é lido da própria tela; o histórico do navegador só acompanha.
(()=>{
const T=window.Telas;if(!T)return;
const b=document.createElement('button');b.type='button';b.id='voltar';b.textContent='‹ Voltar';b.setAttribute('aria-label','Voltar para a tela anterior');
document.querySelector('header').prepend(b);
const atual=()=>Array.isArray(history.state?.rf)?history.state.rf:null;
const igual=(x,y)=>x.length===y.length&&x.every((v,i)=>v===y[i]);
const grava=(c,novo)=>history[novo?'pushState':'replaceState']({rf:c},'');
let nosso=false,espera=null;
function mostra(){b.hidden=!T.fora&&T.caminho().length<2;}
function acerta(){
 espera=null;mostra();if(nosso)return;
 const c=atual(),q=T.caminho();if(!c)return grava(q);if(igual(c,q))return;
 if(q.length<c.length){nosso=true;history.go(q.length-c.length);return;}
 grava(q.slice(0,c.length));for(let i=c.length+1;i<=q.length;i++)grava(q.slice(0,i),true);
}
// chamado depois de qualquer mudança de tela; espera o fim do clique para ler o resultado
const mudou=()=>{if(espera===null)espera=setTimeout(acerta,0);};
addEventListener('popstate',()=>{
 if(nosso){nosso=false;const q=T.caminho();if(!igual(atual()||[],q))grava(q);mostra();return;}
 const c=atual();if(!c)return acerta();
 const d=document.querySelector('dialog[open]');
 if(d){d.close();grava(T.caminho(),true);return;} // janela aberta: o voltar fecha só ela
 T.aplicar(c);const q=T.caminho();if(!igual(c,q))grava(q);mostra();
});
b.onclick=()=>{const c=T.caminho();if(c.length>1){T.aplicar(c.slice(0,-1));mudou();}else T.fora?.();};
window.Voltar={mudou,nivel:()=>(atual()||T.caminho()).length};
const c=atual();if(c){T.aplicar(c);const q=T.caminho();if(!igual(c,q))grava(q);mostra();}else acerta();
})();
