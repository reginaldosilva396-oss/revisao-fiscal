import re
from num2words import num2words
LET={c:c.upper() for c in 'abcdefghijklmnopqrstuvwxyz'}; LET.update(e='é',o='ó',w='dáblio',y='ípsilon',k='cá')
FULL={'OS':'organização social','AVP':'ajuste a valor presente','CMV':'custo da mercadoria vendida','DF':'Distrito Federal','CF':'Constituição Federal','MP':'Ministério Público','PL':'patrimônio líquido','PIB':'píbi','PNB':'produto nacional bruto','DRA':'demonstração do resultado abrangente','DRE':'demonstração do resultado','DFC':'demonstração dos fluxos de caixa','DVA':'demonstração do valor adicionado','DLPA':'demonstração dos lucros acumulados','DMPL':'demonstração das mutações do patrimônio líquido','LC':'lei complementar','LO':'lei ordinária','EC':'emenda constitucional','PEC':'proposta de emenda','IR':'imposto de renda','CS':'contribuição social','II':'imposto de importação','IE':'imposto de exportação','IS':'imposto seletivo','ITR':'I T R','CIDE':'cide','CDA':'certidão de dívida ativa','LL':'lucro líquido','LB':'lucro bruto','RLP':'realizável a longo prazo','ANC':'ativo não circulante','AC':'ativo circulante','PC':'passivo circulante','FCO':'fluxo de caixa operacional','FCI':'fluxo de investimento','FCF':'fluxo de financiamento','EI':'estoque inicial','EF':'estoque final','VRL':'valor realizável líquido','RLEE':'renda líquida enviada ao exterior','PEPS':'pépis','UEPS':'uépis','PECLD':'perda estimada com clientes','BP':'balanço patrimonial','PR':'presidente da República','CN':'Congresso Nacional','TC':'tribunal de contas','TCs':'tribunais de contas','TCE':'tribunal de contas do Estado','TCEs':'tribunais de contas dos Estados','TCM':'tribunal de contas dos Municípios','TCDF':'tribunal de contas do Distrito Federal','TJ':'tribunal de Justiça','TJs':'tribunais de Justiça','TRFs':'tribunais regionais federais','TRF':'tribunal regional federal','DFs':'demonstrações','DW':'data warehouse','DWs':'data warehouses','SV':'súmula vinculante','ADI':'ação direta de inconstitucionalidade','HC':'habeas corpus','HD':'habeas data','MS':'mandado de segurança','MI':'mandado de injunção','RE':'recurso extraordinário','REsp':'recurso especial','PGR':'procurador-geral da República','PGE':'procuradoria-geral do Estado','CTN':'código tributário','FPM':'fundo dos Municípios','FPE':'fundo dos Estados','ADCT':'ato das disposições transitórias','DIFAL':'difál','CONFAZ':'confáz','PIS':'pis','COFINS':'cofins','Cofins':'cofins','COSIP':'cosíp','CARF':'cárfi','ORA':'outros resultados abrangentes','MEP':'equivalência patrimonial','ME':'microempresa','EPP':'empresa de pequeno porte','MEI':'mei','VA':'valor adicionado','VJ':'valor justo','VP':'valor presente','PMgC':'propensão marginal a consumir','PMgL':'produtividade marginal do trabalho','OA':'oferta agregada','DA':'demanda agregada','BC':'Banco Central','ZFM':'Zona Franca de Manaus','PcD':'pessoa com deficiência','FGV':'F G V','CESPE':'céspe','SELECTs':'selécts','UF':'unidade da federação','LAI':'lei de acesso à informação','SELIC':'sélic','Selic':'sélic','STN':'Tesouro Nacional','IA':'inteligência artificial','PK':'chave primária','FK':'chave estrangeira','FKs':'chaves estrangeiras','MER':'modelo entidade-relacionamento','DER':'diagrama entidade-relacionamento','OLAP':'ôlap','ISO':'iso','DELETEs':'delítes','NoSQL':'nôu S Q L','AJ':'auditor','MPU':'Ministério Público da União','DPU':'Defensoria Pública da União','CD':'Câmara','SF':'Senado','CNMP':'conselho nacional do Ministério Público','SA':'sociedade anônima','CC':'código civil','PJ':'pessoa jurídica','PF':'pessoa física','LRF':'lei de responsabilidade fiscal','LDO':'lei de diretrizes orçamentárias','LOA':'lei orçamentária','PPA':'plano plurianual','OAB':'O A B','ETL':'E T L','AND':'énd','OR':'ór','BNDES':'B N D E S','JSON':'djêison','DMBOK':'D M bók','CRUD':'crãd'}
SPELL='PED CDC DCTF CLT CPI DRA CRC CFC CVM TIR STF STJ IBS CBS ICMS IPI ISS CPC IPVA IPTU ITBI SGBD CNJ TCU ITCMD ITCD IOF IRRF TST TSE NBC TG FNBC FCC HDFS DDL DML SCD CSV XML RDF CPF CNPJ GLP ICT UFC TRE TRT TREs TRTs AGU PGFN SQL BPM RJ CTB FNDR FI BI CE SP PE'.split()
WORDS_EN={'WHERE':'uér','UNIQUE':'iunique','COUNT':'cáunt','JOIN':'djóin','GROUP BY':'grúpi bái','ORDER BY':'órder bái','HAVING':'révin','SELECT':'seléct','FROM':'fróm','LIMIT':'límit','NULL':'nâl','CREATE':'criêit','LIKE':'láic','OFFSET':'ófset','INNER':'íner','LEFT':'léft','UNION':'iúnion','DELETE':'delít','UPDATE':'ap-dêit','DROP':'dróp','ALTER':'álter','EXCEPT':'ecsépt','VIEW':'viú','AVG':'A V G','SUM':'sâm','MAX':'max','MIN':'min','NULLIF':'nâl if','SPARC':'spárc','ANSI':'ânsi','SNOWFLAKE':'snôu-flêic'}
EST=[(r'\b'+a+r'\b',b) for a,b in [('goodwill','gúd-uil'),('impairment','impérment'),('crowding out','cráudin áut'),('Keynes','quêins'),('Say','sei'),('Tobin','tôbin'),('data warehouse(s?)','deita uér-ráus'),('drill down','dril dáun'),('drill up','dril áp'),('slice and dice','sláis end dáis'),('Smith','ismíf'),('Hadoop','radúp'),('rollback','rôubéc'),('leasing','lísin'),('data mart(s?)','deita márti'),('MapReduce','mép ridiússe'),('commit','comíti'),('roll up','rôu áp'),('big data','big deita'),('snowflake','isnôu fleic'),('data lake','deita leic'),('dashboard(s?)','déchbord'),('clusters?','clâster')]]
ROM=r'(?:X{0,3})(?:IX|IV|V?I{0,3})'
def rom(s):
    v=dict(I=1,V=5,X=10,L=50);t=0
    for a,b in zip(s,s[1:]+' '): t+=-v[a] if b in v and v[b]>v[a] else v[a]
    return t
