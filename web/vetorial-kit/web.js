// Versão sem React (apps em JavaScript puro, como a Escala Inteligente). Mesmo visual de tema.css.
import { ROTULO_NOVIDADE } from "./novidades.js";
import { aoMudarAtalho, instalarAtalho, jaInstalado, prepararAtalho, textoAjudaAtalho } from "./atalho.js";
import { svgIcone } from "./icones.js";
export const escapar = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
function abrirCaixa(rotulo, html) {
    const veu = document.createElement("div");
    veu.className = "vk-veu";
    veu.setAttribute("role", "dialog");
    veu.setAttribute("aria-modal", "true");
    veu.setAttribute("aria-label", rotulo);
    veu.innerHTML = `<div class="vk-caixa">${html}</div>`;
    document.body.appendChild(veu);
    const anterior = document.activeElement;
    veu.querySelector("button")?.focus();
    return { veu, fechar: () => { veu.remove(); anterior?.focus?.(); } };
}
/** Mostra "O que há de novo" e resolve quando a pessoa toca em Entendi. */
export function mostrarNovidades(itens, versao = "") {
    if (!itens.length)
        return Promise.resolve();
    const lista = itens
        .map((n) => `<li class="vk-item"><span class="vk-selo vk-selo-${n.tipo}">${ROTULO_NOVIDADE[n.tipo]}</span><b>${escapar(n.titulo)}</b><p>${escapar(n.texto)}</p></li>`)
        .join("");
    const { veu, fechar } = abrirCaixa("O que há de novo", `<div><h2>O que há de novo</h2><p class="vk-suave">${versao ? escapar(versao) + " · " : ""}o que mudou desde a última vez que você abriu</p></div><ul class="vk-rolagem">${lista}</ul><button type="button" class="vk-botao vk-botao-primario" data-vk="ok">Entendi</button>`);
    return new Promise((ok) => veu.querySelector('[data-vk="ok"]').addEventListener("click", () => { fechar(); ok(); }));
}
/** Guia de boas-vindas passo a passo. Resolve ao tocar em Começar. */
export function mostrarGuia(app, passos) {
    return new Promise((ok) => {
        let i = 0;
        const { veu, fechar } = abrirCaixa(`Boas-vindas ao ${app}`, "");
        const caixa = veu.firstElementChild;
        const desenhar = () => {
            const p = passos[i];
            if (!p) {
                fechar();
                ok();
                return;
            }
            const ultimo = i === passos.length - 1;
            const barras = passos.map((_, k) => `<span${k <= i ? " data-feito" : ""}></span>`).join("");
            const perm = p.permissao ? `<p class="vk-suave" style="margin-top:10px"><b>${escapar(p.permissao.nome)}:</b> ${escapar(p.permissao.porque)}</p>` : "";
            const botoes = p.permissao
                ? `<button type="button" class="vk-botao" data-vk="pular">Agora não</button><button type="button" class="vk-botao vk-botao-primario" data-vk="permitir">Permitir</button>`
                : `${i > 0 ? '<button type="button" class="vk-botao" data-vk="voltar">Voltar</button>' : ""}<button type="button" class="vk-botao vk-botao-primario" data-vk="seguir">${ultimo ? "Começar" : "Continuar"}</button>`;
            caixa.innerHTML = `<div class="vk-passos" aria-label="Passo ${i + 1} de ${passos.length}">${barras}</div><div><h2>${escapar(p.titulo)}</h2><p class="vk-suave" style="font-size:15px;margin-top:8px">${escapar(p.texto)}</p>${perm}</div><div class="vk-linha">${botoes}</div>`;
            caixa.querySelector('[data-vk="seguir"],[data-vk="permitir"]')?.focus();
        };
        const avancar = () => { if (i === passos.length - 1) {
            fechar();
            ok();
        }
        else {
            i++;
            desenhar();
        } };
        caixa.addEventListener("click", async (e) => {
            const acao = e.target.closest("[data-vk]")?.getAttribute("data-vk");
            if (acao === "voltar") {
                i = Math.max(0, i - 1);
                desenhar();
            }
            else if (acao === "seguir" || acao === "pular")
                avancar();
            else if (acao === "permitir") {
                try {
                    await passos[i]?.permissao?.pedir();
                }
                catch { /* recusou */ }
                avancar();
            }
        });
        desenhar();
    });
}
/** Liga um botão existente ao atalho da tela inicial: esconde quando já instalado, abre a ajuda no iPhone. */
export function ligarBotaoInstalar(botao) {
    prepararAtalho();
    const atualizar = () => { botao.hidden = jaInstalado(); };
    atualizar();
    aoMudarAtalho(atualizar);
    if (!botao.innerHTML.includes("<svg"))
        botao.innerHTML = `${svgIcone("instalar", 18)} ${botao.textContent?.trim() || "Instalar"}`;
    botao.classList.add("vk-instalar");
    botao.addEventListener("click", async () => {
        if ((await instalarAtalho()) === "ajuda") {
            const { veu, fechar } = abrirCaixa("Instalar na tela inicial", `<h2>Instalar na tela inicial</h2><p class="vk-suave" style="font-size:15px">${escapar(textoAjudaAtalho(navigator.userAgent))}</p><button type="button" class="vk-botao vk-botao-primario">Entendi</button>`);
            veu.querySelector("button").addEventListener("click", fechar);
        }
    });
}
export * from "./novidades.js";
export * from "./boasvindas.js";
export * from "./icones.js";
