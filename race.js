'use strict';
(()=>{
const TRACKS={
 ovalo:{n:'Óvalo Sabroso',bg:'#3c7a35',w:240,p:[[400,300],[1500,250],[2100,600],[1900,1150],[1100,1250],[350,1100],[150,700]]},
 montana:{n:'Montaña (técnica)',bg:'#6b5b45',w:190,p:[[300,300],[1100,200],[1400,600],[1900,300],[2400,700],[2000,1100],[2300,1600],[1500,1750],[1200,1200],[700,1650],[200,1300],[500,800]]},
 costa:{n:'Costa',bg:'#c9a95c',w:220,p:[[300,500],[900,200],[1700,450],[2600,250],[2900,900],[2300,1200],[2700,1700],[1800,1900],[1300,1400],[600,1700],[200,1100]]}
};
function spline(p){const out=[],n=p.length;for(let i=0;i<n;i++){const[a,b,c,d]=[p[(i-1+n)%n],p[i],p[(i+1)%n],p[(i+2)%n]];
  for(let k=0;k<12;k++){const t=k/12,f=j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t);out.push([f(0),f(1)])}}return out}
const PATHS=Object.fromEntries(Object.entries(TRACKS).map(([k,t])=>[k,spline(t.p)]));
const MODES={kart:{acc:420,max:520,grip:9,turn:3},gt:{acc:330,max:640,grip:5,turn:2.5},sim:{acc:290,max:680,grip:3,turn:2.3},drift:{acc:400,max:540,grip:1.7,turn:3.2}};
const nearest=(path,x,y,from)=>{let bi=from,bd=1e9;for(let k=-15;k<=25;k++){const i=(from+k+path.length)%path.length,d=(path[i][0]-x)**2+(path[i][1]-y)**2;if(d<bd){bd=d;bi=i}}return[bi,Math.sqrt(bd)]};
const prog=(s,q)=>q.lap*s.path.length+q.i;
const rank=s=>s.players.map(p=>p.id).sort((a,b)=>{const A=s.p[a],B=s.p[b];return(!!B.done-!!A.done)||(A.done-B.done)||(!!A.out-!!B.out)||(B.out-A.out)||prog(s,B)-prog(s,A)});
function end(s){
  const r=s.sub==='drift'?s.players.map(p=>p.id).sort((a,b)=>s.p[b].score-s.p[a].score):rank(s);
  const nm=id=>s.players.find(p=>p.id===id).name;
  s.over={title:`🏆 ${nm(r[0])}`,lines:r.map((id,i)=>{const q=s.p[id];return`${i+1}. ${nm(id)}${s.sub==='drift'?' · '+Math.round(q.score)+' pts':q.done?' · '+q.done.toFixed(1)+'s':q.out?' · eliminado':''}`})};
}
SM.register('race',{name:'Race',icon:'🏎️',desc:'Kart con objetos, Gran Turismo, Simulación (desgaste y pits) o Drift. PC: W/S y A/D. Celular: joystick para girar, Gas y Freno.',min:2,
  cfg:[{k:'sub',label:'Submodo',def:'kart',o:[['kart','Kart arcade'],['gt','Gran Turismo'],['sim','Simulación'],['drift','Drift']]},
    {k:'track',label:'Pista',def:'ovalo',o:Object.entries(TRACKS).map(([k,t])=>[k,t.n])},
    {k:'laps',label:'Vueltas',def:3,o:[[1,'1'],[3,'3'],[5,'5'],[10,'10']]},
    {k:'items',label:'Objetos',def:'auto',o:[['auto','Solo en Kart'],['1','Siempre'],['0','Nunca']]},
    {k:'crash',label:'Choques entre carros',def:1,o:[[1,'Sí'],[0,'No']]},
    {k:'elim',label:'Eliminación (último cada 20s)',def:0,o:[[0,'No'],[1,'Sí']]},
    {k:'help',label:'Ayuda al que va atrás',def:0,o:[[0,'No'],[1,'Sí']]},
    {k:'bots',label:'Dificultad bots',def:.9,o:[[.75,'Fácil'],[.9,'Normal'],[1,'Difícil']]}],
  init(players,cfg){
    const path=PATHS[cfg.track],s={players,path,track:cfg.track,sub:cfg.sub,laps:+cfg.laps,items:cfg.items==='1'||cfg.items==='auto'&&cfg.sub==='kart',crash:cfg.crash==='1',elim:cfg.elim==='1',help:cfg.help==='1',skill:+cfg.bots,p:{},count:3.5,time:0,et:20,boxes:[],peels:[],firstDone:0};
    const a=Math.atan2(path[1][1]-path[0][1],path[1][0]-path[0][0]);
    players.forEach((p,i)=>{const side=(i%2?1:-1)*45,back=20+i*45;
      s.p[p.id]={x:path[0][0]-Math.cos(a)*back-Math.sin(a)*side,y:path[0][1]-Math.sin(a)*back+Math.cos(a)*side,a,vx:0,vy:0,i:path.length-2,lap:-1,done:0,out:0,item:null,boost:0,spin:0,wear:0,fuel:100,score:0,drift:0}});
    if(s.items)for(let i=20;i<path.length;i+=28)for(const off of[-55,0,55]){const n=path[(i+1)%path.length],d=Math.atan2(n[1]-path[i][1],n[0]-path[i][0]);s.boxes.push({x:path[i][0]-Math.sin(d)*off,y:path[i][1]+Math.cos(d)*off,t:0})}
    return s;
  },
  tick(s,dt,inp){
    if(s.count>0){s.count-=dt;return}
    s.time+=dt;const m=MODES[s.sub],T=TRACKS[s.track],order=rank(s);
    for(const b of s.boxes)b.t-=dt;
    for(const pl of s.players){
      const q=s.p[pl.id],i=inp[pl.id]||{x:0,y:0};if(q.out)continue;
      const gas=!q.done&&(i.a||i.y<-.35),brake=i.b||i.y>.5;
      const[ni,d]=nearest(s.path,q.x,q.y,q.i),n=s.path.length;
      if(q.i>n*.75&&ni<n*.25)q.lap++;else if(q.i<n*.25&&ni>n*.75)q.lap--;q.i=ni;
      const off=d>T.w/2;
      let f=Math.cos(q.a)*q.vx+Math.sin(q.a)*q.vy,l=-Math.sin(q.a)*q.vx+Math.cos(q.a)*q.vy;
      let max=m.max,acc=m.acc,grip=m.grip;
      if(s.help&&order.indexOf(pl.id)===order.length-1){max*=1.08;acc*=1.1}
      if(s.sub==='sim'){
        q.wear=Math.min(100,q.wear+Math.abs(l)*dt*.02+Math.abs(f)*dt*.0012);q.fuel=Math.max(0,q.fuel-(gas?dt*.7:0));
        grip*=1-q.wear/220;if(!q.fuel)max*=.35;
        if(Math.abs(((q.i+n/2)%n)-n/2)<10&&Math.abs(f)<90){q.wear=Math.max(0,q.wear-40*dt);q.fuel=Math.min(100,q.fuel+40*dt)}
      }
      if(pl.bot){max*=s.skill}
      if(q.boost>0){q.boost-=dt;max*=1.45;acc*=2}
      if(off){max*=.45;grip*=.8}
      if(q.spin>0){q.spin-=dt;q.a+=9*dt;f*=1-2*dt}
      else{
        if(gas&&f<max)f+=acc*dt;
        if(brake)f-=(f>0?650:180)*dt;f=Math.max(f,-150);
        const steer=clamp(i.x,-1,1)*m.turn*clamp(Math.abs(f)/160,0,1)*(s.sub==='sim'||s.sub==='gt'?1-Math.min(.4,Math.abs(f)/1800):1);
        q.a+=steer*dt*(f<0?-1:1);
      }
      if(f>max)f-=(f-max)*3*dt;f*=1-.25*dt;
      l*=Math.exp(-grip*(s.sub==='drift'&&brake?.35:1)*dt);
      q.vx=Math.cos(q.a)*f-Math.sin(q.a)*l;q.vy=Math.sin(q.a)*f+Math.cos(q.a)*l;
      q.x+=q.vx*dt;q.y+=q.vy*dt;q.drift=Math.abs(l);
      if(d>T.w){const c=s.path[q.i];q.x+=(c[0]-q.x)*2*dt;q.y+=(c[1]-q.y)*2*dt;q.vx*=1-2*dt;q.vy*=1-2*dt}
      if(s.sub==='drift'&&!off&&Math.abs(l)>60&&f>120&&!q.done)q.score+=Math.abs(l)*dt*.6;
      for(const b of s.boxes)if(b.t<=0&&!q.item&&Math.hypot(b.x-q.x,b.y-q.y)<34){b.t=5;q.item=pick(order[0]===pl.id?['banana','turbo']:['turbo','turbo','banana','rayo'])}
      if(i.cP&&q.item){
        if(q.item==='turbo')q.boost=1.5;
        if(q.item==='banana')s.peels.push({x:q.x-Math.cos(q.a)*55,y:q.y-Math.sin(q.a)*55});
        if(q.item==='rayo'){const k=order.indexOf(pl.id);if(k>0)s.p[order[k-1]].spin=1}
        q.item=null;
      }
      for(const b of s.peels)if(!b.used&&Math.hypot(b.x-q.x,b.y-q.y)<30){b.used=true;q.spin=.8}
      if(q.lap>=s.laps&&!q.done){q.done=s.time;s.firstDone||=s.time}
    }
    s.peels=s.peels.filter(b=>!b.used);
    if(s.crash){const a=Object.values(s.p).filter(q=>!q.out&&!q.done);for(let i=0;i<a.length;i++)for(let j=i+1;j<a.length;j++){const A=a[i],B=a[j],dx=B.x-A.x,dy=B.y-A.y,d=Math.hypot(dx,dy)||1;if(d<44){const k=(44-d)/2/d;A.x-=dx*k;A.y-=dy*k;B.x+=dx*k;B.y+=dy*k;const ex=(B.vx-A.vx)*.4,ey=(B.vy-A.vy)*.4;A.vx+=ex;A.vy+=ey;B.vx-=ex;B.vy-=ey}}}
    if(s.elim&&(s.et-=dt)<=0){s.et=20;const alive=rank(s).filter(id=>!s.p[id].out&&!s.p[id].done);if(alive.length>1)s.p[alive.at(-1)].out=s.time}
    const all=Object.values(s.p),left=all.filter(q=>!q.done&&!q.out).length;
    if(!left||(s.elim&&left<=1&&!all.some(q=>q.done))||(s.firstDone&&s.time-s.firstDone>30))end(s);
  },
  bot(s,id){
    const q=s.p[id],t=s.path[(q.i+5)%s.path.length],u=s.path[(q.i+14)%s.path.length];
    let d=Math.atan2(t[1]-q.y,t[0]-q.x)-q.a;d=Math.atan2(Math.sin(d),Math.cos(d));
    let e=Math.atan2(u[1]-t[1],u[0]-t[0])-q.a;e=Math.atan2(Math.sin(e),Math.cos(e));
    const slow=Math.abs(e)>1.2&&Math.hypot(q.vx,q.vy)>300;
    return{x:clamp(d*2.5,-1,1),a:!slow,b:slow&&s.sub!=='drift',cP:!!q.item&&Math.random()<.01};
  },
  view(s,id){const order=rank(s);return{track:s.track,sub:s.sub,laps:s.laps,count:s.count,time:s.time,peels:s.peels,boxes:s.boxes.filter(b=>b.t<=0),pos:order.indexOf(id)+1,
    list:s.players.map(p=>{const q=s.p[p.id];return{id:p.id,name:p.name,char:p.char,car:p.car,x:q.x,y:q.y,a:q.a,lap:q.lap,out:q.out,done:q.done,item:q.item,boost:q.boost,wear:q.wear,fuel:q.fuel,score:q.score,v:Math.hypot(q.vx,q.vy),drift:q.drift}})}},
  controls(v){return{joy:true,a:'Gas',b:'Freno',c:v.list.find(q=>q.id===SM.me)?.item?'Usar':''}},
  render(v,g,W,H,ui){
    const me=v.list.find(q=>q.id===SM.me),f=me.out?v.list.find(q=>!q.out)||me:me,T=TRACKS[v.track],path=PATHS[v.track],Z=Math.max(.4,Math.min(1,Math.min(W,H)/650));
    fill(g,T.bg,0,0,W,H);g.save();g.translate(W/2,H/2);g.scale(Z,Z);g.translate(-f.x,-f.y);
    const line=(w,c,dash=[])=>{g.lineWidth=w;g.strokeStyle=c;g.setLineDash(dash);g.lineJoin=g.lineCap='round';g.beginPath();path.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();g.stroke();g.setLineDash([])};
    line(T.w+24,'#d33');line(T.w+24,'#eee',[40,40]);line(T.w,'#4a4d55');line(4,'#fff6',[30,30]);
    const a=Math.atan2(path[1][1]-path[0][1],path[1][0]-path[0][0]);g.save();g.translate(...path[0]);g.rotate(a);
    for(let y=-T.w/2,k=0;y<T.w/2;y+=20,k++){fill(g,k%2?'#fff':'#000',-20,y,20,20);fill(g,k%2?'#000':'#fff',0,y,20,20)}g.restore();
    if(v.sub==='sim')text(g,'PITS (frena aquí)',path[0][0],path[0][1]-30,22);
    for(const b of v.boxes){fill(g,'#ffd23c',b.x-14,b.y-14,28,28);text(g,'?',b.x,b.y,20)}
    for(const b of v.peels)text(g,'🍌',b.x,b.y,30);
    for(const q of v.list){if(q.out)continue;const c=CARS.find(c=>c[0]===q.car)||CARS[0],big=['t800','hilux','cruiser'].includes(q.car),L=big?66:q.car==='twingo'||q.car==='spark'?46:58,w=big?34:30;
      g.save();g.translate(q.x,q.y);g.rotate(q.a);
      if(q.drift>70)for(const y of[-w/2,w/2])circle(g,'#ddd8',-L/2-8,y,10);
      if(q.boost>0)circle(g,'#ff7b00',-L/2-10,0,12);
      for(const x of[-L/3,L/3])for(const y of[-w/2-3,w/2-3])fill(g,'#111',x-8,y,16,6);
      fill(g,c[2],-L/2,-w/2,L,w);
      if(q.car==='t800'){fill(g,'#333',-L/2,-w/2,L*.55,w);fill(g,'#aaa',-L/2+4,-w/2+4,L*.45,w-8)}
      if(q.car==='hilux')fill(g,'#777',-L/2+3,-w/2+4,L*.35,w-8);
      if(['mustang','camaro','ferrari','lambo'].includes(q.car)){fill(g,'#0007',-L/2,-4,L,3);fill(g,'#0007',-L/2,2,L,3)}
      fill(g,'#123b',2,-w/2+4,12,w-8);g.restore();
      drawChar(g,q.char,q.x,q.y-4,34);text(g,q.id===SM.me?'TÚ':q.name,q.x,q.y-36,16)}
    g.restore();
    const secs=v.time.toFixed(1);
    $('#top').textContent=v.sub==='drift'?`${Math.round(me.score)} pts · Vuelta ${clamp(me.lap+1,1,v.laps)}/${v.laps}`:`P${v.pos} · Vuelta ${clamp(me.lap+1,1,v.laps)}/${v.laps} · ${secs}s`;
    if(v.count>0)text(g,Math.ceil(v.count-.5)||'¡YA!',W/2,H/3,80,'#ffd23c');
    text(g,`${Math.round(me.v*.4)} km/h`,W/2,62,18);
    if(v.sub==='sim')text(g,`Llantas ${Math.round(100-me.wear)}% · Gasolina ${Math.round(me.fuel)}%`,W/2,84,13,me.wear>60||me.fuel<30?'#ff8a80':'#fff');
    if(me.item)text(g,{turbo:'🚀 Turbo',banana:'🍌 Banano',rayo:'⚡ Rayo'}[me.item]+' (F)',W/2,108,18);
    if(me.out)text(g,'Eliminado',W/2,H/3,30);else if(me.done)text(g,'¡Meta!',W/2,H/3,40);
    const k=Math.min(110,W/4)/3000,mx=W-3000*k-8,my=100;g.strokeStyle='#fff9';g.lineWidth=3;g.beginPath();path.forEach((p,i)=>i?g.lineTo(mx+p[0]*k,my+p[1]*k):g.moveTo(mx+p[0]*k,my+p[1]*k));g.closePath();g.stroke();
    for(const q of v.list)circle(g,CARS.find(c=>c[0]===q.car)[2],mx+q.x*k,my+q.y*k,4);
  }
});
})();
