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
.domChain{transform:none}
.domTable{width:84%!important;max-width:430px;border:11px solid var(--w1);border-radius:20px;overflow:visible;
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
.domTable{min-height:140px!important}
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
`;
document.body.insertAdjacentHTML('beforeend',`<style>${css}</style>`);
})();
