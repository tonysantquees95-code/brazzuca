// Conta (Vetorial ID), instalar na tela inicial, atualizar o APK, feedback e botão voltar do Android.
// Tudo é montado com createElement/textContent: nada digitado ou vindo do servidor vira HTML.
(()=>{
const SERVIDOR='https://venus-servidor.tonysantquees95.workers.dev';
const nativo=window.BZApp||null; // só existe dentro do APK
const API=nativo||!location.protocol.startsWith('http')||location.hostname==='127.0.0.1'||location.hostname==='localhost'?SERVIDOR:location.origin;
const ler=k=>{try{return localStorage.getItem(k)||''}catch(e){return''}};
const gravar=(k,v)=>{try{v?localStorage.setItem(k,v):localStorage.removeItem(k)}catch(e){}};
const versao=nativo?'1.'+nativo.versao():'web';
const $=id=>document.getElementById(id);
const el=(tag,props={},filhos=[])=>{const e=document.createElement(tag);Object.assign(e,props);for(const f of filhos)e.append(f);return e};
const abrirFora=url=>{nativo?location.href=url:window.open(url,'_blank','noopener')};

const css=el('style');css.textContent=`
#bzconta{position:fixed;inset:0;z-index:3000;display:flex;overflow:auto;padding:calc(16px + env(safe-area-inset-top)) 16px calc(16px + env(safe-area-inset-bottom));background:radial-gradient(circle at 50% 30%,#4a2a14,#140d09)}
#bzconta[hidden]{display:none}
.bzc{margin:auto;width:100%;max-width:380px;border-radius:22px;padding:18px 16px;background:linear-gradient(#3b2616,#24170e);border:2px solid #a8713f;box-shadow:0 12px 40px #000a}
.bzc h2{font-size:28px;font-weight:900;font-style:italic;color:#ffd24a;text-align:center;text-shadow:0 2px 0 #8a4b00}
.bzc p{overflow-wrap:anywhere;text-align:center;color:#c7ae8d;margin:4px 0 12px;font-size:13.5px}
.bzabas{display:flex;gap:10px;margin-bottom:10px}
.bzabas button{flex:1;min-height:44px;border-radius:13px;border:2px solid #ffffff40;font-weight:800;background:#0004}
.bzabas button[aria-pressed=true]{background:linear-gradient(#ffe38a,#f0a818);color:#4a2a00;border-color:#fff}
.bzc label{display:block;font-size:12px;font-weight:700;color:#e8d3ae;margin:9px 0 3px}
.bzc input{width:100%;min-height:46px;border-radius:12px;border:2px solid #a8713f;background:#fffaf0;color:#2a1c12;padding:8px 12px;font:16px system-ui,sans-serif;user-select:text;-webkit-user-select:text}
.bzc input:focus{outline:3px solid #ffd24a}
.bzbt{display:block;width:100%;min-height:50px;margin-top:14px;border-radius:14px;font-weight:900;font-size:16px;color:#fff;background:linear-gradient(#3fbf78,#14774a);box-shadow:inset 0 2px 0 #fff5,0 4px 0 #09452a}
.bzbt:disabled{opacity:.6}
.bzlinha{display:flex;gap:8px}
.bzlinha input{flex:1;min-width:0}
.bzver{flex:none;min-height:46px;padding:0 14px;border-radius:12px;border:2px solid #a8713f;background:#ffffff14;color:#e8d3ae;font-weight:800}
.bzbt.sec{background:#ffffff14;border:2px solid #ffffff55;box-shadow:none}
.bzlink{display:block;margin:14px auto 0;text-decoration:underline;color:#e8d3ae;font-size:13px}
#bzsecao .bzmsg{color:#ffd24a}
.bzmsg{min-height:18px;margin-top:10px;text-align:center;font-weight:700;color:#ffb4a8;font-size:13.5px;overflow-wrap:anywhere}
#bzbarra{height:12px;border-radius:99px;background:#0007;overflow:hidden;margin-top:12px}
#bzbarra[hidden]{display:none}
#bzbarra i{display:block;height:100%;width:0;background:linear-gradient(90deg,#3fbf78,#ffd24a)}
#bzsecao{display:flex;flex-direction:column;gap:12px;width:100%}
#bzsecao .bzc{max-width:none;margin:0;padding:14px}
#bzsecao .bzbt{margin-top:10px}
#bzinstalar{align-self:flex-end;flex:none;min-height:36px;padding:0 14px;border-radius:99px;font-weight:900;font-size:13px;color:#4a2a00;background:linear-gradient(#ffe38a,#f0a818);box-shadow:0 3px 0 #8a5a00}
#bzinstalar[hidden]{display:none}`;
document.head.append(css);

// ---------------------------------------------------------------- entrada
function aparelho(){
  let id=ler('bz-aparelho');
  if(id.length<8){id='brazzuca-'+Array.from(crypto.getRandomValues(new Uint8Array(12)),b=>b.toString(16).padStart(2,'0')).join('');gravar('bz-aparelho',id)}
  const android=/Android/i.test(navigator.userAgent),ios=/iPhone|iPad|iPod/i.test(navigator.userAgent);
  return{id,plataforma:nativo||android?'android':ios?'ios':'web',nome:nativo||android?'Android':ios?'iPhone':'Navegador'};
}
async function pedir(caminho,{corpo,token,metodo}={}){
  const r=await fetch(API+caminho,{method:metodo||(corpo?'POST':'GET'),headers:{...(corpo?{'content-type':'application/json'}:{}),...(token?{authorization:'Bearer '+token}:{})},body:corpo?JSON.stringify(corpo):undefined});
  return{status:r.status,d:await r.json().catch(()=>({}))};
}
const campo=(rotulo,props)=>{const i=el('input',props);return{caixa:el('div',{},[el('label',{textContent:rotulo,htmlFor:props.id}),i]),i}};

const portao=el('div',{id:'bzconta',hidden:true});
portao.setAttribute('role','dialog');portao.setAttribute('aria-label','Entrar com o Vetorial ID');
let criando=false;
const abaEntrar=el('button',{type:'button',textContent:'Entrar'}),abaCriar=el('button',{type:'button',textContent:'Criar conta'});
const nome=campo('Seu nome',{id:'bzNome',autocomplete:'name',maxLength:80}),
  email=campo('E-mail',{id:'bzEmail',type:'email',autocomplete:'email',required:true,inputMode:'email'}),
  senha=campo('Senha (8 caracteres ou mais)',{id:'bzSenha',type:'password',required:true,placeholder:'Sua senha do Vetorial ID'}),
  pin=campo('Senha de recuperação (6 números)',{id:'bzPin',type:'password',inputMode:'numeric',maxLength:6}),
  pin2=campo('Repita os 6 números',{id:'bzPin2',type:'password',inputMode:'numeric',maxLength:6}),
  perg=campo('Pergunta secreta (escreva a sua)',{id:'bzPerg',maxLength:120,placeholder:'Ex.: nome do meu primeiro cachorro?'}),
  resp=campo('Resposta',{id:'bzResp',type:'password',maxLength:80}),
  resp2=campo('Repita a resposta',{id:'bzResp2',type:'password',maxLength:80});
const verSenha=el('button',{type:'button',className:'bzver',textContent:'Mostrar'});
verSenha.setAttribute('aria-pressed','false');
verSenha.onclick=()=>{const mostrar=senha.i.type==='password';senha.i.type=mostrar?'text':'password';verSenha.textContent=mostrar?'Ocultar':'Mostrar';verSenha.setAttribute('aria-pressed',String(mostrar))};
senha.caixa.append(el('div',{className:'bzlinha'},[senha.i,verSenha]));
const soCriar=[nome,pin,pin2,perg,resp,resp2];
const enviar=el('button',{className:'bzbt',type:'submit'}),msg=el('div',{className:'bzmsg'});
msg.setAttribute('role','status');
const esqueci=el('button',{className:'bzlink',type:'button',textContent:'Esqueci a senha'});
const privacidade=el('button',{className:'bzlink',type:'button',textContent:'Privacidade'});
const form=el('form',{noValidate:true},[nome.caixa,email.caixa,senha.caixa,pin.caixa,pin2.caixa,perg.caixa,resp.caixa,resp2.caixa,enviar,msg]);
portao.append(el('div',{className:'bzc'},[el('h2',{textContent:'BRAZZUCA'}),el('p',{textContent:'Entre com o seu Vetorial ID para jogar. É grátis.'}),el('div',{className:'bzabas'},[abaEntrar,abaCriar]),form,esqueci,privacidade]));
function modo(c){
  criando=c;
  abaEntrar.setAttribute('aria-pressed',!c);abaCriar.setAttribute('aria-pressed',c);
  for(const f of soCriar)f.caixa.hidden=!c;
  esqueci.hidden=c;enviar.textContent=c?'Criar conta e jogar':'Entrar';msg.textContent='';
  senha.i.autocomplete=c?'new-password':'current-password';
  senha.i.type='password';verSenha.textContent='Mostrar';verSenha.setAttribute('aria-pressed','false');
}
abaEntrar.onclick=()=>modo(false);abaCriar.onclick=()=>modo(true);
esqueci.onclick=()=>abrirFora(SERVIDOR+'/id?plataforma=web');
privacidade.onclick=()=>abrirFora(SERVIDOR+'/privacidade.html');
form.onsubmit=async ev=>{
  ev.preventDefault();msg.textContent='';
  const corpo={email:email.i.value.trim(),senha:senha.i.value,app:'brazzuca',origem:'app',dispositivo:aparelho()};
  if(!corpo.email||!corpo.senha){msg.textContent='Preencha o e-mail e a senha.';return}
  if(criando){corpo.nome=nome.i.value.trim();corpo.recuperacao={pin:pin.i.value,pinConfirma:pin2.i.value,pergunta:perg.i.value,resposta:resp.i.value,respostaConfirma:resp2.i.value}}
  enviar.disabled=true;
  try{
    const r=await pedir(criando?'/id/cadastrar':'/id/entrar',{corpo});
    if(r.d.token){gravar('bz-token',r.d.token);gravar('bz-email',r.d.usuario.email);form.reset();mostrar()}
    else msg.textContent=r.d.error||'Não consegui entrar agora. Tente de novo.';
  }catch(e){msg.textContent='Sem internet. Na primeira entrada é preciso estar conectado.'}
  enviar.disabled=false;
};
document.body.append(portao);

// ---------------------------------------------------------------- conta, atualização e ajuda (no fim do menu)
const quem=el('p'),barra=el('div',{id:'bzbarra',hidden:true},[el('i')]),aviso=el('div',{className:'bzmsg'});
aviso.setAttribute('role','status');
const atualizar=el('button',{className:'bzbt',type:'button',textContent:'Atualizar o app',hidden:!nativo});
const feedback=el('button',{className:'bzbt sec',type:'button',textContent:'Enviar feedback / Reportar erro'});
const sair=el('button',{className:'bzbt sec',type:'button',textContent:'Sair da conta'});
const secao=el('div',{id:'bzsecao'},[el('div',{className:'bzc'},[quem,atualizar,barra,aviso,feedback,sair,el('p',{textContent:'Versão '+versao})])]);
$('tabAjustes').append(el('h2',{textContent:'Conta e app'}),secao);
feedback.onclick=()=>abrirFora(`${SERVIDOR}/feedback?app=brazzuca&v=${encodeURIComponent(versao)}&p=${nativo?'android':'web'}`);
sair.onclick=async()=>{
  const t=ler('bz-token');gravar('bz-token','');gravar('bz-email','');mostrar();
  try{await pedir('/id/sair',{token:t,metodo:'POST'})}catch(e){}
};
// verificar → barra de download → a pessoa toca para instalar
let pronto=false;
atualizar.onclick=()=>{
  if(pronto){nativo.instalar();return}
  atualizar.disabled=true;aviso.textContent='Verificando…';nativo.atualizar();
};
window.BZAtualizacao=(estado,pct)=>{
  barra.hidden=estado!=='baixando';barra.firstChild.style.width=pct+'%';atualizar.disabled=estado==='baixando';pronto=estado==='pronto';
  atualizar.textContent=pronto?'Instalar agora':'Atualizar o app';
  aviso.textContent={baixando:`Baixando a nova versão… ${pct}%`,pronto:'Pronto. Toque em Instalar agora.',atual:'Você já está na versão mais nova.',erro:'Não consegui atualizar agora. Confira a internet e tente de novo.',permissao:'Permita instalar deste app, volte e toque em Instalar agora.'}[estado]||'';
  if(estado==='permissao'){pronto=true;atualizar.textContent='Instalar agora'}
};

// ---------------------------------------------------------------- atalho na tela inicial (só na web)
const emTelaCheia=matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
if(!nativo&&!emTelaCheia){
  let pedido=null;
  const botao=el('button',{id:'bzinstalar',type:'button',textContent:'⤓ Instalar'});
  const comoFazer=el('div',{className:'bzmsg'});
  document.querySelector('#menu .wrap').prepend(botao);secao.firstChild.prepend(comoFazer);
  addEventListener('beforeinstallprompt',e=>{e.preventDefault();pedido=e});
  addEventListener('appinstalled',()=>{botao.hidden=true;comoFazer.textContent=''});
  botao.onclick=async()=>{
    if(!pedido)window.BZP.irPara('ajustes');
    if(pedido){pedido.prompt();await pedido.userChoice;pedido=null;return}
    comoFazer.textContent=/iPhone|iPad|iPod/i.test(navigator.userAgent)?'No Safari: toque em Compartilhar e em “Adicionar à Tela de Início”.':'No menu ⋮ do navegador, toque em “Adicionar à tela inicial”.';
    secao.scrollIntoView({behavior:'smooth',block:'center'});
  };
  if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
}

// ---------------------------------------------------------------- voltar do aparelho: anda uma tela; no menu, deixa o Android fechar
window.BZVoltar=()=>{
  if(window.BZMisterio&&window.BZMisterio.aberto)return window.BZMisterio.voltar();
  if(window.BZOnline&&window.BZOnline.lobbyAberto)return window.BZOnline.voltarLobby();
  if(!portao.hidden){if(criando){modo(false);return true}return false}
  if(!$('menu').hidden&&window.BZP.aba!=='jogos'){window.BZP.irPara('jogos');return true}
  if(!$('end').hidden){$('endMenu').click();return true}
  const emJogo=document.body.classList.contains('inarc');
  if(emJogo){$('arcBack').click();return true}
  if($('menu').hidden){$('modal').hidden=true;$('back').click();return true}
  return false;
};

function mostrar(){
  const t=ler('bz-token');
  portao.hidden=!!t;quem.textContent=t?'Conta: '+ler('bz-email'):'';
  if(!t){modo(false);if(window.BZFX)window.BZFX.hush()}
}
// Com internet, confere se a conta ainda vale e renova o acesso; sem internet o jogo continua.
async function conferir(){
  const t=ler('bz-token');if(!t)return;
  try{
    const r=await pedir('/id/eu',{token:t});
    if(r.status===401){gravar('bz-token','');mostrar();return}
    if(r.status===200){const n=await pedir('/id/renovar',{token:t,metodo:'POST'});if(n.d.token&&ler('bz-token')===t)gravar('bz-token',n.d.token)}
  }catch(e){}
}
mostrar();conferir();
})();
