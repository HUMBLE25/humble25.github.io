const $=s=>document.querySelector(s)
const root=$('#town'), canvas=$('canvas'), bg=document.createElement('canvas')
let ctx, W,H,ground,small,night,manual=false,paused=false,t=0,prev=0
const user='https://github.com/HUMBLE25'
const raw='https://raw.githubusercontent.com/HUMBLE25/HUMBLE25/main/assets/'
const projects=[
 ['FocusOn','Java','우선순위를 정하고 목표를 관리하면서 지금 가장 중요한 일에 집중하도록 돕는 서비스입니다.','FocusOn'],
 ['Brick City','JavaScript · Canvas','장풍이가 산책하는 브릭 도시입니다. 매일 GitHub 기여 기록에 따라 뒷줄의 건물 높이가 달라집니다.','humble25.github.io'],
 ['ZIP Parser','Python','ZIP 파일 내부 구조를 이해하기 위해 만든 파서입니다. 압축 파일을 구성하는 데이터를 살펴볼 수 있습니다.','ZIP_file_parser']]
const tools=['Rust','Python','TypeScript','React','Docker','PostgreSQL']
const detail=['메모리 안전성과 성능을 함께 다루는 시스템 프로그래밍 언어','데이터 분석과 자동화에 사용하는 프로그래밍 언어','JavaScript에 정적 타입을 더한 언어','컴포넌트로 사용자 인터페이스를 만드는 라이브러리','애플리케이션과 실행 환경을 컨테이너로 패키징하는 도구','트랜잭션과 복잡한 쿼리를 지원하는 관계형 데이터베이스']
const links=['rust-lang.org','python.org','typescriptlang.org','react.dev','docker.com','postgresql.org']
const dialog=$('dialog')
function show(tag,title,body,img,link,label){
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
let pins=projects.map(([title,lang,desc,path],i)=>button('#projects','<i>0'+(i+1)+'</i> '+title+' ↗',()=>show('PROJECT 0'+(i+1)+' / '+lang,title,desc,null,user+'/'+path,'저장소 보기')))
tools.forEach((n,i)=>button('#stack','<img alt="" src="img/'+n+'.png">'+n,()=>show('TOOLBOX / 0'+(i+1),n,detail[i]+'입니다.','img/'+n+'.png','https://'+links[i],'공식 사이트')))
$('#dog').onclick=()=>show('BRICK CITY / GUIDE','장풍이','도시를 산책하는 장풍이예요. 번호가 붙은 건물을 눌러 프로젝트를 구경해 보세요.','img/dog.jpg')
let data=await (await fetch('fallback.json')).json()
function status(){
 $('#stats').textContent=data.total.toLocaleString('en-US')+' CONTRIBUTIONS ↗'
 $('#growth').textContent=data.date+' 기준 · 뒷줄의 건물 한 채는 한 주를 나타냅니다. 기여가 많을수록 더 높이 쌓입니다.'
}
$('#stats').onclick=()=>show('GITHUB / '+data.date,'기여 '+data.total.toLocaleString('en-US')+'건','최근 1년간 공개 활동과 익명으로 집계된 비공개 활동을 합산했습니다. 이번 주에는 '+data.weeks.at(-1)+'건을 쌓았습니다.',null,user,'GitHub 프로필')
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
 b.setAttribute('aria-label',projects[idx][0]+' 프로젝트')
 b.area=[x,y-18,x+w+16,bottom]
 let sy=y+41
 brick(x+8,sy,w-16,40,'#152646',0,4)
 ctx.fillStyle=['#ffb637','#62f4d8','#ffe489'][idx];ctx.font='bold 24px monospace';ctx.textAlign='center'
 ctx.fillText(['✓','</>','.zip'][idx],x+w/2,sy+28)
 for(let k=0;k<cols;k++)brick(x+k*w/cols,bottom-35,w/cols,13,k%2?'#fff1cf':trim,0,11)
 }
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
 let w=small?158:[142,168,140][i],y=ground-[286,239,309][i]
 building(W*f-w/2-6,y,w,['#e85843','#236ab0','#684dbe'][i],['#ffc039','#62ebe0','#ff93b5'][i],6,i)
 })
 for(let i=0;i<14;i++){let x=i*W/13;if(centers.every(f=>Math.abs(f*W-x)>80))tree(x,ground-63,.76+.46*rng(i))}
 rect(0,ground-80,W,47,'#33486e')
 for(let x=0;x<W;x+=52)brick(x,ground-29,51,40,night?'#58658a':'#95abc7',2,11)
 rect(0,ground+10,W,72,night?'#102946':'#258cb8')
 for(let i=0;i<175;i++)rect(W*rng(i),ground+14+65*rng(i+6),4+39*rng(i+3),3,night?'#375278':'#56b5d4')
 for(let x=0;x<W;x+=78)brick(x,H-19,77,21,'#153952',4,14)
}
const letters=['1111111 0001000 0001000 0001000 1111111','1111110 0000001 0000001 0000001 1111110','1111111 0100000 0011000 0100000 1111111','1111111 1001001 1001001 1001001 0110110','1111111 0000001 0000001 0000001 0000001','1111111 1001001 1001001 1001001 1001001','1001111 1001001 1001001 1001001 1111001','1111001 1001001 1001001 1001001 1001111']
function dog(x,y,k){
 let move=Math.sin(t*12),bob=Math.abs(move)*3
 ctx.save();ctx.translate(x,y);ctx.scale(k,k)
 ellipse(0,1,42,6,'#12203966')
 let fur='#1b2030',silver='#aaa499'
 for(let j=0;j<4;j++){
 let leg=(j%2?19:-22)+(j<2?-2:5)+(j===0||j===3?move:-move)*5
 brick(leg,-18-bob,9,16,fur,0,4);brick(leg,-6,10,6,silver,0,4)
 }
 ctx.translate(0,-bob)
 brick(-31,-39,58,24,fur,4,9)
 brick(-36,-45,9,18,fur,1,6);brick(-42,-50+move*3,10,11,fur,1,5)
 brick(13,-43,16,22,'#ec453a',0,6)
 brick(8,-68,38,37,fur,3,9)
 brick(3,-62,12,28,'#101725',1,6);brick(42,-61,10,26,'#111726',1,6)
 for(let i of [19,36]){rect(i,-59,7,3,silver);rect(i,-54,6,7,'#050611');rect(i+2,-54,3,3,'white')}
 brick(23,-44,18,12,'#94877e',0,3);rect(27,-45,11,6,'#0d1019');rect(30,-34,6,4,'#ff7d86')
 let heart=['0110110','1111111','1111111','0111110','0011100','0001000']
 heart.forEach((row,j)=>[...row].forEach((b,i)=>{if(b==='1')rect(18+i*3,-104+j*3+move*2,3,3,'#ff4560')}))
 ctx.restore()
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
 let k=small?1.42:1,dx=((t*69+W*.63)%(W+160))-80
 dog(dx,ground+3,k)
 Object.assign($('#dog').style,{left:dx/W*100+'%',top:(ground-40*k)/H*100+'%',width:100*k/W*100+'%',height:110*k/H*100+'%'})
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
status();clock();setInterval(clock,15000);requestAnimationFrame(draw)
async function sync(){
 try{
 let result=await fetch(raw+'city.json',{cache:'no-store'})
 if(!result.ok)return
 let next=await result.json()
 if(next.date>=data.date&&next.weeks.reduce((a,b)=>a+b,0)===next.total){
 data=next;status();refresh();$('.map').src=raw+'contributions.svg?date='+data.date
 }
 }catch{ /* Keep the bundled snapshot when GitHub is unreachable. */ }
}
sync();setInterval(sync,3600000)

