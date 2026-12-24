import cards,norm,re,json,glob
N={'CTBGA':'Contabilidade','DCON':'Direito Constitucional','ECOFP':'Economia','DTRIB':'Direito Tributário','DADM':'Direito Administrativo','TINFO':'Tecnologia da Informação','AUD':'Auditoria','DEMP':'Direito Empresarial','PORT':'Português'}
G=[('CTBGA','00-04','Escrituração e conceitos básicos',[0,1,2,3,4],['Escrituração, livros']),('CTBGA','05-06','Balanço e DRE',[5,6],[]),('CTBGA','07-14-18','Estoques',[7,14,18],[]),('CTBGA','08-10','Patrimônio líquido e dividendos',[8,9,10],[]),('CTBGA','11-13','DFC, DVA e CPC 26',[11,12,13],[]),('CTBGA','15-17','Estrutura conceitual e efeito dos erros',[15,16,17],[]),('CTBGA','19-21','Imobilizado e recuperabilidade',[19,20,21],['Redução ao valor','Imobilizado ×']),('CTBGA','23','Equivalência patrimonial',[23],[]),('CTBGA','33','Ajuste a valor presente',[33],[]),
('DCON','03-05','Direitos fundamentais e remédios',[3,4,5],['Direitos fundamentais e rem']),('DCON','09-10','Organização do Estado e Administração Pública',[9,10],['Organização do Estado e Adm']),('DCON','11-13','Legislativo, processo legislativo e Executivo',[11,12,13],[]),('DCON','14','Poder Judiciário',[14],['Poder Judiciário']),('DCON','15','Funções essenciais à Justiça',[15],[]),('DCON','16','Sistema tributário nacional',[16],[]),
('ECOFP','00-01','Microeconomia',[0,1],[]),('ECOFP','08-09','Contas nacionais',[8,9],[]),('ECOFP','10-11','Moeda e política monetária',[10,11],['Macro: moeda']),('ECOFP','12-13','Clássico e keynesiano',[12,13],[]),
('DTRIB','00-04','Espécies, princípios, competência e legislação',[0,1,2,3,4],[]),('DTRIB','07-08','Lançamento e suspensão',[7,8],[]),('DTRIB','09-10','Extinção, decadência, prescrição e isenção',[9,10],[]),('DTRIB','12-15','Administração tributária, ICMS, ISS e outros',[12,14,15],[]),('DTRIB','16-18','IBS, CBS e repartição de receitas',[16,17,18],[]),
('DADM','06','Atos administrativos',[5,6],[]),('DADM','08','Licitações',[7,8],['Licitações (Lei']),('DADM','imp','Improbidade e Lei Anticorrupção',[],['Improbidade']),('AUD','03-05','Amostragem, fraude, risco e evidência',[3,4,5],[]),('AUD','06b','Princípios, PED e provisões',[],[]),('AUD','06','Controle interno e contingências',[6],[]),('DEMP','00-01','Empresário, estabelecimento e nome',[0,1],[]),
('TINFO','00-02','Dados, SGBD e transações',[0,2],[]),('TINFO','03-05','Modelos e normalização',[3,4,5],[]),('TINFO','06-08','SQL, data warehouse e OLAP',[6,7,8],[]),('TINFO','11-13','Big Data, Hadoop e NoSQL',[11,12,13],[]),('TINFO','53','Qualidade de dados',[53],[]),('PORT','pont','Pontuação',[],['Pontuação'])]
# faixa complementar: escolhe pelo começo do id do cartão, para não mexer na faixa que já existe
IDS={('AUD','06b'):('rev-aud-06b-','Aula 06 (complemento)')}
# texto falado de respostas em tabela que soariam mal lidas linha a linha
FALA={'rev-aud-06b-20261224-001':'O controle contábil protege os ativos e produz dados contábeis confiáveis. Exemplos: segregação de funções, autorização, controle físico de ativos e auditoria interna. O controle administrativo ajuda na condução ordenada dos negócios. Exemplos: controle de qualidade, treinamento, análise de lucratividade e comparação do orçado com o incorrido. O auditor externo avalia os contábeis, e só avalia os administrativos se eles influenciarem os relatórios contábeis.',
'rev-aud-06b-20261224-010':'Na saída de recursos: se for provável, reconhece provisão, desde que o valor seja estimável. Se for possível, só divulga. Se for remota, não divulga. Na entrada de benefícios: se for praticamente certa, reconhece, porque deixou de ser contingente. Se for provável, só divulga. Se for menos que provável, não divulga.',
'rev-aud-06b-20261224-015':'O planejamento olha para as transações: o volume, as entradas que geram várias transações simultâneas sem validação independente, e as trocas eletrônicas com outras entidades. O programa de trabalho examina os sistemas: a segurança, a estrutura e confiabilidade, e a integração com os registros contábeis.'}
SUBJ={'CTBGA':'Contabilidade','DCON':'Direito Const','ECOFP':'Economia','DTRIB':'Direito Trib','DADM':'Direito Adm','TINFO':'Tecnologia','AUD':'Auditoria','DEMP':'Direito Emp','PORT':'Português'}
def aulas(l):
    if not l: return ''
    s=[f'{x:02d}' for x in l]; return 'Aula '+s[0] if len(s)==1 else 'Aulas '+', '.join(s[:-1])+' e '+s[-1]
