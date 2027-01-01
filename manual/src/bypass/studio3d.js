/* Studio 3D: a part or an assembly drawn live, with real finishes that reflect a photo studio. Plain WebGL 2, no library.
   STUDIO3D.core draws one frame of a packed model. STUDIO3D(box, model) is the turntable built on it, and viewer.js is the assembly viewer.
   build_studio.py packs a model, README.md has the options. Lengths here are model units: the packer scales every model to a radius of 200.
   STUDIO3D returns false when the browser has no WebGL 2, so the still picture inside the box stays. */
window.STUDIO3D=(()=>{
// matrices are lists of 9, column by column
const mul=(a,b)=>{const o=[];for(let c=0;c<3;c++)for(let r=0;r<3;r++)o.push(a[r]*b[c*3]+a[3+r]*b[c*3+1]+a[6+r]*b[c*3+2]);return o},app=(m,v)=>[0,1,2].map(r=>m[r]*v[0]+m[3+r]*v[1]+m[6+r]*v[2]);
const spin=(u,t)=>{const l=Math.hypot(...u),[x,y,z]=u.map(v=>v/l),c=Math.cos(t),s=Math.sin(t),k=1-c;return[c+x*x*k,y*x*k+z*s,z*x*k-y*s,x*y*k-z*s,c+y*y*k,z*y*k+x*s,x*z*k+y*s,y*z*k-x*s,c+z*z*k]};
const I3=[1,0,0,0,1,0,0,0,1],turnT=m=>[m[0],m[3],m[6],m[1],m[4],m[7],m[2],m[5],m[8]];
// the turn that puts the model axis `up` upright
const upright=up=>up[1]>.9?I3:up[2]>.9?spin([1,0,0],-Math.PI/2):spin([0,0,1],Math.PI/2);
// where every part is at time t. A slide goes there and back, a turn goes on, a swing goes there and back
// a track holds the calculated place of a part at n moments of one cycle
const pose=(M,t)=>{const mr=M.parts.map(()=>I3),mp=M.parts.map(()=>[0,0,0]);if(M.track){const T=M.track,x=(t/T.every%1+1)%1*T.n,a=Math.floor(x)%T.n,b=(a+1)%T.n,f=x-Math.floor(x);for(const i in T.at){const q=T.at[i],m=q.length===12?q:Array.from({length:12},(_,j)=>q[a*12+j]*(1-f)+q[b*12+j]*f);mr[i]=m.slice(0,9);mp[i]=m.slice(9)}}
 for(const g of M.motion||[]){const w=2*Math.PI*t/g.every;let r=I3,d=[0,0,0];
 if(g.slide)d=g.slide.map(v=>v*(.5-.5*Math.cos(w)));else{const a=g.swing?g.swing*Math.PI/180*Math.sin(w):w,c=g.at||[0,0,0];r=spin(g.axis,a);const q=app(r,c);d=c.map((v,i)=>v-q[i])}
 for(const i of g.parts){mp[i]=app(r,mp[i]).map((v,k)=>v+d[k]);mr[i]=mul(r,mr[i])}}return{mr,mp}}

const core=(cv,M)=>{
const gl=cv.getContext('webgl2',{alpha:true,antialias:true});if(!gl)return false;
const SP=M.spring,CORES=SP?SP.cores:[];
const COMMON=`#version 300 es
precision highp float;precision highp int;uniform mat3 R;uniform vec3 C;uniform vec2 K,SH;uniform int mode;uniform mat3 LM;uniform float LS;uniform vec2 E;uniform vec4 SQ;
const float PI=3.14159265;
// height of a compression spring at t turns, 0 to 1 of its length: SQ.z turns, with half a turn closed at each end
float rise(float t){float n=SQ.z;return (t<.5?.5*t:t<n-.5?t-.25:n-.75+.5*(t-n+.5))/(n-.5);}
float turn(float h){float n=SQ.z;h*=n-.5;return h<.25?2.*h:h<n-.75?h+.25:n-.5+2.*(h-n+.75);}
float len(){return E.y-E.x-2.*SQ.y;}float base(){return E.x+SQ.y;}
// mode 0 is a view with perspective, 1 the shadow from above, 3 the view from the main light, 2 a view without perspective, for the standard views
vec4 proj(vec3 w){if(mode==1)return vec4(w.x/330.,w.z/330.,0.,1.);if(mode==3){vec3 q=LM*w/LS;return vec4(q.xy,-q.z*.5,1.);}if(mode==2)return vec4(w.xy*K+SH,-w.z/2600.,1.);float d=1500.-w.z;return vec4(w.xy*K*1500.+SH*d,(-w.z/900.)*d,d);}
`,VS=COMMON+`uniform mat3 MR;uniform vec3 MP;in vec3 p,n;out vec3 L,N,W,O,Q;
void main(){O=p*.01;Q=n;L=MR*O+MP;N=MR*n;W=R*(L-C);gl_Position=proj(W);}`,
VG=COMMON+`in vec3 a;out vec3 L,N,W,O,Q;
void main(){float n=SQ.z,t=a.x,th=2.*PI*t,q=min(t+.02,n),u=max(t-.02,0.),s=(rise(q)-rise(u))*len()/(q-u);
vec3 r=vec3(cos(th),sin(th),0.),T=normalize(vec3(-SQ.x*sin(th),SQ.x*cos(th),s/(2.*PI))),B=cross(T,r);N=a.z<.5?T*sign(t-1.):r*cos(a.y)+B*sin(a.y);
L=r*SQ.x+vec3(0,0,base()+rise(t)*len())+(r*cos(a.y)+B*sin(a.y))*SQ.y*step(.25,a.z);O=L;Q=N;W=R*(L-C);gl_Position=proj(W);}`,
// what: 0 a part, 1 a part inside the spring, 2 the spring. FB color and metal. FQ roughness, clear coat, opacity
FS=COMMON+`precision highp sampler2DShadow;uniform sampler2DShadow Z;uniform int what;uniform vec4 FB,FQ,TH,CO[2];uniform vec3 SB,CB[2];in vec3 L,N,W,O,Q;out vec4 o;
// birch plywood. WG: grain direction and mm for each model unit. WT: thickness direction and where the sheet starts, in mm. WP: thickness of the stack, ply thickness, place on the veneer tile
uniform sampler2D BD;uniform vec4 WG,WT,WP;
// a part can hold two sheets facing each other, so the depth folds at the middle of the stack, then at the middle of a sheet of three plies
vec3 birch(out float edge){vec3 g=WG.xyz,w=WT.xyz,q=normalize(Q),m=O*WG.w;float d=dot(m,w)-WT.w;d=min(d,WP.x-d);d=max(min(d,WP.y*3.-d),0.);edge=step(abs(dot(q,w)),.7);
float t=dot(m,normalize(cross(q,w)+1e-5)),x=fract(d/WP.y*.5)*2.,s=.5-abs(x-1.5),a=max(fwidth(d/WP.y)*.75,.02),core=smoothstep(-a,a,s);
vec2 f=vec2(dot(m,g),dot(m,cross(w,g)))/240.+WP.zw,e=vec2(t,d*2.5)/240.+WP.wz,c=vec2(d*3.,t*2.2)/240.+WP.zw;
vec3 F=texture(BD,f).rgb,E=texture(BD,e).rgb,K=texture(BD,c).rgb;
// on a cut edge the plies alternate: light long grain, dark end grain, and a thin glue line between them
vec3 ed=mix(E*vec3(1.,.97,.92),K*K*vec3(.78,.68,.56),core);ed*=1.-.5*(1.-smoothstep(.05,.05+a*1.5,abs(s)))*step(.5,d/WP.y);
vec3 c0=pow(mix(F,ed,edge),vec3(2.2));c0*=mix(c0/vec3(.80,.62,.38),vec3(1.),.72*(1.-edge)+edge);return c0*mix(vec3(.90,.80,.63),vec3(.9,.84,.72),edge);}
float soft(vec3 d,vec3 c,vec3 u,vec2 s,float b){vec3 v=normalize(cross(c,u));u=cross(v,c);float z=dot(d,c);vec2 q=abs(vec2(dot(d,v),dot(d,u))/max(z,.05))-s;vec2 e=smoothstep(b,-b,q);return z>0.?e.x*e.y:0.;}
// the studio: a gray room, a white floor, one large soft box above, a tall strip on each side
vec3 studio(vec3 d,float r){float b=.05+r*1.1;vec3 c=mix(vec3(.62,.64,.67),vec3(.16,.18,.215),smoothstep(-.25-b,.05+b,d.y));c=mix(c,vec3(.42,.45,.5),smoothstep(.3,1.,d.y));
c+=vec3(3.4,3.45,3.5)*soft(d,normalize(vec3(-.25,1.,.35)),vec3(0,0,1),vec2(.75,.38),b);c+=vec3(3.1,3.2,3.4)*soft(d,normalize(vec3(-1.,.22,.42)),vec3(0,1,0),vec2(.2,.9),b);c+=vec3(1.9,1.85,1.75)*soft(d,normalize(vec3(1.,.12,.3)),vec3(0,1,0),vec2(.3,.7),b);
return c+vec3(.9)*soft(d,normalize(vec3(.3,.35,1.)),vec3(0,1,0),vec2(.13,.5),b);}
// distance from a point on the spring's mean cylinder to the nearest coil
float coil(vec3 q){float h=(q.z-base())/len();if(h<-.03||h>1.03)return 99.;float t=turn(clamp(h,0.,1.)),d=fract(t-atan(q.y,q.x)/(2.*PI)+.5)-.5;return abs(d)*len()/(SQ.z-.5)*.97;}
float hit(vec3 o,vec3 d,float r){float a=dot(d.xy,d.xy),b=dot(o.xy,d.xy),c=dot(o.xy,o.xy)-r*r,q=b*b-a*c;if(q<0.||a<1e-5)return -1.;return c<0.?(-b+sqrt(q))/a:(-b-sqrt(q))/a;}
// what the pixel reflects: the studio, the spring seen from a part inside it, or the part seen from the spring
// how much of the main light reaches the point: 0 in full shadow, 1 lit
float lit(vec3 w,vec3 nw){vec3 l=vec3(LM[0].z,LM[1].z,LM[2].z),q=LM*(w+nw*2.2)/LS;float s=0.,z=-q.z*.25+.5;for(int i=0;i<10;i++){float a=float(i)*2.39996+.6,d=sqrt((float(i)+.5)/10.)*7./LS;s+=texture(Z,vec3((q.xy+vec2(cos(a),sin(a))*d)*.5+.5,z-.0015));}return s*.1*smoothstep(-.05,.3,dot(nw,l));}
bool inside(){return what==1&&length(L.xy)<SQ.x-SQ.y;}
vec3 seen(vec3 l,vec3 dl,float r){vec3 dw=R*dl,c=studio(dw,r);
if(inside()){float t=hit(l,dl,SQ.x);if(t>0.){vec3 q=l+dl*t;float k=smoothstep(SQ.y*(1.22+1.4*r),SQ.y*(.8-.47*r),coil(q));c=mix(c,SB*.86*(.35+.6*max(0.,(R*normalize(vec3(-q.xy,0.))).y*.5+.5)),k);}}
if(what==2)for(int i=0;i<2;i++)if(CO[i].x>0.){float t=hit(l,dl,CO[i].x),z=(l+dl*t).z;if(t>.5&&z>CO[i].y&&z<CO[i].z){vec3 n=R*normalize(vec3((l+dl*t).xy,0.));c=mix(CB[i]*(.5+1.6*max(n.y,0.)),c,.12);break;}}
return c;}
void main(){if(mode==1||mode==3){o=vec4(FQ.z);return;}vec3 n=normalize(N),ns=n,b=FB.rgb;float m=FB.w,r=FQ.x,coat=FQ.y,rad=length(O.xy);if(WG.w>0.){float e;b=birch(e);r+=.2*e;coat*=1.-.75*e;}vec4 h=TH;
// a cosmetic thread: grooves in the shading only. It fades out before the lines get finer than the pixels
if(h.w>0.&&rad>h.z&&O.z>h.x&&O.z<h.y){float f=O.z/h.w-atan(O.y,O.x)/(2.*PI),w=min(fwidth(f),fwidth(fract(f+.5)));float a=smoothstep(.02,.08,min(O.z-h.x,h.y-O.z)*.1)*clamp(1.35-w*2.,0.,1.);n=normalize(n+vec3(0,0,1)*a*.3*sin(f*2.*PI));b*=1.-.3*a*smoothstep(.2,-1.,cos(f*2.*PI));}
vec3 vw=normalize(vec3(0,0,1500.)-W),v=vw*R;float nv=max(dot(n,v),.02);vec3 rl=reflect(-v,n),nw=R*n;
float ao=1.;if(inside()){float d=coil(vec3(normalize(L.xy)*SQ.x,L.z))/SQ.y;ao=1.-.5*exp(-d*d*.3);}if(what==2)ao=.62+.38*smoothstep(-1.,.3,dot(n.xy,normalize(L.xy)));
vec3 f0=mix(vec3(.04),b,m);vec4 q=r*vec4(-1.,-.0275,-.572,.022)+vec4(1.,.0425,1.04,-.04);float a4=min(q.x*q.x,exp2(-9.28*nv))*q.x+q.y;vec2 ab=vec2(-1.04,1.04)*a4+q.zw;
vec3 dif=mix(vec3(.42,.43,.45),vec3(1.05,1.07,1.1),smoothstep(-1.,1.,nw.y))+.35*max(dot(nw,normalize(vec3(-.8,.3,.5))),0.)-.16*max(dot(nw,vec3(.95,-.1,.3)),0.);
float sh=lit(W,nw);dif*=mix(.6,1.04,sh);vec3 c=b*(1.-m)*dif*ao*.92+seen(L,rl,r)*(f0*ab.x+ab.y)*mix(ao,1.,.35)*mix(.62,1.03,sh);
float ng=max(dot(ns,v),.02),fr=.045+.955*pow(1.-ng,5.);c=mix(c,seen(L,reflect(-v,ns),.02),coat*fr*.9);
c*=1.05;c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);
// a clear part: more solid at its outline and where it reflects a lamp
float al=FQ.z;if(al<1.)al=clamp(al+.75*pow(1.-ng,2.5)+.45*smoothstep(.8,1.,min(c.r,min(c.g,c.b))),0.,1.);
o=vec4(pow(clamp(c,0.,1.),vec3(1./2.2))*al,al);}`,
// the shadow: the model seen from above, blurred, on a floor below it
VF=COMMON+`uniform float Y,LW;in vec2 p;out vec2 q;void main(){q=p*330.;gl_Position=proj(vec3(q.x,Y*cos(LW)-q.y*sin(LW),Y*sin(LW)+q.y*cos(LW)));}`,
FF=COMMON+`uniform sampler2D S;uniform float WD;in vec2 q;out vec4 o;void main(){vec2 u=q/660.+.5;float s=0.,w=0.;for(int i=0;i<28;i++){float a=float(i)*2.39996,d=sqrt((float(i)+.5)/28.),g=exp(-2.2*d*d);vec2 x=u+vec2(cos(a),sin(a))*d*.11;s+=g*textureLod(S,x,3.).r;w+=g;}
s=s/w*smoothstep(1.,.8,length(q)/330.);vec2 g=gl_FragCoord.xy;s*=smoothstep(0.,WD*.07,min(g.y,min(g.x,WD-g.x)));o=vec4(0.,0.,0.,.27*s);}`,
// part outlines. A strip for each sharp edge, a little in front of the surface, and a dark hull for the silhouette of round parts
VE=COMMON+`uniform mat3 MR;uniform vec3 MP;uniform vec3 OL;in vec3 a,b;in vec2 c;void main(){vec4 A=proj(R*(MR*a*.01+MP-C)),B=proj(R*(MR*b*.01+MP-C));vec2 s=OL.xy*.5,p=A.xy/A.w*s,q=B.xy/B.w*s,d=q-p;d=length(d)>1e-4?normalize(d):vec2(1,0);vec4 o=c.x<.5?A:B;o.xy+=(d*(c.x*2.-1.)*.35+vec2(-d.y,d.x)*c.y)*OL.z*.5*2./OL.xy*2.*.5*o.w;o.z-=.0016*o.w;gl_Position=o;}`,
VH=COMMON+`uniform mat3 MR;uniform vec3 MP;uniform vec3 OL;in vec3 p,n;void main(){vec4 q=proj(R*(MR*p*.01+MP-C));vec3 m=R*MR*n;q.xy+=normalize(m.xy+1e-5)*OL.z/OL.xy*q.w*2.*.75;gl_Position=q;}`,
FO=`#version 300 es
precision highp float;out vec4 o;void main(){o=vec4(.10,.105,.12,1.);}`,
// dashed lines, as strips that keep their width on the screen
VL=`#version 300 es
in vec4 p;void main(){gl_Position=p;}`,FL=`#version 300 es
precision highp float;out vec4 o;void main(){o=vec4(.125,.141,.165,1.);}`;
const prog=(v,f)=>{const g=gl.createProgram();for(const [t,s] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS)){console.error(gl.getShaderInfoLog(h));return null}gl.attachShader(g,h)}gl.linkProgram(g);if(!gl.getProgramParameter(g,gl.LINK_STATUS)){console.error(gl.getProgramInfoLog(g));return null}
 const c={};return{g,u:k=>k in c?c[k]:c[k]=gl.getUniformLocation(g,k)}};

const P=[prog(VS,FS),SP?prog(VG,FS):0,prog(VF,FF),M.viewer?prog(VL,FL):0,M.outline?prog(VE,FO):0,M.outline?prog(VH,FO):0];if(P.includes(null))return false;
const bin=s=>Uint8Array.from(atob(s),c=>c.charCodeAt()).buffer,vao=(p,l,ix)=>{const v=gl.createVertexArray();gl.bindVertexArray(v);for(const [k,d,n,t,st] of l){const i=gl.getAttribLocation(p.g,k);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,d,gl.STATIC_DRAW);gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,t,false,st||0,0)}
 if(ix){gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,ix,gl.STATIC_DRAW)}return v};
