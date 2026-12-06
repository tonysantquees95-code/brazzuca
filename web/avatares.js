// Os avatares do perfil: 16 pessoas e 12 bichos e personagens, todos desenhados em SVG (48x48, redondos).
// Só devolve texto de desenho fixo; quem escreve na tela é o perfil.js (nada digitado entra aqui).
(()=>{
const PELES=['#fbdcc0','#f0c093','#d49a6a','#a8683f','#6f4326'];
// [fundo, pele, cabelo, estilo, extra, roupa]
const PESSOAS=[
 ['#2388d6',PELES[0],'#3a2416','curto','','#fff1d6'],
 ['#e0662f',PELES[1],'#1f1410','longo','','#2b4a86'],
 ['#1f9d62',PELES[3],'#14100c','afro','','#ffd23d'],
 ['#8c4bc4',PELES[2],'#7a3b1c','coque','','#fff1d6'],
 ['#d8365c',PELES[0],'#c9a04a','longo','oculos','#1c1c24'],
 ['#c89410',PELES[4],'#0e0a08','cacheado','','#e0662f'],
 ['#2b4a86',PELES[1],'#2a1c12','bone','#e0662f','#8c4bc4'],
 ['#5fb3a6',PELES[2],'#1c1c1c','careca','','#d8365c'],
 ['#e08a2f',PELES[3],'#14100c','trancas','','#fff1d6'],
 ['#3d3a8c',PELES[0],'#b5472a','curto','fone','#1f9d62'],
 ['#a8316b',PELES[4],'#0e0a08','longo','','#ffd23d'],
 ['#1f7a8c',PELES[1],'#4a2c14','barba','oculos','#fff1d6'],
 ['#6a8f2a',PELES[2],'#2a1c12','cacheado','','#2388d6'],
 ['#c2487a',PELES[0],'#1f1410','coque','','#1c1c24'],
 ['#4a5568',PELES[3],'#14100c','bone','#2388d6','#ffd23d'],
 ['#e0b13a',PELES[1],'#7a3b1c','trancas','','#8c4bc4']
];
function pessoa([fundo,pele,cab,estilo,extra,roupa]){
  let atras='',frente='';
  if(estilo==='longo')atras=`<path d="M13 21C12 8 20 6 24 6s12 2 11 15v13q-3 2-6 0V22H19v12q-3 2-6 0z" fill="${cab}"/>`;
  if(estilo==='afro')atras=`<circle cx="24" cy="16" r="14" fill="${cab}"/>`;
  if(estilo==='coque')atras=`<circle cx="24" cy="6.5" r="4.6" fill="${cab}"/>`;
  if(estilo==='trancas')atras=`<circle cx="12.5" cy="26" r="4" fill="${cab}"/><circle cx="35.5" cy="26" r="4" fill="${cab}"/>`;
  if(estilo==='cacheado')atras=[[15,14],[19,10],[24,8.5],[29,10],[33,14],[14,20],[34,20]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="4.6" fill="${cab}"/>`).join('');
  const curto=`<path d="M14.2 20.5C13 11 19 8.5 24 8.5S35 11 33.8 20.5C31 16 27 15 24 15S17 16 14.2 20.5z" fill="${cab}"/>`;
  if(['curto','coque','trancas'].includes(estilo))frente=curto;
  if(estilo==='longo')frente=`<path d="M14.5 19C16 12 21 11 24 11s8 1 9.5 8C30 16 26 15 24 15s-6 1-9.5 4z" fill="${cab}"/>`;
  if(estilo==='afro'||estilo==='cacheado')frente=`<path d="M15 18C17 12 21 12.5 24 12.5S31 12 33 18C29 15.5 27 15 24 15s-5 .5-9 3z" fill="${cab}"/>`;
  if(estilo==='bone')frente=`<path d="M14 19C14 9 19.5 7.5 24 7.5S34 9 34 19z" fill="${extra}"/><rect x="12" y="17.8" width="26" height="3.2" rx="1.6" fill="${extra}"/><circle cx="24" cy="8" r="1.4" fill="#fff8"/>`;
  if(estilo==='barba')frente=curto+`<path d="M14.5 22.5q0 10.5 9.5 10.5t9.5-10.5q-4 4.5-9.5 4.5t-9.5-4.5z" fill="${cab}"/>`;
  const rosto=`<circle cx="20.3" cy="21.5" r="1.4" fill="#2a1c12"/><circle cx="27.7" cy="21.5" r="1.4" fill="#2a1c12"/><circle cx="18" cy="25" r="2" fill="#e8607a" opacity=".22"/><circle cx="30" cy="25" r="2" fill="#e8607a" opacity=".22"/><path d="M20.5 25.3q3.5 3.2 7 0" stroke="${estilo==='barba'?'#fff1d6':'#7a3b2a'}" stroke-width="1.5" fill="none" stroke-linecap="round"/>`;
  let acess='';
  if(extra==='oculos'&&estilo!=='bone')acess=`<g fill="#ffffff22" stroke="#2a1c12" stroke-width="1.3"><circle cx="20.3" cy="21.5" r="3.4"/><circle cx="27.7" cy="21.5" r="3.4"/><path d="M23.7 21.5h.6"/></g>`;
  if(extra==='fone')acess=`<path d="M13.5 21a10.5 10.5 0 0 1 21 0" stroke="#2a2a33" stroke-width="2.4" fill="none"/><rect x="11.6" y="19.5" width="4" height="7" rx="2" fill="#ffd23d"/><rect x="32.4" y="19.5" width="4" height="7" rx="2" fill="#ffd23d"/>`;
  return `<circle cx="24" cy="24" r="24" fill="${fundo}"/>${atras}<path d="M8 41.9Q10 31 24 31t16 10.9A24 24 0 0 1 8 41.9z" fill="${roupa}"/><rect x="20.5" y="26" width="7" height="8" rx="2" fill="${pele}"/><circle cx="24" cy="21" r="9.5" fill="${pele}"/>${frente}${rosto}${acess}`;
}
const olhos=(x1=19,x2=29,y=24,r=1.6)=>`<circle cx="${x1}" cy="${y}" r="${r}" fill="#2a1c12"/><circle cx="${x2}" cy="${y}" r="${r}" fill="#2a1c12"/><circle cx="${x1+.6}" cy="${y-.6}" r=".6" fill="#fff"/><circle cx="${x2+.6}" cy="${y-.6}" r=".6" fill="#fff"/>`;
const BICHOS=[
 // gato
 `<circle cx="24" cy="24" r="24" fill="#f0b04a"/><path d="M10.5 22L12 5.5l10 6zM37.5 22L36 5.5l-10 6z" fill="#e8873a"/><path d="M13.5 9.5l5 3.2-4.7 3.3zM34.5 9.5l-5 3.2 4.7 3.3z" fill="#f7b8c0"/><ellipse cx="24" cy="27" rx="14" ry="13" fill="#f4a24a"/>${olhos(18.5,29.5,25,1.9)}<path d="M22 29h4l-2 2.3z" fill="#d8365c"/><path d="M24 31.3q-2 2.4-4.2 1.2M24 31.3q2 2.4 4.2 1.2M12 28l6 1M12 32l6-1M36 28l-6 1M36 32l-6-1" stroke="#2a1c12" stroke-width="1.1" fill="none" stroke-linecap="round"/>`,
 // cachorro
 `<circle cx="24" cy="24" r="24" fill="#6ab7e0"/><path d="M9 14q-4 12 2 20 6-2 6-12zM39 14q4 12-2 20-6-2-6-12z" fill="#7a4a25"/><ellipse cx="24" cy="26" rx="13" ry="14" fill="#e8c08a"/><ellipse cx="24" cy="31" rx="7" ry="5.5" fill="#fbe8c8"/>${olhos(18.5,29.5,23.5,1.8)}<ellipse cx="24" cy="28" rx="3" ry="2.1" fill="#2a1c12"/><path d="M24 30v2.5q-2.5 2.2-4.5 0M24 32.5q2.5 2.2 4.5 0" stroke="#2a1c12" stroke-width="1.2" fill="none" stroke-linecap="round"/><path d="M21 33.5q3 3.5 6 0v2.5q-3 2-6 0z" fill="#e8607a"/>`,
 // urso
 `<circle cx="24" cy="24" r="24" fill="#8bd17c"/><circle cx="12.5" cy="12.5" r="5.5" fill="#7a4a25"/><circle cx="35.5" cy="12.5" r="5.5" fill="#7a4a25"/><circle cx="12.5" cy="12.5" r="2.7" fill="#d9a06a"/><circle cx="35.5" cy="12.5" r="2.7" fill="#d9a06a"/><ellipse cx="24" cy="26" rx="14" ry="13.5" fill="#9a6232"/><ellipse cx="24" cy="30.5" rx="6.5" ry="5" fill="#e8c08a"/>${olhos(18.5,29.5,23.5,1.7)}<ellipse cx="24" cy="28" rx="2.6" ry="1.8" fill="#2a1c12"/><path d="M24 29.8v2q-2 1.8-3.6 0M24 31.8q2 1.8 3.6 0" stroke="#2a1c12" stroke-width="1.1" fill="none" stroke-linecap="round"/>`,
 // raposa
 `<circle cx="24" cy="24" r="24" fill="#7cc4a6"/><path d="M9.5 24L11 4.5l12 8zM38.5 24L37 4.5l-12 8z" fill="#e0662f"/><path d="M13.5 9.5l5.5 3.8-5.3 4.6zM34.5 9.5L29 13.3l5.3 4.6z" fill="#2a1c12"/><path d="M10 25q14-6 28 0-3 15-14 17Q13 40 10 25z" fill="#f08a3c"/><path d="M10 25q8 3 14 8 6-5 14-8-3 15-14 17Q13 40 10 25z" fill="#fff1e0"/>${olhos(18.5,29.5,24,1.7)}<ellipse cx="24" cy="35" rx="2.4" ry="1.7" fill="#2a1c12"/>`,
 // panda
 `<circle cx="24" cy="24" r="24" fill="#9fd6e8"/><circle cx="12" cy="12" r="5.5" fill="#1c1c24"/><circle cx="36" cy="12" r="5.5" fill="#1c1c24"/><ellipse cx="24" cy="26" rx="14.5" ry="13.5" fill="#fbfbf6"/><ellipse cx="17.5" cy="24" rx="4" ry="5.2" fill="#1c1c24" transform="rotate(20 17.5 24)"/><ellipse cx="30.5" cy="24" rx="4" ry="5.2" fill="#1c1c24" transform="rotate(-20 30.5 24)"/><circle cx="17.8" cy="24" r="1.5" fill="#fff"/><circle cx="30.2" cy="24" r="1.5" fill="#fff"/><ellipse cx="24" cy="30" rx="2.6" ry="1.8" fill="#1c1c24"/><path d="M24 31.8q-2 2-4 .6M24 31.8q2 2 4 .6" stroke="#1c1c24" stroke-width="1.2" fill="none" stroke-linecap="round"/>`,
 // robô
 `<circle cx="24" cy="24" r="24" fill="#8c4bc4"/><path d="M24 7v5" stroke="#d8d8e8" stroke-width="2"/><circle cx="24" cy="6.5" r="2.6" fill="#ff5a5a"/><rect x="11" y="12" width="26" height="24" rx="6" fill="#c9d3e4"/><rect x="15" y="17" width="18" height="11" rx="4" fill="#1c2540"/><circle cx="20" cy="22.5" r="2.4" fill="#5fe8ff"/><circle cx="28" cy="22.5" r="2.4" fill="#5fe8ff"/><path d="M18.5 32h11" stroke="#6b7794" stroke-width="2" stroke-linecap="round"/><rect x="7" y="20" width="4" height="9" rx="2" fill="#8a96b0"/><rect x="37" y="20" width="4" height="9" rx="2" fill="#8a96b0"/>`,
 // astronauta (o Pixo da Vetorial)
 `<circle cx="24" cy="24" r="24" fill="#1f2a55"/><g fill="#fff"><circle cx="9" cy="10" r=".9"/><circle cx="39" cy="14" r="1.1"/><circle cx="36" cy="38" r=".8"/><circle cx="11" cy="36" r="1"/></g><circle cx="24" cy="23" r="15" fill="#eef1f8"/><rect x="12.5" y="16" width="23" height="15" rx="7.5" fill="#2a3a78"/><path d="M15 20q4-3.6 9-3" stroke="#8fb4ff" stroke-width="1.6" fill="none" stroke-linecap="round"/><circle cx="20" cy="24.5" r="1.6" fill="#5fe8ff"/><circle cx="28" cy="24.5" r="1.6" fill="#5fe8ff"/><path d="M21.5 28q2.5 1.8 5 0" stroke="#5fe8ff" stroke-width="1.2" fill="none" stroke-linecap="round"/><circle cx="24" cy="6.5" r="2.2" fill="#ffd23d"/><path d="M24 8.5v2" stroke="#ffd23d" stroke-width="1.6"/>`,
 // coruja
 `<circle cx="24" cy="24" r="24" fill="#c89410"/><path d="M11 10l5 5h16l5-5v22q0 8-13 8T11 32z" fill="#8a5a2c"/><ellipse cx="24" cy="33" rx="8" ry="7" fill="#d9a06a"/><circle cx="18" cy="21" r="6" fill="#fff6dc"/><circle cx="30" cy="21" r="6" fill="#fff6dc"/><circle cx="18" cy="21.5" r="3" fill="#2a1c12"/><circle cx="30" cy="21.5" r="3" fill="#2a1c12"/><circle cx="19" cy="20.5" r="1" fill="#fff"/><circle cx="31" cy="20.5" r="1" fill="#fff"/><path d="M21.5 26h5l-2.5 4.2z" fill="#f5a912"/>`,
 // alienígena
 `<circle cx="24" cy="24" r="24" fill="#3a2a78"/><g fill="#fff"><circle cx="9" cy="12" r="1"/><circle cx="38" cy="9" r=".9"/><circle cx="40" cy="34" r="1"/></g><path d="M24 6c11 0 15 9 13 18-1.5 8-6 14-13 14S12.5 32 11 24C9 15 13 6 24 6z" fill="#7be08a"/><path d="M13 19q4 -1 7 3.5-4 3.5-7-3.5zM35 19q-4-1-7 3.5 4 3.5 7-3.5z" fill="#14201a"/><circle cx="16.5" cy="20" r="1" fill="#fff"/><circle cx="31.5" cy="20" r="1" fill="#fff"/><path d="M20.5 30q3.5 2.6 7 0" stroke="#14201a" stroke-width="1.5" fill="none" stroke-linecap="round"/>`,
 // sapo
 `<circle cx="24" cy="24" r="24" fill="#f0d86a"/><circle cx="15" cy="14" r="7" fill="#46b45a"/><circle cx="33" cy="14" r="7" fill="#46b45a"/><ellipse cx="24" cy="29" rx="16" ry="12.5" fill="#46b45a"/><circle cx="15" cy="14" r="4.4" fill="#fff"/><circle cx="33" cy="14" r="4.4" fill="#fff"/><circle cx="15.4" cy="14.3" r="2.2" fill="#2a1c12"/><circle cx="33.4" cy="14.3" r="2.2" fill="#2a1c12"/><path d="M13 31q11 8 22 0" stroke="#1d5a2a" stroke-width="2" fill="none" stroke-linecap="round"/><circle cx="20.5" cy="25" r="1" fill="#1d5a2a"/><circle cx="27.5" cy="25" r="1" fill="#1d5a2a"/><circle cx="12" cy="30" r="2.2" fill="#e8607a" opacity=".4"/><circle cx="36" cy="30" r="2.2" fill="#e8607a" opacity=".4"/>`,
 // leão
 `<circle cx="24" cy="24" r="24" fill="#e08a2f"/><circle cx="24" cy="25" r="19" fill="#8a4a14"/><circle cx="24" cy="25" r="15" fill="#c47a1c" opacity=".55"/><circle cx="10" cy="13" r="4" fill="#f4b04a"/><circle cx="38" cy="13" r="4" fill="#f4b04a"/><ellipse cx="24" cy="26" rx="11.5" ry="12" fill="#f4b04a"/><ellipse cx="24" cy="31" rx="5.5" ry="4.2" fill="#fbe0b0"/>${olhos(19,29,24,1.6)}<path d="M22 27.5h4l-2 2.2z" fill="#2a1c12"/><path d="M24 29.7q-2 2.2-4 .8M24 29.7q2 2.2 4 .8" stroke="#2a1c12" stroke-width="1.1" fill="none" stroke-linecap="round"/>`,
 // pinguim
 `<circle cx="24" cy="24" r="24" fill="#5fb8e8"/><path d="M24 6c9 0 13 8 13 18 0 10-5 18-13 18S11 34 11 24C11 14 15 6 24 6z" fill="#1c2540"/><path d="M24 18c6 0 9 5 9 12 0 6-3.5 10-9 10s-9-4-9-10c0-7 3-12 9-12z" fill="#fbfbf6"/><circle cx="19.5" cy="17.5" r="2.4" fill="#fff"/><circle cx="28.5" cy="17.5" r="2.4" fill="#fff"/><circle cx="19.8" cy="17.8" r="1.2" fill="#1c2540"/><circle cx="28.8" cy="17.8" r="1.2" fill="#1c2540"/><path d="M21 21.5h6l-3 3.8z" fill="#f5a912"/><path d="M8 28q1-6 5-8M40 28q-1-6-5-8" stroke="#1c2540" stroke-width="3" fill="none" stroke-linecap="round"/>`
];
const TOTAL=PESSOAS.length+BICHOS.length;
const NOMES=['Pessoa','Pessoa','Pessoa','Pessoa','Pessoa','Pessoa','Pessoa','Pessoa','Pessoa','Pessoa','Pessoa','Pessoa','Pessoa','Pessoa','Pessoa','Pessoa','Gato','Cachorro','Urso','Raposa','Panda','Robô','Astronauta','Coruja','Alienígena','Sapo','Leão','Pinguim'];
window.BZAV={total:TOTAL,nome:i=>(NOMES[i]||'Avatar')+' '+(i+1),svg:i=>{i=i|0;if(i<0||i>=TOTAL)i=0;return i<PESSOAS.length?pessoa(PESSOAS[i]):BICHOS[i-PESSOAS.length]}};
})();
