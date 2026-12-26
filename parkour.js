'use strict';
(()=>{
/* Plataformas [x, y, ancho]. Salto: ~2.4 bloques de alto, ~5 de largo. Huecos <=3, subidas <=2 */
const LEVELS={
 fabrica:{bg:['#2a2f3a','#77808f'],steps:[[0,0,9],[3,0,6],[3,-1,7],[2,0,8],[3,1,5],[3,0,9],[2,-2,4],[3,0,8],[3,2,6],[2,0,10],[3,-1,5],[3,0,9],[2,1,6]]},
 volcan:{bg:['#3a1712','#a0522d'],steps:[[0,0,8],[3,-1,4],[3,-1,4],[3,0,7],[3,1,3],[3,1,5],[3,-2,4],[3,0,6],[3,0,3],[3,2,8],[3,-1,4],[3,-1,5],[3,1,7],[3,0,4]]},
 cielo:{bg:['#6db7ee','#fff'],steps:[[0,0,7],[3,-2,3],[3,0,3],[3,2,5],[3,-1,3],[3,-2,6],[3,1,3],[3,1,3],[3,0,7],[3,-2,3],[3,2,3],[3,0,6],[3,-1,3],[3,1,3],[3,0,8]]}
};
const KIND=['spikes','laser','drop','rock','wind'],ICON={spikes:'🔺',laser:'⚡',drop:'🕳️',rock:'🪨',wind:'💨'};
function build(name){
  const L=LEVELS[name],plats=[],traps=[];let x=0,y=12;
  L.steps.forEach(([gap,dy,w],i)=>{x+=gap;y+=dy;const p={x,y,w,cp:i>0&&i%3===0};plats.push(p);x+=w;
    if(i>0&&i<L.steps.length-1){const k=KIND[(i-1)%5];traps.push({k,p:plats.length-1,x:p.x+(k==='drop'||k==='wind'?0:Math.floor(w/2)),y:p.y,w:k==='drop'||k==='wind'?w:Math.min(2,w-1),on:0,cd:0})}});
  const last=plats.at(-1);
  return{plats,traps,finish:last.x+last.w-2,len:last.x+last.w,bg:L.bg};
}
const WARN=.55,DUR={spikes:1.2,laser:.9,drop:1.8,rock:1,wind:1.8},CD=4;
const active=t=>t.on>0&&t.on<=DUR[t.k];
function spawn(s,q){const p=s.L.plats[q.cp];q.x=p.x+1;q.y=p.y-1;q.vx=q.vy=0;q.inv=1.5}
function die(s,q){q.lives--;s.msg=`${q.name} murió`;s.msgT=2;if(q.lives<=0){q.out=true}else spawn(s,q)}
function fire(s,i){const t=s.L.traps[i];if(t&&t.cd<=0){t.on=DUR[t.k]+WARN;t.cd=CD+DUR[t.k]}}
function ground(s,x,y){return s.L.plats.findIndex((p,i)=>x+.3>p.x&&x-.3<p.x+p.w&&y>=p.y&&y<p.y+.8&&!s.L.traps.some(t=>t.p===i&&t.k==='drop'&&active(t)))}
function finishCheck(s){
  const r=s.players.filter(p=>p.id!==s.trapper).map(p=>s.p[p.id]);
  if(r.every(q=>q.out||q.done)||s.t<=0){
    const w=r.filter(q=>q.done).sort((a,b)=>a.done-b.done),tn=s.players.find(p=>p.id===s.trapper).name;
    s.over={title:w.length?`¡Llegó ${w[0].name}!`:`¡Ganó el tramposo ${tn}!`,lines:r.map(q=>`${q.name}: ${q.done?'meta en '+q.done.toFixed(1)+'s':q.out?'sin vidas':'no llegó'}`)};
  }
}
SM.register('parkour',{name:'Trap Parkour',icon:'🪤',desc:'Un jugador es el tramposo en la sala de vigilancia: toca las trampas (o los botones) para activarlas. El resto hace parkour.',min:2,
  cfg:[{k:'map',label:'Mapa',def:'fabrica',o:[['fabrica','Fábrica'],['volcan','Volcán'],['cielo','Cielo']]},
    {k:'lives',label:'Vidas',def:3,o:[[1,'1'],[3,'3'],[5,'5'],[99,'Infinitas']]},
    {k:'time',label:'Tiempo',def:180,o:[[120,'2 min'],[180,'3 min'],[300,'5 min']]},
    {k:'who',label:'Tramposo',def:'random',o:[['random','Al azar'],['host','El creador'],['bot','Un bot']]}],
  init(players,cfg){
    const L=build(cfg.map),b=players.find(p=>p.bot);
    const trapper=cfg.who==='host'?'p0':cfg.who==='bot'&&b?b.id:pick(players).id;
    const s={players,L,trapper,p:{},t:+cfg.time,time:0,msg:'',msgT:0,botT:0};
    players.filter(p=>p.id!==trapper).forEach(p=>{const q=s.p[p.id]={name:p.name,lives:+cfg.lives,cp:0,out:false,done:0,ground:false,coy:0};spawn(s,q)});
    return s;
  },
  act(s,id,d){if(id===s.trapper&&d.k==='trap')fire(s,d.i)},
  tick(s,dt,inp){
    s.t-=dt;s.time+=dt;s.msgT-=dt;
    for(const t of s.L.traps){t.on-=dt;t.cd-=dt}
    for(const[id,q]of Object.entries(s.p)){
      if(q.out||q.done)continue;const i=inp[id]||{x:0};q.inv-=dt;q.coy-=dt;
      q.vx=i.x*7;
      for(const t of s.L.traps)if(t.k==='wind'&&active(t)&&q.x>t.x&&q.x<t.x+t.w&&q.y>t.y-4&&q.y<=t.y+.1)q.vx-=5.5;
      if((i.aP)&&q.coy>0){q.vy=-12;q.coy=0}
      if(!i.a&&q.vy<-5)q.vy=-5;
      q.vy=Math.min(18,q.vy+30*dt);
      const oy=q.y;q.x=Math.max(.4,q.x+q.vx*dt);q.y+=q.vy*dt;
      for(const[k,p]of s.L.plats.entries()){
        if(s.L.traps.some(t=>t.p===k&&t.k==='drop'&&active(t)))continue;
        if(q.x+.3>p.x&&q.x-.3<p.x+p.w){
          if(q.vy>=0&&oy<=p.y+.05&&q.y>=p.y){q.y=p.y;q.vy=0;q.coy=.1;if(p.cp&&k>q.cp)q.cp=k}
          else if(q.y>p.y+.05&&q.y-.9<p.y+.8){const left=q.x<p.x+p.w/2;q.x=left?p.x-.3:p.x+p.w+.3}
        }
      }
      if(q.y>30){die(s,q);continue}
      if(q.inv<=0)for(const t of s.L.traps){if(!active(t))continue;const inx=q.x>t.x&&q.x<t.x+t.w;
        if(inx&&((t.k==='spikes'&&q.y>t.y-.6&&q.y<=t.y+.1)||(t.k==='laser'&&q.y>t.y-5&&q.y<=t.y+.1)||(t.k==='rock'&&q.y>t.y-2.5&&q.y<=t.y+.1))){die(s,q);break}}
      if(q.x>=s.L.finish&&!q.out){q.done=s.time;s.msg=q.name+' llegó a la meta';s.msgT=3}
    }
    finishCheck(s);
  },
  bot(s,id){
    if(id===s.trapper){s.botT-=1/60;if(s.botT<=0){s.botT=.6;
      for(const[i,t]of s.L.traps.entries())if(t.cd<=0&&Object.values(s.p).some(q=>!q.out&&!q.done&&t.x-q.x>0&&t.x-q.x<4)&&Math.random()<.35){fire(s,i);break}}return{}}
    const q=s.p[id];if(!q||q.out||q.done)return{};
    const g=ground(s,q.x,q.y+.01),cur=s.L.plats[g];
    for(const t of s.L.traps)if(t.on>0&&t.k!=='wind'&&q.coy>0){const d=t.x-q.x;if(d>.2&&d<2&&q.y<=t.y+.2)return{x:0};if(t.k==='drop'&&s.L.plats[t.p].x-q.x>0&&s.L.plats[t.p].x-q.x<4&&cur&&q.x>cur.x+cur.w-2)return{x:0}}
    let jump=false;if(cur){const edge=cur.x+cur.w-q.x;if(edge<.45)jump=true}
    return{x:1,a:true,aP:jump};
  },
  view(s,id){return{bg:s.L.bg,plats:s.L.plats,traps:s.L.traps,finish:s.L.finish,len:s.L.len,trapper:s.trapper,t:Math.ceil(s.t),msg:s.msgT>0?s.msg:'',
    list:s.players.filter(p=>s.p[p.id]).map(p=>{const q=s.p[p.id];return{id:p.id,name:p.name,char:p.char,x:q.x,y:q.y,lives:q.lives,out:q.out,done:q.done,inv:q.inv}})}},
  controls(v){return v.trapper===SM.me?{}:{joy:true,a:'Saltar'}},
  render(v,g,W,H,ui){
    const trap=v.trapper===SM.me,live=v.list.filter(q=>!q.out&&!q.done);
    let f=v.list.find(q=>q.id===SM.me&&!q.out&&!q.done);
    if(!f){f=live.find(q=>q.id===ui.watch)||[...live].sort((a,b)=>b.x-a.x)[0]||v.list[0]}
    const T=trap?Math.max(14,Math.min(W/26,H/22)):Math.max(20,Math.min(W/16,H/17));
    const tx=Math.max(W/T/2-1,f.x+(trap?6:3)),ty=Math.min(16,f.y);
    ui.x=ui.x===undefined?tx:ui.x+(tx-ui.x)*.15;ui.y=ui.y===undefined?ty:ui.y+(ty-ui.y)*.1;
    fill(g,v.bg[0],0,0,W,H);const ox=W/2-ui.x*T,oy=H*.55-ui.y*T;g.save();g.translate(ox,oy);
    for(const[i,p]of v.plats.entries()){const gone=v.traps.some(t=>t.p===i&&t.k==='drop'&&active(t));g.globalAlpha=gone?.15:1;
      fill(g,v.bg[1],p.x*T,p.y*T,p.w*T,T*.8);fill(g,'#0004',p.x*T,p.y*T+T*.55,p.w*T,T*.25);g.globalAlpha=1;if(p.cp)text(g,'🚩',(p.x+1)*T,(p.y-.5)*T,T)}
    text(g,'🏁',v.finish*T,(v.plats.at(-1).y-1)*T,T*1.6);
    for(const t of v.traps){const x=t.x*T,y=t.y*T,w=t.w*T,warn=t.on>DUR[t.k],on=active(t);
      if(warn){g.globalAlpha=.4+.4*Math.sin(performance.now()/50);fill(g,'#ffd23c',x,y-6,w,6);g.globalAlpha=1;text(g,'⚠️',x+w/2,y-T,T*.8)}
      if(on){if(t.k==='spikes')for(let a=0;a<w;a+=T/2){g.fillStyle='#ddd';g.beginPath();g.moveTo(x+a,y);g.lineTo(x+a+T/4,y-T*.7);g.lineTo(x+a+T/2,y);g.fill()}
        if(t.k==='laser')fill(g,'#ff2a6dcc',x,y-5*T,w,5*T);
        if(t.k==='rock'){const k=clamp((DUR.rock-t.on)*4,0,1);circle(g,'#665',x+w/2,y-6*T+k*5*T,T);if(k===1)fill(g,'#66553388',x,y-2.5*T,w,2.5*T)}
        if(t.k==='wind')for(let k=0;k<4;k++)text(g,'💨',x+w-((performance.now()/5+k*w/4)%w),y-1-k*T*.7,T*.6)}
      if(trap){g.globalAlpha=t.cd>0?.3:1;circle(g,'#000a',x+w/2,y+T*1.9,T*.85);text(g,ICON[t.k],x+w/2,y+T*1.9,T*.95);g.globalAlpha=1}
    }
    for(const q of v.list){if(q.out)continue;g.globalAlpha=q.inv>0?.5:1;drawChar(g,q.char,q.x*T,(q.y-.65)*T,T*1.35);g.globalAlpha=1;text(g,q.id===SM.me?'TÚ':q.name,q.x*T,(q.y-1.7)*T,11)}
    g.restore();
    const me=v.list.find(q=>q.id===SM.me);
    $('#top').textContent=`⏱ ${v.t}s · ${trap?'📹 Eres el tramposo':me?'❤ '+(me.lives>90?'∞':me.lives)+(me.out?' · sin vidas':me.done?' · ¡meta!':''):''}`;
    if(v.msg)text(g,v.msg,W/2,100,15,'#ffd84d');
    fill(g,'#0008',20,70,W-40,6);for(const q of v.list)circle(g,q.id===SM.me?'#b6f23c':'#fff',20+(W-40)*clamp(q.x/v.len,0,1),73,5);
    if(trap){fill(g,'#00ff5508',0,0,W,H);for(let y=0;y<H;y+=4)fill(g,'#0001',0,y,W,1)}
    SM.html('#hud',trap?`<div style="position:fixed;bottom:12px;left:8px;right:8px;display:flex;gap:6px;justify-content:center;flex-wrap:wrap">${live.map(q=>`<button data-w="${q.id}">👁 ${esc(q.name)}</button>`).join('')}</div>`:'');
    $('#hud').onpointerdown=e=>{const b=e.target.closest('button');if(b)ui.watch=b.dataset.w};
    $('#cv').onpointerdown=e=>{if(SM.mode!=='parkour'||!trap)return;const mx=(e.clientX-ox)/T,my=(e.clientY-oy)/T;
      const i=v.traps.findIndex(t=>Math.abs(mx-(t.x+t.w/2))<1.4&&Math.abs(my-(t.y+1.9))<1.4);if(i>=0)SM.act({k:'trap',i})};
  }
});
})();
