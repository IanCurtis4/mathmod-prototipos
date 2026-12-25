{
const $=i=>document.getElementById(i),V=p=>new THREE.Vector3(...p),dc=(n,k=2)=>n.toLocaleString('pt-BR',{maximumFractionDigits:k});
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const FACE={3:[0xf0c65a,'leva'],4:[0x6de2d6,'mantém'],5:[0xb58cf0,'mede'],6:[0xe58a5a,'fabrica']},POL={3:'triângulo',4:'quadrado',5:'pentágono',6:'hexágono'};
const MAG=[0x2fbf71,0xff5d6c,0x4aa3ff,0xffffff],CHALK=0xf2e9d8;
const READ={
 'Casa':'Abriga. O chão diz onde, as paredes e o telhado mantêm um estado em quem está dentro, e os dois triângulos levam: um para entrar, outro para sair.',
 'Torre':'Guarda embaixo e concentra em cima. As paredes mantêm, e quatro triângulos levam tudo para um ponto só.',
 'Prisma pentagonal':'Conduz. As duas pontas são iguais e medem, e as cinco paredes mantêm, uma de cada vez: um relógio de cinco fases.',
 'Pirâmide pentagonal':'Resume. A base mede cinco coisas, e os triângulos levam todas para o mesmo ponto. É o fold em forma de sólido.',
 'Antiprisma':'Converte. As duas pontas estão torcidas um oitavo de volta, e os triângulos levam de uma à outra com o giro.',
 'Tetraedro':'Repete. É o próprio dual, igual por fora e por dentro: a menor forma de escrever um fractal.',
 'Cubo':'Guarda um lugar. Seis estados mantidos, apoiados em um chão: um mundo.',
 'Octaedro':'Liga lugares. Só sabe levar, e toca o chão em um único ponto: um portal.',
 'Dodecaedro':'Lê. Todas as faces medem o que está dentro.',
 'Icosaedro':'Transforma. Todas as faces levam, e cada nó puxa a parte mais perto dele.',
 'Cuboctaedro':'Equilibra. Cada aresta une um quadrado que mantém e um triângulo que leva: um entreposto.',
 'Bola':'Fabrica e se regula. Os hexágonos fabricam, e os pentágonos medem quanto já há.',
 'Anel':'Circula. Tem um furo, e a curvatura soma zero: o que sai de um lado volta pelo outro.'};
const view=$('view'),R=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});view.prepend(R.domElement);R.setPixelRatio(Math.min(devicePixelRatio,2));
const S=new THREE.Scene(),cam=new THREE.PerspectiveCamera(36,1,.1,200);S.add(new THREE.HemisphereLight(0xffffff,0x555566,.85));const sun=new THREE.DirectionalLight(0xffffff,.7);sun.position.set(4,8,6);S.add(sun);
const g=new THREE.Group();S.add(g);
let sol,all,color,sel=0,word=[],perm,dual=false,open=0,anim=null,yaw=.7,pitch=.35,dirty=true,rad=1,gens=[];
const load=k=>{sol=Geo.build(k);all=Geo.syms(sol);color=sol.P.map(()=>0);perm=sol.P.map((_,i)=>i);word=[];sel=sol.P.reduce((b,p,i)=>p[1]>sol.P[b][1]+1e-6?i:b,0);color[sel]=1;open=0;$('s').value=0;anim=null;
 // dois giros: o primeiro em torno do eixo mais vertical, o segundo em torno de outro eixo
 const T=all.map(o=>{const a=new THREE.Matrix4().makeBasis(...o.A.map(V)),b=new THREE.Matrix4().makeBasis(...o.B.map(V)),q=new THREE.Quaternion().setFromRotationMatrix(b.multiply(a.transpose()));if(q.w<0)q.set(-q.x,-q.y,-q.z,-q.w);const t=2*Math.acos(Math.min(1,q.w)),s=Math.sin(t/2)||1;return{g:o.g,t,ax:new THREE.Vector3(q.x/s,q.y/s,q.z/s)}}).filter(o=>o.t>.01);
 const sc=o=>Math.abs(o.ax.y)*10-o.t+(o.ax.y>0?.01:0),a=T.sort((x,y)=>sc(y)-sc(x))[0],b=a&&T.filter(o=>Math.abs(o.ax.dot(a.ax))<.99).sort((x,y)=>x.t-y.t||y.ax.x+y.ax.z-x.ax.x-x.ax.z)[0];gens=[a,b];ui()};
