/* The plywood extender beside its state chart, with one Play button. ext.py writes the parts. Lengths in mm. */
window.EXTENDER=(box,M,wood,kind='switch')=>{
const S=STUDIO3D,d=M.dim,K=M.k,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),I=[1,0,0,0,1,0,0,0,1];
const el=(t,a={},...c)=>{const e=document.createElement(t);for(const k in a)e.setAttribute(k,a[k]);e.append(...c);return e};
const text=(e,t)=>{if(e.textContent!==t)e.textContent=t};
const V=kinds[kind];M={...M,wood,parts:M.parts.filter(p=>(!p.only||p.only.includes(kind))&&!(p.hide||[]).includes(kind)).map(p=>({...p}))};
const cv=el('canvas',{role:'img','aria-label':V.alt}),view=el('div',{class:'bl-view ex-view'+(V.cam?.[3]>250?' tall':'')},cv),eng=S.core(cv,M);if(!eng){box.append(el('p',{},'This figure needs WebGL 2, which this browser does not provide.'));return false}
const tags=V.tags.map(t=>{const e=el('span',{class:'mc-tag'},t.t),l=el('i',{class:'mc-lead'});view.append(l,e);return{...t,e,l}}),body=M.parts.find(p=>p.name==='sw'),dark=body?.f,GOLD=[.79,.52,.06,.3,.3,.6];
const num=p=>p.g.startsWith('seg')?+p.g[3]:-1;
// x1 and x2 are the travels of the two stages, e is how far the cord is wound in
// more: a is the tilt of the whole frame, u the plunger lift from 0 to 1, up whether it is rising, ph the turn of the ratchet wheel within a tooth, e the echo phase
function pose(x1,x2,{a=0,u=0,up=0,ph=0,wind=(x1+x2)/d.RS,e=0}={}){const mr=[],mp=[],RA=S.spin([0,0,1],a),PV=[d.PV[0]*K,d.PV[1]*K,0],about=(R,c,r,q)=>[S.mul(R,r),S.app(R,q.map((v,i)=>v-c[i])).map((v,i)=>v+c[i])],gap=d.PX+x1+x2,c1=d.F1+x1,tab=d.F2+x1+x2+d.TAB,
 seg=[[d.SP[0],d.P0[0],d.P0[1]+d.RP],[c1+d.P1[0],d.P0[0],d.P0[1]-d.RP],[c1+d.P1[0],c1+d.P2[0],d.P1[1]-d.RP],[tab,c1+d.P2[0],d.P2[1]-d.RP]],
 dx=x1+d.F1+d.CORN-d.XR,press=cl(4.39-Math.max(0,-dx),0,3.4),an=Math.asin(cl((press-7.1)/d.LL,-1,1));
 for(const p of M.parts){let r=p.at.slice(0,9),q=p.at.slice(9);const n=num(p);
  if(n>=0){const[a,b,y]=seg[n],l=b-a;r=r.map((v,i)=>i<3?v*l:v);q=[(a+l/2)*K,y*K,23*K]}
  else if(p.g==='s1')q[0]+=x1*K;else if(p.g==='s2')q[0]+=(x1+x2)*K;
  else if(p.g==='spool'){const R=S.spin([0,0,1],wind),c=[d.SP[0]*K,d.SP[1]*K,0],v=S.app(R,q.map((u,i)=>u-c[i]));r=S.mul(R,r);q=v.map((u,i)=>u+c[i])}
  else if(p.g==='blade'){const t=-an,R=S.spin([0,0,1],t),c=[(d.XR+d.hx)*K,(d.YR-7.1)*K,13*K],m=p.c||[0,0,0];r=S.mul(R,r);const o=[q[0]-d.XR*K,q[1]-d.YR*K,q[2]-13*K],v=S.app(R,o);q=v.map((u,i)=>u+c[i])}
  else if(p.g==='roll'){q[0]+=(d.hx+d.LL*Math.cos(an))*K;q[1]-=press*K}
  else if(p.g==='plun')q[1]+=u*d.GAP*K;
  else if(p.g==='dp'){const c=[q[0],q[1],q[2]];[r]=about(S.spin([0,0,1],up?0:lut(d.TILT.down,u)*DEG),c,r,q);q[1]+=u*d.GAP*K}
  else if(p.g==='hp')r=S.mul(S.spin([0,0,1],lut(d.TILT.hold,ph)*DEG),r);
  else if(p.g==='beam'){const A=d.SX+2.8;r=r.map((v,i)=>i<3?v*(gap-A):v);q=[(A+(gap-A)/2)*K,d.SY*K,d.SZ*K]}
  else if(p.g.startsWith('ring')){const A=d.SX+15,L=gap-A,f=e*2-.07*+p.g[4],w=Math.max(0,f<1?f:2-f),z=f<=0||f>=2?0:7+.1*L*(f<1?w:2-w);r=r.map((v,i)=>i<3?v*.8:v*z);q=[(A+L*w)*K,d.SY*K,(d.SZ+(f<1?-9:9)*(1-w))*K]}
  if(a&&p.g!=='stand')[r,q]=about(RA,PV,r,q);
  mr.push(r);mp.push(q)}
 return{mr,mp,on:press>=2.89,RA,PV}}
