const $=id=>document.getElementById(id);
const H=SalonData.escapeHTML,money=SalonData.money,clock=SalonData.clock,localDate=SalonData.localDate;
let data=NDD_API.applyCatalog(SalonData.load());
const BRANCHES={
 "RR Nagar":{key:"rr",label:"R R Nagar",name:"R R Nagar",title:"Inside our R R Nagar salon",intro:"Real photos of the salon you will visit.",gallery:[["Styling floor","Black styling chairs and round LED mirrors"],["Chairs and mirrors","Styling stations beside a stone-effect wall"],["Treatment room","Green treatment room with a facial chair"],["Styling corner","Styling chairs in the glass-walled corner"],["Our shopfront","New Duke and Duchess shopfront with the red sign"]]},
 "Nagarabhavi":{key:"nb",label:"Nagarabhavi",name:"Nagarabhavi",title:"Inside our Nagarabhavi salon",intro:"Real photos of the salon you will visit.",gallery:[["Reception","Reception desk with the Duke and Duchess wall mural"],["Styling floor","Styling chairs and gold-framed mirrors"],["Care shelf","Product shelving beside the wall mural"],["Treatment room","Private treatment room"],["Pedicure lounge","Pedicure and manicure lounge"]]}};
const BRANCH_KEY="ndd-branch",BAG_KEY="ndd-bag",ME_KEY="ndd-customer",LAST_KEY="ndd-last-visit";
let currentBranch="RR Nagar";
const store={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
let bag=store.get(BAG_KEY,{});

// ── Which items show at the current branch ────────────────────────────────
const here=(x,b)=>x.active!==false&&(!x.branches||!x.branches.length||x.branches.includes(b||currentBranch));
const services=b=>data.services.filter(s=>here(s,b));
const WIZ_KEY="ndd-wizard";
const team=()=>data.artists.filter(a=>here(a)&&!SalonData.isSample(a));
const products=()=>data.products.filter(p=>here(p));
function validOffers(){const today=localDate();return data.offers.filter(o=>here(o)&&(!o.validUntil||o.validUntil>=today))}
const branchLabel=b=>BRANCHES[b].label;
const waNumber=b=>data.settings.whatsapp[b||currentBranch];
const phoneOf=b=>data.settings.phone[b||currentBranch];
function openWhatsApp(url){const w=window.open(url,"_blank");if(!w)location.href=url}
const waLink=(b,text)=>"https://wa.me/"+waNumber(b)+"?text="+encodeURIComponent(text);
const prettyDate=iso=>new Date(iso+"T12:00:00").toLocaleDateString("en-IN",{weekday:"short",day:"numeric",month:"short"});
const addDays=(iso,n)=>{const d=new Date(iso+"T12:00:00");d.setDate(d.getDate()+n);return localDate(d)};
const nowMinutes=()=>{const d=new Date();return d.getHours()*60+d.getMinutes()};
const cleanPhone=SalonData.mobile;
const priceText=s=>{const p=SalonData.priceFor(s,currentBranch);return p?(s.from?"From ":"")+money(p):(s.price||"Price on request")};
const avatar=a=>a.photo?'<img src="'+H(a.photo)+'" alt="">':H(a.name.charAt(0));

// ── Branch page: photos, gallery, team heading ────────────────────────────
function renderBranchPage(){const b=BRANCHES[currentBranch],k=b.key;document.querySelectorAll("#about [data-b]").forEach(i=>i.classList.toggle("on",i.dataset.b===currentBranch));$("galleryTitle").textContent=b.title;$("galleryIntro").textContent=b.intro;$("galleryGrid").innerHTML=b.gallery.map(([cap,alt],i)=>{const src=data.photos[k+"G"+(i+1)];const tour=!i&&/^assets\/p-/.test(src||"");return src?'<figure'+(i?'':' class="large"')+(tour?' data-clip="'+k+'-tour" data-control':'')+'><img loading="lazy" src="'+H(tour?"assets/clips/"+k+"-tour.webp":src)+'" alt="'+H(alt)+'"><figcaption>'+H(tour?"Take a look inside":cap)+'</figcaption></figure>':""}).join("");$("teamTitle").textContent="Our "+b.name+" stylists";$("revGoogle").href=k==="rr"?"https://maps.app.goo.gl/4eGpy7cEYxkTDUa19":"https://maps.app.goo.gl/FNLtZeAC8STdS84V9";
  const bg=data.photos[k+"B9"];$("booking").style.setProperty("--bookbg",bg?'url("'+bg.replace(/"/g,"%22")+'")':"none");
  document.querySelectorAll("[data-bg]").forEach(s=>{const src=data.photos[k+s.dataset.bg];s.style.setProperty("--secbg",src?'url("'+src.replace(/"/g,"%22")+'")':"none")})}

// ── Opening hours and live status ──────────────────────────────────────────
function weekSummary(b){const days=data.hours[b]||[],fmt=h=>h?clock(h.open)+"–"+clock(h.close):"Closed",names=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
  if(days.every(h=>fmt(h)===fmt(days[1])))return "Open "+fmt(days[1])+", every day.";
  const order=[1,2,3,4,5,6,0],groups=[];order.forEach(i=>{const t=fmt(days[i]),g=groups[groups.length-1];if(g&&g.t===t)g.to=i;else groups.push({from:i,to:i,t})});
  return groups.map(g=>names[g.from]+(g.to!==g.from?"–"+names[g.to]:"")+" "+g.t).join(" · ")}
function statusLine(b){const today=localDate(),info=SalonData.dayInfo(data,b,today),now=nowMinutes();
  if(!info.closed&&now>=info.open&&now<info.close)return {open:true,text:"Open now · closes "+clock(info.close)+(info.note?" ("+info.note+")":"")};
  if(!info.closed&&now<info.open)return {open:false,text:"Opens today at "+clock(info.open)+(info.note?" ("+info.note+")":"")};
  for(let i=1;i<=14;i++){const d=addDays(today,i),n=SalonData.dayInfo(data,b,d);if(!n.closed)return {open:false,text:(info.closed&&info.note?"Closed today ("+info.note+") · ":"Closed now · ")+"opens "+(i===1?"tomorrow":prettyDate(d))+" at "+clock(n.open)}}
  return {open:false,text:"Closed"}}
function renderHours(){for(const [b,id] of [["RR Nagar","rr"],["Nagarabhavi","nb"]]){$(id+"Hours").textContent=weekSummary(b);const s=statusLine(b),el=$(id+"Status");el.textContent=s.text;el.classList.toggle("isopen",s.open);$(id+"Whatsapp").href=waLink(b,"Hello New Duke & Duchess ("+branchLabel(b)+"), ")}
  const mine=statusLine(currentBranch);$("bookStatus").textContent=branchLabel(currentBranch)+" · "+mine.text;$("bookStatus").classList.toggle("isopen",mine.open);
  const up=[...new Set(data.holidays.filter(h=>h.to>=localDate()&&h.from<=addDays(localDate(),21)).map(h=>(h.branches.length===1?branchLabel(h.branches[0])+": ":"")+(h.hours?"special hours "+clock(h.hours.open)+"–"+clock(h.hours.close):"closed")+" "+(h.from===h.to?prettyDate(h.from):prettyDate(h.from)+" – "+prettyDate(h.to))+" ("+h.reason+")"))];
  $("holidayNote").hidden=!up.length;$("holidayNote").textContent=up.length?"Coming up: "+up.join(" · "):""}
function renderAnnouncement(){const s=data.settings,show=s.announcement&&(!s.announcementUntil||s.announcementUntil>=localDate());let hidden=false;try{hidden=sessionStorage.getItem("ndd-announce")===s.announcement}catch(e){}
  $("announce").hidden=!show||hidden;$("announceText").textContent=show?s.announcement:""}

// ── Booking: services → day and time → you ───────────────────────────────────
const MAX_SVCS=6;
const bk={step:1,svcs:[],artist:"any",date:null,time:null};
const svcsOf=()=>bk.svcs.map(id=>data.services.find(s=>s.id===id)).filter(Boolean);
const visitDur=()=>svcsOf().reduce((n,s)=>n+s.duration,0);
const durText=SalonData.durText;
const dayWord=iso=>iso===localDate()?"Today":iso===addDays(localDate(),1)?"Tomorrow":new Date(iso+"T12:00:00").toLocaleDateString("en-IN",{weekday:"long",day:"numeric",month:"long"});
const canDo=(a,id)=>(a.capabilities||[]).includes(id);
function slotsFor(iso){if(iso<localDate()||iso>addDays(localDate(),data.settings.daysAhead))return {info:{outOfRange:true},slots:[]};const info=SalonData.dayInfo(data,currentBranch,iso);if(info.closed)return {info,slots:[]};
  const any=svcsOf().length,dur=any?visitDur():data.settings.slot,step=data.settings.slot;
  let start=info.open;if(iso===localDate()){const earliest=nowMinutes()+data.settings.notice;while(start<earliest)start+=step}
  const slots=[];for(let t=start;t+dur<=info.close;t+=step)if(!any||NDD_API.planVisit(currentBranch,bk.svcs,bk.artist,iso,t))slots.push(t);return {info,slots}}
function stepValid(n){if(n===1)return svcsOf().length>0;if(n===2)return !!bk.date&&bk.time!=null&&slotsFor(bk.date).slots.includes(bk.time);if(n===3)return !!$("name").value.trim()&&!!cleanPhone($("phone").value);return false}
const reachable=n=>{for(let i=1;i<n;i++)if(!stepValid(i))return false;return true};
// Drop choices that no longer fit after a branch, service or data change.
function tidyBooking(){bk.svcs=bk.svcs.filter(id=>services().some(s=>s.id===id));
  if(bk.artist!=="any"&&bk.svcs.length&&!team().some(a=>a.id===bk.artist&&bk.svcs.some(id=>canDo(a,id))))bk.artist="any";
  if(bk.date&&!slotsFor(bk.date).slots.length)bk.date=null;if(bk.time!=null&&(!bk.date||!slotsFor(bk.date).slots.includes(bk.time)))bk.time=null;
  while(bk.step>1&&!reachable(bk.step))bk.step--}
// One tap to repeat the last visit booked on this device.
function lastVisit(){const v=store.get(LAST_KEY,null);if(!v||!Array.isArray(v.ids))return null;const l=v.ids.map(id=>services().find(s=>s.id===id));return l.length&&l.every(Boolean)?l:null}
function renderStep1(){const again=!bk.svcs.length&&lastVisit();$("againBox").hidden=!again;$("againBox").innerHTML=again?'<button type="button" class="againbtn" data-again><small>Same as last time?</small><b>'+H(again.map(s=>s.name).join(" + "))+' →</b></button>':"";
  const groups=SalonData.topics(services());
  // The first group is open; the rest open with a tap, so the list stays short.
  if(!bk.open){const mine=groups.filter(g=>g.list.some(s=>bk.svcs.includes(s.id)));bk.open=(mine.length?mine:groups.slice(0,1)).map(g=>g.key)}
  const card=s=>{const on=bk.svcs.includes(s.id),ask=!!s.enquire;return '<button type="button" class="svccard'+(on?" sel":"")+(ask?" ask":"")+'" '+(ask?'data-ask="':'aria-pressed="'+on+'" data-svc="')+H(s.id)+'"><i aria-hidden="true">'+(ask?"?":"✓")+'</i><div><b>'+H(SalonData.shortName(s))+'</b>'+(s.description?'<span>'+H(s.description)+'</span>':'')+'</div><em>'+H(priceText(s))+'<small>'+(ask?"Talk to us":durText(s.duration))+'</small></em></button>'};
  $("svcGrid").innerHTML=groups.length?groups.map(g=>{const l=g.list,n=l.filter(s=>bk.svcs.includes(s.id)).length,low=Math.min(...l.map(s=>SalonData.priceFor(s,currentBranch)||1e9));return '<details class="svcgroup'+(n?" has":"")+'" data-group="'+H(g.key)+'" style="'+SalonData.topicPic(g.key,currentBranch)+'"'+(bk.open.includes(g.key)?" open":"")+'><summary data-clip="'+SalonData.topicClip(g.key,currentBranch)+'"><i></i><b>'+H(g.group)+'</b><span>'+(n?n+" chosen":l.length===1?money(low):"From "+money(low))+'</span></summary>'+g.parts.map(p=>(p.head?'<h4>'+p.head+'</h4>':"")+'<div>'+p.list.map(card).join("")+'</div>').join("")+'</details>'}).join(""):'<p class="wizhint">No services are listed for '+H(branchLabel(currentBranch))+' yet. Please call us.</p>'}
// Bridal and makeovers need a talk first, so they go to WhatsApp or a call instead of a time slot.
function askFirst(id){const s=data.services.find(x=>x.id===id);if(!s)return;const text="Hello New Duke & Duchess ("+branchLabel(currentBranch)+"), I want to ask about "+s.name+". ";
  const d=NDDUI.dialog('<h2>'+H(s.name)+'</h2><p class="nd-sub">'+H(priceText(s))+'. The price depends on what you want, so talk to us first. We then fix the day and time with you.</p><div class="nd-actions"><button type="button" class="nd-btn gold" data-w>Ask on WhatsApp</button><a class="nd-btn" href="tel:'+phoneOf().replace(/[^+0-9]/g,"")+'">Call us</a></div>');
  d.querySelector("[data-w]").addEventListener("click",()=>openWhatsApp(waLink(currentBranch,text)))}
// The stylist is optional, so it sits closed under the times. "Anyone free" is the normal choice.
function renderPros(){const pros=team().filter(a=>bk.svcs.some(id=>canDo(a,id))),who=bk.artist!=="any"&&team().find(a=>a.id===bk.artist);$("prosBox").hidden=!pros.length;if(who)$("prosBox").open=true;
  $("prosSum").textContent=who?"Stylist: "+who.name:"Want a particular stylist?";
  $("prosRow").innerHTML='<button type="button" class="pro'+(bk.artist==="any"?" sel":"")+'" data-pro="any"><i>✦</i>Anyone free</button>'+pros.map(a=>'<button type="button" class="pro'+(bk.artist===a.id?" sel":"")+'" data-pro="'+H(a.id)+'"><i>'+avatar(a)+'</i>'+H(a.name.split(" ")[0])+'</button>').join("");
  const rest=who?svcsOf().filter(s=>!canDo(who,s.id)):[];
  $("prosNote").textContent=rest.length?who.name+" doesn't do "+rest.map(s=>s.name).join(" or ")+". Someone else on the team will do that part.":""}
function renderStep2(){const today=localDate(),days=Math.min(data.settings.daysAhead,30),closed=[],all=[];
  for(let i=0;i<=days;i++){const d=addDays(today,i);all.push(Object.assign({d,i},slotsFor(d)))}
  // Start on the first free day, and offer its first time in one tap.
  const soon=all.find(x=>x.slots.length);if(!bk.date&&soon)bk.date=soon.d;
  $("soonBtn").hidden=!soon;if(soon){$("soonBtn").dataset.d=soon.d;$("soonBtn").dataset.t=soon.slots[0];$("soonBtn").innerHTML='<span>Earliest free time<b>'+H(dayWord(soon.d))+', '+clock(soon.slots[0])+'</b></span><span>Take this</span>'}
  const FIRST=7,open=bk.moreDays||(bk.date&&all.findIndex(x=>x.d===bk.date)>=FIRST),shown=open?all:all.slice(0,FIRST);
  $("dayStrip").innerHTML=shown.map(({d,i,info,slots})=>{const dt=new Date(d+"T12:00:00"),off=!slots.length;if(off&&info.closed&&info.note&&info.note!=="Weekly holiday")closed.push(prettyDate(d)+" ("+info.note+")");
    return '<button type="button" class="daybtn'+(d===bk.date?" sel":"")+'" data-day="'+d+'" aria-pressed="'+(d===bk.date)+'"'+(off?' disabled data-off="'+(info.closed?"closed":"full")+'"':"")+'><small>'+(i===0?"Today":dt.toLocaleDateString("en-IN",{weekday:"short"}))+'</small><b>'+dt.getDate()+'</b><small>'+dt.toLocaleDateString("en-IN",{month:"short"})+'</small>'+(off?'<i>'+(info.closed?"Closed":"Full")+'</i>':"")+'</button>'}).join("")+(!open&&all.length>FIRST?'<button type="button" class="daybtn more" data-moredays>More dates</button>':"");
  $("dayLabel").textContent=soon?"Or choose a day":"";$("dayHint").textContent=closed.length?"Closed: "+closed.slice(0,4).join(" · "):"";$("dayHint").hidden=!closed.length;renderPros()}
function renderTimes(){if(!bk.date){$("timeLabel").textContent="There is no free time long enough for this. Try fewer services or another stylist, or call us.";$("slotGroups").innerHTML="";return}
  const {info,slots}=slotsFor(bk.date),groups=[["Morning",0,720],["Afternoon",720,1020],["Evening",1020,1440]];
  $("timeLabel").textContent="Now tap a time for "+(dayWord(bk.date)==="Today"||dayWord(bk.date)==="Tomorrow"?dayWord(bk.date).toLowerCase():prettyDate(bk.date))+(info.note?" · special hours ("+info.note+")":"");
  $("slotGroups").innerHTML=groups.map(([name,from,to])=>{const g=slots.filter(t=>t>=from&&t<to);return g.length?'<div class="slotgroup"><h4>'+name+'</h4><div class="slots">'+g.map(t=>'<button type="button" data-time="'+t+'"'+(t===bk.time?' class="sel"':"")+'>'+clock(t)+'</button>').join("")+'</div></div>':""}).join("")}
function renderSummary(){const who=bk.artist!=="any"?team().find(a=>a.id===bk.artist):null,l=svcsOf(),sum=l.reduce((n,s)=>n+(SalonData.priceFor(s,currentBranch)||0),0);renderVisit();
  $("bookingSummary").textContent=bk.step===1&&l.length?l.map(s=>s.name).join(" + ")+" · "+durText(visitDur())+(sum?" · "+(l.some(s=>s.from)?"from ":"")+money(sum):""):"";
  if(bk.step!==3||bk.time==null||!$("bkCheck"))return;const row=(l,v,to)=>'<div><span>'+l+'</span><p style="margin:0">'+v+'</p>'+(to?'<button type="button" class="linkbtn" data-to="'+to+'" aria-label="Change '+l.toLowerCase()+'">Change</button>':'')+'</div>';
  $("bkCheck").innerHTML='<h4>Your booking</h4>'+row("What",l.map(s=>H(s.name)).join("<br>")+[...new Set(l.filter(s=>s.from).map(s=>s.fromNote||"The price can be higher for long hair. We tell you before we start."))].map(x=>'<small>'+H(x)+'</small>').join("")+(who?'<small>with '+H(who.name)+'</small>':''),1)+row("When",'<b>'+H(dayWord(bk.date))+', '+clock(bk.time)+'</b><small>Done by about '+clock(bk.time+visitDur())+'</small>',2)+row("Where",H(branchLabel(currentBranch))+'<small>'+H(currentBranch==="RR Nagar"?data.business.rrAddress:data.business.nagarabhaviAddress)+'</small>')}
// The chosen services, shown on every step so they can be removed or added to.
function renderVisit(){const l=svcsOf(),box=$("visitBox");box.hidden=!l.length||bk.step!==2;if(box.hidden){box.innerHTML="";return}
  const priced=l.map(s=>SalonData.priceFor(s,currentBranch)||0),sum=priced.reduce((a,b)=>a+b,0),open=priced.some(p=>!p);
  box.innerHTML='<div class="visithead"><b>You chose</b><span>'+durText(visitDur())+(sum?' · '+(l.some(s=>s.from)?'from ':'')+money(sum):'')+(open?(sum?' + ':' · ')+'price at salon':'')+'</span></div><div class="visitchips">'+
    l.map(s=>'<span class="visitchip">'+H(s.name)+'<button type="button" data-drop="'+H(s.id)+'" aria-label="Remove '+H(s.name)+'">×</button></span>').join("")+
    (bk.step>1&&l.length<MAX_SVCS?'<button type="button" class="visitadd" data-addmore>+ Add a service</button>':"")+'</div>'}
function toggleService(id){if(bk.svcs.includes(id))bk.svcs=bk.svcs.filter(x=>x!==id);else if(bk.svcs.length>=MAX_SVCS){showToast("You can book up to "+MAX_SVCS+" services in one visit. For more, please call the salon.");return}else bk.svcs=bk.svcs.concat(id);renderWizard()}
function renderWizard(){tidyBooking();$("wizBranch").textContent=branchLabel(currentBranch);$("wizSwitch").innerHTML='<span class="wl">Change to '+branchLabel(currentBranch==="RR Nagar"?"Nagarabhavi":"RR Nagar")+'</span><span class="ws">Change</span>';$("helpCall").href="tel:"+phoneOf().replace(/[^+0-9]/g,"");
  [...$("wizSteps").querySelectorAll("button")].forEach(b=>{const n=+b.dataset.step;b.classList.toggle("current",n===bk.step);b.classList.toggle("done",n<bk.step||(n!==bk.step&&stepValid(n)&&reachable(n)));b.disabled=!reachable(n);b.setAttribute("aria-current",n===bk.step?"step":"false")});
  document.querySelectorAll(".wizview").forEach(v=>v.hidden=+v.dataset.view!==bk.step);
  if(bk.step===1)renderStep1();if(bk.step===2){renderStep2();renderTimes()}
  $("bookingForm").classList.toggle("picked",bk.step===1&&bk.svcs.length>0);$("wizNext").textContent=bk.step===1?"Choose a time →":"Next →";
  $("wizBack").hidden=bk.step===1;$("wizNext").hidden=bk.step===3;$("wizSubmit").hidden=bk.step!==3;$("wizSafe").hidden=bk.step!==3;$("wizSafe").textContent=bk.step===3?cancelText():"";["nameErr","phoneErr"].forEach(id=>$(id).textContent="");
  $("dayNote").hidden=true;$("formError").textContent="";renderSummary();try{sessionStorage.setItem(WIZ_KEY,JSON.stringify({b:currentBranch,step:bk.step,svcs:bk.svcs,artist:bk.artist,date:bk.date,time:bk.time}))}catch(e){}}
// Says exactly what is possible for the time that was chosen.
function cancelText(){const st=NDD_API.settings(),left=(new Date(bk.date+"T00:00:00").getTime()+bk.time*6e4-Date.now())/36e5;return left>=st.cancelHours?"No account needed. You can change or cancel free up to "+st.cancelHours+" hours before.":"No account needed. This visit is soon: you can cancel here for "+st.lateCancelMin+" minutes after booking. After that, please call us."}
function goStep(n,fromBack){if(n<1||n>3||!reachable(n))return;const moved=n!==bk.step;bk.step=n;renderWizard();if(moved&&!fromBack)history.pushState({step:n},"");
  const top=$("bookingForm").getBoundingClientRect().top;if(top<0||top>(innerWidth<=700?90:innerHeight*.6))$("bookingForm").scrollIntoView({behavior:"smooth",block:"start"});
  const v=document.querySelector('.wizview[data-view="'+n+'"]');const f=v&&v.querySelector("button.sel,button:not([disabled]),input");if(f)f.focus({preventScroll:true})}
function goToBooking(){$("booking").scrollIntoView({behavior:"smooth"});history.replaceState({step:bk.step},"","#booking")}
// ids: one service id or a list. add=true keeps what is already chosen ("Book this" on a second service).
function fillBooking(ids,artistId,add){bk.open=null;ids=[].concat(ids).filter(id=>data.services.some(s=>s.id===id)).slice(0,MAX_SVCS);const ask=ids.find(id=>data.services.find(s=>s.id===id).enquire);if(ask){goToBooking();askFirst(ask);return}if(!ids.length)return;
  const had=add?bk.svcs:[],fresh=ids.filter(id=>!had.includes(id));
  if(had.length+fresh.length>MAX_SVCS){showToast("You can book up to "+MAX_SVCS+" services in one visit. For more, please call the salon.");goToBooking();return}
  if(had.length&&fresh.length)showToast(data.services.find(s=>s.id===fresh[0]).name+" added to your visit.");
  bk.svcs=had.concat(fresh);if(!had.length||artistId)bk.artist=artistId||"any";bk.time=null;renderWizard();goStep(2);goToBooking()}

// ── Services, team, offers ────────────────────────────────────────────────
function renderArtists(){const list=$("artistCards"),members=team();$("team").hidden=!members.length;list.innerHTML=members.length?members.map(a=>{const pic=a.photo?'<img loading="lazy" src="'+H(a.photo)+'" alt="Photo of '+H(a.name)+'">':'<div class="artistavatar">'+H(a.name.charAt(0))+'</div>';return '<article class="artistcard"><div class="artistphoto">'+pic+'</div><div class="artistbody"><small>'+H(a.role)+'</small><h3>'+H(a.name)+'</h3>'+(a.experience?'<p>'+H(a.experience)+'</p>':"")+(a.bio?'<p>'+H(a.bio)+'</p>':"")+'<button class="btn small" data-book-artist="'+H(a.id)+'">Book with '+H(a.name.split(" ")[0])+'</button></div></article>'}).join(""):'<p>No team profiles are listed for this branch yet.</p>'}
function renderOffers(){const offers=validOffers(),section=$("offers");section.hidden=!offers.length;$("offerCards").innerHTML=offers.map(o=>'<article class="offercard"><small>'+H(o.discount||"Offer")+'</small><h3>'+H(o.title)+'</h3><p>'+H(o.details||"")+'</p>'+(o.validUntil?'<span>Valid until '+H(prettyDate(o.validUntil))+'</span>':"")+'<button type="button" class="linkbtn" data-offer="'+H(o.id)+'">Use this offer</button></article>').join("")}

// ── Shop ───────────────────────────────────────────────────────────────────
let shopCat="All",viewing=null;
function qtyControl(id,qty,cls){return '<span class="qty '+(cls||"")+'"><button type="button" data-qty="'+H(id)+'" data-step="-1" aria-label="One less">−</button><b>'+qty+'</b><button type="button" data-qty="'+H(id)+'" data-step="1" aria-label="One more">+</button></span>'}
function productAction(p){const q=bag[p.id]||0;return p.inStock===false?'<button disabled>Out of stock</button>':q?qtyControl(p.id,q):'<button data-product="'+H(p.id)+'">Add to bag</button>'}
function renderProducts(){const all=products(),cats=["All",...new Set(all.map(p=>p.category||"Salon care"))];if(!cats.includes(shopCat))shopCat="All";
  $("shopChips").hidden=cats.length<3||products().length<7; // a filter only helps when there is a lot to filter
  $("shopChips").innerHTML=cats.map(c=>'<button type="button" role="tab" data-shopcat="'+H(c)+'" aria-selected="'+(c===shopCat)+'">'+H(c)+'</button>').join("");
  const list=all.filter(p=>shopCat==="All"||(p.category||"Salon care")===shopCat);
  $("productGrid").innerHTML=list.length?list.map((p,i)=>{const image=p.photo?'<img loading="lazy" src="'+H(p.photo)+'" alt="'+H(p.name)+'">':'<div class="bottle"></div>';
  return '<article class="product'+(p.inStock===false?" soldout":"")+'"><button type="button" class="productimage '+["a","b","c"][i%3]+'" data-view-product="'+H(p.id)+'" aria-label="View '+H(p.name)+'">'+image+'</button><div class="productbody"><small>'+H(p.category||"Salon care")+(SalonData.isSample(p)?" · Example":"")+(p.stock>0&&p.stock<=5?" · only "+p.stock+" left":"")+'</small><h3><button type="button" data-view-product="'+H(p.id)+'">'+H(p.name)+'</button></h3><p>'+H(p.description||"")+'</p><div class="productbottom"><span class="price">'+H(p.price||"Price at salon")+'</span>'+productAction(p)+'</div></div></article>'}).join(""):'<p>No products are listed for this salon yet.</p>';
  if(viewing)renderProductView()}
function renderProductView(){const p=data.products.find(x=>x.id===viewing);if(!p){$("productView").close();return}
  $("pvImg").innerHTML=p.photo?'<img src="'+H(p.photo)+'" alt="'+H(p.name)+'">':"";
  $("pvBody").innerHTML='<small>'+H(p.category||"Salon care")+(SalonData.isSample(p)?" · Example":"")+'</small><h3 id="pvTitle">'+H(p.name)+'</h3><div class="price">'+H(p.price||"Price at salon")+'</div><p>'+H(p.description||"")+'</p><p>'+(p.inStock===false?"Out of stock right now.":"Collect it from "+H(branchLabel(currentBranch))+". Pay when you collect.")+'</p><div class="pvact productbottom">'+productAction(p)+((bag[p.id]||0)?'<button type="button" class="btn small" data-open-bag>View bag</button>':"")+'</div>'}
function openProduct(id){viewing=id;renderProductView();const d=$("productView");if(!d.open)d.showModal()}

// ── Bag ────────────────────────────────────────────────────────────────────
function bagLines(){return Object.entries(bag).map(([id,qty])=>({p:data.products.find(x=>x.id===id),qty})).filter(l=>l.p&&l.qty>0)}
function setQty(id,qty){const before=bag[id]||0,item=data.products.find(p=>p.id===id),most=Math.min(20,item&&item.stock!=null?item.stock:20);if(qty>most){showToast(item&&item.stock!=null&&item.stock<=20?"Only "+item.stock+" left.":"You can order up to 20 of one item.");qty=most}if(qty>0)bag[id]=qty;else delete bag[id];store.set(BAG_KEY,bag);renderProducts();updateCart();if((bag[id]||0)>before){const b=$("bagBtn");b.classList.remove("bump");void b.offsetWidth;b.classList.add("bump")}}
function updateCart(){const lines=bagLines(),count=lines.reduce((n,l)=>n+l.qty,0),total=lines.reduce((n,l)=>n+(l.p.amount||0)*l.qty,0),unpriced=lines.some(l=>!l.p.amount);
  const totalText=lines.length?(total?money(total):"")+(unpriced&&total?" + items priced at the salon":unpriced?"Priced at the salon":""):"";
  $("bagCount").textContent=count;$("bagCount").hidden=!count;
  $("cartItems").innerHTML=lines.length?lines.map(l=>'<div class="cartitem"><div><h3>'+H(l.p.name)+'</h3><p>'+(l.p.amount?money(l.p.amount)+" each":"Price at salon")+(l.p.inStock===false?" · now out of stock":"")+'</p><button type="button" class="linkbtn" data-qty="'+H(l.p.id)+'" data-set="0">Remove</button></div><div class="cartright">'+qtyControl(l.p.id,l.qty,"small")+'<strong>'+(l.p.amount?money(l.p.amount*l.qty):"—")+'</strong></div></div>').join(""):'<div class="empty">Your bag is empty.<br><button type="button" class="btn small" data-see>See products</button></div>';
  $("cartTotal").textContent=totalText;$("cartTotal2").textContent=totalText;$("cartfoot").hidden=!lines.length;
  $("tabBadge").textContent=count;$("tabBadge").hidden=!count;$("bagBarText").textContent=count+(count===1?" item":" items")+(total?" · "+money(total):"");
  const showBar=count>0&&!$("drawer").classList.contains("show");$("bagBar").hidden=!count;$("bagBar").classList.toggle("show",showBar);document.body.classList.toggle("hasbag",count>0)}
function orderMessage(){const lines=bagLines(),total=lines.reduce((n,l)=>n+(l.p.amount||0)*l.qty,0),b=$("pickupBranch").value;
  return ["Hello New Duke & Duchess ("+branchLabel(b)+"), I'd like to order these products and collect them:",""]
    .concat(lines.map(l=>"• "+l.qty+" × "+l.p.name+(l.p.amount?" — "+money(l.p.amount*l.qty):" — price at salon")))
    .concat(["",total?"Total: "+money(total)+" (I'll pay at the salon)":"I'll pay at the salon.","• Name: "+$("orderName").value.trim(),"• Mobile: "+cleanPhone($("orderPhone").value),"","Please let me know when it's ready. Thank you!"]).join("\n")}
function checkoutStep(b){$("checkA").hidden=b;$("checkB").hidden=!b;if(b)$(($("orderName").value?"orderPhone":"orderName")).focus()}
function toggleBag(open){if(open){if($("productView").open)$("productView").close();$("pickupBranch").value=currentBranch;const me=store.get(ME_KEY,{});if(!$("orderName").value)$("orderName").value=me.name||"";if(!$("orderPhone").value)$("orderPhone").value=me.phone||"";checkoutStep(false)}
  $("drawer").classList.toggle("show",open);$("overlay").classList.toggle("show",open);$("drawer").setAttribute("aria-hidden",String(!open));$("drawer").inert=!open;document.body.style.overflow=open?"hidden":"";updateCart()}

// ── Everything together ───────────────────────────────────────────────────
function renderBusiness(){renderBranchPage();renderHours();renderAnnouncement();$("rrAddress").textContent=data.business.rrAddress;$("nagarabhaviAddress").textContent=data.business.nagarabhaviAddress;const phone=$("contactPhone"),n=phoneOf();phone.href="tel:"+n.replace(/[^+0-9]/g,"");phone.textContent="Call "+branchLabel(currentBranch)+": "+n;$("bookCall").href=phone.href}
function render(){data=NDD_API.applyCatalog(SalonData.load());renderArtists();renderProducts();renderOffers();renderBusiness();renderWizard();updateCart();if(window.NDDX)NDDX.afterRender()}

// Wizard
$("wizSteps").addEventListener("click",e=>{const b=e.target.closest("[data-step]");if(b)goStep(+b.dataset.step)});
$("wizNext").addEventListener("click",()=>{if(stepValid(bk.step))goStep(bk.step+1);else $("formError").textContent=bk.step===1?"Tap a service first.":"Tap a time first."});
$("helpWa").addEventListener("click",()=>openWhatsApp(waLink(currentBranch,"Hello, I want to book a visit at "+branchLabel(currentBranch)+". Can you help me choose?")));
$("wizBack").addEventListener("click",()=>goStep(bk.step-1));
$("wizSwitch").addEventListener("click",()=>applyBranch(currentBranch==="RR Nagar"?"Nagarabhavi":"RR Nagar"));
$("bookingForm").addEventListener("click",e=>{
  const ask=e.target.closest("[data-ask]");if(ask){askFirst(ask.dataset.ask);return}
  const s=e.target.closest("[data-svc]");if(s){const id=s.dataset.svc;toggleService(id);const f=document.querySelector('[data-svc="'+CSS.escape(id)+'"]');if(f)f.focus({preventScroll:true});return}
  const x=e.target.closest("[data-drop]");if(x){toggleService(x.dataset.drop);return}
  const to=e.target.closest("[data-to]");if(to){goStep(+to.dataset.to);return}
  const sn=e.target.closest("#soonBtn");if(sn){bk.date=sn.dataset.d;bk.time=+sn.dataset.t;renderWizard();goStep(3);return}
  if(e.target.closest("[data-moredays]")){bk.moreDays=true;renderStep2();return}
  if(e.target.closest("[data-addmore]")){goStep(1);return}
  const p=e.target.closest("[data-pro]");if(p){bk.artist=p.dataset.pro;renderWizard();return}
  const d=e.target.closest("[data-day]");if(d&&!d.disabled){bk.date=d.dataset.day;bk.time=null;renderWizard();return}
  const t=e.target.closest("[data-time]");if(t){bk.time=+t.dataset.time;renderWizard();goStep(3);return}
  if(e.target.closest("[data-again]")){const l=lastVisit();if(l){bk.svcs=l.map(s=>s.id);bk.artist="any";bk.time=null;renderWizard();goStep(2)}}});
["name","phone"].forEach(id=>$(id).addEventListener("input",()=>{$(id+"Err").textContent="";$("formError").textContent=""}));
$("bookingForm").addEventListener("submit",e=>{e.preventDefault();$("formError").textContent="";
  for(let n=1;n<=2;n++)if(!stepValid(n)){goStep(n);$("formError").textContent=["","Please choose a service.","Please choose a day and time."][n];return}
  const name=$("name").value.trim(),phone=cleanPhone($("phone").value);if(!name||!phone){$("nameErr").textContent=name?"":"Please type your name.";$("phoneErr").textContent=phone?"":"Please type your 10-digit mobile number.";$(name?"phone":"name").focus();return}
  store.set(ME_KEY,{name,phone});NDDX.bookSubmit()});
$("svcGrid").addEventListener("toggle",e=>{const g=e.target.dataset&&e.target.dataset.group;if(!g)return;bk.open=(bk.open||[]).filter(x=>x!==g);if(e.target.open)bk.open.push(g)},true);
// The phone's Back button goes one step back in the form instead of leaving the site.
window.addEventListener("popstate",e=>{if(e.state&&e.state.step&&e.state.step!==bk.step)goStep(e.state.step,true)});

// Everything else that is clicked
document.addEventListener("click",e=>{
  const a=e.target.closest("[data-book-artist]");if(a){const who=team().find(x=>x.id===a.dataset.bookArtist),can=services().filter(s=>canDo(who,s.id));bk.artist=who.id;bk.time=null;bk.open=SalonData.topics(can).slice(0,1).map(g=>g.key);bk.step=1;renderWizard();goToBooking();showToast("Now choose a service with "+who.name+".");return}
  const v=e.target.closest("[data-view-product]");if(v){openProduct(v.dataset.viewProduct);return}
  const p=e.target.closest("[data-product]");if(p){const item=data.products.find(x=>x.id===p.dataset.product);if(item){setQty(item.id,(bag[item.id]||0)+1);if((bag[item.id]||0)<2)showToast(item.name+" is in your bag.")}return}
  const q=e.target.closest("[data-qty]");if(q){const id=q.dataset.qty;setQty(id,q.dataset.set!=null?+q.dataset.set:(bag[id]||0)+(+q.dataset.step));return}
  const sc=e.target.closest("[data-shopcat]");if(sc){shopCat=sc.dataset.shopcat;renderProducts();return}
  if(e.target.closest("[data-open-bag]")){toggleBag(true);return}
  const o=e.target.closest("[data-offer]");if(o){const offer=data.offers.find(x=>x.id===o.dataset.offer);if(offer){$("notes").value="Offer: "+offer.title+(offer.discount?" ("+offer.discount+")":"");goToBooking()}}
});
$("pvClose").addEventListener("click",()=>$("productView").close());
$("productView").addEventListener("click",e=>{if(e.target===$("productView"))$("productView").close()});
$("productView").addEventListener("close",()=>{viewing=null});
$("toCheckout").addEventListener("click",()=>{if(bagLines().some(l=>l.p.inStock===false)){showToast("Remove the items that are out of stock first.");return}checkoutStep(true)});
["orderName","orderPhone"].forEach(id=>$(id).addEventListener("input",()=>{$(id+"Err").textContent=""}));
$("cartItems").addEventListener("click",e=>{if(e.target.closest("[data-see]")){toggleBag(false);$("shop").scrollIntoView()}});
$("backToBag").addEventListener("click",()=>checkoutStep(false));
$("checkoutBtn").addEventListener("click",()=>{$("orderError").textContent="";const name=$("orderName").value.trim(),phone=cleanPhone($("orderPhone").value);
  $("orderNameErr").textContent=name?"":"Please type your name.";$("orderPhoneErr").textContent=phone?"":"Please type your 10-digit mobile number.";if(!name||!phone){$(name?"orderPhone":"orderName").focus();return}
  store.set(ME_KEY,{name,phone});NDDX.orderSubmit()});
$("bagBtn").addEventListener("click",()=>toggleBag(true));$("bagBar").addEventListener("click",()=>toggleBag(true));$("closeBag").addEventListener("click",()=>toggleBag(false));$("overlay").addEventListener("click",()=>toggleBag(false));document.addEventListener("keydown",e=>{if(e.key==="Escape")toggleBag(false)});
$("announceClose").addEventListener("click",()=>{try{sessionStorage.setItem("ndd-announce",data.settings.announcement)}catch(e){}$("announce").hidden=true});
function toggleMenu(open){$("mobileMenu").classList.toggle("open",open);$("menuBtn").setAttribute("aria-expanded",String($("mobileMenu").classList.contains("open")))}
$("menuBtn").addEventListener("click",()=>toggleMenu());$("mobileMenu").querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>toggleMenu(false)));
document.querySelectorAll("[data-branch]").forEach(a=>a.addEventListener("click",()=>applyBranch(a.dataset.branch)));
let toastTimer;function showToast(msg){$("toast").textContent=msg;$("toast").classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>$("toast").classList.remove("show"),5200)}

function storedBranch(){return store.get(BRANCH_KEY,null)}
function applyBranch(b,remember=true){if(!BRANCHES[b])return;currentBranch=b;if(remember)store.set(BRANCH_KEY,b);render();$("locRR").classList.toggle("chosen",b==="RR Nagar");$("locNB").classList.toggle("chosen",b==="Nagarabhavi")}
function askBranch(){$("branchDialog").scrollIntoView({behavior:"smooth"})}
$("branchDialog").addEventListener("click",e=>{const b=e.target.closest("[data-pick-branch]");if(b){applyBranch(b.dataset.pickBranch);goToBooking()}});
document.querySelector("header .brand").addEventListener("click",e=>{e.preventDefault();askBranch()});

// Bottom tab bar: highlight the section on screen; Home goes back to the split screen.
const tabs=[...document.querySelectorAll("#tabbar [data-tab]")];const tabSeen=new Map();
const tabWatch=new IntersectionObserver(es=>{es.forEach(x=>tabSeen.set(x.target.id,x.isIntersecting));const cur=tabs.map(t=>t.dataset.tab).filter(id=>tabSeen.get(id)).pop();tabs.forEach(t=>t.classList.toggle("on",t.dataset.tab===cur));},{rootMargin:"-45% 0px -50% 0px"});
tabs.forEach(t=>{tabWatch.observe($(t.dataset.tab));t.addEventListener("click",e=>{e.preventDefault();$(t.dataset.tab).scrollIntoView({behavior:"smooth"})})});
// The sticky Book button shows on phones only while neither the split screen nor the booking form is on screen.
const seen=new Set();const watch=new IntersectionObserver(es=>{es.forEach(x=>x.isIntersecting?seen.add(x.target.id):seen.delete(x.target.id));$("bookFab").classList.toggle("show",!seen.size)});watch.observe($("branchDialog"));watch.observe($("booking"));

const me=store.get(ME_KEY,{});$("name").value=me.name||"";$("phone").value=me.phone||"";
window.addEventListener("salon-data-changed",render);window.addEventListener("ndd-demo-changed",()=>{clearTimeout(window.__nddT);window.__nddT=setTimeout(()=>{
  // Something changed elsewhere: redraw, but keep the message on screen, and say so if the chosen time has just gone.
  const m=$("formError").textContent,had=bk.time!=null;render();$("formError").textContent=m||(had&&bk.time==null?"Sorry, that time was just taken. Please pick another.":"")},60)});
// A refresh keeps what was already chosen.
try{const w=JSON.parse(sessionStorage.getItem(WIZ_KEY)||"null");if(w&&w.b===(storedBranch()||"RR Nagar")&&!new URLSearchParams(location.search).get("svc"))Object.assign(bk,{step:w.step,svcs:w.svcs,artist:w.artist,date:w.date,time:w.time})}catch(e){}
applyBranch(BRANCHES[storedBranch()]?storedBranch():"RR Nagar",!!BRANCHES[storedBranch()]);
history.replaceState({step:bk.step},"");
SalonData.refresh();
setInterval(renderHours,60000);
// ── Install the app ─────────────────────────────────────────────────────────
document.addEventListener("click",e=>{if(e.target.closest("[data-install]"))$("install").showModal();if(e.target.closest("[data-close-install]")||e.target===$("install"))$("install").close()});if(location.hash==="#install")$("install").showModal();
(()=>{const ua=navigator.userAgent,p=navigator.platform||"";const os=/android/i.test(ua)?"android":/iphone|ipad|ipod/i.test(ua)||(p==="MacIntel"&&navigator.maxTouchPoints>1)?"ios":/windows/i.test(ua)?"windows":/macintosh|mac os/i.test(ua)?"mac":/linux|cros/i.test(ua)?"linux":"";
  const mine=os&&document.querySelector('.installcard[data-os="'+os+'"]');if(mine)mine.classList.add("yours");
  const standalone=matchMedia("(display-mode: standalone)").matches||navigator.standalone;if(standalone){$("installedNote").hidden=false;$("installGrid").hidden=true}
  let deferred=null;window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferred=e;$("installBtn").hidden=false});
  $("installBtn").addEventListener("click",async()=>{if(!deferred)return;deferred.prompt();await deferred.userChoice;deferred=null;$("installBtn").hidden=true});
  window.addEventListener("appinstalled",()=>{$("installBtn").hidden=true;$("installedNote").hidden=false;$("installedNote").textContent="✓ Installed. Find New Duke & Duchess with your other apps."})})();
if("serviceWorker" in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("sw.js").catch(()=>{}));
if("IntersectionObserver" in window)new IntersectionObserver(e=>document.body.classList.toggle("atbooking",e[e.length-1].isIntersecting),{rootMargin:"-45% 0px -45% 0px"}).observe($("booking"));
