import json,re,yaml
from pathlib import Path
from urllib.parse import urlsplit
rows=[]
for path in sorted(Path('amont/registre/courtiers').glob('*.yaml')):
    r=yaml.safe_load(path.read_text())
    if str(r.get('vise_ue')).lower()!='true' or r.get('sante') in ('blocked','dead','drifted'): continue
    for field in ['source_url','formulaire_url']:
        if field in r and (urlsplit(r[field]).scheme!='https' or not urlsplit(r[field]).hostname): raise ValueError(path)
    if r['methode']=='email':
        if not re.fullmatch(r'[\w.+-]+@[\w.-]+\.[a-zA-Z]+',r['email']): raise ValueError(path)
    elif r['methode'] not in ('portail','formulaire') or not r.get('formulaire_url'): continue
    rows.append(r)
if not rows or len(set(r['id'] for r in rows))!=len(rows): raise ValueError("Registre invalide")
Path('../../site/fr/courtiers/registre.js').write_text('const registre = '+json.dumps(rows,ensure_ascii=False,default=str)+';\n')
print(len(rows))