const DEG=Math.PI/180,lut=lut20;
function draw(x){const{x1,x2}=x;const w=view.clientWidth,h=view.clientHeight,k=Math.min(2,devicePixelRatio||1);if(!w||!h)return;const[cx,cy,sw,sh]=V.cam||[32,0,520,196],C=[cx*K,cy*K,10*K],s=Math.min(w/(sw*K),h/(sh*K)),T=S.spin([0,1,0],-.2),R=S.mul(S.spin([1,0,0],.13),T);
 const q=pose(x1,x2,x);if(body)body.f=q.on?GOLD:dark;
 const at=(p,fix)=>{const c=p.map(a=>a*K),v=(fix||!x.a?c:S.app(q.RA,c.map((a,i)=>a-q.PV[i])).map((a,i)=>a+q.PV[i])).map((a,i)=>a-C[i]);return[w/2+s*(R[0]*v[0]+R[3]*v[1]+R[6]*v[2]),h/2-s*(R[1]*v[0]+R[4]*v[1]+R[7]*v[2])]};
 for(const g of tags){const no=g.big&&w<480;g.e.hidden=g.l.hidden=no;if(no)continue;const a=at(g.at(x1,x2,x,d),g.fix),b=at(g.p(x1,x2,x,d),g.fix),W=g.e.offsetWidth/2+3;b[0]=Math.max(W,Math.min(w-W,b[0]));const L=Math.hypot(b[0]-a[0],b[1]-a[1]);g.e.style.left=b[0]+'px';g.e.style.top=b[1]+'px';g.l.style.cssText=`left:${a[0]}px;top:${a[1]}px;width:${L}px;transform:rotate(${Math.atan2(b[1]-a[1],b[0]-a[0])}rad)`}
 eng.draw({w,h,k,p:q,R,C,K:[s*2/w,s*2/h],line:1.15,reach:330,shadow:{T,Y:(V.floor??-84)*K-C[1],low:.13,cy:0}})}
