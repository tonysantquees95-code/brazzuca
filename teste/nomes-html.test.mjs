// Nome digitado no 1x1 (e apelido do online) nunca entra cru em innerHTML:
// tiles escapa rótulo/valor e o texto do resultado só reabre <p>/<b> dos próprios jogos.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const html = readFileSync(new URL("../web/index.html", import.meta.url), "utf8");

test("escHtml escapa <, > e & e é usado em tiles e no resultado", () => {
  assert.match(html, /const escHtml=s=>String\(s\)\.replace\(\/&\/g,'&amp;'\)\.replace\(\/<\/g,'&lt;'\)\.replace\(\/>\/g,'&gt;'\)/);
  assert.match(html, /<small>\$\{escHtml\(l\)\}<\/small><b>\$\{escHtml\(v\)\}<\/b>/);
  assert.match(html, /\$\('endText'\)\.innerHTML=escHtml\(text\)\.replace\(\/&lt;\(\\\\\/\?\)\(p\|b\)&gt;\/g,'<\$1\$2>'\)/);
  assert.ok(!html.includes("$('endText').innerHTML=text"), "resultado não pode receber o texto cru");
});
