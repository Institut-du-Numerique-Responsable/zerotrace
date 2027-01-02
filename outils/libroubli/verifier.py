import os
from pathlib import Path
from urllib.parse import unquote
from playwright.sync_api import sync_playwright
CLE='zerotrace.libroubli.v1'
with sync_playwright() as pw:
    # NAVIGATEUR=chrome utilise le Chrome installé, sinon le Chromium de Playwright.
    browser=pw.chromium.launch(channel=os.environ.get('NAVIGATEUR'))
    contexte=browser.new_context(viewport={'width':360,'height':790})
    # La lettre d'un formulaire passe par le presse-papiers.
    contexte.grant_permissions(['clipboard-read','clipboard-write'])
    # Les formulaires des entreprises s'ouvrent dans un onglet : aucun ne doit joindre le réseau pendant l'essai.
    contexte.route('**/*',lambda route: route.continue_() if route.request.url.startswith('file:') else route.abort())
    p=contexte.new_page()
    errors=[]; requests=[]
    p.on('pageerror',lambda e: errors.append(str(e)))
    p.on('request',lambda r: requests.append(r.url))
    p.goto(Path('../../site/fr/courtiers/index.html').resolve().as_uri())
    # Page, deux styles, deux scripts et police : rien hors du site.
    assert len(requests)==6 and all(r.startswith('file:') for r in requests),requests
    # La file avance juste après le clic : attendre la suite avant de lire le suivi. Un onglet en arrière-plan ne dessine plus : sonder par minuterie.
    def ouvrir(page):
        avant=page.inner_text('#dest')
        page.click('#ouvrir')
        page.wait_for_function("t=>document.getElementById('dest').textContent!==t",arg=avant,polling=100)
    def sans_debord(etat): assert p.evaluate('document.documentElement.scrollWidth<=innerWidth'),etat

    # À l'arrivée, les champs tiennent dans l'écran et tout le monde est choisi.
    for largeur,hauteur,champs in ((1280,800,('#nom','#connue')),(390,844,('#nom','#connue'))):
        p.set_viewport_size({'width':largeur,'height':hauteur})
        for champ in champs:
            boite=p.locator(champ).bounding_box()
            assert boite and boite['y']+boite['height']<=hauteur,(largeur,champ,boite)
    assert p.is_checked('#toutes') and p.locator('#annuaires').count()==0
    for id in ('nom','connue','autrenom','autremail'):
        aide=p.get_attribute('#'+id,'aria-describedby').split()
        assert 'Exemple' in p.text_content('#'+aide[0]),id
    p.set_viewport_size({'width':360,'height':790})
    requests.clear()
    def erreur(id,mot):
        p.click('#generer')
        assert p.evaluate('document.activeElement.id')==id and mot in p.inner_text('#erreur'),id
        assert p.get_attribute('#'+id,'aria-invalid')=='true' and p.is_hidden('#lettre')
    erreur('nom','nom')
    p.fill('#nom','Marie-Françoise Delacroix-Beauchêne')
    assert p.get_attribute('#nom','aria-invalid')!='true'
    p.fill('#connue','marie-francoise.delacroix@example.org, 06 00 00 00 00')

    # La file s'ouvre sur la première entreprise : sa lettre, son contact, un lien direct.
    p.click('#generer')
    lettre=p.input_value('#texte')
    for mot in ('article 15','article 17','article 19','article 21','qui vous les a fournies','à qui vous les avez transmises','06 00 00 00 00','Référence : '):
        assert mot in lettre,mot
    assert lettre.index('article 15')<lettre.index('article 17'),'la réponse vient avant l’effacement'
    assert p.evaluate("document.getElementById('texte').scrollTop")==0,'la lettre s’ouvre sur son début'
    assert '(1 sur 40)' in p.inner_text('#dest') and p.is_visible('#ouvrir') and p.is_visible('#passer')
    sans_debord('toutes')
    # Modifier la lettre met le brouillon à jour.
    p.click('#passer')
    p.fill('#texte','Lettre modifiée')
    assert p.get_attribute('#ouvrir','href').startswith('mailto:') and 'Lettre%20modifi%C3%A9e' in p.get_attribute('#ouvrir','href')
    p.fill('#connue','')
    assert p.is_hidden('#lettre')
    p.click('#generer')
    assert 'rechercher' not in p.input_value('#texte')

    # Une seule : les 40 fiches restent accessibles.
    p.check('#une')
    ids=p.eval_on_selector_all('#choix option','opts=>opts.map(o=>o.value).filter(Boolean)')
    assert len(ids)==40
    erreur('choix','entreprise')
    for id in ids:
        p.select_option('#choix',id)
        p.click('#generer')
        lien=p.get_attribute('#ouvrir','href')
        if p.evaluate("cibles[0].methode==='email'"):
            assert lien.startswith('mailto:'+p.evaluate('cibles[0].email')+'?subject=') and len(lien)<=1800,id
            # En français pour les pays francophones, en anglais ailleurs.
            assert ('Bonjour' in p.input_value('#texte'))==(p.evaluate('cibles[0].pays') in ('FR','BE','CH','LU')),id
        else: assert lien==p.evaluate('cibles[0].formulaire_url') and p.get_attribute('#ouvrir','target')=='_blank',id
        sans_debord(id)

    # Une autre : le fournisseur cité dans une réponse, ou un démarcheur.
    p.check('#autre')
    erreur('autrenom','nom')
    p.fill('#autrenom','Fichiers & Cie')
    erreur('autremail','adresse')
    p.fill('#autremail','dpo@fichiers.example')
    p.click('#generer')
    assert p.get_attribute('#ouvrir','href').startswith('mailto:dpo@fichiers.example?')
    ouvrir(p)
    assert 'Fichiers & Cie' in p.inner_text('#liste')

    # Suivi : chaque brouillon ou formulaire ouvert ajoute sa demande, jusqu'au bout de la file.
    p.check('#toutes'); p.click('#generer')
    def tout_ouvrir():
        while p.is_visible('#ouvrir'): ouvrir(p)
    tout_ouvrir()
    for onglet in contexte.pages[1:]: onglet.close()
    assert p.evaluate('Object.keys(suivi).length')==41 and '41 sans réponse' in p.inner_text('#bilan')
    assert 'toute la liste' in p.inner_text('#dest')
    p.click('#generer')
    assert 'déjà écrit' in p.inner_text('#erreur')
    assert p.locator('#liste details').get_attribute('open') is None,'un long suivi reste replié'
    assert p.is_hidden('#retards') and p.is_hidden('#piste') and p.is_hidden('#relance')
    assert p.evaluate("new Date(echeance(new Date(2027,0,31))).toLocaleDateString('fr-FR')")=='28/02/2027'
    # La personne note chaque réponse : le bilan nomme les entreprises qui ont ses données.
    p.locator('#liste summary').click()
    ligne=lambda nom: p.locator('#liste li',has_text=nom).locator('select')
    ligne('Criteo').select_option('oui')
    assert p.is_visible('#piste') and 'Ont mes données : Criteo' in p.inner_text('#bilan')
    ligne('Kompass').select_option('non')
    ligne('Hunter').select_option('efface')
    assert all(m in p.inner_text('#bilan') for m in ('N’ont rien : Kompass','Ont effacé : Hunter','38 sans réponse')),p.inner_text('#bilan')
    # Un nouvel envoi garde la réponse déjà notée et la date de la première demande.
    avant=p.evaluate("suivi['criteo'].date")
    p.check('#une'); p.select_option('#choix','criteo'); p.click('#generer'); ouvrir(p)
    assert p.evaluate("suivi['criteo'].relance") and p.evaluate("suivi['criteo'].etat")=='oui' and p.evaluate("suivi['criteo'].date")==avant
    # Après un mois : relance des entreprises sans réponse ou sans effacement confirmé, et lien vers la CNIL.
    p.evaluate("()=>{for(const r of Object.values(suivi)){r.date-=40*864e5;delete r.relance}save();render()}")
    assert p.is_visible('#retards') and p.locator('#retards a[href^="https://www.cnil.fr/"]').count()==1
    sans_debord('suivi')
    p.click('#relancer')
    assert p.is_checked('#retard') and p.evaluate('document.activeElement.id')=='generer'
    p.click('#generer')
    assert 'plus d’un mois' in p.input_value('#texte') and 'CNIL' in p.input_value('#texte')
    relances=p.evaluate('cibles.map(r=>r.nom)')
    assert len(relances)==39 and 'Fichiers & Cie' in relances and 'Criteo' in relances and 'Hunter' not in relances
    # La relance reprend la référence de la première demande.
    assert p.evaluate("suivi[cibles[0].id].ref") in p.input_value('#texte')
    tout_ouvrir()
    for onglet in contexte.pages[1:]: onglet.close()
    assert p.is_hidden('#relance') and p.is_checked('#toutes') and p.is_visible('#retards')
    assert p.evaluate('localStorage.length')==0
    p.check('#garder')
    memoire=p.evaluate('JSON.stringify(localStorage)').lower()
    assert 'marie' not in memoire and 'reponses@' not in memoire
    # Un lien mailto confie le brouillon à la messagerie de la personne : ce n'est pas une requête réseau.
    assert all(r.startswith('mailto:') for r in requests),requests
    p.reload()
    assert 'Ont mes données : Criteo' in p.inner_text('#bilan') and not p.input_value('#nom')
    # Le suivi de la version précédente reste lisible.
    p.evaluate("k=>localStorage.setItem(k,JSON.stringify({criteo:{date:1,done:true},kompass:{date:Date.now(),done:false}}))",CLE)
    p.reload()
    assert 'Ont effacé : Criteo' in p.inner_text('#bilan') and '1 sans réponse' in p.inner_text('#bilan')
    def envoyer(page,id):
        page.check('#une')
        page.select_option('#choix',id)
        page.fill('#nom','Alice Exemple')
        page.click('#generer')
        ouvrir(page)
    def suivis(page): return set(page.evaluate('k=>Object.keys(JSON.parse(localStorage.getItem(k)))',CLE))
    def vider(page): page.evaluate("()=>{suivi={};save();render()}")
    emails=p.evaluate("registre.filter(r=>r.methode==='email').map(r=>r.id)")
    vider(p)
    # Un second onglet ajoute sa demande sans effacer celle du premier, et inversement.
    envoyer(p,emails[3])
    q=contexte.new_page()
    q.goto(p.url)
    envoyer(q,emails[0])
    p.locator('#liste li').nth(1).wait_for(state='attached',timeout=3000)
    envoyer(p,emails[1])
    assert suivis(p)=={emails[3],emails[0],emails[1]},suivis(p)
    # Une demande faite avant de cocher la case rejoint le suivi déjà enregistré.
    q.evaluate("document.getElementById('garder').checked=false")
    envoyer(p,emails[2])
    q.check('#garder')
    assert emails[2] in suivis(q),suivis(q)
    # Un courtier retiré du registre garde sa demande, même après un nouvel envoi.
    p.evaluate("k=>{const d=JSON.parse(localStorage.getItem(k));d['courtier-retire']={date:0,done:false};localStorage.setItem(k,JSON.stringify(d))}",CLE)
    p.reload()
    assert p.locator('#liste li',has_text='courtier-retire').count()==1
    envoyer(p,emails[4])
    assert 'courtier-retire' in suivis(p)
    p.on('dialog',lambda d:d.accept())
    p.click('#effacer')
    assert p.evaluate('localStorage.length')==0
    # L'effacement vaut pour les deux onglets.
    q.get_by_text('Aucune demande envoyée.').wait_for(timeout=3000)
    assert not q.is_checked('#garder')
    assert not errors,errors
    print('File d’envoi, 40 fiches, autre entreprise, réponses, relance, mobile, réseau, suivi, suppression OK')
    browser.close()
