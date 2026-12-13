// Maquete 3D do Mistério no Boteco (web/maquete.js): confere, sem navegador, que a geometria monta,
// que cada sala tem lugar livre para até 6 peões (sem atravessar móveis nem paredes) e que o toque cai na sala certa.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const codigo = readFileSync(new URL("../web/maquete.js", import.meta.url), "utf8");
const janela = {};
vm.runInNewContext(codigo, { window: janela, document: { createElement: () => ({}) }, Math, Float32Array, Array, Set, Map, Object, String, Number, JSON, Error });
const M = janela.BZMaquete._teste;
const SALAS = ["Balcão", "Cozinha", "Salão", "Mesa de sinuca", "Palco", "Banheiro", "Adega", "Calçada", "Escritório"];

test("a maquete monta sem erro e não fica pesada demais para o celular", () => {
  const G = M.construir();
  let vertices = 0;
  for (const [nome, lista] of Object.entries(G.lotes)) {
    assert.equal(lista.length % 13, 0, `${nome}: vértice incompleto`);
    assert.ok(lista.every(Number.isFinite), `${nome}: número inválido na geometria`);
    vertices += lista.length / 13;
  }
  assert.ok(vertices > 5000, "maquete vazia demais");
  assert.ok(vertices < 150000, `maquete pesada demais (${vertices} vértices)`);
  assert.ok(Object.keys(G.lotes).length <= 16, "texturas demais (cada uma é uma chamada de desenho)");
});

test("o toque no chão cai na sala certa (o catálogo tem 9 salas, como no servidor)", () => {
  assert.equal(SALAS.length, 9);
  for (let i = 0; i < 9; i++) {
    const [cx, cz] = M.centro(i);
    assert.equal(M.salaNoPonto(cx, cz), i);
    assert.equal(M.salaNoPonto(cx + 4.5, cz - 4.5), i);
  }
  assert.equal(M.salaNoPonto(0, 16), -1, "a rua em frente não é sala");
  assert.equal(M.salaNoPonto(-15.5, 0), -1);
});

test("até 6 peões cabem em cada sala sem bater em móvel, parede ou no outro peão", () => {
  const G = M.construir();
  const r = M.RPEAO;
  const bate = (x, z, p) => x + r > p[0] + 0.02 && x - r < p[2] - 0.02 && z + r > p[1] + 0.02 && z - r < p[3] - 0.02;
  for (let s = 0; s < 9; s++) {
    for (let n = 1; n <= 6; n++) {
      const pecas = [0, 1, 2, 3, 4, 5].map((p) => (p < n ? s : null));
      const pts = [];
      for (let p = 0; p < n; p++) {
        const [x, z] = M.posPeao(pecas, p);
        assert.equal(M.salaNoPonto(x, z), s, `${SALAS[s]}: peão ${p + 1} de ${n} saiu da sala`);
        const choque = G.pegadas.find((q) => bate(x, z, q));
        assert.ok(!choque, `${SALAS[s]}: peão ${p + 1} de ${n} em (${x.toFixed(2)}, ${z.toFixed(2)}) bate em ${JSON.stringify(choque && choque.map((v) => +v.toFixed(2)))}`);
        for (const [a, b] of pts) assert.ok(Math.hypot(a - x, b - z) >= 2 * r - 1e-6, `${SALAS[s]}: peões encostados`);
        pts.push([x, z]);
      }
    }
  }
});

test("peão que ainda não entrou em sala espera na rua, na frente da maquete", () => {
  const pecas = [null, null, null, null, null, null];
  const pts = pecas.map((_, p) => M.posPeao(pecas, p));
  for (const [x, z] of pts) {
    assert.equal(M.salaNoPonto(x, z), -1);
    assert.ok(z + M.RPEAO <= M.EXT && z - M.RPEAO >= M.LIM, "peão fora da rua");
  }
  for (let a = 0; a < 6; a++) for (let b = a + 1; b < 6; b++) assert.ok(Math.hypot(pts[a][0] - pts[b][0], pts[a][1] - pts[b][1]) >= 2 * M.RPEAO);
});

test("maquete.js segue as regras do app: sem HTML montado, sem endereço de fora", () => {
  assert.ok(!/innerHTML|outerHTML|insertAdjacentHTML/.test(codigo));
  assert.ok(!/https?:\/\//.test(codigo), "a maquete não pede nada a outros sites");
  assert.match(codigo, /textContent/);
});

// WebGL de mentira: não mostra a imagem, mas pega erro de JavaScript no desenho, no toque e na animação dos peões.
test("desenha, anima os peões e acha a sala do toque sem erro (WebGL simulado)", () => {
  let desenhos = 0;
  const gl = new Proxy({}, { get(_, k) {
    if (k === "getShaderParameter" || k === "getProgramParameter") return (_o, p) => (p === "ACTIVE_UNIFORMS" ? 0 : true);
    if (k === "checkFramebufferStatus") return () => "FRAMEBUFFER_COMPLETE";
    if (k === "getParameter") return () => 4096;
    if (k === "getExtension") return () => null;
    if (typeof k === "string" && /^[A-Z_0-9]+$/.test(k)) return k;
    if (k === "drawArrays") return () => { desenhos++; };
    return () => ({});
  } });
  const ctx2d = new Proxy({}, { get(_, k) {
    if (k === "createImageData" || k === "getImageData") return (...a) => { const [w, h] = a.length > 2 ? a.slice(2) : a; return { data: new Uint8ClampedArray(w * h * 4) }; };
    if (k === "measureText") return () => ({ width: 50 });
    if (k === "createLinearGradient" || k === "createRadialGradient") return () => ({ addColorStop() {} });
    return () => {};
  }, set: () => true });
  const el = () => ({ style: { setProperty() {} }, classList: { add() {}, remove() {} }, dataset: {},
    append() {}, remove() {}, setAttribute() {}, addEventListener() {},
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 390, height: 520 }),
    getContext: k => (k === "webgl" ? gl : ctx2d) });
  const quadros = [];
  const win = { devicePixelRatio: 2 };
  vm.runInNewContext(codigo, { window: win, document: { createElement: el, head: el(), createTextNode: () => ({}) },
    matchMedia: () => ({ matches: false }), requestAnimationFrame: f => quadros.push(f), cancelAnimationFrame() {},
    performance: { now: () => agora }, ResizeObserver: class { observe() {} disconnect() {} },
    Math, Float32Array, Uint8ClampedArray, Array, Set, Map, Object, String, Number, JSON, Error, setTimeout });
  let agora = 0;
  const rodar = () => { for (let n = 0; quadros.length && n < 500; n++) { agora += 16; quadros.shift()(); } };
  const mq = win.BZMaquete.criar(el(), { salas: SALAS, icones: [], cores: ["#d33c32", "#8c4bc4", "#2377c9", "#e0a312", "#1c9a5a", "#e8559c"] });
  assert.ok(mq, "a maquete não abriu");
  mq.camera({ rx: 50, rz: 24, zm: 1 });
  mq.pintar({ pecas: [4, 0, 2, 3, null, 8], eu: 0, aqui: 4, alvo: true, pick: -1 });
  rodar();
  assert.ok(desenhos > 20, "não desenhou nada");
  mq.pintar({ pecas: [7, 0, 2, 3, 1, 8], eu: 0, aqui: 7, alvo: false, pick: 7 });
  rodar();
  assert.equal(quadros.length, 0, "a animação dos peões não terminou");
  assert.equal(mq.salaEm(195, 260), 4, "o meio da tela deveria ser o Palco (sala do meio)");
  mq.destruir();
});
