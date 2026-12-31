// Local-only bouquet and 9:16 Story editor
let chosen=[],withPhotos=false,design,version=0
const settings={
 arrangement:['Arrangement',['Round','Fan','Tall']],size:['Bouquet size','range',75,114],
 paper:['Wrapping',['Folded','Cone','Bare stems']],wrap:['Paper colour','color'],lining:['Inner paper','color'],
 ribbon:['Ribbon',['Bow','Band','None']],tie:['Ribbon colour','color'],
 time:['Time of day',Object.values(backgrounds)],back:['Backdrop',['Garden','Watercolour','Solid']],base:['Solid colour','color'],
 border:['Border',['Fine gold','Ivory','None']],spark:['Fireflies','checkbox'],
 title:['Title','text',28],note:['Dedication','text',52],font:['Lettering',['Storybook','Handwritten','Classic']],ink:['Text colour','color'],
 style:['Photo edges',['Polaroid','Gold','Plain']],fit:['Photo fit',['Whole photo','Fill frame']]
}
const defaults={arrangement:'Round',size:100,paper:'Folded',wrap:'#e9b697',lining:'#fff0cf',ribbon:'Bow',tie:'#a33351',back:'Garden',base:'#26344d',border:'Fine gold',spark:true,title:'For Divi',note:'happy new year, 2027 ♡',font:'Storybook',ink:'#fff5d8',style:'Polaroid',fit:'Whole photo'}
function controls(names){
 return names.split(' ').map(id=>{
 let [label,type,min,max]=settings[id],ctrl
 if(Array.isArray(type))ctrl='<select>'+type.map(v=>'<option>'+v+'</option>').join('')+'</select>'
 else ctrl='<input type="'+type+'" '+(type==='text'?'maxlength="'+min+'"':type==='range'?'min="'+min+'" max="'+max+'"':'')+'>'
 return '<label>'+label+ctrl.replace(/^(<\w+)/,'$1 id="opt-'+id+'"')+'</label>'
 }).join('')
}
function studio(){
 chosen=[];withPhotos=false
 design=Object.assign({},defaults,{time:backgrounds[state.time]},state.design)
 show('<div id="preview"><canvas width="540" height="960" aria-label="Story preview"></canvas><div class="actions"><button id="download" class="primary">Save PNG</button><button id="share">Share</button></div><div id="status" role="status"></div></div>'+
 '<div id="settings"><div class="bar"><h2>Bouquet studio</h2><button id="done">Done</button></div>'+
 '<div class="modes"><button id="just" class="active">Only bouquet</button><button id="both">Bouquet + photos</button></div>'+
 '<div id="selection" hidden><span>Tap photos in the order you want.</span><div id="choices" class="gallery"></div>'+controls('style fit')+'</div>'+
 [['Wrapping & ribbon','paper wrap lining ribbon tie arrangement size'],['Background & time','time back base border spark'],['Your message','title note font ink']].map(([name,ids],i)=>'<details '+(i?'':'open')+'><summary>'+name+'</summary>'+controls(ids)+'</details>').join('')+
 '<button id="reset" class="wide">Reset style</button></div>','studio',bouquet)
 $('done').onclick=bouquet
 for(let k of state.picked){
 let b=document.createElement('button');b.innerHTML='<img src="'+asset(k)+'" alt="Memory '+(k+1)+'">';b.setAttribute('aria-pressed','false')
 b.onclick=()=>{if(chosen.includes(k))chosen=chosen.filter(n=>n!==k);else chosen.push(k)
 b.classList.toggle('chosen',chosen.includes(k));b.setAttribute('aria-pressed',chosen.includes(k));redraw()}
 $('choices').append(b)
 }
 function mode(on){withPhotos=on;$('just').classList.toggle('active',!on);$('both').classList.toggle('active',on);$('selection').hidden=!on;redraw()}
 $('just').onclick=()=>mode(false);$('both').onclick=()=>mode(true)
 function loadForm(){
 for(let id in settings){
 let f=$('opt-'+id),prop=f.type==='checkbox'?'checked':'value'
 f[prop]=design[id]
 f.oninput=()=>{design[id]=f[prop];state.design={...design};save();redraw()}
 }
 }
 $('reset').onclick=()=>{state.design={};design={...defaults,time:backgrounds[state.time]};save();loadForm();redraw()}
 $('download').onclick=()=>exportImage(false)
 $('share').onclick=()=>exportImage(true)
 loadForm();redraw()
}
function asset(n){return window.packed ? window.packed[n] : n+'.webp'}
const art=new Map()
function read(n){
 if(!art.has(n))art.set(n,new Promise((resolve,reject)=>{
 let img=new Image();img.onload=()=>{if(typeof n==='number'){let small=document.createElement('canvas');let ratio=Math.min(1,600/Math.max(img.width,img.height));small.width=Math.round(img.width*ratio);small.height=Math.round(img.height*ratio);small.getContext('2d').drawImage(img,0,0,small.width,small.height);resolve(small)}else resolve(img)};img.onerror=()=>{art.delete(n);reject(Error('Image unavailable'))};img.src=asset(n)
 }))
 return art.get(n)
}
function redraw(){
 let seq=++version
 $('status').textContent=withPhotos&&!chosen.length?'Choose at least one photo.':''
 requestAnimationFrame(async()=>{
 if(seq!==version||!$('preview'))return
 try{await paint(card.querySelector('canvas'),{...design},withPhotos?chosen.slice():[],seq)}
 catch(e){if($('status'))$('status').textContent='Couldn’t load an image. Try again.'}
 })
}
async function exportImage(share){
 if(withPhotos&&!chosen.length){$('status').textContent='Choose a photo first.';return}
 let target=$('status'),settingsPane=$('settings')
 target.textContent='Preparing your Story…'
 settingsPane.inert=true
 $('share').disabled=$('download').disabled=true
 try{
 let canvas=document.createElement('canvas');canvas.width=1080;canvas.height=1920
 await paint(canvas,{...design},withPhotos?chosen.slice():[])
 let blob=await new Promise(done=>canvas.toBlob(done,'image/png'));canvas.width=1
 if(!blob)throw Error()
 let name='Moonlit-Bouquet.png'
 if(share&&navigator.share&&navigator.canShare&&window.File){
 let files=[new File([blob],name,{type:blob.type})]
 if(navigator.canShare({files})){
 try{await navigator.share({files});target.textContent='';return}
 catch(e){if(e.name==='AbortError'){target.textContent='Sharing cancelled.';return}}
 }
 }
 let a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.append(a);a.click();a.remove()
 setTimeout(()=>URL.revokeObjectURL(a.href),60000)
 target.textContent=share?'Share unavailable. Add the downloaded PNG to Stories.':'1080 × 1920 PNG ready for Stories.'
 }catch(e){target.textContent='Open on GitHub Pages or use the standalone file to save.'}
 finally{settingsPane.inert=false;if($('share'))$('share').disabled=$('download').disabled=false}
}
async function paint(canvas,d,pics,seq){
 let t=Object.keys(backgrounds).find(k=>backgrounds[k]===d.time)
 const [bg,sun,tilt,photos]=await Promise.all([d.back==='Garden'?read(t):null,read('plant0'),read('plant1'),Promise.all(pics.map(read)),document.fonts.ready])
 if(seq&&seq!==version)return
 const c=canvas.getContext('2d'),z=canvas.width/1080
 c.setTransform(z,0,0,z,0,0);c.imageSmoothingQuality='high'
 const fill=(color,x=0,y=0,w=1080,h=1920)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
 const grad=(x,y,u,v,...colors)=>{let g=c.createLinearGradient(x,y,u,v);colors.forEach((s,i)=>g.addColorStop(i/(colors.length-1),s));return g}
 const path=(s,f,edge,w=2)=>{let p=new Path2D(s);if(f){c.fillStyle=f;c.fill(p)}if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke(p)}}
 const dot=(x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,7);c.fill()}
 const pal={meadow:['#101633','#374477','#214746'],day:['#7098bc','#ffedc6','#6d9272'],dusk:['#704972','#ffa785','#734a54']}[t]
 if(bg){
 c.drawImage(bg,0,0,bg.width*.375,bg.height,0,0,1080,1920)
 fill(grad(0,0,0,1920,'#0b102f55','#0b112247','#07112399'))
 }else if(d.back==='Solid')fill(d.base)
 else{
 fill(grad(0,0,0,1920,...pal))
 for(let i=0;i<200;i++)dot((i*431)%1080,(i*703)%1920,50+i%160,i%2?'#fff6dd09':'#54336309')
 }
 if(d.spark)for(let i=1;i<44;i++){
 let x=(i*5137)%1030+25,y=(i*723)%1810+55
 dot(x,y,12,'#ffd68527');dot(x,y,2+i%4,'#ffedaa')
 if(i%4===0){fill('#fff2bd',x-1,y-14,2,28);fill('#fff2bd',x-10,y-1,20,2)}
 }
 if(d.border!=='None'){
 c.strokeStyle=d.border==='Ivory'?'#fff9ed':'#f5d793';c.lineWidth=3;c.strokeRect(40,42,1000,1836)
 c.lineWidth=1;c.strokeRect(51,53,978,1814)
 }
 const count=photos.length,cols=count<=3?count:count<=6?3:4,rows=count?Math.ceil(count/cols):0
 function textLine(str,y,size,font){
 c.save();c.textAlign='center';c.textBaseline='middle';c.fillStyle=d.ink;c.shadowColor='#1c1025c9';c.shadowBlur=9*z;c.shadowOffsetY=4*z
 do{c.font=size--+'px '+font}while(c.measureText(str).width>880&&size>24)
 c.fillText(str,540,y,898);c.restore()
 }
 textLine(d.title,rows?214:316,rows?127:162,{Storybook:'Moon',Handwritten:'Ink',Classic:'Georgia,serif'}[d.font])
 if(rows)textLine(d.note,323,59,'Ink')
 else textLine(d.note,1590,76,'Ink')
 // Arrange the collected flowers around a tied stem bundle.
 c.save();c.translate(540,[1000,844,765,694][rows])
 const scale=[.97,.73,.60,.54][rows]*d.size/100;c.scale(scale,scale)
 let n=state.picked.length,p=d.wrap,L=d.lining,R=d.tie
 const bare=d.paper==='Bare stems',fold=d.paper==='Folded'
 if(!bare){
 path('M-402 -184L-187 -366L22 -296L200 -375L395 -162L63 283L-52 280Z',L,'#fff1cd',5)
 path('M-400 -184L-187 -361L-67 190Z','#4d20242a')
 path('M397 -160L200 -370L72 186Z','#4d202428')
 }
 const layers=n<=3?[n]:n<=5?[n-2,2]:n<=8?[Math.ceil(n/2),Math.floor(n/2)]:[Math.ceil(n/3),Math.ceil((n-1)/3),Math.floor(n/3)]
 let stems=[]
 layers.forEach((num,l)=>{
 for(let i=0;i<num;i++){
 let f=num===1?0:2*i/(num-1)-1
 let x=f*Math.min(297,(num-1)*107)*(d.arrangement==='Tall'?.74:d.arrangement==='Fan'?1.13:1)*(1-l*.138)
 let y=-243-(layers.length-1)*89+144*l+f*f*(d.arrangement==='Fan'?12:l===2?7:58)+(i%2)*14
 if(d.arrangement==='Tall')y-=60*(1-Math.abs(f))
 stems.push({x,y})
 }
 })
 for(let {x,y} of stems){
 path('M'+x+' '+y+' Q'+x*.35+' 56 0 215 L'+(-x*.25+20)+' 445',null,'#355231',15)
 path('M'+(x+3)+' '+y+' Q'+(x*.35+4)+' 56 5 215 L'+(-x*.25+25)+' 445',null,'#9baf66',4)
 }
 for(let i=0;i<18;i++){
 c.save();c.translate(0,110);c.rotate((i%2?-1:1)*(.27+i*.045))
 let len=310+(i*71)%158
 path('M0 0 Q-105 -161 0 -'+len+' Q106 -190 0 0',grad(-45,0,50,0,'#26452d','#839145','#2c5733'))
 path('M0 0 L0 -'+(len-14),null,'#c3ca7d77',3);c.restore()
 }
 stems.forEach(({x,y},i)=>{
 c.save();c.translate(x,y);c.rotate(x/1150);if(x<0)c.scale(-1,1)
 let w=n===1?510:n<=2?420:n<=5?335:282
 let img=i%3===1?tilt:sun
 c.drawImage(img,-w*.5,-w*.37,w,w*.96);c.restore()
 })
 if(!bare){
 path('M-54 191L-151 469L123 505L61 197Z',p,L,4);path('M-54 191L-151 469L123 505L61 197Z',grad(-120,0,100,0,'#fff7e380','#fff6e615','#54202449','#fff7ec33'))
 path('M-20 200L-50 484L94 501Z','#4b22273c')
 path(fold?'M-412 -187L-166 -22L78 191L-61 247Z':'M-407 -175Q-342 -21 298 -96L65 231L-65 229Z',p,L,6)
 path('M409 -177Q282 -58 -71 190L64 248Z',p,L,5)
 path('M-72 191L410 -174L103 203L59 239Z',grad(10,180,350,-78,'#3c14263d','#ffffff18','#ffefd933'));path('M-56 194L345 -110L88 191',null,'#fff3c999',2)
 if(fold){path('M-412 -187L-166 -22L78 191L-61 247Z',grad(-350,-100,-60,140,'#fffbe664','#fff7e407','#62262344'));path('M-412 -187L-160 -9L-68 204Z','#fff7e453');path('M-364 -142L-157 6L-72 178Z',null,'#fff3c999',2)}
 }
 if(d.ribbon!=='None'){
 c.save();c.translate(0,218)
 path('M-85 -34Q0 -13 85 -35L83 31Q0 48 -83 31Z',R)
 if(d.ribbon==='Bow')for(let sign of [-1,1]){
 c.save();c.scale(sign,1)
 path('M-4 4Q87 40 141 234L158 188L201 203Q127 60 24 -18Z',R)
 path('M0 0C207 -185 250 124 0 13Z',R,'#fff2df66',3)
 path('M7 8Q158 -47 158 17Q100 65 7 8','#350d3044')
 path('M0 3Q121 -91 153 -34',null,'#fff2df44',8);c.restore()
 }
 path('M-20 -25Q0 -32 25 -21L21 25L-22 20Z',R,'#fff4e766',3);c.restore()
 }
 c.restore()
 if(count){
 let height=[0,437,622,742][rows],rowH=height/rows,cell=Math.min(409,926/cols)
 photos.forEach((img,i)=>{
 let row=Math.floor(i/cols),x=540+(i%cols-(Math.min(cols,count-row*cols)-1)/2)*cell,y=1720-height+(row+.5)*rowH
 let pol=d.style==='Polaroid',pad=pol?11:d.style==='Gold'?5:0
 let w=cell-20,h=rowH-21;if(d.fit==='Whole photo'){let aspect=img.width/img.height;w=Math.min(w,h*aspect+12);h=Math.min(h,w/aspect+14)}
 c.save();c.translate(x,y);c.rotate(i%2?.035:-.035)
 if(pad)fill(pol?'#fffaf0':'#efcf84',-w/2,-h/2,w,h)
 w-=pad*2;h-=pad*(pol?3.4:2);if(pol)c.translate(0,-pad*.7)
 c.beginPath();c.rect(-w/2,-h/2,w,h);c.clip()
 let factor=(d.fit==='Whole photo'?Math.min:Math.max)(w/img.width,h/img.height),iw=img.width*factor,ih=img.height*factor
 c.drawImage(img,-iw/2,-ih/2,iw,ih);c.restore()
 })
 }
}
