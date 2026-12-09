// Brazzuca online: apelido, amigos, convites, bloqueio, chat escrito e mesa de 2 a 4 pessoas.
// As regras da mesa ficam no servidor (venus-servidor, /brazzuca/online); aqui só desenhamos a sala de espera,
// a barra da partida (placar, frases prontas, desistir) e passamos os lances entre os dois celulares.
// Tudo é montado com createElement/textContent: apelido ou texto vindo do servidor nunca vira HTML.
(()=>{
const SERVIDOR='https://venus-servidor.tonysantquees95.workers.dev';
const nativo=window.BZApp||null;
const API=nativo||!location.protocol.startsWith('http')||location.hostname==='127.0.0.1'||location.hostname==='localhost'?SERVIDOR:location.origin;
const ler=k=>{try{return localStorage.getItem(k)||''}catch(e){return''}};
const el=(tag,props={},filhos=[])=>{const e=document.createElement(tag);Object.assign(e,props);for(const f of filhos)e.append(f);return e};
const btn=(texto,cls,fn,extra={})=>{const b=el('button',{type:'button',textContent:texto,className:cls||'',...extra});if(fn)b.onclick=fn;return b};
const NOME_JOGO={velha:'Jogo da Velha',damas:'Damas',xadrez:'Xadrez',domino:'Dominó',memoria:'Memória',viracor:'Vira Cor',truco:'Truco',jong:'Jong',sudoku:'Sudoku',numeros:'Encaixa Números',caca:'Caça-palavras',paciencia:'Paciência',forca:'Forca'};
// quantas pessoas cada jogo aceita na mesa (o servidor confere de novo, em mesa.js)
const LUGARES={velha:[2],damas:[2],xadrez:[2],domino:[2,4],memoria:[2,3,4],viracor:[2,3,4],truco:[2],jong:[2],sudoku:[2,3,4],numeros:[2,3,4],caca:[2,3,4],paciencia:[2,3,4],forca:[2,3,4]};
// jogos de mesa em que o resultado vale para a dupla (lugares 0 e 2 contra 1 e 3) quando a mesa é de 4
const EM_DUPLA=new Set(['domino']);
// as mesmas 12 frases do servidor (mesa.js); o servidor só guarda o número
const FRASES=['Boa jogada!','Calma que eu penso...','Vamos de novo?','Essa doeu!','Que sorte!','Bora!','Valeu pela partida!','Tá difícil, hein','Cuidado aí','Vai com calma','Gostei!','Já volto, um minuto'];
const SUMIU_MS=90000;

async function pedir(caminho,{corpo,metodo}={}){
  const t=ler('bz-token');
  try{
    const r=await fetch(API+'/brazzuca/online'+caminho,{method:metodo||(corpo?'POST':'GET'),headers:{...(corpo?{'content-type':'application/json'}:{}),...(t?{authorization:'Bearer '+t}:{})},body:corpo?JSON.stringify(corpo):undefined});
    const d=await r.json().catch(()=>({}));
    if(r.status===401)d.error=d.error||'Entre de novo com o seu Vetorial ID.';
    return{status:r.status,d};
  }catch(e){return{status:0,d:{error:'Sem internet. Confira a conexão.'}}}
}

// ---------------------------------------------------------------- estilo (mesmo visual da conta e do menu do app)
const css=el('style');css.textContent=`
#bzol{position:fixed;inset:0;z-index:2800;display:flex;overflow:auto;padding:calc(16px + env(safe-area-inset-top)) 16px calc(16px + env(safe-area-inset-bottom));background:radial-gradient(circle at 50% 30%,#4a2a14,#140d09)}
#bzol[hidden]{display:none}
#bzol *{box-sizing:border-box}
.bzol-c{margin:auto;width:100%;max-width:400px;border-radius:22px;padding:18px 16px;background:linear-gradient(#3b2616,#24170e);border:2px solid #a8713f;box-shadow:0 12px 40px #000a;color:var(--cream,#fbf1dc)}
.bzol-c h2{font-size:26px;font-weight:900;font-style:italic;color:#ffd24a;text-align:center;text-shadow:0 2px 0 #8a4b00}
.bzol-c h3{font-size:12px;letter-spacing:2px;text-transform:uppercase;color:#ffd24a;margin:16px 0 8px}
.bzol-c p{overflow-wrap:anywhere;text-align:center;color:#c7ae8d;margin:4px 0 10px;font-size:13.5px}
.bzol-c label{display:block;font-size:12px;font-weight:700;color:#e8d3ae;margin:9px 0 3px}
.bzol-c input{width:100%;min-height:48px;border-radius:12px;border:2px solid #a8713f;background:#fffaf0;color:#2a1c12;padding:8px 12px;font:16px system-ui,sans-serif;user-select:text;-webkit-user-select:text}
.bzol-c input.cod{text-align:center;letter-spacing:6px;text-transform:uppercase;font-size:22px;font-weight:800}
.bzol-c input:focus{outline:3px solid #ffd24a}
.bzol-bt{display:block;width:100%;min-height:50px;margin-top:12px;border-radius:14px;font-weight:900;font-size:16px;color:#fff;background:linear-gradient(#3fbf78,#14774a);box-shadow:inset 0 2px 0 #fff5,0 4px 0 #09452a}
.bzol-bt.ouro{color:#4a2a00;background:linear-gradient(#ffe38a,#f0a818);box-shadow:inset 0 2px 0 #fff8,0 4px 0 #8a5a00}
.bzol-bt.sec{background:#ffffff14;border:2px solid #ffffff55;box-shadow:none}
.bzol-bt.perigo{background:linear-gradient(#e0574a,#a52a20);box-shadow:inset 0 2px 0 #fff5,0 4px 0 #5c130d}
.bzol-bt:disabled{opacity:.55}
.bzol-bt:active:not(:disabled){translate:0 3px}
.bzol-linha{display:flex;gap:10px}
.bzol-linha>*{flex:1;min-width:0}
.bzol-msg{min-height:20px;margin-top:10px;text-align:center;font-weight:700;color:#ffb4a8;font-size:13.5px;overflow-wrap:anywhere}
.bzol-msg.ok{color:#9ae6b4}
.bzol-cod{font-size:46px;font-weight:900;letter-spacing:10px;text-align:center;color:#ffd24a;text-shadow:0 3px 0 #0009;margin:2px 0 6px;padding-left:10px}
.bzol-lista{display:flex;flex-direction:column;gap:8px}
.bzol-item{display:flex;align-items:center;gap:8px;padding:6px 6px 6px 12px;border-radius:14px;background:#0004;border:1px solid #ffffff2e;min-height:52px}
.bzol-item b{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.bzol-item small{color:#c7ae8d}
.bzol-item button{min-width:84px;min-height:44px;padding:0 12px;border-radius:12px;font-weight:800;font-size:14px;background:linear-gradient(#3fbf78,#14774a);color:#fff;box-shadow:0 3px 0 #09452a}
.bzol-item button.sec{background:#ffffff18;border:2px solid #ffffff44;box-shadow:none}
.bzol-pt{width:10px;height:10px;border-radius:50%;background:#777;flex:none}
.bzol-pt.on{background:#4fe08f;box-shadow:0 0 8px #4fe08f}
.bzol-vazio{text-align:center;color:#c7ae8d;font-size:13.5px;padding:8px}
.bzol-aguarde{display:flex;align-items:center;justify-content:center;gap:10px;margin:10px 0;font-weight:800;color:#e8d3ae}
.bzol-aguarde i{width:14px;height:14px;border-radius:50%;background:#ffd24a;animation:bzolp 1s ease-in-out infinite alternate}
@keyframes bzolp{to{opacity:.3;scale:.6}}
#bzolbar{flex:none;display:flex;align-items:center;gap:8px;padding:6px 8px;border-radius:14px;background:linear-gradient(#24150b,#34200f);border:2px solid #0006;box-shadow:inset 0 2px 5px #0009}
#bzolbar .pl{flex:1;min-width:0;line-height:1.25}
#bzolbar .pl b{display:block;font-size:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#bzolbar.multi .pl b{white-space:normal;font-size:12.5px;line-height:1.2}
#bzolbar .pl small{display:block;font-size:11.5px;color:var(--muted,#c7ae8d);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#bzolbar button{flex:none;min-width:44px;min-height:44px;border-radius:12px;font-weight:900;font-size:18px;color:#4a2a00;background:linear-gradient(#ffe38a,#f0a818);box-shadow:inset 0 1px 0 #fff9,0 3px 0 #8a5a00}
#bzolbar button.txt{font-size:12px;padding:0 10px}
#bzolbar button[hidden]{display:none}
#bzolfala{position:fixed;left:50%;translate:-50% 0;top:calc(70px + env(safe-area-inset-top));z-index:2700;max-width:86%;padding:8px 14px;border-radius:14px;background:linear-gradient(#fffdf4,#f5e3bd);color:#2a1c12;font-weight:800;font-size:14px;box-shadow:0 4px 0 #b9975f,0 8px 18px #0009;pointer-events:none}
#bzolfala[hidden]{display:none}
.bzol-n{display:flex;gap:8px}
.bzol-n button{flex:1;min-height:46px;border-radius:12px;font-weight:900;font-size:16px;color:#fff;background:#ffffff14;border:2px solid #ffffff44}
.bzol-n button[aria-pressed=true]{background:linear-gradient(#ffe38a,#f0a818);color:#4a2a00;border-color:#ffe38a}
.bzol-nomes{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin:8px 0}
.bzol-nomes span{padding:5px 11px;border-radius:99px;background:#0005;border:1px solid #ffffff3a;font-weight:800;font-size:13px;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.bzol-nomes span.vago{opacity:.5;border-style:dashed}
#bzolbar button.nova:after{content:"";position:absolute;right:3px;top:3px;width:10px;height:10px;border-radius:50%;background:#e0574a;border:2px solid #fff}
#bzolbar button{position:relative}
.bzch{max-height:34vh;min-height:90px;overflow:auto;display:flex;flex-direction:column;gap:6px;padding:6px;border-radius:12px;background:#0004;margin:6px 0}
.bzch .m{display:flex;align-items:flex-start;gap:6px;padding:6px 8px;border-radius:10px;background:#ffffff14;overflow-wrap:anywhere;font-size:14px;line-height:1.3}
.bzch .m.eu{background:#3fbf7833;margin-left:18px}
.bzch .m b{flex:none;color:#ffd24a}
.bzch .m span{flex:1;min-width:0;user-select:text;-webkit-user-select:text}
.bzch .m button{flex:none;min-width:36px;min-height:36px;border-radius:10px;background:#0005;color:#ffb4a8;font-size:15px}
.bzch .vazio{color:#c7ae8d;text-align:center;padding:10px;font-size:13px}
.bzchl{display:flex;gap:8px;margin-top:6px}
.bzchl input{flex:1;min-width:0;min-height:48px;border-radius:12px;border:2px solid #a8713f;background:#fffaf0;color:#2a1c12;padding:6px 12px;font:16px system-ui,sans-serif}
.bzchl button{flex:none;min-width:84px;min-height:48px;border-radius:12px;font-weight:900;color:#fff;background:linear-gradient(#3fbf78,#14774a);box-shadow:0 3px 0 #09452a}
.bzol-fr{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px}
.bzol-fr button{min-height:52px;padding:6px 8px;border-radius:12px;font-weight:800;font-size:14px;background:#ffffff14;border:2px solid #ffffff44;color:#fff}
@media (prefers-reduced-motion:reduce){.bzol-aguarde i{animation:none}}`;
document.head.append(css);

// ---------------------------------------------------------------- sessão da partida
let ses=null,laco=0,aviso=null;
const jogoLegivel=j=>NOME_JOGO[j]||j;
const JOGOS_DE_VEZ=new Set(['domino','memoria','viracor','truco','jong']);

/** números sempre iguais nos dois celulares: o jogo gera tudo (embaralhar, sortear) de dentro daqui */
function semeado(semente,fn){
  const orig=Math.random;let a=semente>>>0;
  Math.random=()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296};
  try{return fn()}finally{Math.random=orig}
}

/** o servidor já só aceita apelido com letras, números e _; aqui garantimos de novo antes de qualquer nome chegar à tela */
const limpos=l=>(l||[]).map(n=>String(n).replace(/[^A-Za-z0-9_ ]/g,'').slice(0,16));
function novaSessao(jogo,v){
  const s={jogo,codigo:v.codigo,eu:v.eu,versao:0,lances:[],entregues:0,rodada:v.rodada,fim:null,fimAvisado:false,ouvinte:null,ouvinteTodos:null,aoFim:null,aoNovaRodada:null,
    max:v.max||2,eq:!!v.eq,semente:v.semente>>>0,vez:v.vez,fora:v.fora||[],prog:v.prog||[],
    nomes:limpos(v.nomes),primeiro:v.primeiro,placar:v.placar,comecou:v.comecou,revanche:[],frases:[],ultimaFrase:0,semSinal:{},outroOnline:true,
    chat:[],ultimoChat:0,progUltimo:-1,pendente:false,saiu:[],
    get minhaVez(){return!s.fim&&s.comecou&&(JOGOS_DE_VEZ.has(s.jogo)?s.vez===s.eu:(s.primeiro+s.lances.length)%2===s.eu)},
    get adversario(){return s.nomes[1-s.eu]||'Adversário'},
    /** em mesa de 4 com duplas: 0 = lugares 1 e 3; 1 = lugares 2 e 4 */
    get equipe(){return s.eq?s.eu%2:s.eu},
    get parceiro(){return s.eq?(s.eu+2)%4:-1},
    /** quantas rodadas já foram abertas (cada `r` na lista de lances) */
    get rq(){return s.lances.filter(l=>l.m&&l.m.r!==undefined).length},
    /** jogos de dois: recebe só os lances do adversário (os seus o jogo aplica na hora) */
    ouvir(fn){s.ouvinte=fn;s.ouvinteTodos=null;s.entregues=s.lances.length},
    /** jogos de vez: recebe TODOS os lances, os seus também, uma vez cada e na ordem do servidor (inclui os que já existiam) */
    ouvirTodos(fn){s.ouvinteTodos=fn;s.ouvinte=null;s.entregues=0;entregar()},
    enviar,abrirRodada,
    /** o jogo diz ao servidor quem ganhou (assento, equipe na dupla, -1 empate); na corrida vale quem avisa primeiro */
    relatar:informarFim,
    /** corrida: progresso de 0 a 100 (só avisa quando muda de verdade) */
    progresso(p){p=Math.max(0,Math.min(100,Math.round(p)));if(p<=s.progUltimo||(p<100&&p-s.progUltimo<5&&s.progUltimo>=0))return;s.progUltimo=p;mandarProgresso(p)},
    /** corrida: desisti desta rodada (ex.: forca completa) */
    ficarFora:()=>mandar({x:1})};
  ses=s;
  receber(v);
  return s;
}
const naoMinha=l=>l.s!==ses.eu;
function entregar(){
  if(!ses)return;
  const s=ses;
  for(let i=s.entregues;i<s.lances.length;i++){
    const l=s.lances[i];s.entregues=i+1;
    try{if(s.ouvinteTodos)s.ouvinteTodos(l,i);else if(l.s!==s.eu&&s.ouvinte)s.ouvinte(l,i)}catch(e){console.error('lance online',e)}
    if(ses!==s)return;
  }
  s.entregues=s.lances.length;
}

function receber(v){
  if(!ses||v.codigo!==ses.codigo)return;
  if(v.rodada!==ses.rodada){ // revanche aceita por todos: começa outra partida
    Object.assign(ses,{rodada:v.rodada,lances:[],entregues:0,fim:null,fimAvisado:false,semente:v.semente>>>0,progUltimo:-1,
      nomes:limpos(v.nomes),primeiro:v.primeiro,placar:v.placar,revanche:v.revanche,comecou:v.comecou,versao:v.versao,saiu:v.saiu,vez:v.vez,fora:v.fora||[],prog:v.prog||[]});
    desenharBarra();
    if(ses.aoNovaRodada)ses.aoNovaRodada();
    return;
  }
  Object.assign(ses,{nomes:limpos(v.nomes),primeiro:v.primeiro,placar:v.placar,revanche:v.revanche,comecou:v.comecou,versao:v.versao,saiu:v.saiu||ses.saiu,vez:v.vez,fora:v.fora||ses.fora,prog:v.prog||ses.prog,max:v.max||ses.max,eq:!!v.eq});
  ses.lances=v.lances.slice();
  if(v.fim)ses.fim=v.fim;
  entregar();
  if(ses&&ses.aoProgresso)ses.aoProgresso();
  if(!ses)return;
  const nova=(v.frases||[]).filter(f=>f.n>ses.ultimaFrase);
  if(nova.length){ses.ultimaFrase=nova[nova.length-1].n;const dele=nova.filter(f=>f.s!==ses.eu).pop();if(dele)falar(ses.nomes[dele.s]+': '+(FRASES[dele.i]||''))}
  const antes=ses.ultimoChat;
  ses.chat=(v.chat||[]).slice();
  const msgs=ses.chat.filter(c=>c.n>antes);
  if(msgs.length){
    ses.ultimoChat=msgs[msgs.length-1].n;
    const dele=msgs.filter(c=>c.s!==ses.eu).pop();
    if(dele&&!painelChat){ses.chatNovo=true;falar(ses.nomes[dele.s]+': '+dele.t)}
  }
  if(painelChat)painelChat();
  if(ses.fim&&!ses.fimAvisado){ses.fimAvisado=true;if(ses.aoFim)ses.aoFim(ses.fim)}
  desenharBarra();
}

async function laco1(meu){
  if(!ses||meu!==laco)return;
  const s=ses;
  const r=await pedir(`/mesa/${s.codigo}?v=${s.versao}`);
  if(ses!==s||meu!==laco)return;
  if(r.status===200){
    if(r.d.mudou)receber(r.d);
    if(ses!==s)return;
    const sem=Array.isArray(r.d.semSinal)?r.d.semSinal:(r.d.outroOnline===false?[1-s.eu]:[]);
    const novo={};for(const i of sem)novo[i]=s.semSinal[i]||Date.now();s.semSinal=novo;
    s.outroOnline=!sem.length;
    desenharBarra();
  }else if(r.status===404){aviso&&aviso('Essa mesa foi encerrada.');larga(false);return}
  setTimeout(()=>laco1(meu),document.hidden?4000:1600);
}
function iniciarLaco(){const meu=++laco;setTimeout(()=>laco1(meu),1200)}

async function mandar(m){
  const s=ses;if(!s)return false;
  const r=await pedir(`/mesa/${s.codigo}/jogar`,{corpo:{n:s.lances.length,m}});
  if(ses===s&&r.status===200)receber(r.d);
  return r.status===200;
}
function mandarProgresso(p){mandar({g:p})}

/** manda um lance; devolve true quando o servidor aceitou (e o lance já voltou na lista, para o jogo aplicar) */
async function enviar(m){
  const s=ses;if(!s)return false;
  s.pendente=true;let r;
  for(let t=0;t<5;t++){
    r=await pedir(`/mesa/${s.codigo}/jogar`,{corpo:{n:s.lances.length,m}});
    if(r.status!==0)break;
    await new Promise(f=>setTimeout(f,1500));
  }
  s.pendente=false;
  if(ses!==s)return false;
  if(r.status===200){receber(r.d);return!r.d.atrasada}
  falar(r.d.error||'Não consegui enviar a jogada.');
  return false;
}
/** abre a rodada (os dois aparelhos mandam o mesmo; o servidor fica com o primeiro) e diz quem começa */
async function abrirRodada(nv){
  const s=ses;if(!s)return;
  const r=await pedir(`/mesa/${s.codigo}/jogar`,{corpo:{n:s.lances.length,m:{r:s.rq+1,nv}}});
  if(ses===s&&r.status===200)receber(r.d);
}
async function informarFim(v){
  const s=ses;if(!s||s.fim)return;
  const r=await pedir(`/mesa/${s.codigo}/fim`,{corpo:{v}});
  if(ses===s&&r.status===200)receber(r.d);
}

function larga(avisarServidor=true){
  const s=ses;ses=null;laco++;
  if(barra)barra.remove();barra=null;
  if(fala)fala.hidden=true;
  document.querySelectorAll('.bzolf').forEach(f=>f.remove());painelChat=null;
  if(s&&avisarServidor)pedir(`/mesa/${s.codigo}/sair`,{corpo:{}});
}

// ---------------------------------------------------------------- barra da partida
let barra=null,fala=null,falaTimer=0,painelChat=null;
function falar(txt){
  if(!fala){fala=el('div',{id:'bzolfala',hidden:true});fala.setAttribute('role','status');document.body.append(fala)}
  fala.textContent=txt;fala.hidden=false;clearTimeout(falaTimer);falaTimer=setTimeout(()=>{fala.hidden=true},4500);
}
let bNomes,bInfo,bFrases,bDesistir,bSumiu;
function placarTexto(){
  const p=ses.placar,n=ses.nomes;
  if(ses.eq)return`Sua dupla ${p[ses.equipe]} × ${p[1-ses.equipe]} Dupla rival`;
  if(ses.max>2)return n.map((x,i)=>`${x} ${p[i]}`).join(' · ');
  return`${n[0]} ${p[0]} × ${p[1]} ${n[1]||'…'}`;
}
function desenharBarra(){
  if(!ses)return;
  if(!barra||!barra.isConnected){
    const palco=document.getElementById('arcStage');if(!palco)return;
    bNomes=el('b');bInfo=el('small');
    bFrases=btn('💬','',()=>abrirConversa(),{ariaLabel:'Conversa e frases prontas'});
    bDesistir=btn('🏳','',()=>confirmar('Desistir da partida?',ses&&ses.max>2&&!ses.eq?'Você sai desta partida e os outros continuam.':'Você perde esta partida.'+(ses&&ses.eq?' A outra dupla fica com a vitória.':' A outra pessoa fica com a vitória.'),'Desistir',()=>desistir()),{ariaLabel:'Desistir da partida'});
    bSumiu=btn('Encerrar','txt',()=>pedirVitoria(),{hidden:true,ariaLabel:'Encerrar: alguém sumiu'});
    barra=el('div',{id:'bzolbar'},[el('div',{className:'pl'},[bNomes,bInfo]),bSumiu,bFrases,bDesistir]);
    palco.before(barra);
  }
  const p=ses.placar;
  bNomes.textContent=placarTexto();
  barra.className=ses.max>2?'multi':'';
  const parte=[`Rodada ${ses.rodada}`];const emp=p[p.length-1];if(emp)parte.push(`${emp} empate${emp>1?'s':''}`);
  let linha=parte.join(' · ');
  const saiu=ses.saiu.map((x,i)=>x&&i!==ses.eu?ses.nomes[i]:'').filter(Boolean);
  const sem=Object.keys(ses.semSinal).map(Number).filter(i=>!ses.fora[i]);
  if(saiu.length)linha=saiu.join(', ')+(saiu.length>1?' saíram':' saiu')+' da mesa';
  else if(ses.fim&&ses.revanche[ses.eu]&&ses.revanche.some((x,i)=>!x&&i!==ses.eu))linha='Esperando a revanche…';
  else if(ses.fim&&ses.revanche.some((x,i)=>x&&i!==ses.eu)&&!ses.revanche[ses.eu])linha='Querem revanche!';
  else if(sem.length)linha=sem.map(i=>ses.nomes[i]).join(', ')+' sem sinal…';
  bInfo.textContent=linha;
  bDesistir.hidden=!!ses.fim||!!ses.fora[ses.eu];
  bFrases.classList.toggle('nova',!!ses.chatNovo);
  bSumiu.hidden=!(!ses.fim&&sem.some(i=>Date.now()-ses.semSinal[i]>=SUMIU_MS));
}
async function desistir(){
  const s=ses;if(!s)return;
  const r=await pedir(`/mesa/${s.codigo}/desistir`,{corpo:{}});
  if(ses===s&&r.status===200)receber(r.d);
}
async function pedirVitoria(){
  const s=ses;if(!s)return;
  const alvo=Object.keys(s.semSinal).map(Number).find(i=>Date.now()-s.semSinal[i]>=SUMIU_MS&&!s.fora[i]);
  const r=await pedir(`/mesa/${s.codigo}/sumiu`,{corpo:{alvo:alvo===undefined?-1:alvo}});
  if(ses===s){if(r.status===200)receber(r.d);else falar(r.d.error||'Ainda não deu.')}
}
async function revanche(){
  const s=ses;if(!s)return;
  const r=await pedir(`/mesa/${s.codigo}/revanche`,{corpo:{}});
  if(ses!==s)return;
  if(r.status===200)receber(r.d);else falar(r.d.error||'Não deu para pedir a revanche.');
  desenharBarra();
}

// ---------------------------------------------------------------- janelinhas (conversa, frases e confirmação)
function folha(titulo,corpo){
  const f=el('div',{className:'folha bzolf'}),c=el('div',{className:'wood',role:'dialog',ariaLabel:titulo},[el('h2',{textContent:titulo}),...corpo]);
  f.append(c);document.body.append(f);return f;
}
function abrirFrases(){
  if(!ses)return;
  let f;const grade=el('div',{className:'chips'});grade.style.cssText='display:grid;grid-template-columns:1fr 1fr;gap:8px';
  FRASES.forEach((t,i)=>grade.append(btn(t,'',async()=>{f.remove();const r=await pedir(`/mesa/${ses&&ses.codigo}/frase`,{corpo:{i}});if(r.status===200)receber(r.d)})));
  const no=btn('Voltar','no',()=>f.remove());
  f=folha('Frases prontas',[grade,no]);
}
function confirmar(titulo,texto,rotuloSim,aoSim,aoNao){
  let f;
  const p=el('p',{textContent:texto});p.style.margin='6px 0 10px';
  const sim=btn(rotuloSim,'go',()=>{f.remove();aoSim()}),nao=btn('Ficar','no',()=>{f.remove();aoNao&&aoNao()});
  f=folha(titulo,[p,sim,nao]);
}
/** conversa escrita da mesa: o servidor filtra link, telefone e palavrão; toque no ⚑ para denunciar ou bloquear */
function abrirConversa(){
  if(!ses||painelChat)return;
  ses.chatNovo=false;desenharBarra();
  const lista=el('div',{className:'bzch'}),campo=el('input',{maxLength:120,autocomplete:'off',spellcheck:true,placeholder:'Escreva uma mensagem',ariaLabel:'Mensagem'});
  const m=el('div',{className:'bzol-msg'}),enviarB=btn('Enviar','');
  let f;
  const pintar=()=>{
    if(!ses)return;
    lista.replaceChildren(...(ses.chat.length?ses.chat.map(c=>{
      const eu=c.s===ses.eu,linha=el('div',{className:'m'+(eu?' eu':'')},[el('b',{textContent:eu?'Você':(ses.nomes[c.s]||'?')}),el('span',{textContent:c.t})]);
      if(!eu)linha.append(btn('⚑','',()=>opcoesDaMensagem(c),{ariaLabel:'Denunciar ou bloquear '+(ses.nomes[c.s]||'')}));
      return linha;
    }):[el('div',{className:'vazio',textContent:'Ninguém escreveu ainda.'})]));
    lista.scrollTop=lista.scrollHeight;
  };
  const mandarMsg=async()=>{
    const t=campo.value.trim();if(!t||!ses)return;
    enviarB.disabled=true;m.textContent='';
    const r=await pedir(`/mesa/${ses.codigo}/chat`,{corpo:{t}});
    enviarB.disabled=false;
    if(!ses)return;
    if(r.status===200){campo.value='';receber(r.d)}else m.textContent=r.d.error||'Não deu para enviar.';
    campo.focus();
  };
  enviarB.onclick=mandarMsg;campo.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();mandarMsg()}};
  const fechar=()=>{painelChat=null;f.remove()};
  const linhaCampo=el('div',{className:'bzchl'},[campo,enviarB]);
  const aviso1=el('p',{textContent:'Links, telefones e palavrões não passam. Toque no ⚑ para denunciar ou bloquear.'});aviso1.style.cssText='font-size:12px;margin:2px 0';
  f=folha('Conversa',[aviso1,lista,linhaCampo,m,btn('Frases prontas','',()=>{fechar();abrirFrases()}),btn('Fechar','no',fechar)]);
  painelChat=pintar;pintar();
}
function opcoesDaMensagem(c){
  const nome=ses&&ses.nomes[c.s];if(!nome)return;
  let f;const msg=el('p',{textContent:'“'+c.t+'”'});msg.style.cssText='margin:6px 0 10px;overflow-wrap:anywhere';
  const den=btn('Denunciar mensagem','go',async()=>{f.remove();const r=await pedir(`/mesa/${ses&&ses.codigo}/denunciar`,{corpo:{n:c.n}});falar(r.status===200?'Denúncia enviada. Obrigado!':(r.d.error||'Não deu para denunciar.'))});
  const blo=btn('Bloquear '+nome,'go',()=>{f.remove();confirmar('Bloquear '+nome+'?','Você não vê mais as mensagens, não recebe pedido nem convite e não cai na mesma mesa dessa pessoa.','Bloquear',async()=>{const r=await pedir('/bloquear',{corpo:{apelido:nome}});falar(r.status===200?nome+' foi bloqueado.':(r.d.error||'Não deu para bloquear.'));if(r.status===200&&ses){ses.chat=ses.chat.filter(x=>x.s!==c.s);if(painelChat)painelChat()}})});
  const no=btn('Voltar','no',()=>f.remove());
  f=folha('Mensagem de '+nome,[msg,den,blo,no]);
}

