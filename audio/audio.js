// Áudio do Revisão Fiscal: página independente. Não lê nem altera o progresso dos cartões.
(()=>{'use strict';
const $=s=>document.querySelector(s),KEY='revisao-fiscal-audio-v1',CACHE='rf-audio-faixas-v1';
let S={pos:{},done:{},marks:{},speed:1,kind:'aula',mat:'',last:null};
try{S={...S,...JSON.parse(localStorage.getItem(KEY)||'{}')};}catch{}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S));}catch{}};
const au=$('#au');let IDX=null,T=null,C=[],ci=-1,saved=new Set(),url=null,seeking=false,queue=[],loadN=0;
const fmt=s=>{s=Math.max(0,Math.floor(s||0));const h=Math.floor(s/3600),m=Math.floor(s%3600/60);return (h?h+':'+String(m).padStart(2,'0'):m)+':'+String(s%60).padStart(2,'0');};
const min=s=>Math.max(1,Math.round(s/60))+' min';
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;};
const file=t=>`faixas/${t.id}.mp3?k=${t.key}`,texto=t=>`faixas/${t.id}.json?k=${t.key}`;
const abs=u=>new URL(u,location.href).href;
async function fromCache(u){try{const c=await caches.open(CACHE);return await c.match(abs(u));}catch{return null;}}
async function refreshSaved(){saved=new Set();try{const c=await caches.open(CACHE);for(const r of await c.keys())saved.add(r.url);}catch{}}
const has=t=>saved.has(abs(file(t)));

