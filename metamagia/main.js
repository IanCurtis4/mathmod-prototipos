{
const $=i=>document.getElementById(i),V=(x,y,z)=>new THREE.Vector3(x,y,z),PI=Math.PI;
const C={chalk:0xf2e9d8,teal:0x6de2d6,gold:0xf0c65a,gem:0x2fbf71,dia:0x7fd6ee,floor:0x2c2c35,red:0xe0705a,wood:0xa9794a,roof:0xb5533c,dim:0x5a5866};
const nf=n=>Math.round(n).toLocaleString('pt-BR'),dc=(n,k)=>n.toLocaleString('pt-BR',{maximumFractionDigits:k});
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---- palco
const view=$('view'),R=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
view.prepend(R.domElement);R.setPixelRatio(Math.min(devicePixelRatio,2));
const S=new THREE.Scene(),cam=new THREE.PerspectiveCamera(38,1,.1,400);
S.add(new THREE.HemisphereLight(0xffffff,0x444455,.72));
const sun=new THREE.DirectionalLight(0xffffff,.9);sun.position.set(5,9,7);S.add(sun);
const MAX=18000,box=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),new THREE.MeshLambertMaterial({color:0xffffff}),MAX);
box.frustumCulled=false;S.add(box);
const m4=new THREE.Matrix4(),col=new THREE.Color();
let n=0;
const cube=(x,y,z,s,c)=>{if(n>=MAX)return;m4.makeScale(s,s,s);m4.setPosition(x,y,z);box.setMatrixAt(n,m4);box.setColorAt(n++,col.set(c))};
const flush=()=>{box.count=n;box.instanceMatrix.needsUpdate=true;if(box.instanceColor)box.instanceColor.needsUpdate=true};
const lines=new THREE.Group();S.add(lines);
const wipe=()=>{while(lines.children.length){const l=lines.children.pop();l.geometry.dispose();l.material.dispose()}};
const line=(a,b,c,r=.07)=>{const d=b.clone().sub(a),h=d.length();if(h<1e-4)return;const o=new THREE.Mesh(new THREE.BoxGeometry(r*2,h,r*2),new THREE.MeshBasicMaterial({color:c}));o.position.copy(a).add(d.clone().multiplyScalar(.5));o.quaternion.setFromUnitVectors(V(0,1,0),d.multiplyScalar(1/h));lines.add(o)};
const beam=(a,b,c,r)=>{line(a,b,c,r);const o=lines.children[lines.children.length-1];if(o){o.material.dispose();o.material=new THREE.MeshLambertMaterial({color:c})}};
const gemAt=(p,r,c)=>{const o=new THREE.Mesh(new THREE.OctahedronGeometry(r),new THREE.MeshLambertMaterial({color:c}));o.position.copy(p);lines.add(o)};
const ring=(r,y,c,k=72,x=0,z=0)=>{let p;for(let i=0;i<=k;i++){const a=i/k*2*PI,q=V(x+r*Math.cos(a),y,z+r*Math.sin(a));if(p)line(p,q,c,.05);p=q}};
const poly=(k,r,y,c,turn=0)=>{const P=[...Array(k)].map((_,i)=>V(r*Math.sin(turn+i*2*PI/k),y,-r*Math.cos(turn+i*2*PI/k)));P.forEach((p,i)=>line(p,P[(i+1)%k],c,.09));return P};
const tags=[];
const tag=(i,t,p)=>{let e=tags[i];if(!e){e=document.createElement('span');e.className='tag';view.append(e);tags[i]=e}e.textContent=t;e.p=p;e.hidden=false};
const untag=()=>tags.forEach(e=>e.hidden=true);

