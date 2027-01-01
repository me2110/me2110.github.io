/* Two switch mountings that hit the same wall, with one Play button. Lengths in mm. g is the gap from the front of the frame to the wall. */
window.BYPASS=(box,M)=>{
const S=STUDIO3D,D=Math.PI/180,cl=(x,a,b)=>Math.max(a,Math.min(b,x)),K=M.k,CLOSE=2.9,COAST=6,START=27;
const el=(t,a={},...c)=>{const e=document.createElement(t);for(const k in a)e.setAttribute(k,a[k]);e.append(...c);return e};
const cam=th=>{const x=cl(th*2,0,M.cam.length-1),i=Math.min(M.cam.length-2,Math.floor(x));return M.cam[i]+(M.cam[i+1]-M.cam[i])*(x-i)};
const TIP=M.P[0]+M.L1*Math.cos(M.A0*D)+M.NR,lever=g=>g>=TIP?0:cl(M.A0+Math.acos(cl((g-M.NR-M.P[0])/M.L1,-1,1))/D,0,M.thmax);
const FRONT=M.DC[0]+2.4,FLAT=5.6;                                       // direct: roller face, and the travel at which the roller is flat against the body
const press=(m,g)=>m==='lever'?Math.max(0,cam(lever(g))):Math.max(0,FRONT-g);
const closeAt=m=>{for(let g=START;g>0;g-=.005)if(press(m,g)>=CLOSE)return g};
function scene(m,name,alt){
 const cv=el('canvas',{role:'img','aria-label':alt}),eng=S.core(cv,M),view=el('div',{class:'bl-view'},cv),res=el('p',{class:'bl-res',role:'status'}),fig=el('div',{class:'bl-p'},el('h4',{},name),view,res);if(!eng)return null;
 const gc=closeAt(m),by=m==='lever';
 function pose(g,hurt){const th=by?lever(g):0,s=hurt?FLAT:Math.min(press(m,g),FLAT),push=by?0:Math.max(0,(hurt??0)),an=Math.asin(cl((s-7.1)/M.LL,-1,1)),tilt=push*3.2*D,base=by?[1,0,0,0,1,0,0,0,1]:S.spin([0,0,1],Math.PI/2+tilt),O=by?[M.C[0],M.C[1],0]:[M.DC[0]-push,M.DC[1]-push*.5,-6],mr=[],mp=[];
  const put=(r,at,c)=>{const q=S.app(r,c);mr.push(r);mp.push(at.map((v,i)=>(v+q[i])*K))},inSw=(q)=>S.app(base,q).map((v,i)=>v+O[i]-(i?0:g));
  for(const p of M.parts){const onlyBy=!['deck','stop','brace','wall','dcheek'].includes(p.name)&&!['switch','blade','roller'].includes(p.g);
   if(by?p.name==='dcheek':onlyBy){mr.push([0,0,0,0,0,0,0,0,0]);mp.push([9e5,0,0]);continue}
   if(p.g==='wall')put([1,0,0,0,1,0,0,0,1],p.at,p.c);
   else if(p.g==='switch')put(base,inSw([0,0,0]),p.c);
   else if(p.g==='blade')put(S.mul(base,S.spin([0,0,1],an)),inSw([M.hx,7.1,0]),p.c);
   else if(p.g==='roller')put(base,inSw([M.hx+M.LL*Math.cos(an),s,0]),p.c);
   else if(p.g==='band'){const a=-th*D,x=M.H[0]*Math.cos(a)-M.H[1]*Math.sin(a),y=M.H[0]*Math.sin(a)+M.H[1]*Math.cos(a),dx=x-M.AN[0],dy=y-M.AN[1],l=Math.hypot(dx,dy),r=S.spin([0,0,1],Math.atan2(dy,dx));put(r.map((v,i)=>i<3?v*(l+4):v),[M.P[0]+M.AN[0]-2*dx/l-g,M.P[1]+M.AN[1]-2*dy/l,p.at[2]],p.c)}
   else{const r=p.g==='lever'?S.spin([0,0,1],-th*D):[1,0,0,0,1,0,0,0,1];put(r,[p.at[0]-g,p.at[1],p.at[2]],p.c)}}
  return{mr,mp}}
 // the distance line under the picture starts at the click. Its full length is 12 mm and the mark is the travel that is available
 const room=by?gc:1.5,fill=el('i'),num=el('b',{},'0 mm'),line=el('div',{class:'bl-line'},fill,el('em',{style:`left:${room/12*100}%`}));
 fig.insertBefore(line,res);fig.insertBefore(el('p',{class:'bl-cap'},el('span',{},'Travel after the click'),num),line);
 function draw(g,hurt){const w=view.clientWidth,h=view.clientHeight,k=Math.min(2,devicePixelRatio||1);if(!w||!h)return;const v=by?{c:[-30,53,0],w:96,h:136}:{c:[-24,26,0],w:84,h:86},C=v.c.map(x=>x*K),sc=Math.min(w/(v.w*K),h/(v.h*K)),T=S.spin([0,1,0],.24),R=S.mul(S.spin([1,0,0],.14),T);
  eng.draw({w,h,k,p:pose(g,hurt),R,C,K:[sc*2/w,sc*2/h],line:1.15,reach:230,shadow:{T,Y:-26*K-C[1],low:.14,cy:0}});
  const d=Math.max(0,gc-g);fill.style.width=d/12*100+'%';num.textContent=d.toFixed(0)+' mm'}
 const say=(t,c)=>{res.textContent=t;fig.className='bl-p '+(c||'')};
 const at=s=>{const g=Math.max(START-s,gc-COAST),past=gc-g,over=by?0:Math.max(0,press(m,g)-FLAT);draw(g,!by&&past>1.5?over:undefined);
  if(past<0)say('');else if(!by&&past>1.5)say('The switch is damaged.','bad');else if(by&&past>=COAST-.01)say('The lever swings past the switch. No damage.','ok');else say('Click. The motors turn off.')};
 const dur=()=>START-gc+COAST;return{fig,at,view,gc,draw,dur,ready:eng.wood.ready,eng}}
const A=[scene('direct','Direct contact','A robot drives a roller switch straight into a wall. The switch clicks, the robot coasts farther, and the switch is crushed.'),scene('lever','Bypass lever','A lever on a pivot touches the wall first. Its upper end swings past the roller of a switch that is turned 90 degrees, so extra travel does not load the switch.')];
if(A.includes(null)){box.append(el('p',{},'This figure needs WebGL 2, which this browser does not provide.'));return false}
// both robots touch down in the same motion: constant speed until the click, then an even stop
const V=14,pos=(a,t)=>{const s0=START-a.gc,t0=s0/V,T=2*COAST/V;return t<t0?V*t:s0+COAST*(1-(1-Math.min(1,(t-t0)/T))**2)},END=Math.max(...A.map(a=>(START-a.gc)/V))+2*COAST/V;
const ICON={p:'M7 4l13 8-13 8z',s:'M6 4h4v16H6zM14 4h4v16h-4z'},btn=el('button',{type:'button',class:'bl-play'});const label=(i,t)=>btn.innerHTML=`<svg viewBox="0 0 24 24" width="20" aria-hidden="true"><path fill="currentColor" d="${ICON[i]}"/></svg>${t}`;
let t=0,go=false,was=0,raf=0;const show=()=>A.forEach(a=>a.at(pos(a,t)));
const tick=n=>{raf=0;if(go){t+=was?Math.min(.05,(n-was)/1000):0;was=n;if(t>=END){t=END;go=false;label('p','Play again')}}show();if(go)raf=requestAnimationFrame(tick)},wake=()=>{if(!raf)raf=requestAnimationFrame(tick)};
btn.onclick=()=>{if(go){go=false;label('p','Play')}else{if(t>=END)t=0;go=true;was=0;label('s','Pause')}wake()};label('p','Play');
box.classList.add('bl');box.append(btn,el('div',{class:'bl-two'},...A.map(a=>a.fig)));
const ro=new ResizeObserver(wake);A.forEach(a=>{ro.observe(a.view);a.ready?.then(wake)});
return{set(x){go=false;t=x*END;show()},get t(){return t/END},ready:Promise.all(A.map(a=>a.ready)),gc:A.map(a=>a.gc),stop(){cancelAnimationFrame(raf);ro.disconnect();A.forEach(a=>a.eng.gl.getExtension('WEBGL_lose_context')?.loseContext())}}};
