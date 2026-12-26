'use strict';
const $=s=>document.querySelector(s);
const esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rnd=n=>Math.floor(Math.random()*n), pick=a=>a[rnd(a.length)], clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};

const CHARS=[['sabros','Sabros'],['toasty','Toasty'],['levels','Mr Levels'],['miausi','Miausi'],['alberto','Alberto'],['diddy','Diddy'],['einstein','Einstein'],['kirky','Kirky'],['madurin','Madurin'],['mariano','Mariano'],['luis','Luis']];
const CARS=[['twingo','Twingo','#7bd3f7'],['corsa','Corsa','#c9ced6'],['lambo','Lamborghini','#f5c800'],['ferrari','Ferrari','#e2231a'],['spark','Spark','#ff7ac8'],['t800','T800','#8a5cf6'],['hilux','Hilux','#f4f4f4'],['cruiser','Land Cruiser','#6b7a4f'],['mustang','Mustang','#1f4fbf'],['camaro','Camaro','#ff8a1f']];

/* ---------- Dibujo de personajes (s = alto) ---------- */
function drawChar(g,id,x,y,s){
  g.save();g.translate(x,y);g.scale(s/100,s/100);
  const E=(a,b,w,h,c)=>{g.fillStyle=c;g.beginPath();g.ellipse(a,b,w,h,0,0,7);g.fill()};
  const R=(a,b,w,h,c,r=4)=>{g.fillStyle=c;g.beginPath();g.roundRect?g.roundRect(a,b,w,h,r):g.rect(a,b,w,h);g.fill()};
  const P=(pts,c)=>{g.fillStyle=c;g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.fill()};
  const eyes=(yy=-14,c='#111')=>{E(-9,yy,3.5,4.5,c);E(9,yy,3.5,4.5,c)};
  const smile=yy=>{g.strokeStyle='#111';g.lineWidth=3;g.beginPath();g.arc(0,yy,8,.3,2.84);g.stroke()};
  const body=(c,w=34)=>{R(-w/2,8,w,30,c,8);R(-13,36,9,13,'#26303a');R(4,36,9,13,'#26303a')};
  const head=c=>E(0,-12,24,25,c);
  switch(id){
    case'sabros':R(-17,36,9,13,'#8d6b2f');R(8,36,9,13,'#8d6b2f');R(-38,0,14,7,'#e9c063');R(24,0,14,7,'#e9c063');
      R(-28,-42,56,80,'#6fbf2a',10);for(let i=-28;i<24;i+=8)P([[i,-42],[i+4,-49],[i+8,-42]],'#6fbf2a');
      E(0,17,15,11,'#f6e27a');E(17,-31,8,8,'#d9f548');eyes(-18);smile(-9);break;
    case'toasty':body('#f7b7d2');P([[-24,-22],[-22,-50],[-4,-32]],'#fff');P([[24,-22],[22,-50],[4,-32]],'#fff');
      P([[-20,-30],[-19,-43],[-10,-33]],'#f7b7d2');P([[20,-30],[19,-43],[10,-33]],'#f7b7d2');E(27,30,15,8,'#fff');head('#fff');eyes(-15,'#3a6ea5');E(0,-5,4,3,'#e77');smile(-4);break;
    case'levels':body('#444',30);head('#ffd23c');P([[-6,-34],[18,-52],[6,-36],[22,-40],[-2,-18],[4,-31]],'#ff7b00');eyes(-10);smile(-3);break;
    case'miausi':body('#5b3f8f');P([[-23,-22],[-22,-48],[-5,-33]],'#a679e0');P([[23,-22],[22,-48],[5,-33]],'#a679e0');head('#a679e0');
      eyes(-15,'#1c5c1c');E(0,-5,3,2,'#f9a');R(-28,-6,14,2,'#eee');R(14,-6,14,2,'#eee');break;
    case'alberto':E(-24,18,11,12,'#6b4028');E(24,18,11,12,'#6b4028');body('#d33',40);head('#6b4028');eyes();P([[-19,-6],[19,-6],[12,22],[0,28],[-12,22]],'#1b1210');R(-7,-2,14,3,'#c77');break;
    case'diddy':body('#1d1d1d');head('#7a4a2e');R(-24,-40,48,14,'#c92a2a',8);R(8,-30,26,6,'#c92a2a');eyes(-13);smile(-4);
      g.strokeStyle='#ffd23c';g.lineWidth=4;g.beginPath();g.arc(0,9,13,.2,2.94);g.stroke();E(0,23,5,5,'#ffd23c');break;
    case'einstein':body('#3b4252');P([[0,10],[-6,16],[0,34],[6,16]],'#c33');E(-22,-20,12,14,'#f2f2f2');E(22,-20,12,14,'#f2f2f2');E(0,-32,18,11,'#f2f2f2');head('#eec6a2');E(0,-33,20,8,'#f2f2f2');eyes(-13);R(-12,-4,24,5,'#eee');break;
    case'kirky':body('#3a86c8');head('#f6d3bb');R(-24,-39,48,16,'#1a1a1a',9);eyes();smile(-6);break;
    case'madurin':body('#2f6b45',38);head('#b97c50');R(-23,-38,46,12,'#111',7);eyes();P([[-20,-5],[20,-5],[13,12],[-13,12]],'#1a1310');R(-8,-1,16,3,'#e9a');break;
    case'mariano':body('#e08a2c');head('#e9b995');R(-25,-35,50,9,'#f2c94c');E(0,-36,17,13,'#f2c94c');eyes(-14);smile(-6);R(-16,24,32,7,'#5a3b22');break;
    case'luis':body('#2aa6a6',26);head('#f1cbb0');E(0,-30,22,12,'#7b4fa8');E(0,-44,6,6,'#eee');g.strokeStyle='#333';g.lineWidth=2.5;g.strokeRect(-17,-19,14,11);g.strokeRect(3,-19,14,11);eyes(-13);smile(-4);break;
    case'police':body('#1f3f8f',38);head('#d9a77d');R(-24,-38,48,13,'#14245c');E(0,-31,5,5,'#ffd23c');eyes(-13);R(-10,-3,20,4,'#432');E(-7,18,5,5,'#ffd23c');break;
    case'mama':body('#c2447a');E(0,-14,30,31,'#5a3218');head('#eec3a0');R(-22,-38,44,12,'#5a3218',8);eyes();smile(-4);break;
    case'papa':body('#56708a',40);head('#d8a883');R(-20,-38,40,9,'#555',6);eyes();R(-12,-4,24,6,'#444');break;
    case'migra':body('#4d5b32',38);head('#e3b48f');R(-26,-34,52,7,'#333');R(-16,-46,32,15,'#3e4a28');R(-18,-19,36,9,'#111');smile(-4);break;
    case'bestia':body('#5b1010',44);P([[-20,-28],[-32,-52],[-6,-34]],'#eee');P([[20,-28],[32,-52],[6,-34]],'#eee');head('#8f1d1d');eyes(-17,'#ffe600');R(-13,-4,26,9,'#200');for(let i=-12;i<10;i+=7)P([[i,-4],[i+3,3],[i+6,-4]],'#fff');break;
  }
  g.restore();
}