// ---------------------------------------------------------------- sala de espera (apelido, mesa, convites, amigos)
let tela=null,corpo=null,pronto=null,cancelar=null,jogoDoLobby='',temporizador=0,mesaEspera=null;
const msgEl=()=>el('div',{className:'bzol-msg'});
function mostrarMsg(m,texto,ok){m.textContent=texto||'';m.className='bzol-msg'+(ok?' ok':'')}
function abrirTela(){
  if(tela)return;
  corpo=el('div',{className:'bzol-c'});tela=el('div',{id:'bzol'},[corpo]);
  tela.setAttribute('role','dialog');tela.setAttribute('aria-label','Jogar online');document.body.append(tela);
}
function fecharTela(){clearInterval(temporizador);temporizador=0;if(tela)tela.remove();tela=null;corpo=null;mesaEspera=null}
function trocar(...filhos){corpo.replaceChildren(...filhos)}

async function telaInicial(){
  clearInterval(temporizador);mesaEspera=null;
  trocar(el('h2',{textContent:'Online'}),el('p',{textContent:'Carregando…'}));
  const r=await pedir('/perfil');
  if(!tela)return;
  if(r.status!==200){return telaErro(r.d.error||'Não consegui falar com o servidor.')}
  if(!r.d.apelido)return telaApelido(false);
  telaMenu(r.d.apelido);
}
function telaErro(texto){
  trocar(el('h2',{textContent:'Online'}),el('p',{textContent:texto}),btn('Tentar de novo','bzol-bt ouro',telaInicial),btn('Voltar','bzol-bt sec',voltarLobby));
}
function telaApelido(troca,atual=''){
  const campo=el('input',{id:'bzolap',maxLength:16,autocomplete:'off',autocapitalize:'off',spellcheck:false,value:atual,placeholder:'Ex.: Tonico10'});
  const m=msgEl(),ok=btn('Salvar apelido','bzol-bt ouro');
  ok.onclick=async()=>{
    ok.disabled=true;mostrarMsg(m,'');
    const r=await pedir('/perfil',{corpo:{apelido:campo.value.trim()},metodo:'PUT'});
    ok.disabled=false;
    if(!tela)return;
    if(r.status===200)telaMenu(r.d.apelido);else mostrarMsg(m,r.d.error||'Não deu para salvar.');
  };
  trocar(el('h2',{textContent:troca?'Trocar apelido':'Seu apelido'}),el('p',{textContent:'É o nome que os amigos usam para te encontrar e que aparece na mesa. De 3 a 16 letras, números ou _.'}),
    el('label',{textContent:'Apelido',htmlFor:'bzolap'}),campo,ok,m,btn('Voltar','bzol-bt sec',()=>troca?telaInicial():voltarLobby()));
  campo.focus();
}

