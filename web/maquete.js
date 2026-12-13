// Mistério no Boteco: o tabuleiro como uma maquete de arquitetura, em 3D de verdade.
// WebGL puro, feito aqui (sem biblioteca e sem pedir nada a outros sites): base de madeira com placa de latão,
// pisos com textura desenhada na hora, paredes cortadas, móveis em miniatura, sol com sombra suave
// e peões que pulam de sala em sala. Desenha só quando algo muda: parado, não gasta bateria.
// Sem WebGL, o misterio.js continua com o tabuleiro antigo.
(()=>{
'use strict';
const L=10,ESP=.32,ALT=2,PORTA=1.3,MARG=2.4,BASE=2.6,LIM=15,EXT=LIM+MARG,ESC=1.15,RPEAO=.62*ESC;
const centro=i=>[((i%3)-1)*L,(Math.floor(i/3)-1)*L];
// onde os peões ficam dentro de cada sala (longe dos móveis)
const ANC=[[.6,1.6],[0,1.8],[0,1.8],[.2,2.5],[.6,1.8],[-.6,2.2],[.6,.4],[.4,1.4],[-.2,.6]];
function vagas(n){
  if(n<=3)return Array.from({length:n},(_,k)=>[(k-(n-1)/2)*1.7,0]);
  const a=Math.ceil(n/2),b=n-a,o=[];
  for(let k=0;k<a;k++)o.push([(k-(a-1)/2)*1.7,-.9]);
  for(let k=0;k<b;k++)o.push([(k-(b-1)/2)*1.7,.9]);
  return o;
}
const naRua=p=>[-6.25+p*2.5,EXT-1.2];
function posPeao(pecas,p){
  const s=pecas[p];
  if(typeof s!=='number'||s<0||s>8)return naRua(p);
  const juntos=[];pecas.forEach((x,k)=>{if(x===s)juntos.push(k)});
  const v=vagas(juntos.length)[juntos.indexOf(p)],[cx,cz]=centro(s);
  return[cx+ANC[s][0]+v[0],cz+ANC[s][1]+v[1]];
}
function salaNoPonto(x,z){
  if(Math.abs(x)>=LIM||Math.abs(z)>=LIM)return -1;
  return Math.floor((z+LIM)/L)*3+Math.floor((x+LIM)/L);
}

// ---------------------------------------------------------------- geometria (sem DOM: também roda no teste)
const cruz=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const norm=v=>{const l=Math.hypot(v[0],v[1],v[2])||1;return[v[0]/l,v[1]/l,v[2]/l]};
function Construtor(){
  const lotes={},pegadas=[];
  let bb=null;
  function rot(v,o){
    let[x,y,z]=v;
    if(o.rx){const c=Math.cos(o.rx),s=Math.sin(o.rx);[y,z]=[y*c-z*s,y*s+z*c]}
    if(o.rz){const c=Math.cos(o.rz),s=Math.sin(o.rz);[x,y]=[x*c-y*s,x*s+y*c]}
    if(o.ry){const c=Math.cos(o.ry),s=Math.sin(o.ry);[x,z]=[x*c+z*s,-x*s+z*c]}
    return[x,y,z];
  }
  function vert(a,p,n,c,u,o){
    const q=rot(p,o),m=rot(n,o),X=q[0]+(o.x||0),Y=q[1]+(o.y||0),Z=q[2]+(o.z||0);
    a.push(X,Y,Z,m[0],m[1],m[2],c[0],c[1],c[2],u[0],u[1],o.spec||0,o.emi||0);
    if(bb){bb[0]=Math.min(bb[0],X);bb[1]=Math.min(bb[1],Z);bb[2]=Math.max(bb[2],X);bb[3]=Math.max(bb[3],Z);bb[4]=Math.min(bb[4],Y)}
  }
  const lote=t=>lotes[t]||(lotes[t]=[]);
  function inicio(){bb=[1e9,1e9,-1e9,-1e9,1e9]}
  function fim(o){if(o.pega!==false&&bb[4]<2.4)pegadas.push(bb.slice(0,4));bb=null}
  function quad(t,o,c,p,n,uv){const a=lote(t),N=p.length===4?[n,n,n,n]:n;for(const k of[0,1,2,0,2,3])vert(a,p[k],N[k],c,uv[k],o)}
  function box(t,o,w,h,d,c){
    inicio();const s=o.uvs||.25;
    for(const n of[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]]){
      if(n[1]===-1&&!o.fundo)continue;
      const up=n[1]?[0,0,n[1]>0?-1:1]:[0,1,0],u=cruz(up,n);
      const su=Math.abs(u[0]*w+u[1]*h+u[2]*d),sv=Math.abs(up[0]*w+up[1]*h+up[2]*d);
      const ct=[n[0]*w/2,h/2+n[1]*h/2,n[2]*d/2];
      const P=(a,b)=>[ct[0]+u[0]*a*su/2+up[0]*b*sv/2,ct[1]+u[1]*a*su/2+up[1]*b*sv/2,ct[2]+u[2]*a*su/2+up[2]*b*sv/2];
      quad(t,o,c,[P(-1,-1),P(1,-1),P(1,1),P(-1,1)],n,[[0,0],[su*s,0],[su*s,sv*s],[0,sv*s]]);
    }
    fim(o);
  }
  function cil(t,o,rb,rt,h,seg,c){
    inicio();const a=lote(t),s=o.uvs||.25,k=(rb-rt)/h;
    for(let i=0;i<seg;i++){
      const t0=i/seg*Math.PI*2,t1=(i+1)/seg*Math.PI*2,c0=Math.cos(t0),s0=Math.sin(t0),c1=Math.cos(t1),s1=Math.sin(t1);
      const n0=norm([c0,k,s0]),n1=norm([c1,k,s1]),u0=i/seg*6.28*rb*s,u1=(i+1)/seg*6.28*rb*s;
      const P=[[rb*c0,0,rb*s0],[rb*c1,0,rb*s1],[rt*c1,h,rt*s1],[rt*c0,h,rt*s0]],N=[n0,n1,n1,n0],U=[[u0,0],[u1,0],[u1,h*s],[u0,h*s]];
      for(const j of[0,1,2,0,2,3])vert(a,P[j],N[j],c,U[j],o);
      if(o.tampa!==false&&rt>0)for(const p of[[0,h,0],[rt*c1,h,rt*s1],[rt*c0,h,rt*s0]])vert(a,p,[0,1,0],c,[p[0]*s,p[2]*s],o);
      if(o.fundo&&rb>0)for(const p of[[0,0,0],[rb*c0,0,rb*s0],[rb*c1,0,rb*s1]])vert(a,p,[0,-1,0],c,[p[0]*s,p[2]*s],o);
    }
    fim(o);
  }
  function torno(t,o,perfil,seg,c){ // sólido de revolução: perfil [[raio,altura],...] de baixo para cima
    inicio();const a=lote(t),nv=perfil.map((p,j)=>{
      const A=perfil[Math.max(0,j-1)],B=perfil[Math.min(perfil.length-1,j+1)];
      return[B[1]-A[1],-(B[0]-A[0])];
    });
    for(let i=0;i<seg;i++){
      const t0=i/seg*Math.PI*2,t1=(i+1)/seg*Math.PI*2,c0=Math.cos(t0),s0=Math.sin(t0),c1=Math.cos(t1),s1=Math.sin(t1);
      for(let j=0;j<perfil.length-1;j++){
        const[r0,y0]=perfil[j],[r1,y1]=perfil[j+1],m0=nv[j],m1=nv[j+1];
        const P=[[r0*c0,y0,r0*s0],[r0*c1,y0,r0*s1],[r1*c1,y1,r1*s1],[r1*c0,y1,r1*s0]];
        const N=[norm([m0[0]*c0,m0[1],m0[0]*s0]),norm([m0[0]*c1,m0[1],m0[0]*s1]),norm([m1[0]*c1,m1[1],m1[0]*s1]),norm([m1[0]*c0,m1[1],m1[0]*s0])];
        for(const k of[0,1,2,0,2,3])vert(a,P[k],N[k],c,[i/seg,j/perfil.length],o);
      }
    }
    fim(o);
  }
  function esfera(t,o,r,seg,c){
    inicio();const a=lote(t),an=seg/2;
    const P=(i,j)=>{const th=i/seg*Math.PI*2,ph=j/an*Math.PI;return[Math.cos(th)*Math.sin(ph),Math.cos(ph),Math.sin(th)*Math.sin(ph)]};
    for(let i=0;i<seg;i++)for(let j=0;j<an;j++){
      const q=[P(i,j),P(i+1,j),P(i+1,j+1),P(i,j+1)];
      for(const k of[0,1,2,0,2,3])vert(a,[q[k][0]*r,q[k][1]*r+r,q[k][2]*r],q[k],c,[0,0],o);
    }
    fim(o);
  }
  function chao(t,x0,z0,x1,z1,y,c,o={}){
    const s=o.uvs||.25;inicio();
    quad(t,{...o},c,[[x0,y,z1],[x1,y,z1],[x1,y,z0],[x0,y,z0]],[0,1,0],o.uv01?[[0,1],[1,1],[1,0],[0,0]]:[[x0*s,z1*s],[x1*s,z1*s],[x1*s,z0*s],[x0*s,z0*s]]);
    fim({pega:false});
  }
  // sombra de contato (mancha macia no chão) e escurecido junto das paredes
  function mancha(x,z,w,d,alfa,ry=0){quad('mancha',{x,y:.012,z,ry,spec:alfa},[0,0,0],[[-w/2,0,d/2],[w/2,0,d/2],[w/2,0,-d/2],[-w/2,0,-d/2]],[0,1,0],[[0,1],[1,1],[1,0],[0,0]])}
  function faixa(x0,z0,x1,z1,lado,alfa){ // lado: de onde vem a parede (borda escura)
    const p=[[x0,.01,z1],[x1,.01,z1],[x1,.01,z0],[x0,.01,z0]];
    const uv={n:[[0,1],[0,1],[0,0],[0,0]],s:[[0,0],[0,0],[0,1],[0,1]],o:[[0,0],[0,1],[0,1],[0,0]],l:[[0,1],[0,0],[0,0],[0,1]]}[lado];
    quad('faixa',{spec:alfa},[0,0,0],p,[0,1,0],uv);
  }
  return{lotes,pegadas,box,cil,torno,esfera,chao,mancha,faixa,quad};
}

// ---------------------------------------------------------------- a maquete
const C={
  mEsc:[.36,.22,.13],mMed:[.58,.39,.23],mCla:[.82,.64,.43],ouro:[.86,.66,.26],inox:[.8,.82,.84],preto:[.13,.13,.14],grafite:[.26,.27,.29],
  branco:[.95,.94,.91],creme:[.94,.91,.85],verm:[.74,.16,.13],amar:[.98,.76,.14],verde:[.16,.46,.22],azul:[.2,.38,.62],vidro:[.62,.77,.84],
  ambar:[.62,.33,.08],garrafaV:[.12,.36,.18],pele:[.86,.72,.55],cinza:[.58,.6,.62],folha:[.25,.5,.2],folha2:[.33,.6,.24]
};
function construir(){
  const G=Construtor(),B=G.box,Cy=G.cil,S=G.esfera;
  // em coordenadas da sala i (centro da sala = 0,0)
  const em=i=>{const[cx,cz]=centro(i);const f=o=>({...o,x:cx+(o.x||0),z:cz+(o.z||0)});return{
    b:(t,o,w,h,d,c)=>B(t,f(o),w,h,d,c),c:(t,o,rb,rt,h,seg,c)=>Cy(t,f(o),rb,rt,h,seg,c),s:(t,o,r,seg,c)=>S(t,f(o),r,seg,c),
    t:(t,o,p,seg,c)=>G.torno(t,f(o),p,seg,c),m:(x,z,w,d,a=.55,ry=0)=>G.mancha(cx+x,cz+z,w,d,a,ry),cx,cz}};
  const gira=(x,z,ry,dx,dz)=>[x+dx*Math.cos(ry)+dz*Math.sin(ry),z-dx*Math.sin(ry)+dz*Math.cos(ry)];

  // ---- base (plinto de madeira, grama, rua e a placa de latão)
  B('veio',{x:0,y:-BASE,z:0,uvs:.12,fundo:true,pega:false},EXT*2,BASE-.16,EXT*2,C.mEsc);
  B('ruido',{x:0,y:-BASE-.05,z:0,pega:false},EXT*2+.4,.25,EXT*2+.4,[.16,.1,.06]);
  const gramado=[.34,.47,.22];
  B('ruido',{x:0,y:-.16,z:-(LIM+MARG/2),uvs:.5,pega:false},EXT*2,.08,MARG,gramado);
  B('ruido',{x:-(LIM+MARG/2),y:-.16,z:-MARG/2,uvs:.5,pega:false},MARG,.08,LIM*2+MARG,gramado);
  B('ruido',{x:LIM+MARG/2,y:-.16,z:-MARG/2,uvs:.5,pega:false},MARG,.08,LIM*2+MARG,gramado);
  B('ruido',{x:0,y:-.16,z:LIM+MARG/2,uvs:.5,pega:false},EXT*2,.07,MARG,[.25,.25,.27]);
  for(let k=0;k<6;k++)B('liso',{x:-3.75+k*1.5,y:-.09,z:LIM+MARG/2,pega:false},.8,.006,MARG-.5,[.92,.92,.88]);
  for(const x of[-14,-10,-6,6,10,14])B('liso',{x,y:-.09,z:LIM+MARG-.25,pega:false},2,.006,.12,[.95,.78,.2]);
  B('ruido',{x:0,y:-.09,z:LIM+.25,pega:false},LIM*2,.1,.5,[.72,.71,.68]); // meio-fio
  B('placa',{x:0,y:-2.05,z:EXT+.03,uvs:1,pega:false},9.6,1.6,.06,[1,1,1]);
  G.quad('placa',{x:0,y:-2.05,z:EXT+.061,spec:.8},[1,1,1],[[-4.8,0,0],[4.8,0,0],[4.8,1.6,0],[-4.8,1.6,0]],[0,0,1],[[0,0],[1,0],[1,1],[0,1]]);
  for(const x of[-4.5,4.5])Cy('liso',{x,y:-1.25,z:EXT+.06,rx:Math.PI/2,spec:.8,pega:false},.09,.09,.05,8,C.ouro);
  // arvorezinhas de maquete no gramado
  const arvore=(x,z,e=1)=>{Cy('veio',{x,y:-.08,z,pega:false},.12*e,.09*e,1.1*e,7,C.mEsc);
    S('ruido',{x,y:.75*e,z,pega:false},.75*e,10,C.folha);S('ruido',{x:x+.35*e,y:1.1*e,z:z-.2*e,pega:false},.55*e,10,C.folha2);S('ruido',{x:x-.3*e,y:1.25*e,z:z+.15*e,pega:false},.45*e,10,C.folha)};
  for(const[x,z,e]of[[-16.2,-16.1,1.1],[-8,-16.3,.8],[1.5,-16.2,.9],[9,-16.1,1],[16.2,-16.2,1.15],[-16.3,-7,.9],[-16.2,3,.8],[16.2,-6,.85],[16.3,4.5,1],[-16.2,11.5,.75],[16.2,12,.8]])arvore(x,z,e);

  // ---- pisos (placas com espessura, como numa maquete)
  const PISO=[['tabuas',[.55,.37,.22],.22],['xadrez',[1,1,1],.4],['tabuas',[.86,.68,.47],.22],['ruido',[.5,.13,.14],.4],['tabuas',[.3,.24,.2],.22],
    ['azulejo',[.8,.9,.98],.35],['pedra',[.86,.8,.72],.2],['petit',[1,1,1],.12],['tabuas',[.66,.45,.26],.3]];
  PISO.forEach(([t,c,s],i)=>{const[cx,cz]=centro(i);
    B('ruido',{x:cx,y:-.16,z:cz,pega:false},L,.155,L,[c[0]*.8,c[1]*.8,c[2]*.8].map(v=>Math.min(1,v)));
    G.chao(t,cx-L/2,cz-L/2,cx+L/2,cz+L/2,0,c,{uvs:s,spec:t==='azulejo'||t==='xadrez'?.35:t==='tabuas'?.15:0})});

  // ---- paredes cortadas (com portas, janelas, pilares e rodapé)
  const PAR=C.creme,ROD=[.3,.2,.13];
  const muro=(x0,z0,x1,z1,y,h)=>{const hz=Math.abs(z1-z0)<1e-6,w=hz?Math.abs(x1-x0):ESP,d=hz?ESP:Math.abs(z1-z0);if(w<.01||d<.01)return;
    const mx=(x0+x1)/2,mz=(z0+z1)/2;
    B('ruido',{x:mx,y,z:mz,uvs:.3},w,h,d,PAR);
    if(y!==0)return;
    for(const s of[-1,1]){
      B('veio',{x:mx+(hz?0:s*(ESP/2+.02)),y:0,z:mz+(hz?s*(ESP/2+.02):0),pega:false},hz?w:.04,.14,hz?.04:d,ROD);
      const o=ESP/2*s,f=.8*s,al=h>1?.34:.2; // escurecido junto à parede, só dentro do tabuleiro
      if(hz){const z=z0+o;if(Math.abs(z+f)<=LIM+.01)G.faixa(Math.min(x0,x1),Math.min(z,z+f),Math.max(x0,x1),Math.max(z,z+f),s>0?'n':'s',al)}
      else{const x=x0+o;if(Math.abs(x+f)<=LIM+.01)G.faixa(Math.min(x,x+f),Math.min(z0,z1),Math.max(x,x+f),Math.max(z0,z1),s>0?'o':'l',al)}
    }};
  const NOS=[-15,-5,5,15];
  for(const x of NOS)for(const z of NOS)B('ruido',{x,y:0,z,uvs:.3},ESP+.02,ALT+.01,ESP+.02,PAR);
  // tipo: p porta, j janela, c cheia
  const segs=[];
  for(const z of[-5,5])for(let c=0;c<3;c++)segs.push([c*10-15,z,c*10-5,z,'p',true]);
  for(const x of[-5,5])for(let r=0;r<3;r++)segs.push([x,r*10-15,x,r*10-5,'p',false]);
  for(let c=0;c<3;c++)segs.push([c*10-15,-15,c*10-5,-15,'c',true]);
  for(let r=0;r<3;r++){segs.push([-15,r*10-15,-15,r*10-5,r===1?'j':'c',false]);segs.push([15,r*10-15,15,r*10-5,r===0?'j':'c',false])}
  segs.push([-15,15,-5,15,'c',true],[5,15,15,15,'j',true]);
  for(const[x0,z0,x1,z1,tipo,hz]of segs){
    const a0=(hz?x0:z0)+ESP/2+.01,a1=(hz?x1:z1)-ESP/2-.01,m=(a0+a1)/2,g=tipo==='p'?PORTA:1.6;
    const P=(a,b,y,h)=>hz?muro(a,z0,b,z0,y,h):muro(x0,a,x0,b,y,h);
    if(tipo==='c'){P(a0,a1,0,ALT);}
    else{P(a0,m-g,0,ALT);P(m+g,a1,0,ALT);
      if(tipo==='j'){P(m-g,m+g,0,.9);P(m-g,m+g,1.88,ALT-1.88);
        B('liso',{x:hz?m:x0,y:.9,z:hz?z0:m,spec:.95,pega:false},hz?g*2:.05,.98,hz?.05:g*2,C.vidro);
        B('veio',{x:hz?m:x0,y:.9,z:hz?z0:m,pega:false},hz?.06:.1,.98,hz?.1:.06,C.branco)}
    }
  }

  // ---- móveis (cada sala deixa livre o lugar dos peões)
  const cadeira=(R,x,z,ry,cor,tex='veio')=>{
    for(const[dx,dz]of[[-.38,-.38],[.38,-.38],[-.38,.38],[.38,.38]]){const[px,pz]=gira(x,z,ry,dx,dz);R.b(tex,{x:px,y:0,z:pz,ry},.09,.85,.09,cor)}
    R.b(tex,{x,y:.85,z,ry},.92,.1,.92,cor);const[bx,bz]=gira(x,z,ry,0,-.42);R.b(tex,{x:bx,y:.95,z:bz,ry},.92,.95,.09,cor);R.m(x,z,1.5,1.5,.4,ry)};
  const mesaRedonda=(R,x,z,r,cor,toalha)=>{R.c('veio',{x,y:0,z},.5*r,.4*r,.06,14,C.preto);R.c('liso',{x,y:.06,z,spec:.4},.08,.08,1.32,8,C.preto);
    R.c(toalha?'toalha':'veio',{x,y:1.38,z,uvs:.7},r,r,.08,20,toalha?[1,1,1]:cor);if(toalha)R.c('toalha',{x,y:1.12,z,tampa:false,uvs:.7},r+.06,r+.02,.28,20,[1,1,1]);R.m(x,z,r*2.6,r*2.6,.5)};
  const garrafa=(R,x,y,z,cor,e=1)=>{R.c('liso',{x,y,z,spec:.9},.11*e,.11*e,.34*e,8,cor);R.c('liso',{x,y:y+.34*e,z,spec:.9},.11*e,.04*e,.1*e,8,cor);R.c('liso',{x,y:y+.44*e,z,spec:.9},.04*e,.04*e,.12*e,6,cor)};
  const copo=(R,x,y,z)=>R.c('liso',{x,y,z,spec:.9},.08,.1,.22,8,[.92,.8,.45]);
  const banqueta=(R,x,z,cor)=>{R.c('liso',{x,y:0,z,spec:.5},.3,.3,.04,12,C.grafite);R.c('liso',{x,y:.04,z,spec:.6},.05,.05,.95,8,C.inox);
    R.c('liso',{x,y:.4,z,tampa:false,spec:.6},.24,.24,.04,12,C.inox);R.c('ruido',{x,y:.99,z},.36,.38,.16,14,cor);R.m(x,z,1.1,1.1,.45)};
  const barril=(R,x,y,z)=>{const o=a=>({x,y,z,rx:Math.PI/2,...a}); // deitado, eixo ao longo de z
    R.t('veio',o({}),[[0,-.82],[.7,-.82],[.8,-.78],[.87,-.4],[.89,0],[.87,.4],[.8,.78],[.7,.82],[0,.82]],16,[.55,.34,.18]);
    for(const a of[-.62,.5])R.c('liso',o({z:z+a,spec:.5,tampa:false}),.86,.86,.12,16,C.grafite)};

  // 0 Balcão
  {const R=em(0);
    R.b('veio',{x:-.8,y:0,z:-4.55},7.6,1.85,.5,C.mEsc);
    for(const y of[.75,1.3])R.b('veio',{x:-.8,y,z:-4.35},7.4,.06,.42,C.mMed);
    const cores=[C.garrafaV,C.ambar,C.vidro,C.verm,C.garrafaV,C.ambar,[.85,.85,.8],C.azul];
    for(let k=0;k<12;k++){garrafa(R,-4.2+k*.6,.81,-4.38,cores[k%8],.9);garrafa(R,-4.0+k*.58,1.36,-4.38,cores[(k+3)%8],.85)}
    R.b('veio',{x:-1.22,y:0,z:-2.6},7.2,1.35,1.0,C.mMed);R.b('veio',{x:-1.2,y:1.35,z:-2.6,spec:.35},7.36,.12,1.24,C.mEsc);
    R.b('veio',{x:-3.6,y:0,z:-.73},1.0,1.35,2.75,C.mMed);R.b('veio',{x:-3.6,y:1.35,z:-.75,spec:.35},1.24,.12,3.0,C.mEsc);
    R.c('liso',{x:-1.2,y:.25,z:-1.98,rz:Math.PI/2,spec:.9,tampa:false},.05,.05,7.2,8,C.ouro);
    R.m(-1.2,-2.6,7.8,1.9,.5);R.m(-3.6,-.7,1.8,3.4,.5);
    // chopeira, caixa registradora, copos
    R.b('liso',{x:.6,y:1.47,z:-2.75,spec:.8},.5,.75,.24,C.inox);for(const dx of[-.15,.15])R.c('liso',{x:.6+dx,y:1.92,z:-2.55,spec:.9},.04,.04,.22,6,C.ouro);
    R.b('liso',{x:-3.3,y:1.47,z:-2.7,spec:.5},.8,.5,.6,C.grafite);R.b('liso',{x:-3.3,y:1.97,z:-2.85,ry:.2,spec:.3},.6,.18,.1,[.2,.5,.3]);
    for(const dx of[-1.6,-.9,1.6])copo(R,dx,1.47,-2.4);
    for(let k=0;k<4;k++)banqueta(R,-2.3+k*1.3,-1.42,C.verm);
  }
  // 1 Cozinha
  {const R=em(1);
    R.b('liso',{x:-1.07,y:0,z:-4.2,spec:.2},7.5,1.3,1.2,C.branco);R.b('liso',{x:-1.07,y:1.3,z:-4.2,spec:.85},7.6,.1,1.3,C.inox);R.m(-1.07,-4.1,8,2,.45);
    for(const[dx,dz]of[[-3.7,-4.5],[-2.9,-4.5],[-3.7,-3.9],[-2.9,-3.9]])R.c('liso',{x:dx,y:1.4,z:dz,spec:.4},.24,.24,.04,12,C.preto);
    R.c('liso',{x:-3.7,y:1.44,z:-3.9,spec:.9},.28,.28,.32,14,C.inox);R.c('liso',{x:-2.9,y:1.44,z:-4.5,spec:.6},.32,.3,.12,14,C.preto);
    R.b('liso',{x:.4,y:1.36,z:-4.25,spec:.95},1.4,.06,.8,[.55,.57,.6]);R.c('liso',{x:.4,y:1.4,z:-4.65,spec:.9},.04,.04,.42,6,C.inox);
    for(let k=0;k<5;k++)R.b('liso',{x:-4.3+k*1.5,y:.15,z:-3.59,pega:false},1.3,1.0,.02,[.88,.88,.86]);
    R.b('liso',{x:3.9,y:0,z:-4.1,spec:.6},1.6,1.95,1.4,[.9,.91,.93]);R.b('liso',{x:3.35,y:1.15,z:-3.38,spec:.9},.06,.6,.06,C.inox);R.b('liso',{x:3.35,y:.35,z:-3.38,spec:.9},.06,.55,.06,C.inox);R.m(3.9,-4,2.2,2,.55);
    R.b('veio',{x:-3.6,y:0,z:2.6},1.5,1.25,1.1,C.mCla);R.c('liso',{x:-3.9,y:1.25,z:2.5,spec:.7},.22,.22,.2,12,C.verm);S('ruido',{x:R.cx-3.3,y:1.25,z:R.cz+2.7},.18,8,[.9,.5,.1]);R.m(-3.6,2.6,2.1,1.8,.45);
    R.c('liso',{x:3.8,y:0,z:3.6,spec:.5},.4,.45,1.0,12,C.verde);R.m(3.8,3.6,1.3,1.3,.45);
  }
  // 2 Salão
  {const R=em(2);
    for(const[x,z]of[[2.9,-2.9],[-2.8,-2.9]]){mesaRedonda(R,x,z,.95,C.mCla,true);for(const a of[0,1.57,3.14,4.71])cadeira(R,x+Math.sin(a)*1.35,z+Math.cos(a)*1.35,a+Math.PI,C.mMed);
      garrafa(R,x+.2,1.46,z-.1,C.ambar);copo(R,x-.3,1.46,z+.2);copo(R,x+.1,1.46,z+.4)}
    mesaRedonda(R,3.4,2.9,.85,C.mCla,true);cadeira(R,3.4,1.65,Math.PI,C.mMed);cadeira(R,3.4,4.1,0,C.mMed);garrafa(R,3.5,1.46,2.8,C.ambar);
    // jukebox
    R.b('liso',{x:0,y:0,z:-4.35,spec:.6},1.4,1.5,.8,[.55,.12,.1]);R.t('liso',{x:0,y:1.5,z:-4.35,rx:Math.PI/2,spec:.7,emi:.35},[[.7,-.4],[.7,.4]],12,[1,.75,.35]);
    R.b('liso',{x:0,y:.5,z:-3.94,emi:.6},1.0,.6,.02,[1,.85,.5]);R.m(0,-4.3,2,1.4,.5);
  }
  // 3 Mesa de sinuca
  {const R=em(3);const x=.2,z=-1.2;
    for(const[dx,dz]of[[-2.2,-1.05],[2.2,-1.05],[-2.2,1.05],[2.2,1.05]])R.b('veio',{x:x+dx,y:0,z:z+dz},.32,1.1,.32,C.mEsc);
    R.b('veio',{x,y:1.0,z,spec:.3},5.4,.32,2.9,C.mEsc);R.b('ruido',{x,y:1.32,z,uvs:.6},4.9,.04,2.4,[.1,.5,.26]);
    for(const[dx,dz]of[[-2.42,-1.18],[2.42,-1.18],[-2.42,1.18],[2.42,1.18],[0,-1.2],[0,1.2]])R.c('liso',{x:x+dx,y:1.33,z:z+dz},.13,.13,.02,10,C.preto);
    const bolas=[[.95,.95,.9],[.95,.8,.1],[.15,.3,.8],[.85,.15,.1],[.45,.15,.6],[.95,.5,.1],[.1,.5,.25],[.55,.15,.1],[.1,.1,.1]];
    bolas.forEach((c,k)=>R.s('liso',{x:x+(k===0?-1.5:.9+((k-1)%4)*.22-(Math.floor((k-1)/4))*.11),y:1.36,z:z+(k===0?.1:((Math.floor((k-1)/4))*.19-.2+((k-1)%2)*.05)),spec:.9},.1,8,c));
    R.c('veio',{x:x-1.9,y:1.47,z:z+.3,rz:Math.PI/2,ry:.25,tampa:false},.03,.045,3.2,6,[.85,.7,.45]);
    R.m(x,z,6.6,4,.6);
    R.b('veio',{x:-3.6,y:.3,z:-4.7},1.5,1.4,.12,C.mMed);for(let k=0;k<4;k++)R.c('veio',{x:-4.1+k*.32,y:.05,z:-4.55},.03,.045,1.85,6,[.85,.7,.45]);
    cadeira(R,3.9,-3.9,-.6,C.mMed);
  }
  // 4 Palco
  {const R=em(4);
    R.b('tabuas',{x:-2.87,y:0,z:-3.37,uvs:.35},3.94,.45,2.94,[.42,.28,.18]);R.b('liso',{x:-2.87,y:0,z:-1.93,pega:false},3.94,.42,.04,[.15,.1,.08]);R.m(-2.87,-3.3,4.6,3.6,.55);
    // microfone, amplificador, bateria
    R.c('liso',{x:-2.3,y:.45,z:-2.6,spec:.6},.22,.22,.03,10,C.preto);R.c('liso',{x:-2.3,y:.48,z:-2.6,spec:.8},.025,.025,1.25,6,C.inox);R.s('liso',{x:R.cx-2.3,y:1.7,z:R.cz-2.6,spec:.7},.08,8,C.grafite);
    R.b('ruido',{x:-4.1,y:.45,z:-4.25,spec:.2},.9,.75,.6,C.preto);R.b('liso',{x:-4.1,y:1.05,z:-3.94,emi:.2},.7,.08,.02,C.ouro);
    R.c('liso',{x:-2.4,y:.95,z:-4.3,rx:Math.PI/2,spec:.6},.42,.42,.36,16,[.85,.12,.12]);
    R.c('liso',{x:-1.6,y:.45,z:-3.6,spec:.6},.03,.03,.8,6,C.inox);R.c('liso',{x:-1.6,y:1.25,z:-3.6,spec:.7},.24,.24,.12,14,C.branco);
    R.c('liso',{x:-3.3,y:.45,z:-3.8,spec:.6},.02,.02,1.3,6,C.inox);R.c('liso',{x:-3.3,y:1.75,z:-3.8,spec:.95},.36,.02,.05,16,C.ouro);
    // caixas de som
    for(const y of[0,1.05]){R.b('ruido',{x:4.0,y,z:-4.0,ry:-.6},1.1,1.0,.9,C.preto);const[fx,fz]=gira(4.0,-4.0,-.6,0,.46);R.c('liso',{x:fx,y:y+.5,z:fz,rx:Math.PI/2,ry:-.6,spec:.5},.34,.34,.03,14,C.grafite)}
    R.m(4,-4,1.8,1.8,.5);
    cadeira(R,-3.5,2.4,Math.PI*.8,C.mMed);cadeira(R,-3.6,3.9,Math.PI*.9,C.mMed);
  }
  // 5 Banheiro
  {const R=em(5);
    for(const z of[-2.5,-.3])R.b('liso',{x:3.82,y:.15,z,spec:.4},2.04,1.6,.08,[.6,.72,.82]);
    for(const z of[-3.7,-1.4]){R.b('liso',{x:4.45,y:.45,z,spec:.7},.32,.75,.95,C.branco);R.t('liso',{x:4.05,y:0,z,spec:.7},[[.26,0],[.3,.3],[.38,.42],[.36,.48],[0,.5]],12,C.branco);R.m(4.1,z,1.3,1.2,.5)}
    for(const x of[-3.6,-2.4]){R.b('liso',{x,y:0,z:-4.5,spec:.6},.3,.85,.3,C.branco);R.t('liso',{x,y:.85,z:-4.45,spec:.8},[[.15,0],[.42,.15],[.42,.2],[0,.2]],14,C.branco);
      R.c('liso',{x,y:1.02,z:-4.7,spec:.9},.03,.03,.2,6,C.inox)}
    R.b('liso',{x:-3,y:1.2,z:-4.8,spec:1},2.6,.75,.04,[.78,.86,.9]);R.m(-3,-4.4,3,1.2,.45);
    R.c('liso',{x:-4.3,y:0,z:-.5,spec:.4},.25,.28,.55,10,C.grafite);
  }
  // 6 Adega
  {const R=em(6);
    for(const z of[-3.6,-1.8,0,1.8]){R.b('veio',{x:-3.85,y:0,z},1.5,.14,.4,C.mEsc);barril(R,-3.85,1.03,z)}
    R.m(-3.85,-.9,2.2,7.6,.6);
    R.b('veio',{x:.8,y:0,z:4.5},5.6,1.85,.6,C.mEsc);
    for(let r=0;r<4;r++)for(let k=0;k<9;k++)R.c('liso',{x:-1.6+k*.6,y:.3+r*.4,z:4.18,rx:Math.PI/2,spec:.9},.11,.11,.05,7,(k+r)%3?C.garrafaV:[.32,.06,.1]);
    R.m(.8,4.3,6.4,1.4,.5);
    for(const[y,dx,ry]of[[0,0,0],[0,.1,.4],[.75,.05,.15]])R.b('veio',{x:3.8+dx,y,z:-3.8,ry,uvs:.5},1.3,.75,1.0,[.72,.55,.32]);R.m(3.8,-3.8,2,1.8,.5);
    R.c('veio',{x:3.6,y:0,z:-1.6},.45,.45,1.1,12,C.mMed);garrafa(R,3.5,1.1,-1.65,[.32,.06,.1]);copo(R,3.8,1.1,-1.5);
  }
  // 7 Calçada
  {const R=em(7);
    R.c('liso',{x:-4.2,y:0,z:4.2,spec:.6},.16,.12,3.6,8,C.grafite);R.b('liso',{x:-3.85,y:3.5,z:4.2,spec:.5},.8,.08,.12,C.grafite);
    R.t('liso',{x:-3.5,y:3.2,z:4.2,emi:.9},[[.0,.32],[.22,.3],[.28,.12],[0,0]],10,[1,.88,.55]);R.m(-4.2,4.2,1.1,1.1,.5);
    const mesaPlastica=(x,z)=>{R.b('liso',{x,y:1.2,z,spec:.3},1.5,.06,1.5,C.amar);for(const[dx,dz]of[[-.62,-.62],[.62,-.62],[-.62,.62],[.62,.62]])R.b('liso',{x:x+dx,y:0,z:z+dz},.1,1.2,.1,C.amar);R.m(x,z,2.2,2.2,.45);
      for(const a of[0,1.57,3.14,4.71])cadeira(R,x+Math.sin(a)*1.25,z+Math.cos(a)*1.25,a+Math.PI,C.amar,'liso')};
    mesaPlastica(-2.8,-2.8);garrafa(R,-2.6,1.26,-2.9,C.ambar);copo(R,-3.0,1.26,-2.6);
    R.b('ruido',{x:3.8,y:0,z:-3.6},1.3,.7,1.3,[.6,.35,.25]);R.c('veio',{x:3.8,y:.7,z:-3.6},.07,.06,.7,6,C.mEsc);
    R.s('ruido',{x:R.cx+3.8,y:1.1,z:R.cz-3.6},.6,10,C.folha);R.s('ruido',{x:R.cx+3.6,y:1.5,z:R.cz-3.4},.42,10,C.folha2);R.m(3.8,-3.6,1.9,1.9,.5);
    for(let k=0;k<3;k++)R.b('liso',{x:3.9,y:k*.48,z:3.9,ry:k*.2,spec:.3},1,.46,.8,C.verm);R.m(3.9,3.9,1.6,1.4,.5);
    R.b('veio',{x:3.6,y:0,z:.6,rx:-.18,pega:true},.9,1.7,.08,C.mMed);R.b('liso',{x:3.6,y:.55,z:.68,rx:-.18,pega:false},.75,1,.02,[.12,.18,.14]);
  }
  // 8 Escritório
  {const R=em(8);
    G.chao('tapete',R.cx-2.5,R.cz-1.8,R.cx+2.1,R.cz+2.6,.012,[1,1,1],{uv01:true});
    R.b('veio',{x:3.1,y:0,z:-3.9},2.8,1.25,1.3,C.mEsc);R.b('veio',{x:3.1,y:1.25,z:-3.9,spec:.4},3.0,.08,1.45,C.mMed);R.m(3.1,-3.9,3.4,1.8,.55);
    R.c('liso',{x:4.1,y:1.33,z:-4.2,spec:.6},.2,.2,.04,10,C.verde);R.c('liso',{x:4.1,y:1.37,z:-4.2,spec:.7},.03,.03,.7,6,C.ouro);
    R.t('liso',{x:4.1,y:1.9,z:-4.05,rx:.6,emi:.25},[[.3,0],[.12,.3],[0,.32]],10,C.verde);
    for(const[dx,ry]of[[2.3,.1],[2.6,-.2]])R.b('liso',{x:dx,y:1.33,z:-3.7,ry,spec:.1},.6,.02,.8,C.branco);
    R.b('liso',{x:3.3,y:1.33,z:-4.3,spec:.4},.5,.25,.35,C.preto);
    cadeira(R,3.1,-2.7,Math.PI,[.25,.14,.1],'ruido');
    R.b('liso',{x:-4.0,y:0,z:-4.1,spec:.5},1.2,1.75,1.1,C.cinza);for(const y of[.45,.95,1.45])R.b('liso',{x:-4.0,y,z:-3.54,spec:.7,pega:false},.9,.05,.02,C.grafite);R.m(-4,-4.1,1.8,1.7,.5);
    // o cofre, aberto e vazio
    R.b('liso',{x:3.95,y:0,z:3.7,spec:.6},1.4,1.6,1.4,[.18,.28,.24]);R.b('liso',{x:3.24,y:.15,z:3.7,emi:.0,pega:false},.02,1.3,1.1,[.05,.05,.05]);
    R.b('liso',{x:2.75,y:.1,z:3.0,ry:-1.9,spec:.6},1.2,1.4,.14,[.2,.31,.27]);
    R.c('liso',{x:2.55,y:.95,z:3.62,rz:Math.PI/2,spec:.9},.18,.18,.06,14,C.ouro);R.m(3.6,3.6,2.4,2.2,.6);
    for(const[dx,dz,ry]of[[2.4,2.2,.3],[1.9,2.7,1.1],[2.9,1.9,2.2]])R.b('liso',{x:dx,y:0,z:dz,ry,pega:false},.5,.012,.25,[.45,.65,.4]);
  }
  return G;
}

// peão: base, cintura, gola e cabeça; e a setinha dourada de "você"
function geoPeao(){
  const G=Construtor(),e=ESC;
  G.torno('liso',{spec:.7},[[0,0],[.62,0],[.62,.16],[.52,.24],[.34,.34],[.26,.62],[.24,.88],[.4,.98],[.42,1.06],[.22,1.14],[0,1.16]].map(([r,y])=>[r*e,y*e]),20,[1,1,1]);
  G.esfera('liso',{y:1.08*e,spec:.7},.36*e,16,[1,1,1]);
  const S=Construtor();
  S.torno('liso',{spec:.8,emi:.35},[[0,0],[.3,.4],[.12,.4],[.12,.75],[0,.75]],12,[1,1,1]);
  return{peao:G.lotes.liso,seta:S.lotes.liso};
}

// ---------------------------------------------------------------- texturas desenhadas aqui
function hs(i,j,s=0){let h=(Math.imul(i,374761393)+Math.imul(j,668265263)+Math.imul(s,2246822519))|0;h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296}
function ruidoV(x,y,p,s){ // ruído suave que se repete a cada p células
  const xi=Math.floor(x),yi=Math.floor(y),fx=x-xi,fy=y-yi,u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy),m=a=>((a%p)+p)%p;
  const a=hs(m(xi),m(yi),s),b=hs(m(xi+1),m(yi),s),c=hs(m(xi),m(yi+1),s),d=hs(m(xi+1),m(yi+1),s);
  return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v;
}
const fbm=(x,y,p,s)=>(ruidoV(x,y,p,s)*.55+ruidoV(x*2,y*2,p*2,s+1)*.3+ruidoV(x*4,y*4,p*4,s+2)*.15);
function tela(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return c}
function porPixel(n,f){return tela(n,n,(x)=>{const im=x.createImageData(n,n),d=im.data;let k=0;for(let y=0;y<n;y++)for(let i=0;i<n;i++,k+=4){const r=f(i,y);d[k]=r[0];d[k+1]=r[1];d[k+2]=r[2];d[k+3]=r.length>3?r[3]:255}x.putImageData(im,0,0)})}
const cinza=v=>{v=Math.max(0,Math.min(255,v*255));return[v,v,v]};
function texturas(){
  const T={};
  T.liso=tela(4,4,(x)=>{x.fillStyle='#fff';x.fillRect(0,0,4,4)});
  T.veio=porPixel(256,(i,y)=>{const g=y/256*12+2.4*fbm(i/64,y/64,4,3),r=g-Math.floor(g);return cinza(.74+.14*Math.pow(r,3)-.1*Math.pow(1-r,8)+.08*(fbm(i/16,y/128,16,9)-.5)+.04*hs(i,y,5))});
  T.tabuas=porPixel(256,(i,y)=>{const k=Math.floor(y/64),ly=y%64,jx=Math.floor(hs(k,3)*256),dx=Math.abs(((i-jx)%256+256)%256);
    if(ly<2||dx<2||dx>254)return cinza(.36);
    const g=(ly/64)*3+1.6*fbm(i/64,(y+k*37)/32,4,k+11),r=g-Math.floor(g);
    return cinza(.7+.2*hs(k,7)+.08*Math.pow(r,3)-.08*Math.pow(1-r,10)+.05*(fbm(i/8,y/64,32,4)-.5))});
  T.ruido=porPixel(256,(i,y)=>cinza(.86+.18*(fbm(i/32,y/32,8,2)-.5)+.08*(hs(i,y,1)-.5)));
  T.xadrez=porPixel(256,(i,y)=>{const a=i%32,b=y%32;if(a<2||b<2)return cinza(.6);const p=(Math.floor(i/32)+Math.floor(y/32))%2;return cinza((p?.16:.94)+.04*(hs(i,y,2)-.5)+.02*hs(Math.floor(i/32),Math.floor(y/32),3))});
  T.azulejo=porPixel(256,(i,y)=>{const a=i%32,b=y%32;if(a<2||b<2)return cinza(.72);const t=hs(Math.floor(i/32),Math.floor(y/32),8);return cinza(.94+.05*t-.05*(a+b)/64+.02*(hs(i,y,4)-.5))});
  T.pedra=porPixel(256,(i,y)=>{const k=Math.floor(y/64),ly=y%64;let c0=0,c1=256;const cortes=[0];for(let j=1;j<4;j++)cortes.push(Math.floor((j+(hs(k,j,9)-.5)*.6)*64));
    let q=0;for(let j=0;j<cortes.length;j++)if(i>=cortes[j])q=j;c0=cortes[q];c1=q+1<cortes.length?cortes[q+1]:256;
    const borda=Math.min(ly,63-ly,i-c0,c1-1-i);if(borda<2)return cinza(.3);
    return cinza(.56+.24*hs(k,q,6)+.18*(fbm(i/24,y/24,10,k)-.5)-(borda<5?.06:0))});
  T.petit=porPixel(512,(i,y)=>{ // pedra portuguesa: ondas pretas e brancas, como nas calçadas de Porto Alegre
    const cel=8,ry=Math.floor(y/cel),off=(ry%2)*cel/2,cx=Math.floor((i+off)/cel),ax=(i+off)%cel,ay=y%cel;
    const mx=(cx*cel+cel/2-off)/512,my=(ry*cel+cel/2)/512,onda=my*4+.11*Math.sin(mx*Math.PI*4)+.04*Math.sin(mx*Math.PI*10),preto=(onda-Math.floor(onda))<.42;
    const j=hs(cx,ry,7),borda=Math.min(ax,ay,cel-1-ax,cel-1-ay);
    if(borda<1)return[150,146,138];
    const v=(preto?.13:.9)+.08*(j-.5)-(borda<2?.04:0);return[v*255*(preto?1:1.02),v*255,v*255*(preto?1:.95)]});
  T.toalha=tela(128,128,(x)=>{x.fillStyle='#f3efe6';x.fillRect(0,0,128,128);x.fillStyle='rgba(190,30,30,.55)';for(let k=0;k<8;k++){x.fillRect(k*16,0,8,128);x.fillRect(0,k*16,128,8)}});
  T.tapete=tela(256,256,(x)=>{x.fillStyle='#7c1f1c';x.fillRect(0,0,256,256);x.fillStyle='#1f2b52';x.fillRect(8,8,240,240);x.fillStyle='#7c1f1c';x.fillRect(22,22,212,212);
    x.strokeStyle='#d8c28e';x.lineWidth=3;x.strokeRect(14,14,228,228);x.strokeRect(28,28,200,200);
    x.fillStyle='#d8c28e';for(let k=0;k<12;k++){x.beginPath();x.arc(36+k*16.5,16,3,0,7);x.arc(36+k*16.5,240,3,0,7);x.fill();x.beginPath();x.arc(16,36+k*16.5,3,0,7);x.arc(240,36+k*16.5,3,0,7);x.fill()}
    x.beginPath();x.ellipse(128,128,70,52,0,0,7);x.fill();x.fillStyle='#1f2b52';x.beginPath();x.moveTo(128,86);x.lineTo(178,128);x.lineTo(128,170);x.lineTo(78,128);x.closePath();x.fill();
    x.fillStyle='#b8862e';x.beginPath();x.arc(128,128,14,0,7);x.fill();
    const im=x.getImageData(0,0,256,256),d=im.data;for(let k=0;k<d.length;k+=4){const n=(hs(k>>2,1,3)-.5)*22;d[k]+=n;d[k+1]+=n;d[k+2]+=n}x.putImageData(im,0,0)});
  T.placa=tela(512,128,(x)=>{const g=x.createLinearGradient(0,0,0,128);g.addColorStop(0,'#f0d27a');g.addColorStop(.5,'#c79a3f');g.addColorStop(1,'#8f6a24');x.fillStyle=g;x.fillRect(0,0,512,128);
    x.strokeStyle='#5c3f10';x.lineWidth=4;x.strokeRect(8,8,496,112);x.textAlign='center';x.textBaseline='middle';
    x.font='900 44px Georgia,serif';x.fillStyle='#fff3c4';x.fillText('MISTÉRIO NO BOTECO',257,55);x.fillStyle='#3a2608';x.fillText('MISTÉRIO NO BOTECO',256,53);
    x.font='700 19px Georgia,serif';x.fillStyle='#4a3210';x.fillText('BRAZZUCA  ·  MAQUETE 1:50  ·  PORTO ALEGRE',256,96)});
  T.mancha=tela(64,64,(x)=>{const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(0,0,0,1)');g.addColorStop(.45,'rgba(0,0,0,.6)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,64,64)});
  T.faixa=tela(64,64,(x)=>{const g=x.createLinearGradient(0,0,0,64);g.addColorStop(0,'rgba(0,0,0,1)');g.addColorStop(.35,'rgba(0,0,0,.35)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,64,64)});
  T.anel=tela(64,64,(x)=>{const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.55,'rgba(255,255,255,.15)');g.addColorStop(.78,'rgba(255,255,255,1)');g.addColorStop(.9,'rgba(255,255,255,.5)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64)});
  return T;
}

// ---------------------------------------------------------------- contas de matriz (coluna a coluna, como o WebGL)
const M={
  mul(a,b){const o=new Float32Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+j]*b[i*4+k];o[i*4+j]=s}return o},
  persp(f,a,n,l){const t=1/Math.tan(f/2),o=new Float32Array(16);o[0]=t/a;o[5]=t;o[10]=(l+n)/(n-l);o[11]=-1;o[14]=2*l*n/(n-l);return o},
  orto(l,r,b,t,n,f){const o=new Float32Array(16);o[0]=2/(r-l);o[5]=2/(t-b);o[10]=-2/(f-n);o[12]=-(r+l)/(r-l);o[13]=-(t+b)/(t-b);o[14]=-(f+n)/(f-n);o[15]=1;return o},
  olhar(e,c,u){const z=norm([e[0]-c[0],e[1]-c[1],e[2]-c[2]]),x=norm(cruz(u,z)),y=cruz(z,x),d=(a)=>-(a[0]*e[0]+a[1]*e[1]+a[2]*e[2]);
    return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,d(x),d(y),d(z),1])},
  mover(x,y,z){const o=new Float32Array(16);o[0]=o[5]=o[10]=o[15]=1;o[12]=x;o[13]=y;o[14]=z;return o},
  aplicar(m,p){const x=p[0],y=p[1],z=p[2],w=m[3]*x+m[7]*y+m[11]*z+m[15];return[(m[0]*x+m[4]*y+m[8]*z+m[12])/w,(m[1]*x+m[5]*y+m[9]*z+m[13])/w,(m[2]*x+m[6]*y+m[10]*z+m[14])/w]},
  inv(m){const a=m,o=new Float32Array(16);
    const b00=a[0]*a[5]-a[1]*a[4],b01=a[0]*a[6]-a[2]*a[4],b02=a[0]*a[7]-a[3]*a[4],b03=a[1]*a[6]-a[2]*a[5],b04=a[1]*a[7]-a[3]*a[5],b05=a[2]*a[7]-a[3]*a[6],
      b06=a[8]*a[13]-a[9]*a[12],b07=a[8]*a[14]-a[10]*a[12],b08=a[8]*a[15]-a[11]*a[12],b09=a[9]*a[14]-a[10]*a[13],b10=a[9]*a[15]-a[11]*a[13],b11=a[10]*a[15]-a[11]*a[14];
    const d=1/(b00*b11-b01*b10+b02*b09+b03*b08-b04*b07+b05*b06);
    o[0]=(a[5]*b11-a[6]*b10+a[7]*b09)*d;o[1]=(a[2]*b10-a[1]*b11-a[3]*b09)*d;o[2]=(a[13]*b05-a[14]*b04+a[15]*b03)*d;o[3]=(a[10]*b04-a[9]*b05-a[11]*b03)*d;
    o[4]=(a[6]*b08-a[4]*b11-a[7]*b07)*d;o[5]=(a[0]*b11-a[2]*b08+a[3]*b07)*d;o[6]=(a[14]*b02-a[12]*b05-a[15]*b01)*d;o[7]=(a[8]*b05-a[10]*b02+a[11]*b01)*d;
    o[8]=(a[4]*b10-a[5]*b08+a[7]*b06)*d;o[9]=(a[1]*b08-a[0]*b10-a[3]*b06)*d;o[10]=(a[12]*b04-a[13]*b02+a[15]*b00)*d;o[11]=(a[9]*b02-a[8]*b04-a[11]*b00)*d;
    o[12]=(a[5]*b07-a[4]*b09-a[6]*b06)*d;o[13]=(a[0]*b09-a[1]*b07+a[2]*b06)*d;o[14]=(a[13]*b01-a[12]*b03-a[14]*b00)*d;o[15]=(a[8]*b03-a[9]*b01+a[10]*b00)*d;return o}
};

