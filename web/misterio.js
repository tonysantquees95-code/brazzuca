// Mistério no Boteco: jogo de detetive para 3 a 6 pessoas, cada uma no seu celular.
// As regras e as cartas ficam no servidor (venus-servidor, /misterio); aqui só desenhamos a mesa e mandamos as jogadas.
// Tudo é montado com createElement/textContent: nome digitado ou texto vindo do servidor nunca vira HTML.
(()=>{
const SERVIDOR='https://venus-servidor.tonysantquees95.workers.dev';
const nativo=window.BZApp||null;
const API=nativo||!location.protocol.startsWith('http')||location.hostname==='127.0.0.1'||location.hostname==='localhost'?SERVIDOR:location.origin;
const ler=k=>{try{return localStorage.getItem(k)||''}catch(e){return''}};
const gravar=(k,v)=>{try{v?localStorage.setItem(k,v):localStorage.removeItem(k)}catch(e){}};
const el=(tag,props={},filhos=[])=>{const e=document.createElement(tag);Object.assign(e,props);for(const f of filhos)e.append(f);return e};
const btn=(texto,cls,fn,extra={})=>{const b=el('button',{type:'button',textContent:texto,className:cls||'',...extra});if(fn)b.onclick=fn;return b};

// ---------------------------------------------------------------- catálogo (igual ao do servidor)
const SUSP=['Seu Zé','Dona Neide','Tião','Marilu','Bira','Zeca'];
const OBJ=['Pé de cabra','Chave falsa','Taco de sinuca','Corda do varal','Chave inglesa','Garrafa de cachaça'];
const SALA=['Balcão','Cozinha','Salão','Mesa de sinuca','Palco','Banheiro','Adega','Calçada','Escritório'];
const ICO_S=['🧔','👩‍🍳','🤵','💃','🎸','🥴'],ICO_O=['🔨','🗝️','🏒','🪢','🔧','🥃'],ICO_A=['🍺','🍳','🪑','🎱','🎤','🚽','🍷','🚦','🗄️'];
const COR=['#d33c32','#8c4bc4','#2377c9','#e0a312','#1c9a5a','#e8559c'];
const nomeC=c=>c<6?SUSP[c]:c<12?OBJ[c-6]:SALA[c-12];
const icoC=c=>c<6?ICO_S[c]:c<12?ICO_O[c-6]:ICO_A[c-12];
const tipoC=c=>c<6?'s':c<12?'o':'a';

const COMO=[
 ['💰','O crime','A féria da noite sumiu do cofre do boteco! No envelope secreto estão 1 suspeito, 1 objeto e 1 sala. Descubra os três antes dos outros.'],
 ['🃏','Suas cartas','No começo você recebe algumas cartas. Elas NÃO estão no envelope: pode riscar do caderno.'],
 ['🚶','1. Ande','Na sua vez, toque numa sala da maquete para ir até lá.'],
 ['🔎','2. Dê um palpite','Escolha um suspeito e um objeto (a sala é onde você está). O próximo jogador que tiver uma dessas cartas mostra UMA só, escondida, só para você.'],
 ['📝','3. Anote','A carta que mostraram aparece grande na tela e já fica riscada no caderno. Se ninguém tiver nenhuma, é uma pista forte!'],
 ['⚖️','4. Acuse ou passe','Tem certeza do envelope? Acuse com suspeito, objeto e sala: acertou, ganhou! Errou, sai da investigação (mas continua mostrando cartas). Sem certeza, passe a vez.'],
 ['💻','Jogando solo','Escolha 2 ou 3 adversários do computador: Seu Zé é distraído, Dona Rosa é esperta e Seu Joaquim não perdoa. No solo, errar a acusação encerra a partida.']
];

// ---------------------------------------------------------------- estilo
const css=el('style');css.textContent=`
#mi{position:fixed;inset:0;z-index:2500;display:flex;flex-direction:column;color:#fff;background:radial-gradient(circle at 50% 0,#4a2d18,#1c110a 70%);padding:env(safe-area-inset-top) 0 env(safe-area-inset-bottom);font-family:inherit;overflow:hidden}
#mi[hidden]{display:none}
#mi *{box-sizing:border-box}
#mi button{font:inherit;color:inherit;cursor:pointer;border:0;background:none}
#mi .mi-topo{display:flex;align-items:center;gap:8px;padding:8px 10px;flex:none}
#mi .mi-topo h1{flex:1;min-width:0;margin:0;font-size:17px;font-style:italic;font-weight:900;color:var(--accent,#ffd24a);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#mi .mi-x{min-width:42px;min-height:42px;padding:0 12px;border-radius:14px;border:2px solid #ffffff44;background:#0005;font-weight:800;font-size:14px}
#mi .mi-corpo{flex:1;min-height:0;overflow:auto;padding:6px 14px 18px;display:flex;flex-direction:column;gap:12px}
#mi .mi-cartao{border-radius:20px;padding:16px;background:linear-gradient(#3b2616,#24170e);border:2px solid #a8713f;box-shadow:0 10px 28px #0009}
#mi .mi-cartao h2{margin:0 0 4px;font-size:26px;font-style:italic;font-weight:900;color:var(--accent,#ffd24a);text-shadow:0 2px 0 #8a4b00}
#mi .mi-cartao p{margin:4px 0 10px;color:#e8d3ae;font-size:14px;line-height:1.4}
#mi label{display:block;font-size:12px;font-weight:800;letter-spacing:.5px;color:#e8d3ae;margin:10px 0 4px}
#mi input{width:100%;min-height:48px;border-radius:13px;border:2px solid #a8713f;background:#fffaf0;color:#2a1c12;padding:8px 12px;font:800 17px system-ui,sans-serif;user-select:text;-webkit-user-select:text}
#mi input.mi-cod{text-align:center;letter-spacing:6px;text-transform:uppercase;font-size:22px}
#mi input:focus{outline:3px solid var(--accent,#ffd24a)}
#mi .mi-bt{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;min-height:52px;margin-top:12px;border-radius:15px;font-weight:900;font-size:16px;color:#fff;background:linear-gradient(#3fbf78,#14774a);box-shadow:inset 0 2px 0 #fff5,0 4px 0 #09452a}
#mi .mi-bt:active{translate:0 3px}
#mi .mi-bt.ouro{color:#4a2a00;background:linear-gradient(#ffe38a,#f0a818);box-shadow:inset 0 2px 0 #fff8,0 4px 0 #8a5a00}
#mi .mi-bt.sec{background:#ffffff14;border:2px solid #ffffff55;box-shadow:none}
#mi .mi-bt.perigo{background:linear-gradient(#e0574a,#a52a20);box-shadow:inset 0 2px 0 #fff5,0 4px 0 #5c130d}
#mi .mi-bt:disabled{opacity:.5;translate:0 0}
#mi .mi-linha{display:flex;gap:10px}
#mi .mi-linha>*{flex:1;min-width:0}
#mi .mi-msg{min-height:20px;margin-top:10px;text-align:center;font-weight:800;font-size:14px;color:#ffb4a8;overflow-wrap:anywhere}
#mi .mi-codigo{font-size:46px;font-weight:900;letter-spacing:10px;text-align:center;color:var(--accent,#ffd24a);text-shadow:0 3px 0 #0009;margin:2px 0 6px;padding-left:10px}
#mi .mi-gente{display:flex;flex-direction:column;gap:8px;margin-top:6px}
#mi .mi-pessoa{display:flex;align-items:center;gap:12px;padding:8px 12px;border-radius:14px;background:#0004;border:1px solid #ffffff2e}
#mi .mi-pessoa b{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#mi .mi-pessoa small{color:#e8d3ae}
#mi .mi-peao{flex:none;width:36px;height:36px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:19px;border:3px solid #fff;box-shadow:0 3px 0 #0007}
#mi .mi-chips{display:flex;gap:6px;overflow-x:auto;padding:2px 10px 6px;flex:none}
#mi .mi-chip{flex:none;display:flex;align-items:center;gap:6px;padding:3px 10px 3px 4px;border-radius:99px;background:#0006;border:2px solid #ffffff33;font-size:12.5px;font-weight:800;white-space:nowrap}
#mi .mi-chip .mi-peao{width:26px;height:26px;font-size:14px;border-width:2px}
#mi .mi-chip.vez{border-color:var(--accent,#ffd24a);box-shadow:0 0 14px var(--accent,#ffd24a)}
#mi .mi-chip.fora{opacity:.45;text-decoration:line-through}
#mi .mi-chip.eu b:after{content:" (você)";font-weight:600;color:#e8d3ae}
#mi .mi-aviso{margin:0 10px;padding:7px 12px;border-radius:14px;background:#0007;border:1px solid #ffffff2e;font-size:13.5px;font-weight:700;text-align:center;flex:none;min-height:36px;display:flex;align-items:center;justify-content:center;overflow-wrap:anywhere}
#mi .mi-aviso.sua{background:linear-gradient(#ffe38a,#f0a818);color:#4a2a00;border-color:#fff;animation:mipulsa 1.4s ease-in-out infinite}
@keyframes mipulsa{50%{box-shadow:0 0 18px var(--accent,#ffd24a)}}
#mi .mi-aviso{flex-direction:column;gap:5px}
#mi .mi-av-txt{display:flex;flex-direction:column;align-items:center;gap:2px}
#mi .mi-av-txt small{font-size:12px;font-weight:600;opacity:.8;line-height:1.25}
#mi .mi-av-passos{display:flex;gap:4px;justify-content:center;flex-wrap:wrap}
#mi .mi-av-p{display:flex;align-items:center;gap:4px;padding:3px 9px 3px 4px;border-radius:99px;background:#0000002a;font-size:12px;font-weight:900;opacity:.6}
#mi .mi-av-p i{font-style:normal;width:22px;height:22px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:#fff8;font-size:13px}
#mi .mi-av-p.agora{opacity:1;background:#4a2a00;color:#ffe38a;box-shadow:0 0 0 2px #fff}
#mi .mi-av-p.feito{opacity:.85}
#mi .mi-av-dica{font-size:13.5px;font-weight:800;line-height:1.3}
#mi .mi-passos{display:flex;flex-direction:column;gap:8px}
#mi .mi-passo{display:flex;gap:12px;align-items:flex-start;padding:10px 12px;border-radius:16px;background:#ffffff0f;border:1px solid #ffffff22}
#mi .mi-passo .mi-ico{flex:none;width:44px;height:44px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:24px;background:linear-gradient(#ffe38a,#f0a818);box-shadow:0 3px 0 #8a5a00}
#mi .mi-passo b{display:block;font-size:15px;color:var(--accent,#ffd24a)}
#mi .mi-passo p{margin:2px 0 0;font-size:13.5px;line-height:1.35;color:#e8d3ae}
#mi .mi-revela{position:absolute;inset:0;z-index:25;background:radial-gradient(circle at 50% 40%,#5a3510ee,#000e 75%);display:flex;align-items:center;justify-content:center;padding:max(14px,env(safe-area-inset-top)) 14px max(14px,env(safe-area-inset-bottom));animation:mirvfundo .25s ease-out}
#mi .mi-rv-caixa{width:100%;max-width:420px;max-height:100%;overflow:auto;display:flex;flex-direction:column;align-items:center;gap:12px;text-align:center}
#mi .mi-revela.guia .mi-rv-caixa{align-items:stretch;text-align:left;padding:16px;border-radius:20px;background:linear-gradient(#3b2616,#24170e);border:2px solid #a8713f}
#mi .mi-rv-titulo{font-size:24px;font-style:italic;font-weight:900;line-height:1.15;color:var(--accent,#ffd24a);text-shadow:0 2px 0 #8a4b00}
#mi .mi-revela.guia .mi-rv-titulo{text-align:center}
#mi .mi-revela p{margin:0;font-size:15.5px;font-weight:700;line-height:1.4;color:#f3e2c2}
#mi .mi-rv-grande{font-size:96px;line-height:1;animation:mirvpula .6s cubic-bezier(.3,1.6,.5,1)}
#mi .mi-rv-gira{position:relative;width:min(58vw,230px);aspect-ratio:2/3;perspective:900px}
#mi .mi-rv-gira>*{position:absolute;inset:0;backface-visibility:hidden;-webkit-backface-visibility:hidden}
#mi .mi-rv-gira .mi-carta{animation:mirvfrente .9s cubic-bezier(.3,1.3,.5,1) both;border-width:6px;box-shadow:0 0 40px #ffd24a99,0 16px 30px #000a}
#mi .mi-rv-gira .mi-carta .mi-ico{font-size:96px}
#mi .mi-rv-gira .mi-carta b{font-size:24px}
#mi .mi-rv-gira .mi-carta small{font-size:13px;top:10px}
#mi .mi-rv-verso{border-radius:14px;border:6px solid #fff;background:repeating-linear-gradient(45deg,#7a1f17 0 10px,#a52a20 10px 20px);display:flex;align-items:center;justify-content:center;font-size:70px;animation:mirvverso .9s cubic-bezier(.3,1.3,.5,1) both}
#mi .mi-rv-mao{width:100%;grid-template-columns:repeat(auto-fit,minmax(96px,1fr))}
#mi .mi-rv-mao .mi-carta{animation:mirvpula .5s cubic-bezier(.3,1.6,.5,1) both}
#mi .mi-rv-mao .mi-carta:nth-child(2){animation-delay:.08s}#mi .mi-rv-mao .mi-carta:nth-child(3){animation-delay:.16s}#mi .mi-rv-mao .mi-carta:nth-child(4){animation-delay:.24s}#mi .mi-rv-mao .mi-carta:nth-child(5){animation-delay:.32s}#mi .mi-rv-mao .mi-carta:nth-child(6){animation-delay:.4s}
#mi .mi-revela .mi-bt{max-width:320px}
#mi .mi-rv-marca{display:flex;align-items:center;gap:8px;font-size:14px;margin:4px 0 0;letter-spacing:0}
#mi .mi-rv-marca input{width:22px;height:22px;accent-color:var(--accent,#ffd24a)}
@keyframes mirvfundo{from{opacity:0}}
@keyframes mirvpula{from{transform:scale(.3);opacity:0}}
@keyframes mirvfrente{0%{transform:rotateY(180deg) scale(.5)}100%{transform:rotateY(0) scale(1)}}
@keyframes mirvverso{0%{transform:rotateY(0) scale(.5)}100%{transform:rotateY(-180deg) scale(1)}}
@media (prefers-reduced-motion:reduce){#mi .mi-revela,#mi .mi-revela *{animation:none!important}#mi .mi-rv-verso{display:none}}
#mi .mi-palco{flex:1;min-height:200px;position:relative;overflow:hidden;perspective:900px;touch-action:none;cursor:grab;user-select:none;-webkit-user-select:none}
#mi .mi-palco.maquete{perspective:none;min-height:240px}
#mi .mi-plano{position:absolute;left:50%;top:50%;width:330px;height:330px;margin:-165px 0 0 -165px;transform-style:preserve-3d;transform:scale(var(--zm,1)) rotateX(var(--rx,55deg)) rotateZ(var(--rz,30deg));transition:transform .08s linear}
#mi .mi-laje{position:absolute;inset:-14px;border-radius:22px;background:linear-gradient(135deg,#6b4423,#3c2412);transform:translateZ(-8px);box-shadow:0 0 0 4px #2a1809,0 30px 40px #000a;border:3px solid #a8713f}
#mi .mi-grade{position:absolute;inset:0;display:grid;grid-template-columns:repeat(3,1fr);gap:6px;transform-style:preserve-3d}
#mi .mi-sala{position:relative;border-radius:12px;background:linear-gradient(160deg,var(--t1,#d9b27a),var(--t2,#a97b45));border:2px solid #fff6;box-shadow:inset 0 0 0 3px #0002;transform-style:preserve-3d;padding:4px;display:flex;flex-direction:column;align-items:center;justify-content:space-between;color:#2a1a0c;overflow:visible}
#mi .mi-sala .mi-ico{font-size:30px;line-height:1;filter:drop-shadow(0 2px 0 #fff6)}
#mi .mi-sala .mi-nome{font-size:10.5px;font-weight:900;letter-spacing:.3px;text-align:center;text-transform:uppercase;line-height:1.05;color:#2a1a0c}
#mi .mi-sala.aqui{outline:4px solid var(--accent,#ffd24a);outline-offset:-2px;box-shadow:0 0 22px var(--accent,#ffd24a)}
#mi .mi-sala.alvo{animation:mialvo 1.2s ease-in-out infinite}
@keyframes mialvo{50%{filter:brightness(1.35)}}
#mi .mi-sala.pick{outline:4px solid #fff}
#mi .mi-pecas{position:absolute;left:0;right:0;top:34%;display:flex;justify-content:center;flex-wrap:nowrap;transform-style:preserve-3d;pointer-events:none}
#mi .mi-peca{position:relative;width:24px;height:44px;margin:0 -4px;transform-origin:50% 100%;transform:translateZ(3px) rotateZ(calc(var(--rz,30deg) * -1)) rotateX(calc(var(--rx,55deg) * -1));transform-style:flat}
#mi .mi-peca i{position:absolute;left:50%;bottom:0;width:24px;height:30px;margin-left:-12px;border-radius:50% 50% 8px 8px/70% 70% 8px 8px;background:radial-gradient(circle at 35% 30%,#fff9,#0000 45%),var(--c);box-shadow:inset -3px -3px 0 #0004,0 3px 3px #0008;border:2px solid #fff}
#mi .mi-peca b{position:absolute;left:50%;top:0;width:19px;height:19px;margin-left:-9.5px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fffb,#0000 50%),var(--c);border:2px solid #fff;font-size:11px;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 0 #0006}
#mi .mi-peca.eu i,#mi .mi-peca.eu b{border-color:var(--accent,#ffd24a)}
#mi .mi-ferr{position:absolute;right:8px;top:8px;display:flex;flex-direction:column;gap:8px;z-index:3}
#mi .mi-ferr button{width:42px;height:42px;border-radius:50%;background:#000a;border:2px solid #ffffff55;font-size:20px;font-weight:900;display:flex;align-items:center;justify-content:center}
#mi .mi-dica{position:absolute;left:10px;bottom:6px;font-size:11.5px;color:#ffffffa8;pointer-events:none}
#mi .mi-acoes{display:flex;gap:8px;padding:8px 10px;flex:none}
#mi .mi-acoes .mi-bt{margin:0;min-height:50px;font-size:14px;padding:0 6px}
#mi .mi-nav{display:flex;gap:6px;padding:6px 8px;flex:none;background:#120d0af2;border-top:1px solid #ffffff22}
#mi .mi-nav button{flex:1;min-height:48px;border-radius:14px;font-size:12px;font-weight:800;color:#ffffffb8;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:0}
#mi .mi-nav button span{font-size:19px;line-height:1.1}
#mi .mi-nav button[aria-pressed=true]{background:var(--accent,#ffd24a);color:#14100a}
#mi .mi-cartas{display:grid;grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:12px}
#mi .mi-carta{position:relative;aspect-ratio:2/3;border-radius:14px;border:4px solid #fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;padding:6px;text-align:center;box-shadow:0 8px 0 #0007,0 12px 20px #0007;color:#fff}
#mi .mi-carta .mi-ico{font-size:40px;line-height:1}
#mi .mi-carta b{font-size:13.5px;line-height:1.1}
#mi .mi-carta small{position:absolute;top:5px;left:0;right:0;font-size:9.5px;font-weight:900;letter-spacing:1px;text-transform:uppercase;opacity:.9}
#mi .t-s{background:linear-gradient(#9a5bd1,#5a2c8a)}#mi .t-o{background:linear-gradient(#ee8a38,#a64e0d)}#mi .t-a{background:linear-gradient(#34b072,#12683f)}
#mi .mi-sub{margin:10px 0 6px;font-size:12.5px;font-weight:900;letter-spacing:1.5px;text-transform:uppercase;color:#ffffffc4}
#mi .mi-cad{display:flex;flex-direction:column;gap:8px}
#mi .mi-lin{display:flex;align-items:center;gap:12px;min-height:50px;padding:6px 12px;border-radius:14px;background:#0005;border:2px solid #ffffff2a;text-align:left;width:100%}
#mi .mi-lin .mi-ico{font-size:24px;flex:none}
#mi .mi-lin b{flex:1;min-width:0}
#mi .mi-lin em{flex:none;font-style:normal;font-weight:900;min-width:78px;text-align:center;padding:5px 10px;border-radius:99px;background:#ffffff1c;font-size:12.5px}
#mi .mi-lin.m1{opacity:.55}#mi .mi-lin.m1 b{text-decoration:line-through}
#mi .mi-lin.m1 em{background:#a52a20}
#mi .mi-lin.m2{border-color:var(--accent,#ffd24a);background:#ffd24a22}
#mi .mi-lin.m2 em{background:var(--accent,#ffd24a);color:#2a1800}
#mi .mi-lin.meu em{background:#14774a}
#mi .mi-lin.vista em{background:#2377c9}
#mi .mi-diario{display:flex;flex-direction:column;gap:6px}
#mi .mi-diario p{margin:0;padding:8px 12px;border-radius:12px;background:#0005;font-size:14px;line-height:1.35;overflow-wrap:anywhere}
#mi .mi-diario p.priv{background:#2377c933;border:1px solid #2377c9;font-weight:800}
#mi .mi-folha{position:absolute;inset:0;z-index:20;background:#000b;display:flex;align-items:flex-end;justify-content:center;padding:14px}
#mi .mi-folha>div{width:100%;max-width:440px;max-height:100%;overflow:auto;border-radius:20px;padding:16px;background:linear-gradient(#3b2616,#24170e);border:2px solid #a8713f;box-shadow:0 14px 40px #000c;display:flex;flex-direction:column;gap:6px}
#mi .mi-folha h2{margin:0;font-size:21px;font-style:italic;font-weight:900;color:var(--accent,#ffd24a)}
#mi .mi-folha p{margin:0 0 4px;color:#e8d3ae;font-size:13.5px}
#mi .mi-opcoes{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:4px}
#mi .mi-op{position:relative;display:flex;align-items:center;gap:8px;min-height:50px;padding:6px 10px;border-radius:14px;background:#0005;border:2px solid #ffffff3a;font-weight:800;font-size:13.5px;text-align:left}
#mi .mi-op .mi-ico{font-size:22px;flex:none}
#mi .mi-op span{display:flex;flex-direction:column;min-width:0}
#mi .mi-op small{font-weight:600;color:#e8d3ae;font-size:11.5px}
#mi .mi-resumo{margin:0 10px;display:flex;flex-direction:column;gap:2px;flex:none;font-size:11.5px;line-height:1.25;color:#e8d3ae;max-height:58px;overflow:hidden}
#mi .mi-resumo[hidden]{display:none}
#mi .mi-resumo p{margin:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#mi .mi-resumo p.priv{color:#9fd0ff;font-weight:800}
#mi .mi-op[aria-pressed=true]{border-color:var(--accent,#ffd24a);background:#ffd24a2e;box-shadow:0 0 14px #ffd24a66}
#mi .mi-op[aria-pressed=true]:after{content:"✓";position:absolute;top:-8px;right:-6px;width:22px;height:22px;border-radius:50%;background:var(--accent,#ffd24a);color:#2a1800;display:flex;align-items:center;justify-content:center;font-size:13px}
#mi .mi-fim{text-align:center}
#mi .mi-fim .mi-cartas{margin:10px 0;grid-template-columns:repeat(3,1fr)}
#mi .mi-toast{position:absolute;left:50%;bottom:calc(76px + env(safe-area-inset-bottom));translate:-50% 0;z-index:30;max-width:90%;padding:10px 16px;border-radius:14px;background:#a52a20;border:2px solid #fff;font-weight:800;font-size:14px;text-align:center}
#mi .mi-toast[hidden]{display:none}
@media (min-width:760px){#mi .mi-corpo{max-width:640px;width:100%;margin:0 auto}#mi .mi-plano{width:420px;height:420px;margin:-210px 0 0 -210px}}
@media (prefers-reduced-motion:reduce){#mi .mi-aviso.sua,#mi .mi-sala.alvo{animation:none}#mi .mi-plano{transition:none}}
`;
document.head.append(css);

// ---------------------------------------------------------------- estado
const raiz=el('div',{id:'mi',hidden:true});
raiz.setAttribute('role','dialog');raiz.setAttribute('aria-label','Mistério no Boteco');
raiz.dataset.nome=''; // o Seu Zé daqui é o suspeito do jogo: o tradutor dos adversários (perfil.js) não pode renomear
document.body.append(raiz);
let S=null;                 // o que o servidor mandou (a mesa vista por mim)
let ses=null;               // {codigo, token}
let aba='mesa';             // mesa | cartas | caderno | diario
let timer=0,aberto=false,ocupado=false,vezAntes=-1;
const CAM0={rx:50,rz:24,zm:1},cam={...CAM0};
let cad={};                 // caderno: carta -> 0 vazio, 1 inocente, 2 suspeito
let palco=null,plano=null,mq=null;  // o tabuleiro 3D (criado uma vez por partida); mq = maquete em WebGL
let semMaquete=false;       // a maquete falhou neste aparelho: fica o tabuleiro simples
let escolhaSala=-1,fimMostrado=false;

const lerSes=()=>{try{const o=JSON.parse(ler('bz-mist-sala'));return o&&o.codigo&&o.token?o:null}catch(e){return null}};
const salvarSes=()=>gravar('bz-mist-sala',ses?JSON.stringify(ses):'');
const meuNome=()=>ler('bz-mist-nome')||((window.BZP&&window.BZP.ler&&window.BZP.ler().nome)||'');

async function api(caminho,corpo){
  const ctl=new AbortController(),t=setTimeout(()=>ctl.abort(),9000);
  try{
    const r=await fetch(API+caminho,{method:corpo?'POST':'GET',signal:ctl.signal,headers:{...(corpo?{'content-type':'application/json'}:{}),...(ses&&ses.token?{authorization:'Bearer '+ses.token}:{})},body:corpo?JSON.stringify(corpo):undefined});
    return{ok:r.ok,status:r.status,d:await r.json().catch(()=>({}))};
  }catch(e){return{ok:false,status:0,d:{error:'Sem conexão com o servidor. Confira a internet.'}}}
  finally{clearTimeout(t)}
}

function toast(txt){
  let t=raiz.querySelector('.mi-toast');
  if(!t){t=el('div',{className:'mi-toast'});t.setAttribute('role','alert');raiz.append(t)}
  t.textContent=txt;t.hidden=false;clearTimeout(t._t);t._t=setTimeout(()=>{t.hidden=true},3600);
}

// ---------------------------------------------------------------- comunicação com a sala
function aceitar(d){
  if(!d||d.versao===undefined)return;
  if(S&&S.codigo===d.codigo&&d.versao<S.versao)return;
  S=d;desenhar();novidades();
  if(S.fase==='jogo'&&S.vez===S.eu&&vezAntes!==S.eu){try{navigator.vibrate&&navigator.vibrate([120,60,120])}catch(e){}}
  vezAntes=S.fase==='jogo'?S.vez:-1;
}
async function atualizar(){
  if(!aberto||!ses||ocupado)return;
  const r=await api(`/misterio/sala/${ses.codigo}?v=${S&&S.codigo===ses.codigo?S.versao:0}`);
  if(!aberto||!ses)return;
  if(r.status===401||r.status===404){esquecer(r.d.error||'Essa sala não existe mais.');return}
  if(r.ok&&r.d.mudou!==false)aceitar(r.d);
}
function ciclo(){
  clearTimeout(timer);
  if(!aberto)return;
  timer=setTimeout(async()=>{await atualizar();ciclo()},document.hidden?6000:1600);
}
async function jogada(acao,corpo,depois){
  if(!ses||ocupado)return;
  ocupado=true;
  const r=await api(`/misterio/sala/${ses.codigo}/${acao}`,corpo||{});
  ocupado=false;
  if(r.ok){if(r.d.saiu){esquecer('');return}aceitar(r.d);if(depois)depois()}
  else toast(r.d.error||'Não deu certo. Tente de novo.');
}
function esquecer(msg){
  ses=null;S=null;salvarSes();vezAntes=-1;esquecerNovidades();soltarPalco();cad={};aba='mesa';fimMostrado=false;
  desenhar();if(msg)setTimeout(()=>toast(msg),50);
}
function entrouNaSala(d){
  ses={codigo:d.codigo,token:d.token};salvarSes();S=null;soltarPalco();fimMostrado=false;
  try{cad=JSON.parse(ler('bz-mist-cad-'+d.codigo))||{}}catch(e){cad={}}
  aceitar(d);
}
function salvarCad(){if(ses)gravar('bz-mist-cad-'+ses.codigo,JSON.stringify(cad))}

// ---------------------------------------------------------------- telas
function limpar(){raiz.replaceChildren()}
function topo(titulo,sair){
  return el('div',{className:'mi-topo'},[btn('‹ Menu','mi-x',sair||fechar,{ariaLabel:'Voltar ao menu'}),el('h1',{textContent:titulo}),btn('?','mi-x',comoJogar,{ariaLabel:'Como jogar'})]);
}
function desenhar(){
  if(!aberto)return;
  if(ses&&!S){telaCarregando();return}
  if(!S||!ses){telaEntrada();return}
  if(S.fase==='sala')telaSala();else telaJogo();
}

function telaCarregando(){
  limpar();
  raiz.append(topo('Mistério no Boteco'),el('div',{className:'mi-corpo'},[el('div',{className:'mi-cartao'},[
    el('h2',{textContent:'Voltando para a mesa…'}),el('p',{textContent:'Procurando a sua sala '+ses.codigo+'. Se a internet estiver fraca, pode demorar um pouco.'}),
    btn('Esquecer essa sala','mi-bt sec',()=>esquecer(''))])]));
}
function telaEntrada(){
  limpar();
  const nome=el('input',{id:'miNome',value:meuNome(),maxLength:16,placeholder:'Seu nome na mesa',autocomplete:'off'});
  const cod=el('input',{id:'miCod',className:'mi-cod',maxLength:5,placeholder:'CÓDIGO',autocomplete:'off',autocapitalize:'characters'});
  nome.setAttribute('aria-label','Seu nome na mesa');cod.setAttribute('aria-label','Código da sala');
  const msg=el('div',{className:'mi-msg'});msg.setAttribute('aria-live','polite');
  const msgS=el('div',{className:'mi-msg'});msgS.setAttribute('aria-live','polite');
  const trava=(b,f,m=msg)=>async()=>{
    const n=nome.value.trim();
    if(!n){m.textContent='Digite seu nome primeiro.';nome.focus();return}
    gravar('bz-mist-nome',n);msg.textContent='';msgS.textContent='';b.disabled=true;
    const antes=b.textContent;b.textContent='Aguarde…';
    await f(n,m);b.disabled=false;b.textContent=antes;
  };
  const criar=btn('Criar sala','mi-bt ouro');
  criar.onclick=trava(criar,async(n,m)=>{const r=await api('/misterio/criar',{nome:n});if(r.ok)entrouNaSala(r.d);else m.textContent=r.d.error||'Não deu para criar a sala.'});
  const entrar=btn('Entrar na sala','mi-bt');
  entrar.onclick=trava(entrar,async(n,m)=>{
    const c=cod.value.trim().toUpperCase();
    if(c.length!==5){m.textContent='O código tem 5 letras ou números.';cod.focus();return}
    const r=await api('/misterio/entrar',{codigo:c,nome:n});
    if(r.ok)entrouNaSala(r.d);else m.textContent=r.d.error||'Não deu para entrar.';
  });
  const c1=el('div',{className:'mi-cartao'},[
    el('h2',{textContent:'Mistério no Boteco'}),
    el('p',{textContent:'A féria da noite sumiu do cofre do Seu Zé! De 3 a 6 pessoas, cada uma no seu celular, descobrem quem pegou, com o quê e onde.'}),
    el('label',{textContent:'SEU NOME',htmlFor:'miNome'}),nome,criar]);
  const c2=el('div',{className:'mi-cartao'},[
    el('h2',{textContent:'Já tem um código?'}),
    el('p',{textContent:'Peça o código de 5 letras para quem criou a sala.'}),
    el('label',{textContent:'CÓDIGO DA SALA',htmlFor:'miCod'}),cod,entrar,msg]);
  // jogar solo: o computador faz os outros detetives
  const escolhidos=new Set(lerAdv());
  const ops=ADV.map(([id,n,nv,ico])=>{
    const b=el('button',{type:'button',className:'mi-op'},[el('span',{className:'mi-ico',textContent:ico}),el('span',{},[el('b',{textContent:n}),el('small',{textContent:nv})])]);
    const pinta=()=>b.setAttribute('aria-pressed',escolhidos.has(id));
    b.onclick=()=>{escolhidos.has(id)?escolhidos.delete(id):escolhidos.add(id);pinta()};pinta();return b});
  const solo=btn('Jogar solo','mi-bt ouro');
  solo.onclick=trava(solo,async(n,m)=>{
    if(escolhidos.size<2){m.textContent='Escolha pelo menos 2 adversários.';return}
    await criarSolo(n,ADV.map(a=>a[0]).filter(i=>escolhidos.has(i)),m);
  },msgS);
  const cs=el('div',{className:'mi-cartao'},[
    el('h2',{textContent:'Jogar solo'}),
    el('p',{textContent:'Sem ninguém por perto? Escolha 2 ou 3 adversários do computador e comece agora, no seu tempo.'}),
    el('div',{className:'mi-opcoes'},ops),solo,msgS]);
  const c3=btn('Como jogar','mi-bt sec',comoJogar);
  raiz.append(topo('Mistério no Boteco'),el('div',{className:'mi-corpo'},[c1,cs,c2,c3]));
}

const ADV=[['facil','Seu Zé','Fácil · distraído','🧔'],['medio','Dona Rosa','Médio · esperta','👩‍🦳'],['dificil','Seu Joaquim','Difícil · não perdoa','👴']];
function lerAdv(){try{const o=JSON.parse(ler('bz-mist-solo'));if(Array.isArray(o)&&o.length>=2&&o.every(i=>ADV.some(a=>a[0]===i)))return o}catch(e){}return['facil','medio']}
async function criarSolo(n,adv,m){
  const r=await api('/misterio/criar',{nome:n,adversarios:adv});
  if(r.ok){gravar('bz-mist-solo',JSON.stringify(adv));entrouNaSala(r.d);return true}
  if(m)m.textContent=r.d.error||'Não deu para começar a partida.';else toast(r.d.error||'Não deu para começar a partida.');
  return false;
}
function pessoa(j,eu){
  return el('div',{className:'mi-pessoa'},[
    el('span',{className:'mi-peao',textContent:ICO_S[j.peca],style:'background:'+COR[j.peca]}),
    el('b',{textContent:j.nome+(j.i===eu?' (você)':'')}),
    el('small',{textContent:j.i===0?'Anfitrião · '+SUSP[j.peca]:SUSP[j.peca]})]);
}
function telaSala(){
  limpar();
  const souDono=S.eu===0,n=S.jogadores.length;
  const compartilhar=async()=>{
    const texto=`Vem jogar Mistério no Boteco comigo! No app Brazzuca, toque em Mistério › Entrar na sala e digite o código ${S.codigo}.`;
    try{if(navigator.share){await navigator.share({text:texto});return}}catch(e){if(e&&e.name==='AbortError')return}
    try{await navigator.clipboard.writeText(texto);toast('Convite copiado!')}catch(e){toast('Código: '+S.codigo)}
  };
  const comeca=btn(n<3?`Faltam ${3-n} para começar`:'Começar a partida','mi-bt ouro',()=>jogada('iniciar'),{disabled:!souDono||n<3});
  if(!souDono)comeca.textContent='Esperando o anfitrião começar…';
  const c=el('div',{className:'mi-cartao'},[
    el('p',{textContent:'Código da sala',style:'text-align:center;margin:0'}),
    el('div',{className:'mi-codigo',textContent:S.codigo}),
    btn('Convidar pelo WhatsApp ou copiar','mi-bt sec',compartilhar),
    el('div',{className:'mi-sub',textContent:`Na mesa (${n} de 6)`}),
    el('div',{className:'mi-gente'},S.jogadores.map(j=>pessoa(j,S.eu))),
    comeca]);
  const sair=btn('Sair da sala','mi-bt sec',()=>jogada('sair'));
  raiz.append(topo('Sala '+S.codigo,fechar),el('div',{className:'mi-corpo'},[c,sair]));
}

// ----- jogo
function telaJogo(){
  const primeira=!raiz.querySelector('.mi-nav');
  if(primeira){limpar();raiz.append(topo('Boteco · '+S.codigo));
    raiz.append(el('div',{className:'mi-chips',id:'miChips'}),el('div',{className:'mi-aviso',id:'miAviso'}),el('div',{className:'mi-resumo',id:'miResumo'}),el('div',{className:'mi-meio',id:'miMeio',style:'flex:1;min-height:0;display:flex;flex-direction:column'}),el('div',{id:'miAcoes'}),
      el('nav',{className:'mi-nav',id:'miNav'},[['mesa','🎲','Mesa'],['cartas','🃏','Cartas'],['caderno','📝','Caderno'],['diario','📜','Diário']].map(([id,i,t])=>{
        const b=el('button',{type:'button'},[el('span',{textContent:i}),document.createTextNode(t)]);b.dataset.aba=id;b.onclick=()=>{aba=id;escolhaSala=-1;desenhar()};return b})));
  }
  // chips dos jogadores
  const chips=raiz.querySelector('#miChips');
  chips.replaceChildren(...S.jogadores.map(j=>{
    const c=el('div',{className:'mi-chip'+(S.fase==='jogo'&&j.i===S.vez?' vez':'')+(j.fora?' fora':'')+(j.i===S.eu?' eu':'')},[el('span',{className:'mi-peao',textContent:ICO_S[j.peca],style:'background:'+COR[j.peca]}),el('b',{textContent:j.nome+(j.bot?' 💻':'')})]);
    c.title=`${SUSP[j.peca]} · ${j.cartas} cartas`;return c}));
  // aviso
  const av=raiz.querySelector('#miAviso'),minha=S.fase==='jogo'&&S.vez===S.eu;
  av.className='mi-aviso'+(minha?' sua':'');
  const eu=S.jogadores[S.eu];
  pintarAviso(av,minha,eu);
  const res=raiz.querySelector('#miResumo');
  res.hidden=!S.solo;
  if(S.solo)res.replaceChildren(...S.log.slice(-3).map(l=>el('p',{className:l.carta!==undefined?'priv':'',textContent:l.t})));
  for(const b of raiz.querySelectorAll('#miNav button'))b.setAttribute('aria-pressed',b.dataset.aba===aba);
  const meio=raiz.querySelector('#miMeio');
  if(aba==='mesa'){
    if(!palco||!meio.contains(palco)){meio.replaceChildren();soltarPalco();montarPalco();meio.append(palco)}
    pintarPalco();
  }else{const rolagem=(meio.querySelector('.mi-corpo')||{}).scrollTop||0;meio.replaceChildren();soltarPalco();
    const corpo=el('div',{className:'mi-corpo'});
    if(aba==='cartas')corpo.append(...painelCartas());else if(aba==='caderno')corpo.append(...painelCaderno());else corpo.append(painelDiario());
    meio.append(corpo);corpo.scrollTop=rolagem;
  }
  acoes();
  if(S.fase==='fim')telaFim();
}

// o aviso mostra a vez como 3 passos (andar, palpite, acusar ou passar) e uma dica do que fazer agora
function pintarAviso(av,minha,eu){
  if(S.fase==='fim'){av.replaceChildren(el('b',{textContent:'Fim de jogo!'}));return}
  if(!minha||eu.fora){
    const ult=[...S.log].reverse().find(l=>l.carta===undefined&&!/^Vez de /.test(l.t));
    av.replaceChildren(el('div',{className:'mi-av-txt'},[el('b',{textContent:eu.fora&&minha?'Você está fora da investigação.':`Vez de ${S.jogadores[S.vez].nome}`}),
      ...(ult?[el('small',{textContent:ult.t})]:[])]));
    return;
  }
  const aqui=S.pecas[eu.peca],noLugar=aqui!==null&&aqui!==undefined;
  const fase=S.palpitou?2:S.moveu?1:0;
  const P=[['🚶','Andar'],['🔎','Palpite'],['⚖️','Acusar ou passar']];
  const dica=fase===0?(noLugar?`Toque numa sala da maquete para andar. Se quiser, fique no ${SALA[aqui]} e já dê o palpite.`:'Toque numa sala da maquete para ir até lá.')
    :fase===1?`Você está no ${SALA[aqui]}. Toque em 🔎 Palpite e escolha um suspeito e um objeto.`
    :'Tem certeza do envelope? Acuse. Se não, passe a vez.';
  av.replaceChildren(el('div',{className:'mi-av-passos'},P.map(([i,t],k)=>el('span',{className:'mi-av-p'+(k<fase?' feito':k===fase?' agora':'')},[el('i',{textContent:k<fase?'✓':i}),document.createTextNode(t)]))),
    el('div',{className:'mi-av-dica',textContent:dica}));
}

// ----- novidades: a carta que mostraram para você (grande, virando), o "ninguém tinha", as suas cartas no começo e o guia
let fila=[],mostrando=null;
function novidades(){
  if(!S||!ses||S.fase==='sala')return;
  const chave='bz-mist-n-'+S.codigo,maxN=S.log.reduce((m,l)=>Math.max(m,l.n||0),0),visto=ler(chave);
  if(S.fase==='jogo'&&!ler('bz-mist-guia-ok')&&!ler('bz-mist-guia-'+S.codigo)){gravar('bz-mist-guia-'+S.codigo,'1');fila.push({tipo:'guia'})}
  if(S.fase==='jogo'&&S.minhaMao&&S.minhaMao.length&&!ler('bz-mist-mao-'+S.codigo)){gravar('bz-mist-mao-'+S.codigo,'1');fila.push({tipo:'mao'})}
  if(visto){
    const ate=+visto,eu=S.jogadores[S.eu];
    S.log.forEach((l,k)=>{
      if(!(l.n>ate))return;
      if(l.carta!==undefined)fila.push({tipo:'carta',carta:l.carta,de:l.t.split(' mostrou a você')[0]});
      else if(/^Ninguém tinha/.test(l.t)){const pal=S.log.slice(0,k).reverse().find(x=>/ palpitou: /.test(x.t));if(pal&&pal.t.startsWith(eu.nome+' palpitou: '))fila.push({tipo:'ninguem'})}
    });
  }
  gravar(chave,String(maxN));
  if(mostrando&&!raiz.contains(mostrando))raiz.append(mostrando);
  if(!mostrando)proximo();
}
function proximo(){
  if(mostrando){mostrando.remove();mostrando=null}
  const it=fila.shift();if(!it||!aberto||!S)return;
  let conteudo,botoes;
  const fim=()=>proximo();
  if(it.tipo==='carta'){
    try{navigator.vibrate&&navigator.vibrate(80)}catch(e){}
    conteudo=[el('div',{className:'mi-rv-titulo',textContent:`${it.de} mostrou uma carta para você!`}),
      el('div',{className:'mi-rv-gira'},[el('div',{className:'mi-rv-verso'},[el('span',{textContent:'❓'})]),cartaEl(it.carta)]),
      el('p',{textContent:`${nomeC(it.carta)} NÃO está no envelope. Já risquei no seu caderno.`})];
    botoes=[btn('Entendi','mi-bt ouro',fim)];
  }else if(it.tipo==='ninguem'){
    conteudo=[el('div',{className:'mi-rv-grande',textContent:'🤫'}),el('div',{className:'mi-rv-titulo',textContent:'Ninguém tinha nenhuma das três!'}),
      el('p',{textContent:'Se essas cartas também não estão na sua mão, elas podem estar no envelope. É uma pista forte para acusar.'})];
    botoes=[btn('Boa pista!','mi-bt ouro',fim)];
  }else if(it.tipo==='mao'){
    conteudo=[el('div',{className:'mi-rv-titulo',textContent:'Estas são as suas cartas'}),el('div',{className:'mi-cartas mi-rv-mao'},S.minhaMao.map(cartaEl)),
      el('p',{textContent:'Só você vê. Elas NÃO estão no envelope, e já estão riscadas no seu caderno. Você pode vê-las de novo na aba Cartas.'})];
    botoes=[btn('Começar a investigar','mi-bt ouro',fim)];
  }else{
    const marca=el('input',{type:'checkbox',id:'miGuiaOk'});
    conteudo=[el('div',{className:'mi-rv-titulo',textContent:'Como jogar'}),passosComo(),el('label',{className:'mi-rv-marca'},[marca,document.createTextNode('Não mostrar de novo')])];
    botoes=[btn('Entendi','mi-bt ouro',()=>{if(marca.checked)gravar('bz-mist-guia-ok','1');fim()})];
  }
  mostrando=el('div',{className:'mi-revela'+(it.tipo==='guia'?' guia':'')},[el('div',{className:'mi-rv-caixa'},[...conteudo,...botoes])]);
  mostrando.setAttribute('role','dialog');mostrando.setAttribute('aria-label',it.tipo==='carta'?'Carta mostrada para você':'Aviso');
  raiz.append(mostrando);
  const b=mostrando.querySelector('.mi-bt');if(b)setTimeout(()=>b.focus(),60);
}

function acoes(){
  const caixa=raiz.querySelector('#miAcoes');
  const minha=S.fase==='jogo'&&S.vez===S.eu&&!S.jogadores[S.eu].fora;
  if(!minha||aba!=='mesa'){caixa.replaceChildren();return}
  const aqui=S.pecas[S.jogadores[S.eu].peca];
  const p=btn('🔎 Palpite','mi-bt',folhaPalpite,{disabled:S.palpitou||aqui===null||aqui===undefined});
  const a=btn('⚖️ Acusar','mi-bt perigo',folhaAcusacao);
  const v=btn('⏭ Passar','mi-bt sec',()=>jogada('passar'));
  caixa.className='mi-acoes';caixa.replaceChildren(p,a,v);
}

// ----- tabuleiro 3D
const PAL=[['#e6c28a','#b98a4f'],['#f0d9a8','#c9a265'],['#d9a27a','#a8683f'],['#8fc29a','#4f8a62'],['#e8a0b4','#b8607a'],['#a9c8e8','#6a8fb8'],['#c9a0e0','#8a5ab0'],['#bfc8cf','#7f8a93'],['#e6d17a','#b09a2f']];
function esquecerNovidades(){fila=[];if(mostrando){mostrando.remove();mostrando=null}}
function soltarPalco(){if(mq){try{mq.destruir()}catch(e){}mq=null}palco=null;plano=null}
function montarPalco(){
  palco=el('div',{className:'mi-palco'});
  const ferr=el('div',{className:'mi-ferr'},[
    btn('+','',()=>zoom(1.2),{ariaLabel:'Aproximar'}),btn('−','',()=>zoom(1/1.2),{ariaLabel:'Afastar'}),
    btn('↻','',()=>{cam.rz=(Math.round(cam.rz/90)*90+90)%360;aplicarCam()},{ariaLabel:'Girar o tabuleiro'}),
    btn('⟲','',()=>{Object.assign(cam,CAM0);aplicarCam()},{ariaLabel:'Voltar a vista'})]);
  const dica=el('div',{className:'mi-dica',textContent:'Arraste para girar · pince para aproximar'});
  // maquete realista em WebGL; sem WebGL (ou se ela falhar) fica o tabuleiro simples de antes
  if(!semMaquete&&window.BZMaquete&&window.BZMaquete.suportado()){
    palco.classList.add('maquete');
    try{mq=window.BZMaquete.criar(palco,{salas:SALA,icones:ICO_A,cores:COR,
      aoTocar:i=>{if(!arrastou)tocouSala(i)},
      aoPerder:()=>{semMaquete=true;if(aberto&&S&&aba==='mesa'){soltarPalco();desenhar()}}})}catch(e){mq=null}
    if(mq){palco.append(ferr,dica);ligarGestos();aplicarCam();return}
    semMaquete=true;palco.classList.remove('maquete');palco.replaceChildren();
  }
  plano=el('div',{className:'mi-plano'});
  const grade=el('div',{className:'mi-grade'});
  SALA.forEach((nome,i)=>{
    const s=el('div',{className:'mi-sala'},[el('span',{className:'mi-ico',textContent:ICO_A[i]}),el('span',{className:'mi-pecas'}),el('span',{className:'mi-nome',textContent:nome})]);
    s.style.setProperty('--t1',PAL[i][0]);s.style.setProperty('--t2',PAL[i][1]);s.dataset.sala=i;s.setAttribute('aria-label',nome);s.setAttribute('role','button');s.tabIndex=0;
    s.onclick=()=>{if(arrastou)return;tocouSala(i)};s.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();tocouSala(i)}};
    grade.append(s);
  });
  plano.append(el('div',{className:'mi-laje'}),grade);
  palco.append(plano,ferr,dica);
  ligarGestos();aplicarCam();
}
function aplicarCam(){
  if(mq){mq.camera(cam);return}
  if(!plano)return;
  const larg=palco.clientWidth||360,alt=palco.clientHeight||360,r=cam.rz*Math.PI/180,ext=(plano.offsetWidth||330)*(Math.abs(Math.cos(r))+Math.abs(Math.sin(r)))+40,base=Math.max(.4,Math.min(1.6,Math.min(larg/(ext*1.08),alt/(ext*Math.sin(cam.rx*Math.PI/180)+70))));
  plano.style.setProperty('--rx',cam.rx+'deg');plano.style.setProperty('--rz',cam.rz+'deg');plano.style.setProperty('--zm',(base*cam.zm).toFixed(3));
}
const zoom=f=>{cam.zm=Math.max(.6,Math.min(2,cam.zm*f));aplicarCam()};
let arrastou=false;
function ligarGestos(){
  const pts=new Map();let ult=null,dist0=0,zm0=1;
  palco.addEventListener('pointerdown',e=>{if(e.target.closest('.mi-ferr'))return;pts.set(e.pointerId,{x:e.clientX,y:e.clientY});ult={x:e.clientX,y:e.clientY};arrastou=false;
    if(pts.size===2){const [a,b]=[...pts.values()];dist0=Math.hypot(a.x-b.x,a.y-b.y);zm0=cam.zm}});
  palco.addEventListener('pointermove',e=>{
    if(!pts.has(e.pointerId))return;pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(pts.size===2){const [a,b]=[...pts.values()];const d=Math.hypot(a.x-b.x,a.y-b.y);if(dist0>0){cam.zm=Math.max(.6,Math.min(2,zm0*d/dist0));arrastou=true;aplicarCam()}return}
    if(!ult)return;const dx=e.clientX-ult.x,dy=e.clientY-ult.y;
    if(!arrastou&&Math.hypot(dx,dy)<6)return;
    arrastou=true;cam.rz=(cam.rz+(mq?-dx:dx)*.5)%360;cam.rx=Math.max(20,Math.min(75,cam.rx-dy*.35));ult={x:e.clientX,y:e.clientY};aplicarCam();
  });
  const fim=e=>{pts.delete(e.pointerId);ult=pts.size===1?[...pts.values()][0]:null;setTimeout(()=>{if(!pts.size)arrastou=false},60)};
  palco.addEventListener('pointerup',fim);palco.addEventListener('pointercancel',fim);
  palco.addEventListener('wheel',e=>{e.preventDefault();zoom(e.deltaY<0?1.1:1/1.1)},{passive:false});
}
function pintarPalco(){
  const eu=S.jogadores[S.eu],aqui=S.pecas[eu.peca];
  const minha=S.fase==='jogo'&&S.vez===S.eu&&!eu.fora&&!S.moveu&&!S.palpitou;
  if(mq){mq.pintar({pecas:S.pecas,eu:eu.peca,aqui:aqui??-1,alvo:minha,pick:escolhaSala});return}
  const donoDe=new Map(S.jogadores.map(j=>[j.peca,j]));
  plano.querySelectorAll('.mi-sala').forEach(s=>{
    const i=+s.dataset.sala;
    s.className='mi-sala'+(aqui===i?' aqui':'')+(minha?' alvo':'')+(escolhaSala===i?' pick':'');
    const box=s.querySelector('.mi-pecas');
    box.replaceChildren(...S.pecas.map((sala,p)=>sala===i?p:-1).filter(p=>p>=0).map(p=>{
      const d=donoDe.get(p);
      const pe=el('span',{className:'mi-peca'+(d&&d.i===S.eu?' eu':'')},[el('i'),el('b',{textContent:ICO_S[p]})]);
      pe.style.setProperty('--c',COR[p]);pe.title=d?d.nome+' ('+SUSP[p]+')':SUSP[p];return pe}));
  });
  aplicarCam();
}
function tocouSala(i){
  const eu=S.jogadores[S.eu];
  if(S.fase!=='jogo'||S.vez!==S.eu||eu.fora){toast(`${SALA[i]}: ${S.pecas.map((s,p)=>s===i?SUSP[p]:'').filter(Boolean).join(', ')||'ninguém por aqui'}.`);return}
  if(S.moveu||S.palpitou){toast('Você já andou nesta vez.');return}
  escolhaSala=i;pintarPalco();
  folha(`Ir para ${SALA[i]}?`,'Depois de andar você pode fazer um palpite.',[],[
    btn(`${ICO_A[i]} Ir para ${SALA[i]}`,'mi-bt ouro',()=>{fecharFolha();escolhaSala=-1;jogada('mover',{sala:i})}),
    btn('Cancelar','mi-bt sec',()=>{fecharFolha();escolhaSala=-1;pintarPalco()})]);
}