function telaMenu(apelido){
  clearInterval(temporizador);
  const m=msgEl(),convites=el('div',{className:'bzol-lista'}),cod=el('input',{className:'cod',id:'bzolcod',maxLength:5,autocomplete:'off',autocapitalize:'characters',spellcheck:false,placeholder:'CÓDIGO'});
  const criar=btn('Criar mesa','bzol-bt ouro'),entrarB=btn('Entrar com o código','bzol-bt');
  const opcoes=LUGARES[jogoDoLobby]||[2];let lugares=opcoes[0];
  const seletor=el('div',{className:'bzol-n'}),dica=el('p',{});dica.style.fontSize='12px';
  const pintarLugares=()=>{
    seletor.replaceChildren(...opcoes.map(n=>btn(n+' jogadores','',()=>{lugares=n;pintarLugares()},{ariaPressed:String(n===lugares)})));
    seletor.querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',String(opcoes[i]===lugares)));
    dica.textContent=lugares===4&&EM_DUPLA.has(jogoDoLobby)?'Em duplas: o 1º e o 3º a sentar jogam juntos contra o 2º e o 4º.':lugares>2?'Todos contra todos. A mesa começa quando enche.':'';
  };
  pintarLugares();
  criar.onclick=async()=>{criar.disabled=true;mostrarMsg(m,'');const r=await pedir('/mesa/criar',{corpo:{jogo:jogoDoLobby,lugares}});criar.disabled=false;if(!tela)return;
    if(r.status===200)telaEspera(r.d,apelido,true);else mostrarMsg(m,r.d.error||'Não deu para criar a mesa.')};
  const entrarCom=async codigo=>{mostrarMsg(m,'');const r=await pedir('/mesa/entrar',{corpo:{codigo}});if(!tela)return;
    if(r.status!==200)return mostrarMsg(m,r.d.error||'Não deu para entrar.');
    if(r.d.jogo!==jogoDoLobby){pedir(`/mesa/${r.d.codigo}/sair`,{corpo:{}});return mostrarMsg(m,'Essa mesa é de outro jogo: '+jogoLegivel(r.d.jogo)+'. Abra esse jogo para entrar.')}
    if(r.d.comecou)comecar(r.d);else telaEspera(r.d,apelido,false)};
  entrarB.onclick=()=>entrarCom(cod.value);
  const pintarConvites=async()=>{
    const r=await pedir('/convites');if(!tela||r.status!==200)return;
    const lista=r.d.convites.filter(c=>c.jogo===jogoDoLobby);
    convites.replaceChildren(...(lista.length?lista.map(c=>{
      const dentro=btn('Entrar','',()=>entrarCom(c.codigo)),fora=btn('Recusar','sec',async()=>{await pedir(`/mesa/${c.codigo}/recusar`,{corpo:{}});pintarConvites()});
      return el('div',{className:'bzol-item'},[el('b',{textContent:c.de+' te convidou'}),fora,dentro]);
    }):[el('div',{className:'bzol-vazio',textContent:'Nenhum convite agora.'})]));
  };
  trocar(el('h2',{textContent:'Online · '+jogoLegivel(jogoDoLobby)}),el('p',{textContent:'Seu apelido: '+apelido}),
    ...(opcoes.length>1?[el('h3',{textContent:'Quantas pessoas'}),seletor,dica]:[]),criar,el('h3',{textContent:'Entrar numa mesa'}),el('label',{textContent:'Código da mesa',htmlFor:'bzolcod'}),cod,entrarB,m,
    el('h3',{textContent:'Convites'}),convites,
    el('div',{className:'bzol-linha'},[btn('Amigos','bzol-bt sec',()=>telaAmigos(apelido,null)),btn('Trocar apelido','bzol-bt sec',()=>telaApelido(true,apelido))]),
    btn('Voltar','bzol-bt sec',voltarLobby));
  pintarConvites();temporizador=setInterval(pintarConvites,5000);
}

