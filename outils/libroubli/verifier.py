import os
from playwright.sync_api import sync_playwright
from pathlib import Path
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
    requests.clear()
    # À l'arrivée, les trois champs et le bouton tiennent dans l'écran, chaque champ avec son exemple.
    for largeur,hauteur in ((1280,800),(390,844)):
        p.set_viewport_size({'width':largeur,'height':hauteur})
        for id in ('choix','nom','mail','generer'):
            boite=p.locator('#'+id).bounding_box()
            assert boite and boite['y']+boite['height']<=hauteur,(largeur,id,boite)
    for id in ('choix','nom','mail'):
        aide=p.get_attribute('#'+id,'aria-describedby').split()
        assert 'Exemple' in p.inner_text('#'+aide[0]),id
    p.set_viewport_size({'width':360,'height':790})
    requests.clear()
    # Une saisie incomplète mène au champ à corriger.
    def erreur(id,mot):
        p.click('#generer')
        assert p.evaluate('document.activeElement.id')==id and mot in p.inner_text('#erreur'),id
        assert p.get_attribute('#'+id,'aria-invalid')=='true' and p.is_hidden('#lettre')
    erreur('choix','entreprise')
    p.select_option('#choix','criteo')
    erreur('nom','nom')
    p.fill('#nom','Alice Exemple')
    p.fill('#mail','alice')
    erreur('mail','adresse')
    p.fill('#mail','alice@example.org')
    assert p.get_attribute('#mail','aria-invalid')!='true'
    p.click('#voir')
    assert 'Camille Martin' in p.inner_text('#exemple')
    ids=p.eval_on_selector_all('#choix option','opts=>opts.map(o=>o.value).filter(Boolean)')
    assert len(ids)==40
    for id in ids:
        p.select_option('#choix',id)
        p.fill('#nom','Alice Exemple')
        p.fill('#mail','alice@example.org')
        p.click('#generer')
        assert 'alice@example.org' in p.input_value('#texte')
        assert p.evaluate("document.getElementById('texte').scrollTop")==0,'la lettre s’ouvre sur son début'
        assert p.is_visible('#ouvrir')==p.evaluate("current().methode==='email'")
        assert p.is_visible('#externe')!=p.is_visible('#ouvrir'),id
        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth'),id
    p.click('#envoye')
    assert p.evaluate('localStorage.length')==0
    p.check('#garder')
    assert 'alice' not in p.evaluate('JSON.stringify(localStorage)').lower()
    assert not requests,requests
    p.reload()
    assert 'En attente' in p.inner_text('#liste') and not p.input_value('#mail')
    # Un second onglet ajoute sa demande sans effacer celle du premier, et inversement.
    cle='zerotrace.libroubli.v1'
    def envoyer(page,id):
        page.select_option('#choix',id)
        page.fill('#nom','Alice Exemple')
        page.fill('#mail','alice@example.org')
        page.click('#generer')
        page.click('#envoye')
    def suivis(page): return set(page.evaluate('k=>Object.keys(JSON.parse(localStorage.getItem(k)))',cle))
    q=contexte.new_page()
    q.goto(p.url)
    envoyer(q,ids[0])
    p.locator('#liste p').nth(1).wait_for(timeout=3000)
    envoyer(p,ids[1])
    assert suivis(p)=={ids[-1],ids[0],ids[1]},suivis(p)
    # Une demande faite avant de cocher la case rejoint le suivi déjà enregistré.
    q.evaluate("document.getElementById('garder').checked=false")
    envoyer(p,ids[2])
    q.check('#garder')
    assert ids[2] in suivis(q),suivis(q)
    # Un courtier retiré du registre garde sa demande, même après un nouvel envoi.
    p.evaluate("k=>{const d=JSON.parse(localStorage.getItem(k));d['courtier-retire']={date:0,done:false};localStorage.setItem(k,JSON.stringify(d))}",cle)
    p.reload()
    assert 'courtier-retire' in p.inner_text('#liste')
    envoyer(p,ids[3])
    assert 'courtier-retire' in suivis(p)
    p.on('dialog',lambda d:d.accept())
    p.click('#effacer')
    assert p.evaluate('localStorage.length')==0
    # L'effacement vaut pour les deux onglets.
    q.get_by_text('Aucun envoi confirmé.').wait_for(timeout=3000)
    assert not q.is_checked('#garder')
    assert not errors,errors
    print('40 fiches, mobile, réseau, suivi, suppression OK')
    browser.close()
