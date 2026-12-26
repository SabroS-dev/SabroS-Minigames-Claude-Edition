'use strict';
(()=>{
const THEMES={jungla:['#1e5a32','#8d6b3f'],espacio:['#12102e','#4b47a3'],dulces:['#8a3563','#e58fb8']};
const COLORS={'.':'#e8e8e8',plus:'#4aa8ff',minus:'#d9413b',dado:'#57c75e',swap:'#b15cff',warp:'#ff9d2e',goal:'#ffd23c'};
const MG={mash:['¡Machaca!','Presiona A lo más rápido que puedas'],stars:['Recolector','Atrapa estrellas con el joystick'],dodge:['Esquiva','No te dejes tocar por las bolas'],stop:['Frena a tiempo','Presiona A cuando la barra esté en el centro']};
const nm=(s,id)=>s.players.find(p=>p.id===id).name;
function makeBoard(n,specials){
  return Array.from({length:n},(_,i)=>{if(i===n-1)return{t:'goal',star:0};if(!i)return{t:'.',star:0};
    const r=Math.random();let t='.';if(specials){t=r<.12?'plus':r<.22?'minus':r<.29?'dado':r<.34?'swap':r<.39?'warp':'.'}
    return{t,star:Math.random()<.55?(Math.random()<.15?3:1):(Math.random()<.12?-2:0)}})}
function startMini(s){
  const k=pick(Object.keys(MG).filter(k=>k!==s.lastMg));s.lastMg=k;
  const m=s.mg={k,t:4,go:false,p:{},stars:[],balls:[],time:0};
  s.players.forEach((p,i)=>m.p[p.id]={score:0,x:.2+i*.2,y:.8,out:0,done:false});
  if(k==='stars')for(let i=0;i<7;i++)m.stars.push({x:Math.random(),y:Math.random()});
  s.phase='mini';
}
function endMini(s){
  const m=s.mg,rank=[...s.players].sort((a,b)=>m.p[b.id].score-m.p[a.id].score);
  const prize=[5,3,2,1];let pos=0;
  const res=rank.map((p,i)=>{if(i&&m.p[p.id].score<m.p[rank[i-1].id].score)pos=i;s.p[p.id].stars+=prize[pos];return`${p.name} +${prize[pos]}⭐`});
  s.msg='Minijuego: '+res.join(' · ');s.phase='show';s.t=4;s.mg=null;
}
function newTurn(s){s.phase='roll';s.t=15;s.die=0}
function advance(s){
  s.turn++;
  if(s.turn>=s.players.length){s.turn=0;s.round++;if(s.round%s.every===0)return startMini(s)}
  newTurn(s);
}
function roll(s){s.die=1+rnd(s.dice)+(s.p[cur(s)].bonus||0);s.p[cur(s)].bonus=0;s.left=s.die;s.phase='move';s.t=.35}
const cur=s=>s.players[s.turn].id;
function land(s){
  const id=cur(s),p=s.p[id],t=s.board[p.pos].t,others=s.players.filter(q=>q.id!==id);
  s.msg=`${nm(s,id)} sacó ${s.die}`;
  if(t==='plus'){p.stars+=3;s.msg+=' · casilla azul +3⭐'}
  if(t==='minus'){p.stars=Math.max(0,p.stars-3);s.msg+=' · casilla roja -3⭐'}
  if(t==='dado'){p.bonus=3;s.msg+=' · +3 en tu próximo dado'}
  if(t==='swap'){const o=pick(others);[p.pos,s.p[o.id].pos]=[s.p[o.id].pos,p.pos];s.msg+=` · cambia puesto con ${o.name}`}
  if(t==='warp'){const n=rnd(9)-3;p.pos=clamp(p.pos+n,0,s.board.length-2);s.msg+=` · portal ${n>=0?'+':''}${n}`}
  s.phase='show';s.t=2;
}
function finish(s){
  const rank=[...s.players].sort((a,b)=>s.p[b.id].stars-s.p[a.id].stars);
  s.over={title:`¡Ganó ${rank[0].name}!`,lines:rank.map(p=>`${p.name}: ${s.p[p.id].stars}⭐`)};
}
SM.register('party',{name:'Party',icon:'🎲',desc:'Tablero con dado y minijuegos. Cada quien avanza por su cuenta juntando estrellas. Termina cuando alguien llega a la meta (+5).',min:2,
  cfg:[{k:'len',label:'Largo del tablero',def:36,o:[[24,'Corto'],[36,'Medio'],[54,'Largo']]},
    {k:'theme',label:'Mapa',def:'jungla',o:[['jungla','Jungla'],['espacio','Espacio'],['dulces','Dulces']]},
    {k:'dice',label:'Dado',def:6,o:[[4,'1 a 4'],[6,'1 a 6'],[10,'1 a 10']]},
    {k:'every',label:'Minijuego cada',def:1,o:[[1,'1 ronda'],[2,'2 rondas'],[3,'3 rondas']]},
    {k:'special',label:'Casillas especiales',def:1,o:[[1,'Sí'],[0,'No']]}],
  init(players,cfg){
    const s={players,theme:cfg.theme,dice:+cfg.dice,every:+cfg.every,board:makeBoard(+cfg.len,cfg.special==='1'),p:{},turn:0,round:0,msg:'¡Empieza la fiesta!'};
    players.forEach(p=>s.p[p.id]={pos:0,stars:0,bonus:0});newTurn(s);return s;
  },
  tick(s,dt,inp){
    s.t-=dt;const id=s.phase!=='mini'&&cur(s);
    if(s.phase==='roll'){if(inp[id]?.aP||s.t<=0)roll(s)}
    else if(s.phase==='move'){if(s.t<=0){
      const p=s.p[id];p.pos++;s.left--;s.t=.35;const c=s.board[p.pos];
      if(c.star){p.stars=Math.max(0,p.stars+c.star);c.star=0}
      if(p.pos===s.board.length-1){p.stars+=5;finish(s)}else if(!s.left)land(s)}}
    else if(s.phase==='show'){if(s.t<=0){if(s.afterMini){s.afterMini=false;newTurn(s)}else{advance(s);if(s.phase==='mini')s.afterMini=true}}}
    else{const m=s.mg;
      if(!m.go){if((m.t-=dt)<=0){m.go=true;m.t=m.k==='dodge'?25:m.k==='stars'?20:8}return}
      m.t-=dt;m.time+=dt;
      if(m.k==='dodge'&&Math.random()<dt*(1.5+m.time/5)){const e=rnd(4),q=Math.random(),v=.25+Math.random()*.2;
        m.balls.push(e===0?{x:q,y:0,vx:0,vy:v}:e===1?{x:q,y:1,vx:0,vy:-v}:e===2?{x:0,y:q,vx:v,vy:0}:{x:1,y:q,vx:-v,vy:0})}
      for(const b of m.balls){b.x+=b.vx*dt;b.y+=b.vy*dt}
      m.balls=m.balls.filter(b=>b.x>-.05&&b.x<1.05&&b.y>-.05&&b.y<1.05);
      for(const pl of s.players){const q=m.p[pl.id],i=inp[pl.id]||{x:0,y:0};
        if(m.k==='mash'&&i.aP)q.score++;
        if(m.k==='stop'){if(i.aP&&!q.done){q.done=true;q.x=Math.sin(m.time*4);q.score=Math.round((1-Math.abs(q.x))*100)}}
        if((m.k==='stars'||m.k==='dodge')&&!q.out){const l=Math.max(1,Math.hypot(i.x,i.y));q.x=clamp(q.x+i.x/l*dt*.45,0,1);q.y=clamp(q.y+i.y/l*dt*.45,0,1)}
        if(m.k==='stars')for(const st of m.stars)if(Math.hypot(st.x-q.x,st.y-q.y)<.06){q.score++;st.x=Math.random();st.y=Math.random()}
        if(m.k==='dodge'&&!q.out){q.score=m.time;if(m.balls.some(b=>Math.hypot(b.x-q.x,b.y-q.y)<.055))q.out=1}
      }
      const all=s.players.map(p=>m.p[p.id]);
      if(m.t<=0||(m.k==='dodge'&&all.every(q=>q.out))||(m.k==='stop'&&all.every(q=>q.done)))endMini(s);
    }
  },
  bot(s,id){
    if(s.phase==='roll')return cur(s)===id&&s.t<13.8?{aP:true}:{};
    const m=s.mg;if(!m?.go)return{};const q=m.p[id];
    if(m.k==='mash')return{aP:Math.random()<.09};
    if(m.k==='stop')return{aP:Math.abs(Math.sin(m.time*4))<.25&&Math.random()<.12};
    if(m.k==='stars'){const t=[...m.stars].sort((a,b)=>Math.hypot(a.x-q.x,a.y-q.y)-Math.hypot(b.x-q.x,b.y-q.y))[0];return{x:clamp((t.x-q.x)*20,-.7,.7),y:clamp((t.y-q.y)*20,-.7,.7)}}
    let x=(.5-q.x)*.6,y=(.5-q.y)*.6;for(const b of m.balls){const d=Math.hypot(q.x-b.x,q.y-b.y);if(d<.18){x+=(q.x-b.x)/d;y+=(q.y-b.y)/d}}return{x,y};
  },
  view(s){const m=s.mg;return{board:s.board,theme:s.theme,phase:s.phase,die:s.die,msg:s.msg,round:s.round+1,turn:cur(s)||null,t:Math.ceil(s.t),
    mg:m&&{k:m.k,go:m.go,t:Math.ceil(m.t),time:m.time,p:m.p,stars:m.stars,balls:m.balls},
    list:s.players.map(p=>({id:p.id,name:p.name,char:p.char,...s.p[p.id]}))}},
  controls(v){const k=v.mg?.k;return v.mg?{joy:k==='stars'||k==='dodge',a:k==='mash'||k==='stop'?'A':''}:{a:v.turn===SM.me&&v.phase==='roll'?'Dado':''}},
  render(v,g,W,H){
    const[bg,path]=THEMES[v.theme];fill(g,bg,0,0,W,H);
    const hud=v.list.map(p=>`<span class="chip ${p.id===v.turn&&!v.mg?'on':''}">${esc(p.name)} ${p.stars}⭐</span>`).join('');SM.html('#hud',hud);
    const bottom=document.body.classList.contains('touch')?170:30,top=110,ah=H-top-bottom;
    if(v.mg){const m=v.mg,S=Math.min(W-20,ah),ox=(W-S)/2,oy=top+(ah-S)/2;
      $('#top').textContent=`${MG[m.k][0]} · ${m.go?m.t+'s':'¡Prepárate! '+m.t}`;
      fill(g,'#0006',ox,oy,S,S);text(g,MG[m.k][1],W/2,oy+14,Math.min(14,W/28));
      if(m.k==='mash'||m.k==='stop'){v.list.forEach((p,i)=>{const y=oy+60+i*(S-80)/4;drawChar(g,p.char,ox+25,y,40);
          if(m.k==='mash'){fill(g,'#b6f23c',ox+55,y-10,Math.min(S-110,m.p[p.id].score*(S-110)/70),20);text(g,m.p[p.id].score,ox+S-28,y,18)}
          else{const w=S-110;fill(g,'#fff3',ox+55,y-8,w,16);fill(g,'#57c75e',ox+55+w/2-6,y-12,12,24);const q=m.p[p.id];fill(g,'#ffd23c',ox+55+w/2+(q.done?q.x:Math.sin(m.time*4))*w/2-3,y-14,6,28);if(q.done)text(g,q.score,ox+S-28,y,18)}})}
      else{for(const st of m.k==='stars'?m.stars:[])text(g,'⭐',ox+st.x*S,oy+st.y*S,22);
        for(const b of m.balls)circle(g,'#ff5a4a',ox+b.x*S,oy+b.y*S,S*.022);
        for(const p of v.list){const q=m.p[p.id];if(q.out)continue;drawChar(g,p.char,ox+q.x*S,oy+q.y*S,S*.1);text(g,p.id===SM.me?'TÚ':p.name,ox+q.x*S,oy+q.y*S-S*.065,11)}}
      return}
    const who=v.list.find(p=>p.id===v.turn);
    $('#top').textContent=v.phase==='show'?v.msg:v.phase==='move'?`🎲 ${v.die}`:`Turno de ${who?.name}${v.turn===SM.me?' (¡tira el dado!)':''}`;
    const n=v.board.length,cols=W>H?12:6,rows=Math.ceil(n/cols),cw=Math.min(90,(W-16)/cols),ch=Math.min(90,ah/rows),ox=(W-cw*cols)/2;
    const xy=i=>{const r=Math.floor(i/cols),c=i%cols;return[ox+(r%2?cols-1-c:c)*cw+cw/2,top+(rows-1-r)*ch+ch/2]};
    g.strokeStyle=path;g.lineWidth=10;g.beginPath();v.board.forEach((_,i)=>i?g.lineTo(...xy(i)):g.moveTo(...xy(i)));g.stroke();
    const r=Math.min(cw,ch)*.36;
    v.board.forEach((c,i)=>{const[x,y]=xy(i);circle(g,COLORS[c.t],x,y,r);
      const ic={plus:'+3',minus:'-3',dado:'🎲',swap:'⇄',warp:'🌀',goal:'🏁'}[c.t];if(ic)text(g,ic,x,y,r*.8);
      if(c.star)text(g,c.star<0?'☠️':c.star>1?'🌟':'⭐',x+r*.6,y-r*.6,r*.9)});
    v.list.forEach((p,k)=>{const[x,y]=xy(p.pos);drawChar(g,p.char,x+(k%2?.4:-.4)*r,y+(k>1?.4:-.4)*r,r*1.8)});
  }
});
})();
