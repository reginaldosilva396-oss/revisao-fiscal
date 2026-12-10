'use strict';
// Sistema do Caçador: XP, nível, rank, atributos por matéria, avatar que evolui, penalidades, masmorras, chefe semanal e títulos.
// Tudo é calculado do histórico e do progresso (que já sincronizam pelo Gist); só o título escolhido fica no aparelho.
(function(){
 const R=Revisao,DAY=864e5,TKEY='rf-hunter-title',PKEY='rf-hunter-penalty';
 const XP_REVIEW=10,XP_NEW=5,XP_DAILY=100,DAILY_MIN=30,XP_STREAK=50,XP_MISSED=80;
 // Rank: precisa de nível E domínio (média dos atributos) — dá para cair de rank
 const RANKS=[
  {r:'S',lvl:55,dom:70,title:'Auditor Fiscal',c1:'#ffd36b',c2:'#ff8a3d'},
  {r:'A',lvl:35,dom:50,title:'Auditor em formação',c1:'#ff4d6d',c2:'#b5179e'},
  {r:'B',lvl:20,dom:30,title:'Analista de pegadinhas',c1:'#b388ff',c2:'#6a00f4'},
  {r:'C',lvl:10,dom:15,title:'Caçador de exceções',c1:'#4fb8ff',c2:'#2b5bff'},
  {r:'D',lvl:5,dom:5,title:'Leitor de lei seca',c1:'#46f0a8',c2:'#0e9f6e'},
  {r:'E',lvl:1,dom:0,title:'Candidato despertado',c1:'#9aa7bd',c2:'#4a5568'}];
 const NAME={'Direito Tributário':'Tributário','Direito Constitucional':'Constitucional','Direito Administrativo':'Administrativo','Contabilidade Geral e Avançada':'Contabilidade','Tecnologia da Informação':'TI','Economia':'Economia','Auditoria Privada':'Auditoria','Português':'Português','Raciocínio Lógico':'Raciocínio','Estatística':'Estatística','Matemática Financeira':'Mat. Financeira'};
 // peça do avatar que cada matéria desbloqueia
 const GEAR={'Direito Tributário':['blade','Lâmina'],'Direito Constitucional':['shield','Escudo'],'Contabilidade Geral e Avançada':['armor','Ombreiras'],'Direito Administrativo':['gaunt','Manoplas'],'Tecnologia da Informação':['visor','Visor'],'Economia':['amulet','Amuleto']};
 const levelOf=xp=>Math.max(1,Math.floor((1+Math.sqrt(1+0.08*Math.max(0,xp)))/2));
 const need=n=>50*n*(n-1);
 const firm=(p,now)=>!!p&&(p.s||0)>=21&&R.retrievability(p,now)>=0.85;

 function compute(s,now=new Date()){
  const H=R.live(s),today=R.day(now),byDay=new Map();
  for(const h of H){const d=R.day(h.at);if(!byDay.has(d))byDay.set(d,{n:0,newN:0});const x=byDay.get(d);x.n++;if(h.first)x.newN++;}
  let bolso=0;for(const p of Object.values(s.progress))if(p&&p.from==='bolso'&&p.reps)bolso+=p.reps; // revisões trazidas do Revisão de Bolso
  const days=[...byDay.keys()].sort();
  // XP ganho
  let gain=0,dailyDone=0,streakBonus=0;
  for(const d of days){const x=byDay.get(d);gain+=x.n*XP_REVIEW+x.newN*XP_NEW;if(x.n>=DAILY_MIN){gain+=XP_DAILY;dailyDone++;}}
  gain+=bolso*XP_REVIEW;
  // sequência e bônus: a partir do 7º dia seguido, +50 por dia
  let run=0,prev=null;for(const d of days){run=prev&&(Date.parse(d)-Date.parse(prev))===DAY?run+1:1;if(run>=7){streakBonus+=XP_STREAK;}prev=d;}
  // penalidade: cada dia sem nenhuma revisão entre o primeiro dia e ontem
  let missed=0;const missedDays=[];
  if(days.length){const d=new Date(days[0]+'T12:00:00');const end=new Date(today+'T12:00:00');while(d<end){const k=R.day(d);if(!byDay.has(k)){missed++;missedDays.push(k);}d.setDate(d.getDate()+1);}}
  const xp=Math.max(0,gain+streakBonus-missed*XP_MISSED),lvl=levelOf(xp);
  // atributos: % de cartões firmes (lembra ≥ 3 semanas e não esquecido) por matéria
  const subj=new Map();
  for(const c of s.cards){const p=s.progress[c.id];if(p?.suspended)continue;if(!subj.has(c.subject))subj.set(c.subject,{n:0,f:0,overdue:0});const a=subj.get(c.subject);a.n++;if(firm(p,now))a.f++;if(p?.due&&!R.isLearning(p)&&Date.parse(p.due)<+now-3*DAY)a.overdue++;}
  const attrs=[...subj.entries()].filter(([k,v])=>v.n>=10&&!/padr[õo]es de erro/i.test(k)).map(([k,v])=>({subject:k,name:NAME[k]||k,score:v.n?Math.round(100*v.f/v.n):0,n:v.n,f:v.f,overdue:v.overdue})).sort((a,b)=>b.n-a.n);
  const main=attrs.filter(a=>a.n>=20),dom=main.length?Math.round(main.reduce((t,a)=>t+a.score,0)/main.length):0;
  const rk=RANKS.find(r=>lvl>=r.lvl&&dom>=r.dom);
  // aura: enfraquece com os dias sem treinar
  const last=days[days.length-1],idle=last?Math.round((Date.parse(today)-Date.parse(last))/DAY):99;
  const aura=idle<=1?1:idle===2?.6:idle===3?.35:.15;
  const streak=R.streak(s,now);
  const overdue=attrs.reduce((t,a)=>t+a.overdue,0);
  // masmorras: cada aula com 5+ cartões
  const les=new Map();for(const c of s.cards){const p=s.progress[c.id];if(p?.suspended)continue;for(const l of c.lessons||[]){if(!les.has(l))les.set(l,{n:0,f:0});const x=les.get(l);x.n++;if(firm(p,now))x.f++;}}
  const dungeons=[...les.entries()].filter(([,v])=>v.n>=5).map(([k,v])=>({id:k,name:k.replace('-AULA-',' · Aula '),n:v.n,f:v.f,pct:Math.round(100*v.f/v.n),done:v.f/v.n>=.9}));
  // chefe semanal: cartões com 4+ erros; derrotado se todos foram acertados nos últimos 7 dias
  const errs=new Map();for(const h of H)if(h.grade===0)errs.set(h.cardId,(errs.get(h.cardId)||0)+1);
  const ids=new Set(s.cards.filter(c=>!s.progress[c.id]?.suspended).map(c=>c.id));
  const leeches=[...ids].filter(id=>(s.progress[id]?.lapses||0)>=4||(errs.get(id)||0)>=4);
  const since=+now-7*DAY,okWeek=new Set(H.filter(h=>h.grade>0&&Date.parse(h.at)>=since).map(h=>h.cardId));
  const bossLeft=leeches.filter(id=>!okWeek.has(id)).length;
  // títulos
  const byId=new Map(s.cards.map(c=>[c.id,c]));
  const firmBy=f=>s.cards.filter(c=>f(c)&&firm(s.progress[c.id],now)).length;
  const trans=s.cards.filter(c=>/Transição/.test(c.topic||''));
  const T=[
   ['Despertado','Fez a primeira revisão',H.length>0],
   ['Mil Golpes','1.000 revisões',H.length>=1000],
   ['Sem Descanso','7 dias seguidos',streak>=7],
   ['Implacável','30 dias seguidos',streak>=30],
   ['Disciplina de Ferro','20 dias de treino diário (30+ cartões)',dailyDone>=20],
   ['Caçador de Pegadinhas','50 cartões firmes de "Regra geral sem exceção"',firmBy(c=>R.patternOf(c)===3)>=50],
   ['Olho para Números','50 cartões firmes de "Palavra ou número trocado"',firmBy(c=>R.patternOf(c)===2)>=50],
   ['Separador de Gêmeos','30 cartões firmes de "Troca entre vizinhos"',firmBy(c=>R.patternOf(c)===1)>=30],
   ['Conquistador','5 masmorras conquistadas',dungeons.filter(d=>d.done).length>=5],
   ['Matador de Chefes','Derrotou o chefe semanal',leeches.length>0&&bossLeft===0],
   ['Sobrevivente da Transição','Todos os cartões de transição IBS/CBS firmes',trans.length>0&&trans.every(c=>firm(s.progress[c.id],now))],
   ...attrs.filter(a=>a.n>=20).map(a=>['Mestre: '+a.name,a.name+' com 85+',a.score>=85])
  ].map(([t,d,ok])=>({t,d,ok}));
  return {xp,lvl,cur:xp-need(lvl),span:need(lvl+1)-need(lvl),rank:rk,dom,attrs,aura,idle,streak,missed,missedDays,penaltyXp:missed*XP_MISSED,overdue,dungeons,leeches:leeches.length,bossLeft,titles:T,today:byDay.get(today)?.n||0,dailyMin:DAILY_MIN};
 }

 // ---------- avatar (caçador original, estilo anime: sobretudo, olhos brilhando, aura) ----------
 function avatar(h){
  const c1=h.rank.c1,c2=h.rank.c2,a=h.aura,tier=name=>{const x=h.attrs.find(t=>t.subject===name);return !x?0:x.score>=85?3:x.score>=60?2:x.score>=30?1:0;};
  const g=k=>{const e=Object.entries(GEAR).find(([,v])=>v[0]===k);return e?tier(e[0]):0;};
  const st=t=>t===0?'display:none':t===1?'opacity:.45':t===2?'filter:url(#glow)':'filter:url(#glow);stroke:#ffd36b;stroke-width:2';
  const others=h.attrs.filter(x=>!GEAR[x.subject]&&x.score>=60).slice(0,5);
  const runes=others.map((x,i)=>`<g transform="translate(${112+i*19} 352)" filter="url(#glow)"><circle r="7" fill="none" stroke="${c1}" stroke-width="1.5"/><path d="M-3 -3 L3 3 M3 -3 L-3 3" stroke="${c1}" stroke-width="1.2"/></g>`).join('');
  return `<svg viewBox="0 0 300 400" class="hunter-svg" role="img" aria-label="Avatar do caçador, rank ${h.rank.r}">
<defs>
 <radialGradient id="aura" cx="50%" cy="58%" r="55%"><stop offset="0" stop-color="${c1}" stop-opacity="${.55*a}"/><stop offset=".55" stop-color="${c2}" stop-opacity="${.28*a}"/><stop offset="1" stop-color="${c2}" stop-opacity="0"/></radialGradient>
 <linearGradient id="coat" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b2440"/><stop offset="1" stop-color="#070b18"/></linearGradient>
 <linearGradient id="flame" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${c2}" stop-opacity="${.7*a}"/><stop offset="1" stop-color="${c1}" stop-opacity="0"/></linearGradient>
 <filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
</defs>
<rect width="300" height="400" fill="#050914"/>
<g stroke="${c1}" stroke-opacity=".08">${Array.from({length:12},(_,i)=>`<line x1="0" y1="${i*34}" x2="300" y2="${i*34}"/><line x1="${i*27}" y1="0" x2="${i*27}" y2="400"/>`).join('')}</g>
<ellipse cx="150" cy="235" rx="135" ry="170" fill="url(#aura)"/>
<path class="flames" d="M60 380 C70 300 40 260 80 200 C85 250 100 240 105 205 C115 250 125 230 130 180 C140 230 150 210 152 160 C160 215 175 220 178 180 C185 230 200 240 205 200 C210 240 222 250 228 205 C260 260 235 300 245 380 Z" fill="url(#flame)"/>
<ellipse cx="150" cy="382" rx="95" ry="10" fill="${c2}" opacity="${.35*a}"/>
<!-- pernas e botas -->
<path d="M138 296 L134 374 L148 374 L150 312 L152 374 L166 374 L162 296 Z" fill="#141a2c"/>
<path d="M130 372 L150 372 L150 392 L124 392 Z M150 372 L170 372 L176 392 L150 392 Z" fill="#05070f"/>
<!-- sobretudo longo com abas -->
<path d="M112 136 C104 160 100 200 100 236 L96 330 L70 380 L128 372 L140 298 L150 252 L160 298 L172 372 L230 380 L204 330 L200 236 C200 200 196 160 188 136 Z" fill="url(#coat)" stroke="${c1}" stroke-opacity=".35"/>
<path d="M100 300 L84 352 M200 300 L216 352" stroke="${c1}" stroke-opacity=".18"/>
<path d="M140 150 L150 162 L160 150 L158 230 L142 230 Z" fill="#05070f"/>
<rect x="103" y="228" width="94" height="7" fill="#0b1226" stroke="${c1}" stroke-opacity=".45"/>
<!-- gola alta -->
<path d="M114 134 L132 116 L150 142 L168 116 L186 134 L180 152 L150 164 L120 152 Z" fill="#0f1730" stroke="${c1}" stroke-opacity=".5"/>
<!-- braços -->
<path d="M112 140 C96 150 90 180 88 214 L84 262 L98 266 L104 220 C106 196 110 176 118 160 Z" fill="#121a33" stroke="${c1}" stroke-opacity=".3"/>
<path d="M188 140 C204 150 210 180 212 214 L216 258 L202 262 L196 220 C194 196 190 176 182 160 Z" fill="#121a33" stroke="${c1}" stroke-opacity=".3"/>
<circle cx="91" cy="270" r="7" fill="#d8c8ba"/><circle cx="209" cy="266" r="7" fill="#d8c8ba"/>
<!-- cabeça -->
<path d="M134 84 C134 70 142 62 150 62 C158 62 166 70 166 84 C166 100 160 114 150 118 C140 114 134 100 134 84 Z" fill="#e0d0c2"/>
<path d="M150 118 C140 114 135 104 134 94 L166 94 C165 104 160 114 150 118 Z" fill="#000" opacity=".22"/>
<path d="M146 108 L154 108" stroke="#7a6658" stroke-width="1.2"/>
<!-- cabelo com franja -->
<path d="M128 94 L123 70 L112 64 L127 58 L120 41 L137 47 L143 30 L152 45 L162 28 L167 47 L182 40 L175 57 L189 63 L176 70 L172 94 L166 77 L160 89 L156 74 L150 91 L144 74 L140 89 L134 77 Z" fill="#0b0e1c"/>
<!-- olhos -->
<g filter="url(#glow)"><path d="M139 90 L147 88.5 L147 92 L140 93 Z" fill="${c1}" opacity="${.5+.5*a}"/><path d="M153 88.5 L161 90 L160 93 L153 92 Z" fill="${c1}" opacity="${.5+.5*a}"/></g>
<!-- equipamentos -->
<g style="${st(g('visor'))}"><path d="M132 86 L168 86 L166 96 L134 96 Z" fill="${c1}" fill-opacity=".3" stroke="${c1}"/></g>
<g style="${st(g('armor'))}"><path d="M102 138 L124 130 L126 152 L94 162 Z M198 138 L176 130 L174 152 L206 162 Z" fill="#26314f" stroke="${c1}"/></g>
<g style="${st(g('gaunt'))}"><path d="M84 238 L102 236 L100 262 L84 264 Z M198 234 L216 236 L216 258 L200 260 Z" fill="#26314f" stroke="${c1}"/></g>
<g style="${st(g('amulet'))}"><path d="M150 176 L157 188 L150 200 L143 188 Z" fill="${c1}" stroke="#fff" stroke-width=".5"/><path d="M140 160 L150 176 L160 160" fill="none" stroke="${c1}" stroke-width=".8"/></g>
<g style="${st(g('shield'))}"><path d="M58 206 L86 196 L102 216 L96 256 L72 270 L54 248 Z" fill="#141e3a" stroke="${c1}" stroke-width="2"/><path d="M78 214 L78 252 M62 232 L96 232" stroke="${c1}" stroke-width="1.5"/></g>
<g style="${st(g('blade'))}"><path d="M206 270 L258 70 L266 72 L216 274 Z" fill="${c1}" fill-opacity=".85" stroke="#fff" stroke-width=".6"/><path d="M196 264 L230 274" stroke="#9aa7bd" stroke-width="4"/><path d="M206 270 L201 292" stroke="#0b0e1c" stroke-width="6"/></g>
${runes}
<text x="150" y="26" text-anchor="middle" font-family="Rajdhani,Orbitron,sans-serif" font-weight="800" font-size="20" letter-spacing="6" fill="${c1}" filter="url(#glow)">RANK ${h.rank.r}</text>
</svg>`;
 }

 // ---------- tela ----------
 function render(){
  const s=App.state,box=document.getElementById('hunter-body');if(!s||!box)return;
  const h=compute(s),el=App.el;
  let chosen=null;try{chosen=localStorage.getItem(TKEY);}catch{}
  const owned=h.titles.filter(t=>t.ok),title=owned.find(t=>t.t===chosen)?.t||h.rank.title;
  const wrap=el('div',{class:'hunter'});
  const av=el('div',{class:'hunter-avatar'});av.innerHTML=avatar(h);
  const gearList=Object.entries(GEAR).map(([sub,[,label]])=>{const a=h.attrs.find(x=>x.subject===sub),sc=a?a.score:0;return el('li',{class:sc>=60?'on':sc>=30?'half':''},el('span',{text:label}),el('small',{text:(NAME[sub]||sub)+' '+(sc>=85?'85+ lendária':sc>=60?'60+ ativa':sc>=30?'30+ fraca':'bloqueada · '+sc+'/30')}));});
  wrap.append(
   el('div',{class:'hunter-top'},av,el('div',{class:'hunter-id'},
    el('small',{text:'[SISTEMA] JANELA DO CAÇADOR'}),
    el('div',{class:'h-lvl'},el('b',{text:String(h.lvl)}),el('span',{text:'NÍVEL'})),
    el('p',{class:'h-title',text:title}),
    el('div',{class:'xp'},el('i',{style:'width:'+Math.min(100,Math.round(h.cur/h.span*100))+'%'})),
    el('p',{class:'h-xp',text:'XP '+h.cur+' / '+h.span+' · domínio '+h.dom+'%'}),
    el('p',{class:'h-aura',text:h.aura>=1?'Aura plena':h.aura>=.6?'Aura enfraquecendo ('+h.idle+' dias sem treino)':'Aura quase apagada ('+h.idle+' dias sem treino)'}),
    el('ul',{class:'h-gear'},...gearList)
   )),
   el('h3',{class:'h-sec',text:'Atributos'}),
   el('p',{class:'note',text:'Cada atributo é a parte da matéria que está firme na memória (o app projeta que você lembra por 3 semanas ou mais). Sobe com revisão e cai se a matéria ficar parada.'}),
   el('div',{class:'h-attrs'},...h.attrs.map(a=>el('div',{class:'h-attr'},el('span',{text:a.name}),el('div',{class:'bar'},el('i',{style:'width:'+a.score+'%'})),el('b',{text:String(a.score)})))),
   el('h3',{class:'h-sec',text:'Penalidades do Sistema'}),
   el('ul',{class:'h-pen'},
    el('li',{class:h.missed?'bad':''},el('span',{text:'Dias sem treino desde o início'}),el('b',{text:h.missed?h.missed+' · −'+h.penaltyXp+' XP':'nenhum'})),
    el('li',{class:h.idle>=2?'bad':''},el('span',{text:'Aura'}),el('b',{text:h.idle<=1?'plena':h.idle+' dias sem treino'})),
    el('li',{class:h.overdue>20?'bad':''},el('span',{text:'Cartões atrasados há 3+ dias (derrubam os atributos)'}),el('b',{text:String(h.overdue)})),
    el('li',{},el('span',{text:'Sequência atual'}),el('b',{text:h.streak+(h.streak===1?' dia':' dias')}))),
   el('p',{class:'note',text:'Cada dia sem nenhuma revisão custa '+XP_MISSED+' XP (dá para cair de nível) e zera a sequência. O rank exige nível e domínio: se os atributos caírem, o rank cai junto.'}),
   el('h3',{class:'h-sec',text:'Chefe semanal'}),
   h.leeches?el('div',{class:'boss'},el('span',{text:'Os cartões que você já errou 4 vezes ou mais. Derrote acertando todos nesta semana.'}),el('div',{class:'bar hp'},el('i',{style:'width:'+Math.round(100*h.bossLeft/h.leeches)+'%'})),el('b',{text:h.bossLeft?'HP '+h.bossLeft+' / '+h.leeches:'DERROTADO'})):el('p',{class:'note',text:'Nenhum cartão com 4 erros ou mais. Sem chefe por enquanto.'}),
   el('h3',{class:'h-sec',text:'Masmorras (aulas)'}),
   el('p',{class:'note',text:'Conquistada quando 90% dos cartões da aula estão firmes. Uma conquistada pode desabar se você esquecer.'}),
   (()=>{const row=d=>el('div',{class:'dg'+(d.done?' done':'')},el('span',{text:(d.done?'✓ ':'')+d.name}),el('div',{class:'bar'},el('i',{style:'width:'+d.pct+'%'})),el('b',{text:d.f+'/'+d.n}));
    const open=h.dungeons.filter(d=>!d.done).sort((a,b)=>b.pct-a.pct),done=h.dungeons.filter(d=>d.done);
    return el('div',{class:'h-dungeons'},el('p',{class:'dg-count',text:done.length+' conquistada(s) de '+h.dungeons.length+'. Mais perto de cair:'}),...open.slice(0,6).map(row),
     el('details',{},el('summary',{text:'Ver todas as masmorras'}),...done.map(row),...open.slice(6).map(row)));})(),
   el('h3',{class:'h-sec',text:'Títulos'}),
   el('p',{class:'note',text:'Toque num título conquistado para exibi-lo abaixo do seu nível.'}),
   el('div',{class:'h-titles'},...h.titles.map(t=>{const b=el('button',{type:'button',class:'tt'+(t.ok?' ok':'')+(t.t===title?' on':''),disabled:!t.ok},el('b',{text:t.ok?t.t:'???'}),el('small',{text:t.d}));if(t.ok)b.onclick=()=>{try{localStorage.setItem(TKEY,t.t);}catch{}render();window.Player?.update();};return b;}))
  );
  box.replaceChildren(wrap);
 }
 // aviso de penalidade ao abrir, uma vez por dia
 function penaltyNotice(){
  const s=App.state;if(!s)return;const h=compute(s);let seen='';try{seen=localStorage.getItem(PKEY)||'';}catch{}
  const yest=R.day(new Date(Date.now()-DAY));
  if(h.missedDays.includes(yest)&&seen!==R.day(new Date())){
   try{localStorage.setItem(PKEY,R.day(new Date()));}catch{}
   const run=[];for(let i=h.missedDays.length-1;i>=0;i--){const d=h.missedDays[i];if(i===h.missedDays.length-1||Date.parse(h.missedDays[i+1])-Date.parse(d)===DAY)run.push(d);else break;}
   const o=App.el('div',{class:'levelup penalty',role:'alert'},App.el('div',{},App.el('small',{text:'[SISTEMA] PENALIDADE'}),App.el('b',{text:'−'+run.length*XP_MISSED+' XP'}),App.el('span',{text:run.length+(run.length>1?' dias':' dia')+' sem treinar. Sequência zerada e aura enfraquecida.'})));
   o.onclick=()=>o.remove();document.body.append(o);setTimeout(()=>o.remove(),4000);
  }
 }
 window.Hunter={compute,render,RANKS};
 document.querySelector('[data-tab="hunter"]')?.addEventListener('click',render);
 setTimeout(penaltyNotice,1500);
})();