const clear=()=>{while(g.children.length){const o=g.children.pop();o.geometry.dispose();o.material.dispose()}};
const beam=(a,b,c,r,basic)=>{const d=b.clone().sub(a),h=d.length();if(h<1e-5)return;const M=basic?THREE.MeshBasicMaterial:THREE.MeshLambertMaterial,o=new THREE.Mesh(new THREE.BoxGeometry(r*2,h,r*2),new M({color:c}));o.position.copy(a).addScaledVector(d,.5);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.multiplyScalar(1/h));g.add(o)};
const face=(Q,c)=>{const G=new THREE.BufferGeometry(),A=[];for(let i=1;i<Q.length-1;i++)for(const p of[Q[0],Q[i],Q[i+1]])A.push(p.x,p.y,p.z);G.setAttribute('position',new THREE.Float32BufferAttribute(A,3));g.add(new THREE.Mesh(G,new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:open?.6:.3,side:THREE.DoubleSide,depthWrite:false})))};
const place=t=>{const{F,N,P,edges}=sol,M=[];let base=0;N.forEach((n,i)=>{if(n[1]<N[base][1]-1e-6)base=i});const q=new THREE.Quaternion().setFromUnitVectors(V(N[base]),new THREE.Vector3(0,-1,0));
 M[base]=new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().slerp(q,t));const Q=[base];while(Q.length){const p=Q.shift();for(const e of edges){if(!e.f.includes(p))continue;const c=e.f[0]===p?e.f[1]:e.f[0];if(M[c])continue;const ax=V(N[c]).cross(V(N[p])),s=ax.length(),o=V(P[e.a]);let m=new THREE.Matrix4();if(s>1e-6){const th=Math.atan2(s,V(N[c]).dot(V(N[p])));m=new THREE.Matrix4().makeTranslation(o.x,o.y,o.z).multiply(new THREE.Matrix4().makeRotationAxis(ax.multiplyScalar(1/s),th*t)).multiply(new THREE.Matrix4().makeTranslation(-o.x,-o.y,-o.z))}M[c]=M[p].clone().multiply(m);Q.push(c)}}
 return F.map((f,i)=>f.map(k=>V(P[k]).applyMatrix4(M[i])))};
const gem=(p,r,c,i)=>{const o=new THREE.Mesh(new THREE.OctahedronGeometry(r),new THREE.MeshLambertMaterial({color:c}));o.position.copy(p);o.node=i;g.add(o)};
const draw=()=>{clear();const many=sol.P.length>24,r=many?.13:.13,Q=place(open);
 if(open>0){const all=Q.flat(),b=new THREE.Box3().setFromPoints(all),c=b.getCenter(new THREE.Vector3());Q.forEach(f=>f.forEach(p=>p.sub(c)));rad=Math.max(...all.map(p=>p.length()))}else rad=Math.max(...sol.P.map(Geo.len));
 Q.forEach((f,i)=>{face(f,FACE[f.length][0]);f.forEach((p,k)=>{const a=sol.F[i][k],b=sol.F[i][(k+1)%f.length];if(open||a<b)beam(p,f[(k+1)%f.length],CHALK,open?.022:.035)});if(open)f.forEach((p,k)=>{const n=sol.F[i][k];if(color[n])gem(p,.09,MAG[color[n]-1],n)})});
 if(!open){sol.P.forEach((p,i)=>{gem(V(p),color[i]?r*1.35:r*.8,color[i]?MAG[color[i]-1]:0x77757f,i);if(i===sel){const u=V(p).normalize();beam(V(p).addScaledVector(u,.18),V(p).addScaledVector(u,.42),0xffffff,.018,true)}});
  if(dual){const C=sol.F.map(f=>V(Geo.mean(f.map(i=>sol.P[i]))));sol.edges.forEach(e=>beam(C[e.f[0]],C[e.f[1]],0x6de2d6,.025,true))}}};
const btn=(t,f,o={})=>{const b=document.createElement('button');b.textContent=t;b.onclick=f;if('on'in o)b.setAttribute('aria-pressed',o.on);b.disabled=!!o.off;return b};
const plural=(n,a)=>n+' '+a+(n>1?'s':'');
const turn=k=>{const o=gens[k];if(!o||anim)return;const done=()=>{const c=[],p=[];o.g.forEach((j,i)=>{c[j]=color[i]});perm.forEach((j,i)=>{p[i]=o.g[j]});color=c;perm=p;sel=o.g[sel];word.push('AB'[k]);anim=null;g.quaternion.identity();ui()};open=0;$('s').value=0;dirty=true;if(calm)done();else anim={o,t:0,done}};
const facts=()=>{const K=Geo.keep(all,color),used=color.some(c=>c),best=used?Math.max(...color.map((c,i)=>c?Geo.orbit(K,i).length:0)):0,cnt={};sol.F.forEach(f=>cnt[f.length]=(cnt[f.length]||0)+1);const d=sol.defect[sel],sum=Math.round(sol.defect.reduce((a,b)=>a+b)),home=word.length&&perm.every((j,i)=>j===i);
 $('key').replaceChildren(...Object.keys(cnt).map(k=>{const s=document.createElement('span'),i=document.createElement('i');i.style.background='#'+FACE[k][0].toString(16).padStart(6,'0');s.append(i,plural(cnt[k],POL[k])+': '+FACE[k][1]);return s}));
 const L=[['Apoio',{face:'uma face: age neste lugar',aresta:'uma aresta: age entre partes',ponto:'um ponto: liga lugares'}[sol.rest]],
  ['Giros que não mudam o desenho',K.length+' de '+all.length],['Maior coro',best?best+(best>1?' vozes':' voz'):'nenhuma magia'],['Reforço do coro',best?'× '+dc(Geo.boost(best)):'—'],
  ['Nó marcado',(d>0?'falta ':d<0?'sobra ':'')+(d?dc(Math.abs(d))+'°':'plano')+' = '+dc(d/45)+' ponto'+(Math.abs(d/45)>=2?'s':'')],['Curvatura somada',sum+'° = '+dc(sum/45)+' pontos'],['Furos',sol.holes||'nenhum'],
  ['Melodia',word.length?word.slice(-10).join(' ')+(home?' (voltou ao começo)':''):'toque um giro']];
 $('facts').replaceChildren(...L.flatMap(([a,b])=>{const x=document.createElement('dt'),y=document.createElement('dd');x.textContent=a;y.textContent=b;return[x,y]}))};