// ---------------------------------------------------------------- WebGL
const VS=`attribute vec3 aP;attribute vec3 aN;attribute vec3 aC;attribute vec2 aU;attribute vec2 aE;
uniform mat4 uVP;uniform mat4 uM;uniform mat4 uLuz;uniform vec3 uTinta;
varying vec3 vN;varying vec3 vC;varying vec3 vW;varying vec2 vU;varying vec2 vE;varying vec4 vS;
void main(){vec4 w=uM*vec4(aP,1.0);vW=w.xyz;vN=(uM*vec4(aN,0.0)).xyz;vC=aC*uTinta;vU=aU;vE=aE;vS=uLuz*w;gl_Position=uVP*w;}`;
const FS=`#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform sampler2D uTex;uniform sampler2D uSom;uniform vec3 uSol;uniform vec3 uCeu;uniform vec3 uChao;uniform vec3 uDir;uniform vec3 uOlho;uniform float uTx;
varying vec3 vN;varying vec3 vC;varying vec3 vW;varying vec2 vU;varying vec2 vE;varying vec4 vS;
float des(vec4 c){return dot(c,vec4(1.0,1.0/255.0,1.0/65025.0,1.0/16581375.0));}
float sombra(float ndl){vec3 p=vS.xyz/vS.w*0.5+0.5;if(p.x<0.0||p.x>1.0||p.y<0.0||p.y>1.0||p.z>1.0)return 1.0;
 float b=0.0012+0.0035*(1.0-ndl),a=0.0;
 for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){a+=(p.z-b>des(texture2D(uSom,p.xy+vec2(float(i),float(j))*uTx*1.4)))?0.0:1.0;}
 return a/9.0;}
void main(){vec3 base=texture2D(uTex,vU).rgb*vC;vec3 n=normalize(vN);float ndl=max(dot(n,uDir),0.0);float sh=ndl>0.0?sombra(ndl):0.0;
 vec3 hemi=mix(uChao,uCeu,n.y*0.5+0.5);vec3 v=normalize(uOlho-vW);vec3 h=normalize(uDir+v);
 float sp=pow(max(dot(n,h),0.0),48.0)*vE.x*sh;float fr=pow(1.0-max(dot(n,v),0.0),4.0)*vE.x*0.25;
 vec3 c=base*(hemi+uSol*ndl*sh)+uSol*sp*0.55+uCeu*fr;c=mix(c,base*1.15,vE.y);
 gl_FragColor=vec4(pow(c,vec3(0.94)),1.0);}`;
