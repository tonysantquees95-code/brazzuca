// Mesas em 3D (web/mesa3d.js): sem navegador, com WebGL e página de mentira, confere que Damas, Xadrez,
// Dominó e Duelo Jong montam a mesa, desenham, animam, que o toque cai na casa/peça certa, que arrastar
// o dedo para a direita gira a mesa para a direita e que, sem WebGL ou com o ajuste desligado, nada muda.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const maquete = readFileSync(new URL("../web/maquete.js", import.meta.url), "utf8");
const codigo = readFileSync(new URL("../web/mesa3d.js", import.meta.url), "utf8");

// ---------------------------------------------------------------- página de mentira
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

class Lista {
  constructor(el) { this.el = el; this.s = new Set(); }
  add(...c) { c.forEach((x) => this.s.add(x)); this.el.mudou("class"); }
  remove(...c) { c.forEach((x) => this.s.delete(x)); this.el.mudou("class"); }
  contains(c) { return this.s.has(c); }
  toggle(c, v) { (v ?? !this.s.has(c)) ? this.add(c) : this.remove(c); }
}
let observadores = [];
let semWebGL = false;
class El {
  constructor(tag = "div", cls = "") {
    this.tagName = tag.toUpperCase(); this.children = []; this.parentNode = null; this.classList = new Lista(this);
    cls.split(/\s+/).filter(Boolean).forEach((c) => this.classList.s.add(c));
    this.attrs = {}; this.dataset = {}; this.ouvintes = {}; this.cliques = 0; this.textContent = "";
    const el = this;
    this.style = { props: {}, setProperty(k, v) { this.props[k] = v; el.mudou("style"); }, removeProperty(k) { delete this.props[k]; el.mudou("style"); }, getPropertyValue(k) { return this.props[k] || ""; } };
    this.offsetLeft = 0; this.offsetTop = 0; this.offsetWidth = 0; this.offsetHeight = 0; this.clientLeft = 0; this.clientTop = 0; this.cw = 0; this.ch = 0;
  }
  set className(v) { this.classList.s = new Set(String(v).split(/\s+/).filter(Boolean)); }
  get className() { return [...this.classList.s].join(" "); }
  // a raiz da mesa ocupa a caixa inteira (inset: 0)
  get clientWidth() { return this.cw || (this.classList.contains("m3-raiz") && this.parentNode ? this.parentNode.clientWidth : 0); }
  get clientHeight() { return this.ch || (this.classList.contains("m3-raiz") && this.parentNode ? this.parentNode.clientHeight : 0); }
  get isConnected() { let e = this; while (e.parentNode) e = e.parentNode; return e === corpo; }
  mudou(attributeName) { for (const o of observadores) if (o.alvo && (o.alvo === this || o.alvo.contem(this))) o.f([{ target: this, attributeName, type: "attributes" }]); }
  contem(x) { return this.children.some((c) => c === x || c.contem(x)); }
  append(...xs) { for (const x of xs) { if (typeof x !== "object") continue; x.parentNode = this; this.children.push(x); } this.mudou(null); }
  appendChild(x) { this.append(x); return x; }
  prepend(x) { x.parentNode = this; this.children.unshift(x); }
  insertBefore(x, r) { x.parentNode = this; const i = this.children.indexOf(r); this.children.splice(i < 0 ? 0 : i, 0, x); }
  remove() { if (this.parentNode) { const p = this.parentNode; p.children = p.children.filter((c) => c !== this); this.parentNode = null; p.mudou(null); } }
  setAttribute(k, v) { this.attrs[k] = String(v); this.mudou(k); } getAttribute(k) { return this.attrs[k] ?? null; } removeAttribute(k) { delete this.attrs[k]; }
  addEventListener(t, f) { (this.ouvintes[t] ||= []).push(f); } removeEventListener() {}
  dispara(t, e) { for (const f of this.ouvintes[t] || []) f({ preventDefault() {}, stopPropagation() {}, type: t, ...e }); }
  setPointerCapture() {}
  click() { this.cliques++; }
  matches() { return false; }
  cloneNode() { return new El(this.tagName); }
  getBoundingClientRect() { return { left: 0, top: 0, width: this.clientWidth, height: this.clientHeight }; }
  getContext(k) { return k === "webgl" ? (semWebGL ? null : gl) : ctx2d; }
  bate(sel) { return sel.split(".").every((p, i) => (i === 0 ? !p || p.toUpperCase() === this.tagName || (p[0] === "#" && this.attrs.id === p.slice(1)) : this.classList.contains(p))); }
  querySelectorAll(sel) { const o = []; const anda = (e) => { for (const c of e.children) { if (c.bate(sel)) o.push(c); anda(c); } }; anda(this); return o; }
  querySelector(sel) { return this.querySelectorAll(sel)[0] || null; }
}
const corpo = new El("body");
const cabeca = new El("head");
corpo.append(cabeca);
let agora = 0;
const quadros = [];
const imagens = [];
const armazenado = {};
const janela = { devicePixelRatio: 2 };
const ctx = {
  window: janela, document: { createElement: (t) => new El(t), head: cabeca, querySelector: () => null, activeElement: null },
  matchMedia: () => ({ matches: false }), requestAnimationFrame: (f) => { quadros.push(f); return quadros.length; }, cancelAnimationFrame() {},
  performance: { now: () => agora }, ResizeObserver: class { observe() {} disconnect() {} },
  MutationObserver: class { constructor(f) { this.f = f; observadores.push(this); } observe(a) { this.alvo = a; } disconnect() { this.alvo = null; } },
  getComputedStyle: (e) => ({ position: e.estaPosicionado ? "absolute" : "static", getPropertyValue: (n) => ({ "--w1": "#8a5a2b", "--accent": "#ffd24a", "--felt1": "rgb(20, 110, 70)" })[n] || "" }),
  localStorage: { getItem: (k) => armazenado[k] ?? null, setItem: (k, v) => { armazenado[k] = v; } },
  XMLSerializer: class { serializeToString() { return "<svg/>"; } },
  Image: class { set src(v) { this._src = v; imagens.push(this); } },
  setTimeout: (f) => 0, setInterval: () => 0, clearInterval() {},
  encodeURIComponent, Math, Float32Array, Uint8ClampedArray, Array, Set, Map, WeakMap, WeakSet, Object, String, Number, JSON, Error, isNaN,
};
vm.createContext(ctx);
vm.runInContext(maquete, ctx);
vm.runInContext(codigo, ctx);
const Z = janela.BZMesa3D;
const rodar = () => { for (let n = 0; quadros.length && n < 800; n++) { agora += 16; quadros.shift()(); } };
const W = 360, H = 420;

