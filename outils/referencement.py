"""Contrôler les pages HTML telles qu'elles sont livrées, sans exécuter JavaScript."""
import re
import json
import sys
import unittest
from html.parser import HTMLParser
from pathlib import Path
from xml.etree import ElementTree

SITE = Path(__file__).resolve().parents[1] / "site"
ORIGINE = "https://digital-cleanup-day.fr/zero-trace/"
LANGUES = ("fr", "en", "de", "nl", "es", "it")
URLS = {**{langue: f"{ORIGINE}{langue}/" for langue in LANGUES}, "x-default": ORIGINE}
# Le site Digital Cleanup Day n'existe pas en espagnol : cette page mène à sa version anglaise.
ACCUEILS = {"en": "en/", "de": "de/", "nl": "nl/", "it": "it/", "es": "en/"}
COURTIERS = ORIGINE + "fr/courtiers/"


def url_publique(fichier):
    chemin = fichier.relative_to(SITE).as_posix()
    if fichier.name == "index.html":
        chemin = chemin.removesuffix("index.html")
    return ORIGINE + chemin


class Page(HTMLParser):
    def __init__(self, fichier):
        super().__init__()
        self.balises = []
        self.texte = {}
        self.courante = None
        self.feed(fichier.read_text(encoding="utf-8"))
        self.close()

    def handle_starttag(self, tag, attrs):
        self.balises.append((tag, dict(attrs)))
        self.courante = tag

    def handle_endtag(self, tag):
        self.courante = None

    def handle_data(self, data):
        if self.courante in ("title", "script", "p"):
            self.texte.setdefault(self.courante, []).append(data.strip())

    def trouver(self, tag, **attendus):
        return [attrs for nom, attrs in self.balises
                if nom == tag and attendus.items() <= attrs.items()]