const VS_S=`attribute vec3 aP;uniform mat4 uLuz;uniform mat4 uM;void main(){gl_Position=uLuz*uM*vec4(aP,1.0);}`;
const FS_S=`#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
void main(){vec4 e=fract(vec4(1.0,255.0,65025.0,16581375.0)*gl_FragCoord.z);e-=e.yzww*vec4(1.0/255.0,1.0/255.0,1.0/255.0,0.0);gl_FragColor=e;}`;
const VS_U=`attribute vec3 aP;attribute vec3 aC;attribute vec2 aU;attribute vec2 aE;uniform mat4 uVP;uniform mat4 uM;varying vec2 vU;varying vec3 vC;varying float vA;
void main(){vU=aU;vC=aC;vA=aE.x;gl_Position=uVP*uM*vec4(aP,1.0);}`;
const FS_U=`precision mediump float;uniform sampler2D uTex;uniform vec4 uCor;varying vec2 vU;varying vec3 vC;varying float vA;
void main(){vec4 t=texture2D(uTex,vU);gl_FragColor=vec4(vC*uCor.rgb,t.a*vA*uCor.a);}`;
const ATR=['aP','aN','aC','aU','aE'];

let suporte=null;
function suportado(){
  if(suporte!==null)return suporte;
  try{const c=document.createElement('canvas'),gl=c.getContext('webgl')||c.getContext('experimental-webgl');suporte=!!gl;
    const x=gl&&gl.getExtension('WEBGL_lose_context');if(x)x.loseContext()}catch(e){suporte=false}
  return suporte;
}

