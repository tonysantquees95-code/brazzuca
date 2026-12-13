// Níveis do Seu Zé no dominó: o fácil precisa ser fácil de verdade.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const html = readFileSync(new URL("../web/index.html", import.meta.url), "utf8");
const i = html.indexOf("const DOM={"), j = html.indexOf("\n};", i) + 3;
const ctx = { Math, pick: (a) => a[Math.floor(Math.random() * a.length)] };
vm.runInNewContext(html.slice(i, j).replace("const DOM=", "globalThis.DOM="), ctx);
const DOM = ctx.DOM;

test("fácil solta a pedra leve e guarda a carroça pesada", () => {
  const line = [[3, 4]];
  const mao = [[4, 6], [1, 3], [6, 6], [4, 4]];
  for (let k = 0; k < 20; k++) {
    const o = DOM.zeChoice(mao.map((t) => t.slice()), line.map((t) => t.slice()), "facil");
    assert.deepEqual([...o.t], [1, 3]);
  }
  const d = DOM.zeChoice(mao.map((t) => t.slice()), line.map((t) => t.slice()), "dificil");
  assert.notDeepEqual([...d.t], [1, 3]);
});

test("contra quem joga ao acaso, o fácil perde mais do que ganha", () => {
  const shuffle = (a) => { a = a.slice(); for (let k = a.length - 1; k > 0; k--) { const r = Math.floor(Math.random() * (k + 1)); [a[k], a[r]] = [a[r], a[k]]; } return a; };
  const acaso = (h, l) => { const o = []; h.forEach((t, k) => DOM.sides(t, l).forEach((side) => o.push({ i: k, t, side }))); return o.length ? o[Math.floor(Math.random() * o.length)] : null; };
  const ze = (h, l) => DOM.zeChoice(h, l, "facil");
  const rodada = () => {
    const all = shuffle(DOM.set()), v = all.slice(0, 7), z = all.slice(7, 14), pile = all.slice(14), line = [];
    let turn = Math.random() < .5 ? "v" : "z", passes = 0;
    for (let n = 0; n < 300; n++) {
      const h = turn === "v" ? v : z, f = turn === "v" ? acaso : ze;
      let o = f(h, line);
      while (!o && pile.length) { h.push(pile.pop()); o = f(h, line); }
      if (o) { DOM.put(o.t, line, o.side); h.splice(o.i, 1); passes = 0; if (!h.length) return turn === "v" ? DOM.sum(z) : -DOM.sum(v); }
      else if (++passes >= 2) { const a = DOM.sum(v), b = DOM.sum(z); return a < b ? b : b < a ? -a : 0; }
      turn = turn === "v" ? "z" : "v";
    }
    return 0;
  };
  let venceu = 0;
  const N = 600;
  for (let g = 0; g < N; g++) { let a = 0, b = 0; while (a < 50 && b < 50) { const r = rodada(); if (r > 0) a += r; else b -= r; } if (a >= 50) venceu++; }
  assert.ok(venceu / N > .58, `ganhou só ${venceu} de ${N}`);
});
