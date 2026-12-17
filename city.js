const $=s=>document.querySelector(s)
const root=$('#town'), canvas=$('canvas'), bg=document.createElement('canvas')
let ctx, W,H,ground,small,night,manual=false,paused=false,t=0,prev=0
const raw='https://raw.githubusercontent.com/HUMBLE25/HUMBLE25/main/assets/'
const tools=['Rust','Python','TypeScript','React','Docker','PostgreSQL']
const detail=['메모리 안전성과 성능을 함께 다루는 시스템 프로그래밍 언어','데이터 분석과 자동화에 사용하는 프로그래밍 언어','JavaScript에 정적 타입을 더한 언어','컴포넌트로 사용자 인터페이스를 만드는 라이브러리','애플리케이션과 실행 환경을 컨테이너로 패키징하는 도구','트랜잭션과 복잡한 쿼리를 지원하는 관계형 데이터베이스']
const links=['rust-lang.org','python.org','typescriptlang.org','react.dev','docker.com','postgresql.org']
const dialog=$('dialog')
function show(tag,title,body,img,link,label){
 $('#portrait').classList.toggle('full-dog',title==='장풍이')
 $('#portrait').alt=title==='장풍이'?'강가에 앉은 레고 장풍이 전신':''
 $('#portrait').hidden=!img
 if(img)$('#portrait').src=img
 $('dialog small').textContent=tag
 $('dialog h2').textContent=title
 $('dialog p').textContent=body
 $('dialog a').hidden=!link
 if(link){$('dialog a').href=link;$('dialog a').textContent=label+' ↗'}
 dialog.showModal()
}
$('#close').onclick=()=>dialog.close()
dialog.onclick=e=>{if(e.target===dialog&&e.target.getBoundingClientRect().top>e.clientY)dialog.close()}
function button(parent,content,click){
 let b=document.createElement('button');b.innerHTML=content;b.onclick=click;$(parent).append(b);return b
}
const pins=[...document.querySelectorAll('#buildings a')]
tools.forEach((n,i)=>button('#stack','<img alt="" src="img/'+n+'.png">'+n,()=>show('TOOLBOX / 0'+(i+1),n,detail[i]+'입니다.','img/'+n+'.png','https://'+links[i],'공식 사이트')))
const dogButton=$('#dog'),speech=$('#speech')
const lines=['안녕!', '같이 강 구경할래?', '노란 기차 봤어?', '여긴 RUTILE KOREA야!']
let portraitURL
dogButton.disabled=true
dogButton.onclick=()=>show('HUMBLE25 / GUIDE','장풍이','강가에 앉아 물결을 구경하는 장풍이예요. 가운데 주황색 로고가 있는 건물을 누르면 RUTILE KOREA 홈페이지가 열려요.',portraitURL)
let data=await (await fetch('fallback.json')).json()
function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
function ellipse(x,y,w,h,c){ctx.beginPath();ctx.ellipse(x,y,w,h,0,0,Math.PI*2);ctx.fillStyle=c;ctx.fill()}
function poly(c,...pts){ctx.beginPath();for(let i=0;i<pts.length;i+=2)ctx.lineTo(pts[i],pts[i+1]);ctx.closePath();ctx.fillStyle=c;ctx.fill()}
function shade(c,k){let v=parseInt(c.slice(1),16);return 'rgb('+[16,8,0].map(i=>Math.min(255,Math.round((v>>i&255)*k))).join(',')+')'}
function brick(x,y,w,h,c,n=0,d=9){
 let a=d*.58
 poly(shade(c,1.22),x,y,x+d,y-a,x+w+d,y-a,x+w,y)
 poly(shade(c,.62),x+w,y,x+w+d,y-a,x+w+d,y+h-a,x+w,y+h)
 rect(x,y,w,h,c);rect(x,y,w,1,'#ffffff42');rect(x,y+h-1,w,1,'#00000022')
 for(let i=0;i<n;i++){
 let u=x+d/2+w*(i+.5)/n,l=Math.min(d*.44,w/n*.36)
 ellipse(u,y-a*.48,l,l*.44,shade(c,.7));ellipse(u,y-a*.48-l*.4,l,l*.44,shade(c,1.24))
 }
}
function rng(i){let a=Math.sin(i*387.34)*32145;return a-Math.floor(a)}
function building(x,y,w,c,trim,cols,idx=-1){
 const bottom=ground-74
 brick(x,y,w,bottom-y,c,0,17)
 for(let j=0;y+16+j*27<bottom-2;j++){
 let v=y+15+j*27
 for(let k=0;k<cols;k++){
 let u=x+6+(w-8)*k/cols,z=(w-8)/cols-5
 rect(u,v,z,16,shade(c,.48))
 let lit=rng(x+17*j+k)
 rect(u+1,v+2,z-2,13,night?(lit>.5?'#ffdd82':lit>.3?'#7de1f8':'#223464'):(lit>.55?'#c3f6ff':'#5d9dd0'))
 rect(u+1,v+2,z-2,3,'#ffffff55')
 }
 rect(x,v+20,w,1,'#10213b44')
 for(let k=0;k<2;k++)rect(x+w+3+k*7,v-2-k*4,4,13,shade(c,.35))
 }
 brick(x-3,y-6,w+6,12,trim,cols,18)
 if(idx>=0){
 let b=pins[idx],cx=x+w/2+6
 b.style.left=cx/W*100+'%';b.style.top=(y-36)/H*100+'%'
 b.area=[x,y-18,x+w+16,bottom]
 let sy=y+41
 brick(x+8,sy,w-16,40,'#152646',0,4)
 ctx.fillStyle=['#ffb637','#62f4d8','#ffe489'][idx];ctx.font='bold 24px monospace';ctx.textAlign='center'
 if(idx===2){for(let j=0;j<4;j++)brick(x+w/2-28+j*15,sy+33-6*(j+1),11,6*(j+1),'#ffca48',1,4)}else ctx.fillText('</>',x+w/2,sy+28)
 for(let k=0;k<cols;k++)brick(x+k*w/cols,bottom-35,w/cols,13,k%2?'#fff1cf':trim,0,11)
 }
}
// Official mark from https://rutile.co.kr/rutile-mark.png
const mark=new Image()
mark.src='img/rutile-mark.png'
mark.decode().then(refresh).catch(()=>{})
function rutileTower(cx){
 const top=ground-(small?443:H===822?358:303),base=ground-75
 const width=small?190:238,x=cx-width/2-6,h=base-top
 const pin=pins[1]
 pin.style.left=(small?cx:x+width+10)/W*100+'%'
 pin.style.top=(top+(small?-23:3))/H*100+'%'
 pin.area=[x,top-16,x+width+20,base]
 ctx.save()
 ctx.translate(x,top)
 const stone=night?'#859bb9':'#e3eff3',rim=night?'#89eaff':'#fcffff'
 const orange=night?'#ffad43':'#ed690e',steel=night?'#172949':'#16445c'
 // Glass curtain wall with river reflections and recessed office lights.
 function glass(l,y,w,b,cols,rows){
  brick(l,y,w,b-y,steel,0,20)
  const sky=ctx.createLinearGradient(0,y,0,b)
  sky.addColorStop(0,night?'#345392':'#309bc7')
  sky.addColorStop(.55,night?'#172e58':'#9ee6f4')
  sky.addColorStop(1,night?'#0b1b36':'#26779d')
  rect(l,y,w,b-y,sky)
  const u=w/cols,v=(b-y)/rows
  for(let j=0;j<rows;j++){
   let a=y+j*v
   for(let i=0;i<cols;i++){
    const r=rng(i+31*j+l),p=l+i*u
    rect(p,a,u,v,night&&r>.57?(r>.83?'#fff1b7':'#ffbd60'):r>.5?'#14386038':'#ffffff15')
    rect(p,a+v-6,u,6,'#0c2c4c55')
    poly('#ffffff20',p,a,p+u,a,p,a+v*.63)
   }
   rect(l,a,w,3,steel)
   rect(l,a+3,w,1,'#ffffff8c')
   for(let i=0;i<3;i++)poly('#5586ab',l+w+i*6,a-i*3.5,l+w+i*6+5,a-i*3.5-3,l+w+i*6+5,a+v-i*3.5-7,l+w+i*6,a+v-i*3.5-4)
  }
  for(let i=0;i<=cols;i++){
   rect(l+i*u-2,y,4,b-y,steel)
   rect(l+i*u-2,y,1.5,b-y,rim)
  }
 }
 glass(0,55,width,h,small?10:12,Math.round((h-55)/26))
 // Projecting white crown and vertical fins.
 brick(-4,0,width+8,61,'#f7fcff',0,20)
 brick(-4,-3,width+8,6,stone,10,20)
 rect(-4,58,width+8,4,orange)
 if(mark.naturalWidth)ctx.drawImage(mark,12,12,54,38)
 ctx.fillStyle='#142d43';ctx.textAlign='center'
 const center=(width+53)/2
 ctx.font='900 31px Arial,sans-serif'
 ctx.fillText('RUTILE',center,32,width-87)
 ctx.font='bold 18px Arial,sans-serif'
 ctx.fillText('K O R E A',center,52,width-87)
 for(const p of [0,width-9])brick(p,62,9,h-62,stone,0,4)
 // Staggered planted terraces and the double-height lobby.
 function terrace(l,y,w){
  for(let i=3;i<w-12;i+=14){
   const size=7+Math.round(8*rng(i))
   brick(l+i,y-size,13,size,i%3?'#189171':'#37bc88',1,6)
  }
  brick(l-3,y,w+6,10,stone,0,12)
  rect(l-3,y+7,w+6,3,orange)
 }
 terrace(0,Math.round(h*.46),width*.42)
 terrace(width*.62,Math.round(h*.64),width*.38)
 glass(-7,h-48,width+14,h,10,1)
 brick(-12,h-51,width+24,9,stone,12,17)
 rect(-12,h-45,width+24,3,orange)
 brick(width*.3,h-38,width*.4,38,steel,0,5)
 for(let i=0;i<4;i++)rect(width*.3+4+i*(width*.4-4)/4,h-34,width*.1-5,34,night?'#ffdb8e':'#b9edfa')
 ctx.restore()
}
function logo(){
 const q=(small?.79:.407)*W/47
 let left=(W-q*47)/2,top=H*(small?.06:.07)+(small?56:innerWidth<1050?49:39)
 letters.forEach((a,i)=>a.split(' ').forEach((l,j)=>[...l].forEach((v,b)=>{
 if(v==='1')brick(left+(6*i+j)*q,top+b*q,q-.35,q-.35,i>=6?'#ffb625':night?'#d9efff':'#1c427a',!b?1:0,q*.35)
 })))
}
function tree(x,y,k){
 ctx.save();ctx.translate(x,y);ctx.scale(k,k)
 brick(-6,-42,12,42,'#83483d')
 for(let j=0;j<3;j++)brick(-27+j*7,-59-j*19,54-j*14,24,['#088876','#12b58d','#55dba1'][j],3-j,14)
 ctx.restore()
}
function paint(){
 small=innerWidth<=740;W=small?780:1440;H=small?1030:innerWidth<1050?822:704;ground=H-82
 canvas.width=bg.width=W*2;canvas.height=bg.height=H*2
 ctx=bg.getContext('2d');ctx.scale(2,2)
 root.classList.toggle('night',night)
 let sky=ctx.createLinearGradient(0,0,0,ground)
 ;(night?['#091631','#303674','#a379ad']:['#78ccfa','#b4eaff','#fff0be']).forEach((c,i)=>sky.addColorStop(i*.5,c))
 rect(0,0,W,H,sky)
 for(let i=0;i<100;i++){
 let x=rng(i)*W,y=rng(i+140)*ground*.7
 if(x>W*.23&&x<W*.77&&y<ground*.48)continue
 if(night||i%7===0){rect(x,y,3,3,'#ffffffb3');if(i%4===0){rect(x-4,y+1,11,1,'white');rect(x+1,y-4,1,11,'white')}}
 }
 let sx=W*.86,sy=small?327:106
 for(let j=-4;j<=4;j++){let n=Math.round(Math.sqrt(21-j*j));rect(sx-n*10,sy+j*10,n*20,10,night?'#fff6c7':'#ffce4b')}
 for(let [x,y] of (small?[[40,330],[530,386]]:[[42,160],[243,83],[1040,209],[1300,175],[340,281]])){
 for(let [dx,dy,w] of [[0,0,132],[19,-16,82],[50,-32,36]])brick(x+dx,y+dy,w,17,night?'#45477d':'#f3ffff',3,7)
 }
 logo()
 for(let j=0;j<2;j++)for(let x=0;x<W;x+=18){
 let h=ground*(.26+j*.04)+Math.sin(x*.012+j)*37+rng(x)*11
 rect(x,ground-h,18,h,night?['#495085','#383e70'][j]:['#8bcad7','#75b3c5'][j])
 }
 let step=W/data.weeks.length
 data.weeks.forEach((v,i)=>{
 let h=(small?295:209)+Math.round(7.2*Math.sqrt(v)),x=i*step
 rect(x,ground-h,step-1,h,night?'#26345e':'#5187ad')
 for(let r=0;r<h-16;r+=12)for(let a=3;a<step-4;a+=8)if(rng(x+r+a)>.47)rect(x+a,ground-h+r+6,4,6,night?'#ffd985':'#a7e3ef')
 })
 let tx=W*(small?.68:.804),ty=small?390:123
 brick(tx-11,ty+116,22,ground-ty-120,'#e5edff')
 for(let [y,w,h,c] of [[0,5,52,'#f95755'],[42,12,24,'#fffbe3'],[61,24,14,'#f55041'],[73,55,14,'#fef4de'],[86,74,15,'#fa5149'],[100,65,22,'#274174'],[121,83,10,'#ffb82c'],[131,39,18,'#fff1db']])brick(tx-w/2,ty+y,w,h,c,0,8)
 for(let j=-3;j<=3;j++)rect(tx+j*9-2,ty+104,5,13,'#74efff')
 for(let i=0;i<W/98;i++){
 let y=ground-157-rng(i+1)*65
 building(i*98-30,y,84,['#426fc1','#269ea2','#7667be','#e46c4a'][i%4],['#62cdee','#6aeac2','#ff98b3','#ffcd61'][i%4],4)
 }
 let centers=small?[.17,.49,.81]:[.216,.49,.738]
 centers.forEach((f,i)=>{
 if(i===1)return rutileTower(W*f)
 let w=small?158:i===0?142:140,y=ground-(i===0?286:309)
 building(W*f-w/2-6,y,w,['#e85843','#127c88','#684dbe'][i],['#ffc039','#62ebe0','#ff93b5'][i],6,i)
 })
 for(let i=0;i<14;i++){let x=i*W/13;if(centers.every(f=>Math.abs(f*W-x)>80))tree(x,ground-63,.76+.46*rng(i))}
 rect(0,ground-80,W,47,'#33486e')
 for(let x=0;x<W;x+=52)brick(x,ground-29,51,40,night?'#58658a':'#95abc7',2,11)
 rect(0,ground+10,W,72,night?'#102946':'#258cb8')
 for(let i=0;i<175;i++)rect(W*rng(i),ground+14+65*rng(i+6),4+39*rng(i+3),3,night?'#375278':'#56b5d4')
 for(let x=0;x<W;x+=78)brick(x,H-19,77,21,'#153952',4,14)
}
const letters=['1111111 0001000 0001000 0001000 1111111','1111110 0000001 0000001 0000001 1111110','1111111 0100000 0011000 0100000 1111111','1111111 1001001 1001001 1001001 0110110','1111111 0000001 0000001 0000001 0000001','1111111 1001001 1001001 1001001 1001001','1001111 1001001 1001001 1001001 1111001','1111001 1001001 1001001 1001001 1001111']
// Reuse the portrait as a head sprite. Key out its sky-blue backdrop once.
const head=document.createElement('canvas')
const seated=document.createElement('canvas')
const body=new Image()
body.src='img/jangpung-body.webp'
const face=$('.brand img')
Promise.all([face.decode(),body.decode()]).then(()=>{
 head.width=head.height=512
 const c=head.getContext('2d')
 c.drawImage(face,0,0,512,512)
 const pixels=c.getImageData(0,0,512,512),p=pixels.data
 for(let i=0;i<p.length;i+=4){
  const blue=p[i+2]-p[i]
  if(p[i+2]>115 && p[i+1]-p[i]>12)p[i+3]=255*Math.min(1,Math.max(0,(60-blue)/33))
 }
 c.putImageData(pixels,0,0)
 // Compose once, so the riverbank and the dialog share the same pose.
 seated.width=480
 seated.height=600
 const sprite=seated.getContext('2d')
 sprite.setTransform(4,0,0,4,240,574)
 sprite.imageSmoothingQuality='high'
 sprite.drawImage(body,-43,-82,88,88)
 sprite.translate(0,-96)
 sprite.rotate(-.38) // Level the original tilted portrait.
 sprite.drawImage(head,-56,-52,112,112)
 portraitURL=seated.toDataURL('image/webp',.95)
 dogButton.disabled=false
 if(paused)draw(performance.now())
}).catch(()=>{})
function dog(x,y,k){
 if(!portraitURL)return
 ctx.save()
 ctx.translate(x,y);ctx.scale(k,k)
 ellipse(0,-2,38,6,'#12203966')
 ctx.imageSmoothingEnabled=true
 ctx.imageSmoothingQuality='high'
 ctx.drawImage(seated,-60,-143.5,120,150)
 ctx.restore()
 const line=lines[Math.floor(t/5)%lines.length]
 if(speech.textContent!==line)speech.textContent=line
}
function draw(now){
 if(!paused)t+=Math.min(.05,(now-prev)/1000)
 prev=now
 ctx=canvas.getContext('2d');ctx.setTransform(2,0,0,2,0,0);ctx.drawImage(bg,0,0,W,H)
 let x=((t*122+W*.44)%(W+488))-484
 for(let j=0;j<4;j++){
 let u=x+121*j,y=ground-88
 brick(u,y,118,43,'#ffb522',5,10);rect(u,y+10,118,20,'#df4533')
 for(let a=0;a<6;a++){rect(u+6+a*18,y+8,15,19,'#1d3558');rect(u+8+a*18,y+10,11,14,a%3?'#fff2bb':'#90daf1')}
 for(let a of [16,96])ellipse(u+a,y+43,7,7,'#131d35')
 }
 rect(0,ground-40,W,6,'#1e2945')
 for(let i=0;i<18;i++)rect((i*W/18+t*35)%W,ground+19+i%5*8,22,3,i%4?'#84deeb':'#ffce64')
 const k=small?1.18:1,dx=W*.67
 dog(dx,ground+3,k)
 Object.assign(dogButton.style,{left:dx/W*100+'%',top:(ground-67*k)/H*100+'%',width:118*k/W*100+'%',height:143*k/H*100+'%'})
 if(!paused)requestAnimationFrame(draw)
}
function refresh(){paint();if(paused)draw(performance.now())}
function clock(){
 let d=new Date(Date.now()+9*3600000),h=d.getUTCHours()
 $('time').textContent='SEOUL  '+d.toISOString().slice(11,16)
 if(!manual&&night!==(h<6||h>=18)){night=h<6||h>=18;refresh()}
 $('#mode').textContent=night?'☀ 낮':'☾ 밤'
}
$('#mode').onclick=()=>{manual=true;night=!night;clock();refresh()}
$('#play').onclick=e=>{
 paused=!paused;e.currentTarget.textContent=paused?'▶':'Ⅱ';e.currentTarget.setAttribute('aria-label',paused?'재생':'일시 정지');root.classList.toggle('paused',paused)
 if(!paused)requestAnimationFrame(draw)
}
function hit(e){
 let r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*W,y=(e.clientY-r.top)/r.height*H
 return pins.find(({area:[l,a,b,c]})=>x>=l&&x<=b&&y>=a&&y<=c)
}
canvas.onpointermove=e=>canvas.style.cursor=hit(e)?'pointer':'default'
canvas.onclick=e=>hit(e)?.click()
window.onresize=refresh
clock();setInterval(clock,15000);requestAnimationFrame(draw)
async function sync(){
 try{
 let result=await fetch(raw+'city.json?hour='+Math.floor(Date.now()/3600000),{cache:'no-store'})
 if(!result.ok)return
 let next=await result.json()
 if((next.date>data.date||next.date===data.date&&next.total>=data.total)&&next.weeks.reduce((a,b)=>a+b,0)===next.total){
 data=next;refresh();$('.map').src=raw+'contributions.svg?date='+data.date+'-'+data.total
 }
 }catch{ /* Keep the bundled snapshot when GitHub is unreachable. */ }
}
sync();setInterval(sync,3600000)