const css=document.createElement('style');css.textContent=`
.mq{position:absolute;inset:0;overflow:hidden}
.mq canvas{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none}
.mq .mq-tilt{position:absolute;left:0;right:0;pointer-events:none;-webkit-backdrop-filter:blur(1.6px);backdrop-filter:blur(1.6px)}
.mq .mq-tilt.cima{top:0;height:22%;-webkit-mask-image:linear-gradient(#000,#0000);mask-image:linear-gradient(#000,#0000)}
.mq .mq-tilt.baixo{bottom:0;height:16%;-webkit-mask-image:linear-gradient(#0000,#000);mask-image:linear-gradient(#0000,#000)}
.mq .mq-vinheta{position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% 46%,#0000 55%,#0000004d 100%)}
.mq .mq-rot{position:absolute;left:0;top:0;transform:translate(-50%,-100%);display:flex;align-items:center;gap:4px;padding:3px 9px 3px 6px;border-radius:99px;border:1.5px solid #ffffff3d;background:#120d0ad0;color:#fff;font:900 10.5px/1.1 system-ui,sans-serif;letter-spacing:.3px;text-transform:uppercase;white-space:nowrap;box-shadow:0 3px 8px #0008;cursor:pointer;z-index:2}
.mq .mq-rot span{font-size:13px}
.mq .mq-rot[hidden]{display:none}
.mq .mq-rot.aqui{border-color:var(--accent,#ffd24a);background:#3a2a06e8;box-shadow:0 0 12px var(--accent,#ffd24a)}
.mq .mq-rot.alvo{animation:mqalvo 1.3s ease-in-out infinite}
.mq .mq-rot.pick{background:#fff;color:#2a1800;border-color:#fff}
@keyframes mqalvo{50%{border-color:var(--accent,#ffd24a);box-shadow:0 0 14px var(--accent,#ffd24a)}}
@media (prefers-reduced-motion:reduce){.mq .mq-rot.alvo{animation:none;border-color:var(--accent,#ffd24a)}}
`;
let cssPosto=false,guardado=null;

