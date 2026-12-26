'use strict';
(()=>{
const COL=['r','y','g','b'],CN={r:'Rojo',y:'Amarillo',g:'Verde',b:'Azul'};
const LAB={skip:'⊘',rev:'⇄',d2:'+2',wild:'★',d4:'+4',d6:'+6',d10:'+10'};
const DRAW={d2:2,d4:4,d6:6,d10:10};
let uid=1;
function deck(chaos){
  const d=[],add=(c,v)=>d.push({id:uid++,c,v});
  for(const c of COL){add(c,'0');for(let i=0;i<2;i++){for(let n=1;n<10;n++)add(c,String(n));['skip','rev','d2'].forEach(v=>add(c,v))}}
  for(let i=0;i<4;i++){add('w','wild');add('w','d4')}
  if(chaos)for(let i=0;i<4;i++){add('w','d6');add('w','d10');add(COL[i],'d4')}
  return shuffle(d);
}
function draw(s,id,n){for(let i=0;i<n;i++){if(!s.deck.length){s.deck=deck(s.chaos)}s.hands[id].push(s.deck.pop())}}
const can=(s,c)=>s.stack?(!!DRAW[c.v]&&DRAW[c.v]>=s.last):(c.c==='w'||c.c===s.color||c.v===s.top.v);
function isLadder(cs){return cs.length>1&&cs.every(c=>c.c!=='w'&&c.c===cs[0].c&&/^\d$/.test(c.v))&&cs.slice(1).every((c,i)=>Math.abs(+c.v-+cs[i].v)===1&&(i===0||+c.v-+cs[i].v===+cs[1].v-+cs[0].v))}
const cur=s=>s.order[s.turn];
function next(s,steps=1){s.turn=((s.turn+s.dir*steps)%s.order.length+s.order.length)%s.order.length;s.t=30;s.drew=false}
function say(s,t){s.log=t}
const nm=(s,id)=>s.players.find(p=>p.id===id).name;
function play(s,id,ids,color){
  if(cur(s)!==id)return false;
  const h=s.hands[id],cs=ids.map(i=>h.find(c=>c.id===i));
  if(!cs.length||cs.some(c=>!c)||new Set(ids).size!==ids.length||!can(s,cs[0]))return false;
  if(cs.length>1&&!(s.ladder&&!s.stack&&isLadder(cs)))return false;
  const c=cs[cs.length-1];
  if(c.c==='w'&&!COL.includes(color))return false;
  s.hands[id]=h.filter(x=>!cs.includes(x));s.top=c;s.color=c.c==='w'?color:c.c;
  say(s,`${nm(s,id)} jugó ${cs.map(x=>LAB[x.v]||x.v).join(' ')}`);
  s.unoP=s.hands[id].length===1?{id,t:0}:(s.unoP?.id===id?null:s.unoP);
  if(!s.hands[id].length){finish(s,id);return true}
  if(DRAW[c.v]){s.stack+=DRAW[c.v];s.last=DRAW[c.v];
    if(!s.chaos){const v=s.order[(s.turn+s.dir+s.order.length)%s.order.length];draw(s,v,s.stack);s.stack=0;next(s,2)}else next(s)}
  else if(c.v==='skip')next(s,2);
  else if(c.v==='rev'){s.dir*=-1;next(s,s.order.length===2?2:1)}
  else next(s);
  return true;
}
function take(s,id){
  if(cur(s)!==id)return;
  if(s.stack){draw(s,id,s.stack);say(s,`${nm(s,id)} se comió ${s.stack}`);s.stack=0;next(s);return}
  if(s.drew){next(s);return}
  draw(s,id,1);s.drew=true;s.t=20;
  if(!can(s,s.hands[id].at(-1)))next(s);
}
function finish(s,w){
  s.over={title:`¡Ganó ${nm(s,w)}!`,lines:s.order.map(id=>`${nm(s,id)}: ${s.hands[id].length} cartas`)};
}
SM.register('cards',{name:'Cartas Uno',icon:'🃏',desc:'Quédate sin cartas. Caos permite apilar +2 hasta +10. Escalera deja tirar números seguidos del mismo color. El Gordo (3+ jugadores) no juega: se come cartas ajenas.',min:2,
  cfg:[{k:'chaos',label:'Modo caos (+6, +10, apilar)',def:0,o:[[0,'No'],[1,'Sí']]},
    {k:'ladder',label:'Modo escalera',def:0,o:[[0,'No'],[1,'Sí']]},
    {k:'fat',label:'Modo gordo (3+)',def:0,o:[[0,'No'],[1,'Sí, al azar']]},
    {k:'n',label:'Cartas iniciales',def:7,o:[[5,'5'],[7,'7'],[10,'10']]}],
  init(players,cfg){
    const s={players,chaos:cfg.chaos==='1',ladder:cfg.ladder==='1',hands:{},turn:0,dir:1,stack:0,last:0,t:30,log:'¡A jugar!',botT:1.2,cool:8};
    s.fat=cfg.fat==='1'&&players.length>=3?pick(players).id:null;
    s.order=players.map(p=>p.id).filter(id=>id!==s.fat);s.deck=deck(s.chaos);
    s.order.forEach(id=>{s.hands[id]=[];draw(s,id,+cfg.n)});
    let i=s.deck.findIndex(c=>/^\d$/.test(c.v));s.top=s.deck.splice(i,1)[0];s.color=s.top.c;return s;
  },
  act(s,id,d){
    if(d.k==='play'&&Array.isArray(d.ids))play(s,id,d.ids,d.color);
    else if(d.k==='draw')take(s,id);
    else if(d.k==='uno'&&s.unoP?.id===id){s.unoP=null;say(s,`${nm(s,id)}: ¡UNO!`)}
    else if(d.k==='catch'&&s.unoP&&s.unoP.id!==id&&s.unoP.t>1.5&&s.order.includes(id)){draw(s,s.unoP.id,2);say(s,`¡Pillaron a ${nm(s,s.unoP.id)}! +2`);s.unoP=null}
    else if(d.k==='eat'&&id===s.fat&&s.cool<=0&&s.hands[d.who]?.length>1){
      const h=s.hands[d.who],n=Math.min(1+rnd(2),h.length-1);for(let i=0;i<n;i++)h.splice(rnd(h.length),1);
      s.cool=15;say(s,`🍔 El gordo se comió ${n} carta(s) de ${nm(s,d.who)}`)}
  },
  tick(s,dt){
    s.t-=dt;s.cool-=dt;if(s.unoP){s.unoP.t+=dt;if(s.unoP.t>8)s.unoP=null}
    if(s.t<=0){const id=cur(s);if(!s.drew)take(s,id);if(cur(s)===id&&!s.over)next(s)}
  },
  bot(s,id,dt){
    s.bt??={};s.bt[id]=(s.bt[id]??1.3)-dt;if(s.bt[id]>0)return;s.bt[id]=1+Math.random();
    if(s.unoP?.id===id)return void this.act(s,id,{k:'uno'});
    if(id===s.fat){if(s.cool<=0&&Math.random()<.4){const low=s.order.filter(o=>s.hands[o].length>1);if(low.length)this.act(s,id,{k:'eat',who:pick(low)})}return}
    if(cur(s)!==id)return;
    const h=s.hands[id],c=h.filter(c=>can(s,c)).sort((a,b)=>(a.c==='w')-(b.c==='w'))[0];
    if(!c)return void take(s,id);
    let run=[c];
    if(s.ladder&&!s.stack&&/^\d$/.test(c.v))for(const dir of[1,-1]){const r=[c];let x;while((x=h.find(y=>y.c===c.c&&+y.v===+r.at(-1).v+dir&&/^\d$/.test(y.v))))r.push(x);if(r.length>run.length)run=r}
    const best=COL.map(k=>[k,h.filter(x=>x.c===k).length]).sort((a,b)=>b[1]-a[1])[0][0];
    play(s,id,run.map(x=>x.id),best);
  },
  view(s,id){return{hand:s.hands[id]||[],top:s.top,color:s.color,turn:cur(s),stack:s.stack,last:s.last,drew:s.drew,t:Math.ceil(s.t),log:s.log,dir:s.dir,ladder:s.ladder,
    uno:s.unoP?s.unoP.id:null,fat:s.fat,cool:Math.max(0,Math.ceil(s.cool)),list:s.players.map(p=>({id:p.id,name:p.name,n:s.hands[p.id]?.length}))}},
  render(v,g,W,H,ui){
    fill(g,'#0f3d2a',0,0,W,H);ui.sel??=[];ui.sel=ui.sel.filter(i=>v.hand.some(c=>c.id===i));
    const mine=v.turn===SM.me,fat=v.fat===SM.me;
    const card=(c,x='')=>`<button class="card ${c.c} ${x}" data-id="${c.id}">${LAB[c.v]||c.v}</button>`;
    const h=`<div class="row center">${v.list.map(p=>`<div class="chip ${v.turn===p.id?'on':''}">${esc(p.name)} ${p.id===v.fat?'🍔':'· '+p.n+'🃏'}${fat&&p.id!==v.fat?` <button data-eat="${p.id}" ${v.cool||p.n<2?'disabled':''}>${v.cool?v.cool+'s':'Comer'}</button>`:''}</div>`).join('')}</div>
    <p class="center" style="text-align:center;margin:10px">${esc(v.log)}</p>
    <div style="text-align:center">${card(v.top)}<div>Color: <b>${CN[v.color]}</b> ${v.dir>0?'↻':'↺'} · ${v.t}s ${v.stack?`· <b>acumulado +${v.stack}</b>`:''}</div>
    <h3>${fat?'Eres el Gordo 🍔':mine?'¡Tu turno!':'Espera…'}</h3></div>
    <div class="row center">${mine?`<button data-do="draw">${v.stack?'Comer +'+v.stack:v.drew?'Pasar':'Robar'}</button>`:''}${v.uno===SM.me?'<button class="on" data-do="uno">¡UNO!</button>':''}${v.uno&&v.uno!==SM.me&&!fat?'<button data-do="catch">¡Atrapar!</button>':''}${ui.sel.length?'<button class="on" data-do="play">Tirar escalera</button>':''}</div>
    ${ui.wild?`<div class="row center" style="margin:8px">Elige color: ${COL.map(c=>`<button class="card ${c}" data-color="${c}" style="height:48px"></button>`).join('')}</div>`:''}
    <div class="row center" style="margin-top:22px">${v.hand.map(c=>card(c,ui.sel.includes(c.id)?'sel':'')).join('')}</div>
    ${v.ladder?'<p class="muted" style="text-align:center">Escalera: toca las cartas en orden y luego "Tirar escalera". Toca dos veces para tirar una sola.</p>':''}`;
    const d=$('#dom');if(!SM.html(d,h))return;
    d.onclick=e=>{const b=e.target.closest('button');if(!b)return;const x=b.dataset;
      const go=(ids)=>{const c=v.hand.find(c=>c.id===ids.at(-1));if(c.c==='w')ui.wild=ids;else SM.act({k:'play',ids});ui.sel=[]};
      if(x.eat)SM.act({k:'eat',who:x.eat});
      else if(x.color){SM.act({k:'play',ids:ui.wild,color:x.color});ui.wild=null}
      else if(x.do==='play')go(ui.sel);
      else if(x.do){SM.act({k:x.do});ui.wild=null}
      else if(x.id&&b.closest('.row')){const id=+x.id,c=v.hand.find(c=>c.id===id);if(!c||v.turn!==SM.me)return;
        if(v.ladder&&/^\d$/.test(c.v)&&!v.stack){if(ui.sel.length===1&&ui.sel[0]===id)go([id]);else ui.sel=ui.sel.includes(id)?ui.sel.filter(i=>i!==id):[...ui.sel,id]}
        else go([id])}
      d._h='';};
  }
});
})();