// ---- contas
const phi=(1+5**.5)/2;
const cyc=(a,b)=>{const o=[];for(const s of[1,-1])for(const t of[1,-1])o.push([0,s*a,t*b],[s*a,t*b,0],[t*b,0,s*a]);return o};
const cb=k=>[1,-1].flatMap(x=>[1,-1].flatMap(y=>[1,-1].map(z=>[x*k,y*k,z*k])));
const solids={
 Tetraedro:{v:k=>cb(k).filter(p=>p[0]*p[1]*p[2]>0),deg:3,sizes:[4,6,8],f:'4 triângulos',say:'Escreve fractais. A magia de cada um dos 4 nós diz como fica aquela cópia: tamanho, giro e material.'},
 Cubo:{v:cb,deg:3,sizes:[4,6,8],f:'6 quadrados',say:'Escreve mundos. Cada nó é um dos 8 cantos do mundo, e o que as magias dizem se mistura aos poucos entre eles.'},
 Octaedro:{v:k=>[1,-1].flatMap(s=>[[s*k,0,0],[0,s*k,0],[0,0,s*k]]),deg:4,sizes:[6,8,10],f:'8 triângulos',say:'Escreve portais. Os 6 nós dizem o endereço, quem passa, quando abre, o que acontece ao passar, a saída e quem paga.'},
 Dodecaedro:{v:k=>cb(k).concat(cyc(Math.round(k/phi),Math.round(k*phi))),deg:3,sizes:[5,8],f:'12 pentágonos',say:'Lê estruturas. Cada um dos 20 nós mede um ponto, e o meio junta tudo em um valor.'},
 Icosaedro:{v:k=>cyc(k,Math.round(k*phi)),deg:5,sizes:[3,5,8],f:'20 triângulos',say:'Deforma estruturas. Cada um dos 12 nós puxa a parte mais perto dele, para onde a magia mandar.'}};
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
const edges=(P,deg)=>{const E=[];P.forEach((p,i)=>P.map((q,j)=>[dist(p,q),j]).filter(e=>e[1]!==i).sort((a,b)=>a[0]-b[0]).slice(0,deg).forEach(e=>{if(i<e[1])E.push([i,e[1]])}));return E};
const voxel=(a,b)=>{const k=Math.max(...a.map((v,i)=>Math.abs(v-b[i]))),o=[];for(let t=1;t<k;t++)o.push(a.map((v,i)=>Math.round(v+(b[i]-v)*t/k)));return o};
const shear=(x,z,t)=>{const a=-Math.tan(t/2),b=Math.sin(t);x+=Math.round(a*z);z+=Math.round(b*x);x+=Math.round(a*z);return[x,z]};
const house=(()=>{const o=[];for(let x=-6;x<=6;x++)for(let z=-4;z<=4;z++){o.push([x,0,z,C.dim]);
 const wall=Math.abs(x)===6||Math.abs(z)===4;for(let y=1;y<=4;y++)if(wall&&!(z===4&&x>=2&&x<=3&&y<=2)&&!(z===4&&x>=-4&&x<=-2&&(y===2||y===3)))o.push([x,y,z,C.wood]);
 const h=5+4-Math.abs(z);o.push([x,h,z,C.roof])}for(let y=6;y<=11;y++)o.push([-4,y,-2,C.chalk]);return o})();
const menger=k=>{let P=[[0,0,0]];for(let i=0;i<k;i++){const Q=[],s=3**i;for(const p of P)for(let a=0;a<27;a++){const d=[a%3,(a/3|0)%3,a/9|0];if(d.filter(v=>v===1).length<2)Q.push(p.map((v,j)=>v+d[j]*s))}P=Q}return P};
const sierp=k=>{let P=[[0,0,0]];for(let i=0;i<k;i++){const s=2**i,Q=[];for(const p of P)for(const d of[[0,0,0],[1,1,0],[1,0,1],[0,1,1]])Q.push(p.map((v,j)=>v+d[j]*s));P=Q}return P};
const sn=Math.sin,cs=Math.cos;
const lands={
 Ondas:[(x,y,z)=>3*sn(x/4)*cs(z/5)-(y+2),'altura = 3 · onda(x) · onda(z)'],
 Giroide:[(x,y,z)=>sn(x/2.6)*cs(y/2.6)+sn(y/2.6)*cs(z/2.6)+sn(z/2.6)*cs(x/2.6)-.25,'onda(x)·onda(y) + onda(y)·onda(z) + onda(z)·onda(x) > 0,25'],
 Ilhas:[(x,y,z)=>3-Math.hypot((((x+20)%10)+10)%10-5,1.7*((((y+20)%10)+10)%10-5),(((z+20)%10)+10)%10-5),'a mesma ilha, repetida a cada 10 blocos'],
 'Montanha fractal':[(x,y,z)=>{let h=0,a=6,f=9;for(let i=0;i<4;i++){h+=a*sn((x+i*7)/f)*cs((z-i*5)/f);a/=2;f/=2}return h-y-3},'onda + metade da onda + um quarto + um oitavo']};
