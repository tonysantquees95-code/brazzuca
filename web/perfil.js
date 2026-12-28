// Os três donos do boteco, o grito grande das jogadas, o seu perfil e as abas do menu.
// Tudo é montado com createElement/textContent: o apelido digitado nunca vira HTML.
(()=>{
const $=id=>document.getElementById(id);
const get=(k,d)=>{try{return JSON.parse(localStorage.getItem('bz-'+k))??d}catch(e){return d}};
const put=(k,v)=>{try{localStorage.setItem('bz-'+k,JSON.stringify(v))}catch(e){}};
const el=(tag,props={},filhos=[])=>{const e=document.createElement(tag);Object.assign(e,props);for(const f of filhos)e.append(f);return e};
const desenho=s=>document.importNode(new DOMParser().parseFromString(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" aria-hidden="true">${s}</svg>`,'image/svg+xml').documentElement,true);

/* ---------- os adversários ---------- */
const PERS={
 facil:{n:'Seu Zé',a:'o',nivel:'Fácil',lema:'Joga por prosa. Se distrai fácil.',
  face:'<circle cx="24" cy="24" r="24" fill="#1f9d62"/><circle cx="24" cy="27" r="15" fill="#b9784a"/><path d="M9 18h30l-3 4H12z" fill="#e8d6a8"/><path d="M14 18q1-12 10-12t10 12z" fill="#f4e6bd"/><circle cx="18" cy="26" r="2.2" fill="#2a1c12"/><circle cx="30" cy="26" r="2.2" fill="#2a1c12"/><path d="M14 33q5-4 10 0 5-4 10 0-4 5-10 2-6 3-10-2z" fill="#eee"/>',
  falas:{inicio:['Puxa a cadeira, que hoje eu tô afiado!','Quem perde paga o café, hein!','Vamos ver se aprendeu alguma coisa.'],
   voce:['Eita! Essa foi boa.','Sorte de principiante...','Opa, tava distraído!','Aí você me aperta.'],
   zebom:['Olha o mestre trabalhando!','Essa tava dando sopa.','Aprende com o véio!','Mais um cafezinho pra comemorar!'],
   grito:['Quero ver coragem agora!','Segura essa, vivente!'],
   win:['“Tá bom, o café é por minha conta. Mas quero revanche!”','“Dessa vez você mereceu.”'],
   lose:['“Deixa o dinheiro do café no balcão!”','“Volta amanhã que eu te ensino.”']}},
 medio:{n:'Dona Rosa',a:'a',nivel:'Médio',lema:'Dona do boteco. Atenta e esperta.',
  face:'<circle cx="24" cy="24" r="24" fill="#c2487a"/><circle cx="24" cy="10" r="6" fill="#5a2b18"/><path d="M8 30Q6 11 24 11t16 19q-4 6-6 0H14q-2 6-6 0z" fill="#5a2b18"/><circle cx="24" cy="28" r="13" fill="#d99a6c"/><path d="M11 25q2-11 13-11t13 11q-9-1-13-7-3 6-13 7z" fill="#5a2b18"/><g fill="none" stroke="#2a1c12" stroke-width="1.6"><circle cx="19" cy="28" r="4"/><circle cx="29" cy="28" r="4"/><path d="M23 28h2"/></g><circle cx="19" cy="28" r="1.4" fill="#2a1c12"/><circle cx="29" cy="28" r="1.4" fill="#2a1c12"/><path d="M19 35q5 4 10 0" fill="none" stroke="#a3213f" stroke-width="2.4" stroke-linecap="round"/><circle cx="36" cy="15" r="4.5" fill="#ffd23d"/><circle cx="36" cy="15" r="1.8" fill="#e0662f"/>',
  falas:{inicio:['Senta aí, meu bem. Aqui ninguém me enrola.','Hoje o café é forte e o jogo também.','Vamos ver do que você é capaz.'],
   voce:['Olha só, que jogada bonita!','Hum... essa eu não vi.','Tá aprendendo rápido, hein.'],
   zebom:['Boteco meu, regra minha!','Piscou, perdeu, meu bem.','Essa estava me esperando.'],
   grito:['Vai encarar?','Pensa bem antes de aceitar.'],
   win:['“Parabéns! Hoje o bolo é por conta da casa.”','“Essa você ganhou bonito.”'],
   lose:['“Não fica triste, meu bem. Toma um café.”','“Na minha mesa é difícil, né?”']}},
 dificil:{n:'Seu Joaquim',a:'o',nivel:'Difícil',lema:'Campeão da rua. Não perdoa erro.',
  face:'<circle cx="24" cy="24" r="24" fill="#2b4a86"/><circle cx="24" cy="27" r="14" fill="#c98d63"/><path d="M9 21Q9 6 26 7t15 12q-9-4-17-1t-15 3z" fill="#23202a"/><circle cx="31" cy="8" r="2.5" fill="#23202a"/><path d="M13 23l8 2M35 23l-8 2" stroke="#eee" stroke-width="2.8" stroke-linecap="round"/><circle cx="18" cy="28" r="2" fill="#2a1c12"/><circle cx="30" cy="28" r="2" fill="#2a1c12"/><path d="M24 31q-5 6-14 3 3 8 14 3 11 5 14-3-9 3-14-3z" fill="#f2f2f2"/>',
  falas:{inicio:['Aqui é campeão da rua. Boa sorte, vai precisar.','Não costumo dar revanche.','Concentra, que eu não erro.'],
   voce:['Hum. Nada mal.','Isso foi sorte ou estudo?','Agora fiquei interessado.'],
   zebom:['Calculado três jogadas atrás.','Erro se paga.','Quarenta anos de mesa, rapaz.'],
   grito:['Paga pra ver.','Coragem você tem?'],
   win:['“Respeito. Poucos me ganham.”','“Você jogou como gente grande.”'],
   lose:['“Treina mais e volta.”','“Eu avisei que não errava.”']}}};
let nivel='facil';
const atual=()=>PERS[nivel];
const face=n=>desenho(PERS[n||nivel].face);
function definir(n){nivel=PERS[n]?n:'facil'}
// troca "Seu Zé" pelo nome (e o artigo) do adversário da vez
function traduzir(s){
  const p=atual();if(nivel==='facil'||!/Z[ée]|ZÉ/.test(s))return s;
  const f=p.a==='a',art={o:f?'a':'o',O:f?'A':'O',do:f?'da':'do',Do:f?'Da':'Do',no:f?'na':'no',No:f?'Na':'No',ao:f?'à':'ao'};
  return s.replace(/(^|[^\wÀ-ú])(o|O|do|Do|no|No|ao) Seu Zé/g,(m,a,x)=>a+art[x]+' '+p.n).replace(/Seu Zé/g,p.n).replace(/DO ZÉ/g,(f?'DA ':'DE ')+p.n.toUpperCase());
}
// vale para tudo o que os jogos escrevem na tela; quem mostra os três nomes juntos marca data-nome
function revisar(no){
  if(no.nodeType===3){if(no.parentElement&&!no.parentElement.closest('[data-nome],script,style')){const t=traduzir(no.data);if(t!==no.data)no.data=t}}
  else if(no.nodeType===1&&!no.closest('[data-nome],script,style'))no.childNodes.forEach(revisar);
}
new MutationObserver(l=>{if(nivel==='facil')return;for(const m of l){if(m.type==='characterData')revisar(m.target);else m.addedNodes.forEach(revisar)}})
  .observe(document.body,{childList:true,characterData:true,subtree:true});

/* ---------- o grito grande ---------- */
let caixa=null,sumir=0;
const gritos=[];
function grito(texto,{tom='ouro',sub='',carta=null}={}){
  gritos.push(texto);if(gritos.length>30)gritos.shift();
  if(!caixa){caixa=el('div',{id:'bzgrito'});caixa.setAttribute('aria-hidden','true');document.body.append(caixa)}
  const miolo=el('div',{className:'miolo'});
  if(carta){const c=el('div',{className:'gcarta'},[el('b',{textContent:carta.v})]);c.style.background=carta.cor;miolo.append(c)}
  miolo.append(el('strong',{textContent:texto}));
  if(sub)miolo.append(el('small',{textContent:sub}));
  caixa.replaceChildren(el('i'),miolo);caixa.className='';void caixa.offsetWidth;caixa.className='on '+tom;
  clearTimeout(sumir);sumir=setTimeout(calar,1250);
}
function calar(){if(caixa){caixa.className='';caixa.replaceChildren()}}

/* ---------- perfil e recordes ---------- */
const avatar=i=>desenho(window.BZAV.svg(i));
const ICONES_FOTO={camera:'<path d="M8 16h8l3-5h10l3 5h8v23H8z"/><circle cx="24" cy="27" r="7"/>',lixo:'<path d="M10 14h28M18 14V9h12v5M14 14l2 26h16l2-26"/>'};
// foto do jogador: guardada só neste aparelho, em JPEG pequeno (a leitura confere o formato antes de mostrar)
const FOTO_OK=/^data:image\/jpeg;base64,[A-Za-z0-9+/=]{20,60000}$/;
const imagemFoto=(p,classe)=>{const f=el('img',{src:p.foto,alt:'',draggable:false});if(classe)f.className=classe;return f};
const retrato=p=>p.foto&&FOTO_OK.test(p.foto)?imagemFoto(p):avatar(p.avatar);
function lerFoto(arquivo){return new Promise((ok,erro)=>{
  if(!arquivo||!/^image\//.test(arquivo.type))return erro(new Error('tipo'));
  const url=URL.createObjectURL(arquivo),img=new Image();
  img.onload=()=>{try{const L=144,c=document.createElement('canvas');c.width=c.height=L;const m=Math.min(img.naturalWidth,img.naturalHeight);
    c.getContext('2d').drawImage(img,(img.naturalWidth-m)/2,(img.naturalHeight-m)/2,m,m,0,0,L,L);URL.revokeObjectURL(url);ok(c.toDataURL('image/jpeg',.82))}catch(e){URL.revokeObjectURL(url);erro(e)}};
  img.onerror=()=>{URL.revokeObjectURL(url);erro(new Error('imagem'))};
  img.src=url;
})}
const NOMES={jong:'Duelo Jong',velha:'Jogo da Velha',forca:'Forca',memoria:'Memória',caca:'Caça-palavras',domino:'Dominó',damas:'Damas',viracor:'Vira Cor',truco:'Truco',paciencia:'Paciência',xadrez:'Xadrez',sudoku:'Sudoku',encaixa:'Encaixa Números'};
const vazio=()=>({nome:'',avatar:0,foto:'',jogos:{},adv:{}});
function ler(){
  const p=Object.assign(vazio(),get('perfil',null)||{});
  if(!get('perfil',null)){try{const z=JSON.parse(localStorage.getItem('bj-ze'));if(z)p.adv.facil={v:z.v|0,d:z.d|0,e:0}}catch(e){}}
  return p;
}
const tempo=ms=>{const s=Math.floor(ms/1000);return `${s/60|0}:${String(s%60).padStart(2,'0')}`};
// kind: win, lose ou draw. modo: solo, ze (contra o computador) ou 1x1
function registrar({id,kind,modo='solo',nivel:n,ms=0,dica=false}){
  if(!NOMES[id])return;
  const p=ler(),j=p.jogos[id]||(p.jogos[id]={n:0,v:0,d:0,e:0,melhor:{}});
  const k=kind==='win'?'v':kind==='lose'?'d':'e';
  j.n++;
  if(modo!=='1x1'){
    j[k]++;
    if(modo!=='online'&&kind==='win'&&!dica&&ms>0){const c=PERS[n]?n:'unico';if(!j.melhor[c]||ms<j.melhor[c])j.melhor[c]=Math.round(ms)}
    if(modo==='ze'&&PERS[n]){const a=p.adv[n]||(p.adv[n]={v:0,d:0,e:0});a[k]++}
  }
  put('perfil',p);pintar();
}
const quadro=(rotulo,valor)=>el('div',{className:'stat'},[el('small',{textContent:rotulo}),el('b',{textContent:valor})]);
function pintar(){
  const tela=$('tabPerfil');if(!tela)return;
  const p=ler(),jogos=Object.entries(p.jogos).sort((a,b)=>b[1].n-a[1].n);
  const soma=k=>jogos.reduce((s,[,j])=>s+j[k],0);
  const foto=el('div',{className:'pfoto'},[retrato(p)]);
  const nome=el('input',{id:'pfNome',value:p.nome,maxLength:16,placeholder:'Seu apelido',autocomplete:'off'});
  nome.setAttribute('aria-label','Seu apelido no jogo');
  nome.oninput=()=>{const q=ler();q.nome=nome.value.replace(/\s+/g,' ').slice(0,16);put('perfil',q)};
  const aviso=el('small',{className:'pfaviso',textContent:p.foto?'Sua foto aparece no lugar do avatar.':'Escolha um avatar ou use uma foto sua.'});aviso.setAttribute('role','status');
  const arquivo=el('input',{type:'file',accept:'image/*',hidden:true});
  arquivo.onchange=()=>{const f=arquivo.files&&arquivo.files[0];arquivo.value='';if(!f)return;
    lerFoto(f).then(url=>{const q=ler();q.foto=url;put('perfil',q);pintar()},()=>{aviso.textContent='Não consegui abrir essa imagem. Tente outra foto.'})};
  const btFoto=el('button',{type:'button',className:'pbt'},[desenho(ICONES_FOTO.camera),el('span',{textContent:p.foto?'Trocar foto':'Usar uma foto'})]);
  btFoto.onclick=()=>arquivo.click();
  const botoes=[btFoto];
  if(p.foto){const rm=el('button',{type:'button',className:'pbt sec'},[desenho(ICONES_FOTO.lixo),el('span',{textContent:'Voltar ao avatar'})]);rm.onclick=()=>{const q=ler();q.foto='';put('perfil',q);pintar()};botoes.push(rm)}
  const cores=el('div',{className:'pcores'},Array.from({length:window.BZAV.total},(_,i)=>{const b=el('button',{type:'button'},[avatar(i)]);b.setAttribute('aria-label',window.BZAV.nome(i));b.setAttribute('aria-pressed',!p.foto&&i===p.avatar);b.onclick=()=>{const q=ler();q.avatar=i;q.foto='';put('perfil',q);pintar()};return b}));
  const topo=el('div',{className:'glass pcard'},[el('div',{className:'pid'},[foto,nome]),el('h3',{className:'psub',textContent:'Seu avatar'}),cores,el('div',{className:'pfotos'},[...botoes,arquivo]),aviso,el('div',{className:'stats'},[quadro('Partidas',soma('n')),quadro('Vitórias',soma('v')),quadro('Derrotas',soma('d'))])]);
  const donos=Object.entries(PERS).map(([n,q])=>{const a=p.adv[n]||{v:0,d:0,e:0};
    const c=el('div',{className:'glass dono'},[face(n),el('div',{},[el('b',{textContent:q.n}),el('small',{textContent:q.nivel+' · '+q.lema})]),el('em',{textContent:`${a.v} a ${a.d}`,title:'Suas vitórias a dele'})]);c.dataset.nome='';return c});
  const lista=jogos.length?jogos.map(([id,j],i)=>{
    const rec=['unico','facil','medio','dificil'].filter(n=>j.melhor[n]).map(n=>(PERS[n]?PERS[n].nivel+' ':'')+tempo(j.melhor[n])).join(' · ');
    return el('div',{className:'glass rec'},[el('span',{textContent:i+1+'º'}),el('div',{},[el('b',{textContent:NOMES[id]}),el('small',{textContent:`${j.n} ${j.n===1?'partida':'partidas'} · ${j.v} ${j.v===1?'vitória':'vitórias'}`}),el('small',{textContent:rec?'Vitória mais rápida: '+rec:'Ainda sem recorde de tempo'})])]);
  }):[el('div',{className:'glass rec'},[el('div',{},[el('small',{textContent:'Termine uma partida para ver aqui os seus jogos mais jogados e recordes.'})])])];
  tela.replaceChildren(topo,el('h2',{textContent:'Os donos do boteco'}),...donos,el('h2',{textContent:'Mais jogados e recordes'}),...lista);
}

/* ---------- abas do menu ---------- */
let aba='jogos';
const ICONES={jogos:'<rect x="7" y="9" width="22" height="30" rx="4"/><rect x="21" y="13" width="20" height="28" rx="4"/>',perfil:'<circle cx="24" cy="17" r="8"/><path d="M9 41q2-14 15-14t15 14"/>',ajustes:'<path stroke-linejoin="round" d="M37.9 20.2L43.3 20.9L43.3 27.1L37.9 27.8L36.5 31.1L39.9 35.5L35.5 39.9L31.1 36.5L27.8 37.9L27.1 43.3L20.9 43.3L20.2 37.9L16.9 36.5L12.5 39.9L8.1 35.5L11.5 31.1L10.1 27.8L4.7 27.1L4.7 20.9L10.1 20.2L11.5 16.9L8.1 12.5L12.5 8.1L16.9 11.5L20.2 10.1L20.9 4.7L27.1 4.7L27.8 10.1L31.1 11.5L35.5 8.1L39.9 12.5L36.5 16.9Z"/><circle cx="24" cy="24" r="6"/>'};
function irPara(id){
  aba=id;
  for(const k of Object.keys(ICONES)){$('tab'+k[0].toUpperCase()+k.slice(1)).hidden=k!==id}
  for(const b of document.querySelectorAll('#bzabasmenu button'))b.setAttribute('aria-pressed',b.dataset.aba===id);
  if(id==='perfil')pintar();
  $('menu').scrollTop=0;
}
function montarMenu(){
  const wrap=document.querySelector('#menu .wrap'),placa=wrap.querySelector('.sign');
  const jogos=el('section',{id:'tabJogos'}),perfil=el('section',{id:'tabPerfil'}),ajustes=el('section',{id:'tabAjustes'});
  let destino=jogos;
  for(const no of [...wrap.children]){
    if(no===placa)continue;
    if(no.tagName==='H2'&&no.textContent==='Cenário')destino=ajustes;
    destino.append(no);
  }
  $('record')?.remove();
  wrap.append(jogos,perfil,ajustes);
  const barra=el('nav',{id:'bzabasmenu'},[['jogos','Jogos'],['perfil','Perfil'],['ajustes','Ajustes']].map(([id,t])=>{
    const i=desenho(ICONES[id]);const b=el('button',{type:'button'},[i,el('span',{textContent:t})]);b.dataset.aba=id;b.onclick=()=>irPara(id);return b}));
  $('menu').append(barra);
  irPara('jogos');
}

document.head.append(el('style',{textContent:`
#bzgrito{position:fixed;inset:0;z-index:2200;pointer-events:none;display:none;align-items:center;justify-content:center;overflow:hidden}
#bzgrito.on{display:flex;--g:#ffd23d;--s:#8a4b00;animation:gsai 1.25s forwards}
#bzgrito.vermelho{--g:#ff6a55;--s:#6d0f08}
#bzgrito.azul{--g:#5fd0ff;--s:#0a3f66}
#bzgrito.verde{--g:#5ff09a;--s:#0b5a31}
#bzgrito>i{position:absolute;width:140vmax;height:140vmax;border-radius:50%;background:repeating-conic-gradient(color-mix(in srgb,var(--g) 38%,transparent) 0 8deg,transparent 8deg 20deg);-webkit-mask:radial-gradient(closest-side,#000 8%,transparent 52%);mask:radial-gradient(closest-side,#000 8%,transparent 52%);animation:ggira 1.25s linear}
#bzgrito .miolo{position:relative;display:flex;flex-direction:column;align-items:center;gap:8px;max-width:94%;text-align:center;animation:gentra .45s cubic-bezier(.2,1.8,.4,1)}
#bzgrito strong{font-size:clamp(40px,13vw,96px);line-height:1;font-weight:900;font-style:italic;color:#fff;-webkit-text-stroke:2px var(--s);text-shadow:0 5px 0 var(--s),0 0 28px var(--g),0 10px 24px #000c;overflow-wrap:anywhere}
#bzgrito small{font-size:17px;font-weight:900;color:#fff;background:var(--s);padding:5px 16px;border-radius:99px;box-shadow:0 4px 14px #000a}
.gcarta{width:min(42vw,170px);aspect-ratio:2/3;border-radius:18px;border:7px solid #fff;display:flex;align-items:center;justify-content:center;box-shadow:0 18px 40px #000c;transform:rotate(-8deg);animation:gcarta .5s cubic-bezier(.2,1.5,.4,1)}
.gcarta b{font-size:clamp(46px,15vw,78px);font-weight:900;font-style:italic;color:#fff;text-shadow:0 4px 0 #0008}
@keyframes gentra{from{transform:scale(2.6);opacity:0}}
@keyframes gcarta{from{transform:translateY(70vh) rotate(200deg) scale(.4)}}
@keyframes ggira{to{rotate:50deg}}
@keyframes gsai{80%{opacity:1}100%{opacity:0}}
@media (prefers-reduced-motion:reduce){#bzgrito *{animation:none!important}}
#menu .wrap{padding-bottom:96px}
#tabJogos,#tabPerfil,#tabAjustes{display:flex;flex-direction:column;gap:14px;width:100%}
#menu section[hidden]{display:none}
#bzabasmenu{position:fixed;left:50%;translate:-50% 0;bottom:calc(8px + env(safe-area-inset-bottom));z-index:5;display:flex;gap:8px;width:min(420px,calc(100% - 20px));padding:7px;border-radius:22px;background:#120d0af2;border:1px solid #ffffff30;box-shadow:0 10px 30px #000c}
#bzabasmenu button{flex:1;min-height:50px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;border-radius:16px;font-size:12px;font-weight:800;color:#ffffffb8}
#bzabasmenu button[aria-pressed=true]{background:var(--accent);color:#14100a}
#bzabasmenu svg{width:23px;height:23px;fill:none;stroke:currentColor;stroke-width:3.5;stroke-linecap:round;stroke-linejoin:round}
.pcard{padding:14px;display:flex;flex-direction:column;gap:12px}
.pid{display:flex;align-items:center;gap:12px}
.pfoto svg{width:64px;height:64px;display:block;border-radius:50%;border:3px solid var(--accent)}
#pfNome{flex:1;min-width:0;min-height:46px;border-radius:12px;border:2px solid #ffffff55;background:#0008;color:#fff;padding:8px 12px;font:800 17px system-ui,sans-serif;user-select:text;-webkit-user-select:text}
.pfoto img{width:64px;height:64px;display:block;border-radius:50%;border:3px solid var(--accent);object-fit:cover}
.psub{font-size:12.5px;font-weight:900;letter-spacing:1.5px;text-transform:uppercase;color:#ffffffc4;margin:2px 0 -4px}
.pcores{display:grid;grid-template-columns:repeat(auto-fill,minmax(50px,1fr));gap:10px 8px;justify-items:center}
.pcores button{padding:3px;border-radius:50%;border:3px solid transparent;width:100%;max-width:58px;min-width:0;transition:scale .12s}
.pcores button[aria-pressed=true]{border-color:#fff;box-shadow:0 0 14px var(--accent);scale:1.06}
.pfotos{display:flex;gap:10px;flex-wrap:wrap}
.pbt{flex:1 1 150px;min-height:46px;display:flex;align-items:center;justify-content:center;gap:8px;border-radius:14px;font-weight:900;font-size:14px;color:#14100a;background:linear-gradient(#ffe38a,#f0a818);box-shadow:inset 0 2px 0 #fff8,0 4px 0 #8a5a00}
.pbt.sec{color:#fff;background:#ffffff14;border:2px solid #ffffff55;box-shadow:none}
.pbt svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:3.5;stroke-linecap:round;stroke-linejoin:round;flex:none}
.pbt:active{translate:0 3px}
.pfaviso{color:#ffffffc4;font-size:12.5px}
.pcores svg{width:100%;aspect-ratio:1;display:block}
.dono,.rec{display:flex;align-items:center;gap:12px;padding:10px 12px}
.dono>svg{width:52px;height:52px;flex:none;border-radius:50%}
.dono>div,.rec>div{flex:1;min-width:0}
.dono b,.rec b{display:block;font-size:15.5px}
.dono small,.rec small{display:block;font-size:12px;color:#ffffffc4}
.dono em{font-style:normal;font-weight:900;font-size:15px;color:var(--accent);white-space:nowrap}
.rec span{font-size:19px;font-weight:900;color:var(--accent);width:30px;flex:none}
@media (min-width:700px){#menu .wrap{max-width:900px}#tabJogos{display:grid;grid-template-columns:repeat(4,1fr);align-items:stretch}#tabJogos>h2{grid-column:1/-1}#tabJogos>.hero{grid-column:span 4}#tabJogos>.mini{display:contents}#tabJogos .game{flex-direction:column;justify-content:center;text-align:center;grid-column:auto!important}#tabJogos .game em{margin:2px 0 0}#tabPerfil,#tabAjustes{max-width:620px;margin:0 auto}}
`}));

window.BZP={retrato,PERS,definir,atual,face,traduzir,get nivel(){return nivel},falas:ev=>atual().falas[ev]||PERS.facil.falas[ev],grito,calar,gritos,registrar,ler,pintar,irPara,get aba(){return aba},montarMenu};
})();