const mesh=M.mesh.map(m=>{const pos=new Int16Array(bin(m.p)),ix=m.w?new Uint32Array(bin(m.i)):new Uint16Array(bin(m.i));let ev,en=0,hv;if(M.outline){hv=vao(P[5],[['p',pos,3,gl.SHORT],['n',new Int8Array(bin(m.n)),3,gl.BYTE]],ix);if(m.e){const e=new Int16Array(bin(m.e));en=e.length/6;ev=vao(P[4],[['c',new Float32Array([0,-1,0,1,1,-1,1,1]),2,gl.FLOAT]]);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,e,gl.STATIC_DRAW);for(const [k,o] of [['a',0],['b',6]]){const i=gl.getAttribLocation(P[4].g,k);gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.SHORT,false,12,o);gl.vertexAttribDivisor(i,1)}}}
 return{ev,en,hv,pos,n:ix.length,t:m.w?gl.UNSIGNED_INT:gl.UNSIGNED_SHORT,vao:vao(P[0],[['p',pos,3,gl.SHORT],['n',new Int8Array(bin(m.n)),3,gl.BYTE]],ix)}}),floor=vao(P[2],[['p',new Float32Array([-1,-1,1,-1,-1,1,1,1]),2,gl.FLOAT]]);
let spring,sn=0;if(SP){const a=[],s=[],n=Math.round(SP.turns*48),m=14;for(let i=0;i<=n;i++)for(let j=0;j<=m;j++)a.push(SP.turns*i/n,2*Math.PI*j/m,1);
 for(let i=0;i<n;i++)for(let j=0;j<m;j++){const k=i*(m+1)+j;s.push(k,k+1,k+m+1,k+1,k+m+2,k+m+1)}
 for(const t of [0,SP.turns]){const c=a.length/3;a.push(t,0,0);for(let j=0;j<=m;j++)a.push(t,2*Math.PI*j/m,.4);for(let j=1;j<=m;j++)s.push(c,c+j,c+j+1)}spring=vao(P[1],[['a',new Float32Array(a),3,gl.FLOAT]],new Uint16Array(s));sn=s.length}