/* ---------- Red: el creador de la sala es el servidor ---------- */
const LOCAL=location.search.includes('local');
const PRE='sabrosmg-';
function hostNet(code,onConn,ok,fail){
  if(LOCAL){const bc=new BroadcastChannel(PRE+code),cs={};
    bc.onmessage=e=>{const{from,to,m}=e.data;if(to!=='host')return;
      if(!cs[from]){cs[from]={send:x=>bc.postMessage({to:from,m:x}),close(){}};onConn(cs[from])}
      m===null?cs[from].onclose?.():cs[from].onmsg?.(m)};
    ok();return{close:()=>bc.close()}}
  const p=new Peer(PRE+code);
  p.on('open',ok);p.on('error',e=>fail(e.type));p.on('disconnected',()=>{if(!p.destroyed)p.reconnect()});
  p.on('connection',c=>{const w={send:m=>c.open&&c.send(m),close:()=>c.close()};
    c.on('open',()=>onConn(w));c.on('data',m=>w.onmsg?.(m));c.on('close',()=>w.onclose?.());c.on('error',()=>w.onclose?.())});
  return{close:()=>p.destroy()};
}
function joinNet(code,h,fail){
  if(LOCAL){const bc=new BroadcastChannel(PRE+code),me='c'+rnd(1e9);
    bc.onmessage=e=>{if(e.data.to===me)h.msg(e.data.m)};
    const w={send:m=>bc.postMessage({from:me,to:'host',m}),close:()=>{w.send(null);bc.close()}};
    setTimeout(()=>h.open(w),50);return w}
  const p=new Peer(),w={send(){},close:()=>p.destroy()};
  const to=setTimeout(()=>{p.destroy();fail('tiempo agotado')},15000);
  p.on('error',e=>{clearTimeout(to);fail(e.type)});
  p.on('open',()=>{const c=p.connect(PRE+code,{reliable:true});
    c.on('open',()=>{clearTimeout(to);w.send=m=>c.open&&c.send(m);h.open(w)});c.on('data',h.msg);c.on('close',h.close)});
  return w;
}

