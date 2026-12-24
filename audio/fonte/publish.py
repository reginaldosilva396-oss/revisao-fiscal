import plan,json,os,shutil,glob
T,_,_=plan.tracks(); O='/home/claude/revisao-fiscal/audio/faixas/'; os.makedirs(O,exist_ok=True)
for f in glob.glob(O+'*'): os.remove(f)
ord='CTBGA DCON DTRIB ECOFP DADM TINFO AUD DEMP PORT'.split(); X=[];miss=[]
for t in T:
    m,j=f"out/{t['id']}.mp3",f"out/{t['id']}.json"
    if not(os.path.exists(j) and os.path.exists(m)): miss.append(t['id']);continue
    d=json.load(open(j)); shutil.copy(m,O); json.dump(dict(cues=d['cues']),open(O+t['id']+'.json','w'),ensure_ascii=False,separators=(',',':'))
    e=dict(id=t['id'],kind=t['kind'],mat=t['mat'],title=t['title'],sub=t['sub'],dur=round(d['dur']),kb=os.path.getsize(m)//1024,key=d['key'])
    if t.get('n'): e['n']=t['n']
    X.append(e)
X.sort(key=lambda e:(ord.index(e['mat']),'extra' not in e['id']))
json.dump(dict(materias={k:plan.N[k] for k in ord},tracks=X),open(O+'index.json','w'),ensure_ascii=False,separators=(',',':'))
for k in('aula','treino'): s=[e for e in X if e['kind']==k]; print(k,len(s),round(sum(e['dur'] for e in s)/3600,2),'h',sum(e['kb'] for e in s)//1024,'MB',sum(e.get('n',0) for e in s))
print('faltam',len(miss),miss[:5])
