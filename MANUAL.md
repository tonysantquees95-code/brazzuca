# Brazzuca — manual

14 jogos de mesa (Duelo Jong, Dominó, Damas, Jogo da Velha, Forca, Memória, Caça-palavras, Vira Cor, Truco, Paciência, Xadrez, Sudoku, Encaixa Números e Mistério no Boteco) em Android e web.

## Onde fica cada coisa
- `web/`: o app inteiro (HTML, CSS e JavaScript puros, sem etapa de montagem). O APK usa estes mesmos arquivos.
  - `index.html`: menu, temas, Duelo Jong e núcleo dos outros jogos. `mesa.js`, `numeros.js`, `cartas.js`, `xadrez.js`: os demais jogos.
  - `perfil.js`: adversários (rostos e falas), gritos grandes, perfil (apelido, avatar, foto) e recordes, abas do menu.
  - `avatares.js`: os 28 avatares (16 pessoas, 12 bichos e personagens) em SVG.
  - `fx.js`: sons, vibração, falas do Seu Zé e dicas.
  - `online.js`: modo online em dupla (sala de espera, amigos, barra da partida); cada jogo liga nele com `window.BZOnline`.
  - `misterio.js`: Mistério no Boteco (telas, tabuleiro, caderno) e o menu com categorias. `maquete.js`: a mesa em maquete 3D (WebGL próprio); sem WebGL o `misterio.js` usa o tabuleiro simples.
  - `mesa3d.js`: Damas, Xadrez, Dominó e Duelo Jong em maquete 3D, com o motor do `maquete.js`. Lê o tabuleiro de botões do jogo, desenha a mesa por baixo e encaixa os botões (invisíveis) em perspectiva por cima; o toque na mesa vira o clique no botão certo. Arrastar gira, pinçar aproxima. Sem WebGL, ou com Ajustes › Mesas em 3D desligado, fica o tabuleiro antigo.
  - `conta.js`: entrada com o Vetorial ID, Atualizar, Instalar (web), feedback, Sair e o voltar do Android.
- `android/`: a casca Android (`MainActivity.java`: bordas da tela, voltar e atualização).
- `.github/workflows/app.yml`: testa, compila, assina e publica a release `1.N` com `Brazzuca.apk`.
- `teste/`: teste de segurança igual ao dos outros apps da suíte.

## Como publica
- APK: cada envio para `main` gera uma versão nova. A chave de assinatura fica guardada no servidor da Vetorial (nunca aqui).
- Web: a publicação do `vetorial-servidor` copia `web/` para `/brazzuca/`. Mudou algo em `web/`? Rode aquela publicação (Actions › Run workflow).
- Downloads e lista no Painel Dev: registrados no `vetorial-servidor` (`atualizacao.js`, `atalhos.js`, `dev/github.js`).

## Como voltar atrás
Reverta o commit em `main`; sai uma versão nova, com número maior, que instala por cima.