function telaEspera(v,apelido,anfitriao){
  clearInterval(temporizador);mesaEspera=v.codigo;
  const m=msgEl(),amigos=el('div',{className:'bzol-lista'}),quem=el('div',{className:'bzol-nomes'});
  const max=v.max||2;
  const pintarNomes=nomes=>quem.replaceChildren(...Array.from({length:max},(_,i)=>el('span',{className:nomes[i]?'':'vago',textContent:nomes[i]||'vago'})));
  pintarNomes(v.nomes||[]);
  const pintarAmigos=async()=>{
    if(!anfitriao)return;
    const r=await pedir('/amigos');if(!tela||mesaEspera!==v.codigo||r.status!==200)return;
    amigos.replaceChildren(...(r.d.amigos.length?r.d.amigos.map(a=>{
      const b=btn('Convidar','',async()=>{b.disabled=true;const x=await pedir(`/mesa/${v.codigo}/convidar`,{corpo:{apelido:a.apelido}});mostrarMsg(m,x.status===200?'Convite enviado para '+a.apelido+'.':(x.d.error||'Não deu para convidar.'),x.status===200);b.disabled=false});
      return el('div',{className:'bzol-item'},[el('i',{className:'bzol-pt'+(a.online?' on':'')}),el('b',{textContent:a.apelido}),b]);
    }):[el('div',{className:'bzol-vazio',textContent:'Você ainda não tem amigos aqui. Passe o código para quem vai jogar.'})]));
  };
  trocar(el('h2',{textContent:anfitriao?'Mesa criada':'Você entrou na mesa'}),el('p',{textContent:anfitriao?'Passe este código para quem vai jogar, ou convide um amigo.':'Espere a mesa encher para começar.'}),el('div',{className:'bzol-cod',textContent:v.codigo}),
    quem,el('div',{className:'bzol-aguarde'},[el('i'),el('span',{textContent:max>2?'Esperando todo mundo chegar…':'Esperando o adversário…'})]),
    ...(anfitriao?[el('h3',{textContent:'Convidar um amigo'}),amigos]:[]),m,
    btn(anfitriao?'Cancelar a mesa':'Sair da mesa','bzol-bt perigo',async()=>{clearInterval(temporizador);mesaEspera=null;await pedir(`/mesa/${v.codigo}/sair`,{corpo:{}});if(tela)telaMenu(apelido)}));
  pintarAmigos();
  let n=0;
  temporizador=setInterval(async()=>{
    if(!tela||mesaEspera!==v.codigo)return;
    const r=await pedir(`/mesa/${v.codigo}`);
    if(!tela||mesaEspera!==v.codigo)return;
    if(r.status===404||r.status===403){mesaEspera=null;return telaMenu(apelido)}
    if(r.status===200&&r.d.mudou){pintarNomes(r.d.nomes||[]);if(r.d.comecou)comecar(r.d)}
    if(++n%8===0)pintarAmigos();
  },1600);
}