class Referencement(unittest.TestCase):
    def test_pages(self):
        titres, descriptions = set(), set()
        for langue, url in [*URLS.items(), ("fr", COURTIERS)]:
            with self.subTest(url=url):
                page = Page(SITE / url.removeprefix(ORIGINE) / "index.html")
                self.assertEqual(len(page.trouver("h1")), 1)
                self.assertEqual(len(page.trouver("title")), 1)
                titre = "".join(page.texte["title"])
                [description] = page.trouver("meta", name="description")
                self.assertTrue(20 <= len(titre) <= 60, titre)
                self.assertTrue(110 <= len(description["content"]) <= 160, description["content"])
                self.assertNotIn(titre, titres)
                self.assertNotIn(description["content"], descriptions)
                titres.add(titre)
                descriptions.add(description["content"])
                self.assertFalse(page.trouver("meta", name="robots"))
                [canonique] = page.trouver("link", rel="canonical")
                self.assertEqual(canonique["href"], url)
                traductions = page.trouver("link", rel="alternate")
                attendues = {} if url == COURTIERS else URLS
                self.assertEqual(len(traductions), len(attendues))
                self.assertEqual({t["hreflang"]: t["href"] for t in traductions}, attendues)
                partage = {m["property"]: m["content"] for m in page.trouver("meta") if "property" in m}
                self.assertEqual(partage["og:url"], url)
                self.assertEqual(partage["og:title"], titre)
                self.assertEqual(partage["og:description"], description["content"])
                self.assertTrue(partage["og:image"].startswith("https://digital-cleanup-day.fr/"))
                if url == COURTIERS:
                    for nom, valeur in (("card", "summary_large_image"), ("title", titre),
                                        ("description", description["content"]), ("image", partage["og:image"])):
                        self.assertTrue(page.trouver("meta", name="twitter:" + nom, content=valeur))
                    self.assertIn("Libroubli", " ".join(page.texte["p"]))
                else:
                    for nom in ("ChatGPT", "Claude", "Mistral"):
                        self.assertIn(nom, " ".join(page.texte["p"]))
                if langue == "x-default":
                    [script] = page.trouver("script")
                    self.assertEqual(script["type"], "application/ld+json")
                    site = json.loads("".join(page.texte["script"]))
                    self.assertEqual(site["@type"], "WebSite")
                    self.assertEqual(site["url"], url)
                    self.assertEqual(site["inLanguage"], list(LANGUES))
                    for code in LANGUES:
                        self.assertTrue(page.trouver("a", hreflang=code, href=code + "/"))
                else:
                    self.assertTrue(page.trouver("html", lang=langue))
                    [script] = page.trouver("script", type="application/ld+json")
                    outil = json.loads("".join(page.texte["script"]))
                    self.assertEqual(outil["@type"], "WebApplication")
                    self.assertEqual(outil["url"], url)
                    self.assertEqual(outil["inLanguage"], langue)
                    self.assertEqual(outil["description"], description["content"])
                    if url == COURTIERS:
                        self.assertTrue(outil["isAccessibleForFree"])
                        continue
                    for autre in LANGUES:
                        self.assertTrue(page.trouver("a", hreflang=autre, href="../" + autre + "/"), autre)

    def test_retour_au_site(self):
        for fichier in SITE.rglob("*.html"):
            with self.subTest(fichier=fichier):
                accueil = "https://digital-cleanup-day.fr/" + ACCUEILS.get(fichier.parent.name, "")
                self.assertTrue(Page(fichier).trouver("a", href=accueil))

    def test_pages_legales(self):
        for fichier in SITE.rglob("*.html"):
            with self.subTest(fichier=fichier):
                accueil = "https://digital-cleanup-day.fr/" + ACCUEILS.get(fichier.parent.name, "")
                for page in ("mentions-legales/", "confidentialite/", "cookies/", "accessibilite/"):
                    self.assertTrue(Page(fichier).trouver("a", href=accueil + page), page)

    def test_menu_des_courtiers(self):
        liens = {a["href"] for a in Page(SITE / "fr/courtiers/index.html").trouver("a")}
        self.assertLessEqual({"../#parcours", "../#comptes", "./", "#suivi", "../#propos", *(f"../../{l}/" for l in LANGUES)}, liens)

    def test_evitement_et_saisie_des_courtiers(self):
        page = Page(SITE / "fr/courtiers/index.html")
        self.assertEqual("skip", page.trouver("a")[0].get("class"))
        self.assertTrue(page.trouver("main", id=page.trouver("a")[0]["href"].removeprefix("#")))
        self.assertTrue(page.trouver("input", id="nom", autocomplete="name"))
        # Pas de champ « adresse pour les réponses » : elles arrivent à l'adresse qui envoie.
        self.assertFalse(page.trouver("input", id="mail"))

    def test_noms_des_parcours(self):
        noms = {
            "fr": [("#parcours", "Traces IA", "Effacer mes traces IA"), ("#comptes", "Vieux comptes", "Supprimer mes vieux comptes"),
                   ("./courtiers/", "Données revendues", "Effacer mes données revendues")],
            "en": [("#parcours", "AI traces", "Delete my AI traces"), ("#comptes", "Old accounts", "Close my old accounts")],
            "nl": [("#parcours", "AI-sporen", "Mijn AI-sporen wissen"), ("#comptes", "Oude accounts", "Mijn oude accounts verwijderen")],
            "de": [("#parcours", "KI-Spuren", "Meine KI-Spuren löschen"), ("#comptes", "Alte Konten", "Meine alten Konten löschen")],
            "es": [("#parcours", "Rastros en la IA", "Borrar mis rastros en la IA"), ("#comptes", "Cuentas antiguas", "Eliminar mis cuentas antiguas")],
            "it": [("#parcours", "Tracce IA", "Cancella le mie tracce IA"), ("#comptes", "Vecchi account", "Elimina i miei vecchi account")],
        }
        self.assertCountEqual(noms, LANGUES)
        for langue, parcours in noms.items():
            guide = (SITE / langue / "index.html").read_text(encoding="utf-8")
            menu, accueil = guide.split("<main>")[0], guide.split('<ul class="actions">')[1].split('<div class="wrap">')[0]
            self.assertEqual(accueil.count("<li>"), len(parcours), langue)
            self.assertIn('<p class="info">', accueil, langue)
            for lien, court, nom in parcours:
                with self.subTest(langue=langue, nom=nom):
                    self.assertIn(f'<a href="{lien}">{court}</a>', menu)
                    self.assertRegex(accueil, f'<li><a href="{re.escape(lien)}">{nom}</a> <span>[^<]+</span></li>')
                    titres = guide if lien.startswith("#") else (SITE / "fr/courtiers/index.html").read_text(encoding="utf-8")
                    self.assertRegex(titres, f"<h[12][^>]*>{nom}</h[12]>")
        courtiers = (SITE / "fr/courtiers/index.html").read_text(encoding="utf-8")
        for lien, court in (("../#parcours", "Traces IA"), ("../#comptes", "Vieux comptes"), ("./", "Données revendues")):
            self.assertRegex(courtiers, f'<a href="{re.escape(lien)}"[^>]*>{court}</a>')
        self.assertIn("courtiers en données", courtiers.split("<h1>")[1].split("</div>")[0])
        self.assertTrue(Page(SITE / "fr/courtiers/index.html").trouver("link", href="../../guide.css"))

    def test_sans_tiret_cadratin(self):
        racine = SITE.parent
        textes = [f for motif in ("*.html", "*.js", "*.json", "*.css") for f in SITE.rglob(motif)]
        for fichier in [*textes, *racine.glob("*.md"), *(racine / "docs").rglob("*.md"), *(racine / "presentation").glob("*.html")]:
            with self.subTest(fichier=fichier):
                self.assertNotIn(chr(0x2014), fichier.read_text(encoding="utf-8"))

    def test_plan_du_site(self):
        racine = ElementTree.parse(SITE / "sitemap.xml").getroot()
        ns = "{http://www.sitemaps.org/schemas/sitemap/0.9}"
        self.assertEqual(racine.tag, ns + "urlset")
        pages = [url_publique(f) for f in SITE.rglob("*.html")]
        self.assertIn(COURTIERS, pages)
        self.assertCountEqual([e.text for e in racine.findall(f"{ns}url/{ns}loc")], pages)
        lignes = (SITE / "robots.txt").read_text(encoding="utf-8").splitlines()
        self.assertEqual([l for l in lignes if l and not l.startswith("#")],
                         ["User-agent: *", "Allow: /", "Sitemap: " + ORIGINE + "sitemap.xml"])

    def test_export(self):
        if not export:
            self.skipTest("Passer le chemin du fichier autonome pour le contrôler")
        page = Page(export)
        self.assertTrue(page.trouver("meta", name="robots", content="noindex"))
        self.assertFalse(page.trouver("link", rel="canonical"))
        self.assertFalse(page.trouver("link", rel="alternate"))
        self.assertFalse(page.trouver("script", type="application/ld+json"))
        self.assertFalse([m for m in page.trouver("meta") if "property" in m])
        for lien in page.trouver("a"):
            self.assertRegex(lien["href"], r"^(#|\?lang=|https://)")


if __name__ == "__main__":
    export = Path(sys.argv.pop(1)) if len(sys.argv) > 1 else None
    unittest.main()
