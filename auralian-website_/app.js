const $=s=>document.querySelector(s),inr=v=>"₹"+(v/1e7).toFixed(2)+" Cr",W=2720,H=1530;
const stage=$('#stage'),card=$('#card'),view=$('#view');let cur=0;
const els=FLOORS.map((f,i)=>{const y=LINES[i+1],h=LINES[i]-y,d=document.createElement('div');d.className='f';
 d.style.cssText=`left:${TOWER.x/W*100}%;width:${TOWER.w/W*100}%;top:${y/H*100}%;height:${h/H*100}%`;
 d.innerHTML=`<img src="assets/lit.jpg" alt="" style="width:${W/TOWER.w*100}%;left:${-TOWER.x/TOWER.w*100}%;top:${-y/h*100}%">`;
 d.onpointerenter=e=>{if(e.pointerType=='mouse')pick(f.n)};
 let was=0;d.onpointerdown=()=>was=cur;
 d.onclick=e=>{if(e.pointerType=='mouse'||was==f.n)open360(f.n);else pick(f.n)};
 stage.append(d);return d;});
function info(n){const f=FLOORS[n-1],t=TYPES[f.type];return`<h3>Floor ${n}</h3><p>${f.type}<br>Floor area (homes): ${(t.size*t.homes).toLocaleString('en-IN')} sq ft<br>Per home: ${t.size} sq ft<br>Homes available: ${f.available} of ${t.homes}<br>From ${inr(f.price)}<br><small>Illustrative sample data</small></p>`}
const steps=`<button data-s="1" aria-label="Floor up">▲</button><button data-s="-1" aria-label="Floor down">▼</button>`;
function bind(el,fn){el.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>fn(Math.min(40,Math.max(1,cur+ +b.dataset.s))))}
function pick(n){cur=n;els.forEach((e,i)=>e.classList.toggle('on',i==n-1));
 card.style.display='block';card.innerHTML=info(n)+`<div class="row"><button class="main" id="in">Look inside</button>${steps}</div>`;
 $('#in').onclick=()=>open360(n);bind(card,pick);
 const r=els[n-1].getBoundingClientRect(),h=$('#hero').getBoundingClientRect();
 card.style.left=Math.max(10,r.left-270)+'px';card.style.top=Math.min(h.height-card.offsetHeight-10,Math.max(60,r.top-h.top-90))+'px';
 const text=`Hello, I am interested in floor ${n} (${FLOORS[n-1].type}) at ${PROJECT.name}. Please share details.`;
 $('#msg').textContent=text;$('#wa').href=`https://wa.me/${PROJECT.phone.replace(/\D/g,'')}?text=${encodeURIComponent(text)}`;}
function layout(){const hero=$('#hero'),vw=hero.clientWidth,hh=hero.clientHeight,t=$('.title'),tall=vw/hh<1.2,
 sh=tall?hh-t.offsetTop-t.offsetHeight-8:hh,sw=sh*W/H;
 const mask=tall?'linear-gradient(transparent,#000 3.5%)':sw<vw?'linear-gradient(90deg,transparent,#000 7%,#000 93%,transparent)':'none';
 stage.style.cssText=`width:${sw}px;height:${sh}px;left:${sw<vw?(vw-sw)/2:Math.min(0,Math.max(vw-sw,vw/2-sw*.647))}px;-webkit-mask-image:${mask};mask-image:${mask}`}
addEventListener('resize',layout);layout();document.fonts.ready.then(()=>{layout();if(card.style.display=='block')pick(cur)});
// 360 viewer
const cv=$('#gl'),gl=cv.getContext('webgl');let yaw=0,pit=0,vy=0,vp=0,fov=1.35,raf,src;const pts=new Map();let U={},tex;
if(gl){const p=gl.createProgram();[[gl.VERTEX_SHADER,'attribute vec2 a;varying vec2 v;void main(){v=a;gl_Position=vec4(a,0,1);}'],
[gl.FRAGMENT_SHADER,'precision highp float;varying vec2 v;uniform sampler2D s;uniform float y,p,t,r;void main(){vec3 d=normalize(vec3(v.x*t*r,v.y*t,1.));d=vec3(d.x,d.y*cos(p)+d.z*sin(p),d.z*cos(p)-d.y*sin(p));d=vec3(d.x*cos(y)+d.z*sin(y),d.y,d.z*cos(y)-d.x*sin(y));gl_FragColor=texture2D(s,vec2(fract(atan(d.x,d.z)/6.28318+.5),.5-asin(d.y)/3.14159));}']].forEach(([k,c])=>{const s=gl.createShader(k);gl.shaderSource(s,c);gl.compileShader(s);gl.attachShader(p,s)});
 gl.linkProgram(p);gl.useProgram(p);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
 gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);for(const k of 'yptr')U[k]=gl.getUniformLocation(p,k);}