function telaAmigos(apelido){
  clearInterval(temporizador);
  const m=msgEl(),lista=el('div',{className:'bzol-lista'}),campo=el('input',{id:'bzolam',maxLength:16,autocomplete:'off',autocapitalize:'off',spellcheck:false,placeholder:'Apelido do amigo'});
  const acao=async(rota,ap,textoOk)=>{const r=await pedir('/amigos/'+rota,{corpo:{apelido:ap}});if(!tela)return;
    mostrarMsg(m,r.status===200?(r.d.amigos?'Agora vocês são amigos!':textoOk||''):(r.d.error||'Não deu certo.'),r.status===200);if(r.status===200)pintar()};
  const pintar=async()=>{
    const r=await pedir('/amigos');if(!tela||r.status!==200)return;
    const itens=[];
    if(r.d.recebidos.length){itens.push(el('h3',{textContent:'Pedidos para você'}));for(const a of r.d.recebidos)itens.push(el('div',{className:'bzol-item'},[el('b',{textContent:a.apelido}),btn('Recusar','sec',()=>acao('recusar',a.apelido)),btn('Aceitar','',()=>acao('aceitar',a.apelido))]))}
    itens.push(el('h3',{textContent:'Seus amigos'}));
    if(r.d.amigos.length)for(const a of r.d.amigos)itens.push(el('div',{className:'bzol-item'},[el('i',{className:'bzol-pt'+(a.online?' on':'')}),el('b',{textContent:a.apelido}),btn('Remover','sec',()=>confirmar('Remover amigo?',a.apelido+' sai da sua lista de amigos.','Remover',()=>acao('remover',a.apelido,'Amigo removido.')))]));
    else itens.push(el('div',{className:'bzol-vazio',textContent:'Ninguém ainda. Peça a amizade pelo apelido.'}));
    if(r.d.enviados.length){itens.push(el('h3',{textContent:'Pedidos enviados'}));for(const a of r.d.enviados)itens.push(el('div',{className:'bzol-item'},[el('b',{textContent:a.apelido}),el('small',{textContent:'esperando'})]))}
    lista.replaceChildren(...itens);
  };
  const pedirB=btn('Enviar pedido','bzol-bt ouro',()=>{if(campo.value.trim()){acao('pedir',campo.value.trim(),'Pedido enviado.');campo.value=''}});
  trocar(el('h2',{textContent:'Amigos'}),el('label',{textContent:'Pedir amizade pelo apelido',htmlFor:'bzolam'}),campo,pedirB,m,lista,btn('Bloqueados','bzol-bt sec',()=>telaBloqueios(apelido)),btn('Voltar','bzol-bt sec',()=>telaMenu(apelido)));
  pintar();temporizador=setInterval(pintar,6000);
}

