// Etapa 3: sons, vibração, falas do Seu Zé, dicas e animações
(()=>{
const get=(k,d)=>{try{return JSON.parse(localStorage.getItem('bz-fx-'+k))??d}catch(e){return d}};
const put=(k,v)=>{try{localStorage.setItem('bz-fx-'+k,JSON.stringify(v))}catch(e){}};
const cfg={som:get('som',true),vib:get('vib',true),ze:get('ze',true),mesa3d:get('mesa3d',true)};
const pick=a=>a[Math.random()*a.length|0];
/* ---- som sintetizado: sem arquivos, funciona sem internet ---- */
let ac=null,noise=null;
function ctx(){if(!ac){const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;ac=new C();
    noise=ac.createBuffer(1,ac.sampleRate*.3,ac.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
  if(ac.state==='suspended')ac.resume().catch(()=>{});return ac}
function tone(f,dur,{t=0,type='sine',vol=.18,to}={}){const o=ac.createOscillator(),g=ac.createGain(),at=ac.currentTime+t;
  o.type=type;o.frequency.setValueAtTime(f,at);if(to)o.frequency.exponentialRampToValueAtTime(to,at+dur);
  g.gain.setValueAtTime(vol,at);g.gain.exponentialRampToValueAtTime(.001,at+dur);o.connect(g).connect(ac.destination);o.start(at);o.stop(at+dur+.02)}
function hiss(dur,freq,{t=0,vol=.25,q=1}={}){const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain(),at=ac.currentTime+t;
  s.buffer=noise;f.type='bandpass';f.frequency.value=freq;f.Q.value=q;g.gain.setValueAtTime(vol,at);g.gain.exponentialRampToValueAtTime(.001,at+dur);
  s.connect(f).connect(g).connect(ac.destination);s.start(at);s.stop(at+dur+.02)}
const SOUND={
  toque:()=>tone(520,.04,{vol:.05,type:'triangle'}),
  peca:()=>{hiss(.07,1800,{vol:.4,q:2});tone(190,.09,{vol:.2,type:'triangle',to:120})},
  carta:()=>{hiss(.11,3600,{vol:.22,q:.8})},
  captura:()=>{hiss(.1,1200,{vol:.45,q:1.5});tone(330,.18,{vol:.18,type:'square',to:90})},
  certo:()=>{tone(660,.1,{type:'triangle'});tone(990,.16,{t:.08,type:'triangle'})},
  erro:()=>{tone(180,.18,{type:'sawtooth',vol:.12,to:100})},
  grito:()=>{[392,392,587].forEach((f,i)=>tone(f,.14,{t:i*.11,type:'square',vol:.1}))},
  dica:()=>{tone(880,.12,{vol:.12});tone(1320,.2,{t:.09,vol:.12})},
  win:()=>{[523,659,784,1047].forEach((f,i)=>tone(f,.22,{t:i*.11,type:'triangle'}));tone(1047,.5,{t:.46,type:'triangle'})},
  lose:()=>{[392,330,262,196].forEach((f,i)=>tone(f,.26,{t:i*.15,type:'triangle'}))},
  draw:()=>{[440,440].forEach((f,i)=>tone(f,.18,{t:i*.2,type:'triangle'}))}};
const BUZZ={peca:12,carta:8,captura:[25,30,35],certo:18,erro:[40,40,40],grito:[60,40,60],win:[60,50,60,50,140],lose:220,draw:80};
function play(name){
  try{if(cfg.vib&&BUZZ[name]&&navigator.vibrate&&navigator.userActivation?.hasBeenActive!==false)navigator.vibrate(BUZZ[name])}catch(e){}
  try{if(cfg.som&&!document.hidden&&ctx())SOUND[name]&&SOUND[name]()}catch(e){}
  FX.log.push(name);if(FX.log.length>50)FX.log.shift();
}
/* ---- Seu Zé ---- */
let bubble=null,hideT=0,lastT=0;
function ze(ev,chance=1){
  if(!cfg.ze||Math.random()>chance)return;
  const now=Date.now();if(ev!=='inicio'&&ev!=='grito'&&now-lastT<5000)return;lastT=now;
  if(!bubble){bubble=document.createElement('div');bubble.id='zeFala';bubble.setAttribute('role','status');document.body.appendChild(bubble)}
  bubble.replaceChildren(window.BZP.face(),document.createElement('p'));bubble.lastChild.textContent=pick(window.BZP.falas(ev));
  bubble.classList.remove('on');void bubble.offsetWidth;bubble.classList.add('on');
  clearTimeout(hideT);hideT=setTimeout(hush,2600);
}
function hush(){bubble&&bubble.classList.remove('on')}
/* ---- animações ---- */
function burst(target){
  if(!target||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  const r=target.getBoundingClientRect();if(!r.width)return;
  const box=document.createElement('div');box.className='estouro';box.style.left=r.left+r.width/2+'px';box.style.top=r.top+r.height/2+'px';
  box.innerHTML=Array.from({length:10},(_,i)=>{const a=i/10*6.283,d=26+Math.random()*22;return`<i style="--x:${Math.cos(a)*d}px;--y:${Math.sin(a)*d}px"></i>`}).join('');
  box.appendChild(document.createElement('b'));document.body.appendChild(box);setTimeout(()=>box.remove(),600);
}
function shake(target){if(!target)return;target.classList.remove('treme');void target.offsetWidth;target.classList.add('treme');setTimeout(()=>target.classList.remove('treme'),350)}
/* ---- dicas: até 3 por partida; partida com dica não vale recorde ---- */
const MAX=3;
function hintState(){const b=document.getElementById('arcHint');if(b){b.querySelector('span').textContent=`Dica (${MAX-FX.hints})`;b.disabled=FX.hints>=MAX}
  const j=document.getElementById('jongHint');if(j){j.querySelector('span').textContent=`Dica (${MAX-FX.hints})`;j.disabled=FX.hints>=MAX}}
function reset(){FX.hints=0;FX.used=false;window.BZP&&window.BZP.calar();hush();hintState()}
// fn devolve true quando mostrou uma dica
function useHint(fn){if(!fn||FX.hints>=MAX)return;if(fn()){FX.hints++;FX.used=true;play('dica');hintState()}}
const mark=(...els)=>{els.forEach(e=>{if(!e)return;e.classList.add('dica');setTimeout(()=>e.classList.remove('dica'),3500)});return els.some(Boolean)};
const FX=window.BZFX={cfg,play,ze,hush,burst,shake,reset,useHint,mark,hints:0,used:false,log:[],pick,
  set(k,v){cfg[k]=v;put(k,v);if(k==='ze'&&!v)hush();if(k==='mesa3d'&&window.BZMesa3D)window.BZMesa3D.ajuste(v);draw()}};
/* ---- ajustes no menu e botão de som no jogo ---- */
const SPEAKER=on=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z"/>${on?'<path d="M16 9a4 4 0 0 1 0 6M18.500 6.500a8 8 0 0 1 0 11"/>':'<path d="M16 9l6 6M22 9l-6 6"/>'}</svg>`;
function draw(){
  for(const b of document.querySelectorAll('#ajustes button'))b.setAttribute('aria-pressed',cfg[b.dataset.k]);
  for(const b of document.querySelectorAll('.mudo')){b.innerHTML=SPEAKER(cfg.som);b.setAttribute('aria-pressed',cfg.som);b.setAttribute('aria-label',cfg.som?'Som ligado':'Som desligado')}
}
function setup(){
  const box=document.getElementById('ajustes');
  for(const [k,label] of [['som','Som'],['vib','Vibração'],['ze','Falas na mesa'],['mesa3d','Mesas em 3D']]){const b=document.createElement('button');b.type='button';b.dataset.k=k;b.textContent=label;b.onclick=()=>{FX.set(k,!cfg[k]);play('toque')};box.appendChild(b)}
  for(const b of document.querySelectorAll('.mudo'))b.onclick=()=>{FX.set('som',!cfg.som);play('toque')};
  // orientação da tela: só existe dentro do app Android
  const app=window.BZApp;
  if(app&&typeof app.orientacao==="function"&&box){
    const h=document.createElement('h2');h.textContent='Tela';
    const linha=document.createElement('div');linha.className='chips';linha.id='ajusteTela';
    let atual='vertical';try{atual=app.orientacaoAtual()||'vertical'}catch(e){}
    for(const [v,t] of [['auto','Automática'],['vertical','Vertical'],['horizontal','Horizontal']]){
      const b=document.createElement('button');b.type='button';b.textContent=t;b.setAttribute('aria-pressed',v===atual);
      b.onclick=()=>{try{app.orientacao(v)}catch(e){}for(const x of linha.children)x.setAttribute('aria-pressed',x===b)};
      linha.appendChild(b);
    }
    const dica=document.createElement('small');dica.className='dicaTela';dica.textContent='Na horizontal os jogos mostram o painel de um lado e o tabuleiro do outro.';
    box.after(h,linha,dica);
  }
  draw();hintState();
}
addEventListener('DOMContentLoaded',setup);
addEventListener('pointerdown',e=>{if(e.target.closest&&e.target.closest('button'))play('toque')},true);
document.head.insertAdjacentHTML('beforeend',`<style>
#zeFala{position:fixed;left:50%;top:calc(64px + env(safe-area-inset-top));z-index:1600;width:min(330px,calc(100% - 24px));display:flex;align-items:center;gap:9px;padding:7px 12px 7px 7px;border-radius:16px;background:linear-gradient(#fffdf4,#f5e3bd);color:#2a1c12;border:3px solid var(--accent);box-shadow:0 10px 22px #000b;font-weight:700;font-size:13px;pointer-events:none;opacity:0;visibility:hidden;translate:-50% -14px;transition:.25s}
#zeFala.on{opacity:1;visibility:visible;translate:-50% 0}
#zeFala svg{width:36px;height:36px;flex:none}
#zeFala p{margin:0}
.dica{outline:4px solid #fff!important;outline-offset:1px;animation:dica .7s ease-in-out infinite alternate!important;position:relative;z-index:3}
.t.dica,.sol .crd.dica{position:absolute}
@keyframes dica{to{outline-color:var(--accent);filter:brightness(1.35)}}
@media (prefers-reduced-motion:reduce){.dica{outline-color:var(--accent)!important}}
.treme{animation:treme .32s!important}
@keyframes treme{25%{translate:-7px 0}50%{translate:6px 0}75%{translate:-4px 0}}
.estouro{position:fixed;z-index:1490;pointer-events:none}
.estouro i{position:absolute;width:9px;height:9px;margin:-4px;border-radius:50%;background:var(--accent);box-shadow:0 0 8px #fff;animation:estouro .55s ease-out forwards}
.estouro i:nth-child(odd){background:#fff}
@keyframes estouro{to{translate:var(--x) var(--y);scale:.2;opacity:0}}
#arcStats,#arcInfo{transition:.2s}
.bar .mudo{flex:0 0 52px;color:#fff;background:#0007;border:2px solid #ffffff55}
.bar .mudo[aria-pressed=true]{background:var(--accent);border-color:#fff;color:#14100a;text-shadow:none}
.bar .ajuda{background:linear-gradient(#ffe27a,#f5a912);color:#432500;text-shadow:none;box-shadow:inset 0 2px 0 #fff8,0 4px 0 #9a6100}
.bar .ajuda:disabled{background:linear-gradient(#6b5a4b,#4c3f34);color:#c9b8a4;box-shadow:0 4px 0 #2a211a}
.bar button{padding:0 4px;font-size:14px;line-height:1.1}
.bar{gap:8px!important}
#app .bar button{gap:5px}
#app .bar svg{width:20px;height:20px}
#jongHint span{white-space:nowrap}
@media (max-width:400px){#jongHint svg{display:none}}
#ajustes{margin-bottom:2px}
.bar [hidden]{display:none!important}
</style>`);
})();