// ----- folhas (janelinhas)
function fecharFolha(){const f=raiz.querySelector('.mi-folha');if(f)f.remove()}
function folha(titulo,texto,corpo,botoes){
  fecharFolha();
  const caixa=el('div',{},[el('h2',{textContent:titulo}),...(texto?[el('p',{textContent:texto})]:[]),...corpo,...botoes]);
  const f=el('div',{className:'mi-folha'},[caixa]);f.setAttribute('role','dialog');f.setAttribute('aria-label',titulo);
  f.addEventListener('pointerdown',e=>{if(e.target===f)fecharFolha()});
  raiz.append(f);return f;
}
function opcoes(lista,icos,valor,mudou){
  const caixa=el('div',{className:'mi-opcoes'});
  const pintar=()=>caixa.querySelectorAll('.mi-op').forEach((b,i)=>b.setAttribute('aria-pressed',String(valor.v===i)));
  lista.forEach((n,i)=>{const b=el('button',{type:'button',className:'mi-op'},[el('span',{className:'mi-ico',textContent:icos[i]}),document.createTextNode(n)]);b.onclick=()=>{valor.v=i;pintar();if(mudou)mudou()};caixa.append(b)});
  pintar();return caixa;
}
function folhaPalpite(){
  const eu=S.jogadores[S.eu],sala=S.pecas[eu.peca],s={v:-1},o={v:-1};
  const ok=btn('Fazer o palpite','mi-bt ouro',()=>{if(s.v<0||o.v<0){toast('Escolha um suspeito e um objeto.');return}fecharFolha();jogada('palpitar',{suspeito:s.v,objeto:o.v})});
  folha(`Palpite em ${ICO_A[sala]} ${SALA[sala]}`,'Quem foi e com o quê? O suspeito escolhido é chamado para esta sala.',
    [el('div',{className:'mi-sub',textContent:'Suspeito'}),opcoes(SUSP,ICO_S,s),el('div',{className:'mi-sub',textContent:'Objeto'}),opcoes(OBJ,ICO_O,o)],
    [ok,btn('Cancelar','mi-bt sec',fecharFolha)]);
}
function folhaAcusacao(){
  const s={v:-1},o={v:-1},a={v:-1};
  const ok=btn('Acusar!','mi-bt perigo',()=>{
    if(s.v<0||o.v<0||a.v<0){toast('Escolha suspeito, objeto e sala.');return}
    fecharFolha();
    folha('Tem certeza?',`${SUSP[s.v]}, com ${OBJ[o.v]}, em ${SALA[a.v]}. Se errar, você sai da investigação.`,[],[
      btn('Sim, é essa a acusação','mi-bt perigo',()=>{fecharFolha();jogada('acusar',{suspeito:s.v,objeto:o.v,sala:a.v})}),
      btn('Voltar','mi-bt sec',folhaAcusacao)]);
  });
  folha('Acusação final','Só acuse quando tiver certeza: quem erra sai do jogo.',
    [el('div',{className:'mi-sub',textContent:'Suspeito'}),opcoes(SUSP,ICO_S,s),el('div',{className:'mi-sub',textContent:'Objeto'}),opcoes(OBJ,ICO_O,o),el('div',{className:'mi-sub',textContent:'Sala'}),opcoes(SALA,ICO_A,a)],
    [ok,btn('Cancelar','mi-bt sec',fecharFolha)]);
}
function passosComo(){
  return el('div',{className:'mi-passos'},COMO.map(([i,t,x])=>el('div',{className:'mi-passo'},[el('span',{className:'mi-ico',textContent:i}),el('div',{},[el('b',{textContent:t}),el('p',{textContent:x})])])));
}
function comoJogar(){
  const f=folha('Como jogar',null,[passosComo()],[btn('Entendi','mi-bt ouro',fecharFolha)]);
  if(!raiz.contains(f))raiz.append(f);
}

