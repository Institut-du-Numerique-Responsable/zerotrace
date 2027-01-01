from pathlib import Path
import shutil,sys
site=Path(sys.argv[1])
page=site/'fr/index.html'
html=page.read_text()
anchor='<a href="#resume">Mon bilan</a>'
dest=page.parent/'courtiers'
if html.count(anchor)!=1 or dest.exists() or not (site/'en/index.html').is_file(): sys.exit('Version incompatible ou module déjà installé')
base = Path(__file__).resolve().parent
source = base / 'courtiers'
if not source.exists(): source = base.parents[1] / 'site/fr/courtiers'
shutil.copytree(source, dest)
page.write_text(html.replace(anchor,'<a href="./courtiers/">Courtiers en données</a>\n      '+anchor))