/* ---------- Núcleo ---------- */
const SM={games:{},order:[],isHost:false,room:null,me:null,view:null,mode:null,
  register(id,def){this.games[id]=def;this.order.push(id)}};
let net=null,up=null,peers={},sim=null,inputs={},endShown=false;

function toast(t){const e=$('#toast');e.textContent=t;e.style.display='block';clearTimeout(toast.t);toast.t=setTimeout(()=>e.style.display='none',3500)}
const myName=()=>($('#name')?.value||localStorage_get('smname')||'Jugador').trim().slice(0,14)||'Jugador';
function localStorage_get(k){try{return localStorage.getItem(k)}catch{return null}}
function saveName(n){try{localStorage.setItem('smname',n)}catch{}}

SM.start=function(){
  if(matchMedia('(pointer:coarse)').matches||'ontouchstart'in window)document.body.classList.add('touch');
  setupInput();menu();
  $('#quit').onclick=()=>{if(!confirm(SM.isHost?'¿Volver a la sala / cerrar?':'¿Salir de la partida?'))return;SM.isHost&&sim?backToLobby():leave()};
  // Un Worker mantiene el juego andando aunque el host cambie de pestaña
  const w=new Worker(URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),33)'],{type:'text/javascript'})));
  w.onmessage=hostTick;
  requestAnimationFrame(frame);setInterval(sendInput,50);
};

