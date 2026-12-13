// Mesas em 3D: Damas, Xadrez, Dominó e Duelo Jong em maquete, com o mesmo motor WebGL do Mistério (maquete.js).
// O jogo não muda: as regras, o online, o solo e o teclado continuam no tabuleiro de botões de sempre.
// Este arquivo só lê esse tabuleiro e desenha por baixo dele uma mesa de verdade (madeira, peças torneadas,
// luz e sombra suave). Os botões ficam invisíveis, encaixados em perspectiva sobre a mesa 3D, e o toque
// na mesa vira o clique no botão certo. Arrastar gira a mesa (o dedo para a direita gira para a direita),
// pinçar aproxima. Sem WebGL, ou com "Mesas em 3D" desligado nos Ajustes, nada muda.
(()=>{
'use strict';
const MQ=window.BZMaquete;
if(!MQ||!MQ.nucleo){window.BZMesa3D={ligar:()=>null,ajuste(){},ativas:()=>0};return}
const{Construtor,M,VS,FS,VS_S,FS_S,VS_U,FS_U,ATR,hs,fbm,porPixel,tela,cinza,norm}=MQ.nucleo;

// ---------------------------------------------------------------- contas
const lim=(v,a,b)=>Math.max(a,Math.min(b,v));
const rotY=a=>{const c=Math.cos(a),s=Math.sin(a),o=M.mover(0,0,0);o[0]=c;o[2]=-s;o[8]=s;o[10]=c;return o};
const escala=(x,y,z)=>{const o=new Float32Array(16);o[0]=x;o[5]=y;o[10]=z;o[15]=1;return o};
const mt=(...ms)=>ms.reduce((a,b)=>M.mul(a,b));
const suave=f=>f<.5?2*f*f:1-Math.pow(-2*f+2,2)/2;
const pulo=f=>{const c=1.7,d=f-1;return 1+(c+1)*d*d*d+c*d*d};// passa um pouco e volta (pedra caindo)
// raio que sai do dedo: dois pontos na tela, voltando pela câmera
function raio(VP,nx,ny){const inv=M.inv(VP),a=M.aplicar(inv,[nx,ny,-1]),b=M.aplicar(inv,[nx,ny,1]);return{o:a,d:[b[0]-a[0],b[1]-a[1],b[2]-a[2]]}}
function noPlano(r,y){if(Math.abs(r.d[1])<1e-9)return null;const t=(y-r.o[1])/r.d[1];if(t<0)return null;return[r.o[0]+r.d[0]*t,y,r.o[2]+r.d[2]*t,t]}
function naCaixa(r,mn,mx){let t0=0,t1=1e9;
  for(let i=0;i<3;i++){if(Math.abs(r.d[i])<1e-9){if(r.o[i]<mn[i]||r.o[i]>mx[i])return -1;continue}
    let a=(mn[i]-r.o[i])/r.d[i],b=(mx[i]-r.o[i])/r.d[i];if(a>b)[a,b]=[b,a];t0=Math.max(t0,a);t1=Math.min(t1,b);if(t0>t1)return -1}
  return t0}
// homografia: leva o quadrado 0..1 aos 4 cantos (a,b,c,d) da tela. Matriz 3x3 em linhas.
function quadrado(q){
  const[[x0,y0],[x1,y1],[x2,y2],[x3,y3]]=q,sx=x0-x1+x2-x3,sy=y0-y1+y2-y3;
  if(Math.abs(sx)<1e-9&&Math.abs(sy)<1e-9)return[x1-x0,x3-x0,x0,y1-y0,y3-y0,y0,0,0,1];
  const dx1=x1-x2,dx2=x3-x2,dy1=y1-y2,dy2=y3-y2,den=dx1*dy2-dx2*dy1,g=(sx*dy2-dx2*sy)/den,h=(dx1*sy-sx*dy1)/den;
  return[x1-x0+g*x1,x3-x0+h*x3,x0,y1-y0+g*y1,y3-y0+h*y3,y0,g,h,1];
}
const mul3=(a,b)=>{const o=[];for(let i=0;i<3;i++)for(let j=0;j<3;j++)o.push(a[i*3]*b[j]+a[i*3+1]*b[3+j]+a[i*3+2]*b[6+j]);return o};
// de um retângulo do botão (x0,y0)-(x1,y1) para os 4 cantos da tela
function homografia(ret,cantos){
  const[x0,y0,x1,y1]=ret,R=[1/(x1-x0),0,-x0/(x1-x0),0,1/(y1-y0),-y0/(y1-y0),0,0,1];
  const H=mul3(quadrado(cantos),R),n=H[8];return H.map(v=>v/n);
}
const aplicaH=(H,x,y)=>{const w=H[6]*x+H[7]*y+H[8];return[(H[0]*x+H[1]*y+H[2])/w,(H[3]*x+H[4]*y+H[5])/w]};
const css3d=H=>`matrix3d(${[H[0],H[3],0,H[6],H[1],H[4],0,H[7],0,0,1,0,H[2],H[5],0,H[8]].map(v=>+v.toFixed(7)).join(',')})`;

// cores do tema (as variáveis do CSS do app)
function rgb(s){
  s=String(s||'').trim();let m=/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(s);
  if(m){let h=m[1];if(h.length===3)h=h.replace(/./g,c=>c+c);const v=parseInt(h,16);return[(v>>16&255)/255,(v>>8&255)/255,(v&255)/255]}
  m=/rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/.exec(s);return m?[m[1]/255,m[2]/255,m[3]/255]:null;
}
const mistura=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
const vezes=(a,k)=>[a[0]*k,a[1]*k,a[2]*k];
function tema(el){
  let st=null;try{st=getComputedStyle(el)}catch(e){}
  const v=(n,p)=>(st&&rgb(st.getPropertyValue(n)))||p;
  return{madeira:v('--w1',[.55,.34,.18]),feltro:v('--felt1',[.13,.42,.26]),destaque:v('--accent',[1,.8,.25])};
}

// ---------------------------------------------------------------- texturas (desenhadas uma vez só)
let TXC=null;
function texturas(){
  if(TXC)return TXC;const T={};
  T.liso=tela(4,4,x=>{x.fillStyle='#fff';x.fillRect(0,0,4,4)});
  T.veio=porPixel(256,(i,y)=>{const g=y/256*12+2.4*fbm(i/64,y/64,4,3),r=g-Math.floor(g);return cinza(.74+.14*Math.pow(r,3)-.1*Math.pow(1-r,8)+.08*(fbm(i/16,y/128,16,9)-.5)+.04*hs(i,y,5))});
  T.feltro=porPixel(128,(i,y)=>cinza(.9+.16*(fbm(i/16,y/16,8,2)-.5)+.1*(hs(i,y,1)-.5)));
  // tabuleiro de marchetaria: casas claras de marfim-maple e escuras de nogueira, com o veio alternado
  T.tab8=porPixel(512,(i,y)=>{const c=i>>6,r=y>>6,ax=i&63,ay=y&63,esc=(r+c)%2===1;
    const g=(esc?ay:ax)/64*2.6+1.5*fbm(i/64,y/64,8,esc?5:3),f=g-Math.floor(g);
    const borda=Math.min(ax,ay,63-ax,63-ay)<1?-.07:0;
    const v=.9+.09*Math.pow(f,3)-.08*Math.pow(1-f,8)+.06*(fbm(i/8,y/64,64,7)-.5)+.03*(hs(i,y,4)-.5)+.04*(hs(c,r,9)-.5)+borda;
    return esc?[v*104,v*62,v*38]:[v*236,v*207,v*160]});
  const radial=(paradas)=>tela(64,64,x=>{const g=x.createRadialGradient(32,32,0,32,32,32);for(const[o,a]of paradas)g.addColorStop(o,`rgba(255,255,255,${a})`);x.fillStyle=g;x.fillRect(0,0,64,64)});
  T.mancha=radial([[0,1],[.45,.6],[1,0]]);
  T.anel=radial([[0,0],[.6,0],[.72,1],[.86,1],[1,0]]);
  T.ponto=radial([[0,1],[.62,1],[.8,.3],[1,0]]);
  T.brilho=radial([[0,.9],[.5,.5],[1,0]]);
  T.moldura=tela(64,64,x=>{x.fillStyle='#fff';x.fillRect(0,0,64,64);x.clearRect(6,6,52,52)});
  // pontos do dominó: 7 meias pedras lado a lado (0 a 6)
  T.pips=tela(512,64,x=>{
    const P=[[],[4],[0,8],[0,4,8],[0,2,6,8],[0,2,4,6,8],[0,2,3,5,6,8]];
    for(let v=0;v<8;v++){const ox=v*64,g=x.createLinearGradient(ox,0,ox+64,64);g.addColorStop(0,'#fffdf6');g.addColorStop(1,'#efe4c8');x.fillStyle=g;x.fillRect(ox,0,64,64);
      for(const k of(P[v]||[])){const cx=ox+14+(k%3)*18,cy=14+(k/3|0)*18,b=x.createRadialGradient(cx-1.5,cy-1.5,0,cx,cy,6.4);
        b.addColorStop(0,'#5a5f68');b.addColorStop(.35,'#202329');b.addColorStop(1,'#050607');x.fillStyle=b;x.beginPath();x.arc(cx,cy,6.2,0,7);x.fill()}}
  });
  TXC=T;return T;
}
const PRENDE=['mancha','anel','ponto','brilho','moldura','pips','tab8'];

// ---------------------------------------------------------------- peças (malhas feitas uma vez, desenhadas com matriz)
let MAL=null;
function malhas(){
  if(MAL)return MAL;
  const um=(f)=>{const G=Construtor();f(G);const o={};for(const k in G.lotes)o[k]=G.lotes[k];return o.liso||o[Object.keys(o)[0]]};
  const B=[1,1,1],P={spec:.55};
  const base=r=>[[0,0],[r,0],[r,.07],[r-.07,.11],[r-.06,.15],[r-.14,.2]];
  const PERFIS={
    p:[...base(.34),[.13,.3],[.11,.42],[.19,.46],[.12,.5],[.16,.56],[.18,.64],[.14,.71],[.07,.75],[0,.76]],
    r:[...base(.36),[.21,.24],[.2,.52],[.26,.6],[.27,.74],[.2,.74],[.2,.7],[0,.7]],
    b:[...base(.35),[.13,.36],[.1,.56],[.2,.6],[.12,.64],[.17,.72],[.16,.82],[.1,.9],[.04,.94],[.06,.97],[0,.99]],
    q:[...base(.37),[.14,.44],[.11,.64],[.22,.68],[.13,.72],[.17,.78],[.25,.94],[.17,.93],[.12,.97],[0,.99]],
    k:[...base(.38),[.15,.46],[.12,.68],[.23,.72],[.14,.76],[.18,.82],[.23,.96],[.12,.99],[0,1]]
  };
  const o={};
  for(const t of'prbqk')o['x'+t]=um(G=>{G.torno('liso',P,PERFIS[t],22,B);
    if(t==='r')for(let a=0;a<4;a++){const ang=a*Math.PI/2+.4;G.box('liso',{...P,x:Math.cos(ang)*.2,z:Math.sin(ang)*.2,y:.72,ry:-ang},.1,.09,.12,B)}
    if(t==='q'){for(let a=0;a<8;a++){const ang=a*Math.PI/4;G.esfera('liso',{...P,x:Math.cos(ang)*.215,z:Math.sin(ang)*.215,y:.9},.035,8,B)}G.esfera('liso',{...P,y:.97},.06,10,B)}
    if(t==='k'){G.box('liso',{...P,y:.98},.06,.22,.06,B);G.box('liso',{...P,y:1.08},.17,.06,.06,B)}
    if(t==='b')G.box('liso',{...P,x:.05,y:.78,rz:.5},.02,.08,.2,[.2,.2,.2])});
  // cavalo: base torneada e a cabeça em blocos, olhando para +x
  o.xn=um(G=>{G.torno('liso',P,[...base(.36),[0,.2]],22,B);
    G.box('liso',{...P,x:-.02,y:.18,rz:-.22},.3,.46,.26,B);
    G.box('liso',{...P,x:-.15,y:.24,rz:-.3},.1,.44,.2,B);
    G.box('liso',{...P,x:.1,y:.52,rz:.42},.44,.19,.22,B);
    G.box('liso',{...P,x:.24,y:.4,rz:.42},.12,.1,.18,B);
    G.box('liso',{...P,x:-.07,y:.66,rz:-.2},.07,.13,.07,B);
    G.box('liso',{...P,x:-.07,y:.66,z:.07,rz:-.2},.07,.13,.06,B)});
  o.dama=um(G=>G.torno('liso',{spec:.45},[[0,0],[.4,0],[.42,.025],[.42,.12],[.4,.15],[.34,.155],[.31,.135],[.12,.128],[0,.128]],28,B));
  o.coroa=um(G=>{G.cil('liso',{spec:.9},.21,.19,.035,24,B);for(let a=0;a<6;a++){const ang=a*Math.PI/3;G.box('liso',{spec:.9,x:Math.cos(ang)*.16,z:Math.sin(ang)*.16,y:.03,ry:-ang},.05,.06,.05,B)}});
  o.cubo=um(G=>G.box('liso',{spec:.35,fundo:true},1,1,1,B));
  o.face=um(G=>G.chao('liso',-.5,-.5,.5,.5,0,B,{uv01:true,spec:.22}));
  o.quadU=um(G=>G.chao('liso',-.5,-.5,.5,.5,0,B,{uv01:true,spec:1}));
  for(let v=0;v<7;v++)o['meia'+v]=um(G=>{const a=v/8+.004,b=(v+1)/8-.004;G.quad('pips',{spec:.3},B,[[-.5,0,.5],[.5,0,.5],[.5,0,-.5],[-.5,0,-.5]],[0,1,0],[[a,1],[b,1],[b,0],[a,0]])});
  o.pino=um(G=>G.cil('liso',{spec:.9},.07,.06,.03,12,B));
  MAL=o;return o;
}

// ---------------------------------------------------------------- jeito de cada jogo
const reduzido=()=>{try{return matchMedia('(prefers-reduced-motion:reduce)').matches}catch(e){return false}};
const CORES={
  damas:{w:[.95,.9,.78],b:[.74,.13,.1]},
  xadrez:{w:[.93,.88,.78],b:[.2,.15,.13]},
  ouro:[1,.78,.3],marfim:[.99,.96,.89],jade:[.08,.4,.31],latao:[.95,.74,.3]
};

// Damas e Xadrez: as 64 casas (botões .sq) em ordem de leitura, a primeira lá no fundo da mesa
function modoTabuleiro(caixa,alvo,jogo){
  const xadrez=jogo==='xadrez';
  let casas=[],lista=[],saindo=[],seq=0,primeira=true;
  const centro=k=>[(k&7)-3.5,(k>>3)-3.5];
  function ler(agora){
    const cs=[];for(const c of alvo.children)if(c.classList&&c.classList.contains('sq'))cs.push(c);
    if(cs.length!==64){casas=[];return}
    casas=cs;
    const nova=cs.map(c=>{const L=c.classList,f={can:L.contains('can'),sel:L.contains('sel'),to:L.contains('to'),hit:L.contains('hit'),last:L.contains('last'),check:L.contains('check'),p:null};
      if(xadrez){const s=c.querySelector('svg.ch');if(s){const m=/\bt-([prnbqk])\b/.exec(s.getAttribute('class')||'');f.p={lado:/branc/.test(c.getAttribute('aria-label')||'')?'w':'b',tipo:m?m[1]:'p'}}}
      else{const s=c.querySelector('.pc');if(s){const S=s.classList;f.p={lado:S.contains('w')?'w':'b',tipo:S.contains('king')?'k':'m',comida:S.contains('eaten')}}}
      return f});
    // casa as peças novas com as de antes: a que sumiu de uma casa e apareceu em outra se moveu
    const usados=new Set(),fica=[],falta=[];
    nova.forEach((f,k)=>{if(!f.p)return;const v=lista.find(o=>!usados.has(o)&&o.k===k&&o.lado===f.p.lado&&o.tipo===f.p.tipo);
      if(v){usados.add(v);fica.push({...v,comida:!!f.p.comida})}else falta.push(k)});
    const parado=reduzido();
    for(const k of falta){const f=nova[k];let melhor=null,dm=1e9;
      for(const o of lista){if(usados.has(o)||o.lado!==f.p.lado)continue;const d=Math.hypot((o.k&7)-(k&7),(o.k>>3)-(k>>3))+(o.tipo===f.p.tipo?0:2.5);if(d<dm){dm=d;melhor=o}}
      const[x,z]=centro(k);
      if(melhor){usados.add(melhor);const[a,b]=centro(melhor.k),dist=Math.hypot(x-a,z-b);
        fica.push({id:melhor.id,k,lado:f.p.lado,tipo:f.p.tipo,comida:!!f.p.comida,an:parado?null:{x:a,z:b,t0:agora,dur:Math.min(520,240+dist*45),alt:xadrez?(f.p.tipo==='n'?.7:.12):(dist>2?.55:.18)}})}
      else fica.push({id:++seq,k,lado:f.p.lado,tipo:f.p.tipo,comida:!!f.p.comida,an:primeira||parado?null:{x,z,t0:agora,dur:300,cai:true}});
    }
    if(!primeira&&!parado)for(const o of lista)if(!usados.has(o)){const[x,z]=centro(o.k);saindo.push({...o,x,z,t0:agora})}
    lista=fica;primeira=false;
    return nova;
  }
  let estado=[];
  const op={
    tipo:jogo,
    vista:{az:0,el:56,zm:1},
    limites:()=>[-4.7,4.7,-.62,xadrez?.9:.3,-4.7,4.7],
    chaveEstatica:()=>'t',
    estatico(G,t){
      const m=t.madeira,F=.66,A=.07,esc=vezes(m,.62);
      G.chao('tab8',-4,-4,4,4,0,[1,1,1],{uv01:true,spec:.28});
      G.box('veio',{x:0,y:-.5,z:-4-F/2,spec:.35,uvs:.16},8+2*F,.5+A,F,m);
      G.box('veio',{x:0,y:-.5,z:4+F/2,spec:.35,uvs:.16},8+2*F,.5+A,F,m);
      G.box('veio',{x:-4-F/2,y:-.5,z:0,spec:.35,uvs:.16,ry:Math.PI/2},8,.5+A,F,m);
      G.box('veio',{x:4+F/2,y:-.5,z:0,spec:.35,uvs:.16,ry:Math.PI/2},8,.5+A,F,m);
      G.box('veio',{x:0,y:-.5,z:0,uvs:.16},8,.5,8,esc);
      G.box('veio',{x:0,y:-.64,z:0,uvs:.16,fundo:true},8+2*F-.36,.15,8+2*F-.36,vezes(m,.4));
      // filete de latão em volta das casas
      const L=CORES.latao,w=.05;
      G.box('liso',{x:0,y:0,z:-4-w/2,spec:.9},8+2*w,A+.004,w,L);G.box('liso',{x:0,y:0,z:4+w/2,spec:.9},8+2*w,A+.004,w,L);
      G.box('liso',{x:-4-w/2,y:0,z:0,spec:.9},w,A+.004,8,L);G.box('liso',{x:4+w/2,y:0,z:0,spec:.9},w,A+.004,8,L);
    },
    ler(agora){estado=ler(agora)||estado},
    cena(agora,t){
      const itens=[],marcas=[],cor=CORES[jogo];let anima=false;
      if(casas.length!==64)return{itens,marcas,anima};
      marcas.push({tex:'mancha',m:mt(M.mover(.35,-.635,.35),escala(13.5,1,13.5)),cor:[0,0,0,.55]});
      const mq=(k,tex,c,s=1,y=.004)=>{const[x,z]=centro(k);marcas.push({tex,m:mt(M.mover(x,y,z),escala(s,1,s)),cor:c})};
      const ac=t.destaque;
      estado.forEach((f,k)=>{
        if(f.last)mq(k,'liso',[1,.93,.55,.26]);
        if(f.check)mq(k,'brilho',[1,.2,.15,.95],1.15,.005);
        if(f.sel)mq(k,'liso',[ac[0],ac[1],ac[2],.5],1,.006);
        if(f.can)mq(k,'moldura',[ac[0],ac[1],ac[2],.95],.98,.007);
        if(f.to)f.p||f.hit?mq(k,'anel',f.hit?[1,.42,.3,1]:[ac[0],ac[1],ac[2],1],1.02,.008):mq(k,'ponto',[ac[0],ac[1],ac[2],.92],.36,.008);
      });
      for(const o of lista){
        let[x,z]=centro(o.k),y=0;
        if(o.an){const f=lim((agora-o.an.t0)/o.an.dur,0,1),e=suave(f);
          if(o.an.cai)y=(1-pulo(f))*.9;else{x=o.an.x+(x-o.an.x)*e;z=o.an.z+(z-o.an.z)*e;y=Math.sin(f*Math.PI)*o.an.alt}
          if(f>=1)o.an=null;else anima=true}
        const f=estado[o.k]||{};if(f.sel)y+=.12;
        let tinta=cor[o.lado];if(f.sel)tinta=mistura(tinta,[1,1,1],.12);if(o.comida){tinta=vezes(tinta,.45);y-=.06}
        if(xadrez){const ry=o.tipo==='n'?(x<0?0:Math.PI):0;/* o cavalo olha para o meio do tabuleiro, de perfil */itens.push({mal:'x'+o.tipo,m:mt(M.mover(x,y,z),rotY(ry)),tinta})}
        else{itens.push({mal:'dama',m:M.mover(x,y,z),tinta});
          if(o.tipo==='k'){itens.push({mal:'dama',m:M.mover(x,y+.13,z),tinta});itens.push({mal:'coroa',m:M.mover(x,y+.255,z),tinta:CORES.ouro})}}
      }
      for(let i=saindo.length-1;i>=0;i--){const o=saindo[i],f=(agora-o.t0)/260;if(f>=1){saindo.splice(i,1);continue}anima=true;
        const s=1-suave(f);itens.push({mal:xadrez?'x'+o.tipo:'dama',m:mt(M.mover(o.x,-.02*f,o.z),escala(s,s,s)),tinta:vezes(cor[o.lado],.8)})}
      return{itens,marcas,anima};
    },
    mapa(){
      if(casas.length!==64)return null;
      const a=casas[0],b=casas[63],cl=alvo.clientLeft,ct=alvo.clientTop;
      return{ret:[a.offsetLeft+cl,a.offsetTop+ct,b.offsetLeft+b.offsetWidth+cl,b.offsetTop+b.offsetHeight+ct],mundo:[[-4,0,-4],[4,0,-4],[4,0,4],[-4,0,4]]};
    },
    tocar(r){
      if(casas.length!==64)return null;
      const p=noPlano(r,0),casa=p&&Math.abs(p[0])<4&&Math.abs(p[2])<4?(Math.floor(p[2]+4)*8+Math.floor(p[0]+4)):-1;
      if(casa>=0&&estado[casa]&&estado[casa].to)return casas[casa];
      let melhor=-1,tm=1e9;
      for(const o of lista){const[x,z]=centro(o.k),h=xadrez?({p:.8,r:.8,n:.8,b:1,q:1.05,k:1.15})[o.tipo]:o.tipo==='k'?.3:.17;
        const t=naCaixa(r,[x-.38,0,z-.38],[x+.38,h,z+.38]);if(t>=0&&t<tm){tm=t;melhor=o.k}}
      const k=melhor>=0?melhor:casa;return k>=0?casas[k]:null;
    }
  };
  return op;
}

// Dominó: a corrente de pedras (.dom) como o app já arruma, deitada numa mesa de feltro
function modoDomino(caixa,alvo){
  let pedras=[],k=.02,D=4,Wt=1,Ht=1;
  const vistas=new WeakSet(),quedas=new Map();
  return{
    tipo:'domino',limpar:true,
    vista:{az:0,el:76,zm:1},
    limites:()=>[-5.15,5.15,-.5,.35,-D/2-.25,D/2+.25],
    chaveEstatica:()=>Math.round(D*10),
    estatico(G,t){
      const m=t.madeira,F=.45,A=.3,fe=t.feltro;
      G.chao('feltro',-5,-D/2,5,D/2,0,fe,{uvs:.7,spec:0});
      G.box('veio',{x:0,y:-.42,z:-D/2-F/2,spec:.35,uvs:.18},10+2*F,.42+A,F,m);
      G.box('veio',{x:0,y:-.42,z:D/2+F/2,spec:.35,uvs:.18},10+2*F,.42+A,F,m);
      G.box('veio',{x:-5-F/2,y:-.42,z:0,spec:.35,uvs:.18,ry:Math.PI/2},D,.42+A,F,m);
      G.box('veio',{x:5+F/2,y:-.42,z:0,spec:.35,uvs:.18,ry:Math.PI/2},D,.42+A,F,m);
      G.box('veio',{x:0,y:-.42,z:0,uvs:.18},10,.42,D,vezes(m,.6));
      G.box('veio',{x:0,y:-.58,z:0,uvs:.18,fundo:true},10+2*F-.3,.16,D+2*F-.3,vezes(m,.4));
    },
    ler(agora){
      Wt=Math.max(1,caixa.clientWidth);Ht=Math.max(1,caixa.clientHeight);k=10/Wt;D=Ht*k;
      const ox=alvo.offsetLeft+alvo.clientLeft,oy=alvo.offsetTop+alvo.clientTop,parado=reduzido();
      pedras=[];
      for(const e of alvo.children){if(!e.classList||!e.classList.contains('dom'))continue;
        const meias=[...e.querySelectorAll('.half')].map(h=>Math.min(6,h.querySelectorAll('i').length));
        if(meias.length!==2)continue;
        const chave=meias.slice().sort().join('-');
        if(!vistas.has(e)){vistas.add(e);if(e.classList.contains('drop')&&!parado)quedas.set(chave,agora)}
        pedras.push({x:(ox+e.offsetLeft+e.offsetWidth/2-Wt/2)*k,z:(oy+e.offsetTop+e.offsetHeight/2-Ht/2)*k,w:e.offsetWidth*k,d:e.offsetHeight*k,meias,vert:e.classList.contains('double'),chave});
      }
    },
    cena(agora){
      const itens=[],marcas=[];let anima=false;
      marcas.push({tex:'mancha',m:mt(M.mover(.3,-.575,.3),escala(13.4,1,D+3.4)),cor:[0,0,0,.5]});
      for(const p of pedras){
        let y=0;const q=quedas.get(p.chave);
        if(q!==undefined){const f=(agora-q)/380;if(f>=1)quedas.delete(p.chave);else{y=(1-pulo(f))*1.4;anima=true}}
        const w=p.w*.94,d=p.d*.94,th=Math.min(w,d)*.3;
        marcas.push({tex:'mancha',m:mt(M.mover(p.x+.06,.003,p.z+.06),escala(w*1.5,1,d*1.5)),cor:[0,0,0,.42*(1-Math.min(1,y))]});
        itens.push({mal:'cubo',m:mt(M.mover(p.x,y,p.z),escala(w,th,d)),tinta:CORES.marfim});
        const yt=y+th+.002;
        p.meias.forEach((v,i)=>{const s=i?1:-1,m=p.vert?mt(M.mover(p.x,yt,p.z+s*d/4),escala(w*.86,1,d/2*.84)):mt(M.mover(p.x+s*w/4,yt,p.z),escala(w/2*.84,1,d*.86));
          itens.push({mal:'meia'+v,tex:'pips',m,tinta:[1,1,1]})});
        itens.push({mal:'cubo',m:p.vert?mt(M.mover(p.x,yt-.002,p.z),escala(w*.7,.004,.03)):mt(M.mover(p.x,yt-.002,p.z),escala(.03,.004,d*.7)),tinta:[.42,.32,.18]});
        itens.push({mal:'pino',m:M.mover(p.x,yt-.002,p.z),tinta:CORES.latao});
      }
      return{itens,marcas,anima};
    },
    mapa(){
      const ox=alvo.offsetLeft,oy=alvo.offsetTop,w=alvo.offsetWidth,h=alvo.offsetHeight;if(!w||!h)return null;
      const P=(x,y)=>[(ox+x-Wt/2)*k,0,(oy+y-Ht/2)*k];
      return{ret:[0,0,w,h],mundo:[P(0,0),P(w,0),P(w,h),P(0,h)]};
    },
    tocar:()=>null
  };
}

// Duelo Jong: as peças empilhadas em pirâmide de verdade; o desenho de cada uma vira textura
const ROSTOS=new Map();
let defsJong=null;
const avisar=()=>{for(const m of ativas)m.desenhar()};// o desenho de uma peça do Jong ficou pronto
function rosto(chave,el){
  let r=ROSTOS.get(chave);if(r)return r;
  const c=tela(128,128,x=>{const g=x.createLinearGradient(0,0,128,128);g.addColorStop(0,'#fffefa');g.addColorStop(.55,'#fbf1da');g.addColorStop(1,'#ead8b0');x.fillStyle=g;x.fillRect(0,0,128,128)});
  r={c,v:1,ok:!chave,erro:false};ROSTOS.set(chave,r);
  if(!chave)return r;
  const x=c.getContext('2d'),u=el.querySelector('u'),i=el.querySelector('i'),s=el.querySelector('svg');
  try{if(i){x.fillStyle=i.style.background||'#999';x.fillRect(28,116,72,6)}
    if(u){x.fillStyle=u.style.color||'#333';x.font='bold 15px system-ui,sans-serif';x.textBaseline='top';x.fillText(u.textContent||'',7,5)}}catch(e){}
  if(!s||typeof XMLSerializer!=='function'||typeof Image!=='function'){r.erro=true;return r}
  try{
    const k=s.cloneNode(true);k.setAttribute('width','100');k.setAttribute('height','100');k.removeAttribute('class');k.removeAttribute('style');
    if(!defsJong){const g=document.querySelector('defs radialGradient');defsJong=g?g.parentNode:null}
    if(defsJong)k.insertBefore(defsJong.cloneNode(true),k.firstChild);
    const img=new Image(),dw=107.5,dh=dw/1.1;
    img.onload=()=>{try{x.drawImage(img,10.25,7.7+(107.5-dh)/2,dw,dh);r.v++;r.ok=true}catch(e){r.erro=true}avisar()};
    img.onerror=()=>{r.erro=true;avisar()};
    img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(k));
  }catch(e){r.erro=true}
  return r;
}
function modoJong(caixa,alvo){
  const LW=.94,LD=1.1*.94,T=.6;
  let pecas=[];const marcasT=new WeakMap();
  const escuro=()=>{const d=caixa.querySelector('#dark');return!!d&&d.style.display==='block'};
  return{
    tipo:'jong',
    vista:{az:0,el:60,zm:1},
    limites:()=>[-3.55,3.55,-.32,1.3,-3.85,3.85],
    chaveEstatica:()=>'j',
    semGiro:escuro,
    // peça presa: o jogo tira e põe a classe nope de novo a cada toque; cada vez é um tremido novo
    mudou(e,antes){const mk=marcasT.get(e);if(mk&&!/\bnope\b/.test(antes)&&e.classList.contains('nope'))mk.nao=0},
    estatico(G,t){
      const m=t.madeira,F=.3;
      G.box('veio',{x:0,y:-.3,z:0,uvs:.2,fundo:true},6.6+2*F,.3,7.26+2*F,vezes(m,.8));
      G.chao('feltro',-3.3,-3.63,3.3,3.63,.001,t.feltro,{uvs:.7});
      G.box('veio',{x:0,y:0,z:-3.63-F/2,spec:.35,uvs:.2},6.6+2*F,.1,F,m);G.box('veio',{x:0,y:0,z:3.63+F/2,spec:.35,uvs:.2},6.6+2*F,.1,F,m);
      G.box('veio',{x:-3.3-F/2,y:0,z:0,spec:.35,uvs:.2},F,.1,7.26,m);G.box('veio',{x:3.3+F/2,y:0,z:0,spec:.35,uvs:.2},F,.1,7.26,m);
    },
    ler(agora){
      pecas=[];
      for(const e of alvo.children){if(!e.classList||!e.classList.contains('t'))continue;
        const p=String(e.dataset&&e.dataset.p||'').split(',').map(Number);if(p.length!==3||p.some(v=>!Number.isFinite(v)))continue;
        const L=e.classList,chave=e.getAttribute('aria-label')||'';
        let mk=marcasT.get(e);if(!mk){mk={};marcasT.set(e,mk)}
        if(L.contains('gone')){if(mk.foi===undefined)mk.foi=agora}
        if(L.contains('nope')){if(!mk.nao)mk.nao=agora}else mk.nao=0;
        let foco=false;try{foco=document.activeElement===e&&e.matches(':focus-visible')}catch(err){}
        pecas.push({e,x:(p[0]+1)/2-3,z:((p[1]+1)/2-3)*1.1,y:p[2]*T,chave,r:rosto(chave,e),bloq:L.contains('blocked'),sel:L.contains('sel'),ze:L.contains('zesel'),dica:L.contains('dica'),foco,mk});
      }
    },
    cena(agora,t){
      const itens=[],marcas=[];let anima=false,erro=false;
      marcas.push({tex:'mancha',m:mt(M.mover(.3,-.297,.3),escala(9.5,1,10.2)),cor:[0,0,0,.5]});
      for(const p of pecas){
        if(p.r.erro)erro=true;
        let x=p.x,y=p.y,s=1;
        if(p.mk.foi!==undefined){const f=(agora-p.mk.foi)/280;if(f>=1)continue;y+=suave(f)*1.1;s=1-suave(f)*.8;anima=true}
        if(p.mk.nao){const f=(agora-p.mk.nao)/250;if(f<1){x+=Math.sin(f*Math.PI*3)*.09;anima=true}}
        if(p.sel||p.ze)y+=.18;
        let marfim=CORES.marfim,costas=CORES.jade;
        if(p.sel)marfim=[1,.93,.6];else if(p.ze)marfim=[1,.82,.77];
        if(p.bloq&&!p.sel&&!p.ze){marfim=vezes(marfim,.7);costas=vezes(costas,.7)}
        const w=LW*s,d=LD*s;
        itens.push({mal:'cubo',m:mt(M.mover(x,y,p.z),escala(w,T*.3*s,d)),tinta:costas});
        itens.push({mal:'cubo',m:mt(M.mover(x,y+T*.3*s,p.z),escala(w,T*.7*s,d)),tinta:marfim});
        itens.push({mal:'face',rosto:p.r,m:mt(M.mover(x,y+T*s+.002,p.z),escala(w*.94,1,d*.94)),tinta:p.bloq&&!p.sel&&!p.ze?[.74,.74,.74]:[1,1,1]});
        const topo=y+T*s+.006,emCima=(c,k=1.04)=>marcas.push({tex:'moldura',m:mt(M.mover(x,topo,p.z),escala(w*k,1,d*k)),cor:c});
        if(p.sel)emCima([1,.8,.2,1]);
        if(p.ze)emCima([1,.36,.28,1]);
        if(p.dica){emCima([1,1,1,.55+.45*Math.sin(agora/110)]);anima=true}
        if(p.foco){const a=t.destaque;emCima([a[0],a[1],a[2],1],1.1)}
        if(y-p.y<.01&&p.y===0)marcas.push({tex:'mancha',m:mt(M.mover(x+.08,.004,p.z+.08),escala(w*1.5,1,d*1.45)),cor:[0,0,0,.35]});
      }
      return{itens,marcas,anima,erro};
    },
    mapa(){const w=alvo.offsetWidth,h=alvo.offsetHeight;if(!w||!h)return null;return{ret:[0,0,w,h],mundo:[[-3,0,-3.3],[3,0,-3.3],[3,0,3.3],[-3,0,3.3]]}},
    tocar(r){let melhor=null,tm=1e9;
      for(const p of pecas){if(p.mk.foi!==undefined)continue;const h=p.y+T+(p.sel||p.ze?.18:0);
        const t=naCaixa(r,[p.x-LW/2,p.y,p.z-LD/2],[p.x+LW/2,h,p.z+LD/2]);if(t>=0&&t<tm){tm=t;melhor=p.e}}
      return melhor}
  };
}

const MODOS={damas:(c,a)=>modoTabuleiro(c,a,'damas'),xadrez:(c,a)=>modoTabuleiro(c,a,'xadrez'),domino:modoDomino,jong:modoJong};

// ---------------------------------------------------------------- a mesa na tela
const css=`
.m3-on{position:relative!important;perspective:none!important}
.m3-on.m3-limpa{background:transparent!important;border-color:transparent!important;box-shadow:none!important}
.m3-on.m3-domino{transform:none!important;border-width:0!important}
.m3-raiz{position:absolute;inset:0;overflow:hidden;z-index:0;pointer-events:auto}
.m3-raiz canvas{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none;cursor:grab}
.m3-alvo{transform-origin:0 0!important;scale:none!important;translate:none!important;rotate:none!important;pointer-events:none!important;background:transparent!important;border-color:transparent!important;box-shadow:none!important;animation:none!important;z-index:1}
.m3-alvo *{pointer-events:none!important}
.m3-alvo .sq{background:transparent!important;box-shadow:none!important}
.m3-alvo .sq:before,.m3-alvo .sq:after{display:none!important}
.m3-alvo .pc,.m3-alvo .ch,.m3-alvo .dom,.m3-alvo .t{opacity:0!important;animation:none!important;transition:none!important}
.m3-volta{position:absolute;right:8px;top:8px;z-index:3;width:38px;height:38px;border-radius:50%;border:1.5px solid #ffffff4d;background:#120d0ad9;color:#fff;font:900 19px/1 system-ui,sans-serif;display:flex;align-items:center;justify-content:center;padding:0;box-shadow:0 3px 8px #0008;cursor:pointer}
.m3-volta[hidden]{display:none}
.m3-aviso{position:absolute;left:50%;bottom:10px;z-index:3;transform:translateX(-50%);padding:5px 13px;border-radius:99px;background:#120d0ad9;border:1.5px solid #ffffff3d;color:#fff;font:800 12px/1.2 system-ui,sans-serif;white-space:nowrap;pointer-events:none;transition:opacity .6s}
.m3-aviso.some{opacity:0}
`;
let cssPosto=false;
const DIR=norm([-.5,1,-.38]);
const vistas={};
let mostrouAviso=false;
try{mostrouAviso=!!localStorage.getItem('bz-m3-giro')}catch(e){}

function criar(caixa,alvo,tipo){
  const modo=MODOS[tipo](caixa,alvo);
  if(!cssPosto){const s=document.createElement('style');s.textContent=css;document.head.append(s);cssPosto=true}
  const raiz=document.createElement('div');raiz.className='m3-raiz';
  const cv=document.createElement('canvas');cv.setAttribute('aria-hidden','true');raiz.append(cv);
  const gl=cv.getContext('webgl',{antialias:true,alpha:true,premultipliedAlpha:true})||cv.getContext('experimental-webgl');
  if(!gl)return null;
  function prog(vs,fs){
    const p=gl.createProgram();
    for(const[t,s]of[[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){const sh=gl.createShader(t);gl.shaderSource(sh,s);gl.compileShader(sh);
      if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(sh));gl.attachShader(p,sh)}
    ATR.forEach((a,i)=>gl.bindAttribLocation(p,i,a));gl.linkProgram(p);
    if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));
    const u={};const n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i);u[a.name]=gl.getUniformLocation(p,a.name)}
    return{p,u};
  }
  let PL,PS,PU;
  try{PL=prog(VS,FS);PS=prog(VS_S,FS_S);PU=prog(VS_U,FS_U)}catch(e){return null}
  const anis=gl.getExtension('EXT_texture_filter_anisotropic')||gl.getExtension('WEBKIT_EXT_texture_filter_anisotropic');
  let grosso=false;try{grosso=matchMedia('(pointer:coarse)').matches}catch(e){}
  const TS=Math.min(grosso?1024:2048,gl.getParameter(gl.MAX_TEXTURE_SIZE));
  const buf=arr=>{const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(arr),gl.STATIC_DRAW);return{b,n:arr.length/13}};
  const tex=(c,rep=true,t=gl.createTexture())=>{gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    const w=rep?gl.REPEAT:gl.CLAMP_TO_EDGE;gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,w);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,w);
    if(anis)gl.texParameterf(gl.TEXTURE_2D,anis.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(4,gl.getParameter(anis.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));return t};
  const T=texturas(),TX={};for(const k in T)TX[k]=tex(T[k],!PRENDE.includes(k));
  const MB={},MA=malhas();for(const k in MA)MB[k]=buf(MA[k]);
  const rostos=new Map();// textura de cada rosto do Jong, refeita quando o desenho chega
  const texRosto=r=>{let q=rostos.get(r);if(!q){q={t:gl.createTexture(),v:0};rostos.set(r,q)}if(q.v!==r.v){tex(r.c,false,q.t);q.v=r.v}return q.t};

  // mapa de sombra
  const fbT=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,fbT);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,TS,TS,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
  for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.NEAREST],[gl.TEXTURE_MAG_FILTER,gl.NEAREST],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);
  const fb=gl.createFramebuffer(),rb=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,rb);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,TS,TS);
  gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,fbT,0);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,rb);
  const sombraOk=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  const I=M.mover(0,0,0);

  // a partir daqui a mesa entra na tela
  let cor=tema(caixa);
  const volta=document.createElement('button');volta.type='button';volta.className='m3-volta';volta.textContent='⟲';
  volta.title='Voltar a vista';volta.setAttribute('aria-label','Voltar a vista da mesa');volta.hidden=true;
  caixa.classList.add('m3-on','m3-'+tipo);if(modo.limpar)caixa.classList.add('m3-limpa');
  caixa.prepend(raiz);caixa.append(volta);
  let posPus=false;
  try{if(getComputedStyle(alvo).position==='static'){alvo.style.position='relative';posPus=true}}catch(e){}
  alvo.classList.add('m3-alvo');

  let v=vistas[tipo]?{...vistas[tipo]}:{...modo.vista};
  let VP=null,olho=[0,0,0],W=1,Hc=1,pedido=0,morto=false,est=[],chaveE=null,LUZ=null,eu=null;
  function montarEstatica(){
    for(const b of est)gl.deleteBuffer(b.b);est=[];
    const G=Construtor();modo.estatico(G,cor);
    for(const k in G.lotes)est.push({...buf(G.lotes[k]),t:k});
    chaveE=modo.chaveEstatica();
  }
  function medir(){
    W=Math.max(1,raiz.clientWidth);Hc=Math.max(1,raiz.clientHeight);
    let dpr=Math.min(window.devicePixelRatio||1,2);if(W*Hc*dpr*dpr>2.4e6)dpr=Math.sqrt(2.4e6/(W*Hc));
    const w=Math.round(W*dpr),h=Math.round(Hc*dpr);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
  }
  function calcCam(){
    const[x0,x1,y0,y1,z0,z1]=modo.limites(),asp=W/Hc,fov=30*Math.PI/180,el=v.el*Math.PI/180,az=v.az*Math.PI/180;
    const alvoC=[(x0+x1)/2,(y0+y1)/2*.4,(z0+z1)/2],dir=[Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el)];
    const cantos=[];for(const x of[x0,x1])for(const y of[y0,y1])for(const z of[z0,z1])cantos.push([x,y,z]);
    const raioC=Math.hypot(x1-x0,y1-y0,z1-z0)/2;let d=raioC*3;
    for(let it=0;it<6;it++){
      const e=[alvoC[0]+dir[0]*d,alvoC[1]+dir[1]*d,alvoC[2]+dir[2]*d],m=M.mul(M.persp(fov,asp,Math.max(.1,d-raioC*2),d+raioC*2),M.olhar(e,alvoC,[0,1,0]));
      let q=0;for(const c of cantos){const p=M.aplicar(m,c);q=Math.max(q,Math.abs(p[0])/.94,Math.abs(p[1])/.9)}
      d*=.15+.85*q;
    }
    d/=v.zm;olho=[alvoC[0]+dir[0]*d,alvoC[1]+dir[1]*d,alvoC[2]+dir[2]*d];
    VP=M.mul(M.persp(fov,asp,Math.max(.1,d-raioC*2.2),d+raioC*2.2),M.olhar(olho,alvoC,[0,1,0]));
    const R=Math.max(Math.abs(x0),Math.abs(x1),Math.abs(z0),Math.abs(z1))*1.2;
    LUZ=M.mul(M.orto(-R,R,-R,R,.5,R*6),M.olhar([DIR[0]*R*3,DIR[1]*R*3,DIR[2]*R*3],[0,0,0],[0,0,-1]));
  }
  function attrs(){const s=52;
    gl.vertexAttribPointer(0,3,gl.FLOAT,false,s,0);gl.vertexAttribPointer(1,3,gl.FLOAT,false,s,12);gl.vertexAttribPointer(2,3,gl.FLOAT,false,s,24);
    gl.vertexAttribPointer(3,2,gl.FLOAT,false,s,36);gl.vertexAttribPointer(4,2,gl.FLOAT,false,s,44)}
  for(let i=0;i<5;i++)gl.enableVertexAttribArray(i);
  const desenha=b=>{gl.bindBuffer(gl.ARRAY_BUFFER,b.b);attrs();gl.drawArrays(gl.TRIANGLES,0,b.n)};
  const tela2=p=>{const q=M.aplicar(VP,p);return[(q[0]*.5+.5)*W,(1-(q[1]*.5+.5))*Hc]};
  // encaixa os botões do jogo, invisíveis, em cima da mesa desenhada (foco do teclado e dicas ficam no lugar)
  function encaixar(){
    const mp=modo.mapa();if(!mp)return;
    const[x0,y0,x1,y1]=mp.ret;if(!(x1-x0>1&&y1-y0>1))return;
    const ox=alvo.offsetLeft,oy=alvo.offsetTop,c=mp.mundo.map(p=>{const s=tela2(p);return[s[0]-ox,s[1]-oy]});
    const H=homografia(mp.ret,c);if(!H.every(Number.isFinite))return;
    alvo.style.setProperty('transform',css3d(H),'important');
  }
  function quadro(){
    pedido=0;if(morto)return;
    if(!caixa.isConnected||!alvo.isConnected){destruir();return}
    const agora=performance.now();
    modo.ler(agora);
    medir();
    const c2=tema(caixa);if(String(c2.madeira)+c2.feltro+c2.destaque!==String(cor.madeira)+cor.feltro+cor.destaque){cor=c2;chaveE=null}// trocou o tema: refaz a madeira e o feltro
    if(modo.chaveEstatica()!==chaveE)montarEstatica();
    calcCam();
    const cena=modo.cena(agora,cor);
    if(cena.erro){destruir();return}
    const itens=cena.itens;
    let texItem;
    try{texItem=itens.map(it=>it.rosto?texRosto(it.rosto):TX[it.tex||'liso'])}catch(e){destruir();return}// desenho que o navegador não deixa usar: volta ao tabuleiro antigo
    gl.enable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);
    if(sombraOk){
      gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,TS,TS);gl.clearColor(1,1,1,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      gl.useProgram(PS.p);gl.uniformMatrix4fv(PS.u.uLuz,false,LUZ);gl.uniformMatrix4fv(PS.u.uM,false,I);
      for(const b of est)desenha(b);
      for(const it of itens){gl.uniformMatrix4fv(PS.u.uM,false,it.m);desenha(MB[it.mal])}
      gl.bindFramebuffer(gl.FRAMEBUFFER,null);
    }
    gl.viewport(0,0,cv.width,cv.height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.useProgram(PL.p);const u=PL.u;
    gl.uniformMatrix4fv(u.uVP,false,VP);gl.uniformMatrix4fv(u.uM,false,I);gl.uniformMatrix4fv(u.uLuz,false,LUZ);
    gl.uniform3fv(u.uTinta,[1,1,1]);gl.uniform3fv(u.uSol,[1.0,.9,.76]);gl.uniform3fv(u.uCeu,[.62,.62,.66]);gl.uniform3fv(u.uChao,[.34,.28,.22]);
    gl.uniform3fv(u.uDir,DIR);gl.uniform3fv(u.uOlho,olho);gl.uniform1f(u.uTx,1/TS);
    gl.uniform1i(u.uTex,0);gl.uniform1i(u.uSom,1);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,sombraOk?fbT:TX.liso);gl.activeTexture(gl.TEXTURE0);
    for(const b of est){gl.bindTexture(gl.TEXTURE_2D,TX[b.t]||TX.liso);desenha(b)}
    itens.forEach((it,i)=>{gl.bindTexture(gl.TEXTURE_2D,texItem[i]);gl.uniformMatrix4fv(u.uM,false,it.m);gl.uniform3fv(u.uTinta,it.tinta||[1,1,1]);desenha(MB[it.mal])});
    // por cima, sem luz: sombras de contato e as marcas da vez (casa escolhida, destinos, xeque)
    gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);
    gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(-1,-2);
    gl.useProgram(PU.p);gl.uniformMatrix4fv(PU.u.uVP,false,VP);gl.uniform1i(PU.u.uTex,0);
    for(const mk of cena.marcas){gl.bindTexture(gl.TEXTURE_2D,TX[mk.tex]||TX.liso);gl.uniformMatrix4fv(PU.u.uM,false,mk.m);gl.uniform4fv(PU.u.uCor,mk.cor);desenha(MB.quadU)}
    gl.disable(gl.POLYGON_OFFSET_FILL);gl.depthMask(true);gl.disable(gl.BLEND);
    encaixar();
    if(cena.anima)pedir();
  }
  function pedir(){if(!pedido&&!morto)pedido=requestAnimationFrame(quadro)}

  // ---- girar, aproximar e tocar
  const padrao=()=>Math.abs(v.az-modo.vista.az)<.5&&Math.abs(v.el-modo.vista.el)<.5&&Math.abs(v.zm-modo.vista.zm)<.02;
  let aviso=null;
  function mudouVista(){vistas[tipo]={...v};volta.hidden=padrao();if(aviso){aviso.classList.add('some')}pedir()}
  volta.onclick=e=>{e.stopPropagation();v={...modo.vista};vistas[tipo]=null;volta.hidden=true;pedir()};
  volta.hidden=padrao();
  const dedos=new Map();let arr=null,pinca=0;
  const distDedos=()=>{const p=[...dedos.values()];return p.length<2?0:Math.hypot(p[0][0]-p[1][0],p[0][1]-p[1][1])};
  const escalaTela=()=>{const r=raiz.getBoundingClientRect();return{r,kx:W/(r.width||W),ky:Hc/(r.height||Hc)}};
  function tocar(cx,cy){
    if(!VP)return;const{r,kx,ky}=escalaTela(),x=(cx-r.left)*kx,y=(cy-r.top)*ky;
    const el=modo.tocar(raio(VP,x/W*2-1,1-y/Hc*2));
    if(el&&typeof el.click==='function')el.click();
  }
  cv.addEventListener('pointerdown',e=>{
    try{cv.setPointerCapture(e.pointerId)}catch(err){}
    dedos.set(e.pointerId,[e.clientX,e.clientY]);
    if(dedos.size===1)arr={x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,mexeu:false};
    else{if(arr)arr.mexeu=true;pinca=distDedos()}
  });
  cv.addEventListener('pointermove',e=>{
    if(!dedos.has(e.pointerId))return;dedos.set(e.pointerId,[e.clientX,e.clientY]);
    if(dedos.size>=2){const d=distDedos();if(pinca&&d){v.zm=lim(v.zm*d/pinca,.7,2.4);mudouVista()}pinca=d;return}
    if(!arr)return;
    if(!arr.mexeu&&Math.hypot(e.clientX-arr.x0,e.clientY-arr.y0)<8)return;
    arr.mexeu=true;const dx=e.clientX-arr.x,dy=e.clientY-arr.y;arr.x=e.clientX;arr.y=e.clientY;
    if(modo.semGiro&&modo.semGiro())return;// no Jong sem luz, o dedo carrega a lanterna
    // dedo para a direita: a mesa gira para a direita (a câmera anda para o outro lado)
    v.az=((v.az-dx*.5)%360+540)%360-180;v.el=lim(v.el+dy*.3,24,86);mudouVista();
  });
  const solta=e=>{const era=dedos.has(e.pointerId);dedos.delete(e.pointerId);
    if(dedos.size===0){if(era&&e.type==='pointerup'&&arr&&!arr.mexeu)tocar(e.clientX,e.clientY);arr=null;pinca=0}
    else pinca=distDedos()};
  cv.addEventListener('pointerup',solta);cv.addEventListener('pointercancel',solta);
  cv.addEventListener('wheel',e=>{e.preventDefault();v.zm=lim(v.zm*Math.exp(-e.deltaY*.0015),.7,2.4);mudouVista()},{passive:false});
  if(!mostrouAviso){mostrouAviso=true;try{localStorage.setItem('bz-m3-giro','1')}catch(e){}
    aviso=document.createElement('div');aviso.className='m3-aviso';aviso.textContent='Arraste para girar a mesa';caixa.append(aviso);
    setTimeout(()=>aviso&&aviso.classList.add('some'),3800);setTimeout(()=>{if(aviso){aviso.remove();aviso=null}},4600)}

  const mo=typeof MutationObserver==='function'?new MutationObserver(lista=>{let muda=false;for(const r of lista){if(r.target===alvo&&r.attributeName==='style')continue;muda=true;if(modo.mudou&&r.attributeName==='class')modo.mudou(r.target,r.oldValue||'')}if(muda)pedir()}):null;
  if(mo)mo.observe(alvo,{subtree:true,childList:true,attributes:true,attributeOldValue:true,attributeFilter:['class','aria-label','style','data-p']});
  const ro=typeof ResizeObserver==='function'?new ResizeObserver(()=>pedir()):null;if(ro)ro.observe(caixa);
  alvo.addEventListener('focusin',pedir);alvo.addEventListener('focusout',pedir);
  cv.addEventListener('webglcontextlost',e=>{e.preventDefault();if(!morto)setTimeout(destruir,0)});
  const vigia=setInterval(()=>{if(!caixa.isConnected||!alvo.isConnected)destruir()},2000);

  function destruir(){
    if(morto)return;morto=true;
    if(pedido)cancelAnimationFrame(pedido);clearInterval(vigia);if(mo)mo.disconnect();if(ro)ro.disconnect();
    alvo.removeEventListener('focusin',pedir);alvo.removeEventListener('focusout',pedir);
    const x=gl.getExtension('WEBGL_lose_context');if(x)x.loseContext();
    raiz.remove();volta.remove();if(aviso)aviso.remove();
    caixa.classList.remove('m3-on','m3-limpa','m3-'+tipo);alvo.classList.remove('m3-alvo');alvo.style.removeProperty('transform');if(posPus)alvo.style.removeProperty('position');
    ativas.delete(eu);if(porCaixa.get(caixa)===eu)porCaixa.delete(caixa);
  }
  montarEstatica();pedir();
  eu={tipo,caixa,alvo,destruir,desenhar:pedir,vista:()=>({...v}),girar(dx,dy){v.az=((v.az-dx*.5)%360+540)%360-180;v.el=lim(v.el+dy*.3,24,86);mudouVista()},
    tocarEm:tocar,_modo:modo,_vp:()=>VP};
  return eu;
}