## Movimentações importantes
| Data | O que mudou | Onde |
| --- | --- | --- |
| 2026-12-13 | Damas, Xadrez, Dominó e Duelo Jong em maquete 3D como o Mistério: tabuleiro de marchetaria com moldura de madeira e filete de latão, peças torneadas (xadrez Staunton, pedras de damas com dama coroada), pedras de dominó de marfim com pino de latão numa mesa de feltro, e a pirâmide do Jong empilhada de verdade. Luz com sombra suave; desenha só quando algo muda. Arrastar gira a mesa (dedo para a direita gira para a direita), pinçar aproxima e o ⟲ volta a vista. Regras, online, solo e teclado não mudaram: o jogo continua nos botões de sempre. Novo ajuste Mesas em 3D. | `web/mesa3d.js`, `web/maquete.js` (exporta o motor), `web/index.html`, `web/xadrez.js`, `web/fx.js`, `teste/mesa3d.test.mjs` |
| 2026-12-13 | Mistério no Boteco mais claro: na sua vez aparecem os 3 passos (andar, palpite, acusar ou passar) com o que fazer agora; ao entrar na partida abre o "Como jogar" ilustrado (com "Não mostrar de novo"); as suas cartas aparecem grandes no começo; a carta que alguém mostra para você abre grande, vira com animação e já vem riscada no caderno; aviso quando ninguém tinha as três. Na maquete, arrastar para a direita gira para a direita | `web/misterio.js` |
| 2026-12-13 | Mistério no Boteco: a mesa virou uma maquete 3D realista (piso, paredes, móveis em miniatura em cada sala, sombras e luz suave, rua de pedra portuguesa e placa de latão) desenhada em WebGL próprio, sem biblioteca. Desenha só quando algo muda; sombra em 1024 px no celular. Tocar no chão ou no nome da sala anda; arrastar gira; pinça aproxima; peões pulam de sala em sala (sem pulo com movimento reduzido). Sem WebGL, ou se o contexto cair, volta o tabuleiro simples de antes. Regras e servidor não mudaram | `web/maquete.js`, `web/misterio.js`, `web/index.html`, `teste/maquete.test.mjs` |
| 2026-12-11 | Lote 1 da auditoria: nome do 1x1 (e apelido do online) escapado antes de qualquer innerHTML (`escHtml` em `tiles`/resultado, que só reabre `<p>`/`<b>`); atualizador só aceita `github.com/tonysantquees95-code/brazzuca/releases/download/.../Brazzuca.apk` com SHA-256 obrigatório, teto de 512 MB e rehash antes de instalar; regra anti-`assembleDebug` no teste de segurança (o APK já era `assembleRelease`) | `web/index.html`, `android/.../MainActivity.java`, `teste/seguranca-repo.test.mjs`, `teste/seguranca.permitidos.json` |
| 2026-12-11 | Mistério no Boteco ganhou o modo solo: o menu do jogo tem o cartão "Jogar solo" (2 ou 3 adversários do computador: Seu Zé fácil, Dona Rosa médio, Seu Joaquim difícil). A partida nasce já começada no servidor e os computadores jogam logo depois de cada jogada da pessoa; errar a acusação encerra a partida; "Jogar de novo" repete a escolha. Sob o aviso há um resumo das últimas jogadas | `web/misterio.js`, `vetorial-servidor/servidor/src/misterio/jogo.js` |
| 2026-12-09 | Online em todos os jogos: Dominó (2 ou 4 em duplas), Memória, Vira Cor (2 a 4), Truco paulista (2, sem mão de onze e sem envido/flor), Jong (2), Sudoku, Encaixa Números e Caça-palavras (todos na mesma grade, 2 a 4), Forca e Paciência (corrida, 2 a 4). Chat escrito com filtro, bloquear e denunciar dentro da mesa. As cartas e peças vêm da semente da mesa (`BZOnline.semeado`): cada celular refaz a partida lance a lance. Ajudas comuns em `index.html`: `entrarOnline`, `vezOn`, `corridaBarra` (exportadas em `BZG`) | `web/online.js`, `index.html`, `cartas.js`, `numeros.js`, `mesa.js` |
| 2026-12-09 | Modo online em dupla para Velha, Damas e Xadrez: apelido próprio do Brazzuca, amigos (pedido, aceitar, remover), convite só entre amigos ou por código de 5 letras, partida em dois celulares, frases prontas, desistir, revanche (troca quem começa) e placar da mesa. Botão "Online" na barra de modos de cada jogo; sair da mesa no meio vale derrota e pergunta antes | web/online.js, index.html, xadrez.js, perfil.js, conta.js |
| 2026-12-07 | Mistério no Boteco (jogo de detetive online, 3 a 6 pessoas, um celular por pessoa; tabuleiro 3D que gira e dá zoom, caderno, cartas, palpite e acusação) e menu novo: Mistério em destaque no topo e abas Sugeridos / Tabuleiro / Cartas / Quebra-cabeça / Mistério. O jogo é `web/misterio.js`; as regras e as salas ficam no servidor (`/misterio`, sem login: cada sala dá um token só dela). Nenhuma chave nova. | `web/misterio.js`, `web/conta.js` (voltar), `vetorial-servidor/servidor/src/misterio/` |
| 2026-12-06 | Modo (Solo/Computador/1x1) sempre à vista em botões; no 1x1 pede o nome dos dois jogadores (guardados no aparelho, valem em todos os jogos); faixa grande "VEZ DE <nome>" com grito na troca; painel horizontal enxuto sem botões sobrepostos | `web/index.html` (NOMES, optBar, info), `web/mesa.js`, `web/cartas.js`, `web/xadrez.js`, `web/numeros.js` |
| 2026-12-06 | Orientação da tela: Ajustes › Tela (Automática, Vertical, Horizontal; só dentro do APK, guardada no aparelho). Na horizontal os jogos mostram painel à esquerda e tabuleiro à direita (CSS no fim de mesa.js). O manifesto não trava mais a tela; quem trava é `MainActivity.java` | web/mesa.js, web/fx.js, MainActivity.java, AndroidManifest.xml |
| 2026-12-06 | Pedras de dominó em 3D (marfim com espessura, brilho, pino de latão, pontos fundos; mesa com peças maiores); perfil com 28 avatares e foto (guardada só no aparelho, JPEG 144x144); o APK abre a galeria para escolher a foto | web/mesa.js, web/avatares.js, web/perfil.js, MainActivity.java |
| 2026-12-06 | Etapa 1: três adversários (Seu Zé fácil, Dona Rosa médio, Seu Joaquim difícil), gritos grandes nas jogadas, perfil com recordes (só no aparelho), abas Jogos/Perfil/Ajustes, Jong solo | web/perfil.js, fx.js, index.html |
| 2026-12-05 | Primeiro APK e versão web, com Vetorial ID e Atualizar | web/, android/, app.yml |
