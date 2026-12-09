# Brazzuca — notas para quem mexe no código

- O app é a pasta `web/` (sem build, sem biblioteca externa, sem pedido a outros sites além do servidor da Vetorial). O APK só embrulha esses arquivos.
- Texto digitado ou vindo do servidor nunca entra em HTML: use `textContent`. As exceções de `teste/seguranca.permitidos.json` valem só para o desenho dos jogos.
- Teste: `node --test teste/*.test.mjs`.
- Mudança importante: acrescente uma linha no topo da tabela do `MANUAL.md` (público: só diz onde ficam as chaves, nunca os valores).
- Mistério no Boteco (`web/misterio.js`): o servidor guarda a sala e confere as jogadas (`vetorial-servidor/servidor/src/misterio/`). O app consulta `GET /misterio/sala/<cod>?v=<versão>` a cada ~1,6 s. Texto do jogo dentro de `#mi` leva `data-nome` para o tradutor de adversários (`perfil.js`) não trocar "Seu Zé". Catálogo de suspeitos/objetos/salas existe nos dois lados (`SUSP/OBJ/SALA` aqui, `jogo.js` lá): mudou um, mude o outro.
- Online em dupla (`web/online.js`, servidor `vetorial-servidor/servidor/src/brazzuca/`): o servidor guarda a mesa e a lista de lances; cada jogo recebe a sessão por `window.BZOnline.ativa(jogo)` (`eu`, `primeiro`, `lances`, `minhaVez`, `enviar`, `ouvir`, `aoFim`, `aoNovaRodada`, `relatar`). Jogo novo com online: acrescente em `JOGOS` (`mesa.js`) e em `NOME_JOGO` (`online.js`), a forma do lance em `jogar()` e o modo `online` no jogo (veja Velha, Damas e Xadrez). As 12 frases prontas existem nos dois lados (`FRASES`): mudou uma, mude a outra. Partida online não tem desfazer nem dica.