function menu(){
  SM.room=null;SM.view=null;sim=null;$('#game').hidden=true;const m=$('#menu');m.hidden=false;
  const inv=new URLSearchParams(location.search).get('sala')||'';
  m.innerHTML=`<h1>SabroS<br>Minigames</h1><div class="row center"></div>
  <h3>Tu nombre</h3><input id="name" maxlength="14" value="${esc(localStorage_get('smname')||'')}" placeholder="Nombre">
  <button class="big" id="create">Crear sala</button>
  <h3>Unirse</h3><input id="code" maxlength="5" placeholder="CÓDIGO" value="${esc(inv)}" style="text-transform:uppercase">
  <button class="big" id="join">Unirme</button>
  <p class="muted" style="margin-top:14px">Hasta 4 jugadores. PC: WASD/flechas, Espacio, E, F. Celular: joystick y botones.</p>`;
  $('#create').onclick=create;$('#join').onclick=join;
}
function create(){
  const name=myName();saveName(name);
  const code=Array.from({length:5},()=>pick('ABCDEFGHJKLMNPQRSTUVWXYZ23456789')).join('');
  $('#create').disabled=true;
  SM.isHost=true;SM.me='p0';peers={};
  SM.room={code,players:[{id:'p0',name,char:'sabros',car:'twingo',bot:false}],mode:'cards',voteMode:false,voteCfg:false,cfg:{},votes:{}};
  if(!LOCAL&&!window.Peer){toast('No cargó PeerJS. Revisa internet o el bloqueador.');$('#create').disabled=false;return}
  net=hostNet(code,onConn,()=>lobby(),e=>{toast('Error de conexión: '+e);if(!sim&&e!=='network')leave()});
}
const freeChar=()=>pick(CHARS.filter(c=>!SM.room.players.some(p=>p.char===c[0])))[0];
let nextId=1;
function onConn(c){
  let id=null;
  c.onmsg=m=>{
    const r=SM.room;if(!r)return;
    if(m.t==='join'&&!id){
      if(sim||r.players.length>=4){c.send({t:'no',why:sim?'La partida ya empezó':'Sala llena'});return}
      id='p'+nextId++;peers[id]=c;
      r.players.push({id,name:String(m.name).slice(0,14),char:freeChar(),car:pick(CARS)[0],bot:false});syncLobby();
    }else if(id)hostMsg(id,m);
  };
  c.onclose=()=>{
    if(!id||!SM.room)return;delete peers[id];const p=SM.room.players.find(p=>p.id===id);if(!p)return;
    if(sim){p.bot=true;p.name+=' (bot)';toast(p.name+' se desconectó')}
    else{SM.room.players=SM.room.players.filter(q=>q!==p);delete SM.room.votes[id];syncLobby()}
    id=null;
  };
}
function hostMsg(id,m){
  const r=SM.room,p=r.players.find(p=>p.id===id);if(!p)return;
  if(m.t==='char'&&!sim&&CHARS.some(c=>c[0]===m.v)&&!r.players.some(q=>q!==p&&q.char===m.v)){p.char=m.v;syncLobby()}
  else if(m.t==='car'&&!sim&&CARS.some(c=>c[0]===m.v)){p.car=m.v;syncLobby()}
  else if(m.t==='vote'&&!sim){(r.votes[id]??={})[String(m.k)]=m.v;syncLobby()}
  else if(m.t==='in'&&sim){const i=inputs[id]??=blank();i.x=clamp(+m.x||0,-1,1);i.y=clamp(+m.y||0,-1,1);
    for(const k of['a','b','c']){if(m[k]&&!i[k])i[k+'P']=true;i[k]=!!m[k]}
    for(const k of m.p||[])i[k+'P']=true}
  else if(m.t==='act'&&sim&&!sim.s.over)sim.g.act?.(sim.s,id,m.d||{});
}
const blank=()=>({x:0,y:0,a:false,b:false,c:false,aP:false,bP:false,cP:false});
function send(m){SM.isHost?hostMsg(SM.me,m):up?.send(m)}
SM.act=d=>send({t:'act',d});

function join(){
  const code=$('#code').value.trim().toUpperCase(),name=myName();saveName(name);
  if(code.length<5)return toast('Escribe el código de 5 letras');
  if(!LOCAL&&!window.Peer)return toast('No cargó PeerJS. Revisa internet o el bloqueador.');
  $('#join').disabled=true;SM.isHost=false;
  up=joinNet(code,{open:w=>{up=w;w.send({t:'join',name})},
    msg:m=>{
      if(m.t==='no'){toast(m.why);leave()}
      else if(m.t==='lobby'){SM.room=m.room;SM.me=m.you;SM.view=null;lobby()}
      else if(m.t==='start'){SM.room=m.room;enter(m.mode)}
      else if(m.t==='s'){SM.view=m.v}
      else if(m.t==='bye'){toast('El creador cerró la sala');leave()}
    },close:()=>{toast('Se perdió la conexión');leave()}},
    e=>{toast(e==='peer-unavailable'?'Esa sala no existe':'No se pudo conectar: '+e);up?.close();up=null;menu()});
}
function leave(){
  if(SM.isHost)Object.values(peers).forEach(c=>c.send({t:'bye'}));
  const a=net,b=up;net=up=null;peers={};sim=null;SM.isHost=false;
  setTimeout(()=>{a?.close();b?.close()},200);history.replaceState(null,'',location.pathname+(LOCAL?'?local':''));menu();
}
function syncLobby(){for(const[id,c]of Object.entries(peers))c.send({t:'lobby',room:SM.room,you:id});lobby()}

