import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readlinkSync, rmSync, statSync, symlinkSync, writeFileSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { LANGUES } from "../site/src/registre.js";

const PAGES = ["index.html", ...LANGUES.map(langue => langue + "/index.html"), "fr/courtiers/index.html"];

// Un dossier personnel et un dossier serveur.
function serveur(t) {
  const racine = mkdtempSync(join(tmpdir(), "zerotrace-"));
  t.after(() => rmSync(racine, { recursive: true, force: true }));
  const depot = join(racine, "depot");
  const base = join(racine, "zerotrace");
  mkdirSync(base);
  mkdirSync(depot);
  return { depot, base };
}

function deposer({ depot }, version, pages = PAGES) {
  for (const page of pages) {
    mkdirSync(join(depot, "zerotrace-release", page, ".."), { recursive: true });
    writeFileSync(join(depot, "zerotrace-release", page), version);
  }
  writeFileSync(join(depot, "zerotrace-release-id"), version + "\n");
}

const publier = ({ depot, base }) => spawnSync("bash", ["infra/publier.sh", depot, base], { encoding: "utf8" });

test("publier : la version devient current", (t) => {
  const s = serveur(t);
  deposer(s, "20270101-aaaaaaa");
  const r = publier(s);
  assert.equal(r.status, 0, r.stderr);
  assert.equal(readlinkSync(join(s.base, "current")), join(s.base, "releases/20270101-aaaaaaa"));
  assert.equal(readFileSync(join(s.base, "current/fr/index.html"), "utf8"), "20270101-aaaaaaa");
  assert.equal(statSync(join(s.base, "current/fr/index.html")).mode & 0o777, 0o644);
  assert.ok(!existsSync(join(s.depot, "zerotrace-release")), "dossier de transfert à vider");
});

test("publier : garde la version active et la précédente", (t) => {
  const s = serveur(t);
  for (const v of ["v1", "v2", "v3"]) {
    deposer(s, v);
    assert.equal(publier(s).status, 0);
  }
  assert.deepEqual(readdirSync(join(s.base, "releases")).sort(), ["v2", "v3"]);
});

test("publier : reprend après une copie interrompue", (t) => {
  const s = serveur(t);
  mkdirSync(join(s.base, "releases/.copie/fr"), { recursive: true });
  writeFileSync(join(s.base, "releases/.copie/fr/reste.html"), "copie interrompue");
  deposer(s, "v1");
  const r = publier(s);
  assert.equal(r.status, 0, r.stderr);
  assert.deepEqual(readdirSync(join(s.base, "releases")), ["v1"]);
  assert.ok(!existsSync(join(s.base, "current/fr/reste.html")));
});

for (const [cas, preparer] of Object.entries({
  "sans identifiant": (s) => { deposer(s, "v2"); rmSync(join(s.depot, "zerotrace-release-id")); },
  "identifiant qui sort du dossier": (s) => { deposer(s, "v2"); writeFileSync(join(s.depot, "zerotrace-release-id"), "../autre\n"); },
  "version déjà publiée": (s) => deposer(s, "v1"),
  ...Object.fromEntries(PAGES.map(absente => ["sans " + absente, (s) => deposer(s, "v2", PAGES.filter(page => page !== absente))])),
  "lien symbolique dans la version": (s) => { deposer(s, "v2"); symlinkSync("/etc/hostname", join(s.depot, "zerotrace-release/fuite")); },
})) {
  test(`publier : refuse, ${cas}, et laisse la version en ligne`, (t) => {
    const s = serveur(t);
    deposer(s, "v1");
    assert.equal(publier(s).status, 0);
    preparer(s);
    const r = publier(s);
    assert.equal(r.status, 2, r.stderr);
    assert.equal(readlinkSync(join(s.base, "current")), join(s.base, "releases/v1"));
    assert.deepEqual(readdirSync(join(s.base, "releases")), ["v1"]);
  });
}
