// Brazzuca online: apelido, amigos, convites e mesa em dupla (Velha, Damas e Xadrez).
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
const NOME_JOGO={velha:'Jogo da Velha',damas:'Damas',xadrez:'Xadrez'};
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
#bzolbar .pl small{display:block;font-size:11.5px;color:var(--muted,#c7ae8d);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#bzolbar button{flex:none;min-width:44px;min-height:44px;border-radius:12px;font-weight:900;font-size:18px;color:#4a2a00;background:linear-gradient(#ffe38a,#f0a818);box-shadow:inset 0 1px 0 #fff9,0 3px 0 #8a5a00}
#bzolbar button.txt{font-size:12px;padding:0 10px}
#bzolbar button[hidden]{display:none}
#bzolfala{position:fixed;left:50%;translate:-50% 0;top:calc(70px + env(safe-area-inset-top));z-index:2700;max-width:86%;padding:8px 14px;border-radius:14px;background:linear-gradient(#fffdf4,#f5e3bd);color:#2a1c12;font-weight:800;font-size:14px;box-shadow:0 4px 0 #b9975f,0 8px 18px #0009;pointer-events:none}
#bzolfala[hidden]{display:none}
.bzol-fr{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px}
.bzol-fr button{min-height:52px;padding:6px 8px;border-radius:12px;font-weight:800;font-size:14px;background:#ffffff14;border:2px solid #ffffff44;color:#fff}
@media (prefers-reduced-motion:reduce){.bzol-aguarde i{animation:none}}`;
document.head.append(css);

// ---------------------------------------------------------------- sessão da partida
let ses=null,laco=0,aviso=null;
const jogoLegivel=j=>NOME_JOGO[j]||j;

function novaSessao(jogo,v){
  const s={jogo,codigo:v.codigo,eu:v.eu,versao:0,lances:[],entregues:0,rodada:v.rodada,fim:null,fimAvisado:false,ouvinte:null,aoFim:null,aoNovaRodada:null,
    nomes:v.nomes,primeiro:v.primeiro,placar:v.placar,comecou:v.comecou,revanche:[false,false],frases:[],ultimaFrase:0,semSinal:0,outroOnline:true,
    pendente:false,saiu:[false,false],
    get minhaVez(){return!s.fim&&s.comecou&&(s.primeiro+s.lances.length)%2===s.eu},
    get adversario(){return s.nomes[1-s.eu]||'Adversário'},
    /** registra quem recebe os lances do adversário; os que já chegaram o jogo reproduz por conta própria (s.lances) */
    ouvir(fn){s.ouvinte=fn;s.entregues=s.lances.length},
    enviar,
    /** Damas e Xadrez: diz ao servidor quem ganhou (assento 0 ou 1, ou -1 para empate) */
    relatar:informarFim};
  ses=s;
  receber(v);
  return s;
}

function receber(v){
  if(!ses||v.codigo!==ses.codigo)return;
  if(v.rodada!==ses.rodada){ // revanche aceita pelos dois: começa outra partida
    ses.rodada=v.rodada;ses.lances=[];ses.entregues=0;ses.fim=null;ses.fimAvisado=false;
    Object.assign(ses,{nomes:v.nomes,primeiro:v.primeiro,placar:v.placar,revanche:v.revanche,comecou:v.comecou,versao:v.versao,saiu:v.saiu});
    desenharBarra();
    if(ses.aoNovaRodada)ses.aoNovaRodada();
    return;
  }
  Object.assign(ses,{nomes:v.nomes,primeiro:v.primeiro,placar:v.placar,revanche:v.revanche,comecou:v.comecou,versao:v.versao,saiu:v.saiu||ses.saiu});
  const novos=v.lances.slice(ses.lances.length);
  ses.lances=v.lances.slice();
  for(let i=ses.entregues;i<ses.lances.length;i++){const l=ses.lances[i];ses.entregues=i+1;if(l.s!==ses.eu&&ses.ouvinte)ses.ouvinte(l,i)}
  ses.entregues=ses.lances.length;
  if(v.fim)ses.fim=v.fim;
  const nova=(v.frases||[]).filter(f=>f.n>ses.ultimaFrase);
  if(nova.length){ses.ultimaFrase=nova[nova.length-1].n;const dele=nova.filter(f=>f.s!==ses.eu).pop();if(dele)falar(ses.nomes[dele.s]+': '+(FRASES[dele.i]||''))}
  if(ses.fim&&!ses.fimAvisado){ses.fimAvisado=true;if(ses.aoFim)ses.aoFim(ses.fim)}
  desenharBarra();
  return novos;
}

async function laco1(meu){
  if(!ses||meu!==laco)return;
  const s=ses;
  const r=await pedir(`/mesa/${s.codigo}?v=${s.versao}`);
  if(ses!==s||meu!==laco)return;
  if(r.status===200){
    if(r.d.mudou)receber(r.d);
    s.outroOnline=r.d.outroOnline!==false;
    if(!s.outroOnline){if(!s.semSinal)s.semSinal=Date.now()}else s.semSinal=0;
    desenharBarra();
  }else if(r.status===404){aviso&&aviso('Essa mesa foi encerrada.');larga(false);return}
  setTimeout(()=>laco1(meu),document.hidden?4000:1600);
}
function iniciarLaco(){const meu=++laco;setTimeout(()=>laco1(meu),1200)}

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
  if(r.status===200){receber(r.d);return true}
  falar(r.d.error||'Não consegui enviar a jogada.');
  return false;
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
  if(s&&avisarServidor)pedir(`/mesa/${s.codigo}/sair`,{corpo:{}});
}

// ---------------------------------------------------------------- barra da partida
let barra=null,fala=null,falaTimer=0;
function falar(txt){
  if(!fala){fala=el('div',{id:'bzolfala',hidden:true});fala.setAttribute('role','status');document.body.append(fala)}
  fala.textContent=txt;fala.hidden=false;clearTimeout(falaTimer);falaTimer=setTimeout(()=>{fala.hidden=true},4500);
}
let bNomes,bInfo,bFrases,bDesistir,bSumiu;
function desenharBarra(){
  if(!ses)return;
  if(!barra||!barra.isConnected){
    const palco=document.getElementById('arcStage');if(!palco)return;
    bNomes=el('b');bInfo=el('small');
    bFrases=btn('💬','',()=>abrirFrases(),{ariaLabel:'Frases prontas'});
    bDesistir=btn('🏳','',()=>confirmar('Desistir da partida?','Você perde esta partida. A outra pessoa fica com a vitória.','Desistir',()=>desistir()),{ariaLabel:'Desistir da partida'});
    bSumiu=btn('Encerrar','txt',()=>pedirVitoria(),{hidden:true,ariaLabel:'Encerrar: o adversário sumiu'});
    barra=el('div',{id:'bzolbar'},[el('div',{className:'pl'},[bNomes,bInfo]),bSumiu,bFrases,bDesistir]);
    palco.before(barra);
  }
  const [a,b]=ses.nomes,p=ses.placar;
  bNomes.textContent=`${a} ${p[0]} × ${p[1]} ${b||'…'}`;
  const parte=[`Rodada ${ses.rodada}`];if(p[2])parte.push(`${p[2]} empate${p[2]>1?'s':''}`);
  let linha=parte.join(' · ');
  if(ses.saiu[1-ses.eu])linha=ses.adversario+' saiu da mesa';
  else if(ses.fim&&ses.revanche[ses.eu]&&!ses.revanche[1-ses.eu])linha='Esperando '+ses.adversario+' aceitar a revanche…';
  else if(ses.fim&&ses.revanche[1-ses.eu]&&!ses.revanche[ses.eu])linha=ses.adversario+' quer revanche!';
  else if(!ses.outroOnline)linha=ses.adversario+' está sem sinal…';
  bInfo.textContent=linha;
  bDesistir.hidden=!!ses.fim;
  bSumiu.hidden=!(ses.semSinal&&Date.now()-ses.semSinal>=SUMIU_MS&&!ses.fim);
}
async function desistir(){
  const s=ses;if(!s)return;
  const r=await pedir(`/mesa/${s.codigo}/desistir`,{corpo:{}});
  if(ses===s&&r.status===200)receber(r.d);
}
async function pedirVitoria(){
  const s=ses;if(!s)return;
  const r=await pedir(`/mesa/${s.codigo}/sumiu`,{corpo:{}});
  if(ses===s){if(r.status===200)receber(r.d);else falar(r.d.error||'Ainda não deu.')}
}
async function revanche(){
  const s=ses;if(!s)return;
  const r=await pedir(`/mesa/${s.codigo}/revanche`,{corpo:{}});
  if(ses!==s)return;
  if(r.status===200)receber(r.d);else falar(r.d.error||'Não deu para pedir a revanche.');
  desenharBarra();
}

// ---------------------------------------------------------------- janelinhas (frases e confirmação)
function folha(titulo,corpo){
  const f=el('div',{className:'folha'}),c=el('div',{className:'wood',role:'dialog',ariaLabel:titulo},[el('h2',{textContent:titulo}),...corpo]);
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
  criar.onclick=async()=>{criar.disabled=true;mostrarMsg(m,'');const r=await pedir('/mesa/criar',{corpo:{jogo:jogoDoLobby}});criar.disabled=false;if(!tela)return;
    if(r.status===200)telaEspera(r.d,apelido);else mostrarMsg(m,r.d.error||'Não deu para criar a mesa.')};
  const entrarCom=async codigo=>{mostrarMsg(m,'');const r=await pedir('/mesa/entrar',{corpo:{codigo}});if(!tela)return;
    if(r.status!==200)return mostrarMsg(m,r.d.error||'Não deu para entrar.');
    if(r.d.jogo!==jogoDoLobby)return mostrarMsg(m,'Essa mesa é de outro jogo: '+jogoLegivel(r.d.jogo)+'. Abra esse jogo para entrar.');
    comecar(r.d)};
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
    criar,el('h3',{textContent:'Entrar numa mesa'}),el('label',{textContent:'Código da mesa',htmlFor:'bzolcod'}),cod,entrarB,m,
    el('h3',{textContent:'Convites'}),convites,
    el('div',{className:'bzol-linha'},[btn('Amigos','bzol-bt sec',()=>telaAmigos(apelido,null)),btn('Trocar apelido','bzol-bt sec',()=>telaApelido(true,apelido))]),
    btn('Voltar','bzol-bt sec',voltarLobby));
  pintarConvites();temporizador=setInterval(pintarConvites,5000);
}

function telaEspera(v,apelido){
  clearInterval(temporizador);mesaEspera=v.codigo;
  const m=msgEl(),amigos=el('div',{className:'bzol-lista'});
  const pintarAmigos=async()=>{
    const r=await pedir('/amigos');if(!tela||mesaEspera!==v.codigo||r.status!==200)return;
    amigos.replaceChildren(...(r.d.amigos.length?r.d.amigos.map(a=>{
      const b=btn('Convidar','',async()=>{b.disabled=true;const x=await pedir(`/mesa/${v.codigo}/convidar`,{corpo:{apelido:a.apelido}});mostrarMsg(m,x.status===200?'Convite enviado para '+a.apelido+'.':(x.d.error||'Não deu para convidar.'),x.status===200);b.disabled=false});
      return el('div',{className:'bzol-item'},[el('i',{className:'bzol-pt'+(a.online?' on':'')}),el('b',{textContent:a.apelido}),b]);
    }):[el('div',{className:'bzol-vazio',textContent:'Você ainda não tem amigos aqui. Passe o código para quem vai jogar.'})]));
  };
  trocar(el('h2',{textContent:'Mesa criada'}),el('p',{textContent:'Passe este código para a outra pessoa, ou convide um amigo.'}),el('div',{className:'bzol-cod',textContent:v.codigo}),
    el('div',{className:'bzol-aguarde'},[el('i'),el('span',{textContent:'Esperando o adversário…'})]),
    el('h3',{textContent:'Convidar um amigo'}),amigos,m,
    btn('Cancelar a mesa','bzol-bt perigo',async()=>{clearInterval(temporizador);mesaEspera=null;await pedir(`/mesa/${v.codigo}/sair`,{corpo:{}});if(tela)telaMenu(apelido)}));
  pintarAmigos();
  let n=0;
  temporizador=setInterval(async()=>{
    if(!tela||mesaEspera!==v.codigo)return;
    const r=await pedir(`/mesa/${v.codigo}`);
    if(!tela||mesaEspera!==v.codigo)return;
    if(r.status===404){mesaEspera=null;return telaMenu(apelido)}
    if(r.status===200&&r.d.mudou&&r.d.comecou)comecar(r.d);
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
  trocar(el('h2',{textContent:'Amigos'}),el('label',{textContent:'Pedir amizade pelo apelido',htmlFor:'bzolam'}),campo,pedirB,m,lista,btn('Voltar','bzol-bt sec',()=>telaMenu(apelido)));
  pintar();temporizador=setInterval(pintar,6000);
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
  /** título e texto da tela de fim quando o servidor encerra a partida (desistência, sinal perdido, divergência) */
  descreverFim(f){
    if(!ses)return{kind:'draw',title:'Fim da partida',text:''};
    const venci=f.v===ses.eu,adv=ses.adversario;
    const motivo={desistencia:venci?adv+' desistiu da partida.':'Você desistiu da partida.',
      abandono:venci?adv+' ficou sem sinal e a partida foi encerrada.':'A partida foi encerrada por falta de sinal.',
      divergencia:'Os dois celulares não concordaram no resultado. Vale empate.',velha:'Ninguém fez a trinca.',
      trinca:venci?'Você fez a trinca.':adv+' fez a trinca.',confirmado:''}[f.motivo]||'';
    return{kind:f.v<0?'draw':venci?'win':'lose',title:f.v<0?'Empate!':venci?'Você venceu!':adv+' venceu',text:motivo};
  },
  revanche,
  avisar:falar,
  onAviso:f=>{aviso=f},
};
})();