function lobby(){
  const r=SM.room;if(!r)return;const H=SM.isHost,me=r.players.find(p=>p.id===SM.me);
  $('#game').hidden=true;const m=$('#menu');m.hidden=false;const sc=scrollY;
  const g=SM.games[r.mode],mine=r.votes[SM.me]||{};
  const tally=(k,v)=>Object.values(r.votes).filter(x=>String(x[k])===String(v)).length;
  let h=`<h1>Sala</h1><div class="row center"><span class="code">${r.code}</span><button id="copy">Copiar invitación</button></div>
  <h3>Jugadores ${r.players.length}/4</h3><div class="grid">${r.players.map(p=>`<div class="chip ${p.id===SM.me?'on':''}" style="text-align:center"><canvas width="70" height="70" data-c="${p.char}"></canvas>${esc(p.name)}${p.bot&&H?` <button data-kick="${p.id}">✕</button>`:''}</div>`).join('')}</div>
  ${H&&r.players.length<4?'<button id="bot" class="big">+ Agregar bot</button>':''}
  <h3>Personaje (no se repite)</h3><div class="grid">${CHARS.map(([id,n])=>`<button data-char="${id}" class="${me?.char===id?'on':''}" ${r.players.some(p=>p.id!==SM.me&&p.char===id)?'disabled':''}><canvas width="60" height="60" data-c="${id}"></canvas>${n}</button>`).join('')}</div>
  <h3>Carro (solo se ve en carreras)</h3><div class="row">${CARS.map(([id,n,c])=>`<button data-car="${id}" class="${me?.car===id?'on':''}"><span style="color:${c}">●</span> ${n}</button>`).join('')}</div>
  <h3>Modo de juego</h3>${H?`<label class="row"><input type="checkbox" id="vm" style="width:auto" ${r.voteMode?'checked':''}> Elegir por votación</label>`:''}
  <div class="grid">${SM.order.map(id=>{const d=SM.games[id];return`<button data-mode="${id}" class="${(r.voteMode?mine.mode===id:r.mode===id)?'on':''}" ${H||r.voteMode?'':'disabled'}><div style="font-size:1.8rem">${d.icon}</div>${d.name}${r.voteMode?` (${tally('mode',id)})`:''}</button>`}).join('')}</div>`;
  if(r.voteMode)h+='<p class="muted">Gana el modo más votado. La configuración se puede ajustar o votar para cada modo que votes.</p>';
  const cm=r.voteMode?(mine.mode||r.mode):r.mode,cg=SM.games[cm];
  h+=`<h3>Configuración: ${cg.name}</h3><p class="muted">${cg.desc}</p>${H?`<label class="row"><input type="checkbox" id="vc" style="width:auto" ${r.voteCfg?'checked':''}> Configuración por votación</label>`:''}`;
  for(const o of cg.cfg){
    const k=cm+'.'+o.k,cur=r.cfg[k]??o.def;
    if(o.text){h+=`<div>${o.label}<input data-text="${k}" maxlength="80" value="${esc(cur)}" ${H?'':'disabled'}></div>`;continue}
    const sel=r.voteCfg?mine[k]:cur;
    h+=`<div class="opt"><span>${o.label}</span><select data-cfg="${k}" ${H||r.voteCfg?'':'disabled'}>${r.voteCfg&&sel===undefined?'<option value="">Votar…</option>':''}${o.o.map(([v,n])=>`<option value="${v}" ${String(sel)===String(v)?'selected':''}>${n}${r.voteCfg?` (${tally(k,v)})`:''}</option>`).join('')}</select></div>`;
  }
  h+=H?'<button class="big" id="go">¡Empezar!</button><button class="big" id="close" style="background:#d65a4a;border-color:#d65a4a">Cerrar sala</button>':'<p class="muted">Esperando a que el creador empiece…</p><button class="big" id="close">Salir</button>';
  m.innerHTML=h;scrollTo(0,sc);
  m.querySelectorAll('canvas[data-c]').forEach(c=>drawChar(c.getContext('2d'),c.dataset.c,c.width/2,c.height/2+1,c.height*.95));
  m.querySelectorAll('[data-char]').forEach(b=>b.onclick=()=>send({t:'char',v:b.dataset.char}));
  m.querySelectorAll('[data-car]').forEach(b=>b.onclick=()=>send({t:'car',v:b.dataset.car}));
  m.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{if(r.voteMode)send({t:'vote',k:'mode',v:b.dataset.mode});else{r.mode=b.dataset.mode;syncLobby()}});
  m.querySelectorAll('[data-cfg]').forEach(s=>s.onchange=()=>{if(r.voteCfg)send({t:'vote',k:s.dataset.cfg,v:s.value});else{r.cfg[s.dataset.cfg]=s.value;syncLobby()}});
  m.querySelectorAll('[data-text]').forEach(s=>s.onchange=()=>{r.cfg[s.dataset.text]=s.value;syncLobby()});
  m.querySelectorAll('[data-kick]').forEach(b=>b.onclick=()=>{r.players=r.players.filter(p=>p.id!==b.dataset.kick);syncLobby()});
  $('#copy').onclick=()=>{const u=location.origin+location.pathname+'?sala='+r.code+(LOCAL?'&local':'');navigator.clipboard?.writeText(u).then(()=>toast('Link copiado, pégalo en Discord'),()=>prompt('Copia el link',u))||prompt('Copia el link',u)};
  $('#close').onclick=leave;
  if(H){
    $('#vm').onchange=e=>{r.voteMode=e.target.checked;syncLobby()};
    $('#vc').onchange=e=>{r.voteCfg=e.target.checked;syncLobby()};
    $('#bot')&&($('#bot').onclick=()=>{addBot();syncLobby()});
    $('#go').onclick=startGame;
  }
}
function addBot(){const n=nextId++;SM.room.players.push({id:'p'+n,name:'Bot '+n,char:freeChar(),car:pick(CARS)[0],bot:true})}
function majority(k){const c={};Object.values(SM.room.votes).forEach(v=>{if(v[k]!==undefined&&v[k]!=='')c[v[k]]=(c[v[k]]||0)+1});
  const max=Math.max(0,...Object.values(c));return max?pick(Object.keys(c).filter(x=>c[x]===max)):undefined}