const SZ=256,tex=gl.createTexture(),fb=gl.createFramebuffer();gl.bindTexture(gl.TEXTURE_2D,tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,SZ,SZ,0,gl.RGBA,gl.UNSIGNED_BYTE,null);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);for(const k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tex,0);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
// the depth map of the main light, for the shadows the parts cast on themselves and on each other
const DZ=1024,dt=gl.createTexture(),db=gl.createFramebuffer();gl.bindTexture(gl.TEXTURE_2D,dt);gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,DZ,DZ,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);for(const [k,v] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL]])gl.texParameteri(gl.TEXTURE_2D,k,v);
gl.bindFramebuffer(gl.FRAMEBUFFER,db);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,dt,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
const LM=(()=>{const n=v=>{const l=Math.hypot(...v);return v.map(x=>x/l)},c=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],z=n([-.45,1,.62]),x=n(c([0,1,0],z)),y=c(z,x);return[0,1,2].flatMap(i=>[x[i],y[i],z[i]])})();
const lineB=gl.createBuffer(),lineV=gl.createVertexArray();if(P[3]){gl.bindVertexArray(lineV);gl.bindBuffer(gl.ARRAY_BUFFER,lineB);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,4,gl.FLOAT,false,0,0)}
const ends=p=>SP?[SP.from[1]+(SP.from[0]<0?0:p.mp[SP.from[0]][2]),SP.to[1]+(SP.to[0]<0?0:p.mp[SP.to[0]][2])]:[0,1];
const none=[0,0,0,0],clear=new Set;
// the veneer tile, on texture unit 2. onwood tells the page to draw again when it has loaded
const wood={on:true,lines:true,ready:null};if(M.wood){const wt=gl.createTexture();gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,wt);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([232,212,175,255]));gl.activeTexture(gl.TEXTURE0);
 const im=new Image;wood.ready=new Promise(ok=>im.onload=()=>{gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,wt);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);for(const k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.REPEAT);
  const x=gl.getExtension('EXT_texture_filter_anisotropic');if(x)gl.texParameterf(gl.TEXTURE_2D,x.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(8,gl.getParameter(x.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));gl.activeTexture(gl.TEXTURE0);ok()});im.src=M.wood}