// ----- cartas, caderno, diário
function cartaEl(c){
  return el('div',{className:'mi-carta t-'+tipoC(c)},[el('small',{textContent:tipoC(c)==='s'?'Suspeito':tipoC(c)==='o'?'Objeto':'Sala'}),el('span',{className:'mi-ico',textContent:icoC(c)}),el('b',{textContent:nomeC(c)})]);
}
function painelCartas(){
  return [el('div',{className:'mi-sub',textContent:`Suas cartas (${S.minhaMao.length}) — só você vê`}),el('div',{className:'mi-cartas'},S.minhaMao.map(cartaEl)),
    el('p',{textContent:'Essas cartas NÃO estão no envelope. Use isso para eliminar suspeitos, objetos e salas.',style:'color:#e8d3ae;font-size:13.5px'})];
}
function painelCaderno(){
  const minhas=new Set(S.minhaMao),vistas=new Set(S.log.filter(l=>l.carta!==undefined).map(l=>l.carta));
  const out=[el('p',{textContent:'Toque para marcar: ✗ não é, ● pode ser. Suas cartas e as que mostraram para você já vêm marcadas.',style:'margin:0;color:#e8d3ae;font-size:13.5px'})];
  const grupo=(titulo,ini,fim)=>{
    out.push(el('div',{className:'mi-sub',textContent:titulo}));
    const lista=el('div',{className:'mi-cad'});
    for(let c=ini;c<fim;c++){
      const meu=minhas.has(c),vista=vistas.has(c),m=(meu||vista)?1:(cad[c]||0);
      const rot=meu?'na sua mão':vista?'mostrada':m===1?'✗ não é':m===2?'● pode ser':'?';
      const l=el('button',{type:'button',className:`mi-lin m${m}${meu?' meu':''}${vista&&!meu?' vista':''}`,disabled:meu||vista},[el('span',{className:'mi-ico',textContent:icoC(c)}),el('b',{textContent:nomeC(c)}),el('em',{textContent:rot})]);
      if(!meu&&!vista)l.onclick=()=>{cad[c]=((cad[c]||0)+1)%3;salvarCad();desenhar()};
      lista.append(l);
    }
    out.push(lista);
  };
  grupo('Suspeitos',0,6);grupo('Objetos',6,12);grupo('Salas',12,21);
  return out;
}
function painelDiario(){
  const d=el('div',{className:'mi-diario'},S.log.slice().reverse().map(l=>el('p',{className:l.carta!==undefined?'priv':'',textContent:l.t})));
  return d;
}

