# Brazzuca — manual

13 jogos de mesa (Duelo Jong, Dominó, Damas, Jogo da Velha, Forca, Memória, Caça-palavras, Vira Cor, Truco, Paciência, Xadrez, Sudoku, Encaixa Números) em Android e web.

## Onde fica cada coisa
- `web/`: o app inteiro (HTML, CSS e JavaScript puros, sem etapa de montagem). O APK usa estes mesmos arquivos.
  - `index.html`: menu, temas, Duelo Jong e núcleo dos outros jogos. `mesa.js`, `numeros.js`, `cartas.js`, `xadrez.js`: os demais jogos.
  - `fx.js`: sons, vibração, falas do Seu Zé e dicas.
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
| 2026-12-05 | Primeiro APK e versão web, com Vetorial ID e Atualizar | web/, android/, app.yml |