// the state chart: one box for each state, one label for each transition
const st=V.states.map(([n,a])=>{const t=el('b');return{t,e:el('div',{class:'ex-s'},el('div',{class:'ex-h'},el('span',{},n),t),el('p',{},a))}}),tr=V.trans.map(t=>{const[a,b]=[].concat(t),p=el('span',{},a),k=b&&el('span',{},b);return{p,k,e:el('div',{class:'ex-t'+(b?' two':'')},...(b?[p,k,el('i')]:[p]))}});
const chart=el('div',{class:'ex-c'+(V.states.length>3?' four':''),role:'group','aria-label':'State chart'});st.forEach((s,i)=>{chart.append(s.e);if(tr[i])chart.append(tr[i].e)});
const read=el('b'),out=el('b'),res=el('p',{class:'bl-res',role:'status'}),row=el('div',{class:'ex-r'},el('span',{},V.reads,read),el('span',{},V.drives||'Motor 1',out));
const tm=V.time(d);
function show(t){const x=tm.at(t),i=x.state;draw(x);st.forEach((s,j)=>{s.e.className='ex-s'+(j===i?' on':'');text(s.t,j===i&&t>0&&!x.quick?x.since.toFixed(1)+' s':'')});tr.forEach((e,j)=>{e.p.className=j===i-1&&x.since<.7&&!x.back?'hit':'';if(e.k)e.k.className=j===i&&x.back&&x.since<.7?'hit':''});text(read,x.read);text(out,x.out);text(res,x.say)}
const ICON={p:'M7 4l13 8-13 8z',s:'M6 4h4v16H6zM14 4h4v16h-4z'},btn=el('button',{type:'button',class:'bl-play'}),label=(i,t)=>btn.innerHTML=`<svg viewBox="0 0 24 24" width="20" aria-hidden="true"><path fill="currentColor" d="${ICON[i]}"/></svg>${t}`;
let t=0,go=false,was=0,raf=0;const wake=()=>{if(!raf)raf=requestAnimationFrame(tick)},tick=n=>{raf=0;if(go){t+=was?Math.min(.05,(n-was)/1000):0;was=n;if(t>=tm.end){t=tm.end;go=false;label('p','Play again')}}show(t);if(go)wake()};
btn.onclick=()=>{if(go){go=false;label('p','Play')}else{if(t>=tm.end)t=0;go=true;was=0;label('s','Pause')}wake()};label('p','Play');
box.append(btn,view,row,chart,res);const ro=new ResizeObserver(wake);ro.observe(view);eng.wood.ready?.then(wake);
return{set(x){go=false;t=x*tm.end;show(t)},ready:eng.wood.ready,pose,stop(){cancelAnimationFrame(raf);ro.disconnect();eng.gl.getExtension('WEBGL_lose_context')?.loseContext()}}};
const SPEED=75,COAST=8;
// stage 2 slides first because its guides carry less weight. The motor stops at the travel stop, then the arm coasts
// pre: states before EXTEND as [seconds, extra pose at 0 to 1]. All motor versions share this timeline
const motor=(d,{stop,read,say,pre=[],extra=()=>({})})=>{const t0=.8+pre.reduce((s,p)=>s+p[0],0),tt=t0+stop/SPEED,tc=2*COAST/SPEED,n=pre.length,starts=[0,...pre.map((_,i)=>.8+pre.slice(0,i).reduce((s,p)=>s+p[0],0)),t0,tt];
 return{end:tt+1.8,at(t){const run=t<t0?0:t<tt?SPEED*(t-t0):stop+COAST*(1-(1-Math.min(1,(t-tt)/tc))**2);let i=0;starts.forEach((s,j)=>{if(t>=s)i=j});const x={x1:Math.max(0,run-d.T2),x2:Math.min(d.T2,run),state:i,since:t-starts[i],out:i===n+1?'forward 200':'stopped',say:say[i]};Object.assign(x,extra(t,x));x.read=read(x,run);return x}}};
