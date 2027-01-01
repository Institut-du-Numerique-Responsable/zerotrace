// Exporte le guide français et anglais dans un seul fichier HTML sans serveur.
// Les liens vers les autres langues et vers Courtiers ouvrent le guide en ligne.
// Usage, depuis la racine du dépôt : rustc --edition 2021 outils/apercu.rs -o apercu
// ./apercu > zero-trace.html
use std::{
    fs,
    io::{self, Write},
    path::Path,
};

fn texte(fichier: &str) -> String {
    fs::read_to_string(Path::new("site").join(fichier)).expect(fichier)
}

fn base64(octets: &[u8]) -> String {
    const TABLE: &[u8] = b"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
    let mut sortie = String::new();
    for bloc in octets.chunks(3) {
        let valeur = u32::from_be_bytes([
            0,
            bloc[0],
            *bloc.get(1).unwrap_or(&0),
            *bloc.get(2).unwrap_or(&0),
        ]);
        for i in 0..4 {
            let code = (valeur >> (18 - i * 6)) & 63;
            sortie.push(if i <= bloc.len() {
                TABLE[code as usize] as char
            } else {
                '='
            });
        }
    }
    sortie
}

fn entre<'a>(source: &'a str, avant: &str, apres: &str) -> &'a str {
    source
        .split_once(avant)
        .expect(avant)
        .1
        .split_once(apres)
        .expect(apres)
        .0
}

fn main() -> io::Result<()> {
    let fr = texte("fr/index.html");
    let en = texte("en/index.html");
    // L’export partage un seul fichier entre les deux langues. Les adresses
    // et la description propres à la page française ne lui correspondent pas.
    let mut page = fr
        .lines()
        .filter(|ligne| {
            ![
                "<link rel=\"canonical\"",
                "<link rel=\"alternate\"",
                "<meta name=\"description\"",
                "<meta property=\"og:",
                "<script type=\"application/ld+json\"",
            ]
            .iter()
            .any(|debut| ligne.trim_start().starts_with(debut))
        })
        .collect::<Vec<_>>()
        .join("\n")
        .replace(
            "</title>",
            "</title>\n  <meta name=\"robots\" content=\"noindex\">",
        )
        .replace(
            "  <script type=\"module\" src=\"../src/guide.js\"></script>",
            "",
        )
        .replace(
            "<link rel=\"stylesheet\" href=\"../guide.css\">",
            &format!("<style>{}</style>", texte("guide.css")),
        );
    let mut script = format!(
        r##"
if (new URLSearchParams(location.search).get("lang") === "en") {{
  document.documentElement.lang = "en";
  document.title = "{}";
  document.body.replaceChildren(document.querySelector("#english").content.cloneNode(true));
}} else {{
  document.querySelector("#english").remove();
}}
"##,
        entre(&en, "<title>", "</title>")
    );
    for langue in ["fr", "en"] {
        let module = texte(&format!("textes/{langue}.js"));
        script.push_str(&module.replacen("export default", &format!("const {langue} ="), 1));
    }
    script.push_str("const {ASSISTANTS, gestesPerimes} = (() => {\n");
    script.push_str(&texte("src/registre.js").replace("export ", ""));
    script.push_str("return {ASSISTANTS, gestesPerimes}; })();\n");
    script.push_str("const registreLocal = Object.create(null);\n");
    // L'ordre de lecture du dossier varie selon le système de fichiers.
    let mut fiches = fs::read_dir("site/registre/services")?
        .map(|entree| entree.map(|fichier| fichier.path()))
        .collect::<io::Result<Vec<_>>>()?;
    fiches.sort();
    for chemin in fiches {
        if chemin.extension().and_then(|e| e.to_str()) != Some("json") {
            continue;
        }
        let json = fs::read_to_string(chemin)?.replace('<', "\\u003c");
        script.push_str(&format!(
            "{{const fiche = {json}; registreLocal[fiche.id] = fiche;}}\n"
        ));
    }
    let guide = texte("src/guide.js");
    assert!(guide.contains("await fetch("));
    script.push_str("const lireFiche = async url => ({ok:true, json:async () => registreLocal[url.split('/').pop().slice(0,-5)]});\n");
    for ligne in guide.lines().filter(|ligne| !ligne.starts_with("import ")) {
        // Les textes sont déjà dans le fichier : pas de chargement à la demande.
        if ligne.contains("await import(") {
            script.push_str("const texte = { fr, en }[langue];\n");
            continue;
        }
        script.push_str(&ligne.replace("await fetch(", "await lireFiche("));
        script.push('\n');
    }
    assert!(!script.to_lowercase().contains("</script"));
    page = page.replace("</body>", &format!("<template id=\"english\">{}</template>\n<script type=\"module\">{script}</script>\n</body>", entre(&en,"<body>","</body>")))
        .replace("../fr/", "?lang=fr").replace("../en/", "?lang=en")
        .replace("\"./courtiers/\"", "\"https://digital-cleanup-day.fr/zero-trace/fr/courtiers/\"");
    for langue in ["de", "nl", "es", "it"] {
        page = page.replace(
            &format!("../{langue}/"),
            &format!("https://digital-cleanup-day.fr/zero-trace/{langue}/"),
        );
    }
    for dossier in ["images", "fonts"] {
        for fichier in fs::read_dir(Path::new("site").join(dossier))? {
            let chemin = fichier?.path();
            let mime = match chemin.extension().and_then(|e| e.to_str()) {
                Some("webp") => "image/webp",
                Some("svg") => "image/svg+xml",
                Some("woff2") => "font/woff2",
                _ => continue,
            };
            let relatif = format!(
                "{}/{}",
                dossier,
                chemin.file_name().unwrap().to_string_lossy()
            );
            let data = format!("data:{mime};base64,{}", base64(&fs::read(&chemin)?));
            page = page
                .replace(&format!("../{relatif}"), &data)
                .replace(&format!("\"{relatif}\""), &format!("\"{data}\""));
        }
    }
    let licence = texte("fonts/Poppins-OFL.txt");
    page = page.replace(
        "</body>",
        &format!(
            "<template id=\"font-license\">{}</template>\n</body>",
            licence.replace('&', "&amp;").replace('<', "&lt;")
        ),
    );
    io::stdout().write_all(page.as_bytes())
}

#[test]
fn donnees_embarquees() {
    assert_eq!(base64(b"f"), "Zg==");
    assert_eq!(base64(b"fo"), "Zm8=");
    assert_eq!(base64(b"foo"), "Zm9v");
}