def card(n,g='m'):
    s=num2words(n,lang='pt_BR').replace(',','')
    if g=='f': s=re.sub(r'\bum\b(?! mil)','uma',s);s=re.sub(r'\bdois\b','duas',s);s=re.sub(r'entos\b','entas',s)
    return s
def ordi(n,g='m'):
    s=num2words(n,lang='pt_BR',to='ordinal'); return re.sub(r'o\b','a',s) if g=='f' else s
FEM=r'(?=\s+(?:horas?|unidades?|pessoas?|vezes|parcelas?|alíquotas?|ações|sessões|casas|características|formas|colunas|tabelas|quotas|cotas|etapas|fases|esferas|contas|demonstrações|funções|hipóteses|regras|condições|linhas|chaves|notas|máquinas|assertivas|exceções|razões|competências|camadas))'
def num(tok,g='m'):
    if re.fullmatch(r'\d{1,3}(\.\d{3})+(,\d+)?',tok): tok=tok.replace('.','')
    if ',' in tok:
        a,b=tok.split(',',1); return card(int(a.replace('.','')),g)+' vírgula '+('zero '*(len(b)-len(b.lstrip('0'))) if b.strip('0') else '')+card(int(b))
    if len(tok)>12 or (len(tok)>1 and tok[0]=='0'): return ' '.join(card(int(c)) for c in tok if c.isdigit())
    return card(int(tok.replace('.','')),g)
