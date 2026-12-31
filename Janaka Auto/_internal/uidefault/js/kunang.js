(()=>{const c=document.getElementById("kunang"),x=c.getContext("2d");let W,H,burst=[];
const size=()=>{W=c.width=innerWidth;H=c.height=innerHeight};size();addEventListener("resize",size);
const f=Array.from({length:38},()=>({x:Math.random(),y:Math.random(),r:.6+Math.random()*1.6,p:Math.random()*6.3,v:.00015+Math.random()*.0005}));
const dot=(a,b,r,o)=>{x.beginPath();x.arc(a,b,r*3.5,0,6.3);x.fillStyle=`rgba(240,196,108,${o*.14})`;x.fill();x.beginPath();x.arc(a,b,r,0,6.3);x.fillStyle=`rgba(255,232,170,${o})`;x.fill()};
(function loop(t){x.clearRect(0,0,W,H);if(!document.hidden){
for(const k of f){k.y-=k.v;if(k.y<0)k.y=1;dot(k.x*W+Math.sin(t/1400+k.p)*18,k.y*H,k.r,.25+.4*Math.abs(Math.sin(t/900+k.p)))}
burst=burst.filter(b=>b.l>0);for(const b of burst){b.x+=b.dx;b.y+=b.dy;b.dy+=.09;b.l-=.018;dot(b.x,b.y,2.2,Math.max(b.l,0))}}
requestAnimationFrame(loop)})(0);
addEventListener("click",e=>{const b=e.target.closest("#go,#in-save,#tpl-save,#set-save");if(!b||!e.clientX)return;
for(let i=0;i<34;i++){const a=Math.random()*6.3,s=1+Math.random()*4;burst.push({x:e.clientX,y:e.clientY,dx:Math.cos(a)*s,dy:Math.sin(a)*s-2,l:1})}});
addEventListener("pointermove",e=>{const k=e.target.closest&&e.target.closest(".card");if(!k)return;const r=k.getBoundingClientRect();k.style.setProperty("--mx",e.clientX-r.left+"px");k.style.setProperty("--my",e.clientY-r.top+"px")});
})();