const fan={};
const corner=k=>{if(fan[k])return fan[k];const U=[...Array(k)].map((_,i)=>{const a=i/k*2*PI;return k===3?V(cs(a),-.7,sn(a)).normalize():V(cs(a),k>4?.55*sn(2*a+.3):0,sn(a)).normalize()});
 for(let it=0;it<6000;it++)for(let i=0;i<k;i++){const a=U[i],b=U[(i+1)%k],d=a.dot(b),A=a.clone();a.addScaledVector(b,-d*.12).normalize();b.addScaledVector(A,-d*.12).normalize()}
 return fan[k]=U};

// ---- cenas
const scenes={
 meta:{tab:'Metamagia',title:'Uma figura em cima fala da figura de baixo',cam:[23,.42,3.4],spin:0,opts:['Giro','Pontos','Alcance','Quem'],
  s:[2,16,1,8,'Um ciclo dura',v=>v+' s'],
  say:{Giro:'O prumo desce do triângulo de cima até “para onde”. A direção dá uma volta, e o empurrão vira um farol.',Pontos:'O prumo aponta “quanto”. Os pontos sobem e descem com uma onda.',Alcance:'O prumo aponta o círculo de fora. A área respira entre 3 e 7 blocos.',Quem:'O prumo aponta “quem”. O alvo troca de criaturas para hostis a cada meia volta.'},
  draw(o,v,t){const u=t/v%1,w=(1-cs(2*PI*u))/2;let r=7,dots=5,turn=0,hos=false;
   if(o==='Giro')turn=u*2*PI;if(o==='Pontos')dots=Math.round(w*8);if(o==='Alcance')r=3+4*w;if(o==='Quem')hos=u>.5;
   for(let x=-9;x<=9;x++)for(let z=-9;z<=9;z++)cube(x,-.5,z,.97,(x+z)&1?0x2c2c35:0x30303a);
   cube(0,.5,0,1,C.dia);ring(r,.06,C.chalk);const P=poly(3,3.4,.06,C.chalk),off=o==='Alcance'?-3.6:0,Q=P.map(p=>V(p.x,8,p.z+off));if(r<7)ring(7,.03,C.dim);
   P.forEach(p=>ring(.55,.08,C.chalk,16,p.x,p.z));
   Q.forEach(q=>{cube(q.x,8,q.z,.95,C.gem)});for(let i=0;i<3;i++)voxel([Q[i].x,8,Q[i].z],[Q[(i+1)%3].x,8,Q[(i+1)%3].z]).forEach(q=>cube(...q,.5,C.chalk));
   const aim=o==='Giro'?P[1]:o==='Pontos'?P[2]:o==='Quem'?P[0]:V(0,0,-7);
   line(V(aim.x,8,aim.z),V(aim.x,.3,aim.z),C.teal,.05);cube(aim.x,.35,aim.z,.42,C.teal);
   for(let i=0;i<8;i++){const a=i/8*2*PI;cube(P[2].x+.95*sn(a),.12,P[2].z-.95*cs(a),.2,i<dots?C.gold:C.dim)}
   const D=V(sn(turn),0,-cs(turn)),L=1+dots*.45;
   for(const[x,z,h]of[[2,3.5,0],[-3,4.5,1],[4.6,-1,0],[-4.8,-1.4,1],[.6,-5.4,0]]){const on=Math.hypot(x,z)<=r&&(o!=='Quem'||!!h===hos);cube(x,.5,z,.9,h?C.red:0xe9a6a6);if(on&&dots){const a=V(x,1.3,z),b=a.clone().addScaledVector(D,L);line(a,b,C.gold,.08);cube(b.x,b.y,b.z,.34,C.gold)}}
   tag(0,'quem',P[0]);tag(1,'para onde',P[1]);tag(2,'quanto',P[2]);tag(3,'a figura que anima',V(0,9.4,off));
   const cost=12*dots/5*(r/7)**2;
   return[['Pontos agora',dots+' de 8'],['Raio agora',dc(r,1)+' blocos'],['Direção agora',Math.round(turn*180/PI)+'°'],['Gasto agora (exemplo)',dc(cost,1)+' por segundo']]}},
 solid:{tab:'Sólidos',title:'Blocos que viram uma peça só',cam:[2.9,.38,0],spin:.16,opts:Object.keys(solids),
  s:[0,2,1,1,'Tamanho',(v,o)=>{const q=solids[o],P=q.v(q.sizes[Math.min(v,q.sizes.length-1)]);return 2*Math.max(...P.map(p=>p[1]))+1+' blocos de altura'}],
  say:o=>solids[o].say,
  size:(o,v)=>{const q=solids[o];return Math.max(...q.v(q.sizes[Math.min(v,q.sizes.length-1)]).map(p=>Math.hypot(...p)))},
  draw(o,v){const q=solids[o],P=q.v(q.sizes[Math.min(v,q.sizes.length-1)]),E=edges(P,q.deg),B=new Set();
   E.forEach(([a,b])=>voxel(P[a],P[b]).forEach(c=>{if(!P.some(p=>dist(p,c)<.1))B.add(c.join())}));
   const g=form.g,mag=Math.min(P.length,form.k);
   if(g<1)B.forEach(k=>cube(...k.split(',').map(Number),.94*(1-g*.7),C.chalk));
   P.forEach(p=>cube(...p,1.12*(1-g*.5),C.gem));
   if(g>0){E.forEach(([a,b])=>beam(V(...P[a]),V(...P[b]),C.chalk,.3*g));P.forEach((p,i)=>{const c=V(...p);gemAt(c,1.25*g,C.gem);
     if(i<mag&&g===1){const o=c.clone().multiplyScalar(1+2.2/c.length()),up=c.clone().normalize(),e=V(0,1,0).cross(up);if(e.length()<.1)e.set(1,0,0);e.normalize();const f=up.clone().cross(e),R=1.5;
      const at=(a,r)=>o.clone().addScaledVector(e,r*cs(a)).addScaledVector(f,r*sn(a));line(c,o,C.teal,.06);
      for(let j=0;j<20;j++)line(at(j/20*2*PI,R),at((j+1)/20*2*PI,R),C.teal,.07);const m=3+i%3;for(let j=0;j<m;j++){line(at(j/m*2*PI,R),at((j+1)/m*2*PI,R),C.gold,.07)}}})}
   const k=q.sizes[Math.min(v,q.sizes.length-1)],e=o==='Dodecaedro'?Math.max(Math.abs(k*phi-Math.round(k*phi)),Math.abs(k/phi-Math.round(k/phi))):o==='Icosaedro'?Math.abs(k*phi-Math.round(k*phi)):0;
   return[['Estado',g===1?'peça formada':g?'formando':'blocos soltos'],['Faces',q.f],['Nós preciosos',P.length],['Nós com uma magia inteira',g===1?mag+' de '+P.length:'só depois de formar'],['Blocos de giz nas arestas',B.size],['Erro por caber na grade',e?dc(e,2)+' bloco':'nenhum']]}},
 four:{tab:'Quarto eixo',title:'A casa que gira por fora do mundo',cam:[25,.36,.5],spin:0,opts:['Girar pelo eixo w','Girar no chão','Torcer'],
  s:[0,180,3,60,'Ângulo',v=>v+'°'],
  say:{'Girar pelo eixo w':'O tamanho de cada bloco mostra o quanto ele está perto do nosso mundo. Com meia volta a casa retorna inteira, mas espelhada: a porta trocou de lado, o que nenhum giro em 3D faz.','Girar no chão':'Três cisalhamentos em sequência giram a casa em qualquer ângulo. Dois blocos nunca caem no mesmo lugar, então nada se perde.','Torcer':'Cada camada gira um pouco mais que a de baixo. É o mesmo giro sem perdas, feito andar por andar.'},
  draw(o,v){const a=v*PI/180;for(let x=-13;x<=13;x++)for(let z=-13;z<=13;z++)cube(x,-1,z,.97,(x+z)&1?0x2c2c35:0x30303a);
   if(o==='Girar pelo eixo w'){let here=0;house.forEach(([x,y,z,c])=>{const w=Math.abs(x*sn(a)),s=Math.max(.16,1-w/6.5);if(w<.5)here++;cube(x*cs(a),y,z,s*.98,w<.5?c:col.set(c).lerp(new THREE.Color(C.teal),Math.min(.85,w/6)).getHex())});
    return[['Blocos no nosso mundo',here+' de '+house.length],['Blocos fora, no eixo w',house.length-here],['Depois de meia volta','a mesma casa, espelhada']]}
   const naive=new Set(),good=new Set(),f=y=>o==='Torcer'?a*Math.max(0,y)/11:a;
   house.forEach(([x,y,z,c])=>{let t=f(y),X=x,Z=z;while(t>PI/2+1e-9){[X,Z]=[-Z,X];t-=PI/2}const p=shear(X,Z,t);good.add([p[0],y,p[1]].join());naive.add([Math.round(x*cs(f(y))-z*sn(f(y))),y,Math.round(x*sn(f(y))+z*cs(f(y)))].join());cube(p[0],y,p[1],.98,c)});
   return[['Blocos da casa',house.length],['Depois do giro',good.size],['Com arredondamento comum',naive.size+(naive.size<house.length?' ('+(house.length-naive.size)+' perdidos)':'')]]}},
 fractal:{tab:'Fractais',title:'Uma figura com ela mesma nos cantos',cam:[2.9,.5,.5],spin:.12,opts:['Esponja de Menger','Pirâmide de Sierpinski'],
  s:[0,5,1,3,'Repetições',(v,o)=>Math.min(v,o[0]==='E'?3:5)],
  say:{'Esponja de Menger':'Cada cubo vira 20 cubos com um terço do lado. O volume some e a casca cresce.','Pirâmide de Sierpinski':'Cada pirâmide vira 4 com metade do lado. Com cada repetição, o tamanho dobra e os blocos só quadruplicam, como em uma superfície.'},
  size:(o,v)=>(o[0]==='E'?3**Math.min(v,3):2**v)*.86,
  draw(o,v){const M=o[0]==='E',k=M?Math.min(v,3):v,P=M?menger(k):sierp(k),L=M?3**k:2**k,c=(L-1)/2;P.forEach(p=>cube(p[0]-c,p[1]-c,p[2]-c,1,col.setHSL(M?.47:.12,.45,.45+.32*p[1]/L).getHex()));
   return[['Lado',L+(L>1?' blocos':' bloco')],['Blocos usados',nf(P.length)],['Um cubo cheio usaria',nf(L**3)],['Dimensão da forma',M?'2,73':'2']]}},
 world:{tab:'Mundos',title:'Um terreno é uma fórmula',cam:[46,.5,.6],spin:.1,opts:Object.keys(lands),
  s:[-8,8,1,0,'Nível da água',v=>v<=-8?'sem água':v],
  say:o=>'Existe bloco onde: '+lands[o][1]+'. A face “chão” do cubo recebe esse desenho, e as outras cinco dizem céu, leis, criaturas, matéria e borda.',
  draw(o,v){const f=lands[o][0],H=11;let k=0;for(let x=-H;x<=H;x++)for(let y=-10;y<=9;y++)for(let z=-H;z<=H;z++){const s=f(x,y,z)>0;
    if(!s){if(v>-8&&y===v&&s===false)cube(x,y,z,1,0x3f76c8);continue}k++;
    if(Math.abs(x)===H||Math.abs(z)===H||y===-10||y===9||[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]].some(d=>f(x+d[0],y+d[1],z+d[2])<=0))cube(x,y,z,1,f(x,y+1,z)<=0?0x6fae5a:f(x,y+3,z)<=0?0x8a6446:0x77757f)}
   return[['Pedaço mostrado','23 × 20 × 23'],['Blocos neste pedaço',nf(k)]]}},
 curve:{tab:'Curvatura',title:'Quantas salas cabem em volta de um canto',cam:[17,.62,.6],spin:.14,opts:['3 salas','4 salas','5 salas','6 salas'],
  s:[0,100,1,35,'Caminhar em volta',v=>v+'%'],
  say:{'3 salas':'Sobra menos que uma volta: o espaço é esférico. Andar sempre em frente traz você de volta.','4 salas':'O chão comum. Quatro cantos retos fecham uma volta.','5 salas':'Quatro salas não fecham a volta, sempre cabe mais uma: o espaço é hiperbólico, maior por dentro do que por fora.','6 salas':'Ainda mais espaço em volta do mesmo canto. Cada sala continua plana e quadrada por dentro.'},
  draw(o,v){const k=+o[0],U=corner(k),L=5;cube(0,0,0,.7,C.gem);
   U.forEach((a,i)=>{const b=U[(i+1)%k];line(V(0,0,0),a.clone().multiplyScalar(L),C.teal,.09);
    for(let p=0;p<10;p++)for(let q=0;q<10;q++){const w=a.clone().multiplyScalar((p+.5)/2).addScaledVector(b,(q+.5)/2);cube(w.x,w.y,w.z,.36,col.setHSL([.09,.47,.36,.0,.6,.78][i],.38,(p+q)&1?.5:.58).getHex())}
    tag(i,'sala '+(i+1),a.clone().add(b).multiplyScalar(L*.55))});
   const s=v/100*k*.9999,i=Math.floor(s),t=(s-i)*PI/2,w=U[i].clone().multiplyScalar(3*cs(t)).addScaledVector(U[(i+1)%k],3*sn(t));cube(w.x,w.y+.5,w.z,.8,C.gold);
   return[['Soma dos ângulos no canto',k*90+'°'],['O chão comum tem','360°'],['Já andou',Math.round(v/100*k*90)+'°']]}}};