def norm(t,keep_nl=False):
    t=t.replace('**','').replace('`','').replace('\u00a0',' ')
    t=re.sub(r'^\s*[•·]\s*','',t,flags=re.M)
    t=re.sub(r'\s*\n+\s*',lambda m:'. ',t); t=re.sub(r'([.!?:;,])\.(?=\s)',r'\1',t)
    t=re.sub(r'_{2,}|\.{4,}',' lacuna ',t); t=t.replace('…','.').replace('...','.')
    t=re.sub(r'\bn[ºo°]\s*(?=\d)','número ',t)
    # moeda
    def money(m):
        n=m[1];s=m[2]
        esc={'mil':'mil','mi':'milhões','milhões':'milhões','milhão':'milhão','bi':'bilhões','bilhões':'bilhões'}.get(s or '')
        if esc: return num(n)+' '+esc+(' de reais' if esc!='mil' else ' reais')
        if ',' in n:
            a,b=n.split(',');a=int(a.replace('.',''));b=int(b.ljust(2,'0')[:2]);r=card(a)+(' real' if a==1 else ' reais')
            return r+(' e '+card(b)+' centavos' if b else '')
        v=int(n.replace('.','')); return card(v)+(' de' if v%1000000==0 and v else '')+(' real' if v==1 else ' reais')
    t=re.sub(r'R\$\s?(\d[\d.]*(?:,\d+)?)(?:\s(mil|mi|milhões|milhão|bi|bilhões)\b)?',lambda m:money([0,m[1].rstrip('.'),m[2]])+('.' if m[1].endswith('.') else ''),t)
    t=re.sub(r'(?<=\d) mi\b',' milhões',t)
    # leis e artigos
    t=re.sub(r'\bLei (?:n\S* )?(\d+(?:\.\d+)?)/(\d{4})',r'Lei \1 de \2',t)
    t=re.sub(r'\b(LC|EC|SV|ADI|CPC|MP|ADCT|Tema|Súmula)\s(\d+)/(\d{4})',r'\1 \2, de \3,',t)
    t=re.sub(r'\bMP (?=\d|que perd|rejeit|não|pode|edit)','medida provisória ',t); t=re.sub(r'\b[Aa] MP\b','a medida provisória',t); t=re.sub(r'\bpor MP\b','por medida provisória',t)
    t=re.sub(r'\b(CTN|CF|CPC|CTB)/(\d{2,4})',r'\1 de \2',t)
    t=re.sub(r'\barts\.\s?',' artigos ',t); t=re.sub(r'\b[Aa]rt\.\s?','artigo ',t); t=re.sub(r'\binc\.\s?','inciso ',t)
    t=re.sub(r'\bp\. ?ú\.','parágrafo único',t); t=re.sub(r'\(?\bp\.\s?\d+(?:[-–]\d+)?\)?','',t); t=re.sub(r'\bun\.','unidades',t); t=re.sub(r'\bex\.:','por exemplo:',t)
    o=lambda m:ordi(int(m[1])) if int(m[1])<=9 or m[0].rstrip()[-1] in 'ºo°' else card(int(m[1]))
    t=re.sub(r'§§\s?(\d+)[ºo°]?\s(e|a)\s(\d+)[ºo°]?',lambda m:'parágrafos '+(ordi(int(m[1])) if int(m[1])<10 else card(int(m[1])))+' '+m[2]+' '+(ordi(int(m[3])) if int(m[3])<10 else card(int(m[3]))),t)
    t=re.sub(r'§\s?(\d+)[ºo°]?',lambda m:'parágrafo '+(ordi(int(m[1])) if int(m[1])<10 else card(int(m[1]))),t); t=t.replace('§','parágrafo ')
    t=re.sub(r'\bartigo (\d+)[º°]?(?![\d.])',lambda m:'artigo '+(ordi(int(m[1])) if int(m[1])<10 else card(int(m[1]))),t)
    # romanos: após artigo/inciso, ou no começo de item "XII:" ou "I –"
    R=lambda s:card(rom(s)) 
    t=re.sub(r'((?:artigo|inciso|incisos|parágrafo) [^,.;()]{1,30}?,\s?)([IVX]+)\b',lambda m:m[1]+R(m[2]),t)
    t=re.sub(r'\b(incisos?|item|itens|alternativas?|assertivas?|afirmações|[Cc]ertos?|Título|Capítulo|e) ([IVX]+)\b(?!\s*\()',lambda m:m[1]+' '+R(m[2]) if m[2] not in('II',) or m[1]!='e' else m[0],t)
    t=re.sub(r'(?:(?<=^)|(?<=[.:;(] ))([IVX]+)(?=\s?[:–—-]\s)',lambda m:R(m[1])+',',t)
    t=re.sub(r'\b(III|IV|VI|VII|VIII|IX|XI|XII|XIII|XIV|XV|XVI|XVII|XXI|XXX|XXV)\b',lambda m:R(m[1]),t)
    t=re.sub(r'\b(I|um|II|III) e II\b',lambda m:m[1]+' e dois',t)
    if 'II' in t: t=re.sub(r'\bII\b(?!I)',lambda m:'imposto de importação' if re.search(r'\b([oO]|[dD]o|[nN]o|[aA]o)\s$',t[max(0,m.start()-4):m.start()]) or re.search(r'\b(IE|IPI|IOF)\b',t[max(0,m.start()-12):m.end()+12]) else 'dois',t)
    # datas
    MES='janeiro fevereiro março abril maio junho julho agosto setembro outubro novembro dezembro'.split()
    def dt(m):
        d,mm=int(m[1]),int(m[2])
        if not(1<=d<=31 and 1<=mm<=12): return m[0]
        return ('primeiro' if d==1 else card(d))+' de '+MES[mm-1]+(' de '+card(int(m[3])) if m[3] else '')
    t=re.sub(r'\b(\d{1,2})/(\d{1,2})/(\d{4})\b',dt,t); t=re.sub(r'\b([1-3]\d|0?[1-9])/(0[1-9]|1[0-2])\b()',dt,t)
    fr={(1,2):'metade',(1,3):'um terço',(2,3):'dois terços',(3,5):'três quintos',(1,5):'um quinto',(1,10):'um décimo',(1,12):'um doze avos',(1,4):'um quarto',(3,4):'três quartos'}
    t=re.sub(r'\b(\d{1,2})/(\d{1,2})\b(?!/)',lambda m:fr.get((int(m[1]),int(m[2])),m[1]+' sobre '+m[2]),t)
    t=re.sub(r'(\d)\s?%\s?a\.\s?a\.',r'\1 por cento ao ano',t); t=re.sub(r'\ba\.\s?m\.',' ao mês',t)
    t=re.sub(r'(?<=\d)\s?%',' por cento',t); t=t.replace('%',' por cento ')
    t=re.sub(r'(\d+(?:,\d+)?)²',r'\1 ao quadrado',t); t=re.sub(r'(\d+(?:,\d+)?)³',r'\1 ao cubo',t); t=re.sub(r'\^\s?(\d+)',r' elevado a \1',t)
    t=re.sub(r'(\d+)\s?h\b',r'\1 horas',t); t=re.sub(r'\b[qQ]\d{6,}\b','',t); t=re.sub(r'°(?=\s?\w)',' graus ',t)
    t=re.sub(r'(\d+)[º]',lambda m:ordi(int(m[1])),t); t=re.sub(r'(\d+)[ª]',lambda m:ordi(int(m[1]),'f'),t); t=t.replace('°',' graus')
    t=re.sub(r'\+\s?(?=\d+ (?:por cento|dias))','mais ',t)
    for a,b in [('→',', então ,'),('−',' menos '),('×',' vezes '),('÷',' dividido por '),('=',' igual a '),('≠',' diferente de '),('≈',' aproximadamente '),('±',' mais ou menos '),('+',' mais '),('↑',' sobe '),('↓',' cai '),('>=',' maior ou igual a '),('>',' maior que '),('<',' menor que '),('≥',' maior ou igual a '),('≤',' menor ou igual a '),('*',''),('&',' e '),('·',', '),('•',', ')]: t=t.replace(a,b)
    t=re.sub(r'(?<=\s)-(?=\d)','menos ',t)
    t=re.sub(r'\s?[—–]\s?',', ',t); t=re.sub(r'\b([Cc]usto)/(?=benefício)',r'\1-',t); t=re.sub(r'\be/ou\b','e ou',t); t=re.sub(r'(?<=\w)/(?=\w)',' ou ',t); t=t.replace('/',' ou ')
    t=re.sub(r'(?<=\d)[.](?=\d{3}\b)','',t)
    t=re.sub(r'(?<=\d)(?=[A-Z]{2})',' ',t); t=re.sub(r'\bR(?=\d)','R ',t); t=t.replace('_',' ').replace('^',' elevado a ')
    t=re.sub(r'\b(SE|UM|OU|AO|IN|ON|DA|NO|NA|EM)\b',lambda m:m[0].lower(),t)
    t=re.sub(r'\bPIBpm\b','píbi a preços de mercado',t); t=re.sub(r'\bP[IN]Bcf\b',lambda m:('píbi' if m[0][1]=='I' else 'produto nacional bruto')+' a custo de fatores',t); t=re.sub(r'\bPNBpm\b','produto nacional bruto a preços de mercado',t)
    t=re.sub(r'\d+(?:,\d+)?'+FEM,lambda m:num(m[0],'f'),t); t=re.sub(r'\d+(?:,\d+)?',lambda m:num(m[0]),t)
    for k,v in WORDS_EN.items(): t=re.sub(r'\b'+k+r'\b',v,t)
    for k in sorted(FULL,key=len,reverse=True): t=re.sub(r'(?<![\w])'+re.escape(k)+r'(?![\w])',FULL[k],t)
    sp=lambda w:' '.join(LET[c.lower()] for c in w if c.lower() in LET)
    def ac(m):
        w=m[0].replace(' ','')
        if w[0] in 'OAE' and (w[1:] in SPELL or w[1:] in FULL): return m[0][0]+' '+sp(w[1:])
        return sp(w)
    t=re.sub(r'\b(?:[A-Z] ){1,6}[A-Z]\b',ac,t)
    for k in SPELL: t=re.sub(r'\b'+k+r'\b',sp(k),t)
    t=re.sub(r'\b([A-Z])\b(?![\'’])',lambda m:m[1] if m[1] in 'AEO' else LET[m[1].lower()],t)
    t=re.sub(r'\b[A-ZÁÉÍÓÚÂÊÔÃÕÇ]{3,}\b',lambda m:m[0].lower(),t)
    for a,b in EST: t=re.sub(a,b,t,flags=re.I)
    t=re.sub(r'["“”«»\[\]{}]','',t); t=re.sub(r'\s*\(\s*',', ',t); t=re.sub(r'\s*\)\s*(?=[.,;:!?])','',t); t=re.sub(r'\s*\)\s*',', ',t)
    t=re.sub(r'\s+([.,;:!?])',r'\1',t); t=re.sub(r'([,;:])(?:\s*[,;:])+',r'\1',t); t=re.sub(r'[,;:]+\s*([.!?])',r'\1',t); t=re.sub(r'([.!?])(?:\s*[.,;])+',r'\1',t); t=re.sub(r'\s+',' ',t).strip(' ,;')
    return t
