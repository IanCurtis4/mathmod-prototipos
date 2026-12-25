// Geometria dos sólidos de faces regulares: faces, arestas, falta de ângulo e simetria. Aresta = 1.
const Geo=(()=>{
const sub=(a,b)=>a.map((v,i)=>v-b[i]),add=(a,b)=>a.map((v,i)=>v+b[i]),mul=(a,k)=>a.map(v=>v*k),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],len=a=>Math.sqrt(dot(a,a)),unit=a=>mul(a,1/len(a)),mean=P=>mul(P.reduce(add,[0,0,0]),1/P.length);
const EPS=1e-6,phi=(1+Math.sqrt(5))/2;
const hull=P=>{const c=mean(P),seen=new Set(),F=[];for(let i=0;i<P.length;i++)for(let j=i+1;j<P.length;j++)for(let k=j+1;k<P.length;k++){
  let n=cross(sub(P[j],P[i]),sub(P[k],P[i]));if(len(n)<EPS)continue;n=unit(n);if(dot(n,sub(P[i],c))<0)n=mul(n,-1);
  const on=[];let ok=true;for(let m=0;m<P.length;m++){const d=dot(n,sub(P[m],P[i]));if(d>EPS){ok=false;break}if(d>-EPS)on.push(m)}
  const key=on.join();if(ok&&!seen.has(key)){seen.add(key);F.push(sort(P,on,n))}}return F};
const sort=(P,f,n)=>{const c=mean(f.map(i=>P[i])),u=unit(sub(P[f[0]],c)),v=cross(n,u);return f.slice().sort((a,b)=>Math.atan2(dot(sub(P[a],c),v),dot(sub(P[a],c),u))-Math.atan2(dot(sub(P[b],c),v),dot(sub(P[b],c),u)))};
const poly=(n,y,t=0)=>[...Array(n)].map((_,i)=>{const a=t+i*2*Math.PI/n,r=.5/Math.sin(Math.PI/n);return[r*Math.sin(a),y,r*Math.cos(a)]});
const signs=p=>p.reduce((L,v)=>L.flatMap(q=>v?[[...q,v],[...q,-v]]:[[...q,0]]),[[]]),cyc=p=>[p,[p[1],p[2],p[0]],[p[2],p[0],p[1]]];
const cy=L=>L.flatMap(p=>signs(p)).flatMap(cyc);
const uniq=P=>P.filter((p,i)=>!P.slice(0,i).some(q=>len(sub(p,q))<EPS));
const cubes=L=>{const has=new Set(L.map(String)),P=[],ix=new Map(),F=[];const id=p=>{const k=p.join();if(!ix.has(k)){ix.set(k,P.length);P.push(p)}return ix.get(k)};
  for(const c of L)for(let a=0;a<3;a++)for(const s of[1,-1]){const n=[0,0,0];n[a]=s;if(has.has(String(add(c,n))))continue;const b=(a+1)%3,d=(a+2)%3,q=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,y])=>{const p=c.slice();p[a]+=s/2;p[b]+=x/2;p[d]+=y/2;return id(p)});F.push(s>0?q:q.reverse())}return{P,F}};
const h=Math.SQRT1_2,made={
 'Casa':()=>{const{P,F}=cubes([[0,0,0]]);const at=p=>P.findIndex(q=>len(sub(p,q))<EPS);const y=.5+Math.sqrt(3)/2;P.push([0,y,.5],[0,y,-.5]);
   const G=F.filter(f=>!f.every(i=>P[i][1]>0)),a=at([.5,.5,.5]),b=at([.5,.5,-.5]),c=at([-.5,.5,-.5]),d=at([-.5,.5,.5]);G.push([d,a,8],[b,c,9],[a,b,9,8],[c,d,8,9]);return{P,F:G}},
 'Torre':()=>({P:[...poly(4,-.5,Math.PI/4),...poly(4,.5,Math.PI/4),[0,.5+h,0]]}),
 'Prisma pentagonal':()=>({P:[...poly(5,-.5),...poly(5,.5)]}),
 'Pirâmide pentagonal':()=>{const r=.5/Math.sin(Math.PI/5);return{P:[...poly(5,0),[0,Math.sqrt(1-r*r),0]]}},
 'Antiprisma':()=>({P:[...poly(4,-.42045),...poly(4,.42045,Math.PI/4)]}),
 'Tetraedro':()=>({P:[[1,1,1],[1,-1,-1],[-1,1,-1],[-1,-1,1]].map(p=>mul(p,h/2))}),
 'Cubo':()=>({P:signs([.5,.5,.5])}),
 'Octaedro':()=>({P:uniq(cy([[h,0,0]]))}),
 'Dodecaedro':()=>({P:uniq([...signs([1,1,1]),...cy([[0,1/phi,phi]])]).map(p=>mul(p,phi/2))}),
 'Icosaedro':()=>({P:uniq(cy([[0,.5,phi/2]]))}),
 'Cuboctaedro':()=>({P:uniq(cy([[h,h,0]]))}),
 'Bola':()=>({P:uniq(cy([[0,.5,1.5*phi],[.5,1+phi/2,phi],[phi/2,1,phi+.5]]))}),
 'Anel':()=>cubes([-1,0,1].flatMap(x=>[-1,0,1].map(z=>[x,0,z])).filter(c=>c[0]||c[2]))};
