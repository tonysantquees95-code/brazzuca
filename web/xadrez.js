// Xadrez com as regras completas
(()=>{
const {names,el,chips,info,setPanel,done,later,fit,get,put,sw,hud,clock,pick,shuffle,register,levelChips,modeChips,hint,start}=window.BZG;
const FX=window.BZFX;
const R=window.__bzR=window.__bzR||{};
const restart=()=>document.getElementById('arcNew').click();
document.body.insertAdjacentHTML('beforeend',`<style>
.ch{position:absolute;left:0;bottom:6%;width:100%;height:158%;pointer-events:none;filter:drop-shadow(3px 3px 2px #0009)}
.ch.t-p{height:128%;bottom:7%}
.ch.t-k{height:170%}
.sq.to:after{z-index:2}
.ch.drop{animation:drop3d .3s ease-out}
.sq.check,.sq.dark.check{background:radial-gradient(circle,#ff4a3a 35%,#ff8a7a 80%)}
.sq.to.hit:after{width:86%;height:86%;background:none;border:4px solid var(--accent)}
</style>`);
// casa = linha*8+coluna, linha 0 em cima (lado preto). Maiúsculas = brancas
const white=p=>p===p.toUpperCase();
const sideOf=p=>p?white(p)?'w':'b':'';
const STEPS={n:[[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]],b:[[-1,-1],[-1,1],[1,-1],[1,1]],r:[[-1,0],[1,0],[0,-1],[0,1]]};
STEPS.q=STEPS.k=STEPS.b.concat(STEPS.r);
const ok=(r,c)=>r>=0&&r<8&&c>=0&&c<8;
function attacked(b,sq,by){
  const r=sq>>3,c=sq&7,W=by==='w',is=(rr,cc,t)=>ok(rr,cc)&&b[rr*8+cc]===(W?t.toUpperCase():t);
  const pr=r+(W?1:-1);if(is(pr,c-1,'p')||is(pr,c+1,'p'))return true;
  if(STEPS.n.some(([a,d])=>is(r+a,c+d,'n'))||STEPS.k.some(([a,d])=>is(r+a,c+d,'k')))return true;
  for(const [dirs,t] of [[STEPS.b,'b'],[STEPS.r,'r']])for(const [a,d] of dirs){let y=r+a,x=c+d;
    while(ok(y,x)){const p=b[y*8+x];if(p){const l=p.toLowerCase();if(sideOf(p)===by&&(l===t||l==='q'))return true;break}y+=a;x+=d}}
  return false;
}
const inCheck=(s,side)=>attacked(s.b,s.b.indexOf(side==='w'?'K':'k'),side==='w'?'b':'w');
function pseudo(s){
  const out=[],{b,turn}=s,W=turn==='w';
  const add=(from,to,x)=>out.push({from,to,...x});
  for(let i=0;i<64;i++){const p=b[i];if(!p||sideOf(p)!==turn)continue;const t=p.toLowerCase(),r=i>>3,c=i&7;
    if(t==='p'){const d=W?-1:1,y=r+d;if(!ok(y,c))continue;
      const pawn=(to,x)=>{if(y===0||y===7)for(const q of ['q','r','b','n'])add(i,to,{promo:q,...x});else add(i,to,x)};
      if(!b[y*8+c]){pawn(y*8+c);if(r===(W?6:1)&&!b[(r+2*d)*8+c])add(i,(r+2*d)*8+c,{double:true})}
      for(const dc of [-1,1]){const x=c+dc;if(!ok(y,x))continue;const to=y*8+x;
        if(b[to]&&sideOf(b[to])!==turn)pawn(to);else if(to===s.ep)add(i,to,{passant:true})}
    }else{
      const slide=t==='b'||t==='r'||t==='q';
      for(const [a,d] of STEPS[t]){let y=r+a,x=c+d;
        while(ok(y,x)){const q=b[y*8+x];if(!q||sideOf(q)!==turn)add(i,y*8+x);if(q||!slide)break;y+=a;x+=d}}
      if(t==='k'){const home=W?60:4,enemy=W?'b':'w';
        if(i===home&&!attacked(b,home,enemy)){
          if(s.castle.includes(W?'K':'k')&&!b[home+1]&&!b[home+2]&&b[home+3]===(W?'R':'r')&&!attacked(b,home+1,enemy))add(i,home+2,{castle:'k'});
          if(s.castle.includes(W?'Q':'q')&&!b[home-1]&&!b[home-2]&&!b[home-3]&&b[home-4]===(W?'R':'r')&&!attacked(b,home-1,enemy))add(i,home-2,{castle:'q'});
        }}
    }
  }
  return out;
}
const LOST={60:'KQ',63:'K',56:'Q',4:'kq',7:'k',0:'q'};
function apply(s,m){
  const b=s.b.slice(),p=b[m.from],cap=b[m.to];
  b[m.from]='';b[m.to]=m.promo?(white(p)?m.promo.toUpperCase():m.promo):p;
  if(m.passant)b[m.to+(s.turn==='w'?8:-8)]='';
  if(m.castle){const [a,z]=m.castle==='k'?[m.from+3,m.from+1]:[m.from-4,m.from-1];b[z]=b[a];b[a]=''}
  let castle=s.castle;for(const sq of [m.from,m.to])for(const f of LOST[sq]||'')castle=castle.replace(f,'');
  return{b,turn:s.turn==='w'?'b':'w',castle,ep:m.double?(m.from+m.to)/2:-1,half:cap||p.toLowerCase()==='p'||m.passant?0:s.half+1};
}
const legal=s=>pseudo(s).filter(m=>!inCheck(apply(s,m),s.turn));
function fromFEN(f){const [pos,turn,castle,ep,half]=f.split(' ');const b=[];for(const ch of pos.replace(/\//g,'')){if(+ch)for(let i=0;i<+ch;i++)b.push('');else b.push(ch)}
  return{b,turn,castle:castle==='-'?'':castle,ep:ep==='-'?-1:(8-+ep[1])*8+ep.charCodeAt(0)-97,half:+half||0}}
const START=()=>fromFEN('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1');
const perft=(s,d)=>d?legal(s).reduce((n,m)=>n+perft(apply(s,m),d-1),0):1;
const dead=b=>{const rest=b.filter(p=>p&&p.toLowerCase()!=='k');return!rest.length||rest.length===1&&'bn'.includes(rest[0].toLowerCase())};
/* computador */
const VAL={p:100,n:315,b:330,r:500,q:900,k:0};
function evaluate(s){let v=0;for(let i=0;i<64;i++){const p=s.b[i];if(!p)continue;const t=p.toLowerCase(),W=white(p),r=i>>3,c=i&7;
  const center=6-Math.abs(r-3.5)-Math.abs(c-3.5),adv=W?6-r:r-1;
  let x=VAL[t]+(t==='p'?adv*6+center*2:t==='n'||t==='b'?center*8:t==='q'?center*2:t==='k'?-center*(s.b.filter(Boolean).length>12?9:-7):0);
  v+=W?x:-x}return s.turn==='w'?v:-v}
const order=(s,ms)=>ms.sort((a,b)=>score(s,b)-score(s,a));
const score=(s,m)=>(s.b[m.to]?10*VAL[s.b[m.to].toLowerCase()]-VAL[s.b[m.from].toLowerCase()]:0)+(m.promo==='q'?800:0);
function quiet(s,alpha,beta,d){
  const stand=evaluate(s);if(stand>=beta||d>3)return stand;if(stand>alpha)alpha=stand;
  for(const m of order(s,pseudo(s).filter(m=>s.b[m.to]))){const n=apply(s,m);if(inCheck(n,s.turn))continue;
    const v=-quiet(n,-beta,-alpha,d+1);if(v>=beta)return v;if(v>alpha)alpha=v}
  return alpha;
}
function search(s,d,alpha,beta){
  if(d<=0)return quiet(s,alpha,beta,0);
  let any=false;
  for(const m of order(s,pseudo(s))){const n=apply(s,m);if(inCheck(n,s.turn))continue;any=true;
    const v=-search(n,d-1,-beta,-alpha);if(v>alpha)alpha=v;if(alpha>=beta)return alpha}
  if(!any)return inCheck(s,s.turn)?-100000-d:0;
  return alpha;
}
function choose(s,level){
  const ms=order(s,shuffle(legal(s)));
  if(level==='facil'&&Math.random()<.45)return pick(ms);
  const d={facil:1,medio:2,dificil:3}[level];let top=-1e9,best=ms[0];
  for(const m of ms){const v=-search(apply(s,m),d-1,-1e9,-top);if(v>top){top=v;best=m}}
  return best;
}
R.xadrez={fromFEN,START,legal,apply,perft,choose,inCheck};
/* peças em pé, torneadas, desenhadas para o Brazzuca */
// base comum: disco com espessura e anel
const BASE='<path d="M7 60v4c0 3 7 5 16 5s16-2 16-5v-4z"/><ellipse cx="23" cy="60" rx="16" ry="5"/><path d="M11 54v5c0 2 5 4 12 4s12-2 12-4v-5z"/><ellipse cx="23" cy="54" rx="12" ry="3.6"/>';
const ring=(y,r)=>`<path d="M${23-r} ${y}v2c0 1.700 ${r*.6} 3 ${r} 3s${r}-1.300 ${r}-3v-2z"/><ellipse cx="23" cy="${y}" rx="${r}" ry="${r*.3}"/>`;
const SHAPE={
 p:BASE+'<path d="M19 36q1 11-5 17q9 4 18 0q-6-6-5-17z"/>'+ring(34,9)+'<circle cx="23" cy="27" r="8"/>',
 r:BASE+'<path d="M15 31l-2 22q10 4 20 0l-2-22z"/>'+ring(28,11)+'<path d="M12 16h5v4h3v-4h6v4h3v-4h5v11c-3 3-19 3-22 0z"/>',
 n:BASE+'<path d="M14 54c-1-11 6-15 9-22l-4 1-7 6-6-4c2-10 8-14 13-17l1-9 5 7c10 3 13 13 11 22-1 7-2 11-2 16q-10 4-20 0z"/><circle cx="19.500" cy="23" r="1.600" class="d"/><path d="M29 20q6 7 3 17" class="l"/>',
 b:BASE+'<path d="M18 38q0 9-4 15q9 4 18 0q-4-6-4-15z"/>'+ring(36,9)+'<path d="M23 10c11 9 11 21 5 27q-5 2-10 0c-6-6-6-18 5-27z"/><path d="M27 18l-6 9" class="l"/><circle cx="23" cy="8" r="3.200"/>',
 q:BASE+'<path d="M18 32q0 13-5 21q10 4 20 0q-5-8-5-21z"/>'+ring(30,10)+'<path d="M11 11l6 8 1-11 5 10 5-10 1 11 6-8-5 19q-7 3-14 0z"/><circle cx="11" cy="11" r="2.600"/><circle cx="18" cy="8" r="2.600"/><circle cx="28" cy="8" r="2.600"/><circle cx="35" cy="11" r="2.600"/><circle cx="23" cy="16" r="3"/>',
 k:BASE+'<path d="M18 31q0 14-5 22q10 4 20 0q-5-8-5-22z"/>'+ring(29,10)+'<path d="M13 15q10-5 20 0l-3 14q-7 3-14 0z"/><ellipse cx="23" cy="15" rx="10" ry="3"/><path d="M21 1h4v4h4v4h-4v5h-4V9h-4V5h4z"/>'};
const PN={p:'peão',r:'torre',n:'cavalo',b:'bispo',q:'dama',k:'rei'};
const draw=(t,W)=>{const line=W?'#5a4220':'#e9cf9a';
  const body=SHAPE[t].replace(/class="l"/g,'fill="none"').replace(/class="d"/g,`style="fill:${line}"`);
  return`<g fill="url(#${W?'chW':'chB'})" stroke="${line}" stroke-width=".9" stroke-linejoin="round">${body}</g><path d="M17 56q-3 4-3 9" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity="${W?.8:.35}"/>`};
const piece=(p,cls='')=>`<svg class="ch t-${p.toLowerCase()} ${cls}" viewBox="0 0 46 70" aria-hidden="true">${draw(p.toLowerCase(),white(p))}</svg>`;
document.body.insertAdjacentHTML('beforeend','<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><linearGradient id="chW" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#c9ad76"/><stop offset=".3" stop-color="#fffef6"/><stop offset=".65" stop-color="#f1deb4"/><stop offset="1" stop-color="#a5854c"/></linearGradient><linearGradient id="chB" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#160c07"/><stop offset=".3" stop-color="#8a5a40"/><stop offset=".65" stop-color="#4a2c1d"/><stop offset="1" stop-color="#0d0604"/></linearGradient></defs></svg>');

function xadrez(){
  const quem=modeChips('xadrez',['ze','1x1','online']),duo=quem==='1x1',on=quem==='online',O=window.BZOnline,ses=on?O.ativa('xadrez'):null;
  if(on&&!ses){info('Entrando no modo online…');O.lobby('xadrez',start,()=>{put('xadrez-quem','ze');start()});return}
  const level=get('xadrez-nivel','medio'),color=get('xadrez-cor','w'),me=on?(ses.eu===ses.primeiro?'w':'b'):duo?'w':color,rk='xadrez-tempo-'+level;let best=get(rk,0);
  levelChips('xadrez',level);
  chips([['w','Brancas'],['b','Pretas']],color,v=>{put('xadrez-cor',v);restart()},{key:'cor',title:'Suas peças',show:d=>d.quem!=='1x1'&&d.quem!=='online'});
  const human=side=>duo||side===me,player=side=>side==='w'?names('1x1')[0]+' (brancas)':names('1x1')[1]+' (pretas)';
  const box=el('div','fit'),grid=el('div','board8',box),act=el('div','chips');
  let s=START(),moves=[],sel=null,over=false,count=0,history=[],undone=false,last=null,fresh=false,promo=null;
  const seen={};const key=x=>x.b.join(',')+x.turn+x.castle+x.ep;
  setPanel(()=>[['Tempo',sw.text],['Jogadas',count],['Nível',duo?'1x1':{facil:'Fácil',medio:'Médio',dificil:'Difícil'}[level]],['Recorde',duo||!best?'—':clock(best),1]]);
  const cells=[];
  for(let k=0;k<64;k++){const i=me==='w'?k:63-k,c=el('button','sq'+(((i>>3)+(i&7))%2?' dark':''),grid);c.onclick=()=>tap(i);cells[i]=c}
  function render(){
    const to=sel===null?[]:moves.filter(m=>m.from===sel).map(m=>m.to),king=inCheck(s,s.turn)?s.b.indexOf(s.turn==='w'?'K':'k'):-1;
    cells.forEach((c,i)=>{const p=s.b[i];
      c.innerHTML=p?piece(p,fresh&&last&&last.to===i?'drop':''):'';
      c.classList.toggle('sel',sel===i);c.classList.toggle('to',to.includes(i));c.classList.toggle('hit',to.includes(i)&&!!p);
      c.classList.toggle('last',!!last&&(last.from===i||last.to===i));c.classList.toggle('check',king===i);
      c.setAttribute('aria-label',`${'abcdefgh'[i&7]}${8-(i>>3)} ${p?PN[p.toLowerCase()]+(white(p)?' branco':' preto'):'vazia'}`)});
    fresh=false;act.innerHTML='';
    if(promo){for(const q of ['q','r','b','n']){const b=el('button','',act);b.textContent={q:'Dama',r:'Torre',b:'Bispo',n:'Cavalo'}[q];b.onclick=()=>{const m=promo.find(x=>x.promo===q);promo=null;jogar(m)}}}
    else if(!on){const b=el('button','',act);b.textContent='↶ Desfazer jogada';b.disabled=!human(s.turn)||over||!history.length;b.onclick=undo}
    hud();
  }
  function tap(i){
    if(over||!human(s.turn)||promo)return;
    const m=sel===null?[]:moves.filter(x=>x.from===sel&&x.to===i);
    if(m.length){if(m.length>1){promo=m;render();return info('Escolha a peça da promoção')}return jogar(m[0])}
    sel=sideOf(s.b[i])===s.turn&&sel!==i?i:null;
    if(sel!==null&&!moves.some(x=>x.from===i))info(inCheck(s,s.turn)?'Você está em xeque: proteja o rei':'Essa peça não tem jogada');
    render();
  }
  function jogar(m){if(on)ses.enviar(m.promo?{f:m.from,t:m.to,p:m.promo}:{f:m.from,t:m.to});move(m)}
  function move(m){
    if(human(s.turn)){sw.start();count++;history.push({s,last,seen:{...seen}})}
    const cap=!!s.b[m.to]||!!m.passant;FX.play(cap?'captura':'peca');if(cap){FX.burst(cells[m.to]);if(!duo&&!on)FX.ze(s.turn===me?'voce':'zebom',.6)}
    s=apply(s,m);last=m;sel=null;fresh=true;next();
    if(over){if(inCheck(s,s.turn)&&!moves.length)window.BZP.grito('XEQUE-MATE!',{tom:'vermelho'})}
    else if(inCheck(s,s.turn))window.BZP.grito('XEQUE!',{tom:'vermelho'});
    else if(m.promo)window.BZP.grito('PROMOVEU!',{tom:'azul'});
  }
  function end(kind,title,text){
    over=true;sw.stop();render();info(title);if(on)ses.relatar(kind==='win'?ses.eu:kind==='lose'?1-ses.eu:-1);const record=!duo&&!on&&kind==='win'&&!undone&&!FX.used&&(!best||sw.ms<best);if(record){best=sw.ms;put(rk,best)}
    done(kind,title,`<p>${text}</p>${duo||on?'':`<p>${undone?'Partida com desfazer não conta para o recorde.':'Recorde: vitória mais rápida neste nível.'}</p>`}`,record,1100);
  }
  function next(){
    moves=legal(s);const k=key(s);seen[k]=(seen[k]||0)+1;const check=inCheck(s,s.turn);
    if(!moves.length&&on)return check?end(s.turn===me?'lose':'win',s.turn===me?`${ses.adversario} deu mate`:'Xeque-mate!',s.turn===me?'Você levou mate.':`Você deu mate em ${ses.adversario}.`):end('draw','Empate!','Afogamento: sem jogada e sem xeque.');
    if(!moves.length)return check&&duo?end('win',`Xeque-mate! ${names('1x1')[s.turn==='w'?1:0]} venceu`,`${player(s.turn)} levou mate.`):check?end(s.turn===me?'lose':'win','Xeque-mate!',s.turn===me?'O Seu Zé deu mate.':'Você deu mate no Seu Zé.'):end('draw','Empate!','Afogamento: sem jogada e sem xeque.');
    if(dead(s.b))return end('draw','Empate!','Não há material para dar mate.');
    if(s.half>=100)return end('draw','Empate!','Cinquenta lances sem captura nem peão.');
    if(seen[k]>=3)return end('draw','Empate!','A mesma posição se repetiu três vezes.');
    render();
    if(on)info(human(s.turn)?(check?'Xeque! Proteja o seu rei':'Sua vez'):`Vez de ${ses.adversario}`);
    else if(!human(s.turn)){info(check?'Xeque! Seu Zé está pensando...':'Seu Zé está pensando...');later(()=>move(choose(s,level)),450)}
    else info(duo?`${check?'Xeque! ':''}Vez do ${player(s.turn)}`:check?'Xeque! Proteja o seu rei':'Sua vez');
  }
  if(!on)hint(()=>{if(over||!human(s.turn)||promo)return false;const m=choose(s,'medio');sel=m.from;render();
    info(`Mova a peça marcada para a casa piscando${m.promo?' e escolha '+({q:'Dama',r:'Torre',b:'Bispo',n:'Cavalo'})[m.promo]:''}`);return FX.mark(cells[m.from],cells[m.to])});
  function undo(){
    if(!human(s.turn)||over||!history.length)return;const h=history.pop();s=h.s;last=h.last;
    for(const k in seen)delete seen[k];Object.assign(seen,h.seen);
    sel=null;count--;undone=true;moves=legal(s);render();info(duo?`Vez do ${player(s.turn)}`:'Sua vez');
  }
  fit(box,(W,H)=>{const z=Math.floor(Math.min((W-36)/8.3,(H-16)/8,64));grid.style.gridTemplate=`repeat(8,${z}px)/repeat(8,${z}px)`});
  window.BZMesa3D&&window.BZMesa3D.ligar(box,grid,'xadrez');// a mesa em maquete 3D por baixo das casas
  if(on){
    // o lance do adversário chega como {f, t, p}; só vale se for uma jogada legal nesta posição
    const aplicar=l=>{if(over)return;moves=legal(s);
      const m=moves.find(x=>x.from===l.m.f&&x.to===l.m.t&&(x.promo||undefined)===(l.m.p||undefined));
      if(!m){over=true;sw.stop();info('Jogada inválida do adversário. Partida encerrada.');ses.relatar(-1);return}
      move(m)};
    ses.lances.forEach(aplicar);ses.ouvir(aplicar);
    ses.aoFim=f=>{if(over)return;over=true;sw.stop();render();const r=O.descreverFim(f);info(r.title);done(r.kind,r.title,`<p>${r.text}</p>`,false,500)};
    ses.aoNovaRodada=start;
  }
  if(!over)next();
}
register('xadrez',{name:'XADREZ',title:'Xadrez',sub:'Regras completas',run:xadrez,
  icon:'<svg viewBox="0 0 56 56" aria-hidden="true"><rect x="3" y="3" width="50" height="50" rx="9" fill="#fffaf0" stroke="#3a2413" stroke-width="2"/><g transform="translate(10 4) scale(.7)">'+draw('n',false)+'</g></svg>',
  help:'<h2>Xadrez</h2><h3>Como jogar</h3><ol><li>Escolha brancas ou pretas. As brancas começam.</li><li>Toque na peça e depois em uma casa marcada.</li></ol><h3>Regras</h3><ul><li>Vence quem der <b>xeque-mate</b>.</li><li><b>Roque:</b> toque no rei e na casa duas ao lado. Vale se rei e torre não se mexeram e o rei não passa por xeque.</li><li><b>En passant</b> e <b>promoção</b> do peão incluídos.</li><li>Empate por afogamento, falta de material, 50 lances ou posição repetida três vezes.</li><li><b>Desfazer</b> tira a partida do recorde.</li></ul>'});
})();
