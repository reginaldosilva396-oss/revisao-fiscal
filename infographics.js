'use strict';
(()=>{
const items=[
['meta-32-dcon-revisao-aulas-00-02-pagina-1','Direito Constitucional','Teoria da Constituição e direitos fundamentais · Pág. 1/5 — Constituição: teoria'],
['meta-32-dcon-revisao-aulas-00-02-pagina-2','Direito Constitucional','Teoria da Constituição e direitos fundamentais · Pág. 2/5 — Eficácia e hierarquia'],
['meta-32-dcon-revisao-aulas-00-02-pagina-3','Direito Constitucional','Teoria da Constituição e direitos fundamentais · Pág. 3/5 — Poder constituinte'],
['meta-32-dcon-revisao-aulas-00-02-pagina-4','Direito Constitucional','Teoria da Constituição e direitos fundamentais · Pág. 4/5 — No tempo e na interpretação'],
['meta-32-dcon-revisao-aulas-00-02-pagina-5','Direito Constitucional','Teoria da Constituição e direitos fundamentais · Pág. 5/5 — Direitos fundamentais: teoria'],
['meta-32-aud-revisao-aula-05-pagina-1','Auditoria Privada','Evidência e procedimentos · Pág. 1/2 — Evidência de auditoria'],
['meta-32-aud-revisao-aula-05-pagina-2','Auditoria Privada','Evidência e procedimentos · Pág. 2/2 — Procedimentos e testes'],
['meta-32-ctbga-revisao-aulas-12-13-pagina-1','Contabilidade Geral e Avançada','DFC e DVA · Pág. 1/3 — DFC: onde classificar'],
['meta-32-ctbga-revisao-aulas-12-13-pagina-2','Contabilidade Geral e Avançada','DFC e DVA · Pág. 2/3 — DFC: método indireto'],
['meta-32-ctbga-revisao-aulas-12-13-pagina-3','Contabilidade Geral e Avançada','DFC e DVA · Pág. 3/3 — DVA: gerar e distribuir'],
['meta-32-ctbga-revisao-aulas-08-10-pagina-1','Contabilidade Geral e Avançada','Reservas, dividendos, DLPA e DMPL · Pág. 1/3 — PL e reservas de capital'],
['meta-32-ctbga-revisao-aulas-08-10-pagina-2','Contabilidade Geral e Avançada','Reservas, dividendos, DLPA e DMPL · Pág. 2/3 — Reserva legal e destinação'],
['meta-32-ctbga-revisao-aulas-08-10-pagina-3','Contabilidade Geral e Avançada','Reservas, dividendos, DLPA e DMPL · Pág. 3/3 — Dividendos, DLPA e DMPL'],
['meta-32-dadm-revisao-aula-08-pagina-1','Direito Administrativo','Contratação direta · Pág. 1/2 — O mapa'],
['meta-32-dadm-revisao-aula-08-pagina-2','Direito Administrativo','Contratação direta · Pág. 2/2 — Inexigível × dispensável'],
['meta-32-dadm-revisao-aulas-04-05-pagina-1','Direito Administrativo','Poderes e terceiro setor · Pág. 1/3 — Poderes e deveres'],
['meta-32-dadm-revisao-aulas-04-05-pagina-2','Direito Administrativo','Poderes e terceiro setor · Pág. 2/3 — Poder de polícia e abuso'],
['meta-32-dadm-revisao-aulas-04-05-pagina-3','Direito Administrativo','Poderes e terceiro setor · Pág. 3/3 — Terceiro setor'],
['meta-32-ti-nosql-pagina-1','Tecnologia da Informação','NoSQL — conceitos e siglas · Pág. 1/2'],
['meta-32-ti-nosql-pagina-2','Tecnologia da Informação','NoSQL — os quatro tipos · Pág. 2/2'],
['meta-32-dcon-revisao-aulas-14-15-pagina-1','Direito Constitucional','Judiciário e Funções Essenciais à Justiça · Pág. 1/5 — Judiciário: regras gerais'],
['meta-32-dcon-revisao-aulas-14-15-pagina-2','Direito Constitucional','Judiciário e Funções Essenciais à Justiça · Pág. 2/5 — Quem julga o quê?'],
['meta-32-dcon-revisao-aulas-14-15-pagina-3','Direito Constitucional','Judiciário e Funções Essenciais à Justiça · Pág. 3/5 — STF, SV, CNJ e competências'],
['meta-32-dcon-revisao-aulas-14-15-pagina-4','Direito Constitucional','Judiciário e Funções Essenciais à Justiça · Pág. 4/5 — Ministério Público'],
['meta-32-dcon-revisao-aulas-14-15-pagina-5','Direito Constitucional','Judiciário e Funções Essenciais à Justiça · Pág. 5/5 — Advocacia e Defensoria'],
['meta-31-dcon-funcoes-essenciais-a-justica','Direito Constitucional','Funções essenciais à Justiça'],
['meta-31-ctbga-aulas-00-04-conceitos-e-escrituracao','Contabilidade básica','Conceitos e escrituração'],
['meta-31-ctbga-imobilizado-intangivel-impairment','Contabilidade avançada','Imobilizado, intangível e recuperabilidade'],
['meta-31-dadm-licitacoes-lei-14133-parte-1','Direito Administrativo','Licitações: princípios e julgamento'],
['meta-31-dcon-direitos-dos-domesticos','Direito Constitucional','Direitos dos trabalhadores domésticos'],
['meta-31-estat-separatrizes-box-plot','Estatística','Mediana, quantis e box plot'],
['meta-31-macro-modelo-classico','Economia e Finanças Públicas','Modelo clássico'],
['meta-31-micro-conceitos-oferta-demanda','Economia e Finanças Públicas','Escassez, oferta e demanda'],
['meta-31-rlog-argumentacao-logica','Raciocínio Lógico','Argumentação e validade'],
['revisao-estat-a05-assimetria','Estatística','Assimetria: formas da curva e coeficientes'],
['revisao-estat-a05-curtose','Estatística','Curtose: lepto, meso e platicúrtica'],
['revisao-dcon-aula-09-organizacao-estado','Direito Constitucional','Organização do Estado: competências e intervenção'],
['revisao-dcon-aula-10-administracao-publica','Direito Constitucional','Administração Pública: teto, acumulação e estabilidade'],
['revisao-dcon-aula-11-legislativo-tcu','Direito Constitucional','Poder Legislativo e TCU'],
['revisao-dcon-aula-12-processo-legislativo','Direito Constitucional','Processo legislativo, medida provisória e emenda'],
['revisao-dcon-aula-13-executivo','Direito Constitucional','Poder Executivo: substituição, sucessão e responsabilidade'],
['revisao-dadm-aula-06-atos-administrativos','Direito Administrativo','Atos administrativos: elementos, atributos e convalidação'],
['revisao-dadm-aula-08-fases-alienacao','Direito Administrativo','Licitações II: alienação, fases, modo de disputa e margem de preferência'],
['revisao-dadm-aula-15-improbidade-anticorrupcao','Direito Administrativo','Improbidade e Lei Anticorrupção'],
['revisao-ctbga-aulas-05-06-bp-dre','Contabilidade Geral e Avançada','Balanço patrimonial e DRE'],
['revisao-ctbga-aulas-07-14-18-estoques','Contabilidade Geral e Avançada','Estoques e CMV'],
['revisao-ctbga-aulas-15-17-cpc00','Contabilidade Geral e Avançada','Estrutura conceitual (CPC 00)'],
['revisao-ctbga-aula-22-cpc25','Contabilidade Geral e Avançada','Provisões e contingências (CPC 25)'],
['revisao-ctbga-aula-23-cpc18','Contabilidade Geral e Avançada','Equivalência patrimonial (CPC 18)'],
['revisao-ctbga-aula-31-cpc06','Contabilidade Geral e Avançada','Arrendamento (CPC 06)'],
['revisao-ecofp-a02-renda-substituicao','Economia e Finanças Públicas','Efeito renda e efeito substituição'],
['revisao-ecofp-a02-engel','Economia e Finanças Públicas','Curva de Engel e renda-consumo'],
['revisao-ecofp-aulas-08-09-contas-nacionais-bp','Economia e Finanças Públicas','Contas nacionais e balanço de pagamentos'],
['revisao-ecofp-aulas-10-11-politica-monetaria','Economia e Finanças Públicas','Política monetária e moeda'],
['revisao-ecofp-aula-13-keynesiano','Economia e Finanças Públicas','Modelo keynesiano'],
['revisao-ecofp-a13-cruz-keynesiana','Economia e Finanças Públicas','Cruz keynesiana: equilíbrio e poupança'],
['revisao-ecofp-a13-multiplicador','Economia e Finanças Públicas','Multiplicador e orçamento equilibrado'],
['revisao-ecofp-a13-demanda-efetiva','Economia e Finanças Públicas','Demanda efetiva: D = Z e desemprego involuntário'],
['revisao-ecofp-a13-oferta-agregada','Economia e Finanças Públicas','Oferta agregada: formatos e preço esperado'],
['revisao-dtrib-aula-00-especies','Direito Tributário','Tributo e espécies tributárias'],
['revisao-dtrib-aula-01-principios','Direito Tributário','Anterioridade e limitações ao poder de tributar'],
['revisao-dtrib-aula-02-imunidades','Direito Tributário','Imunidades tributárias'],
['revisao-dtrib-aula-03-competencia','Direito Tributário','Competência tributária'],
['revisao-dtrib-aula-04-legislacao','Direito Tributário','Legislação tributária no CTN'],
['revisao-dtrib-aula-09-extincao','Direito Tributário','Extinção do crédito: decadência e prescrição'],
['revisao-dtrib-aula-12-administracao','Direito Tributário','Administração tributária e LC 225/2026'],
['revisao-dtrib-aula-14-estaduais','Direito Tributário','Impostos estaduais: ICMS, ITCMD e IPVA'],
['revisao-dtrib-aula-15-municipais','Direito Tributário','Impostos municipais: IPTU, ITBI e ISS'],
['revisao-dtrib-aula-16-ibs','Direito Tributário','IBS em uma página'],
['revisao-dtrib-aula-17-cbs','Direito Tributário','CBS em uma página'],
['revisao-dtrib-aula-18-reparticao','Direito Tributário','Repartição das receitas tributárias'],
['revisao-tinfo-aula-53-qualidade-dados','Tecnologia da Informação','Qualidade de dados: técnicas, dimensões e pegadinhas']
];
const cacheName='revisao-fiscal-infographics-v3'; // o mesmo IMAGE_CACHE do sw.js: com nome diferente, o offline não acha as imagens
const grid=document.getElementById('infographic-grid');

const groups=new Map();
for(const [id,subject,title] of items){
 const key=id.replace(/-pagina-\d+$/,'');
 if(!groups.has(key))groups.set(key,[]);
 groups.get(key).push([id,subject,title]);
}

const reader=document.createElement('dialog');reader.className='info-reader';reader.setAttribute('aria-label','Infográfico completo');
const toolbar=document.createElement('div');toolbar.className='info-reader-toolbar';
const readerTitle=document.createElement('h2'),close=document.createElement('button');close.textContent='Fechar';
close.onclick=()=>reader.close();toolbar.append(readerTitle,close);
const readerPages=document.createElement('div');readerPages.className='info-reader-pages';
reader.append(toolbar,readerPages);document.body.append(reader);
function showInfographic(pages,title){
 readerTitle.textContent=title;readerPages.replaceChildren();
 for(const [id,,pageTitle]of pages){
  const img=document.createElement('img');img.src='./infograficos/'+id+'.webp';img.alt=pageTitle;img.width=1024;img.height=1536;
  readerPages.append(img);
 }
 reader.showModal();reader.scrollTop=0;
}
const index=[];
for(const pages of groups.values()){
 pages.sort((a,b)=>a[0].localeCompare(b[0],'pt-BR',{numeric:true}));
 const [firstId,subject,firstTitle]=pages[0];
 const topic=firstId.includes('-ti-nosql-')?'NoSQL':firstTitle.split(' · Pág.')[0];
 index.push({key:firstId.replace(/-pagina-\d+$/,''),subject,topic,pages});
 const card=document.createElement('article');card.className='info-card';
 card.dataset.meta=firstId.startsWith('meta-')?firstId.split('-')[1]:'aulas';card.dataset.subject=subject;card.dataset.topic=topic;
 const preview=document.createElement('button');preview.className='info-cover';preview.setAttribute('aria-label','Abrir infográfico completo: '+topic);
 const img=document.createElement('img');img.src='./infograficos/'+firstId+'.webp';img.alt=topic;img.loading='lazy';img.width=1024;img.height=1536;
 preview.append(img);preview.onclick=()=>showInfographic(pages,topic);
 const meta=document.createElement('p');meta.className='eyebrow';meta.textContent=(card.dataset.meta==='aulas'?'Revisão de aula':'Meta '+card.dataset.meta)+' · '+subject;
 const heading=document.createElement('h3');heading.textContent=topic;
 const caption=document.createElement('p');caption.textContent=pages.length+' página'+(pages.length>1?'s':'');
 const open=document.createElement('button');open.className='primary';open.textContent='Abrir infográfico';open.onclick=()=>showInfographic(pages,topic);
 card.append(preview,meta,heading,caption,open);grid.append(card);
}
const metaFilter=document.getElementById('infographic-meta');
const subjectFilter=document.getElementById('infographic-subject');
const topicFilter=document.getElementById('infographic-topic');
function options(select,values,label){
 const previous=select.value;
 select.replaceChildren(new Option(label,''),...Array.from(new Set(values)).sort((a,b)=>a.localeCompare(b,'pt-BR')).map(x=>new Option(x,x)));
 select.value=values.includes(previous)?previous:'';
}
function filter(){
 const inMeta=Array.from(grid.children).filter(c=>!metaFilter.value||c.dataset.meta===metaFilter.value);
 options(subjectFilter,inMeta.map(c=>c.dataset.subject),'Todas as matérias');
 const inSubject=inMeta.filter(c=>!subjectFilter.value||c.dataset.subject===subjectFilter.value);
 options(topicFilter,inSubject.map(c=>c.dataset.topic),'Todos os assuntos');
 let count=0;
 for(const card of grid.children){
  card.hidden=!!((metaFilter.value&&card.dataset.meta!==metaFilter.value)||(subjectFilter.value&&card.dataset.subject!==subjectFilter.value)||(topicFilter.value&&card.dataset.topic!==topicFilter.value));
  if(!card.hidden)count++;
 }
 document.getElementById('infographic-count').textContent=count+' de '+groups.size+' infográficos';
}
metaFilter.onchange=filter;subjectFilter.onchange=filter;topicFilter.onchange=filter;filter();
const button=document.getElementById('save-infographics'),status=document.getElementById('infographic-status');
document.getElementById('infographic-total').textContent=groups.size+' infográficos, em '+items.length+' páginas. Abra um para ler todas as páginas juntas, rolando a tela.';
button.textContent='Salvar as '+items.length+' imagens para uso offline';
if('caches'in window)caches.open(cacheName).then(async c=>{const k=new Set((await c.keys()).map(r=>r.url.split('/').pop())),n=items.filter(([id])=>k.has(id+'.webp')).length;if(n&&!button.disabled)status.textContent=n===items.length?'As '+n+' imagens já estão salvas neste aparelho.':n+' de '+items.length+' imagens já estão salvas neste aparelho.';}).catch(()=>{});
button.onclick=async()=>{
 button.disabled=true;
 try{
  if(!('caches'in window)||!('serviceWorker'in navigator))throw Error('Este navegador não oferece armazenamento offline.');
  const cache=await caches.open(cacheName);let done=0;
  for(const [id] of items){
   const url='./infograficos/'+id+'.webp';status.textContent='Salvando '+(done+1)+' de '+items.length+'…';
   if(!await cache.match(url)){
    const res=await fetch(url,{credentials:'include'});
    if(!res.ok||!res.headers.get('content-type')?.startsWith('image/'))throw Error('Não foi possível baixar uma imagem. Verifique a conexão e tente novamente.');
    await cache.put(url,res);
   }
   done++;
  }
  status.textContent='As '+items.length+' imagens estão salvas neste aparelho e abrem sem internet.';
 }catch(e){status.textContent=e.message;}finally{button.disabled=false;}
};
if(location.hash==='#infograficos')document.querySelector('[data-tab="infographics"]').click();
// Liga cartões ao infográfico do mesmo assunto
const STOP=new Set(['de','da','do','das','dos','e','a','o','as','os','em','no','na','ao','à','para','por','com','sem','×','x','–','-','i','ii','parte','lei']);
const toks=x=>String(x||'').toLocaleLowerCase('pt-BR').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9 ]/g,' ').split(/\s+/).filter(w=>w.length>2&&!STOP.has(w));
const subjKey=x=>{const t=toks(x);return t[0]==='direito'?t.slice(0,2).join(' '):t[0];};
window.Infograficos={
 match(card){
  if(card.infographic){const g=index.find(x=>x.key===card.infographic);if(g)return g;}
  const ct=toks(card.topic);if(!ct.length)return null;let best=null,score=0;
  for(const g of index){if(subjKey(g.subject)!==subjKey(card.subject))continue;const gt=new Set(toks(g.topic));const hit=ct.filter(w=>gt.has(w)).length/ct.length;if(hit>score){score=hit;best=g;}}
  return score>=0.5?best:null;
 },
 open(g){showInfographic(g.pages,g.topic);}
};
})();
