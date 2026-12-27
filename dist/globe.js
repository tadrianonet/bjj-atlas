const canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d'),rad=Math.PI/180,mask=document.createElement('canvas')
mask.width=1440;mask.height=720
const g=mask.getContext('2d',{willReadFrequently:true}),ids=Object.keys(world)
ids.forEach((id,i)=>{g.fillStyle='rgb('+(i+1)+',0,0)';for(let poly of world[id]){g.beginPath();for(let ring of poly){ring.forEach(([x,y],j)=>g[j?'lineTo':'moveTo']((x+180)*4,(90-y)*4));g.closePath()}g.fill('evenodd')}})
const map=g.getImageData(0,0,1440,720).data
function lookup(x,y){let n=(Math.floor((90-y)*4)*1440+Math.floor(((x+540)%360)*4))*4;return ids[map[n]-1]}
let lon=-40,lat=13,drag=null,auto=!matchMedia('(prefers-reduced-motion: reduce)').matches,points=[],markers=[],hits=[]
for(let y=-85;y<86;y+=1.35)for(let x=-180;x<180;x+=1.35/Math.cos(y*rad))if(lookup(x,y))points.push([x,y])
const loc={BG:[25,43],SE:[16,60],CR:[-84,10],MN:[104,47],KW:[48,29],AE:[54,24],GE:[44,42],CO:[-74,5],BE:[4,51],CZ:[15,50],FI:[26,63],QA:[51,25],CY:[33,35],JO:[36,31],UY:[-56,-33],AO:[17,-12],DE:[10,51],CL:[-71,-30],RU:[60,58],TR:[34,39],NA:[17,-22],MX:[-102,23],BR:[-47,-20],US:[-97,37],CA:[-85,53],AR:[-62,-35],PT:[-9,39],ES:[-3,40],FR:[2,47],IT:[13,42],IE:[-8,53],GB:[-2,54],CH:[8,47],KR:[128,36]}
for(let p of new Set(data.map(e=>e.pais))){if(!loc[p])continue;let tag;if(['BR','AR','US','PT','KR'].includes(p)){tag=node('button',flag(p)+' '+country(p),$('labels'));tag.onclick=()=>selectCountry(country(p))}markers.push({p,tag})}
function dot(x,y,r,c){ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill()}
function draw(){
 const s=Math.sin(lat*rad),c=Math.cos(lat*rad)
 function project(x,y){let a=(x-lon)*rad,b=y*rad,v=Math.cos(b),w=v*Math.cos(a),u=Math.sin(b);return [500+415*v*Math.sin(a),472-415*(u*c-w*s),w*c+u*s]}
 ctx.clearRect(0,0,1000,1000)
 ctx.shadowColor='#254eb045';ctx.shadowBlur=48;ctx.shadowOffsetY=24
 let grad=ctx.createRadialGradient(365,300,10,500,472,425);grad.addColorStop(0,'#f6fbff');grad.addColorStop(.85,'#d5e8ff');grad.addColorStop(1,'#9dbff8');dot(500,472,416,grad);ctx.shadowBlur=ctx.shadowOffsetY=0
 ctx.strokeStyle='#638be637';ctx.lineWidth=1.25;ctx.beginPath()
 for(let i=-180;i<180;i+=15)for(let j=-180;j<=180;j+=2){let [x,y,z]=i<0?project(i*2,j/2):project(j,i-90);if(z>0)ctx[j===-180?'moveTo':'lineTo'](x,y);else ctx.moveTo(x,y)}ctx.stroke()
 ctx.beginPath();for(let pt of points){let [x,y,z]=project(...pt);if(z>0){let r=1.6+1.8*z;ctx.moveTo(x+r,y);ctx.arc(x,y,r,0,7)}}ctx.fillStyle='#3567dd';ctx.fill()
 hits=[]
 for(let {p,tag} of markers){let [x,y,z]=project(...loc[p]);if(tag){tag.hidden=z<.21;tag.style.left=x/10+'%';tag.style.top=(y+(p==='AR'?50:-50))/10+'%'}if(z<.08)continue
 hits.push({x,y,p});dot(x,y,26,'#1249ff32');dot(x,y,15,'white');dot(x,y,10,'#102976')}
}
function spinState(){ $('spin').textContent=auto?'Ⅱ':'▶︎';$('spin').setAttribute('aria-label',auto?'Pausar rotação':'Girar globo')}
$('spin').onclick=()=>{auto=!auto;spinState()}
canvas.onpointerdown=e=>{drag=[e.clientX,e.clientY,lon,lat];canvas.setPointerCapture(e.pointerId);auto=false;spinState()}
canvas.onpointermove=e=>{if(!drag)return;let dx=e.clientX-drag[0],dy=e.clientY-drag[1];lon=drag[2]-dx*180/canvas.clientWidth;lat=Math.max(-85,Math.min(85,drag[3]+dy*160/canvas.clientWidth));draw()}
canvas.onpointercancel=()=>drag=null
canvas.onpointerup=e=>{if(!drag)return;let moved=Math.hypot(e.clientX-drag[0],e.clientY-drag[1]);drag=null;if(moved>6)return
 let r=canvas.getBoundingClientRect(),a=(e.clientX-r.left)*1000/r.width,b=(e.clientY-r.top)*1000/r.height,x=(a-500)/415,y=(472-b)/415,z=Math.sqrt(1-x*x-y*y),t=lat*rad
 let p=hits.slice().sort((u,v)=>Math.hypot(u.x-a,u.y-b)-Math.hypot(v.x-a,v.y-b)).find(h=>Math.hypot(h.x-a,h.y-b)<18)?.p||lookup(lon+Math.atan2(x,z*Math.cos(t)-y*Math.sin(t))/rad,Math.asin(y*Math.cos(t)+z*Math.sin(t))/rad);if(p)selectCountry(country(p))}
spinState();draw();let last=performance.now()+3500
function tick(t){if(t-last>50&&auto&&!document.hidden&&!canvas.parentElement.matches(':hover')&&canvas.getBoundingClientRect().bottom>0){lon=(lon+.075)%360;draw();last=t}requestAnimationFrame(tick)}requestAnimationFrame(tick)
