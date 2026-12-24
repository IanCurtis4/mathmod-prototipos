const U = {"g_blink": "imagens/g_blink.png", "g_gaze": "imagens/g_gaze.png", "g_group": "imagens/g_group.png", "g_mark": "imagens/g_mark.png", "g_push": "imagens/g_push.png", "g_self": "imagens/g_self.png", "i_amethyst": "imagens/i_amethyst.png", "i_feather": "imagens/i_feather.png", "i_mercurial": "imagens/i_mercurial.png", "i_lens": "imagens/i_lens.png", "i_ore": "imagens/i_ore.png", "i_pearl": "imagens/i_pearl.png", "i_prismarine": "imagens/i_prismarine.png", "i_talisman": "imagens/i_talisman.png", "i_quartz": "imagens/i_quartz.png", "i_vital": "imagens/i_vital.png", "q_duration": "imagens/q_duration.png", "q_energy": "imagens/q_energy.png", "q_inertia": "imagens/q_inertia.png", "q_information": "imagens/q_information.png", "q_precision": "imagens/q_precision.png", "q_space": "imagens/q_space.png", "q_stability": "imagens/q_stability.png", "q_vitality": "imagens/q_vitality.png", "y_reunir": "imagens/y_reunir.png", "y_acumular": "imagens/y_acumular.png", "y_mudar": "imagens/y_mudar.png", "y_impulso": "imagens/y_impulso.png", "y_lugar": "imagens/y_lugar.png", "y_cada": "imagens/y_cada.png", "y_quantos": "imagens/y_quantos.png", "y_partir": "imagens/y_partir.png", "y_onda": "imagens/y_onda.png", "y_passo": "imagens/y_passo.png", "y_vira": "imagens/y_vira.png", "y_ate": "imagens/y_ate.png", "y_paga": "imagens/y_paga.png", "y_entra": "imagens/y_entra.png", "y_volta0": "imagens/y_volta0.png", "y_volta1": "imagens/y_volta1.png", "y_volta2": "imagens/y_volta2.png", "y_volta3": "imagens/y_volta3.png", "y_volta4": "imagens/y_volta4.png", "g_block": "imagens/g_block.png", "i_lapis": "imagens/i_lapis.png", "i_iron": "imagens/i_iron.png", "i_copper": "imagens/i_copper.png", "i_diamond": "imagens/i_diamond.png", "i_redstone": "imagens/i_redstone.png"};
const Q = {energy:'Energia',inertia:'Inércia',space:'Espaço',duration:'Duração',information:'Informação',precision:'Precisão',stability:'Estabilidade',vitality:'Vitalidade'};
const ORDER = Object.keys(Q);
// Materials with the attributes the mod declares today (only native ones that can pay these formulas).
const MATS = [
 ['amethyst',2,2,{energy:2,precision:1,stability:1},['force','precision','arcane'],1],['copper',2,2,{duration:2,inertia:1},['continuity'],1],['diamond',4,2,{precision:2,stability:1},['precision','stability'],1],
 ['feather',1,1,{energy:1},['motion'],1],['iron',2,1,{energy:1,inertia:1},['force'],1],['lapis',2,2,{information:1,space:2},['information','symmetry'],0],['pearl',4,2,{space:3},['spatial'],1],
 ['prismarine',2,2,{space:3},['spatial','orientation'],0],['quartz',2,2,{precision:1,information:2},['precision','resonance'],0],['redstone',2,1,{duration:1,information:1,inertia:1},['duration','information'],1],
 ['mercurial',4,2,{energy:4},['haste'],1],['lens',4,2,{information:3,precision:1},['sight','precision'],0],['vital',4,2,{vitality:4},['restoration','vitality'],1]];
const MNAME = {feather:'pena',amethyst:'ametista',pearl:'pérola do End',quartz:'quartzo',prismarine:'prismarinho',lens:'Lente Noctilucente',mercurial:'Poção Mercurial',vital:'Sal Vital',iron:'ferro',diamond:'diamante',lapis:'lápis-lazúli',redstone:'redstone',copper:'cobre'};
const BASE = {eff:null,target:null,arg:null,y:'const',v:0.35,k:0.8,b:2,range:12,limit:64,radius:5,hp:6};
const PRESETS = [
 {name:'Pulo',icon:'g_push',cap:16,f:{eff:'push',target:'self',arg:'up',v:0.35},sel:'y'},
 {name:'Blink',icon:'g_blink',cap:24,f:{eff:'blink',target:'self',arg:'ray',range:12},sel:'range'},
 {name:'Salto por quadratura',icon:'g_push',cap:24,f:{eff:'push',target:'self',arg:'up',y:'int',b:2},sel:'b'},
 {name:'Centroide mineral',icon:'g_mark',cap:24,f:{eff:'mark',arg:'mean',limit:64,radius:5},sel:'limit'},
 {name:'Restauração',icon:'q_vitality',cap:24,f:{eff:'heal',target:'self',arg:'hp',hp:6},sel:'hp'},
 {name:'Nova magia',icon:null,cap:24,f:{},sel:'eff'}];
