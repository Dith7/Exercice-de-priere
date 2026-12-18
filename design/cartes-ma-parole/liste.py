import json, os
S=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../src/data/segond-nt.json')))
W=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../src/data/web-nt.json')))
EN={'Matthieu':'Matthew','Marc':'Mark','Luc':'Luke','Jean':'John','Actes':'Acts','Romains':'Romans','1 Corinthiens':'1 Corinthians','2 Corinthiens':'2 Corinthians','Galates':'Galatians','Éphésiens':'Ephesians','Philippiens':'Philippians','Colossiens':'Colossians','1 Thessaloniciens':'1 Thessalonians','2 Thessaloniciens':'2 Thessalonians','1 Timothée':'1 Timothy','2 Timothée':'2 Timothy','Hébreux':'Hebrews','Jacques':'James','1 Pierre':'1 Peter','1 Jean':'1 John','Apocalypse':'Revelation'}
LECTEURS='''Matthieu 7.1;Matthieu 6.25;Matthieu 6.34;1 Corinthiens 1.27;1 Corinthiens 3.8;1 Corinthiens 3.23;1 Timothée 6.17;Galates 3.11;Luc 7.48;Luc 8.50;Luc 10.42;Luc 12.34;Luc 14.11;Luc 21.36;Marc 3.35;Marc 10.27;Matthieu 6.3;Matthieu 6.6;Matthieu 6.33;Matthieu 7.7;Matthieu 7.12;Matthieu 7.13;Matthieu 7.21;Matthieu 11.28;Matthieu 18.19;Matthieu 18.20;Matthieu 21.22;Matthieu 22.37;Matthieu 22.39;1 Corinthiens 3.9;1 Corinthiens 3.11;1 Corinthiens 3.16;1 Corinthiens 10.13;1 Corinthiens 9.24;1 Corinthiens 6.20;1 Corinthiens 1.25;1 Corinthiens 10.24'''
CHOIX='''Jean 3.16;Jean 8.12;Jean 10.10;Jean 10.11;Jean 14.1;Jean 14.6;Jean 14.27;Jean 15.5;Jean 15.16;Jean 16.33;Jean 11.25;Jean 6.35;Jean 8.32;Jean 13.34;Romains 5.8;Romains 8.1;Romains 8.28;Romains 8.31;Romains 8.37;Romains 12.2;Romains 12.12;Romains 15.13;Romains 10.17;2 Corinthiens 5.17;2 Corinthiens 12.9;2 Corinthiens 4.16;2 Corinthiens 9.7;Galates 2.20;Galates 5.22;Galates 6.9;Éphésiens 2.8;Éphésiens 2.10;Éphésiens 4.32;Éphésiens 6.10;Philippiens 1.6;Philippiens 4.6;Philippiens 4.7;Philippiens 4.13;Philippiens 4.19;Philippiens 4.4;Colossiens 3.23;1 Thessaloniciens 5.18;2 Thessaloniciens 3.3;2 Timothée 1.7;Hébreux 4.16;Hébreux 10.23;Hébreux 11.1;Hébreux 13.5;Hébreux 13.8;Jacques 1.5;Jacques 4.8;Jacques 1.12;1 Pierre 5.7;1 Pierre 2.9;1 Pierre 5.10;1 Jean 1.9;1 Jean 4.18;1 Jean 4.19;1 Jean 5.14;Apocalypse 3.20;Apocalypse 21.4;Apocalypse 21.5;Apocalypse 22.17;Luc 1.37;Matthieu 5.8;Matthieu 5.16;Jean 15.13;Romains 8.18;Philippiens 1.21;Hébreux 13.6;1 Jean 3.1'''
ANGLAIS='Jean 3.16;Philippiens 4.13;Matthieu 11.28;Romains 8.28;Matthieu 6.33;Jean 14.27;2 Corinthiens 5.17;Philippiens 4.6;1 Pierre 5.7;Apocalypse 22.17'
def ref(r):
    b,cv=r.rsplit(' ',1);c,v=cv.split('.');return b,int(c),int(v)
out=[];seen=set()
for src,lst in (('lecteurs',LECTEURS),('choix',CHOIX)):
    for r in lst.split(';'):
        r=r.strip();assert r not in seen,r;seen.add(r)
        b,c,v=ref(r);t=S[b][c-1][v-1]
        out.append({'langue':'fr','source':src,'ref':f'{b} {c}.{v}','texte':t})
for r in ANGLAIS.split(';'):
    b,c,v=ref(r);t=W[b][c-1][v-1]
    out.append({'langue':'en','source':'lecteurs' if r in LECTEURS else 'choix','ref':f'{EN[b]} {c}:{v}','texte':t})
fr=[o for o in out if o['langue']=='fr']
print(len(fr),'fr', sum(o['source']=='lecteurs' for o in fr),'des lecteurs;', len(out)-len(fr),'en')
for o in sorted(out,key=lambda o:-len(o['texte']))[:8]: print(len(o['texte']),o['ref'])
import re
for o in out:
    t=o['texte'].strip()
    for a,b in (('“','”'),('«','»')):
        if t.count(a)!=t.count(b): t=t.replace(a,'').replace(b,'').strip()
    t=t.replace('‘','')  # ’ sert d'apostrophe : on le garde toujours
    t=t[0].upper()+t[1:]
    t=re.sub(r'\s*[;,:]$','…',t)
    o['texte']=t
json.dump(out,open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'versets.json'),'w'),ensure_ascii=False,indent=1)