function telaBloqueios(apelido){
  clearInterval(temporizador);
  const m=msgEl(),lista=el('div',{className:'bzol-lista'}),campo=el('input',{id:'bzolbl',maxLength:16,autocomplete:'off',autocapitalize:'off',spellcheck:false,placeholder:'Apelido a bloquear'});
  const pintar=async()=>{
    const r=await pedir('/bloqueados');if(!tela||r.status!==200)return;
    lista.replaceChildren(...(r.d.bloqueados.length?r.d.bloqueados.map(a=>el('div',{className:'bzol-item'},[el('b',{textContent:a.apelido}),btn('Desbloquear','sec',async()=>{const x=await pedir('/desbloquear',{corpo:{apelido:a.apelido}});mostrarMsg(m,x.status===200?a.apelido+' foi desbloqueado.':(x.d.error||'Não deu certo.'),x.status===200);pintar()})])):[el('div',{className:'bzol-vazio',textContent:'Você não bloqueou ninguém.'})]));
  };
  const bloquearB=btn('Bloquear','bzol-bt ouro',async()=>{const ap=campo.value.trim();if(!ap)return;const r=await pedir('/bloquear',{corpo:{apelido:ap}});if(!tela)return;mostrarMsg(m,r.status===200?ap+' foi bloqueado.':(r.d.error||'Não deu certo.'),r.status===200);if(r.status===200){campo.value='';pintar()}});
  trocar(el('h2',{textContent:'Bloqueados'}),el('p',{textContent:'Quem você bloqueia não te manda pedido nem convite, não cai na sua mesa e você não vê o que escreve.'}),
    el('label',{textContent:'Bloquear pelo apelido',htmlFor:'bzolbl'}),campo,bloquearB,m,lista,btn('Voltar','bzol-bt sec',()=>telaAmigos(apelido)));
  pintar();
}