// projeta um ponto da mesa para a tela, com a câmera atual
function naTela(m, p) {
  const VP = m._vp(), x = p[0], y = p[1], z = p[2];
  const w = VP[3] * x + VP[7] * y + VP[11] * z + VP[15];
  const nx = (VP[0] * x + VP[4] * y + VP[8] * z + VP[12]) / w, ny = (VP[1] * x + VP[5] * y + VP[9] * z + VP[13]) / w;
  return [(nx * 0.5 + 0.5) * W, (1 - (ny * 0.5 + 0.5)) * H];
}
function caixaDeJogo(cls = "fit") { const c = new El("div", cls); c.cw = W; c.ch = H; corpo.append(c); return c; }

// tabuleiro 8x8 como o index.html/xadrez.js montam: casas em ordem de leitura
function tabuleiro(caixa, s = 40) {
  const g = new El("div", "board8"); g.offsetLeft = 20; g.offsetTop = 50; g.clientLeft = 6; g.clientTop = 6; g.offsetWidth = 8 * s + 12; g.offsetHeight = 8 * s + 12;
  caixa.append(g);
  for (let k = 0; k < 64; k++) { const c = new El("button", "sq" + (((k >> 3) + (k & 7)) % 2 ? " dark" : "")); c.offsetLeft = (k & 7) * s; c.offsetTop = (k >> 3) * s; c.offsetWidth = s; c.offsetHeight = s; g.append(c); }
  return g;
}
function pedraDamas(c, lado, rei = false) { c.children = []; const p = new El("span", "pc " + lado + (rei ? " king" : "")); c.append(p); }
function pecaXadrez(c, t, branca, casa) { c.children = []; const s = new El("svg", "ch t-" + t); s.setAttribute("class", "ch t-" + t); c.append(s); c.setAttribute("aria-label", `${casa} ${branca ? "peão branco" : "peão preto"}`); }

