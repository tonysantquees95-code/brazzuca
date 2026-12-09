// Sudoku e Encaixa Números
(()=>{
const {el,chips,info,setPanel,done,fit,get,put,sw,hud,clock,pick,shuffle,rnd,register,levelChips,modeChips,names,passPhone,tick,hint}=window.BZG;
const FX=window.BZFX;
// resultado das disputas por pontos (contra o Seu Zé ou 1x1)
function versus(score,who,duo){
  const [a,b]=score,w=a>b?0:1,text=`<p>${who[0]} ${a} · ${who[1]} ${b}</p>`;
  if(a===b)return done('draw','Empate!',text);
  done(duo||w===0?'win':'lose',duo?`${who[w]} venceu!`:w===0?'Você venceu!':'Seu Zé venceu',text);
}
const scorePanel=(score,duo,left)=>[['Tempo',sw.text],[duo?window.BZG.names('1x1')[0]:'Você',score[0]],[duo?window.BZG.names('1x1')[1]:'Seu Zé',score[1]],['Faltam',left,1]];
const R=window.__bzR=window.__bzR||{};
// online (2 a 4 pessoas na mesma grade): mesa ou sala de espera
function entrarOnline(id,volta,chave=id){const O=window.BZOnline,ses=O&&O.ativa(id);if(ses)return ses;info('Entrando no modo online…');O.lobby(id,()=>window.BZG.start(),()=>{put(chave+'-quem',volta);window.BZG.start()});return null}
function fimOnline(ses,score){const O=window.BZOnline;
  ses.aoFim=f=>{sw.stop();const r=O.descreverFim(f);done(r.kind,r.title,`<p>${ses.nomes.map((nm,i)=>nm+' '+score[i]).join(' · ')}</p>${r.text?`<p>${r.text}</p>`:''}`,false,700)};
  ses.aoNovaRodada=()=>window.BZG.start()}
const lider=score=>{const top=Math.max(...score),l=score.map((p,i)=>p===top?i:-1).filter(i=>i>=0);return l.length===1?l[0]:-1};
document.body.insertAdjacentHTML('beforeend',`<style>
.sdk,.enc{display:grid;background:var(--w2);padding:4px;border-radius:12px;box-shadow:0 5px 0 var(--w1),0 10px 0 var(--w2),0 20px 22px #000b;transform:rotateX(calc(10deg*var(--tk)))}
.sdk button,.enc button{background:#fffaf0;color:var(--ink);font-weight:800;border-radius:4px;box-shadow:inset 0 -2px 0 #d9c08c;padding:0;min-width:0;min-height:0;line-height:1;overflow:hidden}
.sdk{gap:1px}
.sdk button.br{margin-right:2px}.sdk button.bb{margin-bottom:2px}
.sdk button.fix{background:#f0e0bb}
.sdk button.user{color:#1766b5}
.sdk button.peer{background:#ffeec0}
.sdk button.same{background:#ffd76a}
.sdk button.sel{background:var(--accent);color:#14100a}
.sdk button.bad{color:#c4261c;background:#ffd9d2}
.sdk small{display:grid;grid-template-columns:repeat(3,1fr);font-size:.4em;font-weight:700;color:#6b5a4b;width:100%}
.pad{display:grid;grid-template-columns:repeat(5,1fr);gap:7px;width:100%;max-width:400px}
.pad button{min-height:40px;border-radius:10px;background:#fbf1da;color:var(--ink);font-weight:900;font-size:17px;box-shadow:0 2px 0 #d9bf8c,0 5px 0 #8a6c3c}
.pad button.on{background:var(--accent)}
.enc{gap:2px;background:#0008}
.enc span{display:block}
.enc button.fix{background:#e9d6a8}
.enc button.sel{background:var(--gold)}
.enc button.p1{box-shadow:inset 0 -3px 0 #3aa0ff}.enc button.p2{box-shadow:inset 0 -3px 0 #ff7a45}.enc button.p3{box-shadow:inset 0 -3px 0 #3fbf78}.enc button.p4{box-shadow:inset 0 -3px 0 #a56cf0}
.sdk button.p2{color:#c25a10}
.nums{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;width:100%;padding-bottom:4px;max-height:30%;overflow:auto;flex:0 1 auto!important;min-height:92px}
.nums button{padding:5px 10px;border-radius:9px;background:#fbf1da;color:var(--ink);font-weight:900;font-size:15px;letter-spacing:2px;box-shadow:0 3px 0 #8a6c3c}
.nums button.used{background:#0007;color:#ffffff70;text-decoration:line-through;box-shadow:none}
.nums button.no{opacity:.35}
.nums b{align-self:center;font-size:11px;opacity:.8}
@media (min-height:701px){#arcStage>.fit.encbox{min-height:270px}}
</style>`);

/* ---------- sudoku ---------- */
const peersOf=i=>{const r=i/9|0,c=i%9,o=new Set();for(let k=0;k<9;k++){o.add(r*9+k);o.add(k*9+c);o.add((r-r%3+(k/3|0))*9+c-c%3+k%3)}o.delete(i);return[...o]};
const PEERS=Array.from({length:81},(_,i)=>peersOf(i));
const cands=(g,i)=>{const used=new Set(PEERS[i].map(j=>g[j]));return[1,2,3,4,5,6,7,8,9].filter(n=>!used.has(n))};
// conta soluções até o limite, preenchendo primeiro a casa com menos opções
function solve(g,limit,rand){
  let best=-1,opts=null;
  for(let i=0;i<81;i++)if(!g[i]){const c=cands(g,i);if(!opts||c.length<opts.length){best=i;opts=c;if(c.length<2)break}}
  if(best<0)return 1;
  if(rand)shuffle(opts);
  let n=0;
  for(const v of opts){g[best]=v;n+=solve(g,limit-n,rand);if(n>=limit){if(!rand)g[best]=0;return n}g[best]=0}
  return n;
}
function makeSudoku(givens){
  const full=Array(81).fill(0);solve(full,1,true);
  const puz=full.slice();let left=81;
  for(const i of shuffle([...Array(81).keys()])){
    if(left<=givens)break;const v=puz[i];puz[i]=0;
    if(solve(puz.slice(),2)!==1)puz[i]=v;else left--;
  }
  return{puz,full};
}
R.sudoku={make:makeSudoku,count:g=>solve(g.slice(),2)};
function sudoku(){
  const quem=modeChips('sudoku',['solo','ze','1x1','online']),solo=quem==='solo',duo=quem==='1x1',on=quem==='online';
  let ses=null;if(on){ses=entrarOnline('sudoku','ze');if(!ses)return}
  const who=on?ses.nomes:names(quem);
  const level=on?'medio':get('sudoku-nivel','facil'),rk='sudoku-tempo-'+level;let best=get(rk,0);
  if(!on)levelChips('sudoku',level,false);
  const score=on?Array(ses.max).fill(0):[0,0],pace={facil:16,medio:14,dificil:12}[level];let turn=0,wait=pace,racing=false;const own={};
  const mkS=()=>makeSudoku({facil:42,medio:33,dificil:27}[level]);
  const {puz,full}=on?window.BZOnline.semeado(ses.semente,mkS):mkS();R.sudoku.last={puz,full};
  const g=puz.slice(),notes=g.map(()=>new Set());let sel=g.indexOf(0),noteMode=false,errors=0,moves=0,over=false;
  setPanel(()=>on?[['Tempo',sw.text],...who.map((nm,i)=>[i===ses.eu?'Você':nm.slice(0,7),score[i]]),['Faltam',g.filter((v,i)=>v!==full[i]).length,1]]:solo?[['Tempo',sw.text],['Jogadas',moves],['Erros',errors],['Recorde',best?clock(best):'—',1]]:scorePanel(score,duo,g.filter((v,i)=>v!==full[i]).length));
  const box=el('div','fit'),grid=el('div','sdk',box),pad=el('div','pad');
  const cells=g.map((_,i)=>{const b=el('button','',grid);b.onclick=()=>{sel=i;render()};return b});
  const nums=[1,2,3,4,5,6,7,8,9].map(n=>{const b=el('button','',pad);b.textContent=n;b.onclick=()=>write(n);return b});
  const noteBtn=el('button','',pad);noteBtn.onclick=()=>{noteMode=!noteMode;render()};
  function render(){
    cells.forEach((b,i)=>{const r=i/9|0,c=i%9;
      b.className=[c%3===2&&c<8?'br':'',r%3===2&&r<8?'bb':'',puz[i]?'fix':'user',own[i]?'p2':'',
        i===sel?'sel':g[sel]&&g[i]===g[sel]?'same':PEERS[sel]&&PEERS[sel].includes(i)?'peer':'',g[i]&&g[i]!==full[i]?'bad':''].join(' ');
      b.innerHTML=g[i]||(notes[i].size?`<small>${[1,2,3,4,5,6,7,8,9].map(n=>`<i style="font-style:normal">${notes[i].has(n)?n:'&nbsp;'}</i>`).join('')}</small>`:'');
      b.setAttribute('aria-label',`Linha ${r+1}, coluna ${c+1}, ${g[i]||'vazia'}`)});
    nums.forEach((b,k)=>b.disabled=g.filter((v,i)=>v===k+1&&v===full[i]).length===9);
    noteBtn.textContent=noteMode?'✎ ✓':'✎';noteBtn.classList.toggle('on',noteMode);noteBtn.setAttribute('aria-label','Anotações');
    info(noteMode?'Anotação ligada':on?'Mesma grade para todos: acerto vale 1, erro tira 1':duo?`Vez do ${who[turn]}: um número por vez`:solo?'Toque na casa e depois no número':'Acerto vale 1, erro tira 1');hud();
  }
  function write(n){
    if(over||sel<0||puz[sel]||g[sel]===full[sel])return;sw.start();racing=true;
    if(noteMode){FX.play('toque');if(g[sel])g[sel]=0;notes[sel].has(n)?notes[sel].delete(n):notes[sel].add(n);return render()}
    if(on){sw.start();return ses.enviar({c:sel,v:n})}
    moves++;const right=n===full[sel],player=duo?turn:0;
    FX.play(right?'certo':'erro');if(!right)FX.shake(grid.parentNode);else FX.burst(cells[sel]);
    // na disputa o número errado não fica na mesa: custa um ponto
    if(solo||right){g[sel]=n;notes[sel].clear();if(right)PEERS[sel].forEach(j=>notes[j].delete(n))}
    if(!right)errors++;
    if(!solo){score[player]+=right?1:-1;if(right&&player)own[sel]=1}
    if(duo)turn=1-turn;
    render();
    if(!solo&&!right)info(duo?`Errou: -1. Vez do ${who[turn]}`:'Errou: -1');
    check();
  }
  function check(){
    if(over||!g.every((v,i)=>v===full[i]))return;over=true;sw.stop();
    if(on){hud();return ses.relatar(lider(score))}
    if(!solo){hud();return versus(score,who,duo)}
    const record=!FX.used&&(!best||sw.ms<best);if(record){best=sw.ms;put(rk,best)}
    done('win','Sudoku resolvido!',`<p>Erros: ${errors}. O recorde é o menor tempo neste nível.</p>`,record);
  }
  if(!on)hint(()=>{if(over)return false;
    const open=g.map((v,i)=>v===full[i]?-1:i).filter(i=>i>=0);if(!open.length)return false;
    // a casa escolhida, ou a que tem menos opções
    if(!open.includes(sel))sel=open.sort((a,b)=>cands(g,a).length-cands(g,b).length)[0];
    noteMode=false;render();info('Na casa marcada vai o número piscando');return FX.mark(cells[sel],nums[full[sel]-1])});
  if(quem==='ze')tick(()=>{if(over||!racing||--wait>0)return;wait=pace+rnd(5)-2;
    const free=g.map((v,i)=>v===full[i]?-1:i).filter(i=>i>=0);if(!free.length)return;
    const i=pick(free);FX.play('peca');FX.ze('zebom',.2);g[i]=full[i];own[i]=1;score[1]++;notes[i].clear();PEERS[i].forEach(j=>notes[j].delete(full[i]));render();info(`Seu Zé pôs um ${full[i]}`);check()});
  if(on){
    fimOnline(ses,score);
    ses.ouvirTodos(l=>{const {c,v}=l.m;if(over||!(c>=0&&c<81&&v>=1&&v<=9)||puz[c]||g[c]===full[c])return;
      const right=v===full[c],mine=l.s===ses.eu;FX.play(right?'certo':mine?'erro':'toque');
      if(right){g[c]=v;notes[c].clear();PEERS[c].forEach(j=>notes[j].delete(v));score[l.s]++;if(!mine)own[c]=1;if(mine)FX.burst(cells[c])}
      else{score[l.s]--;if(mine){errors++;FX.shake(grid.parentNode)}}
      render();check()});
  }
  fit(box,(W,H)=>{const s=Math.floor(Math.min((W-30)/9,(H-30)/9,44));grid.style.gridTemplate=`repeat(9,${s}px)/repeat(9,${s}px)`;grid.style.fontSize=Math.round(s*.6)+'px'});
  render();
}

/* ---------- encaixa números ---------- */
// fácil: grade menor e com ajuda. médio e difícil: grade maior, dígitos parecidos e sem apagar o que não serve
const ENC={facil:{n:9,min:9,max:11,digits:9,fixed:true,help:true},
  medio:{n:11,min:17,max:20,digits:5,fixed:true},dificil:{n:12,min:22,max:28,digits:4,fixed:false}};
function layoutNumbers({n:N,max,digits}){
  const g=Array(N*N).fill(''),slots=[],seen=new Set();
  const at=(x,y)=>x<0||y<0||x>=N||y>=N?'':g[y*N+x];
  function can(s,x,y,dir){
    const dx=dir?0:1,dy=dir?1:0,len=s.length;let cross=0;
    if(x<0||y<0||x+dx*(len-1)>=N||y+dy*(len-1)>=N||at(x-dx,y-dy)||at(x+dx*len,y+dy*len))return false;
    for(let i=0;i<len;i++){const cx=x+dx*i,cy=y+dy*i,v=at(cx,cy);
      if(v){if(v!==s[i]||slots.some(q=>q.dir===dir&&q.cells.includes(cy*N+cx)))return false;cross++}
      else if(at(cx+dy,cy+dx)||at(cx-dy,cy-dx))return false}
    return slots.length?cross>0&&cross<len:true;
  }
  function add(s,x,y,dir){const cells=[...s].map((c,i)=>(y+(dir?i:0))*N+x+(dir?0:i));cells.forEach((c,i)=>g[c]=s[i]);slots.push({dir,cells,value:s});seen.add(s)}
  const number=len=>{let s;do{s=Array.from({length:len},()=>1+rnd(digits)).join('')}while(seen.has(s));return s};
  add(number(6),(N-6)>>1,N>>1,0);
  for(let t=0;t<9000&&slots.length<max;t++){
    const base=pick(slots),k=rnd(base.cells.length),c=base.cells[k],dir=1-base.dir,len=3+rnd(4),off=rnd(len);
    const x=c%N-(dir?0:off),y=(c/N|0)-(dir?off:0);
    const s=[...number(len)];s[off]=g[c];const v=s.join('');
    if(!seen.has(v)&&can(v,x,y,dir))add(v,x,y,dir);
  }
  return slots;
}
function makeEncaixa(level='facil'){let s;do{s=layoutNumbers(ENC[level])}while(s.length<ENC[level].min);return s}
// completa a grade a partir do que já está posto; null quando não há como
function solveEncaixa(slots,placed){
  const sol=placed.slice(),dig={};let nodes=0;
  sol.forEach((v,k)=>{if(v)slots[k].cells.forEach((c,i)=>dig[c]=v[i])});
  const used=new Set(sol.filter(Boolean));
  const opts=k=>slots.map(q=>q.value).filter(v=>!used.has(v)&&v.length===slots[k].cells.length&&slots[k].cells.every((c,i)=>!dig[c]||dig[c]===v[i]));
  function go(){
    if(++nodes>40000)return false;
    let best=-1,list=null;
    for(let k=0;k<slots.length;k++)if(!sol[k]){const o=opts(k);if(!o.length)return false;if(!list||o.length<list.length){best=k;list=o;if(o.length===1)break}}
    if(best<0)return true;
    for(const v of list){const mine=slots[best].cells.filter(c=>!dig[c]);
      sol[best]=v;used.add(v);slots[best].cells.forEach((c,i)=>dig[c]=v[i]);
      if(go())return true;
      sol[best]=null;used.delete(v);mine.forEach(c=>delete dig[c])}
    return false;
  }
  return go()?sol:null;
}
R.encaixa={make:makeEncaixa,ENC,solve:solveEncaixa};
function encaixa(){
  const quem=modeChips('encaixa',['solo','ze','1x1','online']),solo=quem==='solo',duo=quem==='1x1',on=quem==='online';
  let ses=null;if(on){ses=entrarOnline('numeros','ze','encaixa');if(!ses)return}
  const who=on?ses.nomes:names(quem);
  const level=on?'medio':get('encaixa-nivel','medio'),cfg=ENC[level],N=cfg.n,rk='encaixa-tempo-'+level;
  if(!on)levelChips('encaixa',level,false);
  const score=on?Array(ses.max).fill(0):[0,0],pace={facil:22,medio:20,dificil:18}[level],own=[];let turn=0,wait=pace,racing=false;
  const slots=on?window.BZOnline.semeado(ses.semente,()=>makeEncaixa(level)):makeEncaixa(level);let best=get(rk,0),moves=0,over=false;
  const placed=slots.map(()=>null),fixed=cfg.fixed?0:-1;
  if(cfg.fixed)placed[0]=slots[0].value;
  let sel=cfg.fixed?slots.findIndex((q,i)=>i&&q.cells.some(c=>slots[0].cells.includes(c))):0;
  R.encaixa.last={slots,placed,n:N};
  setPanel(()=>on?[['Tempo',sw.text],...who.map((nm,i)=>[i===ses.eu?'Você':nm.slice(0,7),score[i]]),['Faltam',placed.filter(v=>!v).length,1]]:solo?[['Tempo',sw.text],['Jogadas',moves],['Encaixes',placed.filter(Boolean).length+'/'+slots.length],['Recorde',best?clock(best):'—',1]]:scorePanel(score,duo,placed.filter(v=>!v).length));
  const box=el('div','fit encbox'),grid=el('div','enc',box),list=el('div','nums');
  const used=new Set(slots.flatMap(q=>q.cells));
  const cells=Array.from({length:N*N},(_,i)=>{if(!used.has(i))return el('span','',grid);const b=el('button','',grid);b.onclick=()=>{
    const here=slots.map((q,k)=>q.cells.includes(i)?k:-1).filter(k=>k>=0);sel=here[(here.indexOf(sel)+1)%here.length];render()};return b});
  const digits=(skip)=>{const d={};placed.forEach((v,k)=>{if(v&&k!==skip)slots[k].cells.forEach((c,i)=>d[c]=v[i])});return d};
  const fits=(v,k)=>{const d=digits(k);return v.length===slots[k].cells.length&&slots[k].cells.every((c,i)=>!d[c]||d[c]===v[i])};
  const values=slots.map(q=>q.value).sort((a,b)=>a.length-b.length||a-b);
  function render(){
    const d=digits(-1),top=list.scrollTop;
    const paint={};if(!solo)own.forEach((p,k)=>{if(p!==undefined)slots[k].cells.forEach(c=>paint[c]='p'+(p+1))});
    cells.forEach((b,i)=>{if(!used.has(i))return;b.textContent=d[i]||'';b.className=(slots[sel].cells.includes(i)?'sel':fixed===0&&slots[0].cells.includes(i)?'fix':'')+' '+(paint[i]||'');b.setAttribute('aria-label','Casa '+(d[i]||'vazia'))});
    list.innerHTML='';let last=0;
    for(const v of values){if(v.length!==last){last=v.length;el('b','',list).textContent=last+':'}
      const b=el('button',placed.includes(v)?'used':!cfg.help||fits(v,sel)?'':'no',list);b.textContent=v;b.onclick=()=>tap(v)}
    list.scrollTop=top;
    info(`${duo?who[turn]+' · ':''}${slots[sel].cells.length} dígitos, ${slots[sel].dir?'em pé':'deitado'}`);hud();
  }
  function tap(v){
    if(over)return;const was=placed.indexOf(v);
    if(was>=0&&was===fixed)return info('Esse número é o ponto de partida e fica no lugar');
    if(was>=0){if(!solo){sel=was;render();return info('Na disputa o número posto não sai')}placed[was]=null;sel=was;return render()}
    if(placed[sel]&&!solo)return info('Escolha uma fileira vazia');
    if(sel===fixed||!fits(v,sel)){FX.play('erro');FX.shake(grid.parentNode);return info('Não encaixa nas casas marcadas')}
    if(on){sw.start();return ses.enviar({k:sel,v:+v})}
    sw.start();moves++;racing=true;
    if(!solo){
      const player=duo?turn:0,trial=placed.slice();trial[sel]=v;
      // só vale se a grade ainda puder ser completada
      if(!solveEncaixa(slots,trial)){FX.play('erro');score[player]--;if(duo)turn=1-turn;render();return info(`Esse não é o lugar dele: -1${duo?'. Vez do '+who[turn]:''}`)}
      placed[sel]=v;score[player]++;own[sel]=player;if(duo)turn=1-turn;
    }else placed[sel]=v;
    FX.play('certo');
    if(cfg.help||!solo){const next=placed.findIndex(x=>!x);if(next>=0)sel=next}
    render();check();
  }
  function check(){
    if(over||!placed.every(Boolean))return;over=true;sw.stop();
    if(on){hud();return ses.relatar(lider(score))}
    if(!solo){hud();return versus(score,who,duo)}
    const record=!FX.used&&(!best||sw.ms<best);if(record){best=sw.ms;put(rk,best)}
    done('win','Tudo encaixado!','<p>Todos os números no lugar. O recorde é o menor tempo neste nível.</p>',record);
  }
  if(!on)hint(()=>{if(over)return false;const sol=solveEncaixa(slots,placed);
    if(!sol){info('Algum número está no lugar errado: toque num riscado para tirar');return false}
    if(placed[sel]){const free=placed.findIndex(v=>!v);if(free<0)return false;sel=free}
    render();info(`Aqui vai o ${sol[sel]}`);const b=[...list.querySelectorAll('button')].find(x=>x.textContent===sol[sel]);
    b&&b.scrollIntoView({block:'nearest'});return FX.mark(b)});
  if(quem==='ze')tick(()=>{if(over||!racing||--wait>0)return;wait=pace+rnd(7)-3;
    const sol=solveEncaixa(slots,placed),free=placed.map((v,k)=>v?-1:k).filter(k=>k>=0);if(!sol||!free.length)return;
    const k=pick(free);FX.play('peca');FX.ze('zebom',.25);placed[k]=sol[k];own[k]=1;score[1]++;if(sel===k){const n=placed.findIndex(x=>!x);if(n>=0)sel=n}render();info(`Seu Zé encaixou ${sol[k]}`);check()});
  if(on){
    fimOnline(ses,score);
    // cada lance é "este número vai nesta fileira"; todos os aparelhos conferem igual, então todos chegam ao mesmo placar
    ses.ouvirTodos(l=>{const k=l.m.k,v=String(l.m.v);if(over||!(k>=0&&k<slots.length)||placed[k]||placed.includes(v)||!fits(v,k))return;
      const trial=placed.slice();trial[k]=v;
      if(!solveEncaixa(slots,trial)){score[l.s]--;if(l.s===ses.eu){FX.play('erro');info('Esse não é o lugar dele: -1')}return render()}
      placed[k]=v;score[l.s]++;own[k]=l.s;FX.play(l.s===ses.eu?'certo':'toque');
      if(sel===k||placed[sel]){const n=placed.findIndex(x=>!x);if(n>=0)sel=n}
      render();check()});
  }
  fit(box,(W,H)=>{const s=Math.floor(Math.min((W-30)/N,(H-26)/N,40));grid.style.gridTemplate=`repeat(${N},${s}px)/repeat(${N},${s}px)`;grid.style.fontSize=Math.round(s*.62)+'px'});
  render();
}

const ico=p=>`<svg viewBox="0 0 56 56" aria-hidden="true"><rect x="4" y="4" width="48" height="48" rx="10" fill="#fffaf0" stroke="#3a2413" stroke-width="2.5"/>${p}</svg>`;
register('sudoku',{name:'SUDOKU',title:'Sudoku',sub:'Três níveis',run:sudoku,
  icon:ico('<path d="M20 8v40M36 8v40M8 20h40M8 36h40" stroke="#3a2413" stroke-width="2"/><g font-family="system-ui" font-weight="900" font-size="13" text-anchor="middle"><text x="13" y="18" fill="#2377c9">5</text><text x="28" y="33" fill="#e0392f">9</text><text x="43" y="48" fill="#1c8a54">2</text></g>'),
  help:'<h2>Sudoku</h2><h3>Como jogar</h3><ol><li>Toque em uma casa vazia e depois em um número.</li><li>Use o botão ✎ para anotar possibilidades.</li></ol><h3>Regras</h3><ul><li>Cada linha, coluna e bloco 3×3 leva os números de 1 a 9 sem repetir.</li><li>Número errado fica vermelho e conta como erro.</li><li>Cada jogo tem uma única solução.</li></ul>'});
register('encaixa',{name:'ENCAIXA NÚMEROS',title:'Encaixa Números',sub:'Cada um no seu lugar',run:encaixa,
  icon:ico('<g fill="#ffc12e" stroke="#3a2413" stroke-width="2"><path d="M10 22h12v12H10zM22 22h12v12H22zM34 22h12v12H34zM22 10h12v12H22zM22 34h12v12H22z"/></g><g font-family="system-ui" font-weight="900" font-size="10" text-anchor="middle" fill="#3a2413"><text x="16" y="32">4</text><text x="28" y="32">7</text><text x="40" y="32">1</text></g>'),
  help:'<h2>Encaixa Números</h2><h3>Como jogar</h3><ol><li>Toque em uma casa para marcar a fileira. Em um cruzamento, toque de novo para mudar o sentido.</li><li>Toque em um número da lista para encaixar.</li><li>Toque em um número riscado para retirá-lo.</li></ol><h3>Regras</h3><ul><li><b>Fácil:</b> grade menor, um número já no lugar e os que não servem ficam apagados.</li><li><b>Médio:</b> grade maior, dígitos parecidos e sem essa ajuda.</li><li><b>Difícil:</b> a maior grade e nenhum número já no lugar.</li><li>Cada número é usado uma vez.</li><li>O tamanho tem de bater com a fileira e os cruzamentos têm de ter o mesmo dígito.</li><li>Vence quando todos estiverem no lugar.</li></ul>'});
})();