/* f: w, h, k (pixels), reach (the largest distance from C), p (the places from pose), R (turn), C (center), K (scale), SH (shift), flat (no perspective), shadow {T, Y, low, cy}, lines [[a, b], ..] */
function draw(f){const {w,h,k,p,R,C,K}=f,SH=f.SH||[0,0],e=ends(p);if(cv.width!==Math.round(w*k)||cv.height!==Math.round(h*k)){cv.width=Math.round(w*k);cv.height=Math.round(h*k)}
 const use=(q,r,mode)=>{gl.useProgram(q.g);const u=q.u;gl.uniformMatrix3fv(u('R'),false,r);gl.uniform3fv(u('C'),C);gl.uniform2fv(u('K'),K);gl.uniform2fv(u('SH'),SH);gl.uniform1i(u('mode'),mode);gl.uniformMatrix3fv(u('LM'),false,LM);gl.uniform1f(u('LS'),f.reach||215);gl.uniform1i(u('Z'),1);gl.uniform1i(u('BD'),2);gl.uniform2fv(u('E'),e);gl.uniform4fv(u('SQ'),SP?[SP.r,SP.w,SP.turns,0]:[0,0,2,0]);
  gl.uniform3fv(u('SB'),SP?SP.f.slice(0,3):[0,0,0]);gl.uniform4fv(u('CO'),[0,1].flatMap(i=>CORES[i]||none));gl.uniform3fv(u('CB'),[0,1].flatMap(i=>CORES[i]?M.parts[CORES[i][3]].f.slice(0,3):[0,0,0]))};
 const fin=(u,q,a)=>{gl.uniform4fv(u('FB'),q.slice(0,4));gl.uniform4fv(u('FQ'),[q[4],q[5],a,0])};
 const model=(r,mode)=>{use(P[0],r,mode);const u=P[0].u,one=i=>{const q=M.parts[i],m=mesh[q.m];gl.uniformMatrix3fv(u('MR'),false,p.mr[i]);gl.uniform3fv(u('MP'),p.mp[i]);fin(u,q.f,clear.has(i)?(mode===1?.25:.13):1);gl.uniform4fv(u('TH'),q.t||none);const W=wood.on&&q.w;gl.uniform4fv(u('WG'),W?W.g:none);gl.uniform4fv(u('WT'),W?W.t:none);gl.uniform4fv(u('WP'),W?W.p:none);gl.uniform1i(u('what'),CORES.some(c=>c[3]===i)?1:0);gl.bindVertexArray(m.vao);gl.drawElements(gl.TRIANGLES,m.n,m.t,0)};
  M.parts.forEach((_,i)=>clear.has(i)||one(i));
  if(SP){use(P[1],r,mode);fin(P[1].u,SP.f,1);gl.uniform4fv(P[1].u('TH'),none);gl.uniform1i(P[1].u('what'),2);gl.bindVertexArray(spring);gl.drawElements(gl.TRIANGLES,sn,gl.UNSIGNED_SHORT,0)}
  if((mode===0||mode===2)&&M.outline&&wood.lines)for(const z of [4,5]){use(P[z],r,mode);const u=P[z].u;gl.uniform3fv(u('OL'),[cv.width,cv.height,(f.line||1.3)*k]);if(z===5){gl.enable(gl.CULL_FACE);gl.cullFace(gl.FRONT)}
   M.parts.forEach((q,i)=>{const m=mesh[q.m];if(clear.has(i)||!m.en||z===4&&!m.en)return;gl.uniformMatrix3fv(u('MR'),false,p.mr[i]);gl.uniform3fv(u('MP'),p.mp[i]);if(z===4){gl.bindVertexArray(m.ev);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,m.en)}else{gl.bindVertexArray(m.hv);gl.drawElements(gl.TRIANGLES,m.n,m.t,0)}});gl.disable(gl.CULL_FACE)}
  if((mode===0||mode===2)&&f.lines)dashes(f,R,C,K,SH);
  if(clear.size&&mode!==3){use(P[0],r,mode);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);if(mode!==1){gl.colorMask(false,false,false,false);clear.forEach(one);gl.colorMask(true,true,true,true);gl.depthFunc(gl.EQUAL)}clear.forEach(one);gl.depthFunc(gl.LESS);gl.disable(gl.BLEND)}};
 gl.clearColor(0,0,0,0);gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST);const s=f.shadow;
 if(s){gl.disable(gl.DEPTH_TEST);gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,SZ,SZ);gl.clear(gl.COLOR_BUFFER_BIT);model(s.T,1);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.bindTexture(gl.TEXTURE_2D,tex);gl.generateMipmap(gl.TEXTURE_2D)}
 gl.enable(gl.DEPTH_TEST);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,null);gl.bindFramebuffer(gl.FRAMEBUFFER,db);gl.viewport(0,0,DZ,DZ);gl.clear(gl.DEPTH_BUFFER_BIT);model(R,3);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.bindTexture(gl.TEXTURE_2D,dt);gl.activeTexture(gl.TEXTURE0);
 gl.viewport(0,Math.round((s?s.cy:0)*k),cv.width,cv.height);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 if(s){use(P[2],R,0);gl.uniform1f(P[2].u('Y'),s.Y);gl.uniform1f(P[2].u('LW'),s.low);gl.uniform1i(P[2].u('S'),0);gl.uniform1f(P[2].u('WD'),cv.width);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.bindVertexArray(floor);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST)}
 model(R,f.flat?2:0)}
