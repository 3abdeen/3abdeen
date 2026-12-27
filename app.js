{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const cl=x=>Math.min(1,Math.max(0,x)),ease=x=>x*x*(3-2*x),mix=(a,b,t)=>a+(b-a)*t,range=(x,a,b)=>cl((x-a)/(b-a));

// Code shown on the page. Written for this page, not taken from any client.
const hue=(s,k)=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(k,(m,...g)=>{const n=g[g.length-1];for(const c in n)if(n[c])return`<span class="${c}">${m}</span>`;return m});
const CS=/(?<cm>\/\/.*)|(?<st2>"[^"]*")|\b(?<ct>await|return|foreach|in|if)\b|\b(?<kw>public|sealed|class|override|async|protected|var|new|int|readonly|null)\b|\b(?<ty>BackgroundService|RoutePlanner|Task|CancellationToken|RoutingIndexManager|RoutingModel|IVisitQueue|IVisitStore|Vehicle|FirstSolutionStrategy)\b|\b(?<fn>[A-Z]\w+)(?=\()/g;
const SQ=/(?<cm>--.*)|(?<st2>'[^']*')|\b(?<kw>CREATE|INDEX|ON|INCLUDE|SELECT|FROM|JOIN|WHERE|AND|ORDER|BY|AS|NONCLUSTERED|TOP|GO)\b|\b(?<fn>COUNT|SYSUTCDATETIME)\b/g;
const cs=`// Plans every inspector's day while the app stays free to answer
public sealed class RoutePlanner(IVisitQueue queue, IVisitStore store)
    : BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken stop)
    {
        await foreach (var day in queue.ReadAllAsync(stop))
        {
            var map = new RoutingIndexManager(day.Stops, day.Vehicles, depot: 0);
            var model = new RoutingModel(map);

            var drive = model.RegisterTransitCallback((a, b) =>
                day.Minutes[map.IndexToNode(a), map.IndexToNode(b)]);
            model.SetArcCostEvaluatorOfAllVehicles(drive);

            var plan = model.SolveWithParameters(day.Search);
            if (plan is null) return;

            await store.SaveRoutesAsync(day.Id, plan, stop);
        }
    }
}`.split('\n');
const sq=`-- Before: every visit was read to find one day
-- After: the index already holds the answer
CREATE NONCLUSTERED INDEX IX_Visits_Inspector_Day
    ON dbo.Visits (InspectorId, VisitDate)
    INCLUDE (SiteId, Status);
GO

SELECT v.VisitDate, s.Name, v.Status
FROM   dbo.Visits AS v
JOIN   dbo.Sites  AS s ON s.Id = v.SiteId
WHERE  v.InspectorId = @InspectorId
  AND  v.VisitDate   = @Day
ORDER BY v.VisitDate;`.split('\n');
const lines=(a,re)=>a.map((s,i)=>`<div class="ln" data-n="${i+1}"><span>${hue(s,re)||' '}</span></div>`).join('');
$('#vs').innerHTML=`<div class="bar"><b>Visual Studio</b><span>File</span><span>Edit</span><span>View</span><span>Git</span><span>Project</span><span>Build</span><span>Debug</span><span>Test</span><span class="run">▶ Inspections.Api</span></div><div class="cols"><div class="ed"><div class="tabs"><span class="on">RoutePlanner.cs</span><span>VisitQueue.cs</span><span>Program.cs</span></div><div class="code">${lines(cs,CS)}</div><div class="out"><div>Output</div><div id="build"></div></div></div><div class="tree"><b>Solution Explorer</b><span>▾ Inspections</span><span>　▸ Inspections.Api</span><span>　▾ Inspections.Routing</span><span class="sel">　　RoutePlanner.cs</span><span>　　VisitQueue.cs</span><span>　　DistanceMatrix.cs</span><span>　▸ Inspections.Reports</span><span>　▸ Inspections.Domain</span><span>　▸ Inspections.Data</span><span>　▸ Inspections.Tests</span></div></div><div class="bar foot"><span>Ready</span><span>main</span><span>C#</span></div>`;
$('#ssms').innerHTML=`<div class="bar"><b>SQL Server Management Studio</b><span class="run">▶ Execute</span><span>File</span><span>Edit</span><span>Query</span><span>Tools</span></div><div class="cols"><div class="tree"><b>Object Explorer</b><span>▾ Databases</span><span>　▾ Inspections</span><span>　　▾ Tables</span><span class="sel">　　　dbo.Visits</span><span>　　　dbo.Sites</span><span>　　　dbo.Inspectors</span><span>　　▸ Views</span><span>　　▸ Stored Procedures</span><span>　　▸ Functions</span></div><div class="ed"><div class="tabs"><span class="on">VisitsByDay.sql</span></div><div class="code">${lines(sq,SQ)}</div><div class="plan"><b>Execution plan</b><div class="ops"><div class="op"><i>▦</i>Select</div><hr><div class="op"><i>⋈</i>Nested loops</div><hr id="pipe"><div class="op" id="scan"><i>⌕</i><span></span></div></div></div></div></div><div class="sf" id="time"><span></span><b></b></div>`;
const typer=(root,a)=>{const el=$$('.ln',root),sp=el.map(e=>e.firstChild),n=a.map(s=>s.length),tot=n.reduce((x,y)=>x+y+2,0);let was=-1;return p=>{const at=Math.round(tot*p);if(at==was)return;was=at;let c=0,cur=0;el.forEach((e,i)=>{const k=Math.min(n[i],Math.max(0,at-c));if(at>=c)cur=i;sp[i].style.width=k>=n[i]?'':k+'ch';e.style.visibility=at>=c?'':'hidden';c+=n[i]+2});el.forEach((e,i)=>e.classList.toggle('cur',i==cur));
  const box=root.querySelector('.code'),h=el[0].offsetHeight;box.scrollTop=Math.max(0,(cur+3)*h-box.clientHeight)}};
const typeCs=typer($('#vs'),cs),typeSq=typer($('#ssms'),sq);
let built=-1,fast=-1;
const act={code(p){typeCs(mix(.28,1,range(p,0,.72)));const b=p>.78?1:0;if(b!=built){built=b;$('#build').innerHTML=b?'Build succeeded. 0 errors, 0 warnings.<br><b>Response time: 30 ms</b>':'Waiting for the route: 3 min'}},
sql(p){typeSq(mix(.2,1,range(p,0,.6)));const f=p>.66?1:0;if(f!=fast){fast=f;$('#scan').className='op '+(f?'good':'bad');$('#scan span').textContent=f?'Index seek, dbo.Visits':'Table scan, dbo.Visits';$('#pipe').style.setProperty('--w',f?'2px':'14px');$('#time').className='sf'+(f?' fast':'');$('#time span').textContent=f?'Query executed successfully':'Before the index'}
  $('#time b').textContent=f?'< 1 ms':mix(0,4.1,range(p,0,.6)).toFixed(1)+' s'}};

// Projects: the scroll position picks the app; its recording plays and the next one is fetched
const PJ=$$('.pl li'),PV=$$('.show video:not(.ph)'),PH=$$('.show .ph');let pj=-1;
const clip=(v,on,near)=>{if(near&&!v.src&&!still){v.preload='auto';v.src=`projects/media/${v.dataset.k}.mp4`}v.classList.toggle('on',on);if(on&&!paused){if(v.src&&v.paused)v.play().catch(()=>{})}else if(!v.paused)v.pause()};
const clips=i=>{PV.forEach((v,k)=>clip(v,k==i,k==i||k==i+1));PH.forEach(v=>clip(v,v.dataset.of==i,v.dataset.of==i||v.dataset.of==i+1))};
act.projects=p=>{const i=Math.min(PJ.length-1,Math.floor(p*PJ.length));if(i!=pj){pj=i;PJ.forEach((e,k)=>{e.classList.toggle('on',k==i);e.firstChild.setAttribute('aria-expanded',k==i)});if(PV[i].src)PV[i].currentTime=0}clips(i)};
PJ.forEach((e,i)=>e.firstChild.onclick=()=>{const s=S.find(s=>s.id=='projects');y=pos=s.top+(i+.04)/PJ.length*(s.h-H);scrollTo({top:y,behavior:'instant'});draw()});

// App screens: illustrations with sample data
const row=(n,a,b,s,c='',x='')=>`<div class="r ${x}">${n?`<span class="n">${n}</span>`:'<span></span>'}<span>${a}<small>${b}</small></span><span class="st ${c}">${s}</span></div>`;
const bar=(t,a,w,d,x='')=>`<div class="g ${x}"><span>${t}</span><div><i style="left:${a}%;width:${w}%"><b style="width:${d}%"></b></i></div></div>`;
const ui={visits:'<h4>Today’s route <span>Vehicle 07</span></h4>'+row(1,'Restaurant, Block A','08:30, routine visit','Done','ok')+row(2,'Building site, Block C','09:40, safety check','On the way','go')+row(3,'Warehouse, Zone 4','11:15, license renewal','Next')+row(4,'Clinic, Block F','12:30, follow-up','Next','','x'),
gantt:'<h4>Road and park program <span>Week 18</span></h4>'+bar('Excavation',0,28,100)+bar('Foundations',18,30,100)+bar('Structure',40,38,55)+bar('Utilities',48,34,30,'x')+bar('Finishing',72,28,0)+row('','Concrete pour, block C','Waiting for approval','Review','go','y'),
events:'<h4>Live events <span>engineering-offices</span></h4>'+row('','office.licensed','Kafka, partition 2','4 ms','ok')+row('','drawing.submitted','Kafka, partition 0','6 ms','ok')+row('','review.assigned','Kafka, partition 1','5 ms','ok')+row('','permit.issued','Kafka, partition 2','4 ms','ok','x'),
hiring:'<h4>Candidates <span>Electrical technician</span></h4>'+row(1,'Interview at 10:00','CV matched by AI','92%','ok')+row(2,'Contract sent','Waiting for signature','Signing','go')+row(3,'Visa and travel','Documents complete','Ready','ok')+row(4,'Medical check','Booked for Sunday','Booked','','x'),
car:'<h4>Family sedan, 2023 <span>Baghdad</span></h4><div class="chips"><span class="st">Automatic</span><span class="st">31,000 km</span><span class="st">Inspected</span><span class="st ok">Fair price</span><span class="st go">Buy or rent</span></div>',
claim:'<h4>New claim <span>Outpatient</span></h4>'+row(1,'Eligibility','Policy is active','Eligible','ok')+row(2,'Pre-authorization','Answered in real time','Approved','ok')+row(3,'Claim','Lab tests and visit','Submit','go')};
for(const e of $$('.ui')){e.innerHTML=ui[e.dataset.ui];e.setAttribute('role','img');e.setAttribute('aria-label','Illustration of the app screen with sample data')}

// Scenes
const S=$$('section').map(el=>({el,id:el.id,pin:$('.pin',el),layer:$(`[data-l="${el.id}"]`),top:0,h:0}));
for(const s of S){s.m=$('.m',s.layer);s.v=s.m&&s.m.tagName=='VIDEO'?s.m:null;if(s.v){Object.assign(s.v,{muted:true,loop:true,playsInline:true,preload:'none',poster:`media/${s.v.dataset.v}.jpg`});s.v.setAttribute('muted','')}}
let W=0,H=0,paused=still,y=scrollY,raf=0;
const SCR={x:.483,y:.415,w:.3},IMG=2200/1467; // where the monitor sits in the desk photo
const size=()=>{W=innerWidth;H=$('.pin').clientHeight;for(const s of S){s.top=s.el.offsetTop;s.h=s.el.offsetHeight}go()};
function load(s){if(s.v&&!s.v.src){s.v.preload='auto';s.v.src=`media/${s.v.dataset.v}.mp4`}}
function play(s,on){if(!s.v)return;if(on)load(s);if(on&&!s.on)s.v.currentTime=0;s.on=on;if(on&&!paused){if(s.v.paused)s.v.play().catch(()=>{})}else if(!s.v.paused)s.v.pause()}
function draw(){
  const L=$('#stage').clientHeight;
  S.forEach((s,i)=>{
    const into=i?range(y,s.top-H,s.top):1,next=S[i+1],out=next?range(y,next.top-H,next.top):0,on=into>0&&out<1,end=next?0:range(y,s.top+s.h-H,s.top+s.h-H*.55);
    const near=y>s.top-H*2.2&&y<s.top+s.h+H;if(near)load(s);if(near&&s.m?.dataset.src){s.m.src=s.m.dataset.src;delete s.m.dataset.src}
    s.layer.style.visibility=on?'visible':'hidden';play(s,on);if(!on){if(s.id=='projects')clips(-2);return}
    const p=range(y,s.top,s.top+s.h-H);act[s.id]?.(p);
    // text of the leaving scene goes before the arriving one shows
    s.pin.style.opacity=i&&into<1?range(into,.55,.95):1-Math.max(range(out,.05,.5),end);
    if(i==0){ // fly into the monitor
      const sc=Math.max(W/IMG,L)/1,iw=Math.max(W,L*IMG),ih=iw/IMG,ox=(W-iw)*.47,oy=(L-ih)*.5,cx=ox+iw*SCR.x,cy=oy+ih*SCR.y,z=Math.max(W*1.15/(iw*SCR.w),1.6),q=still?0:ease(cl(p*.25+out*.75)),k=Math.pow(z,q),f=(k-1)/(z-1);
      s.m.style.transformOrigin='0 0';s.m.style.transform=`translate(${(1-k)*cx+(W/2-cx)*f}px,${(1-k)*cy+(L*.42-cy)*f}px) scale(${k})`;return}
    if(i==1){s.layer.style.opacity=range(into,.7,.82);$('#vs').style.transform=still?'':`scale(${mix(.8,1,ease(range(into,.66,1)))})`;}
    else if(into<1){ // the next world opens as a screen and grows to fill the view
      const t=ease(into),x=mix(50,0,t),r=mix(34,0,t)*(into<1?1:0);s.layer.style.clipPath=`inset(${mix(46,0,t)}% ${x*.94}% ${mix(46,0,t)}% ${x*.94}% round ${r}px)`}
    else s.layer.style.clipPath='none';
    if(s.m&&!still)s.m.style.transform=`scale(${mix(1.3,1,ease(into))+p*.07+ease(out)*.35})`;
  })}
function tick(){raf=0;if(touring())return;const d=scrollY-y;y=still||Math.abs(d)<.5||Math.abs(d)>H*2?scrollY:y+d*.16;draw();if(y!=scrollY)go()}
function go(){raf||=requestAnimationFrame(tick)}
addEventListener('scroll',go,{passive:true});addEventListener('resize',size);
const ro=new ResizeObserver(size);ro.observe(document.body);
document.fonts?.ready.then(size);

// The page plays by itself: each scene stays until its clip ends, then the next one opens.
// Touch, wheel or keys hand control to the visitor; it goes on after a few quiet seconds.
const STAY={top:5,code:11,sql:11,numbers:6,projects:45,platforms:8,skills:11},CUT=2.2,QUIET=4000;
let quietUntil=0,held=false,done=false,last=0,pos=scrollY;
const touring=()=>!paused&&!done&&!held&&performance.now()>quietUntil;
const end=()=>document.documentElement.scrollHeight-innerHeight;
const stay=s=>{const min=STAY[s.id]||8,d=s.v&&s.v.duration;return d>1?Math.max(1,Math.round((min+CUT)/d))*d-CUT:min};
function speed(at){
  const s=S.findLast(s=>at>=s.top)||S[0],hold=s.top+s.h-H;
  if(at<hold-.5)return(s.h-H)/stay(s);
  const f=cl((at-hold)/H);return H/CUT*(.25+1.2*Math.sin(Math.PI*f));
}
function tour(now){
  const dt=Math.min(.2,(now-last)/1000);last=now;
  if(touring()){if(Math.abs(scrollY-pos)>3)pos=scrollY;pos=Math.min(end(),pos+speed(pos)*dt);y=pos;scrollTo({top:pos,behavior:'instant'});draw();if(pos>=end()-1){done=true;lab()}}
  else pos=scrollY;
  requestAnimationFrame(tour);
}
const hands=()=>{quietUntil=performance.now()+QUIET;if(done&&scrollY<end()-H*.5){done=false;lab()}go()};
addEventListener('wheel',hands,{passive:true});addEventListener('keydown',hands);addEventListener('pointerdown',e=>{if(e.target!=pb)hands()});
addEventListener('touchstart',e=>{if(e.target!=pb){held=true;hands()}},{passive:true});
for(const t of['touchend','touchcancel'])addEventListener(t,()=>{if(held){held=false;hands()}},{passive:true});
addEventListener('scroll',()=>{if(!touring()&&!paused)hands()},{passive:true});
const pb=$('#pause'),lab=()=>{pb.textContent=paused?'Play':done?'Replay':'Pause'};lab();
pb.onclick=()=>{if(done&&!paused){done=false;pos=0;scrollTo({top:0,behavior:'instant'})}else paused=!paused;quietUntil=0;held=false;lab();y=scrollY;draw()};
requestAnimationFrame(t=>{last=t;tour(t)});
size();
}

// Public visitor counter, live page only. Each browser adds one, once: a mark kept in it says it was counted, and from then on it only
// reads the number. So do automated browsers, and browsers that keep no storage. If the service is down, the line stays empty.
if(location.hostname=='3abdeen.github.io'){const K='portfolio-visitor-counted';let add=false;try{add=!navigator.webdriver&&!localStorage.getItem(K);if(add){localStorage.setItem(K+'-try','1');localStorage.removeItem(K+'-try')}}catch{add=false}
fetch(`https://abacus.jasoncameron.dev/${add?'hit':'get'}/3abdeen.github.io/portfolio-visitors`,{cache:'no-store'})
  .then(r=>r.ok?r.json():0).then(d=>{if(!d||!(d.value>0))return;if(add)try{localStorage.setItem(K,'1')}catch{}document.getElementById('views').textContent=`Visitors: ${d.value.toLocaleString('en')}`}).catch(()=>{})}
