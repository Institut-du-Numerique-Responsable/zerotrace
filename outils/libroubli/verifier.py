from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as pw:
    browser=pw.chromium.launch()
    p=browser.new_page(viewport={'width':360,'height':790})
    errors=[]; requests=[]
    p.on('pageerror',lambda e: errors.append(str(e)))
    p.on('request',lambda r: requests.append(r.url))
    p.goto(Path('../../site/fr/courtiers/index.html').resolve().as_uri())
    # Page, deux styles, deux scripts, image et police : rien hors du site.
    assert len(requests)==7 and all(r.startswith('file:') for r in requests),requests
    requests.clear()
    ids=p.eval_on_selector_all('#choix option','opts=>opts.map(o=>o.value).filter(Boolean)')
    assert len(ids)==40
    for id in ids:
        p.select_option('#choix',id)
        p.fill('#nom','Alice Exemple')
        p.fill('#mail','alice@example.org')
        p.click('#generer')
        assert 'alice@example.org' in p.input_value('#texte')
        assert p.is_visible('#ouvrir')==p.evaluate("current().methode==='email'")
        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth'),id
    p.click('#envoye')
    assert p.evaluate('localStorage.length')==0
    p.check('#garder')
    assert 'alice' not in p.evaluate('JSON.stringify(localStorage)').lower()
    assert not requests,requests
    p.reload()
    assert 'En attente' in p.inner_text('#liste') and not p.input_value('#mail')
    p.on('dialog',lambda d:d.accept())
    p.click('#effacer')
    assert p.evaluate('localStorage.length')==0
    assert not errors,errors
    print('40 fiches, mobile, réseau, suivi, suppression OK')
    browser.close()