PERS=re.compile(r'\s*(?:Seu erro:.*$|Voc[êe] (?:marcou|usou|descartou|achou|p[ôo]s|tratou|confundiu|respondeu|parou|esqueceu|somou|mandou|errou|trocou|chegou|disse|escolheu|dividiu|subtraiu|não compensou)[^.]*(?:\.|$))',re.S|re.I)
def clean(s):
    s=re.sub(r'\s*\(?Seu erro mais[^)]*\)?|\s*Na questão do Tec,.*','',s,flags=re.S); s=PERS.sub('',s); s=re.sub(r'[;,]\s*você (?:marcou|usou|descartou|achou|pôs)[^.]*','',s); s=re.sub(r'(?<=\.)\s*\d{1,3}, [IVX]+\)\.',' ',s); s=re.sub(r'\bgabarito [A-Z](?:, [A-Z])+','',s)
    s=re.sub(r'(?m)^\s*-\s','',s); s=re.sub(r'(?<![\w])D (?=[A-ZÁ-Ú][a-zà-ú])','débito em ',s) ; s=re.sub(r'(?<![\w])C (?=[A-ZÁ-Ú][a-zà-ú])','crédito em ',s)
    return s.strip()
def q(c):
    f=clean(c['front'])
    if len(re.findall(r'[×]',f))<=2 and '×' in f and not re.search(r'\d\s*×|×\s*\d',f):
        f=re.sub(r'\s*×\s*',' e ',f)
        if '?' not in f: f='Compare: '+f
    f=re.sub(r'^Complete:?\s*','Complete a lacuna. ',f)
    return ('Certo ou errado? ' if c.get('type')=='ce' or re.match(r'\s*(Certo|Errado)\b',c['back']) else '')+f
def a(c):
    b=clean(c['back'])
    t=c.get('table')
    if t and t.get('rows'): 
        b=(' '.join(f"{r[0]}. Em {t['a']}: {r[1]}. Em {t['b']}: {r[2]}." for r in t['rows']))
    ans=c.get('answer')
    if c.get('type')=='ce' and ans and not re.match(rf'\s*{ans}',b): b=f'{ans}. '+b
    return b
def ok(c):
    t=c['front']+' '+c['back']
    if c['subject']=='Padrões de erro' : return False
    if re.search(r'DFs A|\([A-Z](?:-[A-Z]){2,}\)|SELECT|WHERE .*=|IDF|IDP|_[A-Z]|COUNT\(|certas? I|I e III|F, V|V, F|NULLIF|\bON p',t): return False
    if len(re.findall(r'[=+−×÷→/]',t))>9: return False
    w=len(norm.norm(a(c)).split()); return w<=95 and len(norm.norm(q(c)).split())<=70 and len(clean(c['back']))>3
