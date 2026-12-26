// Telas padrão da suíte Vetorial (vetorial-kit, cópia em vetorial-kit/): guia de boas-vindas, "O que há de novo"
// e o botão Instalar (atalho na tela inicial, só na versão web). Módulo: roda depois dos outros scripts.
import { mostrarGuia, mostrarNovidades, registroDoGuia, registroDeNovidades, novasDesde, ligarBotaoInstalar } from "./vetorial-kit/web.js";
import { prepararAtalho } from "./vetorial-kit/atalho.js";
import { GUIA, NOVIDADES } from "./suite-dados.js";

prepararAtalho(); // o navegador oferece o atalho uma vez só: escutar o quanto antes
const nativo = window.BZApp || null;
const versao = nativo ? "Brazzuca 1." + nativo.versao() : "";
const guia = registroDoGuia("bz-guia", 1);
const novidades = registroDeNovidades("bz-novidades-vistas", NOVIDADES);
const logado = () => { try { return !!localStorage.getItem("bz-token"); } catch (e) { return false; } };

let abrindo = false;
async function aoAbrir() {
  if (abrindo || !logado()) return; // o guia vem depois da entrada com o Vetorial ID
  abrindo = true;
  try {
    if (guia.precisaMostrar()) {
      await mostrarGuia("Brazzuca", GUIA);
      guia.concluir();
      novidades.marcarVisto(); // primeira vez: o guia já explica, sem histórico de novidades
    } else {
      const itens = novidades.aMostrar();
      if (itens.length) { await mostrarNovidades(itens, versao); novidades.marcarVisto(); }
    }
  } finally { abrindo = false; }
}

window.BZSuite = {
  novidades: () => mostrarNovidades(novasDesde(0, NOVIDADES), versao).then(() => novidades.marcarVisto()),
  guia: () => mostrarGuia("Brazzuca", GUIA).then(() => guia.concluir()),
};
addEventListener("bz-conta", () => void aoAbrir());
void aoAbrir();

// botão Instalar no alto do menu (só na web e fora do app instalado)
const emTelaCheia = matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
const lugar = document.querySelector("#menu .wrap");
if (!nativo && !emTelaCheia && lugar) {
  const botao = document.createElement("button");
  botao.id = "bzinstalar";
  botao.type = "button";
  botao.textContent = "Instalar";
  botao.setAttribute("aria-label", "Instalar o Brazzuca na tela inicial");
  lugar.prepend(botao);
  ligarBotaoInstalar(botao);
}