function dashes(f,R,C,K,SH){const v=[],on=M.viewer.dash[0],per=on+M.viewer.dash[1],tw=1.5*f.k;for(const [a,b] of f.lines){const l=Math.hypot(...a.map((x,i)=>b[i]-x)),at=s=>app(R,a.map((x,i)=>x+(b[i]-x)*s/l-C[i]));for(let s=0;s<l;s+=per){const q=[at(s),at(Math.min(l,s+on))].map(w=>[w[0]*K[0]+SH[0],w[1]*K[1]+SH[1],-w[2]/2600]);let dx=(q[1][0]-q[0][0])*cv.width/2,dy=(q[1][1]-q[0][1])*cv.height/2;const d=Math.hypot(dx,dy);if(d<.5)continue;dx/=d;dy/=d;
   const c=(e,g)=>v.push(q[e][0]-g*dy*tw/cv.width,q[e][1]+g*dx*tw/cv.height,q[e][2],1);c(0,-1);c(0,1);c(1,1);c(0,-1);c(1,1);c(1,-1)}}
 if(!v.length)return;gl.useProgram(P[3].g);gl.bindVertexArray(lineV);gl.bindBuffer(gl.ARRAY_BUFFER,lineB);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.DYNAMIC_DRAW);gl.drawArrays(gl.TRIANGLES,0,v.length/4)}