const ceil = x => Math.ceil(x - 1e-9);
const fmt = (x,d) => x.toFixed(d).replace('.',',');
const BT = ['','1/8','1/4','3/8','1/2'];
const STEPS = {v:[0.05,1.5,0.05],k:[0.1,1.5,0.1],b:[1,4,1],range:[2,16,2],limit:[16,64,16],radius:[2,8,1],hp:[1,8,1]};

function height(s){ if(s.y==='const') return s.v; const w=s.b*Math.PI/4; return 0.5*w*(4*Math.sin(w/2)+Math.sin(w))/6; }

function analyse(s,base){
  const c={eff:[],target:[],y:[],range:[],limit:[]}, need={}, fixed={}, names=new Set(); let used=0, tier=1;
  const q=(slot,k,n)=>{ need[k]=(need[k]||0)+n; c[slot].push({src:U['q_'+k],name:Q[k],n}); };
  const near=s.target==='near';
  if(near){ used+=10; q('target','information',2); names.add('information'); tier=2; }
  if(s.eff==='push'){
    used+= near?6:6;
    const sp=s.arg==='look'?s.k:s.arg==='up'?height(s):0;
    if(s.arg){ const m=Math.min(12,ceil(sp*sp/0.55)); q('eff','energy',near?Math.max(2,m*2):Math.max(1,m)); }
    names.add(near?'force':'motion');
    if(near){ fixed.amethyst=1; c.eff.push({src:U.i_amethyst,name:'ametista',n:1}); }
    if(s.arg==='look') used+= near?5:5;
    if(s.arg==='up'){ if(s.y==='const') used+=6; else { used+=17; q('y','information',3); q('y','precision',2); names.add('information'); names.add('precision'); tier=2; } }
  }
  if(s.eff==='blink'){ used+=8; fixed.pearl=1; if(s.arg==='ray') q('eff','space',Math.max(2,ceil(s.range/4))); c.eff.push({src:U.i_pearl,name:'pérola do End',n:1}); names.add('spatial'); }
  if(s.eff==='mark'){ used+=3; if(s.arg==='ray') used+=1; }
  if(s.eff==='heal'){ used+= near?8:10; q('eff','vitality',Math.max(2,ceil(s.hp/2)*(near?2:1))); names.add('restoration'); }
  if(s.arg==='ray'){ used+=5; q('range','precision',1); names.add('precision'); }
  if(s.arg==='mean'){ used+=9; q('limit','information',Math.max(1,ceil(s.limit/32))); names.add('information'); tier=2; }
  // Same choice rule as the mod's recommended preparation.
  const sel={...fixed}, got={}; let pt=1, bon=0;
  const add=m=>{ bon+=m[1]; for(const k in m[3]) got[k]=(got[k]||0)+m[3][k]; pt=Math.max(pt,m[2]); };
  Object.keys(fixed).forEach(id=>add(MATS.find(m=>m[0]===id)));
  for(let g=0;g<20;g++){
    const miss={}; for(const k in need) if((got[k]||0)<need[k]) miss[k]=need[k]-(got[k]||0);
    const mb=Math.max(0,used-base-bon); if(!Object.keys(miss).length && pt>=tier && !mb) break;
    const sc=MATS.map(m=>{ let v=Math.min(mb,m[1]); for(const k in miss) v+=Math.min(miss[k],m[3][k]||0);
      const ct=pt<tier&&m[2]>=tier&&Object.keys(m[3]).some(k=>need[k]); if(ct) v++;
      const dn=m[4].some(n=>names.has(n)&&Object.keys(miss).some(k=>({motion:'energy',force:'energy',spatial:'space',restoration:'vitality'}[n]||n)===k));
      return {m,v,dn}; }).filter(x=>x.v>0);
    if(!sc.length) break;
    sc.sort((a,b)=>b.v-a.v||(b.dn-a.dn)||a.m[2]-b.m[2]||a.m[1]-b.m[1]||(a.m[0]<b.m[0]?-1:1));
    const m=sc[0].m; sel[m[0]]=(sel[m[0]]||0)+1; add(m);
  }
  const bonus=Object.keys(sel).reduce((t,id)=>t+sel[id]*MATS.find(m=>m[0]===id)[1],0);
  return {c,need,sel,used,bonus};
}

