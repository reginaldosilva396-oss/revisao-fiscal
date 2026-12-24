import json,glob,re,collections
L='/home/claude/revisao-fiscal/lotes/'
def load():
    D={}
    for b in json.load(open(L+'index.json'))['batches']:
        d=json.load(open(L+b))
        for c in d.get('cards') or d.get('questions') or []: D[c['id']]=c
    return D
if __name__=='__main__':
    D=load();print(len(D))
    g=collections.Counter()
    for c in D.values(): g[(c['subject'],tuple(c.get('lessons')or[]) or c['topic'][:40])]+=1
    for k,v in sorted(g.items(),key=str): print(v,k)
    import random;random.seed(3)
    for c in random.sample(list(D.values()),14): print(c.get('type'),c.get('answer'),'|',c['front'][:300].replace('\n','⏎'),'||',c['back'][:400].replace('\n','⏎'),c.get('table') and 'TABLE')
    t=' '.join(c['front']+' '+c['back'] for c in D.values())
    a=collections.Counter(re.findall(r'\b[A-Z][A-Za-z]*[A-Z][A-Za-z]*\b',t));print(a.most_common(260))
    print(collections.Counter(re.findall(r'[^\w\s.,;:!?()"\'-]',t)).most_common(60))
    print(collections.Counter(re.findall(r'\b[a-zç]{1,5}\.(?= ?[\da-z§])',t)).most_common(50))