// ----- fim de jogo
function telaFim(){
  if(fimMostrado)return;fimMostrado=true;
  const venci=S.vencedor===S.eu,v=S.vencedor!==null&&S.jogadores[S.vencedor];
  const sol=S.solucao||[];
  const titulo=S.solo&&!v?'Você saiu da investigação':S.resolvido?(venci?'Você resolveu o mistério!':`${v.nome} resolveu o mistério`):v?(venci?'Você ganhou ficando na mesa!':`${v.nome} ganhou ficando na mesa`):'Mistério sem solução';
  const sub=S.solo&&!v?'O mistério ficou sem solução desta vez. Era isso que estava no envelope:':S.resolvido&&venci?'Parabéns, detetive! Foi isso que aconteceu:':S.resolvido?'Foi isso que aconteceu:':'Todo mundo errou a acusação. Era isso que estava no envelope:';
  const outra=async()=>{
    const adv=lerAdv(),n=meuNome();
    fecharFolha();await api(`/misterio/sala/${ses.codigo}/sair`,{});
    ses=null;S=null;salvarSes();vezAntes=-1;esquecerNovidades();soltarPalco();cad={};aba='mesa';fimMostrado=false;
    if(!(await criarSolo(n,adv)))desenhar();
  };
  const f=folha(titulo,sub,
    [el('div',{className:'mi-fim'},[el('div',{className:'mi-cartas'},sol.map(cartaEl))])],
    [btn('Ver a mesa','mi-bt sec',fecharFolha),...(S.solo?[btn('Jogar de novo','mi-bt ouro',outra),btn('Voltar ao menu','mi-bt sec',()=>jogada('sair'))]:[btn('Sair da sala','mi-bt ouro',()=>jogada('sair'))])]);
  f.querySelector('div').classList.add('mi-fim');
  try{window.BZFX&&window.BZFX.play(venci?'win':'lose')}catch(e){}
}

