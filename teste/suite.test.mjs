// Guia de boas-vindas e "O que há de novo" no formato do vetorial-kit.
import test from "node:test";
import assert from "node:assert/strict";
import { conferirLista } from "../web/vetorial-kit/novidades.js";
import { conferirGuia } from "../web/vetorial-kit/boasvindas.js";
import { GUIA, NOVIDADES } from "../web/suite-dados.js";

test("novidades: ids únicos, datas, tipos e textos preenchidos", () => {
  assert.deepEqual(conferirLista(NOVIDADES), []);
  const ids = NOVIDADES.map((n) => n.id);
  assert.deepEqual(ids, [...ids].sort((a, b) => a - b), "ids fora de ordem");
});
test("guia: de 2 a 5 passos, títulos e textos curtos", () => {
  assert.deepEqual(conferirGuia(GUIA), []);
});
test("index.html carrega o kit e as telas da suíte", async () => {
  const { readFileSync } = await import("node:fs");
  const html = readFileSync(new URL("../web/index.html", import.meta.url), "utf8");
  assert.match(html, /<link rel="stylesheet" href="vetorial-kit\/tema.css">/);
  assert.match(html, /<script type="module" src="suite.js"><\/script>/);
});
