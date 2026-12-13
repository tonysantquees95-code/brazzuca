// estilos comuns da segunda leva e mesas inclinadas
(()=>{
const css=`
:root{--tk:1.65}
#board{transform:perspective(1100px) rotateX(calc(9deg*var(--tk)))}
.board8{transform:rotateX(calc(20deg*var(--tk)))}
.fit>.grid{transform:rotateX(calc(14deg*var(--tk)))}
#soup{transform:rotateX(calc(10deg*var(--tk)))}
#arcStage{overflow-x:hidden}
.fit>.grid{scale:.97}
.board8{scale:.98}
.chips button:disabled{opacity:.4;cursor:default}
/* mesa de dominó */
.domChain{transform:none;max-width:84%!important}
.domTable{width:96%!important;max-width:640px;border:11px solid var(--w1);border-radius:20px;overflow:visible;
  background:radial-gradient(ellipse at 50% 35%,color-mix(in srgb,var(--felt1) 92%,#fff),var(--felt2));
  box-shadow:inset 0 0 0 2px #0006,inset 0 8px 22px #0009,0 0 0 2px var(--w3),0 7px 0 2px var(--w2),0 13px 0 2px #1a0d05,0 28px 28px #000c;
  transform:perspective(1700px) rotateX(calc(22deg*var(--tk)))}
.domTable .dom{padding:2px;border-radius:calc(var(--d)*.24);background:linear-gradient(135deg,#fff 0,#fbf3df 45%,#e6d3a8 100%);
  border:1px solid #fff;border-right-color:#c4a874;border-bottom-color:#c4a874;
  box-shadow:1px 1px 0 #dcc390,2px 2px 0 #d2b680,2px 4px 0 #b8975e,3px 6px 0 #8f7040,6px 10px 8px #000a}
.dom .half+.half{position:relative}
.dom .half+.half:before{content:"";position:absolute;width:5px;height:5px;border-radius:50%;left:-3.5px;top:calc(50% - 2.5px);background:radial-gradient(circle at 35% 30%,#fff2b0,#b8861c 60%,#6d4a08)}
.dom.double .half+.half:before,.dom.mine .half+.half:before{left:calc(50% - 2.5px);top:-3.5px}
.dom.mine{border:1px solid #fff;border-right-color:#c4a874;box-shadow:0 2px 0 #e2cb98,0 4px 0 #c9aa70,0 7px 0 #8f7040,0 12px 10px #000b}
.domHand .dom.mine{--d:28px}
.domTable{min-height:160px!important}
.domHand{gap:6px;padding:8px 4px;border-radius:14px;background:linear-gradient(#0003,#0007)}
.domBacks{display:flex;gap:3px;justify-content:center;flex-wrap:wrap}
.domBacks i{width:15px;height:26px;border-radius:4px;background:linear-gradient(135deg,#fbf3df,#d9c08c);box-shadow:0 3px 0 #8f7040,0 5px 5px #0008}
.mesa{width:calc(100% - 10px);border:10px solid var(--w1);border-radius:22px;padding:10px 6px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;
  background:radial-gradient(ellipse at 50% 40%,var(--felt1),var(--felt2));
  box-shadow:inset 0 6px 20px #0009,0 0 0 2px var(--w3),0 7px 0 2px var(--w2),0 24px 24px #000b;transform:perspective(900px) rotateX(calc(13deg*var(--tk)))}
@media (max-height:700px){
  #arc{--cw:44px}#arcStage .hand{padding:2px 0;gap:6px}#arcStage .mesa{padding:5px 4px;gap:5px;border-width:7px}
  #arcStage .nums{gap:5px}#arcStage .nums button{font-size:13px;letter-spacing:1px;padding:3px 7px}#arcStage .nums b{display:none}
  #arcStage .tag{font-size:11px;padding:2px 8px}#arc #hang{width:92px;height:92px}#arcStage .fit{min-height:130px!important}
  #arcStage .sol{min-height:250px}}
@media (max-height:760px){#arcStage .chips button{min-height:33px;padding:4px 12px}#arcStage{gap:7px}#arcStage .hand{padding:3px 0}#arcStage .mesa{gap:7px}.domCount{font-size:11px;padding:2px 9px}}
@media (max-height:600px){#arc{--cw:36px}#arcStage{gap:5px}#arcStage .mesa{gap:4px}#arcStage .row{gap:6px}#arcStage .domTable{min-height:62px!important}#arcStage .chips button{min-height:28px;padding:2px 9px}}

/* ===== dominó 3D (v2): marfim com espessura, brilho, pinos latão e pontos fundos ===== */
body .dom,body .domTable .dom,body .domHand .dom.mine{
  --dsh:inset 0 1.5px 0 #fff,inset 1.5px 0 0 #ffffffb0,inset 0 -2px 3px #a8854a66,0 1px 0 #dcc58f,0 2px 0 #c9ac72,0 3px 0 #b3935a,0 4px 0 #977842,0 5px 0 #70562b,0 9px 6px #000b,0 15px 16px #0007;
  position:relative;padding:3px;border:0;border-radius:calc(var(--d)*.3);
  background:linear-gradient(126deg,#ffffffd0 0,#fff0 34%),linear-gradient(165deg,#fffdf3,#f6e7c4 48%,#ddc58d);
  box-shadow:var(--dsh);filter:none}
body .dom .half{padding:2px}
body .dom .half i{width:76%;background:radial-gradient(circle at 36% 30%,#9aa0ab 0 6%,#2c2f36 28%,#050607 100%);box-shadow:inset 0 1px 2px #000,0 1px 0 #fffe}
body .dom .half+.half,body .dom.double .half+.half,body .dom.mine .half+.half{border:0}
body .dom:before{content:"";position:absolute;pointer-events:none;border-radius:2px;top:13%;bottom:13%;left:calc(50% - 1px);width:2px;
  background:linear-gradient(90deg,#6f5530,#c4aa72);box-shadow:1px 0 0 #fffa}
body .dom.double:before,body .dom.mine:before{top:calc(50% - 1px);bottom:auto;height:2px;left:13%;right:13%;width:auto;background:linear-gradient(#6f5530,#c4aa72);box-shadow:0 1px 0 #fffa}
body .dom .half+.half:before{width:max(6px,calc(var(--d)*.22));height:max(6px,calc(var(--d)*.22));left:calc(max(6px,var(--d)*.22)/-2);top:calc(50% - max(6px,var(--d)*.22)/2);
  background:radial-gradient(circle at 35% 30%,#fff7c4,#d9a21e 52%,#6d4a08);box-shadow:0 1px 1px #000a,inset 0 -1px 1px #5a3a00;z-index:2}
body .dom.double .half+.half:before,body .dom.mine .half+.half:before{left:calc(50% - max(6px,var(--d)*.22)/2);top:calc(max(6px,var(--d)*.22)/-2)}
/* mão: peças maiores, quentes (sem cinza) e com luz nas que encaixam */
body .domHand{gap:clamp(5px,1.6vw,9px);padding:10px 6px 12px}
body .domHand .dom.mine{--d:clamp(25px,6.4vw,40px);filter:brightness(.8) saturate(.85);transition:translate .12s,filter .12s;cursor:pointer}
body .domHand .dom.mine.fits{filter:none;outline:0;translate:0 -3px;box-shadow:var(--dsh),0 0 0 3px var(--accent),0 0 18px var(--accent)}
body .domHand .dom.mine.sel{translate:0 -11px;background:linear-gradient(126deg,#fffd 0,#fff0 34%),linear-gradient(165deg,#fff9cf,#ffd24a)}
body .domHand .dom.mine:active{translate:0 2px}
body .dom.drop{animation:domDrop .42s cubic-bezier(.2,1.3,.4,1)}
@keyframes domDrop{from{opacity:0;transform:translateY(-34px) scale(1.5) rotate(-6deg)}60%{transform:translateY(2px) scale(.97)}}
/* costas das pedras do adversário */
body .domBacks{gap:5px;padding:2px 0 8px}
body .domBacks i{position:relative;width:20px;height:34px;border-radius:7px;border:0;
  background:linear-gradient(126deg,#ffffff48 0,#fff0 40%),linear-gradient(165deg,#5a3a24,#26160c);
  box-shadow:inset 0 1px 0 #ffffff55,0 1px 0 #7a5530,0 2px 0 #55361c,0 3px 0 #33200f,0 4px 0 #1a0e06,0 8px 6px #000b}
body .domBacks i:after{content:"";position:absolute;left:50%;top:50%;width:7px;height:7px;translate:-50% -50%;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff7c4,#d9a21e 55%,#6d4a08);box-shadow:0 1px 1px #000a}
@media (prefers-reduced-motion:reduce){body .dom.drop{animation:none}}

/* ===== modo à vista, vez em destaque e nomes do 1x1 ===== */
body .optwrap{display:flex;flex-direction:column;gap:6px;align-items:stretch;width:100%;max-width:520px;margin:0 auto}
body .optwrap .modos{display:flex;gap:6px;padding:4px;border-radius:99px;background:#000b;border:2px solid #ffffff44;align-items:center}
body .optwrap .modos button{flex:1 1 0;min-height:38px;padding:2px 8px;border-radius:99px;border:0;background:transparent;color:#fff;font-weight:900;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
body .optwrap .modos button[aria-pressed=true]{background:var(--accent);color:#14100a;box-shadow:inset 0 2px 0 #fff6,0 2px 0 #0007}
body .optwrap .modos button.nomes{flex:0 1 auto;max-width:46%;background:#ffffff1c;border:2px dashed #ffffff77;font-size:12.5px}
body .optwrap .optbar{max-width:none}
body .optwrap .optbar[hidden]{display:none}
body #arcInfo.vez,body #jongVez.vez{display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:4px 10px;padding:8px 16px;border-radius:16px;font-size:18px;font-weight:900;letter-spacing:.6px;color:#fff;border:3px solid #fff;box-shadow:0 4px 0 #0008;text-shadow:0 2px 0 #0006;width:100%;max-width:520px;align-self:center;text-align:center;line-height:1.15}
body .vez.v0{background:linear-gradient(#34a2ee,#1769ad)}
body .vez.v1{background:linear-gradient(#f57c3f,#b84813)}
body .vez.v2{background:linear-gradient(#3fbf78,#14774a)}
body .vez.v3{background:linear-gradient(#a56cf0,#5e2fb0)}
.corrida{display:flex;flex-direction:column;gap:4px;width:100%;max-width:520px;align-self:center;padding:6px 8px;border-radius:12px;background:#0006;border:1px solid #ffffff2e}
.corrida .cr{display:grid;grid-template-columns:minmax(52px,26%) 1fr 38px;align-items:center;gap:8px;font-size:12px;font-weight:800}
.corrida .cr b{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.corrida .cr span{height:9px;border-radius:99px;background:#ffffff22;overflow:hidden}
.corrida .cr i{display:block;height:100%;border-radius:99px;transition:width .4s;background:#3aa0ff}
.corrida .cr.s1 i{background:#ff7a45}.corrida .cr.s2 i{background:#3fbf78}.corrida .cr.s3 i{background:#a56cf0}
.corrida .cr em{font-style:normal;text-align:right;opacity:.85}
.corrida .cr.fora{opacity:.5}
.cell.p3,.card.found.p3{outline:3px solid #3fbf78}
.cell.p4,.card.found.p4{outline:3px solid #a56cf0}
body .vez i{flex:none;width:28px;height:28px;border-radius:50%;background:#fff;color:#14100a;font-style:normal;display:grid;place-items:center;font-size:16px;text-shadow:none}
body .vez small{flex-basis:100%;font-size:12.5px;font-weight:700;letter-spacing:0;opacity:.96}
body #jongVez[hidden]{display:none}
.nomesCx{display:flex;flex-direction:column;gap:12px}
.nomesCx .nm{display:flex;align-items:center;gap:10px;padding:6px 8px;border-radius:14px;border:3px solid #fff}
.nomesCx .nm.n0{background:linear-gradient(#34a2ee55,#1769ad66)}
.nomesCx .nm.n1{background:linear-gradient(#f57c3f55,#b8481366)}
.nomesCx .nm span{flex:none;width:34px;height:34px;border-radius:50%;background:#fff;color:#14100a;display:grid;place-items:center;font-weight:900;font-size:18px}
.nomesCx .nm input{flex:1;min-width:0;min-height:44px;border:0;border-radius:10px;padding:0 12px;font:inherit;font-weight:800;font-size:17px;color:#14100a;background:#fffdf4}
@media (prefers-reduced-motion:no-preference){body .vez{animation:vezPulsa .5s ease-out}}
@keyframes vezPulsa{from{scale:.92}60%{scale:1.04}}
.dicaTela{display:block;color:#ffffffc4;font-size:12.5px;margin-top:6px}

/* ===== tela na horizontal: painel de um lado (só o essencial), tabuleiro do outro ===== */
@media (orientation:landscape) and (max-height:640px){
  :root{--tk:1.05}
  body #arc,body #app{max-width:none;display:grid;grid-template-columns:minmax(250px,34%) minmax(0,1fr);column-gap:10px;row-gap:6px;align-content:start;overflow:hidden}
  body #arc{grid-template-rows:auto auto auto auto 1fr;grid-template-areas:"top stage" "info stage" "stats stage" "bar stage" "fill stage"}
  body #arc>.top{grid-area:top}
  body #arc>#arcInfo{grid-area:info;align-self:start;width:100%;max-width:none}
  body #arc>.stats{grid-area:stats;display:grid;grid-template-columns:repeat(auto-fit,minmax(68px,1fr));gap:6px}
  body #arc>#arcStage{grid-area:stage;min-height:0;max-height:100%}
  body #arc>.bar{grid-area:bar;flex-wrap:wrap}
  body #app{grid-template-rows:auto auto auto auto auto auto 1fr;grid-template-areas:"top area" "vez area" "stats area" "level area" "say area" "bar area" "fill area"}
  body #app>.top{grid-area:top}
  body #app>#jongVez{grid-area:vez;width:100%;max-width:none}
  body #app>#jongStats{grid-area:stats;display:grid;grid-template-columns:repeat(auto-fit,minmax(68px,1fr));gap:6px}
  body #app>#jongLevel{grid-area:level}
  body #app>#say{grid-area:say;min-height:0;font-size:12px;padding:4px 10px}
  body #app>#area{grid-area:area;min-height:0}
  body #app>.bar{grid-area:bar;flex-wrap:wrap}
  body .bar button{flex:1 1 44%;min-height:42px}
  body .bar .mudo{flex:0 0 52px}
  body .stat{padding:2px 4px 3px}body .stat b{font-size:17px}body .stat small{font-size:10px}
  body .top{padding:6px}body #arc header,body #app header{gap:6px}
  body #arcInfo.vez,body #jongVez.vez{font-size:16px;padding:6px 10px}
  /* modos e níveis em uma linha só, para sobrar altura ao tabuleiro */
  body .optwrap{flex-direction:row;align-items:center;max-width:none;gap:6px}
  body .optwrap .modos{flex:1 1 auto;min-width:0}
  body .optwrap .optbar{flex:0 1 38%;min-width:0}
  #arc{--cw:66px}
  body #arcStage .domTable{max-width:none;width:94%!important;min-height:120px!important}
  body .domHand .dom.mine{--d:28px}
  body .domHand{padding:6px}
}
@media (orientation:landscape) and (max-height:440px){body #arc>.stats,body #app>#jongStats,body #app>#say{display:none}}
`;
document.body.insertAdjacentHTML('beforeend',`<style>${css}</style>`);
})();
