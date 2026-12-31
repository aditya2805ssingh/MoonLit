const captions = ["The iconic pout-off 💋","Close enough to share the same frame ♡","A favourite kind of mirror moment","A little imagined beginning. 🌷"];
captions.push("the way you’re peeking over my shoulder ♡","red, blue & that smile ♡","can we take this exact photo again in 2027?","new year’s resolution for you: spare my hair pls","that little nose scrunch wins every time","even the tiniest mirror fits us both","you brought the pout, i brought the thumbs up","you’re right next to the camera and i’m in another time zone 😭")
const wishes=["you make the most ordinary days worth saving.","i hope 2027 gives you a hundred reasons to do that nose scrunch.","your smile deserves its own sunflower.","next year, let’s take more photos where neither of us is ready.","you’re still the reigning pout champion.","i hope you get that one thing you’re quietly wishing for.","you’re my favourite part of every mirror selfie.","here’s to more hand squeezes in crowded places.","you make silly look so cute.","i want a whole year of ‘wait, one more picture’.","you look so pretty in purple, divi.","may your first laugh of 2027 be a really ugly one with me ♡"]
const $=s=>document.getElementById(s),world=$('world'),girl=$('girl'),card=$('card'),shade=$('shade')
const wide=matchMedia('(min-aspect-ratio:11/10)'),low=matchMedia('(prefers-reduced-motion:reduce)').matches
const backgrounds={meadow:'Moonlight',day:'Morning',dusk:'Sunset'},names=['The Cottage','The Bridge','The Swing']
const key='moonlit-divi-v2'
let state={picked:[],fruit:false,silk:false,time:'meadow',page:0,design:{}}
try{Object.assign(state,JSON.parse(localStorage.getItem(key)||'{}'))}catch{}
function save(){try{localStorage.setItem(key,JSON.stringify(state))}catch{}}
let moving,noting,highlight,prior,previous,seed=71,swiped=false,start
const rand=()=>((seed=seed*16807%2147483647)/2147483647)
const plants=[],areas=[],coords=[
[[16,57],[56,48],[78,71],[38,78],[86,54]],
[[72,54],[25,48],[47,69],[14,78],[84,77]],
[[39,51],[10,67],[87,61],[59,79],[34,73]]]
function announce(text){clearTimeout(noting);$('message').textContent=text;noting=setTimeout(()=>$('message').textContent='',3900)}
function stop(){clearTimeout(moving);girl.classList.remove('walk')}
function position(x,y,area=state.page){girl.style.left=(area*100+x)/3+'%';girl.style.top=y+'%'}
function walk(x,y,area,fn){
 stop();position(Math.max(8,Math.min(92,x)),Math.max(42,Math.min(79,y)),area)
 girl.classList.add('walk');moving=setTimeout(()=>{stop();if(fn)fn()},low?0:530)
}
function show(html,cls='',back=closeCard){
 stop();previous=back
 if(shade.hidden)prior=document.activeElement
 card.className=cls;card.innerHTML=html;shade.hidden=false;card.scrollTop=0;card.focus()
}
function closeCard(){if(card.dataset.tip){announce(card.dataset.tip);delete card.dataset.tip}shade.hidden=true;card.innerHTML='';if(prior)prior.focus({preventScroll:true})}
shade.onclick=e=>{if(e.target===shade)previous()}
document.addEventListener('keydown',e=>{
 if(!shade.hidden){
 if(e.key==='Escape')previous()
 if(e.key==='Tab'){let arr=Array.from(card.querySelectorAll('button,input,summary,select')).filter(n=>n.offsetWidth)
 if(e.shiftKey&&(document.activeElement===arr[0]||document.activeElement===card)){e.preventDefault();arr[arr.length-1].focus()}
 else if(!e.shiftKey&&document.activeElement===arr[arr.length-1]){e.preventDefault();arr[0].focus()}}
 }else if(!wide.matches&&['ArrowLeft','ArrowRight'].includes(e.key))go(e.key==='ArrowLeft'?-1:1)
})
function action(label,fn,cl='primary'){
 let btn=document.createElement('button');btn.textContent=label;btn.className=cl;btn.onclick=fn;card.append(btn);return btn
}
function letter(){delete card.dataset.tip;
 show('<small>JANUARY 1 · 2027</small><h2>happy new year, divi ♡</h2><p>i thought i’d pick one favourite picture of us. then i found the tiny mirror one. and the one where you’re pulling my hair. so yeah, you got a whole garden instead.</p><p>for 2027, i want more of those little moments. you reaching for my hand, us ruining a perfectly good photo by making faces, and then keeping it because it’s so us.</p><p>twelve flowers, one for every month ahead. i hope we fill another garden by december.</p><p class="writing">with love, aditya</p>')
 action('Make your bouquet',studio,'wide primary');action('Back to the garden',closeCard,'')
}
function photo(k,last=false,album=false){
 let back=album?bouquet:closeCard
 show('<img src="'+k+'.webp" alt="Memory '+(k+1)+'"><p>'+captions[k]+'</p>','photo',back)
 action(last?'Open your new year letter ♡':album?'Back to bouquet':'Keep exploring',last?letter:back)
}
function bouquet(){
 let n=state.picked.length
 show('<small>'+n+' OF 12 MEMORIES</small><h2>Your bouquet</h2>'+(n?'<div id="album" class="album gallery"></div>':'<p>Look for golden petals with a dark centre. Pick one to start your bouquet.</p>'))
 for(let k of state.picked){
 let b=document.createElement('button');b.setAttribute('aria-label','Open '+captions[k]);b.innerHTML='<img alt="" src="plant'+k%2+'.webp">';b.onclick=()=>photo(k,false,true);$('album').append(b)
 }
 if(n)action('Style & share bouquet',studio,'wide primary')
 if(n===12)action('New year letter',letter,'wide')
 let info=document.createElement('p');info.style.fontSize='14px';info.textContent='Secrets found  ·  '+(+state.fruit + +state.silk)+' / 2';card.append(info)
 if(state.fruit)action('Pineapple',()=>secret(true,true),'')
 if(state.silk)action('Silk Oreo',()=>secret(false,true),'')
 action('Back to garden',closeCard,'wide')
}
function secret(fruit,album=false){
 state[fruit?'fruit':'silk']=true;update()
 show(fruit?'<img class="secret" src="plant2.webp" alt="A tiny pineapple"><h2>you found the pineapple!</h2><p>i hid one ridiculous little fruit in a field of flowers. obviously you get to wear the crown now.</p>':'<img class="secret" src="silk.webp" alt="A Silk Oreo bar on a picnic blanket"><h2>saved you a square ♡</h2><p>one little wish for 2027. a picnic, a Silk Oreo, and you pretending we’re going to split it equally.</p>')
 action(album?'Back to bouquet':'Keep exploring',album?bouquet:closeCard)
}
function setTime(t){
 state.time=t;world.style.backgroundImage='url('+t+'.webp)';world.className=t;save()
}
$('clock').onclick=()=>{
 show('<small>GARDEN LIGHT</small><h2>Time of day</h2>')
 for(let t in backgrounds)action(backgrounds[t],()=>{setTime(t);closeCard()},'wide '+(state.time===t?'primary':''))
 action('Close',closeCard,'')
}
function here(){return state.picked.filter(i=>Math.floor(i/4)===state.page).length}
function update(){
 save();let n=state.picked.length
 $('place').textContent=names[state.page];$('total').textContent=n+' / 12'
 $('dots').innerHTML=Array.from({length:4},(_,i)=>'<i class="'+(i<here()?'on':'')+'"></i>').join('')
 $('prompt').textContent=n===12?'Your letter is in the bouquet':wide.matches?'Find the '+(12-n)+' hidden sunflower'+(n===11?'':'s'):here()===4?'Swipe to explore another garden':n===0?'Find 4 sunflowers here':'Find '+(4-here())+' more here'
 girl.classList.toggle('crowned',state.fruit)
 areas.forEach((a,j)=>{a.inert=!wide.matches&&j!==state.page;a.classList.toggle("offstage",a.inert)})
}
function go(delta){$('message').textContent='';
 stop();clearHint();state.page=(state.page+delta+3)%3
 world.style.transform='translateX('+(-state.page*100/3)+'%)'
 girl.style.transition='none';position([47,54,63][state.page],60);void girl.offsetWidth;girl.style.transition=''
 update()
}
function clearHint(){if(highlight)highlight.classList.remove('target')}
$('prev').onclick=()=>go(-1);$('next').onclick=()=>go(1);$('basket').onclick=bouquet
$('hint').onclick=()=>{
 clearHint()
 const p=plants.find(o=>!o.b.classList.contains('picked')&&o.a===state.page)||plants.find(o=>!o.b.classList.contains('picked'))||(!state.fruit&&plants.fruit)||(!state.silk&&plants.silk)
 if(!p)return announce('you found everything, divi ♡')
 if(p.a!==state.page&&!wide.matches)go(p.a-state.page)
 highlight=p.b;highlight.classList.add('target')
 let h=highlight;setTimeout(()=>h.classList.remove('target'),4700)
 announce(p===plants.fruit?'look for a tiny green crown':p===plants.silk?'someone packed a picnic…':'look inside the golden ring')
}
function setPlant(a,x,y,kind,k,size){
 const b=document.createElement('button'),sun=kind<2,extra=kind===2||kind===8
 b.className='spot '+(sun?'sun':extra?'bonus':'wild')
 b.setAttribute('aria-label',sun?'Sunflower '+(k+1):extra?'Garden secret':'Wildflower')
 let style='width:clamp(24px,'+size+'vh,60px);transform:rotate('+(rand()*28-14)+'deg) scaleX('+(rand()<.5?-1:1)+')'
 if(extra)style='width:clamp(25px,4.6vh,44px)'
 b.style.left=x+'%';b.style.top=y+'%'
 b.innerHTML='<img draggable="false" src="plant'+kind+'.webp" alt="" style="'+style+'">'
 areas[a].append(b)
 if(sun){plants.push({a,b});if(state.picked.includes(k))b.classList.add('picked')}
 if(extra)plants[kind===2?'fruit':'silk']={a,b}
 b.onclick=e=>{
 e.stopPropagation();if(swiped&&e.detail)return
 clearHint()
 let rect=b.getBoundingClientRect()
 walk(x+(x>50?-12:12),y,a,()=>{
 if(extra)return secret(kind===2)
 if(!sun)return announce(wishes[k%12])
 let fresh=!state.picked.includes(k)
 if(fresh){
 state.picked.push(k);b.classList.add('picked');update()
 if(!low)b.firstChild.animate([{opacity:0,scale:0},{opacity:.8,scale:1}],1000)
 let tip={1:'try a wildflower too, i left you notes',3:'my wish for 2027? more days with you.',6:'psst… a pineapple is hiding in the garden',9:'three more and there’s a letter for you',12:'happy new year, divi ♡'}[state.picked.length]
 if(tip&&state.picked.length<12)card.dataset.tip=tip
 }
 card.style.setProperty('--dx',rect.left-innerWidth/2+'px');card.style.setProperty('--dy',rect.top-innerHeight/2+'px')
 photo(k,fresh&&state.picked.length===12)
 })
 }
}
for(let a=0;a<3;a++){
 let area=document.createElement('div');area.className='area';area.style.left=a*100/3+'%';areas.push(area);world.append(area)
 let points=coords[a].slice(0,a?5:4);points.push([[47,54,63][a],60])
 for(let i=0,m=0;i<450&&m<19;i++){
 let x=6+88*rand(),y=42+rand()*39
 if(points.some(([u,v])=>Math.hypot((u-x)*.52,v-y)<6.9))continue
 points.push([x,y]);setPlant(a,x,y,[3,4,5,6,3][m%5],m+a*5,3.7+rand()*1.8+(y-42)*.045);m++
 }
 coords[a].slice(0,4).forEach(([x,y],i)=>setPlant(a,x,y,(a+i)%2,4*a+i,3.9+(y-40)*.044))
 if(a)setPlant(a,...coords[a][4],a===1?2:8,0,4)
 for(let j=0;j<8;j++){let f=document.createElement('i');f.className='fly';f.style.cssText='left:'+rand()*95+'%;top:'+(32+rand()*55)+'%;animation-delay:-'+rand()*9+'s';area.append(f)}
 area.onclick=e=>{
 if(swiped)return
 let r=area.getBoundingClientRect(),x=(e.clientX-r.left)*100/r.width,y=e.clientY*100/r.height
 if(y>35)walk(x,y,a,()=>announce(wishes[Math.floor(rand()*12)]))
 }
}
world.addEventListener('touchstart',e=>{start=e.touches[0];swiped=false},{passive:true})
world.addEventListener('touchend',e=>{
 if(!start||wide.matches)return
 let dx=e.changedTouches[0].clientX-start.clientX
 if(Math.abs(dx)>48&&Math.abs(dx)>Math.abs(e.changedTouches[0].clientY-start.clientY)){swiped=true;go(dx<0?1:-1);setTimeout(()=>swiped=false,400)}
},{passive:true})
wide.addListener(()=>go(0))
setTime(state.time);go(0)