def ctx(m,t,key=''):
    if m in('DCON','DTRIB','DADM'):
        def f(x):
            w=t[max(0,x.start()-45):x.end()+45]
            return 'Ministério Público' if m=='DADM' or (m=='DCON' and key in('14','15')) or re.search(r'membro|CPI|ADI|prazo ao|sanções ao',w) else 'medida provisória'
        t=re.sub(r'\bMP\b',f,t)
    if m=='ECOFP': t=re.sub(r'\bTC\b','transações correntes',t); t=re.sub(r'\bBP\b','balanço de pagamentos',t)
    if m=='TINFO':
        t=re.sub(r'\bDF\b','dependência funcional',t); t=re.sub(r'\bDFs\b','dependências funcionais',t)
        for n,o in zip('12345',['primeira','segunda','terceira','quarta','quinta']): t=re.sub(rf'\b(?:([Aa]) )?{n}FN\b',lambda x:(x[1]+' ' if x[1] else '')+o+' forma normal',t)
        t=t.replace('FNBC','forma normal de Boyce-Codd')
    if m=='CTBGA': t=re.sub(r'(?m)^C (?=AVP)','crédito em ',t); t=re.sub(r'(?m)^D (?=AVP)','débito em ',t)
    return t
def tracks():
    T=[]
    for f in sorted(glob.glob('ep/*.txt')):
        L=open(f).read().strip().split('\n'); h=L[0][2:].split('|'); segs=[]
        for l in L[1:]:
            l=l.strip()
            if not l: continue
            k='q' if l[:2]=='P:' else 'a' if l[:2]=='R:' else 'n'
            segs.append((k,l[2:].strip() if k!='n' else l,l[2:].strip() if k!='n' else l))
        T.append(dict(id='aula-'+f[3:-4],kind='aula',mat=h[1],title=h[0],sub=h[2],segs=[('n','',f'{N[h[1]]}. {h[0].split("|")[0]}.')]+segs))
    D=list(cards.load().values()); b=json.load(open(cards.L+'revisao-de-bolso.json')); D+=(b.get('cards') or b.get('questions'))
    seen=set();stat=[0,0]; used=set()
    for m,key,ti,ls,tp in G:
        S=[]
        for c in D:
            hit=any(l in[f'{m}-AULA-{x:02d}' for x in ls] for l in c.get('lessons')or[]) or (c['subject'].startswith(SUBJ[m]) and any(c['topic'].startswith(p) for p in tp))
            if (m,key) in IDS: hit=c['id'].startswith(IDS[m,key][0])
            if not hit or c['id'] in used: continue
            used.add(c['id']); k=re.sub(r'\W','',c['front'].lower())
            stat[0]+=1
            if k in seen or not ok(c): stat[1]+=1; continue
            seen.add(k); S.append(c)
        n=max(1,round(len(S)/20)); 
        for i in range(n):
            P=S[i*len(S)//n:(i+1)*len(S)//n]; 
            if not P: continue
            segs=[]
            for c in P: segs+=[('q',clean(c['front']) if c.get('type')!='ce' else 'Certo ou errado? '+clean(c['front']),ctx(m,q(c),key)),('a',a(c),ctx(m,FALA.get(c['id']) or a(c),key))]
            T.append(dict(id=f'treino-{m.lower()}-{key}'+(f'-{i+1}' if n>1 else ''),kind='treino',mat=m,title=ti+(f', parte {i+1}' if n>1 else ''),sub=(IDS.get((m,key),('',''))[1] or aulas(ls) or 'Revisão de bolso' if m!='PORT' else 'Regras de pontuação'),n=len(P),segs=[('n','',f'Treino de perguntas. {N[m]}. {ti}'+(f', parte {i+1}' if n>1 else '')+'. Responda em voz alta antes da resposta.')]+segs))
    rest=[c for c in D if c['id'] not in used]
    return T,stat,rest
if __name__=='__main__':
    T,s,rest=tracks(); w=0
    for t in T:
        k=sum(len(norm.norm(x[2]).split()) for x in t['segs']); w+=k; print(t['id'],t['title'],t.get('n',''),k)
    print(len(T),s,w,'palavras ~h',w/150/60)
    import collections; print(collections.Counter((c['subject'],c['topic'][:40]) for c in rest))