const ui=()=>{const slug=k=>k.toLowerCase().normalize('NFD').replace(/[^a-z ]/g,'').replace(/ /g,'-');
 $('tabs').replaceChildren(...Geo.names.map(k=>btn(k,()=>{location.hash=slug(k)},{on:k===sol.name})));$('title').textContent=sol.name;$('say').textContent=READ[sol.name];
 const deg=o=>Math.round(o.t*180/Math.PI)+'°';
 $('opts').replaceChildren(btn('Completar o coro',()=>{const c=color[sel]||1;Geo.orbit(all,sel).forEach(i=>color[i]=c);ui()}),btn('Limpar',()=>{color.fill(0);word=[];perm=perm.map((_,i)=>i);ui()}),
  btn(gens[0]?'Giro A, '+deg(gens[0]):'Giro A',()=>turn(0),{off:!gens[0]}),btn(gens[1]?'Giro B, '+deg(gens[1]):'Giro B',()=>turn(1),{off:!gens[1]}),btn('Ver o dual',()=>{dual=!dual;open=0;$('s').value=0;ui()},{on:dual}));
 $('sl').hidden=!!sol.holes;$('sv').textContent=Math.round(open*100)+'%';facts();dirty=true};
$('s').oninput=e=>{open=e.target.value/100;$('sv').textContent=e.target.value+'%';dirty=true};
const go=()=>{const k=location.hash.slice(1);load(Geo.names.find(n=>n.toLowerCase().normalize('NFD').replace(/[^a-z ]/g,'').replace(/ /g,'-')===k)||'Casa')};addEventListener('hashchange',go);
let drag=null;const ray=new THREE.Raycaster();
view.onpointerdown=e=>{drag={m:0};view.setPointerCapture(e.pointerId)};view.onpointercancel=()=>drag=null;
view.onpointermove=e=>{if(!drag)return;drag.m+=Math.abs(e.movementX)+Math.abs(e.movementY);yaw-=e.movementX*.008;pitch=Math.max(-1.3,Math.min(1.4,pitch+e.movementY*.006))};
view.onpointerup=e=>{const d=drag;drag=null;if(!d||d.m>6||open||anim)return;const b=view.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top;let best=26,hit=-1,near=1e9;sol.P.forEach((p,i)=>{const v=V(p),q=v.clone().project(cam),s=Math.hypot((q.x+1)/2*b.width-x,(1-q.y)/2*b.height-y),z=v.distanceTo(cam.position);if(s<best&&z<near+.2){best=Math.max(s,12);hit=i;near=z}});
 if(hit>=0){if(hit===sel||!color[hit])color[hit]=(color[hit]+1)%(MAG.length+1);sel=hit;word=[];perm=perm.map((_,i)=>i);ui()}};
let W=0,H=0,last=0;
const frame=ms=>{const dt=Math.min(.05,(ms-last)/1000);last=ms;if(!drag&&!calm&&!anim&&!open)yaw+=dt*.1;
 if(view.clientWidth!==W||view.clientHeight!==H){W=view.clientWidth;H=view.clientHeight;R.setSize(W,H,false);cam.aspect=W/H;cam.updateProjectionMatrix()}
 if(dirty){draw();dirty=false}
 if(anim){anim.t=Math.min(1,anim.t+dt*1.3);const u=anim.t,k=u*u*(3-2*u);g.quaternion.setFromAxisAngle(anim.o.ax,anim.o.t*k);if(u===1)anim.done()}
 const d=(rad+.35)*3.6*Math.max(1,1/cam.aspect),p=pitch+(1.25-pitch)*open*.8;cam.position.set(d*Math.sin(yaw)*Math.cos(p),d*Math.sin(p),d*Math.cos(yaw)*Math.cos(p));cam.lookAt(0,0,0);R.render(S,cam);requestAnimationFrame(frame)};
window.demo={set:f=>{f({color,all,get sel(){return sel}});ui()},open:v=>{open=v;$('s').value=v*100;ui()}};
go();requestAnimationFrame(frame);
}