const build=name=>{let{P,F}=made[name]();if(!F){F=hull(P)}const c=mean(P);P=P.map(p=>sub(p,c));
 const E=new Map(),ang=P.map(()=>0),N=F.map(f=>unit(cross(sub(P[f[1]],P[f[0]]),sub(P[f[2]],P[f[1]]))));
 F.forEach((f,k)=>f.forEach((a,i)=>{const b=f[(i+1)%f.length],z=f[(i+f.length-1)%f.length],key=Math.min(a,b)+'_'+Math.max(a,b);if(!E.has(key))E.set(key,{a,b,f:[]});E.get(key).f.push(k);ang[a]+=Math.acos(dot(unit(sub(P[b],P[a])),unit(sub(P[z],P[a]))))}));
 const edges=[...E.values()];for(const e of edges){const[p,q]=e.f,m=mean(F[q].map(i=>P[i])),s=dot(N[p],sub(m,P[e.a]));e.kind=Math.abs(s)<1e-4?'plana':s<0?'para fora':'para dentro'}
 const defect=ang.map(a=>Math.round((360-a*180/Math.PI)*100)/100),chi=P.length-edges.length+F.length,y=Math.min(...P.map(p=>p[1])),low=P.filter(p=>p[1]<y+1e-4).length;
 return{name,P,F,N,edges,defect,chi,holes:1-chi/2,rest:low===1?'ponto':low===2?'aresta':'face'}};
// Todas as rotações (ou espelhamentos) que levam o sólido nele mesmo, como permutações dos nós.
const syms=(S,mirror=false)=>{const{P,edges}=S,nb=P.map(()=>[]);edges.forEach(e=>{nb[e.a].push(e.b);nb[e.b].push(e.a)});
 const frame=(a,b,s)=>{const u=unit(P[a]),w=sub(P[b],mul(u,dot(P[b],u)));if(len(w)<EPS)return null;const v=unit(w);return[u,v,mul(cross(u,v),s)]};
 let a=P.findIndex(p=>len(p)>EPS),b=nb[a].find(j=>frame(a,j,1)),A=frame(a,b,1);const out=[];
 for(let i=0;i<P.length;i++){if(Math.abs(len(P[i])-len(P[a]))>1e-4)continue;for(const j of nb[i]){if(Math.abs(len(P[j])-len(P[b]))>1e-4)continue;const B=frame(i,j,mirror?-1:1);if(!B)continue;
  const g=P.map(p=>{const q=add(add(mul(B[0],dot(p,A[0])),mul(B[1],dot(p,A[1]))),mul(B[2],dot(p,A[2])));return P.findIndex(r=>len(sub(q,r))<1e-3)});
  if(g.every(k=>k>=0)&&!out.some(o=>o.g.every((v,k)=>v===g[k])))out.push({g,A,B})}}return out};
const keep=(G,color)=>G.filter(o=>o.g.every((k,i)=>color[k]===color[i]));
const orbit=(G,i)=>[...new Set(G.map(o=>o.g[i]))];
const boost=n=>Math.min(4,1+Math.log2(n)/2);
return{names:Object.keys(made),build,syms,keep,orbit,boost,sub,add,mul,dot,cross,len,unit,mean}})();
if(typeof module!=='undefined')module.exports=Geo;