function startGame(){
  const r=SM.room;let mode=r.voteMode?(majority('mode')||r.mode):r.mode;
  if(!SM.games[mode])mode='cards';r.mode=mode;const g=SM.games[mode];
  while(r.players.length<(g.min||2))addBot();
  const cfg={};for(const o of g.cfg){const k=mode+'.'+o.k;cfg[o.k]=String((r.voteCfg&&!o.text?majority(k):undefined)??r.cfg[k]??o.def)}
  inputs={};r.players.forEach(p=>inputs[p.id]=blank());
  const players=r.players.map(p=>({...p}));
  sim={g,mode,s:g.init(players,cfg,r),acc:0};endShown=false;
  Object.values(peers).forEach(c=>c.send({t:'start',mode,room:r}));enter(mode);
}
function backToLobby(){sim=null;SM.view=null;SM.room.votes={};syncLobby()}
function enter(mode){
  SM.mode=mode;SM.view=null;SM.ui={};endShown=false;
  $('#menu').hidden=true;$('#game').hidden=false;$('#end').hidden=true;
  for(const s of['#dom','#hud','#top'])$(s).innerHTML='';
  const g=$('#cv').getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,9999,9999);
}
let last=performance.now(),sendT=0;
function hostTick(){
  const now=performance.now(),dt=Math.min(.25,(now-last)/1000);last=now;
  if(!sim||!SM.isHost)return;
  const{g,s}=sim;sim.acc+=dt;
  while(sim.acc>=1/60){sim.acc-=1/60;if(s.over)break;
    for(const p of s.players||SM.room.players){const live=SM.room.players.find(q=>q.id===p.id);
      if(live?.bot){const i=g.bot?.(s,p.id,1/60);inputs[p.id]={...blank(),...i}}}
    g.tick(s,1/60,inputs);
    for(const i of Object.values(inputs))i.aP=i.bP=i.cP=false;
  }
  if((sendT+=dt)>=.05){sendT=0;
    const pack=id=>({...g.view(s,id),over:s.over||null});
    for(const[id,c]of Object.entries(peers))c.send({t:'s',v:pack(id)});
    SM.view=pack(SM.me);
  }
}
function frame(){
  requestAnimationFrame(frame);
  const v=SM.view;if(!v||$('#game').hidden)return;
  const d=SM.games[SM.mode],cv=$('#cv'),dpr=Math.min(2,devicePixelRatio||1),W=innerWidth,H=innerHeight;
  if(cv.width!==(W*dpr|0)||cv.height!==(H*dpr|0)){cv.width=W*dpr;cv.height=H*dpr}
  const g=cv.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);
  d.render(v,g,W,H,SM.ui);
  const c=d.controls?.(v)||{};
  $('#joy').style.display=c.joy?'':'none';
  document.querySelectorAll('#btns button').forEach(b=>{const t=c[b.dataset.k]||'';b.style.display=t?'':'none';if(b.textContent!==t)b.textContent=t});
  if(v.over&&!endShown){endShown=true;const e=$('#end');e.hidden=false;
    e.innerHTML=`<h1>${esc(v.over.title)}</h1>${v.over.lines.map(l=>`<div>${esc(l)}</div>`).join('')}
    ${SM.isHost?'<button class="big" id="again">Jugar otra vez</button><button class="big" id="lob">Cambiar modo</button><button class="big" id="shut">Cerrar sala</button>':'<p class="muted">El creador decide qué sigue…</p>'}`;
    if(SM.isHost){$('#again').onclick=startGame;$('#lob').onclick=backToLobby;$('#shut').onclick=leave}}
}
/* Solo redibuja HTML cuando cambia (no pierde toques ni foco) */
SM.html=(sel,h)=>{const e=typeof sel==='string'?$(sel):sel;if(e&&e._h!==h){e._h=h;e.innerHTML=h;return true}return false};
for(const s of['#dom','#hud','#top'])new MutationObserver(()=>{const e=$(s);if(!e.firstChild)e._h=''}).observe($(s),{childList:true});