const ativas=new Set(),porCaixa=new WeakMap();let guardadas=[];
const ligado=()=>{const f=window.BZFX;return!(f&&f.cfg&&f.cfg.mesa3d===false)};
function ligar(caixa,alvo,tipo){
  if(!caixa||!alvo||!MODOS[tipo])return null;
  for(const m of[...ativas])if(!m.caixa.isConnected||!m.alvo.isConnected)m.destruir();// jogo que já saiu da tela solta o WebGL antes
  guardadas=guardadas.filter(g=>g.caixa!==caixa&&g.caixa.isConnected);guardadas.push({caixa,alvo,tipo});
  const velha=porCaixa.get(caixa);if(velha)velha.destruir();
  if(!ligado()||!MQ.suportado())return null;
  let m=null;try{m=criar(caixa,alvo,tipo)}catch(e){m=null}
  if(m){ativas.add(m);porCaixa.set(caixa,m)}
  return m;
}
// Ajustes > Mesas em 3D: desligar volta já ao tabuleiro de antes; ligar refaz as mesas abertas
function ajuste(ligada){
  if(!ligada){for(const m of[...ativas])m.destruir();return}
  for(const g of guardadas.filter(g=>g.caixa.isConnected&&g.alvo.isConnected))if(!porCaixa.get(g.caixa))ligar(g.caixa,g.alvo,g.tipo);
}
window.BZMesa3D={ligar,ajuste,ativas:()=>ativas.size,_teste:{homografia,aplicaH,quadrado,raio,noPlano,naCaixa,malhas,MODOS,rotY,css3d,rgb}};
})();
