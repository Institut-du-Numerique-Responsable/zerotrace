import os
from pathlib import Path
from urllib.parse import unquote
from playwright.sync_api import sync_playwright
CLE='zerotrace.libroubli.v1'
with sync_playwright() as pw:
    # NAVIGATEUR=chrome utilise le Chrome installé, sinon le Chromium de Playwright.
    browser=pw.chromium.launch(channel=os.environ.get('NAVIGATEUR'))
    contexte=browser.new_context(viewport={'width':360,'height':790})
    p=contexte.new_page()
    errors=[]; requests=[]
    p.on('pageerror',lambda e: errors.append(str(e)))
    p.on('request',lambda r: requests.append(r.url))
    p.goto(Path('../../site/fr/courtiers/index.html').resolve().as_uri())
    # Page, deux styles, deux scripts et police : rien hors du site.
    assert len(requests)==6 and all(r.startswith('file:') for r in requests),requests
    def sans_debord(etat): assert p.evaluate('document.documentElement.scrollWidth<=innerWidth'),etat

    # À l'arrivée, les champs tiennent dans l'écran et tout le monde est choisi.
    for largeur,hauteur,champs in ((1280,800,('#nom','#connue','#mail')),(390,844,('#nom','#connue'))):
        p.set_viewport_size({'width':largeur,'height':hauteur})
        for champ in champs:
            boite=p.locator(champ).bounding_box()
            assert boite and boite['y']+boite['height']<=hauteur,(largeur,champ,boite)
    assert p.is_checked('#toutes') and p.locator('#annuaires').count()==0
    for id in ('nom','connue','mail','autrenom','autremail'):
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
    erreur('mail','adresse')
    p.fill('#mail','marie-francoise.reponses@example.org')
    p.fill('#connue','marie-francoise.delacroix@example.org, 06 00 00 00 00')

    # Un seul message en copie cachée pour les 32 e-mails, et les 8 formulaires en liste.
    p.click('#generer')
    lettre=p.input_value('#texte')
    for mot in ('article 15','article 17','article 21','qui vous les a fournies','à qui vous les avez transmises','06 00 00 00 00','marie-francoise.reponses@example.org'):
        assert mot in lettre,mot
    assert lettre.index('article 15')<lettre.index('article 17'),'la réponse vient avant l’effacement'
    assert p.evaluate("document.getElementById('texte').scrollTop")==0,'la lettre s’ouvre sur son début'
    courriels=p.evaluate("registre.filter(r=>r.methode==='email').map(r=>r.email)")
    url=p.evaluate('brouillon()')
    assert url.startswith('mailto:?bcc=') and len(url)<=1800,len(url)
    assert unquote(url.split('bcc=')[1].split('&')[0]).split(',')==courriels and len(courriels)==32
    assert p.locator('#formulaires li').count()==8 and p.is_visible('#formulaires')
    sans_debord('toutes')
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
        courriel=p.evaluate("cibles[0].methode==='email'")
        assert p.is_visible('#ouvrir')==courriel and p.is_visible('#envoye')==courriel and p.is_visible('#formulaires')!=courriel,id
        if courriel: assert p.evaluate('brouillon()').startswith('mailto:'+p.evaluate('cibles[0].email')+'?'),id
        sans_debord(id)

    # Une autre : le fournisseur cité dans une réponse, ou un démarcheur.
    p.check('#autre')
    erreur('autrenom','nom')
    p.fill('#autrenom','Fichiers & Cie')
    erreur('autremail','adresse')
    p.fill('#autremail','dpo@fichiers.example')
    p.click('#generer')
    assert p.evaluate('brouillon()').startswith('mailto:dpo@fichiers.example?')
    p.click('#envoye')
    assert 'Fichiers & Cie' in p.inner_text('#liste')

    # Suivi : l'envoi groupé ajoute 32 demandes, chaque formulaire s'ajoute à part.
    p.check('#toutes'); p.click('#generer')
    p.locator('#formulaires button').first.click()
    p.click('#envoye')
    assert p.evaluate('Object.keys(suivi).length')==34 and '34 sans réponse' in p.inner_text('#bilan')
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
    assert all(m in p.inner_text('#bilan') for m in ('N’ont rien : Kompass','Ont effacé : Hunter','31 sans réponse')),p.inner_text('#bilan')
    # Un nouvel envoi garde la réponse déjà notée et la date de la première demande.
    avant=p.evaluate("suivi['criteo'].date")
    p.click('#generer'); p.click('#envoye')
    assert p.evaluate("suivi['criteo'].etat")=='oui' and p.evaluate("suivi['criteo'].date")==avant
    # Après un mois sans réponse : relance de ces entreprises seulement, et lien vers la CNIL.
    p.evaluate("()=>{for(const r of Object.values(suivi)){r.date-=40*864e5;delete r.relance}save();render()}")
    assert p.is_visible('#retards') and p.locator('#retards a[href^="https://www.cnil.fr/"]').count()==1
    sans_debord('suivi')
    p.click('#relancer')
    assert p.is_checked('#retard') and p.evaluate('document.activeElement.id')=='generer'
    p.click('#generer')
    assert 'plus d’un mois' in p.input_value('#texte') and 'CNIL' in p.input_value('#texte')
    relances=p.evaluate('cibles.map(r=>r.nom)')
    assert len(relances)==31 and 'Fichiers & Cie' in relances and 'Criteo' not in relances
    assert len(p.evaluate('brouillon()'))<=1800
    p.click('#envoye')
    assert p.is_visible('#formulaires'),'la liste reste ouverte après l’envoi'
    p.locator('#formulaires button').first.click()
    assert p.is_hidden('#relance') and p.is_checked('#toutes') and p.is_visible('#retards')
    assert p.evaluate('localStorage.length')==0
    p.check('#garder')
    memoire=p.evaluate('JSON.stringify(localStorage)').lower()
    assert 'marie' not in memoire and 'reponses@' not in memoire
    assert not requests,requests
    p.reload()
    assert 'Ont mes données : Criteo' in p.inner_text('#bilan') and not p.input_value('#mail') and not p.input_value('#nom')
    # Le suivi de la version précédente reste lisible.
    p.evaluate("k=>localStorage.setItem(k,JSON.stringify({criteo:{date:1,done:true},kompass:{date:Date.now(),done:false}}))",CLE)
    p.reload()
    assert 'Ont effacé : Criteo' in p.inner_text('#bilan') and '1 sans réponse' in p.inner_text('#bilan')
    def envoyer(page,id):
        page.check('#une')
        page.select_option('#choix',id)
        page.fill('#nom','Alice Exemple')
        page.fill('#mail','alice@example.org')
        page.click('#generer')
        page.click('#envoye')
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
    print('Envoi groupé, 40 fiches, autre entreprise, réponses, relance, mobile, réseau, suivi, suppression OK')
    browser.close()