/* ---------- Controles ---------- */
const keys={},pad={x:0,y:0,a:false,b:false,c:false},pressed=new Set();
function setupInput(){
  const map={Space:'a',KeyJ:'a',KeyE:'b',ShiftLeft:'b',KeyK:'b',KeyF:'c',KeyL:'c'};
  addEventListener('keydown',e=>{if(/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)||$('#game').hidden)return;
    keys[e.code]=true;if(map[e.code]&&!e.repeat){pressed.add(map[e.code]);sendInput()}
    if(e.code==='Space'||e.code.startsWith('Arrow'))e.preventDefault()});
  addEventListener('keyup',e=>keys[e.code]=false);
  addEventListener('blur',()=>{for(const k in keys)keys[k]=false});
  const J=$('#joy'),knob=J.firstChild;let jid=null;
  const move=e=>{const r=J.getBoundingClientRect();let x=(e.clientX-r.left-65)/50,y=(e.clientY-r.top-65)/50;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}
    pad.x=x;pad.y=y;knob.style.transform=`translate(${x*40}px,${y*40}px)`};
  const end=e=>{if(e.pointerId!==jid)return;jid=null;pad.x=pad.y=0;knob.style.transform=''};
  J.onpointerdown=e=>{jid=e.pointerId;J.setPointerCapture(jid);move(e)};J.onpointermove=e=>e.pointerId===jid&&move(e);J.onpointerup=J.onpointercancel=end;
  document.querySelectorAll('#btns button').forEach(b=>{const k=b.dataset.k;
    b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);pad[k]=true;pressed.add(k);sendInput()};
    b.onpointerup=b.onpointercancel=()=>pad[k]=false});
  addEventListener('contextmenu',e=>{if(!$('#game').hidden)e.preventDefault()});
}
function sendInput(){
  if(!SM.view||$('#game').hidden)return;
  const k=(...c)=>c.some(x=>keys[x]);
  send({t:'in',
    x:pad.x+(k('KeyD','ArrowRight')?1:0)-(k('KeyA','ArrowLeft')?1:0),
    y:pad.y+(k('KeyS','ArrowDown')?1:0)-(k('KeyW','ArrowUp')?1:0),
    a:pad.a||k('Space','KeyJ'),b:pad.b||k('KeyE','ShiftLeft','KeyK'),c:pad.c||k('KeyF','KeyL'),p:[...pressed]});
  pressed.clear();
}
/* utilidades de dibujo */
function fill(g,c,x,y,w,h){g.fillStyle=c;g.fillRect(x,y,w,h)}
function circle(g,c,x,y,r){g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill()}
function text(g,t,x,y,s=14,c='#fff',al='center'){g.font=`bold ${s}px system-ui`;g.textAlign=al;g.textBaseline='middle';g.lineWidth=3;g.strokeStyle='#000a';g.strokeText(t,x,y);g.fillStyle=c;g.fillText(t,x,y)}