class Component extends Tela {
  state = {i:0,s:{...BASE,...PRESETS[0].f},sel:'y',phase:0,stock:{feather:8,amethyst:2,pearl:3,quartz:1,lens:1,mercurial:1,prismarine:2,lapis:4,vital:0},done:false};
  edit(p,sel){ this.setState({s:{...this.state.s,...p},sel:sel||this.state.sel,phase:0,done:false}); }
  renderVals(){
    const {i,s,sel,phase,stock,done}=this.state, P=PRESETS[i];
    const useT=!!s.eff&&s.eff!=='mark', ready=!!s.eff&&(!useT||!!s.target)&&!!s.arg;
    const a=analyse(s,P.cap), cap=P.cap+(ready?a.bonus:0), over=a.used>cap;
    const f={eff:!!s.eff,noEff:!s.eff,push:s.eff==='push',blink:s.eff==='blink',mark:s.eff==='mark',heal:s.eff==='heal',useT,hasT:!!s.target,noT:!s.target,self:s.target==='self',near:s.target==='near',
      up:s.arg==='up',look:s.arg==='look',ray:s.arg==='ray',mean:s.arg==='mean',noA:!!s.eff&&!s.arg,constY:s.y==='const',intY:s.y==='int'};
    f.swap=!!s.arg&&(f.push||f.mark); f.plain=!f.swap;
    const bc={},pick={};
    ['eff','target','arg','y','b','k','range','limit','radius','hp'].forEach(id=>{ const on=sel===id; bc[id]=on?'#5fe0cf':(id==='eff'&&!s.eff||id==='target'&&!s.target||id==='arg'&&!s.arg)?'#d7a84a':'#4b5563'; pick[id]=()=>this.setState({sel:id}); });
    const firstEmpty=n=>!n.eff?'eff':(n.eff!=='mark'&&!n.target)?'target':!n.arg?'arg':null;
    const go=p=>{ const n={...s,...p}; const e=firstEmpty(n); const num={up:'y',look:'k',ray:'range',mean:'limit',hp:'hp'}[n.arg]; this.edit(p,e||('arg' in p||'eff' in p||'target' in p?num:sel)); };
    const E=(k,name,icon,p,sym)=>({name,src:U[icon]||'',hasSrc:!!icon,sym:sym||'',bc:k?'#5fe0cf':'#4b5563',go:()=>go(p)});
    const upd=e=>{ if(s.eff===e) return {}; const t=e==='mark'?null:e==='blink'?'self':s.target; return {eff:e,target:t,arg:e==='heal'?'hp':e==='mark'&&s.arg==='ray'||e==='blink'&&s.arg==='ray'?'ray':null}; };
    let opts=[],trayTitle='',key=null;
    if(sel==='eff'){ trayTitle='O que a magia faz?'; opts=[E(f.push,'empurrar','g_push',upd('push')),E(f.blink,'teleportar','g_blink',upd('blink')),E(f.mark,'marcar','g_mark',upd('mark')),E(f.heal,'curar','q_vitality',upd('heal'))]; }
    if(sel==='target'){ trayTitle='Em quem?'; opts=[E(f.self,'você','g_self',{target:'self'})]; if(!f.blink) opts.push(E(f.near,'4 criaturas perto','g_group',{target:'near'})); }
    if(sel==='arg'){ trayTitle=f.push?'Para onde?':'Em que lugar?'; opts=f.push?[E(f.up,'para cima','g_push',{arg:'up'}),E(f.look,'para onde olha','g_gaze',{arg:'look'})]:[E(f.ray,'bloco que você olha','g_block',{arg:'ray'})]; if(f.mark) opts.push(E(f.mean,'média dos minérios','y_reunir',{arg:'mean'})); }
    if(sel==='y'){ trayTitle='Altura do vetor'; opts=[E(f.constY,'número',null,{y:'const'},'12'),E(f.intY,'acumular','y_acumular',{y:'int'})]; if(f.constY) key='v'; }
    if(['b','k','range','limit','radius','hp'].includes(sel)) key=sel;
    const T={b:'Até onde acumular',k:'Força',range:'Alcance do olhar',limit:'Máximo de minérios',radius:'Raio da busca',hp:'Vida curada'}; if(T[key]) trayTitle=T[key];
    const show=(k,v)=>k==='b'?BT[v]+' volta':k==='v'?fmt(v,2):k==='k'?fmt(v,1):String(v);
    let st=null; if(key){ const [lo,hi,d]=STEPS[key]; st={lo,hi,d,v:s[key]}; }
    const move=x=>{ const n=Math.round(Math.min(st.hi,Math.max(st.lo,st.v+x*st.d))*100)/100; this.edit({[key]:n}); };
    const NM={eff:{push:'empurrar',blink:'teleportar',mark:'marcar',heal:'curar'}[s.eff]||'efeito',t:{self:'você',near:'criaturas perto'}[s.target]||'em quem?',a:{up:'para cima',look:'para onde olha',ray:'bloco que você olha',mean:'média dos minérios',hp:'pontos de vida'}[s.arg]||(f.push?'para onde?':'em que lugar?')};
    const who=f.near?'as 4 criaturas mais próximas':'você';
    let r='Clique no espaço vazio e escolha um efeito.';
    if(f.eff&&!ready) r='Falta preencher o espaço marcado com ?';
    if(ready){
      if(f.push) r='Empurra '+who+(f.up?' para cima com força '+fmt(height(s),2)+(f.intY?': acumula a onda até '+BT[s.b]+' de volta e parte por 2.':'.'):' na direção do seu olhar com força '+fmt(s.k,1)+'.');
      if(f.blink) r='Leva você até o bloco que está olhando, a até '+s.range+' blocos.';
      if(f.mark) r=f.ray?'Marca o bloco que você está olhando, a até '+s.range+' blocos.':'Marca o ponto médio de até '+s.limit+' minérios num raio de '+s.radius+' blocos.';
      if(f.heal) r='Cura '+s.hp+' pontos de vida '+(f.near?'de cada uma das 4 criaturas mais próximas.':'em você.');
    }
    if(done) r='Magia lançada. Os itens gastos saíram da mochila; quartzo, lápis-lazúli e lente ficam.';
    const lack=Object.keys(a.sel).filter(id=>(stock[id]||0)<a.sel[id]);
    const pay=Object.keys(a.sel).map(id=>{ const ok=(stock[id]||0)>=a.sel[id]; return {src:U['i_'+id]||'',n:a.sel[id],have:ok?'tem '+stock[id]:'falta '+(a.sel[id]-(stock[id]||0)),fg:ok?'#a6dd7a':'#ff9c8a',bc:ok?'#5da044':'#ff7f6b'}; });
    const canCast=phase===2;
    const mk=(n,label,ok,go)=>{ const past=phase>n, now=phase===n&&ok; return {label:past?'✓ '+label:label,off:!now,go,bg:now?'#d7a84a':'#1b1f26',bc:now?'#f0cf85':past?'#5da044':'#3a424e',fg:now?'#14151b':past?'#a6dd7a':'#98a2b0'}; };
    const steps=[mk(0,over?'Runas demais':'Inscrever',ready&&!over,()=>this.setState({phase:1,done:false})),
      mk(1,lack.length&&ready?'Falta '+MNAME[lack[0]]:'Preparar',ready&&!lack.length,()=>this.setState({phase:2,done:false})),
      mk(2,'Lançar',canCast,()=>{ const n={...stock}; for(const id in a.sel) if(MATS.find(m=>m[0]===id)[5]) n[id]-=a.sel[id]; this.setState({stock:n,phase:1,done:true}); })];
    const changed=JSON.stringify({...BASE,...P.f})!==JSON.stringify(s);
    return {f,bc,pick,c:a.c,title:P.name+(changed&&i<5?' (alterada)':''),capEff:NM.eff,capT:NM.t,capA:NM.a,
      yTxt:fmt(s.v,2),kTxt:fmt(s.k,1),bTxt:BT[s.b],bSrc:U['y_volta'+s.b],rTxt:s.range,lTxt:s.limit,radTxt:s.radius,hpTxt:s.hp,
      spells:PRESETS.map((p,j)=>({name:p.name,src:U[p.icon]||'',has:!!p.icon,plus:!p.icon,bc:j===i?'#5fe0cf':'#4b5563',bg:j===i?'#29333a':'#1b1f26',fg:j===i?'#8cf0e0':'#c9d0da',go:()=>this.setState({i:j,s:{...BASE,...p.f},sel:p.sel,phase:0,done:false})})),
      used:a.used,cap,budW:Math.min(100,100*a.used/cap)+'%',budBg:over?'#ff7f6b':'#d7a84a',budFg:over?'#ff9c8a':'#c9d0da',reading:r,trayTitle,opts,
      step:!!st,stepVal:st?show(key,st.v):'',stepHint:st?'de '+show(key,st.lo)+' a '+show(key,st.hi):'',atMin:!st||st.v<=st.lo,atMax:!st||st.v>=st.hi,dec:()=>move(-1),inc:()=>move(1),
      talBc:phase===2?'#f0cf85':phase===1?'#5da044':'#4b5563',talTxt:phase===2?'pronto':phase===1?'inscrito':'em branco',ready,notReady:!ready,need:ORDER.filter(k=>a.need[k]).map(k=>({src:U['q_'+k],n:a.need[k],name:Q[k]})),pay,steps};
  }
}

new Component().iniciar();
