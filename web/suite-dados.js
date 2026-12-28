// Conteúdo das telas padrão da suíte (vetorial-kit): o guia de boas-vindas e o "O que há de novo".
// REGRA: toda mudança que altere o que o app faz ganha uma linha em NOVIDADES, com id = maior id + 1.
// Guia: de 2 a 5 passos, título até 40 letras, texto até 180 (o teste teste/suite.test.mjs confere).

export const NOVIDADES = [
  { id: 1, data: "2026-12-26", tipo: "melhoria", titulo: "Telas no padrão da suíte", texto: "O Brazzuca ganhou o guia de boas-vindas e esta tela de novidades, as mesmas de todos os apps da Vetorial Tech, com as cores do boteco. O botão Instalar e a engrenagem de Ajustes também seguem o padrão." },
];

export const GUIA = [
  { titulo: "Boas-vindas ao Brazzuca", texto: "Jogos de mesa num só lugar: Jong, dominó, damas, truco, xadrez, Mistério no Boteco e mais. Jogue contra o computador quando quiser." },
  { titulo: "Jogue online com os amigos", texto: "Crie uma mesa, mande o código e joguem juntos, de 2 a 4 pessoas, com chat e frases prontas. Quem incomodar pode ser bloqueado ou denunciado." },
  { titulo: "Do seu jeito", texto: "Em Ajustes você troca o cenário, confere a conta, atualiza o app e manda sugestões ou erros. Este guia e as novidades também ficam lá." },
];