function comecar(v){
  const jogo=v.jogo,cb=pronto;
  fecharTela();
  novaSessao(jogo,v);iniciarLaco();
  if(cb)cb(ses);
}
function voltarLobby(){
  if(!tela)return false;
  const sair=mesaEspera,cb=cancelar;
  if(sair)pedir(`/mesa/${sair}/sair`,{corpo:{}});
  fecharTela();
  if(cb)cb();
  return true;
}

// ---------------------------------------------------------------- o que os jogos usam
window.BZOnline={
  /** mesa ativa deste jogo (ou null). */
  ativa:jogo=>ses&&ses.jogo===jogo?ses:null,
  /** abre a sala de espera; chama aoPronto(sessão) quando a mesa tem os dois jogadores. */
  lobby(jogo,aoPronto,aoCancelar){
    if(ses)larga();
    jogoDoLobby=jogo;pronto=aoPronto;cancelar=aoCancelar;abrirTela();telaInicial();
  },
  get lobbyAberto(){return!!tela},
  voltarLobby,
  /** há uma partida online rolando (sem resultado ainda)? */
  emPartida:()=>!!ses&&!ses.fim,
  get ativaAgora(){return!!ses},
  /** sair da mesa: pergunta antes se a partida ainda não acabou. */
  sair(depois,ficar){
    if(!ses){depois&&depois();return}
    if(ses.fim||!ses.comecou){larga();depois&&depois();return}
    confirmar('Sair da partida?','Se sair agora, você perde esta partida.','Sair',()=>{larga();depois&&depois()},ficar);
  },
  largar:()=>larga(),
  /** título e texto da tela de fim quando o servidor encerra a partida (desistência, sinal perdido, divergência, corrida) */
  descreverFim(f){
    if(!ses)return{kind:'draw',title:'Fim da partida',text:''};
    const venci=f.v>=0&&(ses.eq?f.v===ses.equipe:f.v===ses.eu),adv=ses.adversario,quem=f.v>=0&&!ses.eq?ses.nomes[f.v]||'Alguém':'';
    const motivo={desistencia:venci?(ses.eq?'A outra dupla desistiu da partida.':ses.max>2?'Os outros jogadores saíram.':adv+' desistiu da partida.'):'Você desistiu da partida.',
      abandono:venci?'Alguém ficou sem sinal e a partida foi encerrada.':'A partida foi encerrada por falta de sinal.',
      divergencia:'Os celulares não concordaram no resultado. Vale empate.',velha:'Ninguém fez a trinca.',
      trinca:venci?'Você fez a trinca.':adv+' fez a trinca.',confirmado:'',chegou:venci?'Você terminou primeiro!':quem+' terminou primeiro.',todos:'Ninguém conseguiu.'}[f.motivo]||'';
    const titulo=f.v<0?'Empate!':venci?(ses.eq?'Sua dupla venceu!':'Você venceu!'):ses.eq?'A outra dupla venceu':(ses.max>2?quem:adv)+' venceu';
    return{kind:f.v<0?'draw':venci?'win':'lose',title:titulo,text:motivo};
  },
  revanche,
  semeado,
  lugares:jogo=>LUGARES[jogo]||[2],
  nomeJogo:jogoLegivel,
  avisar:falar,
  onAviso:f=>{aviso=f},
};
})();