function criar(caixa,op){
  if(!cssPosto){document.head.append(css);cssPosto=true}
  const raiz=document.createElement('div');raiz.className='mq';
  const cv=document.createElement('canvas');cv.setAttribute('aria-hidden','true');
  raiz.append(cv);
  for(const k of['cima','baixo']){const t=document.createElement('div');t.className='mq-tilt '+k;raiz.append(t)}
  const vin=document.createElement('div');vin.className='mq-vinheta';raiz.append(vin);
  caixa.append(raiz);
  const gl=cv.getContext('webgl',{antialias:true,alpha:true,premultipliedAlpha:true,powerPreference:'default'})||cv.getContext('experimental-webgl');
  if(!gl){raiz.remove();return null}
  let perdido=false;
  let destruido=false;// a perda que nós mesmos pedimos ao sair não conta como falha
  cv.addEventListener('webglcontextlost',e=>{e.preventDefault();perdido=true;if(op.aoPerder&&!destruido)setTimeout(op.aoPerder,0)});
  const anis=gl.getExtension('EXT_texture_filter_anisotropic')||gl.getExtension('WEBKIT_EXT_texture_filter_anisotropic');
  const grosso=matchMedia('(pointer:coarse)').matches;
  const TS=Math.min(grosso?1024:2048,gl.getParameter(gl.MAX_TEXTURE_SIZE));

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
  try{PL=prog(VS,FS);PS=prog(VS_S,FS_S);PU=prog(VS_U,FS_U)}catch(e){raiz.remove();return null}

  const buf=arr=>{const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(arr),gl.STATIC_DRAW);return{b,n:arr.length/13}};
  const tex=(c,rep=true)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    const w=rep?gl.REPEAT:gl.CLAMP_TO_EDGE;gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,w);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,w);
    if(anis)gl.texParameterf(gl.TEXTURE_2D,anis.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(4,gl.getParameter(anis.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));return t};

  if(!guardado)guardado={G:construir(),T:texturas(),P:geoPeao()};// monta uma vez só: trocar de aba e voltar fica rápido
  const G=guardado.G,TX={},T=guardado.T;
  for(const k in T)TX[k]=tex(T[k],!['mancha','faixa','anel','placa','tapete'].includes(k));
  const opacos=[],transp=[];
  for(const k in G.lotes){const b={...buf(G.lotes[k]),t:k};(k==='mancha'||k==='faixa'?transp:opacos).push(b)}
  const P=guardado.P,bPeao=buf(P.peao),bSeta=buf(P.seta);
  // destaques: moldura e fundo de cada sala, e o anel sob o seu peão
  const dq=[],rang=[];
  const ret=(x0,z0,x1,z1,y)=>{for(const k of[0,1,2,0,2,3]){const p=[[x0,y,z1],[x1,y,z1],[x1,y,z0],[x0,y,z0]][k];dq.push(p[0],p[1],p[2],0,1,0,1,1,1,.5,.5,1,0)}};
  for(let i=0;i<9;i++){const[cx,cz]=centro(i),a=L/2-ESP/2-.3,w=.26,ini=dq.length/13;
    ret(cx-a,cz-a,cx+a,cz-a+w,.02);ret(cx-a,cz+a-w,cx+a,cz+a,.02);ret(cx-a,cz-a+w,cx-a+w,cz+a-w,.02);ret(cx+a-w,cz-a+w,cx+a,cz+a-w,.02);
    const mol=dq.length/13;ret(cx-a,cz-a,cx+a,cz+a,.018);rang.push([ini,mol-ini,mol,dq.length/13-mol])}
  const anelIni=dq.length/13;
  {const r=1.15;for(const k of[0,1,2,0,2,3]){const p=[[-r,.025,r],[r,.025,r],[r,.025,-r],[-r,.025,-r]][k],u=[[0,1],[1,1],[1,0],[0,0]][k];dq.push(p[0],p[1],p[2],0,1,0,1,1,1,u[0],u[1],1,0)}}
  const bDq=buf(dq);

  // mapa de sombra
  const fbT=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,fbT);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,TS,TS,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
  for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.NEAREST],[gl.TEXTURE_MAG_FILTER,gl.NEAREST],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);
  const fb=gl.createFramebuffer(),rb=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,rb);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,TS,TS);
  gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,fbT,0);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,rb);
  const sombraOk=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  const DIR=norm([-.5,1,-.38]);
  const LUZ=M.mul(M.orto(-26,26,-26,26,1,110),M.olhar([DIR[0]*55,DIR[1]*55,DIR[2]*55],[0,0,0],[0,0,-1]));
  const I=M.mover(0,0,0);

  // rótulos das salas (botões de verdade: dá para tocar e usar com teclado)
  const rot=op.salas.map((nome,i)=>{const b=document.createElement('button');b.type='button';b.className='mq-rot';
    const s=document.createElement('span');s.textContent=(op.icones||[])[i]||'';b.append(s,document.createTextNode(nome));b.setAttribute('aria-label',nome);
    b.onclick=e=>{e.stopPropagation();if(op.aoTocar)op.aoTocar(i)};raiz.append(b);return b});

  let cam={rx:50,rz:24,zm:1},VP=null,olho=[0,0,0],W=1,Hc=1,pedido=0,somSuja=true,est={pecas:[],eu:-1,aqui:-1,alvo:false,pick:-1};
  const pos=[],anim=[];let iniciado=false;
  const reduzido=matchMedia('(prefers-reduced-motion:reduce)').matches;

  function medir(){
    const r=raiz.getBoundingClientRect();W=Math.max(1,r.width);Hc=Math.max(1,r.height);
    let dpr=Math.min(window.devicePixelRatio||1,2);if(W*Hc*dpr*dpr>2.4e6)dpr=Math.sqrt(2.4e6/(W*Hc));
    const w=Math.round(W*dpr),h=Math.round(Hc*dpr);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
  }
  function calcCam(){
    const asp=W/Hc,fov=30*Math.PI/180,el=(90-cam.rx)*Math.PI/180,az=cam.rz*Math.PI/180,alvo=[0,-.3,.6];
    const dir=[Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el)];
    const cantos=[];for(const x of[-EXT,EXT])for(const z of[-EXT,EXT])for(const y of[-BASE,ALT+.6])cantos.push([x,y,z]);
    let d=EXT*2.2;
    for(let it=0;it<5;it++){
      const e=[alvo[0]+dir[0]*d,alvo[1]+dir[1]*d,alvo[2]+dir[2]*d],m=M.mul(M.persp(fov,asp,Math.max(1,d-60),d+60),M.olhar(e,alvo,[0,1,0]));
      let k=0;for(const c of cantos){const p=M.aplicar(m,c);k=Math.max(k,Math.abs(p[0])/.94,Math.abs(p[1])/.86)}
      d*=.15+.85*k;
    }
    d/=cam.zm;olho=[alvo[0]+dir[0]*d,alvo[1]+dir[1]*d,alvo[2]+dir[2]*d];
    VP=M.mul(M.persp(fov,asp,Math.max(1,d-60),d+60),M.olhar(olho,alvo,[0,1,0]));
  }
  function attrs(stride=52){
    gl.vertexAttribPointer(0,3,gl.FLOAT,false,stride,0);gl.vertexAttribPointer(1,3,gl.FLOAT,false,stride,12);gl.vertexAttribPointer(2,3,gl.FLOAT,false,stride,24);
    gl.vertexAttribPointer(3,2,gl.FLOAT,false,stride,36);gl.vertexAttribPointer(4,2,gl.FLOAT,false,stride,44);
  }
  for(let i=0;i<5;i++)gl.enableVertexAttribArray(i);
  const desenhaBuf=(b,ini=0,n=b.n)=>{gl.bindBuffer(gl.ARRAY_BUFFER,b.b);attrs();gl.drawArrays(gl.TRIANGLES,ini,n)};
  const PEAO_ALT=1.44*ESC;
  function matPeao(p){const q=pos[p];return M.mover(q[0],q[2]||0,q[1])}

  function render(){
    pedido=0;if(perdido)return;
    medir();calcCam();
    gl.enable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);
    // sombras (só quando os peões mudam)
    if(somSuja&&sombraOk){
      gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,TS,TS);gl.clearColor(1,1,1,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      gl.useProgram(PS.p);gl.uniformMatrix4fv(PS.u.uLuz,false,LUZ);gl.uniformMatrix4fv(PS.u.uM,false,I);
      for(const b of opacos)desenhaBuf(b);
      for(let p=0;p<pos.length;p++)if(pos[p]){gl.uniformMatrix4fv(PS.u.uM,false,matPeao(p));desenhaBuf(bPeao)}
      gl.bindFramebuffer(gl.FRAMEBUFFER,null);somSuja=!!anim.length;
    }
    gl.viewport(0,0,cv.width,cv.height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.useProgram(PL.p);const u=PL.u;
    gl.uniformMatrix4fv(u.uVP,false,VP);gl.uniformMatrix4fv(u.uM,false,I);gl.uniformMatrix4fv(u.uLuz,false,LUZ);
    gl.uniform3fv(u.uTinta,[1,1,1]);gl.uniform3fv(u.uSol,[1.0,.9,.76]);gl.uniform3fv(u.uCeu,[.62,.62,.66]);gl.uniform3fv(u.uChao,[.34,.28,.22]);
    gl.uniform3fv(u.uDir,DIR);gl.uniform3fv(u.uOlho,olho);gl.uniform1f(u.uTx,1/TS);
    gl.uniform1i(u.uTex,0);gl.uniform1i(u.uSom,1);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,sombraOk?fbT:TX.liso);gl.activeTexture(gl.TEXTURE0);
    for(const b of opacos){gl.bindTexture(gl.TEXTURE_2D,TX[b.t]);desenhaBuf(b)}
    gl.bindTexture(gl.TEXTURE_2D,TX.liso);
    for(let p=0;p<pos.length;p++){if(!pos[p])continue;const m=matPeao(p);gl.uniformMatrix4fv(u.uM,false,m);gl.uniform3fv(u.uTinta,cor(op.cores[p]));desenhaBuf(bPeao);
      if(p===est.eu){gl.uniformMatrix4fv(u.uM,false,M.mul(m,M.mover(0,PEAO_ALT+.75,0)));gl.uniform3fv(u.uTinta,[1,.82,.3]);
        const q=bSeta;gl.bindBuffer(gl.ARRAY_BUFFER,q.b);attrs();gl.drawArrays(gl.TRIANGLES,0,q.n)}}
    // transparentes: sombras de contato, destaques das salas, anel do seu peão
    gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);
    gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(-1,-2);
    gl.useProgram(PU.p);gl.uniformMatrix4fv(PU.u.uVP,false,VP);gl.uniformMatrix4fv(PU.u.uM,false,I);gl.uniform1i(PU.u.uTex,0);
    gl.uniform4fv(PU.u.uCor,[1,1,1,1]);
    for(const b of transp){gl.bindTexture(gl.TEXTURE_2D,TX[b.t]);desenhaBuf(b)}
    gl.bindTexture(gl.TEXTURE_2D,TX.liso);
    for(let i=0;i<9;i++){
      const aqui=i===est.aqui,pick=i===est.pick,alvo=est.alvo;if(!aqui&&!pick&&!alvo)continue;
      const c=pick?[1,1,1,.95]:aqui?[1,.82,.29,.95]:[1,.9,.55,.55];const[a,n,b2,n2]=rang[i];
      gl.uniform4fv(PU.u.uCor,c);desenhaBuf(bDq,a,n);
      if(aqui||pick){gl.uniform4fv(PU.u.uCor,[c[0],c[1],c[2],.16]);desenhaBuf(bDq,b2,n2)}
    }
    if(est.eu>=0&&pos[est.eu]){gl.bindTexture(gl.TEXTURE_2D,TX.anel);gl.uniform4fv(PU.u.uCor,[1,.82,.3,.9]);const q=pos[est.eu];gl.uniformMatrix4fv(PU.u.uM,false,M.mover(q[0],(q[2]||0),q[1]));desenhaBuf(bDq,anelIni,6)}
    gl.disable(gl.POLYGON_OFFSET_FILL);gl.depthMask(true);gl.disable(gl.BLEND);
    posicionarRotulos();
    if(anim.length)passo();
  }
  const cor=h=>{const v=parseInt(String(h).slice(1),16);return[(v>>16&255)/255,(v>>8&255)/255,(v&255)/255]};
  function posicionarRotulos(){
    for(let i=0;i<9;i++){
      const[cx,cz]=centro(i),a=L/2-.4,pts=[[cx-a,cz-a],[cx+a,cz-a],[cx+a,cz+a],[cx-a,cz+a]].map(([x,z])=>M.aplicar(VP,[x,.05,z]));
      pts.sort((p,q)=>q[1]<p[1]?1:-1);// os dois mais baixos na tela
      const p=[(pts[0][0]+pts[1][0])/2,(pts[0][1]+pts[1][1])/2],x=(p[0]*.5+.5)*W,y=(1-(p[1]*.5+.5))*Hc;
      const r=rot[i];r.style.transform=`translate(${x.toFixed(1)}px,${(y-3).toFixed(1)}px) translate(-50%,-100%)`;
      r.className='mq-rot'+(i===est.aqui?' aqui':'')+(est.alvo?' alvo':'')+(i===est.pick?' pick':'');
    }
  }
  function pedir(){if(!pedido&&!perdido)pedido=requestAnimationFrame(render)}
  function passo(){
    const t=performance.now();
    for(let k=anim.length-1;k>=0;k--){const a=anim[k],f=Math.min(1,(t-a.t0)/a.dur),e=f<.5?2*f*f:1-Math.pow(-2*f+2,2)/2;
      pos[a.p]=[a.de[0]+(a.para[0]-a.de[0])*e,a.de[1]+(a.para[1]-a.de[1])*e,Math.sin(f*Math.PI)*Math.min(3,1+a.dist*.12)];
      if(f>=1){pos[a.p]=[a.para[0],a.para[1],0];anim.splice(k,1)}}
    somSuja=true;pedir();
  }

  // toque na mesa: qual sala está debaixo do dedo
  function salaEm(px,py){
    if(!VP)return -1;const r=raiz.getBoundingClientRect(),x=(px-r.left)/W*2-1,y=1-(py-r.top)/Hc*2,inv=M.inv(VP);
    const a=M.aplicar(inv,[x,y,-1]),b=M.aplicar(inv,[x,y,1]),dy=b[1]-a[1];if(Math.abs(dy)<1e-6)return -1;
    const t=(0-a[1])/dy;return salaNoPonto(a[0]+(b[0]-a[0])*t,a[2]+(b[2]-a[2])*t);
  }
  cv.addEventListener('click',e=>{const i=salaEm(e.clientX,e.clientY);if(i>=0&&op.aoTocar)op.aoTocar(i)});
  const ro=typeof ResizeObserver==='function'?new ResizeObserver(()=>pedir()):null;if(ro)ro.observe(raiz);

  return{
    camera(c){cam={rx:c.rx,rz:c.rz,zm:c.zm};pedir()},
    pintar(e){
      est={pecas:e.pecas||[],eu:e.eu??-1,aqui:e.aqui??-1,alvo:!!e.alvo,pick:e.pick??-1};
      for(let p=0;p<est.pecas.length;p++){
        const alvo=posPeao(est.pecas,p),cur=pos[p];
        if(!cur||!iniciado||reduzido){pos[p]=[alvo[0],alvo[1],0];continue}
        const ja=anim.find(a=>a.p===p),fimA=ja?ja.para:[cur[0],cur[1]];
        if(Math.abs(fimA[0]-alvo[0])<1e-3&&Math.abs(fimA[1]-alvo[1])<1e-3)continue;
        if(ja)anim.splice(anim.indexOf(ja),1);
        const dist=Math.hypot(alvo[0]-cur[0],alvo[1]-cur[1]);
        anim.push({p,de:[cur[0],cur[1]],para:alvo,t0:performance.now(),dur:Math.min(1100,420+dist*28),dist});
      }
      pos.length=est.pecas.length;iniciado=true;somSuja=true;pedir();
    },
    salaEm,
    desenhar:pedir,
    destruir(){destruido=true;perdido=true;if(pedido)cancelAnimationFrame(pedido);if(ro)ro.disconnect();const x=gl.getExtension('WEBGL_lose_context');if(x)x.loseContext();raiz.remove()}
  };
}

// o mesmo motor serve às mesas 3D dos outros jogos (mesa3d.js)
window.BZMaquete={suportado,criar,nucleo:{Construtor,M,VS,FS,VS_S,FS_S,VS_U,FS_U,ATR,hs,fbm,porPixel,tela,cinza,norm,cruz},_teste:{construir,posPeao,vagas,salaNoPonto,centro,ANC,RPEAO,LIM,EXT}};
})();
