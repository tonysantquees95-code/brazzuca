// Vira Cor, Truco (paulista e gaúcho) e Paciência
(()=>{
const {el,chips,info,setPanel,done,later,fit,get,put,sw,stage,hud,clock,pick,shuffle,rnd,register,levelChips,modeChips,names,passPhone,hint,entrarOnline,vezOn,corridaBarra}=window.BZG;
const FX=window.BZFX;
const R=window.__bzR=window.__bzR||{};
const restart=()=>document.getElementById('arcNew').click();
document.body.insertAdjacentHTML('beforeend',`<style>
.crd{position:relative;flex:none;width:var(--cw,58px);aspect-ratio:5/7;border-radius:calc(var(--cw,58px)*.13);padding:0;overflow:hidden;color:#2a1c12;
  background:linear-gradient(145deg,#fff 0,#fdf6e6 60%,#ecdcb4);border:1px solid #fff;box-shadow:0 2px 0 #d9c08c,0 4px 0 #9b7c4a,0 8px 9px #0009;font-weight:900;line-height:1}
.crd b{position:absolute;left:8%;top:5%;font-size:calc(var(--cw,58px)*.3)}
.crd .s1{position:absolute;left:8%;top:34%;width:24%}
.crd .s2{position:absolute;right:8%;bottom:7%;width:60%}
.crd.red{color:#c4261c}
.crd.back{background:repeating-linear-gradient(45deg,#ffffff26 0 5px,#0000 5px 10px),linear-gradient(var(--side),var(--side2));border:3px solid #fbf1da}
.crd.slot{background:#0004;border:2px dashed #ffffff55;box-shadow:none}
.crd.dim{filter:brightness(.65)}
.crd.fits{outline:3px solid var(--accent)}
.crd.sel{translate:0 -7px;outline:3px solid #fff}
.crd.play{animation:drop3d .3s ease-out}
.hand{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;width:100%;padding:8px 0}
.row{display:flex;gap:10px;align-items:center;justify-content:center;min-height:calc(var(--cw,58px)*1.4)}
#arcStage .zecards{--cw:36px}
#list{margin-top:6px}
.tag{font-size:12px;font-weight:800;padding:3px 10px;border-radius:99px;background:#0008}
/* vira cor */
.vc{color:#fff;border:3px solid #fff}
.vc b{inset:0;display:flex;align-items:center;justify-content:center;font-size:calc(var(--cw,58px)*.46);text-shadow:0 3px 0 #0007;left:0;top:0}
.vc i{position:absolute;left:7%;top:4%;font-style:normal;font-size:calc(var(--cw,58px)*.22)}
.vc.c0{background:linear-gradient(150deg,#ff6a5c,#b81f16)}
.vc.c1{background:linear-gradient(150deg,#4bb4ff,#0b5fa8)}
.vc.c2{background:linear-gradient(150deg,#52d17f,#0f7a3c)}
.vc.c3{background:linear-gradient(150deg,#ffd23d,#c88700)}
.vc.c4{background:conic-gradient(from 45deg,#e0392f,#2388d6,#1f9d62,#f0a818,#e0392f)}
/* paciência */
.sol{width:100%;flex:1;position:relative;min-height:300px}
.sol .crd{position:absolute;box-shadow:0 1px 0 #d9c08c,0 3px 0 #9b7c4a,0 4px 6px #0008}
.sol .crd.slot{box-shadow:none}
.sol .crd.sel{translate:0 -3px}
.sol .crd.stock-empty:after{content:"↻";position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:22px;color:#fff}
.sol .crd b{font-size:calc(var(--cw)*.36)}
.sol .crd .s1{top:6%;left:auto;right:7%;width:34%}
</style>`);
// naipes franceses e espanhóis desenhados em vetor
const svg=p=>`<svg viewBox="0 0 40 40" aria-hidden="true">${p}</svg>`;
const SUIT={
 ouros:svg('<path d="M20 2l14 18-14 18L6 20z" fill="#d62a1e"/>'),
 copas:svg('<path d="M20 37C2 24 2 14 4 10c3-8 13-8 16 0 3-8 13-8 16 0 2 4 2 14-16 27z" fill="#d62a1e"/>'),
 espadas:svg('<path d="M20 2C38 16 38 22 36 26c-3 7-11 6-14 2l4 10H14l4-10c-3 4-11 5-14-2-2-4-2-10 16-24z" fill="#1d1410"/>'),
 paus:svg('<g fill="#1d1410"><circle cx="20" cy="11" r="9"/><circle cx="10" cy="24" r="9"/><circle cx="30" cy="24" r="9"/><path d="M18 20h4l4 18H14z"/></g>'),
 espada:svg('<path d="M20 1l5 8v19h-10V9z" fill="#9fc6ea" stroke="#1d3a5a" stroke-width="2"/><path d="M8 27h24v5H8z" fill="#f0a818"/><path d="M17 32h6v7h-6z" fill="#8d5119"/>'),
 basto:svg('<path d="M11 36l-5-5 17-20c2-7 8-10 12-7s1 10-6 12z" fill="#7a9b2f" stroke="#3a4a10" stroke-width="2"/><circle cx="17" cy="17" r="3" fill="#c0d96a"/><circle cx="27" cy="25" r="3" fill="#c0d96a"/>'),
 oro:svg('<circle cx="20" cy="20" r="17" fill="#ffc12e" stroke="#9a6100" stroke-width="3"/><circle cx="20" cy="20" r="9" fill="#fff1a8" stroke="#c4261c" stroke-width="3"/>'),
 copa:svg('<path d="M8 4h24c0 14-5 20-12 20S8 18 8 4z" fill="#e0392f" stroke="#7a130d" stroke-width="2"/><path d="M18 23h4v10h-4zM10 33h20v5H10z" fill="#f0a818"/>')};
const NAME={ouros:'ouros',copas:'copas',espadas:'espadas',paus:'paus',espada:'espadas',basto:'bastos',oro:'ouros',copa:'copas'};
const face=(c,tag='span',parent,cls='')=>{const e=el(tag,'crd '+(['ouros','copas'].includes(c.s)?'red ':'')+cls,parent);
  e.innerHTML=`<b>${c.r}</b><span class="s1">${SUIT[c.s]}</span><span class="s2">${SUIT[c.s]}</span>`;e.setAttribute('aria-label',`${c.r} de ${NAME[c.s]}`);return e};
const back=(parent,tag='span',cls='')=>{const e=el(tag,'crd back '+cls,parent);e.setAttribute('aria-label','Carta virada');return e};

/* ---------- vira cor ---------- */
const COLORS=['Vermelho','Azul','Verde','Amarelo'],MARKS=['▲','●','■','◆'];
const VC={
  deck(){const d=[];for(let c=0;c<4;c++){d.push({c,v:'0'});for(const v of ['1','2','3','4','5','6','7','8','9','Ø','⇄','+2'])d.push({c,v},{c,v})}
    for(let i=0;i<4;i++)d.push({c:4,v:'★'},{c:4,v:'+4'});return d},
  // o +4 só vale para quem não tem nenhuma carta da cor da vez
  can(card,top,color,hand){if(card.v==='+4')return!hand.some(x=>x.c===color);if(card.c===4)return true;return card.c===color||card.v===top.v},
};
R.viracor=VC;
/* vira cor online (2 a 4 pessoas): todos os aparelhos refazem a partida lance a lance, na mesma ordem */
function viracorOnline(){
  const O=window.BZOnline,ses=entrarOnline('viracor','ze');if(!ses)return;
  const N=ses.max,who=ses.nomes;
  let deck=[],pile=[],hands=[],color=0,turn=-1,dir=1,over=false,drawn=null,wild=null,round=0;
  setPanel(()=>[['Tempo',sw.text],...who.map((nm,i)=>[i===ses.eu?'Você':nm.slice(0,7),(hands[i]||[]).length]),['Monte',deck.length,1]]);
  const ze=el('span','tag'),table=el('div','mesa'),mid=el('div','row',table),colorTag=el('span','tag',table),act=el('div','chips'),mine=el('div','hand');
  const card=(c,tag,parent,cls='')=>{const e=el(tag,`crd vc c${c.c} ${cls}`,parent);const m=c.c<4?MARKS[c.c]:'';e.innerHTML=`<i>${m}</i><b>${c.v}</b>`;
    e.setAttribute('aria-label',`${c.v}${c.c<4?' '+COLORS[c.c]:' coringa'}`);return e};
  const button=(label,fn)=>{const b=el('button','',act);b.textContent=label;b.onclick=fn};
  const step=(from,k,d=dir)=>((from+d*k)%N+N)%N;
  // monte esgotado: a pilha (menos a de cima) é embaralhada de novo, igual em todos os aparelhos
  const refilled=()=>{if(deck.length||pile.length<2)return{deck,pile};const top=pile[pile.length-1],rest=pile.slice(0,-1);
    return{deck:O.semeado((ses.semente+rest.length*7919+round)>>>0,()=>shuffle(rest)),pile:[top]}};
  const peek=()=>{const r=refilled();return r.deck[r.deck.length-1]};
  function take(seat,n){for(let i=0;i<n;i++){const r=refilled();deck=r.deck;pile=r.pile;if(deck.length)hands[seat].push(deck.pop())}}
  const top=()=>pile[pile.length-1];
  function render(){
    const my=ses.eu,myTurn=turn===my&&!over&&!ses.pendente&&!wild;
    ze.textContent=who.map((nm,i)=>i===my?'':`${nm}: ${(hands[i]||[]).length}`).filter(Boolean).join(' · ')+` · Monte: ${deck.length}`;
    mid.innerHTML='';if(pile.length){back(mid,'button').onclick=buy;card(top(),'span',mid,'play');colorTag.textContent=`Cor da vez: ${MARKS[color]} ${COLORS[color]}`}else colorTag.textContent='Preparando a mesa…';
    mine.innerHTML='';
    (hands[my]||[]).forEach((c,i)=>{const ok=myTurn&&(drawn===null||drawn===c)&&VC.can(c,top(),color,hands[my]);card(c,'button',mine,ok?'fits':'dim').onclick=()=>ok&&play(i)});
    act.innerHTML='';
    if(wild)COLORS.forEach((n,i)=>button(`${MARKS[i]} ${n}`,()=>{const f=wild;wild=null;f(i)}));
    else if(myTurn){if(drawn===null)button('Comprar carta',buy);else button('Passar a vez',()=>{drawn=null;ses.enviar({p:1,nv:step(my,1)})})}
    if(!over&&turn>=0)vezOn(ses,turn,dir===1?'sentido →':'sentido ←');else if(!over)info('Preparando a mesa…');
    hud();
  }
  function buy(){const my=ses.eu;if(over||turn!==my||ses.pendente||wild||drawn!==null||!pile.length)return;
    sw.start();const c=peek();ses.enviar({d:1,nv:c&&VC.can(c,top(),color,[...hands[my],c])?my:step(my,1)})}
  function play(i){
    const my=ses.eu,c=hands[my][i];
    if(c.c===4&&!wild){wild=col=>play2(i,col);render();return info('Escolha a nova cor')}
    play2(i,undefined);
  }
  function play2(i,col){
    const my=ses.eu,c=hands[my][i];sw.start();drawn=null;
    if(hands[my].length===1)return ses.enviar({i,z:1,...(col!==undefined?{col}:{})});
    let d=dir,k=1;
    if(c.v==='⇄'){if(N===2)k=2;else d=-dir}
    else if(c.v==='Ø'||c.v==='+2'||c.v==='+4')k=2;
    ses.enviar({i,nv:step(my,k,d),...(col!==undefined?{col}:{})});
  }
  function applyOn(l){
    const m=l.m;
    if(m.r!==undefined){
      round=m.r;deck=O.semeado((ses.semente+round*7919)>>>0,()=>shuffle(VC.deck()));pile=[];hands=Array.from({length:N},()=>[]);dir=1;over=false;drawn=null;wild=null;
      for(let k=0;k<7;k++)for(let s=0;s<N;s++)hands[s].push(deck.pop());
      while(!/^[0-9]$/.test(deck[deck.length-1].v))deck.unshift(deck.pop());
      pile.push(deck.pop());color=pile[0].c;turn=m.nv;return render();
    }
    if(m.o||over||!hands[l.s])return;
    const seat=l.s;
    if(m.d){take(seat,1);FX.play('carta');const c=hands[seat][hands[seat].length-1];
      drawn=VC.can(c,top(),color,hands[seat])&&seat===ses.eu?c:null;turn=m.nv;
      if(seat===ses.eu&&drawn)info('Você pode jogar a carta comprada');return render()}
    if(m.p){drawn=null;turn=m.nv;return render()}
    const c=hands[seat][m.i];if(!c)return;
    FX.play(c.v==='+4'||c.v==='+2'?'captura':'carta');hands[seat].splice(m.i,1);pile.push(c);color=c.c<4?c.c:(m.col>=0&&m.col<4?m.col:0);drawn=null;
    if(['+2','+4','Ø','⇄'].includes(c.v))window.BZP.grito({'+2':'+2!','+4':'+4!','Ø':'BLOQUEOU!','⇄':'INVERTEU!'}[c.v],{tom:c.v==='+4'?'vermelho':['vermelho','azul','verde','ouro'][color]||'ouro',carta:{v:c.v,cor:['#d8392f','#2377c9','#2f9e44','#e0a400'][color]||'#222'}});
    if(!hands[seat].length){over=true;turn=-1;sw.stop();render();return ses.relatar(seat)}
    if(c.v==='⇄'&&N>2)dir=-dir;
    const nxt=step(seat,(c.v==='Ø'||(c.v==='⇄'&&N===2)||c.v==='+2'||c.v==='+4')?2:1);
    if(c.v==='+2')take(step(seat,1),2);
    if(c.v==='+4')take(step(seat,1),4);
    turn=m.nv!==undefined?m.nv:nxt;
    render();
  }
  ses.aoFim=f=>{over=true;sw.stop();const r=O.descreverFim(f);done(r.kind,r.title,`<p>${r.text||''}</p>`,false,700)};
  ses.aoNovaRodada=()=>restart();
  ses.ouvirTodos(applyOn);
  if(ses.rq===0)ses.abrirRodada(0);
  render();
}
function viracor(){
  const quem=modeChips('viracor',['ze','1x1','online']);if(quem==='online')return viracorOnline();
  const duo=quem==='1x1',who=names(quem);
  const level=get('viracor-nivel','medio'),rk='viracor-tempo'+(level==='medio'?'':'-'+level);
  levelChips('viracor',level);
  // no 1x1 a mão mostrada é a de quem está com o celular
  let view=0,hidden=duo;
  let best=get(rk,0),deck=shuffle(VC.deck()),pile=[],hands=[[],[]],color=0,turn=0,over=false,moves=0,armed=false,drawn=null,wild=null;
  const draw=(who,n)=>{for(let i=0;i<n;i++){if(!deck.length){const top=pile.pop();deck=shuffle(pile);pile=[top]}if(deck.length)hands[who].push(deck.pop())}};
  draw(0,7);draw(1,7);
  while(!/^[0-9]$/.test(deck[deck.length-1].v))deck.unshift(deck.pop());
  pile.push(deck.pop());color=pile[0].c;
  setPanel(()=>[['Tempo',sw.text],[duo?names(quem)[0]:'Você',hands[0].length],[duo?names(quem)[1]:'Seu Zé',hands[1].length],['Recorde',duo?'1x1':best?clock(best):'—',1]]);
  const ze=el('span','tag'),table=el('div','mesa'),mid=el('div','row',table),colorTag=el('span','tag',table),act=el('div','chips'),mine=el('div','hand');
  const card=(c,tag,parent,cls='')=>{const e=el(tag,`crd vc c${c.c} ${cls}`,parent);const m=c.c<4?MARKS[c.c]:'';e.innerHTML=`<i>${m}</i><b>${c.v}</b>`;
    e.setAttribute('aria-label',`${c.v}${c.c<4?' '+COLORS[c.c]:' coringa'}`);return e};
  const button=(label,fn,on)=>{const b=el('button','',act);b.textContent=label;if(on!==undefined)b.setAttribute('aria-pressed',on);b.onclick=fn};
  function render(){
    const opp=1-view,mineTurn=turn===view&&!over&&!hidden;
    ze.textContent=`${who[opp]}: ${hands[opp].length} carta${hands[opp].length===1?'':'s'} · Monte: ${deck.length}`;
    mid.innerHTML='';back(mid,'button').onclick=buy;card(pile[pile.length-1],'span',mid,'play');
    colorTag.textContent=`Cor da vez: ${MARKS[color]} ${COLORS[color]}`;
    mine.innerHTML='';
    if(!hidden)hands[view].forEach((c,i)=>{const ok=mineTurn&&!wild&&(drawn===null||drawn===c)&&VC.can(c,pile[pile.length-1],color,hands[view]);
      card(c,'button',mine,ok?'fits':'dim').onclick=()=>ok&&play(view,i)});
    act.innerHTML='';
    if(wild){COLORS.forEach((n,i)=>button(`${MARKS[i]} ${n}`,()=>{const f=wild;wild=null;f(i)}))}
    else if(mineTurn){
      if(drawn===null)button('Comprar carta',buy);else button('Passar a vez',()=>{drawn=null;pass(1-view)});
      if(hands[view].length===2)button('Última!',()=>{armed=!armed;render()},armed)}
    hud();
  }
  // esconde a mão, mostra a mesa um instante e chama o outro jogador
  function handOff(note){hidden=true;render();info(note);later(()=>passPhone(who[turn],note,()=>{view=turn;hidden=false;render();info(`${who[turn]}, sua vez`)}),800)}
  function pass(to,note){
    const from=turn;turn=to;armed=false;
    if(duo&&to!==view&&!over)return handOff(note||`${who[from]} passou a vez`);
    render();if(over)return;
    if(!duo&&turn===1){info('Seu Zé está pensando...');later(zeTurn,900)}else info(duo?`${who[turn]}, sua vez`:'Sua vez');
  }
  const human=()=>duo||turn===0;
  function buy(){if(!human()||hidden||over||wild||drawn!==null)return;FX.play('carta');sw.start();const me=turn;draw(me,1);const c=hands[me][hands[me].length-1];
    if(VC.can(c,pile[pile.length-1],color,hands[me])){drawn=c;render();info('Você pode jogar a carta comprada')}else pass(1-me,`${who[me]} comprou e passou`)}
  function play(player,i,chosen){
    const c=hands[player][i],mineMove=duo||player===0;
    if(mineMove&&c.c===4&&chosen===undefined){wild=col=>play(player,hands[player].indexOf(c),col);render();return info('Escolha a nova cor')}
    FX.play(c.v==='+4'||c.v==='+2'?'captura':'carta');if(!duo&&'+2+4Ø⇄'.includes(c.v))FX.ze(player?'zebom':'voce',.6);
    sw.start();hands[player].splice(i,1);pile.push(c);color=c.c<4?c.c:chosen;drawn=null;
    const other=1-player;let note='';
    if(['+2','+4','Ø','⇄'].includes(c.v))window.BZP.grito({'+2':'+2!','+4':'+4!','Ø':'BLOQUEOU!','⇄':'INVERTEU!'}[c.v],{tom:c.v==='+4'?'vermelho':['vermelho','azul','verde','ouro'][color]||'ouro',carta:{v:c.v,cor:['#d8392f','#2377c9','#2f9e44','#e0a400'][color]||'#222'}});
    if(mineMove){moves++;if(hands[player].length===1&&!armed){draw(player,2);note=`${duo?who[player]:'Você'} esqueceu de dizer “Última!”: +2 cartas. `}
      else if(duo&&hands[player].length===1)note=`${who[player]}: “Última!” `}
    else if(hands[1].length===1){
      if(level==='facil'&&Math.random()<.5){draw(1,2);note='Seu Zé esqueceu de dizer “Última!”: +2 cartas. '}else note='Seu Zé: “Última!” '}
    if(!hands[player].length)return finish(player);
    let again=c.v==='Ø'||c.v==='⇄';
    if(c.v==='+2'){draw(other,2);again=true}
    if(c.v==='+4'){draw(other,4);again=true}
    const shown=`${c.v}${' '+COLORS[color].toLowerCase()}`;
    pass(again?player:other,note+`${who[player]} jogou ${shown}`);
    if(!hidden&&(note||again))info(note+(again?(duo?`${who[player]} joga de novo`:player===0?'Você joga de novo':'Seu Zé joga de novo'):''));
  }
  function zeTurn(){
    const h=hands[1],top=pile[pile.length-1];
    const most=()=>{const n=[0,0,0,0];h.forEach(c=>c.c<4&&n[c.c]++);return n.indexOf(Math.max(...n))};
    // fácil joga qualquer carta; médio guarda os coringas; difícil também ataca quando você está acabando
    const danger=hands[0].length<=3,same=c=>h.filter(x=>x.c===c.c).length;
    const rank=c=>level==='facil'?Math.random():(c.c===4?(level==='dificil'&&danger?200:-100):0)+
      (level==='dificil'?('+2Ø⇄'.includes(c.v)?(danger?100:5):0)+same(c)*3+(+c.v||0)/10:0);
    const find=()=>{const ok=h.map((c,i)=>i).filter(i=>VC.can(h[i],top,color,h));ok.sort((a,b)=>rank(h[b])-rank(h[a]));return ok.length?ok[0]:-1};
    let i=find();if(i<0){draw(1,1);i=find()}
    if(i<0){pass(0);return info('Seu Zé comprou e passou. Sua vez!')}
    const c=h[i];if(c.c===4){const col=level==='facil'?rnd(4):most();play(1,i,col);if(!over)info(`Seu Zé escolheu ${COLORS[col]}`)}else play(1,i);
  }
  function finish(w){
    over=true;turn=-1;sw.stop();hidden=duo;render();const record=!duo&&w===0&&!FX.used&&(!best||sw.ms<best);if(record){best=sw.ms;put(rk,best)}
    if(duo)return done('win',`${who[w]} venceu!`,`<p>${who[w]} ficou sem cartas.</p>`,false);
    done(w===0?'win':'lose',w===0?'Você venceu!':'Seu Zé venceu',`<p>${w===0?'Você ficou sem cartas.':'O Seu Zé ficou sem cartas.'}</p><p>O recorde é a vitória mais rápida.</p>`,record);
  }
  hint(()=>{if(over||hidden||wild||!human())return false;const h=hands[view],top=pile[pile.length-1];
    const ok=h.map((c,i)=>i).filter(i=>(drawn===null||drawn===h[i])&&VC.can(h[i],top,color,h)).sort((a,b)=>(h[a].c===4)-(h[b].c===4));
    if(!ok.length){info('Nada serve: compre do monte');return FX.mark(mid.firstChild)}
    info(h.length===2?'Jogue esta, mas antes toque em Última!':'Boa carta para jogar');return FX.mark(mine.children[ok[0]])});
  if(duo)handOff(who[0]+' começa');else{render();info('Sua vez: mesma cor, mesmo número ou coringa')}
}

/* ---------- truco ---------- */
const TR={
 paulista:{name:'Paulista',target:12,values:[1,3,6,9,12],calls:['','Truco','Seis','Nove','Doze'],
   deck:()=>{const d=[];for(const r of ['4','5','6','7','Q','J','K','A','2','3'])for(const s of ['ouros','espadas','copas','paus'])d.push({r,s});return d},
   // ordem: manilhas (ouros, espadas, copas, paus) acima das comuns
   power(c,vira){const o=['4','5','6','7','Q','J','K','A','2','3'];const man=o[(o.indexOf(vira.r)+1)%10];
     return c.r===man?100+['ouros','espadas','copas','paus'].indexOf(c.s):o.indexOf(c.r)}},
 gaucho:{name:'Gaúcho',target:24,values:[1,2,3,4],calls:['','Truco','Retruco','Vale quatro'],
   deck:()=>{const d=[];for(const r of ['1','2','3','4','5','6','7','10','11','12'])for(const s of ['espada','basto','oro','copa'])d.push({r,s});return d},
   power(c){const k=c.r+c.s;const top={'1espada':14,'1basto':13,'7espada':12,'7oro':11}[k];if(top)return top;
     return{'3':10,'2':9,'1':8,'12':7,'11':6,'10':5,'7':4,'6':3,'5':2,'4':1}[c.r]}}};
const pts=c=>+c.r>=10?0:+c.r;
const envido=h=>{let best=Math.max(...h.map(pts));for(let i=0;i<3;i++)for(let j=i+1;j<3;j++)if(h[i].s===h[j].s)best=Math.max(best,20+pts(h[i])+pts(h[j]));return best};
const hasFlor=h=>h.every(c=>c.s===h[0].s);
const flor=h=>20+h.reduce((n,c)=>n+pts(c),0);
// r: resultado de cada vaza (0, 1 ou 'e' de empate). Devolve o vencedor da mão, null se segue, -1 se ninguém leva
function handWinner(r,mano,gaucho){
  if(r.length<2)return null;
  for(const p of [0,1])if(r.filter(x=>x===p).length>=2)return p;
  if(r[0]==='e'&&r[1]!=='e')return r[1];
  if(r[0]!=='e'&&r[1]==='e')return r[0];
  if(r.length<3)return null;
  if(r[2]!=='e')return r[2];
  return r[0]!=='e'?r[0]:gaucho?mano:-1;
}
R.truco={TR,envido,flor,hasFlor,handWinner};
/* truco online (2 pessoas, paulista, até 12): sem mão de onze nem mão de ferro; cada aparelho refaz a mão lance a lance */
function trucoOnline(){
  const O=window.BZOnline,ses=entrarOnline('truco','ze');if(!ses)return;
  const V=TR.paulista,who=ses.nomes,T=V.target;
  const score=[0,0];let mano=0,handNo=0,H=[[],[]],vira=null,table=[null,null],tricks=[],level=0,holder=null,pending=null,turn=-1,playTurn=-1,locked=false,over=false,round=0,msg='';
  const q=[];
  setPanel(()=>[['Tempo',sw.text],[ses.eu===0?'Você':who[0].slice(0,8),score[0]+'/'+T],[ses.eu===1?'Você':who[1].slice(0,8),score[1]+'/'+T],['Vale',V.values[level],1]]);
  const head=el('span','tag'),oppRow=el('div','row zecards'),felt=el('div','mesa'),mid=el('div','row',felt),marks=el('span','tag',felt),act=el('div','chips'),mine=el('div','hand');
  const button=(label,fn)=>{const b=el('button','',act);b.textContent=label;b.onclick=()=>{sw.start();fn()}};
  const canRaise=p=>level<V.values.length-1&&holder!==1-p;
  function render(){
    const my=ses.eu,opp=1-my,actor=!over&&!locked&&!ses.pendente&&turn===my;
    head.textContent=vira?`Vale ${V.values[level]} · Mão: ${who[mano]}`:'Preparando a mesa…';
    oppRow.innerHTML='';H[opp].forEach(()=>back(oppRow));
    mid.innerHTML='';
    if(vira){const w=el('span','tag',mid);w.textContent='Vira';face(vira,'span',mid)}
    for(const p of [opp,my]){if(table[p])face(table[p],'span',mid,'play');else el('span','crd slot',mid)}
    marks.textContent='Vazas: '+(tricks.length?tricks.map(t=>t==='e'?'empate':(t===my?'você':who[t])).join(' · '):'—');
    mine.innerHTML='';
    H[my].forEach((c,i)=>{const can=actor&&!pending&&playTurn===my;face(c,'button',mine,can?'fits':'').onclick=()=>can&&(sw.start(),playCard(i))});
    act.innerHTML='';
    if(actor){
      if(pending){button('Aceitar',()=>send({a:1,nv:playTurn}));button('Correr',run);
        if(pending.level<V.values.length-1)button(V.calls[pending.level+1]+'!',()=>send({t:1,nv:1-my}))}
      else{if(canRaise(my))button(V.calls[level+1]+'!',()=>send({t:1,nv:opp}));if(level>0||tricks.length)button('Correr',run)}
    }
    if(!over&&!locked){if(msg)info(msg);else if(turn>=0)vezOn(ses,turn,pending?`${V.calls[pending.level].toUpperCase()}!`:'')}
    hud();
  }
  const send=m=>{if(!ses.pendente)ses.enviar(m)};
  // o que acontece depois da mão: pontos, e quem começa a próxima (ou o fim da partida)
  const afterHand=(w,v)=>{const s=score.slice();if(w!==null&&w>=0)s[w]+=v;return w!==null&&w>=0&&s[w]>=T?{z:1}:{nv:1-mano}};
  function run(){const my=ses.eu;send({c:1,...afterHand(1-my,V.values[level])})}
  function playCard(i){
    const my=ses.eu,c=H[my][i];
    if(table[1-my]===null)return send({i,nv:1-my});
    // table[my] ainda está vazio aqui: usa a carta que vai ser jogada
    const A=V.power(my===0?c:table[0],vira),B=V.power(my===1?c:table[1],vira),tt=A>B?0:B>A?1:'e',w2=handWinner(tricks.concat([tt]),mano,false);
    if(w2===null)return send({i,nv:tt==='e'?mano:tt});
    send({i,...afterHand(w2<0?null:w2,V.values[level])});
  }
  function deal(){
    handNo++;const d=O.semeado((ses.semente+handNo*7919+round*104729)>>>0,()=>shuffle(V.deck()));
    H=[d.slice(0,3),d.slice(3,6)];vira=d[6];table=[null,null];tricks=[];level=0;holder=null;pending=null;msg='';turn=playTurn=mano;
  }
  function endHand(w,v,text,m){
    locked=true;pending=null;
    if(w!==null&&w>=0){score[w]+=v;FX.play(w===ses.eu?'certo':'erro')}
    msg=text+(w!==null&&w>=0?` ${who[w]} +${v}.`:'');render();info(msg);
    if(w!==null&&w>=0&&score[w]>=T){over=true;sw.stop();hud();return ses.relatar(w)}
    later(()=>{locked=false;mano=1-mano;deal();render();pump()},1200);
  }
  function apply(l){
    const m=l.m,seat=l.s;
    if(m.r!==undefined){round=m.r;score[0]=score[1]=0;handNo=0;mano=m.nv;over=false;locked=false;deal();return render()}
    if(m.o||over||!vira)return;
    if(m.t){if(pending&&pending.by===seat)return;
      if(pending){level=pending.level;holder=seat}
      pending={by:seat,level:level+1};FX.play('grito');window.BZP.grito(V.calls[level+1].toUpperCase()+'!',{tom:'vermelho',sub:who[seat]});turn=m.nv;msg='';return render()}
    if(m.a){if(!pending)return;level=pending.level;holder=seat;pending=null;msg=`${who[seat]} aceitou: vale ${V.values[level]}`;turn=m.nv;return render()}
    if(m.c){const w=1-seat,v=V.values[level];return endHand(w,v,`${who[seat]} correu.`,m)}
    const c=H[seat]&&H[seat][m.i];if(!c||pending||playTurn!==seat)return;
    FX.play('carta');H[seat].splice(m.i,1);table[seat]=c;msg='';
    if(table[1-seat]===null){playTurn=turn=1-seat;return render()}
    const a=V.power(table[0],vira),b=V.power(table[1],vira),t=a>b?0:b>a?1:'e';tricks.push(t);
    const w=handWinner(tricks,mano,false);
    if(w===null){render();locked=true;info(t==='e'?'Vaza empatada':`${who[t]} levou a vaza`);
      later(()=>{locked=false;table=[null,null];playTurn=turn=m.nv;render();pump()},1100);return}
    render();
    endHand(w<0?null:w,V.values[level],w<0?'Três empates: ninguém leva.':`${who[w]} levou a mão.`,m);
  }
  function pump(){while(q.length&&!locked)apply(q.shift())}
  ses.ouvirTodos(l=>{q.push(l);pump()});
  ses.aoFim=f=>{over=true;sw.stop();const r=O.descreverFim(f);done(r.kind,r.title,`<p><b>${score[0]}</b> a <b>${score[1]}</b></p>${r.text?`<p>${r.text}</p>`:''}`,false,1200)};
  ses.aoNovaRodada=()=>restart();
  if(ses.rq===0)ses.abrirRodada(0);
  render();
}
function truco(){
  const quem=modeChips('truco',['ze','1x1','online']);if(quem==='online')return trucoOnline();
  const duo=quem==='1x1';
  const kind=get('truco-tipo','paulista'),V=TR[kind],G=kind==='gaucho',flag=get('truco-flor',true),useFlor=G&&flag;
  const skill=get('truco-nivel','medio'),rk='truco-tempo-'+kind+(skill==='medio'?'':'-'+skill);let best=get(rk,0);
  levelChips('truco',skill);
  chips([['paulista','Paulista'],['gaucho','Gaúcho']],kind,v=>{put('truco-tipo',v);restart()},{key:'tipo',title:'Tipo de truco'});
  chips([[true,'Com flor'],[false,'Sem flor']],flag,v=>{put('truco-flor',v);restart()},{key:'flor',title:'Flor',show:d=>d.tipo==='gaucho'});
  // view = de quem é a mão na tela (sempre 0 contra o Seu Zé)
  let view=0,hidden=duo;
  // fácil aceita quase tudo e nunca blefa; difícil corre na hora certa e aumenta mais
  const ZE={facil:{raise:.95,call:.9,accept:.25,bluff:0,random:.6,env:-3},medio:{raise:.82,call:.78,accept:.42,bluff:.06,random:0,env:0},dificil:{raise:.78,call:.72,accept:.5,bluff:.12,random:0,env:1}}[skill];
  const score=[0,0];let mano=0,H,vira,played,table,tricks,turn,level,holder,pending,env,over=false,blind=false,locked=false,handNo=0,noRaise=0,words='';
  setPanel(()=>[['Tempo',sw.text],[duo?names(quem)[0]:'Você',score[0]+'/'+V.target],[duo?names(quem)[1]:'Seu Zé',score[1]+'/'+V.target],['Recorde',duo?'1x1':best?clock(best):'—',1]]);
  const head=el('span','tag'),zeRow=el('div','row zecards'),felt=el('div','mesa'),mid=el('div','row',felt),marks=el('span','tag',felt),act=el('div','chips'),mine=el('div','hand');
  const button=(label,fn)=>{const b=el('button','',act);b.textContent=label;b.onclick=()=>{sw.start();fn()}};
  const say=t=>{words=t;info(t)};
  const who=p=>names(quem)[p];
  // no 1x1, esconde as cartas e chama quem precisa agir agora
  function need(p,note,fn){
    if(!duo||(p===view&&!hidden)){fn&&fn();return}
    hidden=true;render();info(note||words);
    later(()=>passPhone(who(p),note||words,()=>{view=p;hidden=false;render();info(note||words||`${who(p)}, sua vez`);fn&&fn()}),800);
  }
  function render(){
    head.textContent=`Vale ${V.values[level]} · Mão: ${who(mano)}`;
    zeRow.innerHTML='';H[1-view].forEach(()=>back(zeRow));
    mid.innerHTML='';
    if(vira){const w=el('span','tag',mid);w.textContent='Vira';face(vira,'span',mid)}
    for(const p of [1-view,view]){if(table[p])face(table[p],'span',mid,'play');else el('span','crd slot',mid)}
    marks.textContent='Vazas: '+(tricks.length?tricks.map(t=>t==='e'?'empate':who(t)).join(' · '):'—');
    mine.innerHTML='';
    if(!hidden)H[view].forEach((c,i)=>{const can=turn===view&&!pending&&!over&&!locked;(blind?back(mine,'button',can?'fits':''):face(c,'button',mine,can?'fits':'')).onclick=()=>can&&(sw.start(),playCard(view,i))});
    actions();hud();
  }
  const firstOpen=p=>G&&!env.done&&!tricks.length&&!played[p]&&level===0||G&&!env.done&&!tricks.length&&!played[p]&&pending&&pending.type==='truco';
  const canRaise=p=>noRaise!==handNo&&!blind&&!locked&&level<V.values.length-1&&holder!==1-p;
  function actions(){
    act.innerHTML='';if(over||locked||hidden)return;
    const me=view,him=1-view;
    if(pending){
      if(pending.by!==him)return;
      if(pending.type==='truco'){
        button('Aceitar',()=>accept(me));button('Correr',()=>run(me));
        if(pending.level<V.values.length-1)button(V.calls[pending.level+1]+'!',()=>{level=pending.level;holder=me;callTruco(me)});
        if(firstOpen(me))envButtons(me);
      }else if(pending.type==='envido'){button('Quero',()=>envAccept());button('Não quero',()=>envRefuse(me));envButtons(me)}
      else{button('Jogar (vale 3)',()=>{pending=null;level=1;say('Mão de onze valendo 3');duo?need(turn,words,next):next()});button('Correr',()=>{pending=null;point(him,1,`${who(me)} correu da mão de onze.`)})}
      return;
    }
    if(turn!==me)return;
    if(canRaise(me))button(V.calls[level+1]+'!',()=>callTruco(me));
    if(firstOpen(me))envButtons(me);
    if(level>0||tricks.length)button('Correr',()=>run(me));
  }
  function envButtons(p){
    const l=env.list;
    if(l.filter(x=>x==='E').length<2&&!l.includes('R')&&!l.includes('F'))button('Envido',()=>callEnvido(p,'E'));
    if(!l.includes('R')&&!l.includes('F'))button('Real envido',()=>callEnvido(p,'R'));
    if(!l.includes('F'))button('Falta envido',()=>callEnvido(p,'F'));
  }
  const envValue=l=>l.includes('F')?V.target-Math.max(...score):l.reduce((n,x)=>n+(x==='E'?2:3),0);
  function callEnvido(p,x){
    if(pending&&pending.type==='truco')env.truco=pending;
    const prev=env.list.length?envValue(env.list):1;
    env.list.push(x);pending={type:'envido',by:p,prev};FX.play('grito');if(!duo&&p===1)FX.ze('grito');
    say(`${who(p)}: ${{E:'Envido',R:'Real envido',F:'Falta envido'}[x]}!`);render();
    if(duo)need(1-p);else if(p===0)later(zeEnvido,900);
  }
  function envDone(){env.done=true;pending=env.truco;env.truco=null}
  function envAccept(){
    const v=envValue(env.list),a=envido(H[0].concat(played.cards[0])),b=envido(H[1].concat(played.cards[1]));
    const w=a>b?0:b>a?1:mano;envDone();
    if(!give(w,v,`Envido: ${who(0)} ${a}, ${who(1)} ${b}. ${who(w)} +${v}.`))resume();
  }
  function envRefuse(p){const v=pending.prev;envDone();if(!give(1-p,v,`${who(p)} não quis o envido: ${who(1-p)} +${v}.`))resume()}
  // dá pontos no meio da mão; devolve true se a partida acabou
  function give(w,v,text){score[w]+=v;say(text);hud();if(score[w]>=V.target){finish(w,text);return true}return false}
  function resume(){
    render();
    if(duo)return need(pending?1-pending.by:turn);
    if(pending){if(pending.by===0)later(()=>zeAnswer(),900)}else if(turn===1)later(zeTurn,1300)}
  function callTruco(p){
    pending={type:'truco',by:p,level:level+1};FX.play('grito');if(!duo&&p===1)FX.ze('grito');window.BZP.grito(V.calls[level+1].toUpperCase()+'!',{tom:'vermelho',sub:who(p)});say(`${who(p)}: ${V.calls[level+1].toUpperCase()}!`);render();
    if(duo)need(1-p);else if(p===0)later(zeAnswer,900);
  }
  function accept(p){const q=pending;pending=null;level=q.level;holder=p;say(`${who(p)} aceitou: vale ${V.values[level]}`);render();if(duo)need(turn);else if(turn===1)later(zeTurn,900)}
  function run(p){const v=V.values[level];pending=null;point(1-p,v,`${who(p)} correu.`)}
  // força da mão do Seu Zé, de 0 a 1
  const strength=()=>{const max=G?14:103;const v=H[1].concat(played.cards[1]).map(c=>{const x=V.power(c,vira);return G?x/14:x>=100?.85+(x-100)*.05:x/12});
    v.sort((a,b)=>b-a);return v[0]*.6+(v[1]||0)*.4+(tricks.filter(t=>t===1).length*.15)-(tricks.filter(t=>t===0).length*.1)};
  function zeAnswer(){
    if(!pending||pending.type!=='truco')return;
    if(firstOpen(1)&&envido(H[1])>=29&&!env.list.length)return callEnvido(1,'E');
    const s=strength();
    if(s>ZE.raise&&pending.level<V.values.length-1){level=pending.level;holder=1;return callTruco(1)}
    if(s>ZE.accept||Math.random()<ZE.bluff*2)return accept(1);
    run(1);
  }
  function zeEnvido(){
    if(!pending||pending.type!=='envido')return;
    const e=envido(H[1].concat(played.cards[1]));
    if(e>=31+ZE.env&&skill!=='facil'&&!env.list.includes('R')&&!env.list.includes('F'))return callEnvido(1,'R');
    if(e>=(env.list.includes('F')?30:env.list.length>1?28:25)+ZE.env)return envAccept();
    envRefuse(1);
  }
  function zeTurn(){
    if(over||pending||turn!==1||locked)return;
    if(firstOpen(1)&&!env.list.length&&envido(H[1])>=28)return callEnvido(1,'E');
    const s=strength();
    if(canRaise(1)&&(s>ZE.call&&Math.random()<.6||Math.random()<ZE.bluff))return callTruco(1);
    const p=c=>V.power(c,vira),sorted=H[1].map((c,i)=>i).sort((a,b)=>p(H[1][a])-p(H[1][b]));
    let i;
    if(table[0]){const win=sorted.find(k=>p(H[1][k])>p(table[0]));i=win!==undefined?win:sorted[0]}
    else i=tricks.length?sorted[sorted.length-1]:sorted[Math.min(1,sorted.length-1)];
    // no difícil, depois de ganhar a primeira ele guarda a carta forte; se perdeu, sai com a maior
    if(skill==='dificil'&&!table[0]&&tricks[0]===1)i=sorted[0];
    playCard(1,blind||Math.random()<ZE.random?rnd(H[1].length):i);
  }
  function next(){render();if(!duo&&turn===1)later(zeTurn,900);else if(!words)info(duo?`${who(turn)}, sua vez`:'Sua vez')}
  function playCard(p,i){
    FX.play('carta');const c=H[p].splice(i,1)[0];table[p]=c;played[p]=true;played.cards[p].push(c);words='';
    if(table[1-p]===null){turn=1-p;
      if(duo)return need(turn,`${who(p)} jogou. ${who(turn)}, sua vez`);
      info(turn?'Seu Zé está pensando...':'Sua vez');render();if(turn===1)later(zeTurn,900);return}
    const a=V.power(table[0],vira),b=V.power(table[1],vira),t=a>b?0:b>a?1:'e';tricks.push(t);
    turn=-1;locked=true;render();info(t==='e'?'Vaza empatada':`${who(t)} levou a vaza`);
    later(()=>{
      locked=false;const w=handWinner(tricks,mano,G);
      if(w===null){table=[null,null];turn=t==='e'?mano:t;const start=`${who(turn)} começa`;info(start);if(duo)return need(turn,start,next);next();return}
      if(w<0)return point(null,0,'Três empates: ninguém leva.');
      point(w,V.values[level],`${who(w)} levou a mão.`);
    },1100);
  }
  function point(w,v,text){
    locked=true;turn=-1;pending=null;if(w!==null)score[w]+=v;
    if(w!==null){FX.play(duo||w===0?'certo':'erro');if(!duo)FX.ze(w?'zebom':'voce',.6)}
    const msg=text+(w!==null?` ${who(w)} +${v}.`:'');hidden=duo;render();say(msg);
    if(w!==null&&score[w]>=V.target)return finish(w,msg);
    act.innerHTML='';mano=1-mano;
    button('Próxima mão',deal);
  }
  function finish(w,text){
    over=true;locked=true;sw.stop();act.innerHTML='';hud();
    const record=!duo&&w===0&&!FX.used&&(!best||sw.ms<best);if(record){best=sw.ms;put(rk,best)}
    done(duo||w===0?'win':'lose',duo?`${who(w)} venceu!`:w===0?'Você venceu!':'Seu Zé venceu',`<p>${text}</p><p><b>${score[0]}</b> a <b>${score[1]}</b></p><p>Truco ${V.name}.${duo?'':' O recorde é a vitória mais rápida.'}</p>`,record,1200);
  }
  function deal(){
    hint(()=>{
      if(over||locked||hidden)return false;
      const me=view,max=c=>{const x=V.power(c,vira);return G?x/14:x>=100?.9:x/12},v=H[me].map(max).sort((a,b)=>b-a);
      const s=(v[0]||0)*.65+(v[1]||0)*.35+tricks.filter(t=>t===me).length*.2,btn=t=>[...act.children].find(b=>b.textContent===t);
      if(pending){if(pending.by===me)return false;
        if(pending.type==='envido'){const e=envido(H[me].concat(played.cards[me])),yes=e>=27;info(`Você tem ${e} de envido: ${yes?'pode querer':'melhor não querer'}`);return FX.mark(btn(yes?'Quero':'Não quero'))}
        if(pending.type==='truco'){const yes=s>.55;info(yes?'Sua mão aguenta: aceite':'Mão fraca: melhor correr');return FX.mark(btn(yes?'Aceitar':'Correr'))}
        const yes=s>.55;info(yes?'Mão boa: jogue':'Mão fraca: melhor correr');return FX.mark(btn(yes?'Jogar (vale 3)':'Correr'))}
      if(turn!==me)return false;
      const p=c=>V.power(c,vira),sorted=H[me].map((c,i)=>i).sort((a,b)=>p(H[me][a])-p(H[me][b]));let i;
      if(table[1-me]){const win=sorted.find(k=>p(H[me][k])>p(table[1-me]));i=win!==undefined?win:sorted[0];info(win!==undefined?'Esta ganha a vaza gastando pouco':'Não dá para ganhar: jogue a mais fraca')}
      else{i=tricks.length?sorted[sorted.length-1]:sorted[Math.min(1,sorted.length-1)];info('Boa carta para sair')}
      return FX.mark(mine.children[i]);
    });
    handNo++;const d=shuffle(V.deck());H=[d.slice(0,3),d.slice(3,6)];vira=G?null:d[6];
    table=[null,null];tricks=[];played={cards:[[],[]]};level=0;holder=null;pending=null;env={list:[],done:false,truco:null};blind=false;locked=false;words='';turn=mano;hidden=duo;
    let note='';
    if(useFlor&&(hasFlor(H[0])||hasFlor(H[1]))){
      env.done=true;const f=H.map(h=>hasFlor(h)?flor(h):0),w=f[0]>f[1]?0:f[1]>f[0]?1:mano,v=f[0]&&f[1]?6:3;
      note=`FLOR! ${who(w)} +${v}.`;if(give(w,v,note)){render();return}
    }
    if(!G){const eleven=score.map(s=>s===11);
      if(eleven[0]&&eleven[1]){blind=true;note='Mão de ferro: cartas viradas!'}
      else if(duo&&(eleven[0]||eleven[1])){const p=eleven[0]?0:1;noRaise=handNo;pending={type:'onze',by:1-p};return need(p,`${who(p)}: mão de onze, veja as cartas e decida`)}
      else if(eleven[0]){noRaise=handNo;pending={type:'onze',by:1};render();return say('Mão de onze: veja suas cartas e decida')}
      else if(eleven[1]){const s=strength();if(s<.45){point(0,1,'Seu Zé correu da mão de onze.');return}level=1;locked=false;note='Seu Zé joga a mão de onze: vale 3'}
      if(eleven[0]||eleven[1])noRaise=handNo;
    }
    render();say(note||`${who(mano)} começa`);if(duo)need(turn,words);else if(turn===1)later(zeTurn,1100);
  }
  deal();
}

/* ---------- paciência ---------- */
const RANKS=['A','2','3','4','5','6','7','8','9','10','J','Q','K'],SUITS=['espadas','copas','paus','ouros'];
const PAC={
  deal(){const d=shuffle(SUITS.flatMap(s=>RANKS.map((r,n)=>({r,s,n,up:false}))));
    const tab=Array.from({length:7},(_,i)=>d.splice(0,i+1));tab.forEach(p=>p[p.length-1].up=true);
    return{stock:d,back:0,waste:[],found:[[],[],[],[]],tab}},
  red:c=>c.s==='copas'||c.s==='ouros',
  toTab(c,pile){const t=pile[pile.length-1];return t?t.up&&PAC.red(t)!==PAC.red(c)&&t.n===c.n+1:c.n===12},
  toFound(c,pile){const t=pile[pile.length-1];return t?t.s===c.s&&c.n===t.n+1:c.n===0}};
R.paciencia=PAC;
function paciencia(){
  const quem=modeChips('paciencia',['solo','online']),on=quem==='online',O=window.BZOnline;
  let ses=null;if(on){ses=entrarOnline('paciencia','solo');if(!ses)return}
  const level=on?'facil':get('paciencia-nivel','facil'),n=level==='facil'?1:3,rk='paciencia-tempo-'+level;let best=get(rk,0),passes=level==='dificil'?2:Infinity;
  if(!on)chips([['facil','Fácil'],['medio','Médio'],['dificil','Difícil']],level,v=>{put('paciencia-nivel',v);restart()});
  // online: o mesmo baralho para todos, cada um no seu tabuleiro; vence quem sobe as 52 cartas primeiro
  let st=on?O.semeado(ses.semente,()=>PAC.deal()):PAC.deal(),sel=null,moves=0,over=false;const history=[];
  setPanel(()=>[['Tempo',sw.text],['Jogadas',moves],['Na base',st.found.flat().length+'/52'],on?['Online',ses.max+' jogando',1]:['Recorde',best?clock(best):'—',1]]);
  const board=el('div','sol'),act=el('div','chips');
  const button=(label,fn,off)=>{const b=el('button','',act);b.textContent=label;b.disabled=!!off;b.onclick=fn};
  let W=330,H=380;
  const list=(k,i)=>k==='tab'?st.tab[i]:k==='found'?st.found[i]:st.waste;
  function render(){
    board.innerHTML='';const gap=4,cw=Math.min(Math.floor((W-gap*6)/7),64),ch=Math.round(cw*1.4),x0=(W-cw*7-gap*6)/2,X=i=>x0+i*(cw+gap);
    board.style.setProperty('--cw',cw+'px');
    const put_=(e,x,y)=>{e.style.left=x+'px';e.style.top=y+'px';return e};
    const slot=(x,y,fn,cls='')=>{const e=put_(el('button','crd slot '+cls,board),x,y);e.setAttribute('aria-label','Espaço vazio');e.onclick=fn};
    if(st.stock.length){const e=put_(back(board,'button'),X(0),0);e.onclick=draw}else slot(X(0),0,draw,st.back<passes?'stock-empty':'');
    const show=st.waste.slice(-(n===3?3:1));
    if(!show.length)put_(el('span','crd slot',board),X(1),0);
    show.forEach((c,k)=>{const top=k===show.length-1,e=put_(face(c,'button',board,sel&&sel.k==='waste'&&top?'sel':''),X(1)+k*cw*.35,0);e.onclick=()=>top&&tap('waste',0,st.waste.length-1)});
    st.found.forEach((p,i)=>{if(!p.length)slot(X(3+i),0,()=>tap('found',i,-1));else put_(face(p[p.length-1],'button',board,sel&&sel.k==='found'&&sel.i===i?'sel':''),X(3+i),0).onclick=()=>tap('found',i,p.length-1)});
    const top=ch+14;
    st.tab.forEach((p,i)=>{
      if(!p.length)return slot(X(i),top,()=>tap('tab',i,-1));
      const down=p.filter(c=>!c.up).length,up=p.length-down,room=H-top-ch-4;
      const dy=Math.min(7,room/20),uy=Math.max(11,Math.min(cw*.5,(room-down*dy)/Math.max(1,up-1)));let y=top;
      p.forEach((c,j)=>{const e=c.up?face(c,'button',board,sel&&sel.k==='tab'&&sel.i===i&&j>=sel.j?'sel':''):back(board,'span');
        put_(e,X(i),y);if(c.up)e.onclick=()=>tap('tab',i,j);y+=c.up?uy:dy});
    });
    act.innerHTML='';
    if(!on)button('↶ Desfazer',undo,!history.length||over);
    button('Subir cartas',auto,over);
    if(on)ses.progresso(st.found.flat().length*100/52);
    hud();
  }
  const save=()=>{history.push(JSON.stringify(st));if(history.length>200)history.shift();moves++;sw.start()};
  function flip(){st.tab.forEach(p=>{if(p.length)p[p.length-1].up=true})}
  function draw(){if(over||(!st.stock.length&&!st.waste.length))return;FX.play('carta');save();sel=null;
    if(!st.stock.length&&st.back>=passes){history.pop();moves--;return info('Difícil: o monte só dá três voltas')}
    if(!st.stock.length){st.back++;st.stock=st.waste.reverse().map(c=>(c.up=false,c));st.waste=[]}
    else for(let k=0;k<n&&st.stock.length;k++){const c=st.stock.pop();c.up=true;st.waste.push(c)}
    render()}
  function move(from,k,i){
    const src=list(from.k,from.i),cards=src.slice(from.j),dst=list(k,i);
    const ok=k==='tab'?PAC.toTab(cards[0],dst):k==='found'&&cards.length===1&&PAC.toFound(cards[0],dst);
    if(!ok||src===dst)return false;
    FX.play(k==='found'?'certo':'carta');save();src.splice(from.j);dst.push(...cards);sel=null;flip();render();check();return true;
  }
  const up=c=>{for(let i=0;i<4;i++)if(PAC.toFound(c,st.found[i]))return i;return-1};
  function tap(k,i,j){
    if(over)return;
    if(sel){
      // segundo toque na mesma carta manda para a base
      if(sel.k===k&&sel.i===i&&sel.j===j){const src=list(k,i);if(j===src.length-1&&k!=='found'){const f=up(src[j]);if(f>=0)return void move(sel,'found',f)}sel=null;return render()}
      if(k!=='waste'&&move(sel,k,i))return;
    }
    sel=j>=0?{k,i,j}:null;render();
  }
  function auto(){
    let did=false,again=true;const before=JSON.stringify(st);
    while(again){again=false;
      for(const p of [st.waste,...st.tab]){const c=p[p.length-1];if(!c||!c.up)continue;const f=up(c);if(f>=0){st.found[f].push(p.pop());flip();again=did=true;break}}}
    if(did){FX.play('certo');history.push(before);moves++;sw.start();sel=null;render();check()}else info('Nenhuma carta pode subir agora');
  }
  function undo(){if(over||!history.length)return;st=JSON.parse(history.pop());sel=null;moves++;render()}
  function check(){if(on&&st.found.flat().length===52){over=true;sw.stop();render();return ses.relatar(ses.eu)}
    if(!on&&st.found.flat().length===52){over=true;sw.stop();const record=!FX.used&&(!best||sw.ms<best);if(record){best=sw.ms;put(rk,best)}render();
    done('win','Paciência completa!','<p>As 52 cartas estão na base.</p><p>O recorde é o menor tempo neste modo.</p>',record)}}
  if(!on)hint(()=>{if(over)return false;
    const froms=[];if(st.waste.length)froms.push({k:'waste',i:0,j:st.waste.length-1});
    st.tab.forEach((p,i)=>{const j=p.findIndex(c=>c.up);if(j>=0){froms.push({k:'tab',i,j});if(j<p.length-1)froms.push({k:'tab',i,j:p.length-1})}});
    let found=null;
    // primeiro o que sobe para a base, depois o que abre carta ou usa o descarte
    for(const f of froms){const src=list(f.k,f.i);if(f.j===src.length-1){const t=up(src[f.j]);if(t>=0){found={f,k:'found',i:t};break}}}
    if(!found)for(const f of froms){const src=list(f.k,f.i),c=src[f.j];
      if(f.k==='tab'&&(f.j>0&&src[f.j-1].up))continue;if(f.k==='tab'&&f.j===0&&c.n===12)continue;
      const t=st.tab.findIndex((p,i)=>!(f.k==='tab'&&i===f.i)&&PAC.toTab(c,p));if(t>=0){found={f,k:'tab',i:t};break}}
    if(!found){if(!st.stock.length&&!st.waste.length){info('Não achei jogada: tente desfazer');return false}
      info('Vire o monte');sel=null;render();return FX.mark(board.children[0])}
    sel=found.f;render();
    const dst=list(found.k,found.i),top=dst[dst.length-1];
    info(`Leve a carta marcada ${found.k==='found'?'para a base':top?`para cima do ${top.r} de ${NAME[top.s]}`:'para a coluna vazia'}`);
    return FX.mark(board.querySelector('.sel'))});
  fit(board,(w,h)=>{W=w;H=h;render()});
  if(on){
    stage.insertBefore(corridaBarra(ses),stage.firstChild);
    ses.aoFim=f=>{over=true;sw.stop();const r=O.descreverFim(f);done(r.kind,r.title,r.text?`<p>${r.text}</p>`:'',false,700)};
    ses.aoNovaRodada=()=>restart();
  }
  info(on?'Corrida: suba as 52 cartas antes dos outros':'Toque na carta e depois no destino');render();
}

const ico=p=>`<svg viewBox="0 0 56 56" aria-hidden="true">${p}</svg>`;
const mini=(x,rot,fill,inner)=>`<g transform="rotate(${rot} ${x+13} 30)"><rect x="${x}" y="9" width="26" height="38" rx="5" fill="${fill}" stroke="#3a2413" stroke-width="2.5"/>${inner||''}</g>`;
register('viracor',{name:'VIRA COR',title:'Vira Cor',sub:'Fique sem cartas',run:viracor,
  icon:ico(mini(7,-12,'#2388d6')+mini(23,10,'#e0392f','<text x="36" y="35" font-family="system-ui" font-weight="900" font-size="17" text-anchor="middle" fill="#fff">+2</text>')),
  help:'<h2>Vira Cor</h2><h3>Como jogar</h3><ol><li>Jogue uma carta da mesma cor, do mesmo número ou símbolo, ou um coringa.</li><li>Sem carta, compre uma. Se ela servir, pode jogar na hora.</li><li>Com 2 cartas, toque em <b>Última!</b> antes de jogar. Se esquecer, compra 2.</li></ol><h3>Regras</h3><ul><li><b>Ø</b> pula e <b>⇄</b> volta: entre dois, você joga de novo.</li><li><b>+2</b>: o outro compra 2 e perde a vez.</li><li><b>★</b> escolhe a cor. <b>+4</b> escolhe a cor, dá 4 e só vale se você não tiver a cor da vez.</li><li>Vence quem ficar sem cartas.</li><li><b>Fácil:</b> o computador joga sem pensar e às vezes esquece o “Última!”. <b>Difícil:</b> o computador guarda as cartas fortes e ataca quando você está acabando.</li></ul>'});
register('truco',{name:'TRUCO',title:'Truco',sub:'Paulista e gaúcho',run:truco,
  icon:ico(mini(7,-12,'#fffaf0','<path d="M20 20l7 9-7 9-7-9z" fill="#d62a1e"/>')+mini(23,10,'#fffaf0','<g fill="#1d1410"><circle cx="36" cy="23" r="5"/><circle cx="31" cy="30" r="5"/><circle cx="41" cy="30" r="5"/><path d="M34 29h4l2 10h-8z"/></g>')),
  help:'<h2>Truco</h2><h3>Como jogar</h3><ol><li>Cada um recebe 3 cartas. Quem ganhar 2 vazas leva a mão.</li><li>Na sua vez, pode pedir truco antes de jogar. O outro aceita, corre ou aumenta.</li></ol><h3>Níveis</h3><ul><li><b>Fácil:</b> o computador aceita quase tudo, não blefa e joga distraído. <b>Difícil:</b> blefa mais e guarda melhor as cartas.</li></ul><h3>Empates</h3><ul><li>1ª vaza empatada: decide a seguinte. Empate depois: leva quem ganhou a primeira.</li></ul><h3>Paulista (até 12)</h3><ul><li>Força: 4, 5, 6, 7, Q, J, K, A, 2, 3.</li><li>Manilha é a carta seguinte à vira: paus (zap) > copas > espadas > ouros.</li><li>Mão vale 1; truco 3, seis 6, nove 9, doze 12.</li><li>Mão de onze: decide se joga (vale 3) ou corre (1 para o outro). Os dois com 11: mão de ferro, às cegas.</li></ul><h3>Gaúcho (até 24)</h3><ul><li>Força: ás de espadas, ás de bastos, 7 de espadas, 7 de ouros, 3, 2, ás, 12, 11, 10, 7, 6, 5, 4.</li><li>Truco 2, retruco 3, vale quatro 4. Só quem aceitou pode aumentar.</li><li><b>Envido</b> (na 1ª vaza, antes de jogar a carta): duas do mesmo naipe somam 20 mais os pontos; 10, 11 e 12 valem zero. Envido 2, real envido 3, falta envido o que falta ao líder para 24.</li><li><b>Flor</b> (três do mesmo naipe) conta sozinha: 3 pontos; com as duas, a maior leva 6. Anula o envido.</li><li>Três empates: leva o mão.</li></ul>'});
register('paciencia',{name:'PACIÊNCIA',title:'Paciência',sub:'O clássico solo',run:paciencia,
  icon:ico(mini(6,-14,'#1c8a54')+mini(15,0,'#fffaf0')+mini(24,14,'#fffaf0','<path d="M37 20C47 29 45 35 40 34l3 6h-12l3-6c-5 1-7-5 3-14z" fill="#1d1410"/>')),
  help:'<h2>Paciência</h2><h3>Como jogar</h3><ol><li>Toque na carta e depois no destino.</li><li>Toque duas vezes na carta para mandá-la à base.</li><li>Toque no monte para comprar.</li></ol><h3>Regras</h3><ul><li>Nas colunas: ordem decrescente alternando vermelho e preto. Só o rei vai para coluna vazia.</li><li>Nas bases: do ás ao rei, por naipe.</li><li>Vence quem levar as 52 cartas às bases.</li><li><b>Fácil:</b> compra 1 carta. <b>Médio:</b> compra 3. <b>Difícil:</b> compra 3 e o monte só pode ser visto três vezes.</li></ul>'});
})();
