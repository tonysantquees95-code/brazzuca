# Brazzuca — notas para quem mexe no código

- O app é a pasta `web/` (sem build, sem biblioteca externa, sem pedido a outros sites além do servidor da Vetorial). O APK só embrulha esses arquivos.
- Texto digitado ou vindo do servidor nunca entra em HTML: use `textContent`. As exceções de `teste/seguranca.permitidos.json` valem só para o desenho dos jogos.
- Teste: `node --test teste/*.test.mjs`.
- Mudança importante: acrescente uma linha no topo da tabela do `MANUAL.md` (público: só diz onde ficam as chaves, nunca os valores).