// ---------------------------------------------------------------- contas
test("o encaixe em perspectiva leva cada canto do tabuleiro de botões ao canto da mesa desenhada", () => {
  const { homografia, aplicaH, css3d } = Z._teste;
  const cantos = [[31, 40], [290, 52], [330, 300], [8, 270]];
  const H3 = homografia([6, 6, 326, 326], cantos);
  const ret = [[6, 6], [326, 6], [326, 326], [6, 326]];
  ret.forEach(([x, y], i) => { const [a, b] = aplicaH(H3, x, y); assert.ok(Math.abs(a - cantos[i][0]) < 1e-6 && Math.abs(b - cantos[i][1]) < 1e-6, `canto ${i}: ${a},${b}`); });
  assert.match(css3d(H3), /^matrix3d\((-?[\d.e-]+,){15}-?[\d.e-]+\)$/);
  // retângulo para retângulo: sem perspectiva
  const A = homografia([0, 0, 10, 10], [[0, 0], [20, 0], [20, 20], [0, 20]]);
  assert.deepEqual([...aplicaH(A, 5, 5)].map((v) => +v.toFixed(9)), [10, 10]);
});

test("as peças torneadas montam sem número inválido e continuam leves para o celular", () => {
  const MAL = Z._teste.malhas();
  for (const nome of ["xp", "xr", "xn", "xb", "xq", "xk", "dama", "coroa", "cubo", "face", "quadU", "pino", "meia0", "meia6"]) {
    const a = MAL[nome];
    assert.ok(a && a.length > 0 && a.length % 13 === 0, `${nome}: malha vazia ou quebrada`);
    assert.ok(a.every(Number.isFinite), `${nome}: número inválido`);
    assert.ok(a.length / 13 < 4000, `${nome}: pesada demais`);
  }
  // as 32 peças do xadrez juntas ficam bem abaixo do que um celular simples desenha
  const v = (k) => MAL[k].length / 13, total = 16 * v("xp") + 4 * (v("xr") + v("xn") + v("xb")) + 2 * (v("xq") + v("xk"));
  assert.ok(total < 100000, `xadrez pesado demais (${total} vértices)`);
});

test("lê as cores do tema em #hex e rgb()", () => {
  const { rgb } = Z._teste;
  assert.deepEqual([...rgb("#fff")], [1, 1, 1]);
  assert.deepEqual([...rgb(" rgb(255, 0, 51) ")].map((v) => +v.toFixed(2)), [1, 0, 0.2]);
  assert.equal(rgb("var(--x)"), null);
});