const form={g:1,to:1,k:3};
// ---- controle
const st={};for(const k in scenes)st[k]={o:scenes[k].opts[0],v:scenes[k].s[3]};
st.solid.o='Icosaedro';st.curve.o='5 salas';st.world.o='Giroide';
let cur='meta',yaw=.6,pitch=.42,drag=0,dirty=true,time=0;
const btn=(t,on,f)=>{const b=document.createElement('button');b.textContent=t;b.setAttribute('aria-pressed',on);b.onclick=f;return b};
const ui=()=>{const c=scenes[cur],q=st[cur],[a,b,step,,name]=c.s;
 $('tabs').replaceChildren(...Object.keys(scenes).map(k=>btn(scenes[k].tab,k===cur,()=>{location.hash=k})));
 $('opts').replaceChildren(...c.opts.map(o=>btn(o,o===q.o,()=>{q.o=o;ui()})));
 $('title').textContent=c.title;$('say').textContent=typeof c.say==='function'?c.say(q.o):c.say[q.o];
 if(cur==='solid')$('opts').append(btn(form.to?'Desfazer em blocos':'Formar',false,()=>{form.to=1-form.to;if(calm)form.g=form.to;ui()}),btn('Pôr magia em mais um nó',false,()=>{const m=solids[q.o].v(solids[q.o].sizes[0]).length;form.k=form.k>=m?0:form.k+1;form.to=1;ui()}));
 const s=$('s');s.min=a;s.max=b;s.step=step;s.value=q.v;$('sn').textContent=name;dirty=true};