const SWT=[{t:'Flag',at:x=>[-167+x,-27,16],p:x=>[-183+x*.62,-52,16]},{t:'Limit switch',at:()=>[-84,-52,18],p:()=>[-38,-62,6]}],M3=[['WAIT','Motor 1 stopped'],['EXTEND','Motor 1 forward 200'],['HOLD','Motor 1 stopped']],WIND='The motor winds the cord, and both stages extend.';
const range=(lo,t,at)=>[{t:'Target',at:(a,b,x,d)=>[d.PX+a+b+6,10,36],p:(a,b,x,d)=>[d.PX+a+b-2,64,36]},{t,at,p:()=>[46,-78,10]}];
const kinds={
switch:{alt:'A motor winds one cord. The second plywood stage slides out, then the first. A flag on the first stage opens a limit switch circuit and the motor stops.',tags:SWT,states:M3,trans:['track closed','switch 4 open'],reads:'readButton(4)',
 time:d=>motor(d,{stop:d.T2+d.TRIP,read:x=>x.state===2?'0':'1',say:['',WIND,'The flag presses the switch, and the motor stops. The flag slides past the roller, so the extra travel does no damage.']})},
encoder:{alt:'A motor winds one cord and both plywood stages slide out. An encoder on the spool shaft counts to 72 and the motor stops.',cam:[32,12,520,204],
 tags:[{t:'Encoder',at:()=>[-183,70,61],p:()=>[-130,104,61]}],states:M3,trans:['track closed','encoder ≥ 72'],reads:'encoderCount()',
 time:d=>motor(d,{stop:72/24*2*Math.PI*d.RS,read:(x,run)=>''+Math.floor(run/(2*Math.PI*d.RS)*24+1e-6),say:['',WIND,'The count reaches 72, and the motor stops. The arm coasts, so the count ends a little higher.']})},
pot:{alt:'A motor tilts the plywood arm until the potentiometer on its pivot reads 385. Then a second motor extends both stages until a limit switch opens.',cam:[24,8,570,384],floor:-150,
 tags:[{t:'Potentiometer',fix:1,at:()=>[-142,-62,67],p:()=>[-62,-112,67]},{t:'Limit switch',at:()=>[-84,-52,18],p:()=>[-14,-66,6]}],drives:'Motors',
 states:[['WAIT','Motors stopped'],['RAISE','Motor 2 forward 150'],['EXTEND','Motor 1 forward 200'],['HOLD','Motors stopped']],trans:['track closed','pot ≥ 385','switch 4 open'],reads:'readPOT()',
 time:d=>{const T=1.9;return motor(d,{stop:d.T2+d.TRIP,pre:[[T]],read:x=>''+Math.round(300+x.a*180/Math.PI*1023/300),extra:(t,x)=>({a:25*Math.PI/180*Math.max(0,Math.min(1,(t-.8)/T)),out:['stopped','2 forward 150','1 forward 200','stopped'][x.state]}),say:['','The arm turns the potentiometer shaft, and the reading rises with the angle.','The reading reaches 385, a tilt of 25°. Motor 2 stops, and the arm extends.','The flag presses the switch, and the arm holds its angle and length.']})}},
ultrasonic:{alt:'A motor winds one cord and both plywood stages slide out. An ultrasonic sensor on the frame measures the distance to a plate on the tip, and the motor stops at 26 cm.',cam:[40,-4,520,196],
 tags:range(0,'Ultrasonic sensor',()=>[10,-72,10]),states:M3,trans:['track closed','ultrasonic ≥ 26 cm'],reads:'readUltrasonic()',
 time:d=>{const z=d.PX-d.SX-7.6;return motor(d,{stop:260-z,read:(x,run)=>Math.floor((z+run)/10+1e-6)+' cm',extra:t=>({e:t*.9%1}),say:['',WIND,'The distance reaches 26 cm, and the motor stops.']})}},
lidar:{alt:'A motor winds one cord and both plywood stages slide out. A LIDAR sensor on the frame measures the distance to a plate on the tip, and the motor stops at 270 mm.',cam:[40,-4,520,196],
 tags:range(0,'LIDAR sensor',()=>[7,-62,10]),states:M3,trans:['track closed','lidar ≥ 270 mm'],reads:'readLIDAR()',
 time:d=>{const z=d.PX-d.SX-2.8;return motor(d,{stop:270-z,read:(x,run)=>Math.floor(z+run+1e-6)+' mm',say:['',WIND,'The distance reaches 270 mm, and the motor stops. The arm coasts a few millimeters farther.']})}},
solenoid:{alt:'A solenoid pulls a pawl that turns a toothed spool one tooth at a time. Each pull winds the cord and extends the plywood stages until a flag opens a limit switch.',cam:[24,50,560,306],drives:'DO1',
 tags:[{t:'Solenoid',at:()=>[-158,150,33],p:()=>[-92,160,33]},{t:'Plunger stop',at:(a,b,x,d)=>[d.XS+12,86,33],p:()=>[-84,122,33]},{t:'Holding pawl',big:1,at:()=>[-204,86,36],p:()=>[-236,50,36]},...SWT],
 states:[['WAIT','DO1 off'],['PULL','DO1 on'],['RELEASE','DO1 off'],['HOLD','DO1 off']],trans:['track closed',['after 0.2 s','after 0.2 s'],'switch 4 open'],reads:'readButton(4)',
 time(d){const t0=.8,c=.4,half=.2,step=d.PA*Math.PI/180,mm=step*d.RS,n=Math.ceil((d.T2+d.TRIP)/mm),tt=t0+n*c;return{end:tt+1.8,at(t){
  let k=0,f=0,s=0,since=t,u=0,ph=0,up=0;if(t>=tt){k=n;s=3;since=t-tt}else if(t>=t0){k=Math.floor((t-t0)/c+1e-9);f=t-t0-k*c;if(f<half){s=1;since=f;up=1;u=Math.min(1,f/.12);u*=u;ph=Math.min(1,lut20(d.TILT.turn,u)/d.PA)}else{s=2;since=f-half;u=1-Math.min(1,(since/.14)**2);ph=1}}
  const wind=(k+ph)*step,run=wind*d.RS,x1=Math.max(0,run-d.T2);return{x1,x2:Math.min(d.T2,run),wind,u,up,ph:ph===1?0:ph,state:s,since,quick:s===1||s===2,back:s===1&&k>0,read:x1>=d.TRIP?'0':'1',out:s===1?'on':'off',say:['','Each pull turns the spool one tooth. The holding pawl keeps it there while the plunger drops.','','The flag presses the switch, and the pulls stop. The holding pawl keeps the arm extended.'][s===2?1:s]}}}}}};
const lut20=(a,u)=>{const i=Math.min(a.length-2,Math.floor(u*(a.length-1))),f=u*(a.length-1)-i;return a[i]+(a[i+1]-a[i])*f};
