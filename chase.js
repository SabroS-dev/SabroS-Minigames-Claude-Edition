'use strict';
/* Escape Room, Escondite y Monster Labyrinth comparten motor de mapa visto desde arriba */
(()=>{
const idx=(m,x,y)=>m.g[y]?.[x]??'#';
const solid=(s,x,y)=>{const c=idx(s.map,x,y);return c==='#'||c==='~'&&!s.bridge||c==='D'&&!s.open};
function room(w,h){const g=Array.from({length:h},(_,y)=>Array.from({length:w},(_,x)=>!x||!y||x===w-1||y===h-1?'#':'.'));return{w,h,g}}
const put=(m,x,y,c)=>m.g[y][x]=c;
function wall(m,x1,y1,x2,y2,c='#'){for(let y=y1;y<=y2;y++)for(let x=x1;x<=x2;x++)put(m,x,y,c)}
/* Edificio: cuadrícula de habitaciones con puertas */
function building(cols,rows,rw,rh){
  const m=room(cols*(rw+1)+1,rows*(rh+1)+1);
  for(let i=1;i<cols;i++)wall(m,i*(rw+1),1,i*(rw+1),m.h-2);
  for(let j=1;j<rows;j++)wall(m,1,j*(rh+1),m.w-2,j*(rh+1));
  for(let i=1;i<cols;i++)for(let j=0;j<rows;j++){const y=j*(rh+1)+1+(rh>>1);put(m,i*(rw+1),y,'.');put(m,i*(rw+1),y-1,'.')}
  for(let j=1;j<rows;j++)for(let i=0;i<cols;i++){const x=i*(rw+1)+1+(rw>>1);put(m,x,j*(rh+1),'.');put(m,x-1,j*(rh+1),'.')}
  return m;
}
const at=(x,y)=>({x:x+.5,y:y+.5});
function hideMap(k){
  const[m,hs]={
    casa:[building(3,3,7,5),[[1,1],[7,5],[9,1],[15,3],[17,1],[23,5],[1,11],[5,7],[10,7],[15,11],[23,7],[1,13],[7,17],[9,17],[17,13],[23,17]]],
    prision:[building(5,3,4,4),[[1,1],[4,4],[6,1],[14,1],[21,4],[24,1],[1,6],[9,9],[16,6],[24,9],[1,14],[6,11],[14,14],[19,11],[24,14]]],
    escuela:[building(4,2,9,7),[[1,1],[9,7],[11,1],[19,7],[21,1],[29,7],[31,1],[39,7],[1,15],[9,9],[11,15],[21,9],[29,15],[39,9]]]}[k];
  hs.forEach(([x,y])=>put(m,x,y,'h'));
  if(k==='escuela')for(let x=3;x<38;x+=10)for(const y of[3,5,11,13]){wall(m,x,y,x+1,y);wall(m,x+3,y,x+4,y)}
  if(k==='prision')for(let i=0;i<5;i++){put(m,i*5+2,2,'#');put(m,i*5+3,12,'#')}
  return m;
}
/* ---- Mapas de escape ---- */
function escapeMap(k){
  if(k==='prision'){
    const m=building(4,3,6,5);wall(m,28,1,30,m.h-2,'.');
    const mm=room(33,m.h);m.g.forEach((r,y)=>r.forEach((c,x)=>{if(x<28)mm.g[y][x]=c}));
    wall(mm,28,1,28,m.h-2);put(mm,28,9,'D');wall(mm,31,8,31,10,'E');
    [[6,4],[13,16],[25,3],[10,9]].forEach(([x,y])=>put(mm,x,y,'h'));
    return{m:mm,start:[at(2,2),at(3,2),at(2,3)],guard:at(17,9),
      items:[{t:'card',...at(26,2),n:'Tarjeta'},{t:'card',...at(12,16),n:'Tarjeta'}],
      notes:[at(9,2),at(2,15),at(24,15)],panel:at(27,8),hint:'Junta 2 tarjetas, lee las 3 notas 📄 y marca el código en el panel 🔢'}}
  if(k==='casa'){
    const m=building(3,3,7,5);wall(m,24,8,24,10,'D');wall(m,25,1,27,1);
    const mm=room(28,m.h);m.g.forEach((r,y)=>r.forEach((c,x)=>{if(x<25)mm.g[y][x]=c}));
    wall(mm,24,1,24,m.h-2);put(mm,24,9,'D');wall(mm,26,8,26,10,'E');
    [[1,1],[11,7],[7,13],[17,5],[23,13],[9,17]].forEach(([x,y])=>put(mm,x,y,'h'));
    return{m:mm,start:[at(2,16),at(3,16)],guard:at(20,3),
      items:[{t:'key',...at(22,2),n:'Llaves'},{t:'key',...at(2,3),n:'Celular'},{t:'key',...at(14,15),n:'Pinta de fiesta'}],
      levers:[at(9,1),at(23,16)],hint:'Consigue llaves, celular y ropa. Activa los 2 interruptores de la alarma con menos de 20s de diferencia. ¡Sin ruido!'}}
  const m=room(40,17);
  wall(m,1,6,7,6);wall(m,11,3,11,12);wall(m,16,1,16,5);wall(m,16,10,16,15);
  wall(m,25,1,27,15,'~');wall(m,33,5,33,15);put(m,38,7,'E');put(m,38,8,'E');put(m,38,9,'E');
  for(const[x,y,w,h]of[[3,9,4,3],[13,6,2,3],[19,2,4,3],[18,11,5,3],[29,3,3,4],[34,11,3,3],[12,13,3,2]])wall(m,x,y,x+w-1,y+h-1,'g');
  for(const[x,y]of[[19,7],[20,7],[21,8],[22,8],[8,13],[9,13],[30,10],[31,10],[30,11]])put(m,x,y,'m');
  return{m,start:[at(2,2),at(3,2),at(2,3)],guard:at(35,8),
    items:[{t:'key',...at(3,14),n:'Agua'},{t:'key',...at(21,2),n:'Comida'},{t:'key',...at(20,14),n:'Botas'}],
    levers:[at(14,2),at(23,8),at(14,14)],order:shuffle([0,1,2]),sign:at(23,5),hint:'Junta agua, comida y botas. Lee el letrero 📜 y baja las palancas en orden para cruzar el río.'}
}
function mazeMap(n){
  const w=n*2+1,m={w,h:w,g:Array.from({length:w},()=>Array(w).fill('#'))};
  const st=[[1,1]];put(m,1,1,'.');
  while(st.length){const[x,y]=st.at(-1);const nb=shuffle([[2,0],[-2,0],[0,2],[0,-2]]).find(([a,b])=>y+b>0&&y+b<w-1&&x+a>0&&x+a<w-1&&m.g[y+b][x+a]==='#');
    if(!nb){st.pop();continue}put(m,x+nb[0]/2,y+nb[1]/2,'.');put(m,x+nb[0],y+nb[1],'.');st.push([x+nb[0],y+nb[1]])}
  for(let i=0;i<n*n/4;){const x=1+rnd(w-2),y=1+rnd(w-2);if((x+y)%2&&m.g[y][x]==='#'){put(m,x,y,'.');i++}}
  return m;
}
const freeCell=m=>{for(;;){const x=1+rnd(m.w-2),y=1+rnd(m.h-2);if(m.g[y][x]==='.')return at(x,y)}};

function bfs(s,a,b){
  const W=s.map.w,key=(x,y)=>y*W+x,sx=a.x|0,sy=a.y|0,tx=b.x|0,ty=b.y|0;if(sx===tx&&sy===ty)return b;
  const prev=new Map([[key(tx,ty),null]]),q=[[tx,ty]];
  for(let i=0;i<q.length;i++){const[x,y]=q[i];
    for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy,k=key(nx,ny);
      if(prev.has(k)||solid(s,nx,ny))continue;prev.set(k,[x,y]);if(nx===sx&&ny===sy){
        const c=at(x,y);if(Math.abs(a.x-(sx+.5))>.15&&dy!==0)return at(sx,sy);if(Math.abs(a.y-(sy+.5))>.15&&dx!==0)return at(sx,sy);return c}q.push([nx,ny])}}
  return null;
}
function los(s,a,b){const d=Math.hypot(b.x-a.x,b.y-a.y),n=Math.ceil(d*3);for(let i=1;i<n;i++){const x=a.x+(b.x-a.x)*i/n,y=a.y+(b.y-a.y)*i/n;if(solid(s,x|0,y|0))return false}return true}
function move(s,p,dx,dy){
  const r=.3,hit=(x,y)=>[[-r,-r],[r,-r],[-r,r],[r,r]].some(([a,b])=>solid(s,Math.floor(x+a),Math.floor(y+b)));
  if(!hit(p.x+dx,p.y))p.x+=dx;if(!hit(p.x,p.y+dy))p.y+=dy;
}
const near=(a,b,d=.9)=>Math.hypot(a.x-b.x,a.y-b.y)<d;
const nm=(s,id)=>s.players.find(p=>p.id===id).name;
const runners=s=>s.players.map(p=>s.p[p.id]).filter(q=>q.role==='run');
const chasers=s=>s.players.map(p=>s.p[p.id]).filter(q=>q.role==='chase');
function say(s,t){s.msg=t;s.msgT=4}
function end(s,runWin,why){
  s.over={title:runWin?(s.kind==='hide'?'¡Ganan los escondidos!':'¡Escaparon!'):(s.kind==='hide'?'¡Ganan los buscadores!':s.kind==='maze'?'¡La bestia gana!':'¡Atrapados!'),
    lines:[why,...s.players.map(p=>{const q=s.p[p.id];return`${p.name}: ${q.wasChase?'perseguidor · '+q.catches+' capturas':q.escaped?'escapó 🏃':q.out?'atrapado':'sobrevivió'}`})]};
}
function setup(s,players,roles,chaserSkin){
  s.p={};
  players.forEach((p,i)=>{const chase=roles.includes(p.id);
    s.p[p.id]={id:p.id,x:0,y:0,role:chase?'chase':'run',wasChase:chase,skin:chase&&chaserSkin?chaserSkin(roles.indexOf(p.id)):p.char,lives:s.lives,out:false,escaped:false,hidden:false,inv:0,dash:0,catches:0,dir:0,noise:0}});
}
function choose(players,n,who){
  const ids=shuffle(players.map(p=>p.id));
  if(who==='host'){ids.splice(ids.indexOf('p0'),1);ids.unshift('p0')}
  if(who==='bot'){const b=players.find(p=>p.bot);if(b){ids.splice(ids.indexOf(b.id),1);ids.unshift(b.id)}}
  return ids.slice(0,n);
}
function catchRunner(s,c,q){
  c.catches++;q.hidden=false;
  if(s.kind==='hide'){
    if(s.infect){q.role='chase';q.wasChase=false;q.out=true}else q.out=true;
    say(s,`¡Encontraron a ${nm(s,q.id)}!`);
  }else{
    q.lives--;say(s,`¡Atraparon a ${nm(s,q.id)}!`);
    if(q.lives<=0)q.out=true;else{Object.assign(q,s.spawn(q));q.inv=3}
  }
}
function check(s){
  const r=s.players.map(p=>s.p[p.id]).filter(q=>!q.wasChase);
  if(s.kind==='hide'){if(r.every(q=>q.out))end(s,false,'No quedó nadie escondido');else if(s.phase==='seek'&&s.t<=0)end(s,true,'Se acabó el tiempo');return}
  if(r.every(q=>q.out||q.escaped))end(s,r.some(q=>q.escaped),r.filter(q=>q.escaped).length+' lograron salir');
  else if(s.t<=0)end(s,r.some(q=>q.escaped),'Se acabó el tiempo');
}
function interact(s,q){
  if(s.kind==='hide'){
    if(q.role==='run'){
      if(q.hidden)q.hidden=false;else if(idx(s.map,q.x|0,q.y|0)==='h')q.hidden=true;
    }else if(s.phase==='seek')for(const r of runners(s))if(!r.out&&r.hidden&&near(q,r,1.2))catchRunner(s,q,r);
    return;
  }
  if(q.role!=='run'||s.kind!=='escape')return;
  if(q.hidden){q.hidden=false;return}
  if(idx(s.map,q.x|0,q.y|0)==='h'){q.hidden=true;return}
  const E=s.E;
  for(const[i,n]of(E.notes||[]).entries())if(near(q,n,1.2)){s.read[i]=true;say(s,`Nota ${i+1}: el dígito ${i+1} es ${s.code[i]}`);return}
  if(E.panel&&near(q,E.panel,1.3)){
    if(s.got<E.items.length)say(s,'El panel pide 2 tarjetas');else{q.panel=true;q.typed=''}return}
  if(E.sign&&near(q,E.sign,1.3)){say(s,'Orden de las palancas: '+E.order.map(i=>'ABC'[i]).join(' → '));s.read[0]=true;return}
  for(const[i,l]of(E.levers||[]).entries())if(near(q,l,1.2)){
    if(s.got<E.items.length){say(s,'Primero junten todos los objetos');return}
    if(E.order){
      if(E.order[s.step]===i){s.step++;say(s,`Palanca ${'ABC'[i]} ✔ (${s.step}/3)`);if(s.step===3){s.bridge=true;say(s,'¡Bajó el puente!')}}
      else{s.step=0;say(s,'Orden equivocado, se reinicia');q.noise=9}
    }else{s.lv[i]=20;say(s,`Interruptor ${i+1} activado (20s)`);if(s.lv.every(t=>t>0)){s.open=true;say(s,'¡Alarma apagada, puerta abierta!')}}
    return;
  }
}
function tick(s,dt,inp){
  s.t-=dt;s.msgT-=dt;if(s.lv)s.lv=s.lv.map(t=>t-dt);
  if(s.kind==='hide'&&s.phase==='hide'&&s.t<=0){s.phase='seek';s.t=s.seek;say(s,'¡Listos o no, allá voy!')}
  for(const pl of s.players){
    const q=s.p[pl.id],i=inp[pl.id]||{x:0,y:0};
    q.inv-=dt;q.dash-=dt;q.noise=Math.max(0,q.noise-dt*6);
    if(q.escaped||(q.out&&q.role==='run'))continue;
    if(s.kind==='hide'&&s.phase==='hide'&&q.role==='chase')continue;
    if(i.aP)interact(s,q);
    if(q.hidden||q.panel){if(q.panel&&Math.hypot(i.x,i.y)>.4)q.panel=false;continue}
    let v=q.role==='chase'?s.cspd:4;
    const sneak=q.role==='run'&&i.b;if(sneak)v*=.5;
    if(q.role==='chase'&&i.bP&&s.kind==='maze'&&q.dash<=-4)q.dash=.6;
    if(q.role==='chase'&&q.dash>0)v*=1.8;
    const cell=idx(s.map,q.x|0,q.y|0);if(cell==='m')v*=.45;
    const l=Math.max(1,Math.hypot(i.x,i.y));const dx=i.x/l*v*dt,dy=i.y/l*v*dt;
    if(dx||dy){q.dir=Math.atan2(dy,dx);if(q.role==='run'&&!sneak&&cell!=='g'&&s.kind==='escape')q.noise=Math.max(q.noise,3.5)}
    move(s,q,dx,dy);
    if(q.role==='run'){
      for(const it of s.items)if(!it.taken&&near(q,it,.7)){it.taken=true;s.got++;say(s,`${pl.name} consiguió: ${it.n} (${s.got}/${s.items.length})`);
        if(s.kind==='maze'&&s.got===s.items.length){s.open=true;say(s,'¡La salida se abrió!')}}
      if(idx(s.map,q.x|0,q.y|0)==='E'){q.escaped=true;say(s,pl.name+' escapó')}
    }
  }
  for(const c of chasers(s)){if(s.kind==='hide'&&s.phase!=='seek'||c.out&&!s.infect)continue;
    for(const r of runners(s))if(!r.out&&!r.escaped&&!r.hidden&&r.inv<=0&&near(c,r,.65))catchRunner(s,c,r)}
  check(s);
}
function bot(s,id){
  const q=s.p[id];if(!q||q.escaped||(q.out&&q.role==='run'))return{};
  const b=q.ai??={path:null,t:0,act:0};b.act-=1/60;
  const go=(t,extra={})=>{const n=bfs(s,q,t);if(!n)return extra;const dx=n.x-q.x,dy=n.y-q.y,d=Math.hypot(dx,dy);if(d<.08)return extra;return{x:dx/d,y:dy/d,...extra}};
  const use=()=>{if(b.act>0)return{};b.act=1.2;return{aP:true}};
  if(q.role==='chase'){
    let best=null,bd=s.kind==='maze'?9:7;
    for(const r of runners(s))if(!r.out&&!r.escaped&&!r.hidden){const d=Math.hypot(r.x-q.x,r.y-q.y);if(d<bd&&(los(s,q,r)||d<r.noise)){bd=d;best=r}}
    if(best){b.goal={x:best.x,y:best.y};return go(best,{bP:bd<4})}
    if(!b.goal||near(q,b.goal,.8)||!bfs(s,q,b.goal)){
      const wasSpot=b.goal?.spot&&near(q,b.goal,1);
      const spots=[];s.map.g.forEach((r,y)=>r.forEach((c,x)=>c==='h'&&spots.push({...at(x,y),spot:true})));
      b.goal=s.kind==='hide'&&spots.length?pick(spots):freeCell(s.map);
      if(wasSpot&&s.kind==='hide')return{aP:true};
    }
    return go(b.goal);
  }
  if(q.hidden){if(s.kind==='escape'&&chasers(s).every(c=>Math.hypot(c.x-q.x,c.y-q.y)>6))return use();return{}}
  const threat=chasers(s).find(c=>Math.hypot(c.x-q.x,c.y-q.y)<4.5&&los(s,c,q));
  if(s.kind==='hide'){
    if(!b.goal){const spots=[];s.map.g.forEach((r,y)=>r.forEach((c,x)=>c==='h'&&spots.push(at(x,y))));b.goal=pick(spots)}
    if(near(q,b.goal,.35))return use();return go(b.goal);
  }
  if(threat){
    if(!b.flee||near(q,b.flee,1)||Math.random()<.02){let f,d=-1;for(let i=0;i<8;i++){const c=freeCell(s.map),v=Math.hypot(c.x-threat.x,c.y-threat.y)-Math.hypot(c.x-q.x,c.y-q.y)*.5;if(v>d){d=v;f=c}}b.flee=f}
    return go(b.flee);
  }
  b.flee=null;
  const items=s.items.filter(i=>!i.taken).sort((a,c)=>Math.hypot(a.x-q.x,a.y-q.y)-Math.hypot(c.x-q.x,c.y-q.y));
  const order=s.players.filter(p=>s.p[p.id].role==='run').findIndex(p=>p.id===id);
  if(items.length)return go(items[order%items.length]);
  const E=s.E;
  if(s.kind==='escape'&&!(E.order?s.bridge:s.open)){
    const humans=s.players.some(p=>!p.bot&&s.p[p.id].role==='run'&&!s.p[p.id].out&&!s.p[p.id].escaped);
    if(E.panel){
      const i=[0,1,2].find(i=>!s.read[i]);
      if(i!==undefined){const n=E.notes[i];return near(q,n,1)?use():go(n)}
      if(near(q,E.panel,1.1)){if(!humans&&b.act<=0){b.act=2;s.open=true;say(s,'¡Puerta abierta!')}return{}}
      return go(E.panel);
    }
    if(E.order){
      if(!s.read[0])return near(q,E.sign,1)?use():go(E.sign);
      const l=E.levers[E.order[s.step]];return order===0||!humans?(near(q,l,1)?use():go(l)):go(E.sign);
    }
    const l=E.levers[order%2];if(near(q,l,.9))return s.lv[order%2]<8?use():{};return go(l);
  }
  let exit=null;s.map.g.forEach((r,y)=>r.forEach((c,x)=>{if(c==='E'&&!exit)exit=at(x,y)}));
  return exit?go(exit):{};
}
function view(s,id){
  const me=s.p[id],watching=me.escaped||(me.out&&me.role==='run');
  const R=s.kind==='maze'?s.vision:8;
  const others=s.players.map(p=>({p,q:s.p[p.id]})).filter(({p,q})=>{
    if(q.escaped||(q.out&&q.role==='run'))return false;if(p.id===id||watching)return true;
    if(q.role===me.role)return true;
    if(q.hidden)return false;
    return Math.hypot(q.x-me.x,q.y-me.y)<R&&los(s,me,q)||q.noise>Math.hypot(q.x-me.x,q.y-me.y);
  }).map(({p,q})=>({id:p.id,name:p.name,skin:q.skin,x:q.x,y:q.y,role:q.role,hidden:q.hidden,dir:q.dir,noise:q.noise}));
  const E=s.E||{};
  return{kind:s.kind,w:s.map.w,g:s.map.g.map(r=>r.join('')),open:s.open,bridge:s.bridge,others,R,me:{x:me.x,y:me.y,role:me.role,hidden:me.hidden,lives:me.lives,out:watching,panel:me.panel,typed:me.typed,escaped:me.escaped},
    items:s.items.filter(i=>!i.taken),notes:E.notes,panel:E.panel,levers:E.levers,sign:E.sign,hint:E.hint||s.hint,got:s.got,total:s.items.length,
    t:Math.max(0,Math.ceil(s.t)),phase:s.phase,msg:s.msgT>0?s.msg:'',blind:s.kind==='hide'&&s.phase==='hide'&&me.role==='chase'};
}
function render(v,g,W,H,ui){
  const T=Math.max(22,Math.min(44,Math.min(W,H)/13)),me=v.me,follow=me.out?v.others.find(o=>o.role==='run')||me:me;
  ui.cx=ui.cx===undefined?follow.x:ui.cx+(follow.x-ui.cx)*.2;ui.cy=ui.cy===undefined?follow.y:ui.cy+(follow.y-ui.cy)*.2;
  fill(g,'#0a0d0c',0,0,W,H);g.save();g.translate(W/2-ui.cx*T,H/2-ui.cy*T);
  const col={'#':'#46554d','.':'#8a7d68',h:'#8a7d68',E:'#4be06a',D:v.open?'#8a7d68':'#a5522d','~':v.bridge?'#9b7440':'#2f78c4',g:'#3f7a35',m:'#5c4326'};
  for(let y=Math.max(0,ui.cy-H/T/2-1|0);y<Math.min(v.g.length,ui.cy+H/T/2+1);y++)
    for(let x=Math.max(0,ui.cx-W/T/2-1|0);x<Math.min(v.w,ui.cx+W/T/2+1);x++){const c=v.g[y][x];fill(g,col[c],x*T,y*T,T+1,T+1);
      if(c==='h'){fill(g,'#5a4330',x*T+3,y*T+3,T-6,T-6);fill(g,'#d5b98a',x*T+T/2-1,y*T+6,2,T-12)}
      if(c==='#')fill(g,'#5b6d63',x*T,y*T,T+1,4)}
  const icon=(o,t)=>o&&text(g,t,o.x*T,o.y*T,T*.65);
  v.items.forEach(i=>icon(i,v.kind==='maze'?'🔮':i.t==='card'?'💳':'🎒'));
  v.notes?.forEach(n=>icon(n,'📄'));icon(v.panel,'🔢');icon(v.sign,'📜');
  v.levers?.forEach((l,i)=>{icon(l,'🕹️');text(g,v.sign?'ABC'[i]:i+1,l.x*T,l.y*T-T*.6,T*.4)});
  for(const o of v.others){const x=o.x*T,y=o.y*T;
    if(o.noise>0){g.strokeStyle='#fff3';g.lineWidth=2;g.beginPath();g.arc(x,y,o.noise*T,0,7);g.stroke()}
    if(o.role==='chase'){g.fillStyle='#ff303022';g.beginPath();g.moveTo(x,y);g.arc(x,y,T*4,o.dir-.6,o.dir+.6);g.fill()}
    g.globalAlpha=o.hidden?.45:1;drawChar(g,o.skin,x,y-T*.1,T*1.15);g.globalAlpha=1;
    text(g,o.id===SM.me?'TÚ':o.name,x,y-T*.85,11,o.role==='chase'?'#ff8a80':'#fff')}
  g.restore();
  const cx=W/2+(me.x-ui.cx)*T,cy=H/2+(me.y-ui.cy)*T;
  if(!me.out){const rad=(me.role==='chase'&&v.kind!=='maze'?7:v.R)*T,gr=g.createRadialGradient(cx,cy,rad*.6,cx,cy,rad*1.15);gr.addColorStop(0,'#0000');gr.addColorStop(1,'#000e');fill(g,gr,0,0,W,H)}
  if(v.blind){fill(g,'#000',0,0,W,H);text(g,'🙈 Contando…',W/2,H/2,30)}
  const clock=`${v.t/60|0}:${String(v.t%60).padStart(2,'0')}`;
  $('#top').textContent=v.kind==='hide'?`${v.phase==='hide'?'A esconderse':'Buscando'} ${clock} · ${me.role==='chase'?'Buscas':'Te escondes'}`:`⏱ ${clock} · ${me.role==='chase'?'¡Atrápalos!':'❤ '+(me.lives>90?'∞':me.lives)+' · '+v.got+'/'+v.total}`;
  if(v.msg)text(g,v.msg,W/2,92,Math.min(16,W/26),'#ffd84d');
  else if(me.out)text(g,'Modo espectador',W/2,92,15);
  else if(v.kind!=='hide'&&me.role==='run'&&v.hint){const words=v.hint.split(' ');let line='',y=88;g.font='bold 12px system-ui';
    for(const w of words){if(g.measureText(line+w).width>W-30){text(g,line,W/2,y,12,'#cfe');y+=15;line=''}line+=w+' '}text(g,line,W/2,y,12,'#cfe')}
  if(SM.html('#hud',me.panel?`<div class="chip" style="margin-top:60px;text-align:center"><div class="code">${(me.typed||'').padEnd(3,'_')}</div><div style="display:grid;grid-template-columns:repeat(3,56px);gap:6px">${[1,2,3,4,5,6,7,8,9,0].map(n=>`<button data-n="${n}">${n}</button>`).join('')}<button data-n="x">✕</button></div></div>`:''))
    $('#hud').onpointerdown=e=>{const b=e.target.closest('button');if(b)SM.act({k:'num',n:b.dataset.n})};
}
function act(s,id,d){
  const q=s.p[id];if(d.k!=='num'||!q?.panel)return;
  if(d.n==='x'){q.panel=false;return}
  q.typed+=String(d.n).slice(0,1);
  if(q.typed.length>=3){if(q.typed===s.code){s.open=true;q.panel=false;say(s,'¡Código correcto! Puerta abierta')}else{q.typed='';say(s,'Código incorrecto');q.noise=10}}
}
const base=(players,kind,o)=>({players,kind,items:[],got:0,open:false,bridge:true,msg:'',msgT:0,phase:'',...o});
const controls=v=>({joy:true,a:v.kind==='hide'?(v.me.role==='chase'?'Revisar':'Esconder'):v.kind==='escape'&&v.me.role==='run'?'Usar':'',b:v.me.role==='run'?'Sigilo':v.kind==='maze'?'Embestir':''});
const common={tick,bot,view,render,controls,act};
const TIME=(def)=>({k:'time',label:'Tiempo límite',def,o:[[180,'3 min'],[300,'5 min'],[480,'8 min']]});
const LIVES={k:'lives',label:'Vidas',def:3,o:[[1,'1'],[2,'2'],[3,'3'],[5,'5'],[99,'Infinitas']]};
const CSPD=(label)=>({k:'spd',label,def:3.6,o:[[3,'Lenta'],[3.6,'Normal'],[4.3,'Rápida']]});

SM.register('escape',{name:'Escape Room',icon:'🔐',desc:'Prisión: 1 policía. Casa: 2 son mamá y papá. LATAM: 1 es migración. Los bots completan hasta 4. Sigilo: camina agachado para no hacer ruido.',min:4,...common,
  cfg:[{k:'map',label:'Mapa',def:'prision',o:[['prision','Prisión'],['casa','Casa (fiesta)'],['latam','LATAM (Darién)']]},LIVES,TIME(480),CSPD('Velocidad de guardias'),
    {k:'who',label:'Quién persigue',def:'bot',o:[['bot','Bots primero'],['random','Al azar'],['host','El creador']]}],
  init(players,cfg){
    const E=escapeMap(cfg.map),s=base(players,'escape',{E,map:E.m,items:E.items,lives:+cfg.lives,t:+cfg.time,cspd:+cfg.spd,read:[],step:0,lv:[0,0],bridge:cfg.map!=='latam',code:''+rnd(10)+rnd(10)+rnd(10)});
    const skins={prision:['police'],casa:['mama','papa'],latam:['migra']}[cfg.map];
    const roles=choose(players,cfg.map==='casa'?2:1,cfg.who);
    setup(s,players,roles,i=>skins[i]);
    let n=0,c=0;for(const p of players){const q=s.p[p.id];Object.assign(q,q.role==='run'?E.start[n++%E.start.length]:{x:E.guard.x,y:E.guard.y+(c++)})}
    if(cfg.map==='prision'){const free=players.filter(p=>!roles.includes(p.id));if(!free.some(p=>p.char==='diddy'))s.p[pick(free).id].skin='diddy'}
    s.spawn=()=>({...E.start[0]});
    // los perseguidores salen con ventaja para los que escapan
    for(const id of roles)s.p[id].inv=0;
    return s;
  }
});
SM.register('hide',{name:'Escondite',icon:'🙈',desc:'Escóndete en los muebles. El buscador revisa escondites de cerca.',min:2,...common,
  cfg:[{k:'map',label:'Mapa',def:'casa',o:[['casa','Casa'],['prision','Prisión'],['escuela','Escuela']]},
    {k:'hide',label:'Tiempo para esconderse',def:20,o:[[10,'10s'],[20,'20s'],[30,'30s'],[45,'45s']]},
    {k:'seek',label:'Tiempo de búsqueda',def:120,o:[[60,'1 min'],[120,'2 min'],[180,'3 min'],[300,'5 min']]},
    {k:'n',label:'Buscadores',def:1,o:[[1,'1'],[2,'2']]},
    {k:'infect',label:'Encontrados pasan a buscar',def:0,o:[[0,'No'],[1,'Sí']]},CSPD('Velocidad del buscador'),
    {k:'who',label:'Quién busca',def:'random',o:[['random','Al azar'],['host','El creador'],['bot','Un bot']]}],
  init(players,cfg){
    const map=hideMap(cfg.map),s=base(players,'hide',{map,phase:'hide',t:+cfg.hide,seek:+cfg.seek,infect:cfg.infect==='1',lives:1,cspd:+cfg.spd+.6});
    setup(s,players,choose(players,Math.min(+cfg.n,players.length-1),cfg.who));
    players.forEach((p,i)=>Object.assign(s.p[p.id],at((map.w>>1)-2+i,(map.h>>1))));
    for(const p of players){const q=s.p[p.id];while(solid(s,q.x|0,q.y|0))Object.assign(q,freeCell(map))}
    return s;
  }
});
SM.register('maze',{name:'Monster Labyrinth',icon:'👹',desc:'Uno es la bestia. Los demás juntan orbes 🔮 y escapan del laberinto.',min:2,...common,
  cfg:[{k:'size',label:'Laberinto',def:11,o:[[8,'Chico'],[11,'Mediano'],[15,'Grande']]},
    {k:'orbs',label:'Orbes para abrir la salida',def:3,o:[[0,'Ninguno'],[3,'3'],[5,'5']]},
    {k:'vision',label:'Visión',def:6,o:[[4,'Muy oscuro'],[6,'Normal'],[12,'Amplia']]},LIVES,TIME(300),CSPD('Velocidad de la bestia'),
    {k:'who',label:'Quién es la bestia',def:'random',o:[['random','Al azar'],['host','El creador'],['bot','Un bot']]}],
  init(players,cfg){
    const map=mazeMap(+cfg.size),n=map.w;if(+cfg.orbs)map.g[n-2][n-2]='D';
    const s=base(players,'maze',{map,t:+cfg.time,lives:+cfg.lives,cspd:+cfg.spd+.2,vision:+cfg.vision,hint:'Junta los orbes y busca la puerta abajo a la derecha'});
    for(let i=0;i<+cfg.orbs;i++)s.items.push({...freeCell(map),n:'Orbe'});
    s.open=!+cfg.orbs;map.g[n-2][n-1]='E';
    setup(s,players,choose(players,1,cfg.who),()=>'bestia');
    for(const p of players){const q=s.p[p.id];Object.assign(q,q.role==='run'?at(1,1):at(n>>1|1,n>>1|1))}
    s.spawn=()=>at(1,1);
    return s;
  }
});
})();