return{gl,mesh,draw,clear,wood}};

// ---------- the turntable ----------
const turntable=(box,M,opt={})=>{
const cv=document.createElement('canvas'),eng=core(cv,M);if(!eng)return false;
// how the model leans: up is the model axis that points up, lean tips it over
const o={turn:36,lean:0,low:.2,yaw:-.5,...M.view,...opt},lean=mul(spin([0,0,1],o.lean*Math.PI/180),upright(o.up||[0,0,1])),low=o.low,rad=Math.PI/180;
const yawAt=t=>!o.turn?0:o.swing?o.swing*rad*Math.sin(t*2*Math.PI/o.turn):t*2*Math.PI/o.turn;
// the space the model needs while it turns and moves
let rx=0,y0=1e9,y1=-1e9;{const N=12,T=((M.motion||[])[0]||M.track||{every:12}).every;for(let k=0;k<N;k++){const p=pose(M,k*T/N);M.parts.forEach((q,d)=>{const a=eng.mesh[q.m].pos,st=3*Math.max(1,Math.floor(a.length/900));for(let i=0;i<a.length;i+=st){const u=app(lean,app(p.mr[d],[a[i]/100,a[i+1]/100,a[i+2]/100]).map((v,j)=>v+p.mp[d][j]));rx=Math.max(rx,Math.hypot(u[0],u[2]));y0=Math.min(y0,u[1]);y1=Math.max(y1,u[1])}})}}
const mid=(y0+y1)/2,FY=y0-mid-(o.float??(o.lean?26:0)),C=app(turnT(lean),[0,mid,0]);let drag=0;
function draw(t){const w=box.clientWidth,h=box.clientHeight,k=Math.min(2,devicePixelRatio||1);if(!w||!h)return;const T=mul(spin([0,1,0],o.yaw+drag+yawAt(t)),lean);
 const top=(y1-mid)*Math.cos(low)+rx*Math.sin(low),bot=Math.max((mid-y0)*Math.cos(low)+rx*Math.sin(low),-FY*Math.cos(low)+rx*.75*Math.sin(low)),s=Math.min(w/2/(rx*1.1),h/(top+bot+30));
 eng.draw({w,h,k,p:pose(M,t),R:mul(spin([1,0,0],low),T),C,K:[s*2/w,s*2/h],shadow:{T,Y:FY,low,cy:(bot-top)/2*s}})}
// runs only while it is on the screen. The button pauses it, reduced motion starts it paused, and a sideways drag turns the model
let t=0,was=0,see=true,go=!matchMedia('(prefers-reduced-motion:reduce)').matches,q=0;
const bt=document.createElement('button');bt.type='button';bt.className='st3d-b';bt.style.cssText='position:absolute;right:0;bottom:0;width:44px;height:44px;padding:0;border:0;background:none;color:#5A6370;display:grid;place-items:center;cursor:pointer';
const tick=now=>{q=0;if(!cv.isConnected){io.disconnect();ro.disconnect();eng.gl.getExtension('WEBGL_lose_context')?.loseContext();return}if(was&&go)t+=Math.min(.05,(now-was)/1000);was=now;draw(t);if(go&&see)q=requestAnimationFrame(tick)};
const wake=()=>{was=0;if(!q)q=requestAnimationFrame(tick)},say=()=>{bt.setAttribute('aria-label',go?'Pause the animation':'Play the animation');bt.innerHTML='<svg viewBox="0 0 24 24" width="18" fill="currentColor" aria-hidden="true"><path d="'+(go?'M6 4h4v16H6zM14 4h4v16h-4z':'M7 4l13 8-13 8z')+'"/></svg>'};
const io=new IntersectionObserver(l=>{see=l[l.length-1].isIntersecting;if(see)wake()}),ro=new ResizeObserver(()=>wake());
if(getComputedStyle(box).position==='static')box.style.position='relative';const still=[...box.children];still.forEach(x=>x.hidden=true);
cv.style.cssText='position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:pan-y;cursor:grab';cv.setAttribute('role','img');cv.setAttribute('aria-label',M.alt);box.append(cv,bt);io.observe(box);ro.observe(box);bt.onclick=()=>{go=!go;say();wake()};say();
let px=null;cv.onpointerdown=e=>{px=e.clientX;cv.setPointerCapture(e.pointerId)};cv.onpointermove=e=>{if(px===null)return;drag+=(e.clientX-px)*.008;px=e.clientX;if(!q)wake()};cv.onpointerup=cv.onpointercancel=()=>px=null;
cv.addEventListener('webglcontextlost',()=>{go=false;cv.remove();bt.remove();still.forEach(x=>x.hidden=false)});
return{at(s){go=false;say();t=s;draw(t)},pause(){go=false;say()},play(){go=true;say();wake()}}};
return Object.assign(turntable,{core,pose,mul,app,spin,upright})})();