// ---------------------------------------------------------------- abrir e fechar
function abrir(){
  aberto=true;raiz.hidden=false;document.body.classList.add('inmisterio');
  try{window.BZFX&&window.BZFX.hush()}catch(e){}
  ses=ses||lerSes();
  if(ses){try{cad=JSON.parse(ler('bz-mist-cad-'+ses.codigo))||{}}catch(e){cad={}}}
  desenhar();atualizar();ciclo();
}
function fechar(){
  aberto=false;raiz.hidden=true;clearTimeout(timer);fecharFolha();esquecerNovidades();soltarPalco();
  document.body.classList.remove('inmisterio');
  atualizarDestaque();
  if(window.BZP&&window.BZP.irPara)window.BZP.irPara('jogos');
}
// voltar do aparelho: fecha a janelinha, depois sai para o menu (a partida continua guardada)
window.BZMisterio={abrir,fechar,get aberto(){return aberto},voltar(){
  if(!aberto)return false;
  if(raiz.querySelector('.mi-folha')){fecharFolha();return true}
  fechar();return true;
}};

// ---------------------------------------------------------------- menu: Mistério em destaque e abas de categoria
const mcss=el('style');mcss.textContent=`
.mi-dest{grid-column:1/-1;position:relative;display:flex;align-items:center;gap:14px;width:100%;text-align:left;padding:16px 14px;border-radius:24px;color:#fff;overflow:hidden;border:2px solid var(--accent);background:radial-gradient(circle at 85% 10%,#ffd24a55,#0000 45%),linear-gradient(135deg,#5a2c1c,#1f1210 70%);box-shadow:0 6px 0 #0009,0 16px 30px #000a,0 0 24px #ffd24a44,inset 0 1px 0 #fff4}
.mi-dest:active{translate:0 4px}
.mi-dest .mi-lupa{flex:none;width:72px;height:72px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:42px;background:radial-gradient(circle at 35% 30%,#fff5,#0000 55%),#7a3b22;border:3px solid var(--accent);box-shadow:0 5px 0 #0008;animation:milupa 3s ease-in-out infinite}
@keyframes milupa{50%{transform:rotate(-8deg) translateY(-4px)}}
.mi-dest .mi-txt{flex:1;min-width:0}
.mi-dest .mi-novo{display:inline-block;margin-bottom:4px;padding:3px 10px;border-radius:99px;background:#e0574a;font-size:11px;font-weight:900;letter-spacing:1px}
.mi-dest b{display:block;font-size:22px;line-height:1.1;font-style:italic;font-weight:900;color:var(--accent);text-shadow:0 2px 0 #0009}
.mi-dest small{display:block;margin-top:3px;font-size:12.5px;color:#ffffffd0;line-height:1.3}
.mi-dest em{flex:none;font-style:normal;font-weight:900;font-size:13px;border-radius:99px;padding:9px 16px;background:var(--accent);color:#14100a;box-shadow:0 0 16px var(--accent)}
.mi-cats{grid-column:1/-1;display:flex;gap:10px;overflow-x:auto;padding:4px 2px 8px;scrollbar-width:none}
.mi-cats::-webkit-scrollbar{display:none}
.mi-cat{flex:none;position:relative;min-height:44px;padding:0 18px;border-radius:99px;font-weight:800;font-size:14px;color:#fff;background:#0007;border:2px solid #ffffff44;white-space:nowrap}
.mi-cat[aria-pressed=true]{background:var(--accent);color:#14100a;border-color:#fff;box-shadow:0 0 14px var(--accent)}
.mi-cat[aria-pressed=true]:before{content:"✓ "}
#tabJogos>#mgrade.mini{grid-column:1/-1;display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr))}
#mgrade [hidden]{display:none!important}
#mgrade .game.breve{opacity:.7}
#mgrade .mi-aviso-cat{grid-column:1/-1;padding:4px 4px 0;font-size:13px;color:#ffffffc4}
@media (prefers-reduced-motion:reduce){.mi-dest .mi-lupa{animation:none}}
`;
document.head.append(mcss);

