/* My account: bookings (reschedule, cancel, calendar, book again), orders, passes, gift-card balance, points, profile. */
(function(){
"use strict";
const A=NDD_API,U=NDDUI,E=SalonData.escapeHTML,$=id=>document.getElementById(id),money=A.rupee,clock=SalonData.clock;
const app=$("app");
let tab=(location.hash||"#bookings").slice(1);if(!["bookings","orders","passes","profile"].includes(tab))tab="bookings";
const bname=id=>{const s=A.catalog().services.find(x=>x.id===id);return s?s.name:id};
const key={"RR Nagar":"rr","Nagarabhavi":"nb"};
function download(name,type,text){const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500)}

// Guests: booking number + the mobile number they booked with. The last visit booked on this device opens by itself.
// On a shared phone nothing of the last person may stay behind.
function forget(){["ndd-visit","ndd-customer","ndd-last-visit"].forEach(k=>{try{localStorage.removeItem(k)}catch(e){}});try{sessionStorage.clear()}catch(e){}guest=null}
let guest=null;try{const v=JSON.parse(localStorage.getItem("ndd-visit")||"null");if(v&&A.findBooking(v.id,v.phone))guest=v}catch(e){}
function signedOut(){const b=guest&&A.findBooking(guest.id,guest.phone);
  app.innerHTML='<h1>'+(b?"Your visit":"Change or cancel a visit")+'</h1>'+(b?'<div class="nd-list">'+visitItem(b)+'</div><p class="nd-sub">'+lateNote()+'</p><p><button class="nd-btn" id="other">Find another visit</button> <button class="nd-btn" id="forget">Remove my details from this phone</button></p>':
   '<form class="nd-panel nd-form" id="find"><label>Booking number<input name="ref" placeholder="BK-123456" autocapitalize="characters" required></label><label>Mobile number you booked with<input name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="10-digit mobile number" required></label><p class="nd-err" aria-live="polite"></p><button class="nd-btn gold" type="submit">Find my visit</button><p class="nd-sub">No booking number? Call us on <a href="tel:+918904710353">+91 89047 10353</a>.</p></form>')+
   '<div class="nd-panel" style="margin-top:18px"><h3>Orders, passes and points</h3><p>Sign in to see them all in one place.</p><button class="nd-btn" id="go">Sign in</button></div>';
  $("go").addEventListener("click",()=>U.signIn(render));if(b){$("other").onclick=()=>{guest=null;render()};$("forget").onclick=()=>{forget();U.toast("Your details are removed from this phone.");render()}}
  else $("find").addEventListener("submit",e=>{e.preventDefault();const f=e.target,x=A.findBooking(f.ref.value,f.phone.value);if(!x){f.querySelector(".nd-err").textContent="We can't find that visit. Check the booking number and the mobile number.";return}guest={id:x.id,phone:f.phone.value};render()})}

function render(){const u=A.me();if(!u)return signedOut();
  app.innerHTML='<h1>Hello, '+E((u.name||"there").split(" ")[0])+'</h1><p class="nd-sub">'+E(u.email||("+91 "+u.phone))+' · <b>'+u.points+'</b> points</p>'+
   '<div class="nd-tabs page" role="tablist">'+[["bookings","Visits"],["orders","Orders"],["passes","Passes & cards"],["profile","My details"]].map(([k,l])=>'<button role="tab" data-tab="'+k+'" aria-selected="'+(k===tab)+'">'+l+'</button>').join("")+'</div><div id="pane"></div>';
  app.querySelector(".nd-tabs").addEventListener("click",e=>{const b=e.target.closest("[data-tab]");if(b){tab=b.dataset.tab;history.replaceState(null,"","#"+tab);render()}});
  ({bookings,orders,passes,profile})[tab]()}

// ── Visits ──
const STATUS={booked:"Booked",completed:"Done",cancelled:"Cancelled",noshow:"Missed"};
const lateNote=()=>"You can change or cancel here up to "+A.settings().cancelHours+" hours before. After that, please call <a href=\"tel:+918904710353\">+91 89047 10353</a>.";
function visitItem(b){const c=A.canChange(b);return '<div class="nd-item"><div><b>'+E(b.serviceName||bname(b.serviceId))+'</b><small>'+E(A.fmtDate(b.date))+', '+E(clock(b.time))+' · '+E(b.branch==="RR Nagar"?"R R Nagar":b.branch)+(A.staffPublic(b)?' · with '+E(A.staffPublic(b)):'')+"<br>Booking number "+E(b.id)+(b.total?' · '+money(b.total)+(b.paid?' paid':' to pay at the salon'):'')+'</small></div><div class="nd-actions" style="flex:0 1 auto"><span class="nd-tag '+b.status+'">'+STATUS[b.status]+'</span>'+
    (b.status==="booked"?'<button class="nd-btn" data-a="ics" data-id="'+b.id+'">Add to calendar</button><button class="nd-btn" data-a="re" data-id="'+b.id+'"'+(c.ok?'':' disabled title="'+E(c.msg)+'"')+'>Change time</button><button class="nd-btn danger" data-a="cx" data-id="'+b.id+'"'+(c.ok?'':' disabled title="'+E(c.msg)+'"')+'>Cancel</button>':
     '<a class="nd-btn" href="index.html?branch='+key[b.branch]+'&svc='+E(A.visitParts(b).map(p=>p.serviceId).join(","))+'#booking">Book again</a>'+(b.status==="completed"?'<button class="nd-btn" data-a="rv" data-id="'+b.id+'">Review</button>':''))+'</div></div>'}
function bookings(){const all=A.myBookings(),t=A.today(),up=all.filter(b=>b.status==="booked"&&b.date>=t).reverse(),past=all.filter(b=>!up.includes(b));
  $("pane").innerHTML='<h2>Upcoming</h2><div class="nd-list">'+(up.length?up.map(visitItem).join(""):'<div class="nd-panel">Nothing booked. <a href="index.html#booking">Book a visit</a>.</div>')+'</div>'+(past.length?'<h2>History</h2><div class="nd-list">'+past.map(visitItem).join("")+'</div>':'')+
   '<p class="nd-sub" style="margin-top:14px">'+lateNote()+'</p>'}
document.addEventListener("click",e=>{const b=e.target.closest("[data-a]");if(!b||!b.dataset.id)return;const id=b.dataset.id,bk=A.me()?A.myBookings().find(x=>x.id===id):guest&&A.findBooking(id,guest.phone);if(!bk)return;
  if(b.dataset.a==="ics")download(id+".ics","text/calendar",A.ics(bk));
  if(b.dataset.a==="cx"){const d=U.dialog('<h2>Cancel this visit?</h2><p class="nd-sub">'+E(bk.serviceName||bname(bk.serviceId))+' · '+E(A.fmtDate(bk.date))+', '+E(clock(bk.time))+'.'+(bk.pay==="online"&&bk.paid&&bk.total?' Your '+money(bk.total)+' is refunded in 5–7 working days.':'')+'</p><div class="nd-actions"><button class="nd-btn danger" id="yes">Yes, cancel</button><button class="nd-btn" id="no">Keep it</button></div>');
    d.querySelector("#no").onclick=()=>d.close();d.querySelector("#yes").onclick=()=>{const r=A.cancelBooking(id);d.close();U.toast(r.ok?"Your visit is cancelled.":r.msg);render()}}
  if(b.dataset.a==="re")reschedule(bk);
  if(b.dataset.a==="rv")U.dialog('<h2>Review this visit</h2><p class="nd-sub">Write it on the <a href="index.html?branch='+key[bk.branch]+'#reviews">website’s reviews section</a>. Your visit is marked verified when your mobile number matches.</p>')});

function reschedule(bk){let date=null;const days=[];for(let i=0;i<=21;i++){const d=A.addDays(A.today(),i);const info=SalonData.dayInfo(A.catalog(),bk.branch,d);if(info.closed)continue;
    const slots=[];for(let t=info.open;t+bk.dur<=info.close;t+=30){if(d===A.today()){const n=new Date();if(t<n.getHours()*60+n.getMinutes()+60)continue}if(A.planMove(bk,d,t))slots.push(t)}
    if(slots.length)days.push({d,slots})}
  const d=U.dialog('<h2>Change the time</h2><p class="nd-sub">'+E(bk.serviceName||bname(bk.serviceId))+(A.staffPublic(bk)?' with '+E(A.staffPublic(bk)):'')+'. Now: '+E(A.fmtDate(bk.date))+', '+E(clock(bk.time))+'.</p><div class="nd-chips" id="rd">'+(days.length?days.map(x=>'<button type="button" data-d="'+x.d+'" aria-pressed="false">'+E(A.fmtDate(x.d))+'</button>').join(""):"No free times in the next 3 weeks. Please call us.")+'</div><div class="nd-chips" id="rt" style="margin-top:14px"></div><p class="nd-err" id="re"></p>');
  d.querySelector("#rd").addEventListener("click",e=>{const b=e.target.closest("[data-d]");if(!b)return;date=b.dataset.d;d.querySelectorAll("#rd button").forEach(x=>x.setAttribute("aria-pressed",String(x===b)));
    d.querySelector("#rt").innerHTML=days.find(x=>x.d===date).slots.map(t=>'<button type="button" data-t="'+t+'" aria-pressed="false">'+E(clock(t))+'</button>').join("")});
  d.querySelector("#rt").addEventListener("click",e=>{const b=e.target.closest("[data-t]");if(!b)return;const r=A.rescheduleBooking(bk.id,date,+b.dataset.t,bk.artistId);if(!r.ok){d.querySelector("#re").textContent=r.msg;return}d.close();U.toast("Changed to "+A.fmtDate(date)+", "+clock(+b.dataset.t)+".");render()})}

// ── Orders ──
function orders(){const l=A.myOrders();$("pane").innerHTML=l.length?'<div class="nd-list">'+l.map(o=>'<div class="nd-item"><div><b>Order '+E(o.id)+'</b><small>'+o.lines.map(x=>x.qty+'× '+E(x.name)).join(', ')+'<br>Collect from '+E(o.branch==="RR Nagar"?"R R Nagar":o.branch)+' · '+money(o.total)+(o.status==="cancelled"?'':o.pay==="online"&&o.paid?' paid online':o.status==="collected"?' paid':' when you collect')+(o.earned?' · +'+o.earned+' points':'')+'</small></div><div class="nd-actions" style="flex:0 1 auto"><span class="nd-tag '+o.status+'">'+o.status+'</span>'+(o.status==="new"?'<button class="nd-btn danger" data-o="'+o.id+'">Cancel</button>':'')+'</div></div>').join("")+'</div>':'<div class="nd-panel">No orders yet. <a href="index.html#shop">Browse the shop</a>.</div>'}
document.addEventListener("click",e=>{const b=e.target.closest("[data-o]");if(!b)return;const o=A.myOrders().find(x=>x.id===b.dataset.o);if(!o)return;const d=U.dialog('<h2>Cancel this order?</h2><p class="nd-sub">'+E(o.lines.map(x=>x.qty+"× "+x.name).join(", "))+(o.pay==="online"&&o.paid&&o.total?'. Your '+money(o.total)+' is refunded in 5–7 working days.':'')+'</p><div class="nd-actions"><button class="nd-btn danger" id="yes">Yes, cancel</button><button class="nd-btn" id="no">Keep it</button></div>');
  d.querySelector("#no").onclick=()=>d.close();d.querySelector("#yes").onclick=()=>{const r=A.setOrderStatus(o.id,"cancelled");d.close();U.toast(r.ok?"Your order is cancelled.":r.msg);render()}});

// ── Passes, gift cards ──
function passes(){const m=A.myMemberships(),plans=A.plans();
  $("pane").innerHTML='<h2>My passes</h2><div class="nd-list">'+(m.length?m.map(x=>{const p=plans.find(y=>y.id===x.planId)||{name:"Pass"};return '<div class="nd-item"><div><b>'+E(p.name)+'</b><small>'+x.remaining+' visit'+(x.remaining===1?'':'s')+' left · valid until '+E(A.fmtDate(x.expires))+'</small></div><a class="nd-btn" href="index.html#booking">Use it</a></div>'}).join(""):'<div class="nd-panel">No passes yet. <a href="index.html#plans">See passes</a>.</div>')+'</div>'+
   '<h2>Gift card balance</h2><form class="nd-panel nd-form" id="gc"><label>Gift card code<input name="code" placeholder="GC-XXXX-XXXX-XXXX" autocapitalize="characters"></label><button class="nd-btn" type="submit">Check balance</button><p id="gcr" class="nd-sub"></p></form>'+
   '<h2>Loyalty</h2><div class="nd-panel"><b>'+A.me().points+' points</b> = '+money(A.me().points*A.settings().pointValue)+'.'+'</div>';
  $("gc").addEventListener("submit",e=>{e.preventDefault();const b=A.giftBalance(e.target.code.value);$("gcr").textContent=b==null?"We can't find that code, or it has ended.":"Balance: "+money(b)})}

// ── Profile & data ──
function profile(){const u=A.me();
  $("pane").innerHTML='<form class="nd-panel nd-form" id="pf"><label>Name<input name="name" value="'+E(u.name)+'" required></label><label>Mobile<input name="phone" type="tel" value="'+E(u.phone)+'"'+(u.phoneOk?' readonly':'')+'></label><label>Email<input name="email" type="email" value="'+E(u.email)+'"></label><button class="nd-btn gold" type="submit">Save</button></form>'+
   '<div class="nd-panel"><h3>Your data</h3><p class="nd-sub">You can leave any time. Deleting removes your account, points and passes, and takes your name and number off past visits and bills. See the <a href="privacy.html">privacy policy</a>.</p><div class="nd-actions"><button class="nd-btn" id="out">Sign out</button><button class="nd-btn danger" id="del">Delete my account</button></div></div>';
  $("pf").addEventListener("submit",e=>{e.preventDefault();const v=Object.fromEntries(new FormData(e.target));A.updateMe(v);U.toast("Saved.");render()});
  $("out").onclick=()=>{A.signOut();forget();render()};
  $("del").onclick=()=>{const d=U.dialog('<h2>Delete your account?</h2><p class="nd-sub">This cannot be undone. Your points and passes are lost.</p><div class="nd-actions"><button class="nd-btn danger" id="y">Delete</button><button class="nd-btn" id="n">Keep it</button></div>');d.querySelector("#n").onclick=()=>d.close();d.querySelector("#y").onclick=()=>{const r=A.deleteMe();d.close();if(r.ok)forget();U.toast(r.ok?"Your account is deleted.":r.msg);render()}}}

window.addEventListener("ndd-demo-changed",()=>{if(!document.querySelector("dialog[open]"))render()});
render();
})();