function load(u){if(!gl||u==src)return;src=u;const i=new Image;i.onload=()=>{tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);
 for(const k of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);const m=Math.min(1,gl.getParameter(gl.MAX_TEXTURE_SIZE)/i.width),c=document.createElement('canvas');c.width=i.width*m;c.height=i.height*m;c.getContext('2d').drawImage(i,0,0,c.width,c.height);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,c)};i.src=u}
const clamp=()=>{pit=Math.max(-.55,Math.min(.55,pit));fov=Math.max(.7,Math.min(1.65,fov))};
function draw(){const d=Math.min(2,devicePixelRatio),w=cv.clientWidth*d|0,h=cv.clientHeight*d|0;if(cv.width!=w||cv.height!=h){cv.width=w;cv.height=h;gl.viewport(0,0,w,h)}
 if(!pts.size){yaw+=vy;pit+=vp;vy*=.92;vp*=.92}clamp();
 gl.uniform1f(U.y,yaw);gl.uniform1f(U.p,pit);gl.uniform1f(U.t,Math.tan(fov/2));gl.uniform1f(U.r,w/h);if(tex)gl.drawArrays(gl.TRIANGLES,0,3);raf=requestAnimationFrame(draw)}
function show(n){pick(n);load(TYPES[FLOORS[n-1].type].pano);
 $('#panel').innerHTML=info(n)+`<div class="row">${steps}<button class="main" id="back">Back to tower</button></div><small>Same sample interior for all types${gl?'':'. 360 view needs WebGL.'}</small>`;
 bind($('#panel'),show);$('#back').onclick=close360}
function open360(n){stage.style.transition='transform .6s';const e=els[n-1];stage.style.transformOrigin=`${e.offsetLeft+e.offsetWidth/2}px ${e.offsetTop}px`;stage.style.transform='scale(3)';
 setTimeout(()=>{view.style.display='block';document.body.style.overflow='hidden';stage.style.transform='';yaw=pit=vy=vp=0;show(n);cancelAnimationFrame(raf);if(gl)draw();cv.focus()},550)}
function close360(){view.style.display='none';document.body.style.overflow='';cancelAnimationFrame(raf)}
cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);pts.set(e.pointerId,e);vy=vp=0};
cv.onpointermove=e=>{const o=pts.get(e.pointerId);if(!o)return;
 if(pts.size==2){const q=[...pts.values()].find(a=>a.pointerId!=e.pointerId),D=a=>Math.hypot(a.clientX-q.clientX,a.clientY-q.clientY);fov*=D(o)/D(e)}
 else{const k=fov/cv.clientHeight;vy=-(e.clientX-o.clientX)*k;vp=(e.clientY-o.clientY)*k;yaw+=vy;pit+=vp}pts.set(e.pointerId,e)};
cv.onpointerup=cv.onpointercancel=e=>pts.delete(e.pointerId);
cv.addEventListener('wheel',e=>{e.preventDefault();fov+=e.deltaY*.001},{passive:false});
addEventListener('keydown',e=>{if(view.style.display!='block')return;const m={ArrowLeft:[-.03,0],ArrowRight:[.03,0],ArrowUp:[0,.02],ArrowDown:[0,-.02]}[e.key];if(m){e.preventDefault();[vy,vp]=m}if(e.key=='+')fov-=.1;if(e.key=='-')fov+=.1;if(e.key=='Escape')close360()});
// sections
for(const[k,t]of Object.entries(TYPES)){$('.types').innerHTML+=`<div><h3>${k}</h3><p>${t.size} sq ft<br>From ${inr(Math.min(...FLOORS.filter(f=>f.type==k).map(f=>f.price)))} (sample)</p></div>`;$('#ft').add(new Option(k))}
function list(){const L=$('#list');L.innerHTML='';FLOORS.filter(f=>(!$('#ft').value||f.type==$('#ft').value)&&(!$('#fa').checked||f.available)).reverse().forEach(f=>{const b=document.createElement('button');
 b.innerHTML=`<span>Floor ${f.n}, ${f.type}</span><span>${f.available?f.available+' available':'Sold out'}</span>`;b.onclick=()=>{scrollTo(0,0);pick(f.n)};L.append(b)});if(!L.children.length)L.textContent='No floors match. Change the filters.'}
$('#ft').onchange=$('#fa').onchange=list;list();
$('footer').textContent=`${PROJECT.name} by ${PROJECT.builder}, ${PROJECT.location}. Possession: ${PROJECT.possession}. RERA: ${PROJECT.rera}. Phone: ${PROJECT.phone}. Artistic impression.`;
pick(20);if(innerWidth<700)card.style.display='none';