const CATEGORIAS=[
  ['sug','⭐ Sugeridos'],['tab','Tabuleiro'],['car','Cartas'],['qc','Quebra-cabeça'],['mis','🔍 Mistério']
];
const DO_JOGO={
  playJong:['sug','tab'],domino:['sug','tab'],damas:['sug','tab'],xadrez:['sug','tab'],velha:['tab'],
  truco:['sug','car'],viracor:['sug','car'],paciencia:['car'],
  forca:['qc'],memoria:['qc'],caca:['qc'],sudoku:['qc'],encaixa:['qc']
};
function montarMenu(){
  const aba=document.getElementById('tabJogos');
  if(!aba||aba.dataset.mis)return;
  aba.dataset.mis='1';
  const jogos=[...aba.querySelectorAll('button.game')];
  const idDe=b=>b.id==='playJong'?'playJong':b.dataset.game;
  const grade=el('div',{id:'mgrade',className:'mini'});
  for(const b of jogos){b.classList.remove('hero');b.dataset.cat=(DO_JOGO[idDe(b)]||['qc']).join(' ');grade.append(b)}
  // cartões do Mistério (categoria própria) e os próximos jogos
  const dest=el('button',{type:'button',className:'mi-dest',id:'miDestaque'},[
    el('span',{className:'mi-lupa',textContent:'🕵️'}),
    el('span',{className:'mi-txt'},[el('span',{className:'mi-novo',textContent:'NOVO · JOGO ONLINE'}),el('b',{textContent:'Mistério no Boteco'}),el('small',{id:'miSub',textContent:'Quem sumiu com a féria? Detetive para 3 a 6 pessoas, cada uma no seu celular.'})]),
    el('em',{id:'miTag',textContent:'Jogar'})]);
  dest.onclick=abrir;
  const cartaoMis=el('button',{type:'button',className:'game glass',onclick:abrir},[el('span',{textContent:'🕵️',style:'font-size:40px;line-height:1;flex:none'}),el('span',{},[el('b',{textContent:'Mistério no Boteco'}),el('small',{textContent:'Online · 3 a 6 pessoas'})]),el('em',{textContent:'Jogar'})]);
  cartaoMis.dataset.cat='mis';
  const breve=(ico,t,sub)=>{const b=el('button',{type:'button',className:'game glass breve',disabled:true},[el('span',{textContent:ico,style:'font-size:40px;line-height:1;flex:none'}),el('span',{},[el('b',{textContent:t}),el('small',{textContent:sub})]),el('em',{textContent:'Em breve'})]);b.dataset.cat='mis';return b};
  const nota=el('p',{className:'mi-aviso-cat',textContent:'Jogos interativos: cada pessoa no seu celular, na mesma partida, com convite por código.'});nota.dataset.cat='mis';
  grade.append(cartaoMis,breve('🏴','Conquista de Territórios','Estratégia em mapa · online'),breve('🏠','Compra de Propriedades','Negocie e fique rico · online'),nota);
  const barra=el('div',{className:'mi-cats',role:'group'});barra.setAttribute('aria-label','Categorias de jogos');
  const ir=id=>{
    gravar('bz-mist-cat',id);
    for(const b of barra.children)b.setAttribute('aria-pressed',String(b.dataset.c===id));
    for(const g of grade.children)g.hidden=!(g.dataset.cat||'').split(' ').includes(id);
  };
  for(const [id,t] of CATEGORIAS){const b=btn(t,'mi-cat',()=>ir(id));b.dataset.c=id;barra.append(b)}
  // tira o título "Jogos" e as caixas antigas; o destaque e as abas ficam no topo
  for(const n of [...aba.children]){if(n.tagName==='H2'||(n.classList.contains('mini')&&n!==grade)||n.id==='more')n.remove()}
  aba.prepend(grade);aba.prepend(barra);aba.prepend(dest);
  const salva=ler('bz-mist-cat');ir(CATEGORIAS.some(c=>c[0]===salva)?salva:'sug');
  atualizarDestaque();
}
function atualizarDestaque(){
  const t=document.getElementById('miTag');if(t)t.textContent=lerSes()?'Continuar':'Jogar';
}
montarMenu();

window.addEventListener('resize',()=>{if(aberto&&plano&&!mq)aplicarCam()});
document.addEventListener('visibilitychange',()=>{if(aberto&&!document.hidden)atualizar()});
})();
