/* Customer-site features that sit on the demo platform (demo-api.js).
   Loaded after customer.js, whose top-level names ($, bk, data, currentBranch, bag…) it uses. */
(function(){
"use strict";
const A=NDD_API,U=NDDUI,E=SalonData.escapeHTML;
const money=n=>A.rupee(n);
const branchKey={rr:"RR Nagar",nb:"Nagarabhavi"};
let decorated=false;

// ── One-time DOM additions ──────────────────────────────────────────────────────
function decorate(){if(decorated)return;decorated=true;
  // header: account button
  const right=document.querySelector("header.nav .navright");
  if(right){const b=document.createElement("button");b.type="button";b.className="bag acct";b.id="acctBtn";b.setAttribute("aria-label","Account");
    b.innerHTML='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/></svg><span class="acctname" id="acctName"></span>';
    right.insertBefore(b,$("bagBtn"));b.addEventListener("click",()=>{if(A.me())location.href="account.html";else U.signIn(()=>{refreshAccount();location.href="account.html"})})}
  // booking step 4 extras
  const v4=document.querySelector('.wizview[data-view="3"]');
  v4.insertAdjacentHTML("beforeend",'<div class="bkcheck" id="bkCheck"></div><div class="nd-extra" id="bkExtra">'+
   '<div class="nd-promo"><input id="bkCoupon" placeholder="Discount code" aria-label="Discount code" autocapitalize="characters"><button type="button" class="nd-btn" id="bkApply">Apply</button></div>'+
   '<details class="bkmore" id="bkMore"><summary>More options: pay online, note, email copy, gift card, pass</summary><div class="field full"><label for="bkEmail">Email <span class="optional">(for your confirmation)</span></label><input id="bkEmail" type="email" autocomplete="email" placeholder="you@example.com"></div><div class="nd-promo"><input id="bkGift" placeholder="Gift card code" aria-label="Gift card code" autocapitalize="characters"><button type="button" class="nd-btn" id="bkApplyG">Apply</button></div></details>'+
   '<label class="nd-check" id="bkPassRow" hidden><input type="checkbox" id="bkPass"> <span>Use my pass <small id="bkPassLeft"></small></span></label>'+
   '<label class="nd-check" id="bkPtsRow" hidden><input type="checkbox" id="bkPts"> <span>Use my <b id="bkPtsN"></b> loyalty points</span></label>'+
   '<p class="nd-passask" id="bkPassAsk">Have a pass? <button type="button" class="linkbtn" data-signin>Sign in to use it</button></p>'+
   '<fieldset class="nd-pay" id="bkPay"><legend>Payment</legend><label><input type="radio" name="bkpay" value="salon" checked> Pay at the salon</label><label><input type="radio" name="bkpay" value="online"> Pay now online</label></fieldset>'+
   '<div class="nd-quote" id="bkQuote" aria-live="polite"></div></div>');
  $("bkMore").querySelector("summary").after($("bkPay"),$("notes").closest(".field"));$("bkMore").append($("bkPassAsk"));
  const ex=$("bkExtra");ex.addEventListener("input",refreshQuote);ex.addEventListener("change",refreshQuote);$("bkApply").addEventListener("click",refreshQuote);$("bkApplyG").addEventListener("click",refreshQuote);
  // bag checkout extras
  const cb=$("checkB");cb.querySelector(".carttotal.small").hidden=true;
  cb.querySelector(".carttotal.small").insertAdjacentHTML("beforebegin",'<div class="nd-extra" id="ordExtra">'+
   '<div class="nd-promo"><input id="ordCoupon" placeholder="Discount code" aria-label="Discount code" autocapitalize="characters"><button type="button" class="nd-btn" id="ordApply">Apply</button></div>'+
   '<details class="bkmore" id="ordMore"><summary>More options: pay online, email, gift card</summary><fieldset class="nd-pay"><legend>Payment</legend><label><input type="radio" name="ordpay" value="salon" checked> Pay when I collect</label><label><input type="radio" name="ordpay" value="online"> Pay now online</label></fieldset><div class="field"><label for="ordEmail">Email <span class="optional">(for your receipt)</span></label><input id="ordEmail" type="email" autocomplete="email" placeholder="you@example.com"></div>'+
   '<div class="nd-promo"><input id="ordGift" placeholder="Gift card code" aria-label="Gift card code" autocapitalize="characters"><button type="button" class="nd-btn" id="ordApplyG">Apply</button></div></details>'+
   '<label class="nd-check" id="ordPtsRow" hidden><input type="checkbox" id="ordPts"> <span>Use my <b id="ordPtsN"></b> loyalty points</span></label>'+
   '<div class="nd-quote" id="ordQuote" aria-live="polite"></div></div>');
  const ox=$("ordExtra");ox.addEventListener("input",refreshOrderQuote);ox.addEventListener("change",refreshOrderQuote);$("ordApply").addEventListener("click",refreshOrderQuote);$("ordApplyG").addEventListener("click",refreshOrderQuote);$("pickupBranch").addEventListener("change",refreshOrderQuote);
  $("checkoutBtn").className="btn";$("checkoutBtn").textContent="Place order";
  const note=document.querySelector("#checkA .cartnote");if(note)note.textContent="Collect from the salon and pay there.";
  // maps on the branch cards
  document.querySelectorAll("#plans").forEach(s=>s.hidden=false);
}
const $=id=>document.getElementById(id);

// ── Influencer links: index.html?code=PRIYA10 fills the code in for the booking and the shop, for 30 days ──
const CODE_KEY="ndd-code";
function savedCode(){const v=store.get(CODE_KEY,null);if(!v)return "";if(Date.now()-v.at>30*864e5||!A.codeInfo(v.code)){store.set(CODE_KEY,null);return ""}return v.code}
function fillCode(){const c=savedCode();if(c)["bkCoupon","ordCoupon"].forEach(id=>{const e=$(id);if(e&&!e.value&&!e.dataset.touched)e.value=c})}
function codeUsed(c){if(c&&c===savedCode()){store.set(CODE_KEY,null);["bkCoupon","ordCoupon"].forEach(id=>{if($(id))$(id).value=""})}}
document.addEventListener("input",e=>{if(e.target.id==="bkCoupon"||e.target.id==="ordCoupon")e.target.dataset.touched="1"});
function codeFromLink(raw){const c=A.codeInfo(raw);if(!c){U.toast("The code in this link is no longer active. You can still book as usual.");return}
  store.set(CODE_KEY,{code:c.code,at:Date.now()});let seen=false;try{seen=sessionStorage.getItem("ndd-code-seen")===c.code;sessionStorage.setItem("ndd-code-seen",c.code)}catch(e){}if(!seen)A.trackCodeVisit(c.code);
  fillCode();U.toast(c.code+" is saved: "+(c.type==="percent"?c.value+"%":money(c.value))+" off when you "+(c.scope==="order"?"shop":"book")+".")}

// ── Header account button + prefill ─────────────────────────────────────────────
function refreshAccount(){const u=A.me(),n=$("acctName");if(!n)return;n.textContent=u?(u.name||"Account").split(" ")[0]:"Sign in";$("acctBtn").classList.toggle("on",!!u);
  if(u){if($("name")&&!$("name").value&&!$("name").dataset.touched)$("name").value=u.name||"";if($("phone")&&!$("phone").value&&u.phone)$("phone").value=u.phone;if($("bkEmail")&&!$("bkEmail").value)$("bkEmail").value=u.email||"";
    if($("orderName")&&!$("orderName").value)$("orderName").value=u.name||"";if($("orderPhone")&&!$("orderPhone").value&&u.phone)$("orderPhone").value=u.phone;if($("ordEmail")&&!$("ordEmail").value)$("ordEmail").value=u.email||""}}

// ── Booking: price, offers, payment ──────────────────────────────────────────────
function bookInput(){const v=id=>($(id)?$(id).value.trim():"");const u=A.me();
  return {branch:currentBranch,serviceIds:bk.svcs.slice(),artistId:bk.artist,date:bk.date,time:bk.time,name:v("name"),phone:cleanPhone(v("phone")),email:v("bkEmail"),notes:v("notes"),coupon:v("bkCoupon"),giftCode:v("bkGift"),
    points:$("bkPts")&&$("bkPts").checked&&u?u.points:0,useMembership:!!($("bkPass")&&$("bkPass").checked&&!$("bkPassRow").hidden),pay:(document.querySelector('input[name="bkpay"]:checked')||{}).value||"salon"}}
function quoteBooking(i){const svcs=svcsOf(),u=A.me(),sub=svcs.reduce((n,s)=>n+(SalonData.priceFor(s,i.branch)||0),0),pass=i.useMembership?A.passFor({userId:u&&u.id,phone:i.phone},i.serviceIds,i.branch):null,mem=pass&&pass.membership;
  return {sub,svcs,q:A.quote({kind:"booking",subtotal:sub,coupon:i.coupon,points:i.points,giftCode:i.giftCode,useMembership:!!mem,membershipId:mem&&mem.id,memberAmount:pass?pass.amount:0,phone:i.phone,userId:u&&u.id})}}
function quoteHTML(sub,q,payNote,lbl,lines){if(!sub)return '<p>The price is confirmed at the salon.</p>';
  const row=(l,v,neg)=>'<div><span>'+l+'</span><b>'+(neg?"−":"")+money(v)+'</b></div>';
  return (lines&&lines.length>1?lines.map(l=>l.p?row(E(l.n),l.p):'<div><span>'+E(l.n)+'</span><b>At salon</b></div>').join(""):row(lbl||"Service",sub))+(q.member?row("Pass session",q.member,true):"")+(q.couponDiscount?row("Offer "+q.coupon,q.couponDiscount,true):"")+(q.points?row("Loyalty points",q.points,true):"")+(q.gift?row("Gift card",q.gift,true):"")+
    '<div class="tot"><span>'+(payNote||"To pay")+'</span><b>'+money(q.total)+'</b></div>'+q.msgs.filter(Boolean).map(m=>'<p class="nd-msg">'+E(m)+'</p>').join("")}
// The total on the screen is the total that is charged. If it has to change (a used code, a new price), the customer sees that first.
const shown={book:null,order:null};
function moved(kind,total,refresh){if(shown[kind]===total)return "";refresh();return "The total is now "+money(total)+". Please check it, then press the button again."}
const PAIDBUT=" Your payment was not used and goes back to you in 5–7 working days.";
function refreshQuote(){const svcs=svcsOf();if(!$("bkQuote")||!svcs.length||bk.step!==3)return;const u=A.me(),i=bookInput();
  $("bkPassAsk").hidden=!!u;const pass=u?A.passFor({userId:u&&u.id,phone:i.phone},i.serviceIds,i.branch):null,mem=pass&&pass.membership;$("bkPassRow").hidden=!mem;if(mem)$("bkPassLeft").textContent="("+(svcs.length>1?"for "+pass.service.name+", ":"")+mem.remaining+" session"+(mem.remaining===1?"":"s")+" left)";
  const pts=u?u.points:0,pmin=A.settings().pointsMin;$("bkPtsRow").hidden=!(u&&pts>=pmin);$("bkPtsN").textContent=pts;
  if($("notes").value&&!$("bkMore").dataset.seen){$("bkMore").open=true;$("bkMore").dataset.seen="1"}
  const {sub,q}=quoteBooking(bookInput());$("bkPay").hidden=!sub;shown.book=q.total;
  $("bkQuote").innerHTML=quoteHTML(sub,q,document.querySelector('input[name="bkpay"]:checked').value==="online"?"To pay now":"To pay at the salon","Service",svcs.map(s=>({n:s.name,p:SalonData.priceFor(s,currentBranch)||0})))}

async function bookSubmit(){
  const btn=$("wizSubmit"),i=bookInput(),{sub,svcs,q}=quoteBooking(i);if(!svcs.length)return;
  let paid=false,payRef="",pay=i.pay;if(!sub)pay="salon";
  const err=m=>{$("formError").textContent=m},mv=moved("book",q.total,refreshQuote);if(mv)return err(mv);
  // Everything is checked before the customer is asked to pay.
  const chk=A.checkBooking(Object.assign({},i,{pay,expect:q.total}));if(!chk.ok){if(!chk.price&&!/^Please type/.test(chk.msg)){bk.time=null;bk.step=2;renderWizard()}return err(chk.msg)}
  btn.disabled=true;
  try{
    if(pay==="online"){if(q.total>0){const r=await U.pay({amount:q.total,label:svcs.map(s=>s.name).join(" + ")+" · "+prettyDate(i.date)+", "+clock(i.time)});if(!r||!r.ok)return;paid=true;payRef=r.ref}else paid=true}
    const res=A.createBooking(Object.assign(i,{pay,paid,payRef,expect:q.total}));
    if(!res.ok){bk.time=null;bk.step=2;renderWizard();err(res.msg+(payRef?PAIDBUT:""));return}
    codeUsed(res.booking.coupon);confirmBooking(res.booking);
  }finally{btn.disabled=false}}

function download(name,type,text){const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500)}
function confirmBooking(b){
  store.set(LAST_KEY,{ids:A.visitParts(b).map(p=>p.serviceId)});
  const parts=A.visitParts(b),team=A.staffPublic(b),many=parts.length>1,nameOf=id=>{const a=data.artists.find(x=>x.id===id);return a&&!SalonData.isSample(a)?a.name:""},soon=!A.canChange(Object.assign({},b,{created:""})).ok;store.set("ndd-visit",{id:b.id,phone:b.phone});
  const msg=["Hello New Duke & Duchess ("+branchLabel(b.branch)+"), I've booked online:","",...parts.map(p=>"• "+p.serviceName+" ("+durText(p.dur)+")"),...(team?["• Stylist: "+team]:[]),"• "+new Date(b.date+"T12:00:00").toLocaleDateString("en-IN",{weekday:"long",day:"numeric",month:"long"})+", "+clock(b.time),"• Name: "+b.name,"• Ref: "+b.id].join("\n");
  const d=U.dialog('<div class="nd-ok">✓</div><h2>You\'re booked!</h2><p class="nd-sub">Booking number <b>'+E(b.id)+'</b></p>'+
    '<dl class="nd-dl">'+(many?parts.map(p=>'<div><dt>'+E(clock(p.time))+'</dt><dd>'+E(p.serviceName)+(nameOf(p.artistId)?'<br><small>with '+E(nameOf(p.artistId))+'</small>':'')+'</dd></div>').join(""):'<div><dt>Service</dt><dd>'+E(b.serviceName)+' · '+durText(b.dur)+'</dd></div>')+'<div><dt>When</dt><dd>'+E(A.fmtDate(b.date))+', '+E(clock(b.time))+'</dd></div><div><dt>Where</dt><dd>'+E(branchLabel(b.branch))+'</dd></div>'+(team&&!many?'<div><dt>With</dt><dd>'+E(team)+'</dd></div>':'')+
    (b.discount?'<div><dt>Code '+E(b.coupon)+'</dt><dd>−'+money(b.discount)+'</dd></div>':'')+
    '<div><dt>Payment</dt><dd>'+(b.total?(b.paid?"Paid "+money(b.total)+" online":money(b.total)+" at the salon"):(b.price?"Nothing to pay":"Price confirmed at the salon"))+'</dd></div></dl>'+
    '<p class="nd-sub">Please come on time and tell us your name. '+(soon?'To cancel, use the button below in the next '+A.settings().lateCancelMin+' minutes. After that, call us.':'You can change or cancel free up to '+A.settings().cancelHours+' hours before.')+'</p>'+
    '<div class="nd-actions"><button type="button" class="nd-btn gold" data-a="ics">Add to calendar</button><button type="button" class="nd-btn" data-a="wa">Tell the salon on WhatsApp</button><button type="button" class="nd-btn" data-a="two">Book for someone with you</button><a class="nd-btn" href="account.html">Change or cancel</a></div>');
  d.addEventListener("click",e=>{const a=e.target.closest("[data-a]");if(!a)return;
    if(a.dataset.a==="ics")download(b.id+".ics","text/calendar",A.ics(b));
    if(a.dataset.a==="wa")openWhatsApp(waLink(b.branch,msg));
    if(a.dataset.a==="two"){d.close();bk.date=b.date;$("name").value="";$("name").dataset.touched="1";renderWizard();goToBooking();U.toast("Now choose a service for the other person.")}});
  bk.time=null;bk.date=null;bk.step=1;bk.svcs=[];bk.artist="any";["notes","bkCoupon","bkGift"].forEach(id=>{if($(id))$(id).value=""});if($("bkPass"))$("bkPass").checked=false;if($("bkPts"))$("bkPts").checked=false;renderWizard()}

// Refresh totals with the running summary
const _summary=renderSummary;
renderSummary=function(){_summary();if(bk.step===3)refreshQuote()};

// Full days: offer the waitlist
const _step2=renderStep2;
renderStep2=function(){_step2();const full=[...document.querySelectorAll("#dayStrip .daybtn:disabled")].filter(b=>b.dataset.off==="full");
  if(full.length&&!$("wlLink")){$("dayHint").insertAdjacentHTML("beforeend",' <button type="button" class="linkbtn" id="wlLink">Day full? Join the waitlist</button>')}};
document.addEventListener("click",e=>{if(e.target.id!=="wlLink")return;const svcs=svcsOf();
  const full=[...document.querySelectorAll("#dayStrip .daybtn:disabled")].filter(b=>b.dataset.off==="full").map(b=>b.dataset.day);
  const d=U.dialog('<h2>Join the waitlist</h2><p class="nd-sub">If someone cancels, we message you first.</p><form class="nd-form"><label>Day<select name="date">'+full.map(x=>'<option value="'+x+'">'+E(prettyDate(x))+'</option>').join("")+'</select></label><label>Your name<input name="name" required value="'+E($("name").value)+'"></label><label>Mobile<input name="phone" type="tel" required value="'+E($("phone").value)+'"></label><button class="nd-btn gold" type="submit">Add me</button></form>');
  d.querySelector("form").addEventListener("submit",ev=>{ev.preventDefault();const v=Object.fromEntries(new FormData(ev.target));if(cleanPhone(v.phone).length<10){U.toast("Please type your 10-digit mobile number.");return}
    A.joinWaitlist({branch:currentBranch,serviceId:bk.svcs[0],serviceName:svcs.map(s=>s.name).join(" + "),date:v.date,name:v.name,phone:cleanPhone(v.phone)});d.close();U.toast("You're on the waiting list. We will call you if a time opens.")})});

// ── Bag checkout: orders ──────────────────────────────────────────────────────────
function orderInput(){const v=id=>($(id)?$(id).value.trim():"");const u=A.me();
  return {branch:$("pickupBranch").value,lines:bagLines().map(l=>({id:l.p.id,qty:l.qty})),name:v("orderName"),phone:cleanPhone(v("orderPhone")),email:v("ordEmail"),coupon:v("ordCoupon"),giftCode:v("ordGift"),
    points:$("ordPts")&&$("ordPts").checked&&u?u.points:0,pay:(document.querySelector('input[name="ordpay"]:checked')||{}).value||"salon"}}
function orderSub(){return bagLines().reduce((n,l)=>n+(l.p.amount||0)*l.qty,0)}
function refreshOrderQuote(){if(!$("ordQuote"))return;const u=A.me(),i=orderInput(),sub=orderSub();$("ordPtsRow").hidden=!(u&&u.points>=A.settings().pointsMin);$("ordPtsN").textContent=u?u.points:0;
  const q=A.quote({kind:"order",subtotal:sub,coupon:i.coupon,points:i.points,giftCode:i.giftCode,phone:i.phone,userId:u&&u.id});shown.order=q.total;
  $("ordQuote").innerHTML=sub?quoteHTML(sub,q,i.pay==="online"?"To pay now":"To pay when you collect","Items"):'<p>Prices are confirmed at the salon.</p>'+(bagLines().some(l=>!l.p.amount)?"":"")}
async function orderSubmit(){const i=orderInput(),sub=orderSub();if(!sub){$("orderError").textContent="Items without a price can't be ordered online. Ask the salon.";return}
  const q=A.quote({kind:"order",subtotal:sub,coupon:i.coupon,points:i.points,giftCode:i.giftCode,phone:i.phone,userId:(A.me()||{}).id});
  const err=m=>{$("orderError").textContent=m},mv=moved("order",q.total,refreshOrderQuote);if(mv)return err(mv);
  const chk=A.checkOrder(Object.assign({},i,{expect:q.total}));if(!chk.ok)return err(chk.msg);
  const btn=$("checkoutBtn");btn.disabled=true;let paid=false,payRef="";
  try{if(i.pay==="online"){if(q.total>0){const r=await U.pay({amount:q.total,label:bagLines().map(l=>l.qty+"× "+l.p.name).join(", ")});if(!r||!r.ok)return;paid=true;payRef=r.ref}else paid=true}
    const res=A.createOrder(Object.assign(i,{paid,payRef,expect:q.total}));if(!res.ok)return err(res.msg+(payRef?PAIDBUT:""));
    const o=res.order;codeUsed(o.coupon);bag={};store.set(BAG_KEY,bag);toggleBag(false);renderProducts();updateCart();
    const msg="Hello New Duke & Duchess ("+branchLabel(o.branch)+"), I've ordered online:\n"+o.lines.map(l=>"• "+l.qty+" × "+l.name).join("\n")+"\nRef: "+o.id;
    const d=U.dialog('<div class="nd-ok">✓</div><h2>Order placed</h2><p class="nd-sub">Order number <b>'+E(o.id)+'</b></p><dl class="nd-dl">'+o.lines.map(l=>'<div><dt>'+l.qty+' ×</dt><dd>'+E(l.name)+'</dd></div>').join("")+'<div><dt>Collect from</dt><dd>'+E(branchLabel(o.branch))+'</dd></div><div><dt>Payment</dt><dd>'+(o.total?(o.paid?"Paid "+money(o.total)+" online":money(o.total)+" when you collect"):"Nothing to pay")+'</dd></div></dl><p class="nd-sub">We tell you when it is ready. Then come and collect it. We don\'t deliver.</p><div class="nd-actions">'+(A.me()?'<a class="nd-btn" href="account.html#orders">See my orders</a>':"")+'<button type="button" class="nd-btn" data-a="wa">Tell the salon on WhatsApp</button></div>');
    d.addEventListener("click",e=>{if(e.target.closest('[data-a="wa"]'))openWhatsApp(waLink(o.branch,msg))})
  }finally{btn.disabled=false}}
const _toggleBag=toggleBag;toggleBag=function(open){_toggleBag(open);if(open){refreshAccount();refreshOrderQuote()}};

// ── Offers carousel ───────────────────────────────────────────────────────────────
function renderCarousel(){const list=A.banners(currentBranch),sec=$("carousel");sec.hidden=!list.length;
  $("ndTrack").innerHTML=list.map(b=>'<article class="offerline"><div><h3>'+E(b.text)+'</h3><p>'+E(b.title)+'</p></div><a class="btn small" href="'+E(b.link||"#booking")+'"'+(b.code?' data-usecode="'+E(b.code)+'"':'')+'>'+E(b.cta||"See more")+'</a></article>').join("")}
document.addEventListener("click",e=>{const c=e.target.closest("[data-usecode]");if(c&&A.codeInfo(c.dataset.usecode)){$("bkCoupon").value=c.dataset.usecode;$("bkCoupon").dataset.touched="1";U.toast(c.dataset.usecode+" is added to your booking.");refreshQuote()}});

// ── Reviews ───────────────────────────────────────────────────────────────────────
function renderReviews(){const list=A.reviews(currentBranch).filter(r=>!r.demo),s=A.ratingSummary(currentBranch);
  // No reviews yet: no empty section. It appears with the first approved review.
  $("reviews").hidden=!list.length;document.querySelectorAll("[data-revlink]").forEach(a=>a.hidden=!list.length);
  $("revIntro").textContent=s.count?s.avg.toFixed(1)+" ★ from "+s.count+" review"+(s.count===1?"":"s")+" at "+branchLabel(currentBranch)+".":"Been to our "+branchLabel(currentBranch)+" salon? Tell others how it was.";
  $("revList").innerHTML=list.length?list.slice(0,6).map(r=>'<article class="nd-rev"><div class="st" aria-label="'+r.rating+' out of 5">'+U.stars(r.rating)+'</div><p>'+E(r.text)+'</p><small>'+E(r.name)+(r.verified?' · verified visit':'')+' · '+E(A.fmtDate(r.date))+'</small></article>').join(""):"";$("revList").hidden=!list.length}
document.addEventListener("click",e=>{if(!e.target.closest("[data-review]"))return;const u=A.me();let rating=5;
  const d=U.dialog('<h2>Write a review</h2><p class="nd-sub">About '+E(branchLabel(currentBranch))+'. It appears after the salon approves it.</p><form class="nd-form"><div class="nd-stars" id="starPick" role="radiogroup" aria-label="Rating">'+[1,2,3,4,5].map(n=>'<button type="button" role="radio" data-n="'+n+'" aria-label="'+n+' star'+(n>1?"s":"")+'" aria-checked="'+(n===5)+'">★</button>').join("")+'</div><label>Your name<input name="name" required value="'+E(u?u.name:"")+'"></label><label>Mobile <span class="nd-opt">(to mark your visit as verified)</span><input name="phone" type="tel" value="'+E(u?u.phone:"")+'"></label><label>Your review<textarea name="text" rows="4" maxlength="500" required></textarea></label><p class="nd-err"></p><button class="nd-btn gold" type="submit">Send review</button></form>');
  const paint=()=>d.querySelectorAll("#starPick button").forEach(b=>{const on=+b.dataset.n<=rating;b.classList.toggle("on",on);b.setAttribute("aria-checked",String(+b.dataset.n===rating))});paint();
  d.querySelector("#starPick").addEventListener("click",ev=>{const b=ev.target.closest("button");if(b){rating=+b.dataset.n;paint()}});
  d.querySelector("form").addEventListener("submit",ev=>{ev.preventDefault();const v=Object.fromEntries(new FormData(ev.target)),r=A.addReview({branch:currentBranch,name:v.name,phone:v.phone,text:v.text,rating});if(!r.ok){d.querySelector(".nd-err").textContent=r.msg;return}d.close();U.toast("Thank you! Your review will appear once the salon approves it.")})});

// ── Passes, gift cards, loyalty ──────────────────────────────────────────────────
function renderPlans(){
  $("planGrid").innerHTML=A.plans().map(p=>{const i=A.planInfo(p,currentBranch);return '<article class="nd-card"><h3>'+E(p.name)+(p.sample?' <small class="egtag">Example</small>':'')+'</h3><p>'+E(i.what)+(i.save?' <b>'+E(i.save)+'</b>':'')+'</p><div class="nd-priceline"><b>'+money(p.price)+'</b><span>use within '+Math.round(p.validDays/30)+' months</span></div><button type="button" class="btn small" data-plan="'+E(p.id)+'">See this pass</button></article>'}).join("");
  const u=A.me(),st=A.settings(),back=st.pointsPerHundred*st.pointValue;
  $("loyaltyCard").innerHTML='<h3>Loyalty points</h3><p>Get '+money(back)+' back in points for every ₹100 you spend. Use points for up to '+st.maxPointsPct+'% of a bill.</p>'+
   (u?'<div class="nd-priceline"><b>'+u.points+' points</b><span>= '+money(u.points*st.pointValue)+'</span></div>':'<button type="button" class="btn small" data-signin>Sign in to collect points</button>')}
document.addEventListener("click",async e=>{
  if(e.target.closest("[data-signin]")){U.signIn(()=>{refreshAccount();renderPlans()});return}
  const pb=e.target.closest("[data-plan]");if(pb){const p=A.plans().find(x=>x.id===pb.dataset.plan),i=A.planInfo(p,currentBranch),u=A.me(),me=store.get(ME_KEY,{});
    const d=U.dialog('<h2>'+E(p.name)+'</h2><p class="nd-sub">'+E(i.what)+' '+E(i.save)+'</p><ol class="passhow"><li>Pay '+money(p.price)+' once.</li><li>When you book, sign in with the same mobile number and tick “Use my pass”.</li><li>Use all '+p.sessions+' visits within '+Math.round(p.validDays/30)+' months, at either salon.</li></ol><form class="nd-form"><label>Your name<input name="name" required value="'+E(u&&u.name||me.name||"")+'"></label><label>Mobile number<input name="phone" type="tel" inputmode="tel" required placeholder="10-digit mobile number" value="'+E(u&&u.phone||me.phone||"")+'"></label><p class="nd-err" aria-live="polite"></p><button class="nd-btn gold" type="submit">Buy for '+money(p.price)+'</button></form>');
    d.querySelector("form").addEventListener("submit",async ev=>{ev.preventDefault();const f=ev.target.elements,phone=cleanPhone(f.phone.value);if(!f.name.value.trim()||!phone){d.querySelector(".nd-err").textContent=phone?"Please type your name.":"Please type your 10-digit mobile number.";return}d.close();
      const r=await U.pay({amount:p.price,label:p.name+" · "+p.sessions+" visits"});if(!r)return;const m=A.buyPlan(p.id,{userId:u&&u.id,phone,name:f.name.value.trim()});if(!m.ok){U.toast(m.msg+PAIDBUT);return}store.set(ME_KEY,{name:f.name.value.trim(),phone});
      if(m.ok){$("phone").value=phone;$("name").value=f.name.value.trim();U.dialog('<div class="nd-ok">✓</div><h2>Your pass is ready</h2><p class="nd-sub">'+E(p.name)+': '+p.sessions+' visits, use them before '+E(A.fmtDate(m.membership.expires))+'. Sign in with '+E(phone)+' when you book, then tick “Use my pass”.</p><div class="nd-actions"><a class="nd-btn gold" href="#booking" onclick="this.closest(\'dialog\').close()">Book a visit</a></div>')}});return}
  if(e.target.closest("#giftBuy"))giftDialog()});
function giftDialog(){const u=A.me();let amt=1000;
  const d=U.dialog('<h2>Give a gift card</h2><p class="nd-sub">For any service or product, at either salon. You get a code to share.</p><form class="nd-form"><div class="nd-chips" id="gAmt">'+[500,1000,2000,5000].map(n=>'<button type="button" data-v="'+n+'" aria-pressed="'+(n===1000)+'">'+money(n)+'</button>').join("")+'</div><label>Other amount (₹100 – ₹20,000)<input name="custom" type="number" min="100" max="20000" step="50" inputmode="numeric"></label><label>For<input name="recipient" placeholder="Friend\'s name"></label><label>Message <span class="nd-opt">(optional)</span><input name="message" maxlength="120" placeholder="Happy birthday!"></label><label>Your name<input name="buyer" required value="'+E(u?u.name:"")+'"></label><label>Your mobile<input name="phone" type="tel" required value="'+E(u?u.phone:"")+'"></label><label>Your email <span class="nd-opt">(optional)</span><input name="email" type="email" value="'+E(u?u.email:"")+'"></label><p class="nd-err"></p><button class="nd-btn gold" type="submit">Continue to payment</button></form>');
  d.querySelector("#gAmt").addEventListener("click",ev=>{const b=ev.target.closest("button");if(!b)return;amt=+b.dataset.v;d.querySelector('[name="custom"]').value="";d.querySelectorAll("#gAmt button").forEach(x=>x.setAttribute("aria-pressed",String(x===b)))});
  d.querySelector('[name="custom"]').addEventListener("input",ev=>{if(ev.target.value){amt=+ev.target.value;d.querySelectorAll("#gAmt button").forEach(x=>x.setAttribute("aria-pressed","false"))}});
  d.querySelector("form").addEventListener("submit",async ev=>{ev.preventDefault();const v=Object.fromEntries(new FormData(ev.target));if(!(amt>=100&&amt<=20000)){d.querySelector(".nd-err").textContent="Choose an amount between ₹100 and ₹20,000.";return}
    if(!cleanPhone(v.phone)){d.querySelector(".nd-err").textContent="Please type your 10-digit mobile number.";return}
    d.close();const r=await U.pay({amount:amt,label:"Gift card for "+(v.recipient||"a friend")});if(!r)return;
    const g=A.buyGiftCard({amount:amt,buyer:v.buyer,recipient:v.recipient,message:v.message,phone:v.phone,email:v.email});if(!g.ok){U.toast(g.msg+PAIDBUT);return}
    const share="https://wa.me/?text="+encodeURIComponent("A gift for you from New Duke & Duchess: "+money(amt)+". Code "+g.card.code+". "+(v.message||"")+" Use it when you book or order.");
    U.dialog('<div class="nd-ok">✓</div><h2>Gift card ready</h2><p class="nd-code big">'+E(g.card.code)+'</p><p class="nd-sub">'+money(amt)+(v.recipient?" for "+E(v.recipient):"")+'. Works for 12 months. Anyone with this code can spend it, so share it only with them.</p><div class="nd-actions"><a class="nd-btn gold" target="_blank" rel="noopener noreferrer" href="'+share+'">Share on WhatsApp</a></div>')})}

// ── Called by customer.js after every render ───────────────────────────────────────
window.NDDX={bookSubmit,orderSubmit,afterRender(){decorate();refreshAccount();fillCode();renderCarousel();renderReviews();renderPlans();refreshOrderQuote();if(bk.step===3)refreshQuote()}};

// ── Deep links from the branch pages: ?branch=rr|nb&svc=haircut ──────────────────
(function(){const q=new URLSearchParams(location.search),b=branchKey[q.get("branch")];decorate();NDDX.afterRender();if(bk.step===3)renderWizard();if(q.get("code"))codeFromLink(q.get("code"));
  if(b){applyBranch(b);if(q.get("svc"))fillBooking(q.get("svc").split(","));else if(location.hash){const el=document.querySelector(location.hash);if(el)setTimeout(()=>el.scrollIntoView(),150)}}})();
})();