// ---------------------------------------------------------------- Damas
test("Damas: desenha, encaixa as casas, anima a jogada e o toque cai na casa certa", () => {
  desenhos = 0;
  const box = caixaDeJogo(), grid = tabuleiro(box);
  const casas = grid.children;
  pedraDamas(casas[40 + 1], "w"); pedraDamas(casas[18 + 1], "b", true);
  const m = Z.ligar(box, grid, "damas");
  assert.ok(m, "a mesa 3D não abriu");
  rodar();
  assert.ok(desenhos > 10, "não desenhou");
  assert.ok(box.classList.contains("m3-on") && grid.classList.contains("m3-alvo"));
  assert.match(grid.style.props.transform || "", /^matrix3d\(/, "as casas não foram encaixadas na mesa");
  assert.equal(box.children[0].classList.contains("m3-raiz"), true, "a mesa precisa ficar por baixo das casas");
  // a pedra anda de 41 para 32 e a animação termina
  casas[41].children = []; pedraDamas(casas[32], "w"); casas[32].classList.add("last"); casas[41].classList.add("last");
  rodar();
  assert.equal(quadros.length, 0, "a animação não terminou");
  // tocar no meio de uma casa escura vazia clica naquela casa
  for (const k of [3, 26, 63]) {
    const x = (k & 7) - 3.5, z = (k >> 3) - 3.5, [px, py] = naTela(m, [x, 0, z]);
    const antes = casas[k].cliques; m.tocarEm(px, py);
    assert.equal(casas[k].cliques, antes + 1, `toque na casa ${k} não chegou nela`);
  }
  // casa marcada como destino ganha do disco na frente
  casas[24].classList.add("to");
  const [px, py] = naTela(m, [-3.5, 0, -0.5]); m.tocarEm(px, py);
  assert.equal(casas[24].cliques, 1);
  m.destruir();
  assert.ok(!box.classList.contains("m3-on") && !grid.classList.contains("m3-alvo") && !grid.style.props.transform, "não voltou ao tabuleiro antigo");
  assert.ok(!box.children.some((c) => c.classList.contains("m3-raiz")));
});

test("arrastar o dedo para a direita gira a mesa para a direita (a borda da frente vai junto com o dedo)", () => {
  const box = caixaDeJogo(), grid = tabuleiro(box);
  const m = Z.ligar(box, grid, "damas");
  rodar();
  const frente = [0, 0, 4], antes = naTela(m, frente)[0];
  const cv = box.children[0].children[0];
  cv.dispara("pointerdown", { pointerId: 1, clientX: 100, clientY: 200 });
  cv.dispara("pointermove", { pointerId: 1, clientX: 130, clientY: 200 });
  cv.dispara("pointermove", { pointerId: 1, clientX: 160, clientY: 200 });
  const casasAntes = grid.children.map((c) => c.cliques);
  cv.dispara("pointerup", { pointerId: 1, clientX: 160, clientY: 200 });
  rodar();
  assert.ok(naTela(m, frente)[0] > antes + 5, "a frente da mesa devia ir para a direita junto com o dedo");
  assert.ok(m.vista().az < 0);
  assert.deepEqual(grid.children.map((c) => c.cliques), casasAntes, "arrastar não pode virar jogada");
  const volta = box.children.find((c) => c.classList.contains("m3-volta"));
  assert.equal(volta.hidden, false, "o botão de voltar a vista devia aparecer");
  volta.onclick({ stopPropagation() {} });
  rodar();
  assert.equal(m.vista().az, 0);
  m.destruir();
});

// ---------------------------------------------------------------- Xadrez
test("Xadrez: lê as peças pelo desenho e o toque numa peça alta escolhe a casa dela", () => {
  desenhos = 0;
  const box = caixaDeJogo(), grid = tabuleiro(box);
  const c = grid.children;
  "rnbqkbnr".split("").forEach((t, i) => { pecaXadrez(c[i], t, false, "abcdefgh"[i] + "8"); pecaXadrez(c[56 + i], t, true, "abcdefgh"[i] + "1"); });
  for (let i = 0; i < 8; i++) { pecaXadrez(c[8 + i], "p", false, "x7"); pecaXadrez(c[48 + i], "p", true, "x2"); }
  const m = Z.ligar(box, grid, "xadrez");
  rodar();
  assert.ok(desenhos > 40, "faltou desenhar as peças");
  // o rei branco: toque no alto da peça (acima da casa) ainda escolhe a casa do rei
  const [px, py] = naTela(m, [0.5, 0.9, 3.5]);
  m.tocarEm(px, py);
  assert.equal(c[60].cliques, 1, "o toque no rei não escolheu a casa do rei");
  // peão anda duas casas e xeque marca a casa
  c[52].children = []; pecaXadrez(c[36], "p", true, "e4"); c[4].classList.add("check");
  rodar();
  assert.equal(quadros.length, 0);
  m.destruir();
});

// ---------------------------------------------------------------- Dominó
test("Dominó: pedras da corrente viram pedras de marfim na mesa e a pedra nova cai e assenta", () => {
  desenhos = 0;
  const mesa = caixaDeJogo("fit domTable"), cadeia = new El("div", "domChain");
  cadeia.offsetLeft = 10; cadeia.offsetTop = 120; cadeia.offsetWidth = 340; cadeia.offsetHeight = 90; mesa.append(cadeia);
  const pedra = (a, b, x, dbl, drop) => { const e = new El("span", "dom " + (dbl ? "double" : "flat") + (drop ? " drop" : ""));
    for (const n of [a, b]) { const h = new El("span", "half"); for (let i = 0; i < n; i++) h.append(new El("i")); e.append(h); }
    e.offsetLeft = x; e.offsetTop = dbl ? 10 : 30; e.offsetWidth = dbl ? 24 : 48; e.offsetHeight = dbl ? 48 : 24; cadeia.append(e); return e; };
  pedra(6, 6, 100, true); pedra(6, 3, 126, false);
  const m = Z.ligar(mesa, cadeia, "domino");
  assert.ok(m);
  rodar();
  assert.ok(desenhos > 8);
  assert.ok(mesa.classList.contains("m3-limpa"), "a mesa de CSS devia sumir para a de madeira aparecer");
  pedra(3, 1, 176, false, true);
  quadros.length || m.desenhar();
  rodar();
  assert.equal(quadros.length, 0, "a queda da pedra não terminou");
  assert.match(cadeia.style.props.transform || "", /^matrix3d\(/);
  m.destruir();
});

// ---------------------------------------------------------------- Duelo Jong
test("Duelo Jong: pirâmide em camadas, desenho de cada peça, toque na peça de cima e lanterna sem giro", () => {
  desenhos = 0;
  const area = caixaDeJogo(), board = new El("div"); board.estaPosicionado = true; board.offsetWidth = 300; board.offsetHeight = 330; area.append(board);
  const escuro = new El("div"); escuro.attrs.id = "dark"; escuro.style.display = "none"; area.append(escuro);
  const peca = (x, y, z, nome) => { const b = new El("button", "t"); b.dataset.p = `${x},${y},${z}`; b.setAttribute("aria-label", nome);
    b.append(new El("u"), new El("svg"), new El("i")); board.append(b); return b; };
  const baixo = peca(0, 0, 0, "Bola, grupo Rua"), cima = peca(2, 2, 1, "Pipa, grupo Rua"); peca(4, 0, 0, "Bola, grupo Rua").classList.add("blocked");
  const m = Z.ligar(area, board, "jong");
  assert.ok(m);
  rodar();
  assert.ok(imagens.length >= 2, "o desenho das peças não foi pedido");
  for (const i of imagens.splice(0)) i.onload();
  rodar();
  assert.ok(desenhos > 8);
  // peça da segunda camada (meia peça 2,2 = centro em -1.5+... ) recebe o toque vindo de cima
  const x = 1.5 - 3, z = (1.5 - 3) * 1.1, [px, py] = naTela(m, [x, 1.2, z]);
  m.tocarEm(px, py);
  assert.equal(cima.cliques, 1, "o toque não pegou a peça de cima");
  assert.equal(baixo.cliques, 0);
  // par que sai: sobe e some sem travar a animação
  cima.classList.add("gone"); rodar();
  assert.equal(quadros.length, 0);
  // faltou luz: o dedo carrega a lanterna e a mesa não gira
  escuro.style.display = "block";
  const cv = area.children[0].children[0];
  cv.dispara("pointerdown", { pointerId: 2, clientX: 100, clientY: 100 });
  cv.dispara("pointermove", { pointerId: 2, clientX: 180, clientY: 100 });
  cv.dispara("pointerup", { pointerId: 2, clientX: 180, clientY: 100 });
  assert.equal(m.vista().az, 0, "sem luz a mesa não deveria girar");
  m.destruir();
});

test("desenho de peça do Jong que falha volta ao tabuleiro antigo em vez de mostrar peça em branco", () => {
  const area = caixaDeJogo(), board = new El("div"); board.estaPosicionado = true; board.offsetWidth = 300; board.offsetHeight = 330; area.append(board);
  const b = new El("button", "t"); b.dataset.p = "0,0,0"; b.setAttribute("aria-label", "Chocalho que falha, grupo Lanche"); b.append(new El("svg")); board.append(b);
  const n0 = Z.ativas(), m = Z.ligar(area, board, "jong");
  assert.ok(m);
  rodar();
  for (const i of imagens.splice(0)) i.onerror();
  rodar();
  assert.ok(!area.classList.contains("m3-on"), "devia ter voltado ao tabuleiro antigo");
  assert.equal(Z.ativas(), n0);
});

// ---------------------------------------------------------------- sem 3D
test("sem WebGL, ou com Mesas em 3D desligado, o tabuleiro fica como era; ligar de novo refaz a mesa", () => {
  const box = caixaDeJogo(), grid = tabuleiro(box);
  semWebGL = true;
  assert.equal(Z.ligar(box, grid, "damas"), null);
  semWebGL = false;
  assert.ok(!box.classList.contains("m3-on") && !grid.classList.contains("m3-alvo"));
  janela.BZFX = { cfg: { mesa3d: false } };
  assert.equal(Z.ligar(box, grid, "damas"), null);
  janela.BZFX.cfg.mesa3d = true;
  Z.ajuste(true);
  assert.ok(box.classList.contains("m3-on"), "ligar nos Ajustes devia refazer a mesa aberta");
  Z.ajuste(false);
  assert.ok(!box.classList.contains("m3-on") && !grid.style.props.transform);
  delete janela.BZFX;
});

test("jogo que sai da tela solta a mesa 3D (não acumula WebGL a cada partida)", () => {
  const box = caixaDeJogo(), grid = tabuleiro(box);
  const n0 = Z.ativas(), m = Z.ligar(box, grid, "damas");
  rodar();
  assert.equal(Z.ativas(), n0 + 1);
  box.remove();
  m.desenhar(); rodar();
  assert.equal(Z.ativas(), n0, "a mesa da partida que saiu continua ligada");
  assert.equal(box.children.some((c) => c.classList.contains("m3-raiz")), false);
});

test("mesa3d.js segue as regras do app: sem HTML montado, sem endereço de fora", () => {
  assert.ok(!/innerHTML|outerHTML|insertAdjacentHTML|eval\(|new Function/.test(codigo));
  assert.ok(!/https?:\/\//.test(codigo), "a mesa não pede nada a outros sites");
  assert.match(codigo, /textContent/);
});