$('s').oninput=e=>{st[cur].v=+e.target.value;dirty=true};
const go=()=>{const k=location.hash.slice(1);cur=scenes[k]?k:'meta';yaw=scenes[cur].cam[2];pitch=scenes[cur].cam[1];ui()};
addEventListener('hashchange',go);
view.onpointerdown=e=>{drag=1;view.setPointerCapture(e.pointerId)};view.onpointerup=view.onpointercancel=()=>drag=0;
view.onpointermove=e=>{if(!drag)return;yaw-=e.movementX*.008;pitch=Math.max(-.2,Math.min(1.4,pitch+e.movementY*.006))};
let W=0,H=0,last=0;
const frame=ms=>{const dt=Math.min(.05,(ms-last)/1000);last=ms;if(!calm)time+=dt;
 const c=scenes[cur],q=st[cur];if(!drag&&!calm)yaw+=c.spin*dt;
 if(view.clientWidth!==W||view.clientHeight!==H){W=view.clientWidth;H=view.clientHeight;R.setSize(W,H,false);cam.aspect=W/H;cam.updateProjectionMatrix()}
 if(form.g!==form.to){form.g=form.to>form.g?Math.min(1,form.g+dt*1.4):Math.max(0,form.g-dt*1.4);dirty=true}
 if(dirty||(cur==='meta'&&!calm)){n=0;wipe();untag();const f=c.draw(q.o,q.v,time);flush();$('sv').textContent=c.s[5](q.v,q.o);
  $('facts').replaceChildren(...f.flatMap(([a,b])=>{const x=document.createElement('dt'),y=document.createElement('dd');x.textContent=a;y.textContent=b;return[x,y]}));dirty=false}
 const d=(c.size?c.cam[0]*Math.max(2,c.size(q.o,q.v))*(c.tab==='Fractais'?1:1.35):c.cam[0])*Math.max(1,1.25/cam.aspect),y=cur==='meta'?3.6:cur==='four'?4:0;
 cam.position.set(d*sn(yaw)*cs(pitch),y+d*sn(pitch),d*cs(yaw)*cs(pitch));cam.lookAt(0,y,0);R.render(S,cam);
 tags.forEach(e=>{if(e.hidden)return;const p=e.p.clone().project(cam);e.style.transform=`translate(${Math.max(0,Math.min(W-e.offsetWidth,(p.x+1)/2*W-e.offsetWidth/2))}px,${(1-p.y)/2*H-12}px)`});
 requestAnimationFrame(frame)};
go();requestAnimationFrame(frame);
}
