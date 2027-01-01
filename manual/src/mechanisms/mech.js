/* Two mechanism figures with one Play button each, drawn with studio3d.js. The motion is baked into the models by latch.py and air.py. */
window.MECH=(()=>{
const S=STUDIO3D,D=Math.PI/180;
const el=(t,a={},...c)=>{const e=document.createElement(t);for(const k in a)e.setAttribute(k,a[k]);e.append(...c);return e};
const GOLD=[.79,.52,.06,.3,.3,.6];
// one 3D picture. cam: center and size in mm, turn and tilt in radians
function view(M,wood,cam,alt){M.wood=wood;const cv=el('canvas',{role:'img','aria-label':alt}),box=el('div',{class:'bl-view'},cv),tag=cam.tag&&el('span',{class:'mc-tag'},cam.tag.t),lead=cam.tag&&el('i',{class:'mc-lead'}),eng=S.core(cv,M);if(!eng)return null;if(tag)box.append(lead,tag);const coil=M.parts.find(p=>p.name==='coil'),dark=coil&&coil.f;let last=null;
 const draw=(t,on)=>{last=[t,on];if(coil)coil.f=on?GOLD:dark;const w=box.clientWidth,h=box.clientHeight,k=Math.min(2,devicePixelRatio||1),K=M.k;if(!w||!h)return;const C=cam.c.map(v=>v*K),s=Math.min(w/(cam.w*K),h/(cam.h*K)),T=S.spin([0,1,0],cam.y),R=S.mul(S.spin([1,0,0],cam.p),T);
  if(tag){const at=p=>{const v=p.map((a,i)=>a*K-C[i]);return[w/2+s*(R[0]*v[0]+R[3]*v[1]+R[6]*v[2]),h/2-s*(R[1]*v[0]+R[4]*v[1]+R[7]*v[2])]},a=at(cam.tag.at),b=at(cam.tag.p),W=cam.tag.r?tag.offsetWidth/2:0;b[0]-=W;b[1]-=9;const L=Math.hypot(b[0]-a[0],b[1]-a[1]);tag.style.left=b[0]+'px';tag.style.top=b[1]+9+'px';lead.style.cssText=`left:${a[0]}px;top:${a[1]}px;width:${L}px;transform:rotate(${Math.atan2(b[1]-a[1],b[0]-a[0])}rad)`}
  eng.draw({w,h,k,p:S.pose(M,t),R,C,K:[s*2/w,s*2/h],line:1.15,reach:230,shadow:{T,Y:cam.floor*K-C[1],low:cam.p,cy:0}})};
 return{box,draw,again:()=>last&&draw(...last),ready:eng.wood.ready,stop:()=>eng.gl.getExtension('WEBGL_lose_context')?.loseContext()}}
// the Play button and the clock. show(t) draws the moment t, in seconds
function player(box,end,show,views,parts){
 const ICON={p:'M7 4l13 8-13 8z',s:'M6 4h4v16H6zM14 4h4v16h-4z'},btn=el('button',{type:'button',class:'bl-play'}),label=(i,t)=>btn.innerHTML=`<svg viewBox="0 0 24 24" width="20" aria-hidden="true"><path fill="currentColor" d="${ICON[i]}"/></svg>${t}`;
 let t=0,go=false,was=0,raf=0;const wake=()=>{if(!raf)raf=requestAnimationFrame(tick)},tick=n=>{raf=0;if(go){t+=was?Math.min(.05,(n-was)/1000):0;was=n;if(t>=end){t=end;go=false;label('p','Play again')}}show(t);if(go)wake()};
 btn.onclick=()=>{if(go){go=false;label('p','Play')}else{if(t>=end)t=0;go=true;was=0;label('s','Pause')}wake()};label('p','Play');
 box.append(btn,parts);const ro=new ResizeObserver(wake);views.forEach(v=>{ro.observe(v.box);v.ready?.then(wake)});
 return{set(x){go=false;t=x*end;show(t)},get t(){return t/end},ready:Promise.all(views.map(v=>v.ready)),stop(){cancelAnimationFrame(raf);ro.disconnect();views.forEach(v=>v.stop())}}}
const none=box=>{box.append(el('p',{},'This figure needs WebGL 2, which this browser does not provide.'));return false};
const text=(e,t)=>{if(e.textContent!==t)e.textContent=t};

function latch(box,D3,wood){
 const cam={c:[35,-54,0],w:268,h:236,y:-.3,p:.16,floor:-154},A=view(D3.direct,wood,{...cam,tag:{t:'Plunger stop',at:[21,-57,14],p:[14,-84,0],r:1}},'A solenoid pulls on a hanging load. The load does not move.'),B=view(D3.latch,wood,{...cam,tag:{t:'Plunger stop',at:[3,-91,22],p:[6,-138,0]}},'A solenoid opens a hook. Two rubber bands then swing a lever that raises the same load.');if(!A||!B)return none(box);
 const ON=.5,OFF=2.3,N=D3.raise.length,END=(N-1)/30,pane=(name,v)=>{const num=el('b',{},'0 mm'),fill=el('i'),res=el('p',{class:'bl-res',role:'status'});const fig=el('div',{class:'bl-p'},el('h4',{},name),v.box,el('p',{class:'bl-cap'},el('span',{},'Load raised'),num),el('div',{class:'bl-line'},fill),res);return{fig,set(mm,t,c){text(num,Math.round(mm)+' mm');fill.style.width=Math.max(0,Math.min(100,mm))+'%';text(res,t);fig.className='bl-p '+c}}};
 const a=pane('Solenoid alone',A),b=pane('Solenoid and latch',B);
 return player(box,END,t=>{const on=t>=ON&&t<OFF,i=Math.min(N-1,t*30),j=Math.floor(i),mm=D3.raise[j]+((D3.raise[j+1]??D3.raise[j])-D3.raise[j])*(i-j);A.draw(0,on);B.draw(Math.min(t,END-.001),on);
  a.set(0,t<ON?'':t<ON+.9?'The solenoid is on.':'The solenoid stalls. It pulls 0.8 N on a 1.5 N load.',t<ON+.9?'':'bad');b.set(mm,t<ON?'':t<ON+1?'The solenoid is on.':'The latch opens, and two rubber bands raise the load.',t<ON+1?'':'ok')},[A,B],el('div',{class:'bl-two'},a.fig,b.fig))}

function air(box,M,wood){
 const V=view(M,wood,{c:[40,-24,20],w:330,h:480,y:-.3,p:.14,floor:-241},'A pneumatic cylinder swings a plywood lever that raises a load on strokes 1 to 6. On stroke 7 the load does not move.');if(!V)return none(box);
 const NEED=76,FAIL=7,STEP=1.3,END=FAIL*STEP+.2,F=n=>170-17*(n-1),res=el('p',{class:'bl-res',role:'status'}),bars=[],chart=el('div',{class:'mc-bars'});
 for(let n=1;n<=FAIL;n++){const i=el('i'),v=el('b'),c=el('div',{class:'mc-c'},el('div',{class:'mc-t'},v,i),el('span',{},String(n)));bars.push({i,v,c});chart.append(c)}
 chart.append(el('div',{class:'mc-need',style:`bottom:calc(24px + (100% - 46px)*${NEED/170})`},el('span',{},`The load needs ${NEED} N`)));
 const fig=el('div',{class:'bl-p'},V.box),side=el('div',{class:'bl-p'},el('h4',{},'Push force on each stroke'),chart,res),e=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
 return player(box,END,t=>{const n=Math.min(FAIL,Math.floor(t/STEP)+1),q=t-(n-1)*STEP-.12,run=t>0,x=n===FAIL?0:e(q/.34)-e((q-.56)/.42);V.draw(x*(1-1/16)*.9999);
  bars.forEach((b,j)=>{const k=j+1,g=!run||k>n?0:k<n?1:Math.max(0,Math.min(1,q/.25));b.i.style.height=`calc((100% - 22px)*${F(k)/170*g})`;text(b.v,g===1?F(k)+' N':'');b.c.className='mc-c'+(k===FAIL?' no':'')});
  const end=n===FAIL&&q>.3;side.className='bl-p'+(end?' bad':'');text(res,!run||q<.1?(n>1?`Stroke ${n-1} raises the load.`:''):end?`Stroke ${FAIL} pushes with 68 N. The load does not move.`:n===FAIL?'':`Stroke ${n} raises the load.`)},[V],el('div',{class:'bl-two mc-two'},fig,side))}
return{latch,air}})();