function lista(){return IDX.tracks.filter(t=>t.kind===S.kind&&(!S.mat||t.mat===S.mat));}
function notas(){return{aula:'Explicação de 4 a 7 minutos, com perguntas no meio.',treino:'Uma voz pergunta, há uma pausa para você responder em voz alta, e outra voz responde.',revisar:'O que você marcou enquanto ouvia. Vale abrir quando estiver sentado.'}[S.kind];}
function render(){
 document.querySelectorAll('[data-kind]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.kind===S.kind));
 $('#kindnote').textContent=notas();const n=Object.keys(S.marks).length;$('#nmark').textContent=n||'';
 const sel=$('#mat'),mats=[...new Set(IDX.tracks.filter(t=>S.kind==='revisar'||t.kind===S.kind).map(t=>t.mat))];
 if(S.mat&&!mats.includes(S.mat))S.mat='';
 sel.replaceChildren(new Option('Todas as matérias',''),...mats.map(m=>new Option(IDX.materias[m],m)));sel.value=S.mat;
 const L=$('#list');L.replaceChildren();$('#filters').hidden=S.kind==='revisar';
 $('#dl-list').disabled=S.kind==='revisar';
 if(S.kind==='revisar'){marcadas(L);return;}
 let mat='';
 for(const t of lista()){
  if(t.mat!==mat){mat=t.mat;L.append(el('h2','',IDX.materias[mat]));}
  const b=el('button','tr'+(T&&T.id===t.id?' on':''));b.type='button';b.dataset.id=t.id;
  b.append(el('b','',t.title),el('small','',t.sub+(t.n?` · ${t.n} perguntas`:'')+(has(t)?' · no aparelho':'')));
  const p=S.pos[t.id],i=el('i','',S.done[t.id]?'ouvida':p>5?`faltam ${min(t.dur-p)}`:min(t.dur));if(S.done[t.id])i.className='ok';b.append(i);
  if(t.aviso)b.append(el('small','warn',t.aviso));
  b.onclick=()=>{abrir(t,true);};L.append(b);
 }
}
function marcadas(L){
 const K=Object.entries(S.marks).sort((a,b)=>b[1].em-a[1].em);
 if(!K.length){L.append(el('p','note','Nada marcado ainda. Durante um áudio, toque no título para abrir o texto e use "Marcar para rever".'));return;}
 for(const[k,m]of K){
  const d=el('div','mk');d.append(el('p','q',m.q));if(m.a)d.append(el('p','',m.a));d.append(el('p','note',m.de));
  const r=el('div','row'),o=el('button','','Ouvir'),x=el('button','quiet','Já revi');
  o.onclick=()=>{const t=IDX.tracks.find(t=>t.id===m.t);if(t)abrir(t,true,m.s);};x.onclick=()=>{delete S.marks[k];save();render();};
  r.append(o,x);d.append(r);L.append(d);
 }
}
function resumo(){
 const R=$('#resume'),t=S.last&&IDX.tracks.find(t=>t.id===S.last);
 if(!t||T||S.done[t.id]||!(S.pos[t.id]>5)){R.hidden=true;return;}
 R.replaceChildren();const p=el('p');p.append('Você parou em ',el('b','',t.title),`, faltam ${min(t.dur-S.pos[t.id])}.`);
 const b=el('button','go','Continuar');b.onclick=()=>abrir(t,true);R.append(p,b);R.hidden=false;
}
async function abrir(t,tocar,em){
 if(T&&T.id===t.id&&em==null){au.paused?play():au.pause();return;}
 const n=++loadN;guardar();queue=IDX.tracks.filter(x=>x.kind===t.kind&&x.mat===t.mat);
 T=t;C=[];ci=-1;S.last=t.id;save();
 $('#player').hidden=false;$('#resume').hidden=true;$('#p-msg').textContent='';$('#p-name').textContent=t.title;$('#p-sub').textContent=`${IDX.materias[t.mat]} · ${t.sub}`;$('#p-dur').textContent=fmt(t.dur);$('#p-text').replaceChildren();
 const start=em!=null?em:(S.done[t.id]?0:S.pos[t.id]||0);if(S.done[t.id]&&em==null)delete S.done[t.id];
 // iOS só libera o som se play() for chamado dentro do toque: aponta para a rede já e troca só se houver cópia salva
 if(url){URL.revokeObjectURL(url);url=null;}
 let src=file(t);
 if(has(t)){const r=await fromCache(src);if(n!==loadN)return;if(r){url=URL.createObjectURL(await r.blob());src=url;}}
 if(n!==loadN)return;
 au.src=src;au.playbackRate=au.defaultPlaybackRate=S.speed;
 au.addEventListener('loadedmetadata',()=>{if(n===loadN&&start>1)au.currentTime=Math.min(start,t.dur-1);},{once:true});
 if(tocar)play();midia();render();
 try{const r=(await fromCache(texto(t)))||await fetch(texto(t));const j=await r.json();if(n!==loadN)return;C=j.cues;ci=-1;texto2();tick();}
 catch{if(n===loadN)$('#p-text').textContent='O texto deste áudio não carregou. O som funciona do mesmo jeito.';}
}
function play(){const p=au.play();if(p)p.catch(e=>{if(e.name==='AbortError')return;lead(e.name==='NotAllowedError'?'Toque em tocar para começar.':'Este áudio não abriu. Sem internet, só tocam os que você baixou.');});}
// com o tocador aberto, o aviso sai nele: o topo da página pode estar fora da tela
function lead(m){if(T)$('#p-msg').textContent=m;else $('#lead').textContent=m;}
function guardar(){if(T&&au.currentTime>0&&!S.done[T.id]){S.pos[T.id]=Math.round(au.currentTime);save();}}
function achar(t){let i=C.length-1;while(i>=0&&C[i][0]>t+.05)i--;return i;}
function par(i){ // pergunta e resposta do trecho i
 if(i<0)return null;let q=C[i][1]==='a'?i-1:i;if(q<0||C[q][1]!=='q')return{s:C[i][0],q:C[i][2],a:''};
 return{s:C[q][0],q:C[q][2],a:C[q+1]&&C[q+1][1]==='a'?C[q+1][2]:''};
}
const mk=()=>{const p=par(ci);return p&&T?T.id+'@'+p.s:null;};
function texto2(){
 const X=$('#p-text');if(ci<0){X.replaceChildren(el('span','wait','Abertura: '+T.title+'. O texto começa em seguida.'));marcaBtn();return;}const[,k,x]=C[ci];X.replaceChildren();
 if(k==='a'&&ci&&C[ci-1][1]==='q'){X.append(el('span','q',C[ci-1][2]),'\n\n',x);}
 else if(k==='q'){X.append(el('span','q',x),el('span','wait','Responda em voz alta'));}
 else X.append(x);
 X.scrollTop=0;marcaBtn();
}
function marcaBtn(){const on=!!S.marks[mk()];const b=$('#p-mark');b.setAttribute('aria-pressed',on);b.textContent=on?'Marcada':'Marcar para rever';b.disabled=$('#p-again').disabled=ci<0;}
function tick(){
 if(!T)return;const t=au.currentTime,d=T.dur;$('#p-cur').textContent=fmt(t);if(!seeking)$('#p-seek').value=Math.round(t/d*1000);
 const i=achar(t);if(i!==ci){ci=i;texto2();}
}
function pular(d){ // d=-1/+1: pergunta (ou parágrafo) anterior/próxima
 if(!C.length){au.currentTime=Math.max(0,au.currentTime+d*15);return;}
 const st=T.kind==='treino'?C.filter(c=>c[1]==='q').map(c=>c[0]):C.filter(c=>c[1]!=='a').map(c=>c[0]),t=au.currentTime;
 if(d>0){const n=st.find(s=>s>t+.3);if(n!=null)au.currentTime=n;else proxima();}
 else{const a=st.filter(s=>s<t-2.5);au.currentTime=a.length?a[a.length-1]:0;}
}
function proxima(){const i=queue.findIndex(x=>x.id===T.id),n=queue[i+1];if(n)abrir(n,true);else{au.pause();lead('Você chegou ao fim desta matéria.');render();}}
function vel(){$('#p-speed').textContent=`Velocidade ${String(S.speed).replace('.',',')}×`;}
function midia(){
 if(!('mediaSession'in navigator))return;
 navigator.mediaSession.metadata=new MediaMetadata({title:T.title,artist:IDX.materias[T.mat]+' · '+T.sub,album:'Revisão Fiscal',artwork:[{src:abs('../icon-512.png'),sizes:'512x512',type:'image/png'}]});
}
if('mediaSession'in navigator)for(const[a,f]of[['play',()=>play()],['pause',()=>au.pause()],['seekbackward',()=>{au.currentTime=Math.max(0,au.currentTime-15);}],['seekforward',()=>{au.currentTime+=15;}],['previoustrack',()=>pular(-1)],['nexttrack',()=>pular(1)],['seekto',e=>{au.currentTime=e.seekTime;}]])try{navigator.mediaSession.setActionHandler(a,f);}catch{}
function icone(){const p=au.paused;$('#p-ico').setAttribute('d',p?'M8 5l11 7-11 7z':'M7 5h3v14H7zM14 5h3v14h-3z');$('#p-play').setAttribute('aria-label',p?'Tocar':'Pausar');}

au.addEventListener('timeupdate',tick);au.addEventListener('play',()=>{icone();$('#p-msg').textContent='';});au.addEventListener('pause',()=>{icone();guardar();});
au.addEventListener('ended',()=>{S.done[T.id]=Date.now();delete S.pos[T.id];save();proxima();});
let lastSave=0;au.addEventListener('timeupdate',()=>{if(Date.now()-lastSave>5000){lastSave=Date.now();guardar();}});
addEventListener('pagehide',guardar);document.addEventListener('visibilitychange',()=>{if(document.hidden)guardar();else tick();});
$('#p-play').onclick=()=>au.paused?play():au.pause();$('#p-back').onclick=()=>{au.currentTime=Math.max(0,au.currentTime-15);};$('#p-fwd').onclick=()=>{au.currentTime=Math.min(T.dur-.5,au.currentTime+15);};
$('#p-prev').onclick=()=>pular(-1);$('#p-next').onclick=()=>pular(1);
$('#p-seek').oninput=e=>{seeking=true;$('#p-cur').textContent=fmt(e.target.value/1000*T.dur);};$('#p-seek').onchange=e=>{au.currentTime=Math.min(T.dur-.5,e.target.value/1000*T.dur);seeking=false;tick();};
function texto3(abre){$('#p-full').hidden=!abre;$('#p-open').setAttribute('aria-expanded',abre);$('#p-hint').textContent=abre?'Fechar texto':'Ver texto';window.Voltar?.mudou();}
$('#p-open').onclick=()=>texto3($('#p-full').hidden);
$('#p-close').onclick=()=>{ // para o áudio e guarda onde parou
 guardar();au.pause();loadN++;T=null;C=[];ci=-1;au.removeAttribute('src');au.load();if(url){URL.revokeObjectURL(url);url=null;}
 if('mediaSession'in navigator)navigator.mediaSession.metadata=null;
 $('#player').hidden=true;texto3(false);render();resumo();
};
// telas para o voltar.js: o texto aberto e o painel de dúvida fecham antes de sair para o app
const cel=matchMedia('(max-width:699px)'),dv=()=>document.getElementById('dv');
window.Telas={
 caminho(){const c=['audio'];if(!$('#p-full').hidden)c.push('texto');if(cel.matches&&dv()&&!dv().hidden)c.push('duvida');return c;},
 aplicar(c){if(!c.includes('duvida')&&cel.matches&&dv()&&!dv().hidden)window.Duvida.fechar();if(!c.includes('texto')&&!$('#p-full').hidden)texto3(false);},
 fora(){ // volta para a tela do app de onde veio; se a página foi aberta direto, abre o app
  guardar();const app=new URL('../',location.href).href,veio=document.referrer.split(/[?#]/)[0].replace(/index\.html$/,'')===app;
  const abre=()=>location.replace(app);if(!veio||history.length<2)return abre();
  const t=setTimeout(abre,700);addEventListener('pagehide',()=>clearTimeout(t),{once:true});history.go(-window.Voltar.nivel());
 }
};
addEventListener('DOMContentLoaded',()=>{if(dv())new MutationObserver(()=>window.Voltar?.mudou()).observe(dv(),{attributes:true,attributeFilter:['hidden']});});
document.querySelector('.brand').onclick=e=>{e.preventDefault();window.Telas.fora();};
$('#p-mark').onclick=()=>{const k=mk();if(!k)return;if(S.marks[k])delete S.marks[k];else{const p=par(ci);S.marks[k]={...p,t:T.id,de:`${IDX.materias[T.mat]} · ${T.title}`,em:Date.now()};}save();marcaBtn();$('#nmark').textContent=Object.keys(S.marks).length||'';if(S.kind==='revisar')render();};
$('#p-again').onclick=()=>{const p=par(ci);if(p){au.currentTime=p.s;play();}};
$('#p-speed').onclick=()=>{const V=[1,1.25,1.5,1.75,2,.85];S.speed=V[(V.indexOf(S.speed)+1)%V.length];au.playbackRate=au.defaultPlaybackRate=S.speed;save();vel();};
document.querySelectorAll('[data-kind]').forEach(b=>b.onclick=()=>{S.kind=b.dataset.kind;save();render();});
$('#mat').onchange=e=>{S.mat=e.target.value;save();render();};
$('#dl-list').onclick=async()=>{
 const b=$('#dl-list'),st=$('#dl-status'),L=lista().filter(t=>!has(t));if(!L.length){st.textContent='Esta lista já está no aparelho.';return;}
 b.disabled=true;try{await navigator.storage?.persist?.();}catch{}
 const mb=L.reduce((a,t)=>a+t.kb,0)/1024;let n=0;
 try{const c=await caches.open(CACHE);
  for(const t of L){st.textContent=`Baixando ${n+1} de ${L.length} (${Math.round(mb)} MB no total)`;
   for(const u of[texto(t),file(t)]){const r=await fetch(u);if(!r.ok)throw new Error(r.status);await c.put(abs(u),r);}
   for(const r of await c.keys())if(r.url.includes(`/faixas/${t.id}.`)&&!r.url.endsWith('k='+t.key))await c.delete(r); // versão antiga da mesma faixa
   saved.add(abs(file(t)));n++;}
  st.textContent=`Pronto: ${n} ${n===1?'áudio guardado':'áudios guardados'} no aparelho.`;
 }catch(e){st.textContent=`Parou em ${n} de ${L.length}. ${e.name==='QuotaExceededError'?'Falta espaço no aparelho.':'Verifique a internet e toque de novo para continuar.'}`;}
 b.disabled=false;render();
};
$('#dl-clear').onclick=async()=>{if(!saved.size){$('#dl-status').textContent='Não há áudios baixados neste aparelho.';return;}if(!confirm('Apagar todos os áudios baixados neste aparelho?'))return;try{await caches.delete(CACHE);}catch{}await refreshSaved();$('#dl-status').textContent='Os áudios baixados foram apagados. Suas marcações continuam.';render();};
(async()=>{
 vel();try{IDX=await(await fetch('faixas/index.json',{cache:'no-cache'})).json();}catch{lead('A lista de áudios não carregou. Verifique a internet e abra de novo.');return;}
 await refreshSaved();render();resumo();
 if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
})();
})();
