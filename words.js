'use strict';
(()=>{
const T={
 comida:['Lo que no puede faltar en una fiesta','arepa empanada pizza hamburguesa torta helado papas salchicha pollo arroz queso carne gaseosa jugo cerveza dulce chocolate galleta sandwich perro taco sushi fruta pan jamon salsa ponque natilla buñuelo crispetas'],
 animales:['Tengo patas, pelo o plumas y a veces muerdo','perro gato leon tigre elefante jirafa mono oso lobo zorro caballo vaca cerdo oveja gallina pato aguila loro serpiente cocodrilo tiburon ballena delfin pez rana tortuga conejo raton hormiga abeja mariposa araña'],
 playa:['Sol, arena y algo más','mar arena sol ola palmera coco toalla bloqueador gafas sombrilla concha cangrejo pez barco balde pala flotador salvavidas brisa calor bikini sandalias gorra surf tiburon hotel vacaciones bronceado'],
 colegio:['El lugar donde suena el timbre','profesor cuaderno lapiz borrador maleta recreo tarea examen tablero salon pupitre rector uniforme libro regla colores marcador matematicas historia ciencias ingles nota clase timbre cafeteria biblioteca amigos'],
 futbol:['Once contra once','balon gol arco portero defensa delantero arbitro cancha estadio penal tarjeta falta esquina saque hincha camiseta guayos entrenador mundial liga copa equipo pase tiro cabeza empate'],
 miedo:['Lo que aparece cuando se va la luz','fantasma monstruo oscuridad sangre grito bruja vampiro zombie esqueleto tumba cementerio araña sombra ruido puerta casa muñeco payaso demonio noche luna lobo pesadilla vela'],
 tecnologia:['Sin batería no somos nadie','celular computador teclado raton pantalla internet wifi cable cargador bateria audifonos camara video juego consola control robot correo red mensaje app programa archivo nube parlante'],
 viaje:['Acertijo: tiene alas pero no es ave, te lleva lejos','avion maleta pasaporte aeropuerto tiquete hotel mapa playa foto turista piloto vuelo equipaje bus carro tren barco carretera ciudad pais visa dinero mochila vacaciones destino']
};
const norm=w=>String(w).toLowerCase().trim().replace(/ñ/g,'~').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/~/g,'ñ').replace(/[^a-zñ]/g,'');
const list=k=>T[k][1].split(' ').map(norm);
function round(s){
  s.r++;s.t=s.time;s.phase='play';s.pend=[];s.used=new Set();
  if(s.theme!=='custom'){const k=s.theme==='random'?pick(Object.keys(T).filter(k=>k!==s.key)):s.theme;s.key=k;s.tema=k;s.frase=T[k][0];s.words=list(k)}
}
function accept(s,id,w){
  const p=s.p[id];p.words.push(w);p.score+=w.length;p.h+=w.length;
}
function end(s){
  const alive=s.players.filter(p=>s.p[p.id].alive);
  const rank=[...s.players].sort((a,b)=>(s.p[b.id].alive-s.p[a.id].alive)||s.p[b.id].score-s.p[a.id].score);
  s.over={title:s.water&&!alive.length?'¡Se ahogaron todos!':`¡Ganó ${rank[0].name}!`,lines:rank.map(p=>`${p.name}: ${s.p[p.id].score} pts${s.water&&!s.p[p.id].alive?' 💀':''}`)};
}
SM.register('words',{name:'Adivina la Palabra',icon:'💬',desc:'Escribe palabras relacionadas con la frase. En modo Agua cada letra es un bloque: si el agua te tapa, pierdes. Las palabras fuera de la lista las aprueban los demás.',min:2,
  cfg:[{k:'sub',label:'Submodo',def:'pts',o:[['pts','Puntos'],['water','Agua']]},
    {k:'theme',label:'Tema',def:'random',o:[['random','Aleatorio'],...Object.keys(T).map(k=>[k,k[0].toUpperCase()+k.slice(1)]),['custom','Frase propia']]},
    {k:'frase',label:'Frase o acertijo propio (si elegiste "Frase propia")',def:'',text:true},
    {k:'rounds',label:'Rondas',def:5,o:[[3,'3'],[5,'5'],[8,'8'],[12,'12']]},
    {k:'time',label:'Segundos por ronda',def:30,o:[[20,'20'],[30,'30'],[45,'45'],[60,'60']]},
    {k:'rise',label:'Subida del agua',def:6,o:[[4,'Suave'],[6,'Normal'],[9,'Brutal']]}],
  init(players,cfg){
    const s={players,water:cfg.sub==='water',theme:cfg.theme,rounds:+cfg.rounds,time:+cfg.time,rise:+cfg.rise,level:0,r:0,p:{},msg:''};
    if(s.theme==='custom'){s.tema='Frase propia';s.frase=cfg.frase||'Di lo que se te ocurra';s.words=[]}
    players.forEach(p=>s.p[p.id]={score:0,h:0,alive:true,words:[]});round(s);return s;
  },
  act(s,id,d){
    const p=s.p[id];if(!p)return;
    if(d.k==='word'&&s.phase==='play'&&p.alive){
      const w=norm(d.w).slice(0,18);if(w.length<3||s.used.has(w))return;s.used.add(w);
      if(s.words.includes(w))accept(s,id,w);else{s.pend.push({id:s.used.size,by:id,w,yes:[],no:[]});s.t=Math.max(s.t,8)}
    }else if(d.k==='vote'){
      const q=s.pend.find(q=>q.id===d.q);if(!q||q.by===id||q.yes.includes(id)||q.no.includes(id))return;
      (d.ok?q.yes:q.no).push(id);
      const n=s.players.filter(x=>!x.bot&&x.id!==q.by).length;
      if(q.yes.length>n/2){accept(s,q.by,q.w);s.pend=s.pend.filter(x=>x!==q)}
      else if(q.no.length>=n/2)s.pend=s.pend.filter(x=>x!==q);
    }
  },
  tick(s,dt){
    s.t-=dt;if(s.t>0)return;
    if(s.phase==='play'){
      s.phase='show';s.t=4;s.pend=[];
      if(s.water){s.level+=s.rise;const out=s.players.filter(p=>s.p[p.id].alive&&s.p[p.id].h<s.level);out.forEach(p=>s.p[p.id].alive=false);s.msg=out.length?'🌊 Se ahogó: '+out.map(p=>p.name).join(', '):'🌊 Todos a salvo… por ahora'}
      else s.msg='¡Tiempo!';
    }else{
      const alive=s.players.filter(p=>s.p[p.id].alive).length;
      if(s.r>=s.rounds||(s.water&&alive<=1))end(s);else round(s);
    }
  },
  bot(s,id,dt){
    s.bt??={};s.bt[id]=(s.bt[id]??3)-dt;if(s.bt[id]>0)return;s.bt[id]=4+Math.random()*5;
    const free=s.words.filter(w=>!s.used.has(w)&&w.length>2);if(free.length)this.act(s,id,{k:'word',w:pick(free)});
  },
  view(s,id){return{r:s.r,rounds:s.rounds,t:Math.ceil(s.t),phase:s.phase,msg:s.msg,tema:s.tema,frase:s.frase,water:s.water,level:s.level,rise:s.rise,
    pend:s.pend.filter(q=>q.by!==id&&!q.yes.includes(id)&&!q.no.includes(id)),mine:s.pend.filter(q=>q.by===id).map(q=>q.w),
    list:s.players.map(p=>({id:p.id,name:p.name,char:p.char,...s.p[p.id]}))}},
  render(v,g,W,H,ui){
    fill(g,'#17243a',0,0,W,H);const d=$('#dom');
    if(!$('#wf')){d._h=null;d.innerHTML=`<div style="max-width:600px;margin:auto;text-align:center"><div id="wh"></div><form id="wf" class="row" autocomplete="off"><input id="wi" style="flex:1;width:auto" maxlength="18" placeholder="Escribe una palabra" enterkeyhint="send"><button>Enviar</button></form><div id="wp"></div><canvas id="wc" width="600" height="300" style="width:100%"></canvas></div>`;
      $('#wf').onsubmit=e=>{e.preventDefault();const i=$('#wi');if(i.value.trim())SM.act({k:'word',w:i.value});i.value='';i.focus()}}
    SM.html('#wh',`<p class="muted">Ronda ${v.r}/${v.rounds} · ${v.t}s · Tema: ${esc(v.tema)}</p><h3 style="font-size:1.3rem">${esc(v.frase)}</h3>${v.phase==='show'?`<p><b>${esc(v.msg)}</b></p>`:''}${v.water?`<p class="muted">Agua: ${v.level} → sube a ${v.level+v.rise}</p>`:''}`);
    if(SM.html('#wp',(v.mine.length?`<p class="muted">En revisión: ${v.mine.map(esc).join(', ')}</p>`:'')+v.pend.map(q=>`<div class="row center" style="margin:6px">¿Vale <b>${esc(q.w)}</b>? <button data-q="${q.id}" data-ok="1">✓</button><button data-q="${q.id}">✗</button></div>`).join('')))
      $('#wp').onclick=e=>{const b=e.target.closest('button');if(b)SM.act({k:'vote',q:+b.dataset.q,ok:!!b.dataset.ok})};
    const c=$('#wc').getContext('2d');c.clearRect(0,0,600,300);
    const max=Math.max(30,v.level+v.rise,...v.list.map(p=>p.h)),k=200/max,n=v.list.length;
    v.list.forEach((p,i)=>{const x=(i+.5)*600/n,top=280-p.h*k;
      let y=280;for(const w of p.words){for(const ch of w){y-=k;fill(c,'#c98d3c',x-22,y,44,k-1);if(k>9)text(c,ch.toUpperCase(),x,y+k/2,Math.min(12,k-1))}}
      drawChar(c,p.char,x,top-24,48);text(c,`${p.name} ${p.score}${p.alive?'':' 💀'}`,x,291,13)});
    if(v.water)fill(c,'#2d8cff88',0,280-v.level*k,600,v.level*k);
  }
});
})();
