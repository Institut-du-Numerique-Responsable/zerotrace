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

    # Étape 1 : à l'arrivée, le nom, la ville et le premier annuaire tiennent dans l'écran.
    for largeur,hauteur in ((1280,800),(390,844)):
        p.set_viewport_size({'width':largeur,'height':hauteur})
        for champ in ('#nom','#ville','#annuaires a'):
            boite=p.locator(champ).first.bounding_box()
            assert boite and boite['y']+boite['height']<=hauteur,(largeur,champ,boite)
    for id in ('nom','ville','mail','connue'):
        aide=p.get_attribute('#'+id,'aria-describedby').split()
        assert 'Exemple' in p.inner_text('#'+aide[0]),id
    p.set_viewport_size({'width':360,'height':790})
    requests.clear()
    def erreur(bouton,id,zone,mot):
        p.locator(bouton).first.click()
        assert p.evaluate('document.activeElement.id')==id and mot in p.inner_text('#'+zone),id
        assert p.get_attribute('#'+id,'aria-invalid')=='true' and p.is_hidden('#lettre')
    # Sans nom, le lien ne part pas et mène au champ à remplir.
    erreur('#annuaires a','nom','oubli','nom')
    p.fill('#nom','Zoé Exemple & Cie')
    p.fill('#ville','Lyon')
    assert p.get_attribute('#nom','aria-invalid')!='true'
    liens=p.eval_on_selector_all('#annuaires a','as=>as.map(a=>a.href)')
    assert len(liens)==4 and all(l.startswith('https://') for l in liens)
    assert 'quoiqui=Zo%C3%A9%20Exemple%20%26%20Cie&ou=Lyon' in liens[0],liens
    assert 'zo%c3%a9+exemple+%26+cie/person' in liens[1].lower(),liens

    # Étape 2 : rien de coché, puis l'adresse de réponse manque.
    erreur('#generer','mail','erreur','adresse')
    p.fill('#mail','alice.effacement@example.org')
    p.click('#generer')
    assert 'annuaire' in p.inner_text('#erreur') and p.is_hidden('#lettre')
    def cibles(): return p.evaluate('destinataires().map(r=>r.id)')
    p.locator('#annuaires input').nth(0).check()
    p.locator('#annuaires input').nth(3).check()
    assert len(cibles())==2
    p.click('#generer')
    assert p.is_visible('#lettre') and p.is_hidden('#formulaires')
    assert p.evaluate("document.getElementById('texte').scrollTop")==0,'la lettre s’ouvre sur son début'
    assert 'alice.effacement@example.org' in p.input_value('#texte') and 'alice@example.org' not in p.input_value('#texte')
    p.fill('#connue','alice@example.org')
    assert p.is_hidden('#lettre')
    p.click('#generer')
    assert 'alice@example.org' in p.input_value('#texte')
    p.fill('#connue','alice')
    erreur('#generer','connue','erreur','adresse')
    p.fill('#connue','')

    # Toutes : un seul message en copie cachée pour les 32 e-mails, et les 8 formulaires en liste.
    p.fill('#nom','Alice Exemple')
    p.check('#toutes')
    p.click('#generer')
    courriels=p.evaluate("registre.filter(r=>r.methode==='email').map(r=>r.email)")
    url=p.evaluate('brouillon()')
    assert url.startswith('mailto:?bcc=') and len(url)<=1800,len(url)
    assert unquote(url.split('bcc=')[1].split('&')[0]).split(',')==courriels and len(courriels)==32
    assert p.locator('#formulaires li').count()==8 and p.is_visible('#formulaires')
    sans_debord('toutes')

    # Une seule : les 40 fiches restent accessibles.
    p.check('#une')
    ids=p.eval_on_selector_all('#choix option','opts=>opts.map(o=>o.value).filter(Boolean)')
    assert len(ids)==40
    erreur('#generer','choix','erreur','entreprise')
    for id in ids:
        p.select_option('#choix',id)
        p.click('#generer')
        courriel=p.evaluate("destinataires()[0].methode==='email'")
        assert p.is_visible('#ouvrir')==courriel and p.is_visible('#envoye')==courriel and p.is_visible('#formulaires')!=courriel,id
        if courriel: assert p.evaluate('brouillon()').startswith('mailto:'+p.evaluate('destinataires()[0].email')+'?'),id
        sans_debord(id)

    # Suivi : l'envoi groupé ajoute 32 demandes, chaque formulaire s'ajoute à part.
    p.check('#toutes'); p.click('#generer')
    p.locator('#formulaires button').first.click()
    p.click('#envoye')
    assert p.evaluate('Object.keys(suivi).length')==33 and '33 demandes en attente' in p.inner_text('#liste')
    assert p.locator('#liste details').get_attribute('open') is None,'un long suivi reste replié'
    assert p.evaluate("new Date(echeance(new Date(2027,0,31))).toLocaleDateString('fr-FR')")=='28/02/2027'
    assert p.evaluate('localStorage.length')==0
    p.check('#garder')
    assert 'alice' not in p.evaluate('JSON.stringify(localStorage)').lower()
    assert not requests,requests
    p.reload()
    assert '33 demandes en attente' in p.inner_text('#liste') and not p.input_value('#mail') and not p.input_value('#nom')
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
    print('Annuaires, envoi groupé, 40 fiches, mobile, réseau, suivi, suppression OK')
    browser.close()
