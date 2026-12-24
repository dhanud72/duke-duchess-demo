/* ─────────────────────────────────────────────────────────────────────────────
   DEMO BACKEND  ·  window.NDD_API

   Everything the real platform will do on a server is done here in the browser
   (localStorage key "ndd-demo-v1"), so the whole site can be clicked through
   today. NOTHING here is secure and nothing leaves the device:
     · "Google sign-in" is a form, the mobile OTP is always 123456,
     · "online payment" is a pretend card/UPI screen — no money moves,
     · email / WhatsApp / SMS are written to a log (Admin → Messages), not sent,
     · admin PINs are in this file.

   TO GO LIVE: keep these method names and signatures, replace each body with a
   call to the real backend (Firebase / Supabase / your API). The pages never
   touch localStorage themselves. Replace, in this order:
     1. auth      → Google Identity Services + OTP provider
     2. bookings  → freeSlot()/createBooking()/cancel…()   (server decides slots)
     3. orders    → createOrder() + payment gateway (Razorpay etc.) via charge()
     4. messaging → notify() → WhatsApp Business / SMS (DLT) / email provider
     5. adminLogin() → real roles (owner, location manager)
   ───────────────────────────────────────────────────────────────────────────── */
(function(){
"use strict";
const KEY="ndd-demo-v1",VER=3;
const BRANCHES=["RR Nagar","Nagarabhavi"];
const ADMIN_PINS={"1234":{role:"owner",branch:null,name:"Owner"},"1111":{role:"manager",branch:"RR Nagar",name:"R R Nagar manager"},"2222":{role:"manager",branch:"Nagarabhavi",name:"Nagarabhavi manager"}};
const DEMO_OTP="123456";
const pad=n=>String(n).padStart(2,"0");
const localDate=d=>SalonData.localDate(d);
const today=()=>localDate();
const addDays=(iso,n)=>{const d=new Date(iso+"T12:00:00");d.setDate(d.getDate()+n);return localDate(d)};
// Codes people can type, from the browser's strong random source; letters that look alike (0 O 1 I L) are left out.
const rnd=n=>{const a="ABCDEFGHJKMNPQRSTUVWXYZ23456789",r=crypto.getRandomValues(new Uint32Array(n));return [...r].map(x=>a[x%a.length]).join("")};
const uid=p=>p+"-"+rnd(8);
const nowMin=()=>{const d=new Date();return d.getHours()*60+d.getMinutes()};
const clean=v=>String(v||"").replace(/\D/g,"").slice(-10);
const rupee=n=>"₹"+Math.round(n).toLocaleString("en-IN");

// ── State ────────────────────────────────────────────────────────────────────
let S=load(),vers=0;
function norm(s){s.content=s.content||{faq:null,photos:{}};s.content.photos=s.content.photos||{};s.catalog=s.catalog||{};s.catalog.artists=s.catalog.artists||{};
  if(!s.influencers){s.influencers=[{id:"IN-SAMPLE",name:"Sample Influencer",handle:"@sample",platform:"Instagram",phone:"",commission:5,active:true,demo:true}];if(!s.coupons.some(c=>c.code==="SAMPLE10"))s.coupons.push({code:"SAMPLE10",type:"percent",value:10,min:0,scope:"both",until:"",max:0,uses:0,active:true,oncePer:true,influencerId:"IN-SAMPLE",note:"Sample influencer code"})}
  if(!s.mig){s.mig=1;const f=seed();s.plans=s.plans.map(p=>/^Save about|Save about \d+%\.$/.test(p.perks||"")&&f.plans.find(x=>x.id===p.id)||p);s.banners=s.banners.map(b=>/WELCOME10\.$|Save about 15%\.$|sent in seconds\.$/.test(b.text||"")&&f.banners.find(x=>x.id===b.id)||b);if(s.settings.pointsPerHundred===10)s.settings.pointsPerHundred=5}
  // The real menu cards replaced the example prices: old example edits and example pass prices must not cover them.
  if(!(s.mig>=2)){s.mig=2;const f=seed(),old={hair5:2199,glow4:4399,nails4:2199};s.plans=s.plans.map(p=>old[p.id]===p.price&&f.plans.find(x=>x.id===p.id)||p);s.catalog.services={}}
  // Open codes nobody advertises stay off until the owner switches them on; the shared example gift card goes.
  if(!(s.mig>=3)){s.mig=3;s.coupons.forEach(c=>{if(c.code==="FLAT100"||c.code==="GLOW15"){c.active=false;c.oncePer=true}});s.bookings.forEach((b,n)=>{if(b.demo)b.phone=String(900+n).padStart(10,"0")});s.giftcards=s.giftcards.filter(g=>g.code!=="GC-DEMO-0500");Object.values(s.users).forEach(u=>{if(u.provider==="phone")u.phoneOk=true})}
  s.left=s.left||{};s.codeVisits=s.codeVisits||[];s.bills=s.bills||[];s.billSeq=s.billSeq||{};s.expenses=s.expenses||[];s.custInfo=s.custInfo||{};
  s.settings=Object.assign({gstOn:false,gstin:"",gstService:5,gstProduct:18,gstIncl:true,lateCancelMin:15,seats:{Hair:3,Skin:2,Nails:2,More:1},billNote:"Thank you. See you again!"},s.settings);return s}
function load(){try{const v=JSON.parse(localStorage.getItem(KEY));if(v&&v.ver===VER)return norm(v)}catch(e){}const s=norm(seed());try{localStorage.setItem(KEY,JSON.stringify(s))}catch(e){}return s}
function save(){vers++;let ok=true;try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){ok=false}window.dispatchEvent(new Event("ndd-demo-changed"));return ok}
// Never say "done" for something that could not be stored: go back to the last stored state and say so.
function saved(result){if(save())return result;S=load();vers++;window.dispatchEvent(new Event("ndd-demo-changed"));return {ok:false,msg:"This could not be saved. Nothing was booked or charged. Please call the salon."}}
function seed(){
  // Sample customers get numbers that start with 0: they reach nobody.
  let sno=900;const t=localDate();
  const mk=(d,time,svc,name,art,br,price,phone)=>({id:"BK-"+(1000+Math.floor(Math.random()*8999)),userId:null,name,phone:String(++sno).padStart(10,"0"),email:"",branch:br||"RR Nagar",serviceId:svc,artistId:art,date:addDays(t,d),time,dur:60,price,discount:0,gift:0,points:0,total:price,coupon:"",membershipId:"",pay:"salon",paid:false,status:"booked",created:new Date().toISOString(),source:"demo-seed",demo:true});
  const svcDur={haircut:45,facial:60,manicure:45,hairspa:45};
  const bookings=[mk(1,660,"haircut","Demo guest A","sample-hair","RR Nagar",349),mk(1,720,"haircut","Demo guest B","sample-hair","RR Nagar",349),mk(1,960,"hairspa","Demo guest C","sample-hair","RR Nagar",999),
    mk(1,600,"facial","Demo guest D","sample-skin","RR Nagar",2199),mk(2,840,"facial","Demo guest E","sample-skin","RR Nagar",2199),mk(2,600,"manicure","Demo guest F","sample-nails","Nagarabhavi",1199),mk(0,1020,"haircut","Demo guest G","sample-hair","Nagarabhavi",499),
    mk(-1,660,"haircut","Demo guest H","sample-hair","RR Nagar",349),mk(-2,780,"facial","Demo guest I","sample-skin","RR Nagar",2199),mk(-3,900,"manicure","Demo guest J","sample-nails","Nagarabhavi",1199)];
  bookings.forEach(b=>{b.dur=svcDur[b.serviceId]||60;if(b.date<t){b.status="completed";b.paid=true;b.created=addDays(b.date,-1)+"T10:00:00"}});
  // The past sample visits came through the sample influencer, so that report has something to show.
  bookings.filter(b=>b.date<t).forEach(b=>{b.coupon="SAMPLE10";b.influencerId="IN-SAMPLE";b.discount=Math.round(b.price*.1);b.total=b.price-b.discount});
  return {ver:VER,users:{},session:null,bookings,orders:[],notifications:[],waitlist:[],
    reviews:[
      {id:"RV-1",branch:"RR Nagar",name:"Sample reviewer",rating:5,text:"Sample review: the round LED mirrors and calm treatment room made the facial feel special.",date:addDays(t,-6),status:"approved",demo:true},
      {id:"RV-2",branch:"RR Nagar",name:"Sample reviewer",rating:4,text:"Sample review: easy to book, started on time.",date:addDays(t,-11),status:"approved",demo:true},
      {id:"RV-3",branch:"Nagarabhavi",name:"Sample reviewer",rating:5,text:"Sample review: lovely pedicure lounge and friendly team.",date:addDays(t,-4),status:"approved",demo:true},
      {id:"RV-4",branch:"Nagarabhavi",name:"Sample reviewer",rating:5,text:"Sample review: great haircut, clean tools at every chair.",date:addDays(t,-9),status:"approved",demo:true}],
    coupons:[
      {code:"WELCOME10",type:"percent",value:10,min:0,scope:"both",until:"",max:0,uses:0,active:true,firstOnly:true,note:"10% off your first booking or order"},
      {code:"FLAT100",type:"flat",value:100,min:800,scope:"both",until:"",max:0,uses:0,active:false,oncePer:true,note:"₹100 off above ₹800"},
      {code:"GLOW15",type:"percent",value:15,min:0,scope:"booking",until:addDays(t,60),max:100,uses:0,active:false,oncePer:true,note:"15% off any booking"}],
    giftcards:[],
    plans:[
      {id:"hair5",name:"Haircut pass",category:"Hair",serviceIds:["haircut"],sessions:5,price:1599,validDays:180,perks:"",sample:true},
      {id:"glow4",name:"Facial pass",category:"Skin",serviceIds:["facial"],sessions:4,price:7999,validDays:180,perks:"",sample:true},
      {id:"nails4",name:"Manicure and pedicure pass",category:"Nails",serviceIds:["manicure","pedicure"],sessions:4,price:2999,validDays:180,perks:"",sample:true}],
    owned:[],
    banners:[
      {id:"BN-1",title:"Welcome offer",text:"10% off your first visit.",image:"assets/p-nb-g1.webp",cta:"Use this offer",code:"WELCOME10",link:"#booking",from:"",until:"",order:1,active:true,branches:[]},
      {id:"BN-2",title:"Facial pass",text:"4 facials for one lower price.",image:"assets/p-rr-skin.webp",cta:"See passes",link:"#plans",from:"",until:"",order:2,active:false,branches:[]},
      {id:"BN-3",title:"Gift cards",text:"Give someone a salon visit.",image:"assets/p-nb-g5.webp",cta:"Gift a card",link:"#plans",from:"",until:"",order:3,active:false,branches:[]}],
    staff:{},catalog:{services:{},products:{},addedServices:[],addedProducts:[]},
    mig:3,settings:{cancelHours:4,pointsPerHundred:5,pointValue:1,maxPointsPct:20,pointsMin:50}};
}

// ── Catalogue overlay (admin edits on top of the sheet / built-in content) ────
let baseCache=null,baseVer=-1;
function applyCatalog(data){
  const c=S.catalog;
  data.services.forEach(s=>{const o=c.services[s.id];if(o)Object.assign(s,o)});
  (c.addedServices||[]).forEach(s=>{if(!data.services.some(x=>x.id===s.id))data.services.push(JSON.parse(JSON.stringify(s)))});
  data.services.forEach(s=>{if(s.amount&&(!s.price||/₹|request/i.test(s.price)))s.price=rupee(s.amount)});
  data.products.forEach(p=>{const o=c.products[p.id];if(o)Object.assign(p,o)});
  (c.addedProducts||[]).forEach(p=>{if(!data.products.some(x=>x.id===p.id))data.products.push(JSON.parse(JSON.stringify(p)))});
  data.products.forEach(p=>{if(p.stock!=null){p.inStock=p.stock>0&&p.inStock!==false}if(p.amount)p.price=rupee(p.amount)});
  (S.staffAdded||[]).forEach(a=>{if(!data.artists.some(x=>x.id===a.id))data.artists.push(JSON.parse(JSON.stringify(a)))});
  data.artists.forEach(a=>{const o=S.catalog.artists&&S.catalog.artists[a.id];if(o)Object.assign(a,o)});
  if(S.content&&S.content.photos)Object.assign(data.photos,S.content.photos);
  return data}
function base(){if(baseCache&&baseVer===vers)return baseCache;baseCache=applyCatalog(SalonData.load());baseVer=vers;return baseCache}
window.addEventListener("salon-data-changed",()=>{baseVer=-1});
const svcById=id=>base().services.find(s=>s.id===id);
const priceOf=(id,branch)=>SalonData.priceFor(svcById(id),branch)||0;

// ── Staff, availability ───────────────────────────────────────────────────────
function staffCfg(id){if(!S.staff[id])S.staff[id]={days:{},leave:[]};return S.staff[id]}
function dayCfg(id,dow){const d=(S.staff[id]&&S.staff[id].days&&S.staff[id].days[dow]);return Object.assign({on:true,start:null,end:null,bs:810,be:870},d||{})}
function onLeave(id,iso){return ((S.staff[id]&&S.staff[id].leave)||[]).some(l=>iso>=l.from&&iso<=l.to)}
function eligible(branch,svcId){return base().artists.filter(a=>a.active!==false&&(!a.branches||!a.branches.length||a.branches.includes(branch))&&(a.capabilities||[]).includes(svcId))}
function newRef(p,list){for(;;){const id=p+"-"+(100000+crypto.getRandomValues(new Uint32Array(1))[0]%900000);if(!list.some(b=>b.id===id))return id}}
const busyStatus=b=>b.status==="booked"||b.status==="completed";
// A visit can hold several services, done one after another: b.items = [{serviceId,serviceName,artistId,time,dur,price}].
// Older and seeded bookings have no items; they read as a single part.
const partsOf=b=>b.items&&b.items.length?b.items:[{serviceId:b.serviceId,serviceName:b.serviceName||(svcById(b.serviceId)||{}).name||b.serviceId,artistId:b.artistId,time:b.time,dur:b.dur,price:b.price}];
function artistFree(a,branch,iso,t,dur,ignoreId){
  const info=SalonData.dayInfo(base(),branch,iso);if(info.closed)return false;
  const dow=new Date(iso+"T12:00:00").getDay(),c=dayCfg(a.id,dow);if(!c.on||onLeave(a.id,iso))return false;
  const open=Math.max(info.open,c.start==null?0:c.start),close=Math.min(info.close,c.end==null?1440:c.end);
  if(t<open||t+dur>close)return false;
  if(c.bs!=null&&c.be!=null&&t<c.be&&t+dur>c.bs)return false;
  return !S.bookings.some(b=>b.id!==ignoreId&&b.date===iso&&busyStatus(b)&&partsOf(b).some(p=>p.artistId===a.id&&t<p.time+p.dur&&t+dur>p.time))}
// Returns the artist id who would take this slot, "walk-in" when the service has no
// scheduled artist (e.g. content from a sheet), or null when the slot is not free.
function freeSlot(branch,svcId,artistId,iso,t,dur,ignoreId){
  const info=SalonData.dayInfo(base(),branch,iso);if(info.closed||t<info.open||t+dur>info.close)return null;
  if(artistId&&artistId!=="any"){const a=base().artists.find(x=>x.id===artistId);return a&&a.active!==false&&(!a.branches||!a.branches.length||a.branches.includes(branch))&&artistFree(a,branch,iso,t,dur,ignoreId)?a.id:null}
  const list=eligible(branch,svcId);
  // Nobody is listed for this service yet, so count chairs: only so many guests can have it at once.
  // The same count applies while the only names are stand-ins: they must not make a salon look full.
  const chair=()=>{const c=(svcById(svcId)||{}).category,used=S.bookings.filter(b=>b.id!==ignoreId&&b.branch===branch&&b.date===iso&&busyStatus(b)&&partsOf(b).some(p=>(svcById(p.serviceId)||{}).category===c&&t<p.time+p.dur&&t+dur>p.time)).length;return used<(+S.settings.seats[c]||1)?"walk-in":null};
  if(!list.length)return chair();
  const free=list.filter(a=>artistFree(a,branch,iso,t,dur,ignoreId));if(!free.length)return list.every(SalonData.isSample)?chair():null;
  const load=a=>S.bookings.filter(b=>b.date===iso&&busyStatus(b)&&partsOf(b).some(p=>p.artistId===a.id)).length;
  free.sort((x,y)=>load(x)-load(y));return free[0].id}
// Fits a whole visit starting at t: services back to back, each with someone who can do it.
// list = [{id,dur,artistId?}]. The preferred stylist takes the services they do; others go to anyone free.
// Returns [{serviceId,artistId,time,dur}] or null when any part doesn't fit.
function planVisit(branch,list,iso,t,ignoreId){const out=[];
  for(const x of list){const pref=x.artistId&&x.artistId!=="any"&&eligible(branch,x.id).some(a=>a.id===x.artistId)?x.artistId:"any";
    const who=freeSlot(branch,x.id,pref,iso,t,x.dur,ignoreId);if(!who)return null;out.push({serviceId:x.id,artistId:who,time:t,dur:x.dur});t+=x.dur}
  return out.length?out:null}
// Why a day and time can't be booked, or "". The salon's own desk may also add a visit that started earlier today.
function dateProblem(iso,t,desk){if(!/^\d{4}-\d\d-\d\d$/.test(iso||"")||!(t>=0&&t<1440&&t%1===0))return "Choose a day and time.";const st=base().settings;
  if(iso<today()||(!desk&&iso===today()&&t<nowMin()))return "That time has passed. Please pick another.";
  if(iso>addDays(today(),desk?365:st.daysAhead))return "You can book up to "+(desk?365:st.daysAhead)+" days ahead.";return ""}
const visitList=(ids,artistId)=>ids.map(id=>{const s=svcById(id);return s&&{id,dur:s.duration,artistId}});

// ── Money: coupons, gift cards, points, memberships ───────────────────────────
function user(){return S.session?S.users[S.session]||null:null}
// After an account is deleted only a scrambled mark of the number stays, so "first visit" and "once each" offers can't be had again.
const mark=v=>{let h=5381;for(const c of "ndd:"+v)h=(h*33^c.charCodeAt(0))>>>0;return h.toString(36)};
const marksOf=(phone,userId)=>[clean(phone),userId].filter(Boolean).map(v=>S.left[mark(v)]).filter(Boolean);
function isFirst(phone,userId,exceptId){return !marksOf(phone,userId).some(m=>m.came)&&!S.bookings.concat(S.orders,deskBills()).some(x=>x.id!==exceptId&&x.status!=="cancelled"&&!x.demo&&((phone&&clean(x.phone)===clean(phone))||(userId&&x.userId===userId)))}
function checkCoupon(code,scope,subtotal,who){
  code=String(code||"").trim().toUpperCase();if(!code)return {ok:false,msg:""};
  const c=S.coupons.find(x=>x.code===code);if(!c||!c.active)return {ok:false,msg:"That code isn't valid."};
  const inf=c.influencerId&&S.influencers.find(x=>x.id===c.influencerId);if(inf&&who&&clean(inf.phone).length===10&&clean(inf.phone)===clean(who.phone))return {ok:false,msg:"You can't use your own code."};
  if(c.until&&c.until<today())return {ok:false,msg:"That code has expired."};
  if(c.scope!=="both"&&c.scope!==scope)return {ok:false,msg:"That code works for "+(c.scope==="booking"?"bookings":"store orders")+" only."};
  if(c.max&&c.uses>=c.max)return {ok:false,msg:"That code has been fully used."};
  if(subtotal<c.min)return {ok:false,msg:"Spend "+rupee(c.min)+" or more to use "+code+"."};
  if(c.firstOnly&&!isFirst(who&&who.phone,who&&who.userId,who&&who.exceptId))return {ok:false,msg:code+" is for first-time customers."};
  if(c.oncePer&&marksOf(who&&who.phone,who&&who.userId).some(m=>m.codes.includes(code)))return {ok:false,msg:"You have already used "+code+". It works once per customer."};
  if(c.oncePer&&S.bookings.concat(S.orders,deskBills()).some(x=>x.id!==(who&&who.exceptId)&&x.coupon===code&&x.status!=="cancelled"&&((who&&who.phone&&clean(x.phone)===clean(who.phone))||(who&&who.userId&&x.userId===who.userId))))return {ok:false,msg:"You have already used "+code+". It works once per customer."};
  const d=c.type==="percent"?Math.round(subtotal*c.value/100):Math.min(c.value,subtotal);
  return {ok:true,code,discount:d,msg:code+" applied: −"+rupee(d)}}
// ── Billing (the desk till) ──
// A bill comes from a booking, a shop order, or a walk-in (no srcId). Its source keeps billId; void bills are kept, never deleted.
const deskBills=()=>S.bills.filter(b=>!b.void&&!b.srcId);
const billOf=x=>(x&&x.billId&&S.bills.find(b=>b.id===x.billId&&!b.void))||null;
const srcOf=d=>!d.srcId?null:(d.srcType==="order"?S.orders:S.bookings).find(x=>x.id===d.srcId)||null;
const r2=n=>Math.round((n+Number.EPSILON)*100)/100;
// Only a number proved with a code counts: typing someone's number into a profile must not reach their points, passes or visits.
const userByPhone=p=>{const k=clean(p);return k.length===10?Object.values(S.users).find(u=>u.phoneOk&&u.phone===k)||null:null};
const mine=(u,x)=>x.userId===u.id||!!(u.phoneOk&&u.phone&&clean(x.phone)===u.phone);
// ── Loyalty points: given once per completed sale, taken back if it is undone ──
const saleUser=x=>(x.userId&&S.users[x.userId])||userByPhone(x.phone);
function earn(x){if(x.earnedBy)return 0;const u=saleUser(x);if(!u)return 0;const n=Math.max(0,Math.floor((x.total||0)*S.settings.pointsPerHundred/100));u.points+=n;x.earned=n;x.earnedBy=u.id;
  return n}
function unearn(x){if(x.earnedBy){const u=S.users[x.earnedBy];if(u)u.points-=x.earned||0}
  delete x.earned;delete x.earnedBy}
// Gives back what a cancelled booking or order had used, once.
function giveBack(x){if(x.giftCode&&x.gift){const g=S.giftcards.find(y=>y.code===x.giftCode);if(g)g.balance=r2(g.balance+x.gift)}
  if(x.points&&x.userId&&S.users[x.userId])S.users[x.userId].points+=x.points;
  if(x.membershipId){const m=S.owned.find(y=>y.id===x.membershipId);if(m)m.remaining++}
  if(x.coupon){const c=S.coupons.find(y=>y.code===x.coupon);if(c&&c.uses>0)c.uses--}
  if(x.pay==="online"&&x.paid&&x.total>0)x.refundDue=x.total}
// Works out a bill from what is on the screen. Pure: changes nothing. Amounts are in rupees, tax to the paisa, total to the rupee.
function billCalc(d){
  const st=S.settings,src=srcOf(d),errors=[],msgs=[],num=v=>{const n=+v;return Number.isFinite(n)?n:NaN};
  const lines=(d.lines||[]).map(l=>Object.assign({},l,{qty:num(l.qty),price:num(l.price)}));
  if(!lines.length)errors.push("Add at least one item.");
  if(lines.some(l=>!String(l.name||"").trim()))errors.push("Give every item a name.");
  if(lines.some(l=>!(l.qty>=1)||l.qty%1||!(l.price>=0)))errors.push("Check the quantity and price of every item.");
  lines.forEach(l=>{if(!(l.qty>=0))l.qty=0;if(!(l.price>=0))l.price=0});
  const sub=r2(lines.reduce((n,l)=>n+l.qty*l.price,0));let left=sub;
  const cut=n=>{const x=r2(Math.max(0,Math.min(n||0,left)));left=r2(left-x);return x};
  // A booking's pass and code belong to what was booked. If the desk changes the price, a % code follows it; if the item is removed, they go too.
  const own=src?r2(lines.filter(l=>l.src).reduce((n,l)=>n+l.qty*l.price,0)):0,was=src?(src.price!=null?src.price:src.subtotal)||0:0;
  const member=cut(Math.min(src&&src.member||0,own));
  let code="",codeCut=0,newCode=false;
  if(src&&src.coupon){const c=S.coupons.find(x=>x.code===src.coupon),base0=was-(src.member||0),base1=Math.max(0,own-member);codeCut=cut(c&&c.type==="flat"?Math.min(src.discount||0,base1):base0>0?Math.round((src.discount||0)*base1/base0):0);if(codeCut)code=src.coupon}
  else if(String(d.code||"").trim()){const c=checkCoupon(d.code,lines.some(l=>l.type!=="product")?"booking":"order",left,{phone:d.phone,userId:src&&src.userId,exceptId:src&&src.id});if(c.ok){code=c.code;codeCut=cut(c.discount);newCode=true;msgs.push(c.msg)}else errors.push(c.msg)}
  const mv=num(d.manualValue||0);if(!(mv>=0)||(d.manualType==="percent"&&mv>100))errors.push("Check the extra discount.");
  const manual=cut(d.manualType==="percent"?left*(mv||0)/100:mv||0);
  const net=left,off=r2(sub-net);
  // Share the discounts over the lines so each tax rate is charged on what was really paid.
  let rest=net;lines.forEach((l,i)=>{l.net=i===lines.length-1?r2(rest):sub?r2(l.qty*l.price*net/sub):0;rest-=l.net});
  const rates={};lines.forEach(l=>{const rate=st.gstOn?+(l.type==="product"?st.gstProduct:st.gstService)||0:0,x=rates[rate]=rates[rate]||{rate,amount:0};x.amount+=l.net});
  const taxes=Object.values(rates).map(x=>{const taxable=st.gstIncl?r2(x.amount/(1+x.rate/100)):r2(x.amount),tax=st.gstIncl?r2(x.amount-taxable):r2(x.amount*x.rate/100);return {rate:x.rate,taxable,tax}}).filter(x=>x.tax>0);
  const tax=r2(taxes.reduce((n,x)=>n+x.tax,0)),raw=r2(net+(st.gstIncl?0:tax)),amount=Math.round(raw),roundOff=r2(amount-raw);
  let pay=amount;const use=n=>{const x=Math.max(0,Math.min(n||0,pay));pay=r2(pay-x);return x};
  const oldGift=use(src&&src.gift),oldPoints=use((src&&src.points||0)*st.pointValue);
  const u=userByPhone(d.phone);let points=0;
  if(d.usePoints&&u&&u.points>=st.pointsMin&&st.pointValue>0){points=Math.max(0,Math.min(u.points,Math.floor(amount*st.maxPointsPct/100/st.pointValue)-(src&&src.points||0),Math.floor(pay/st.pointValue)));use(points*st.pointValue)}
  let gift=0,giftCode="";
  if(String(d.giftCode||"").trim()){const g=giftOf(d.giftCode);if(g&&g.balance>0){gift=use(g.balance);giftCode=g.code}else errors.push("Gift card not found or empty.")}
  const total=pay,prepaid=src&&src.pay==="online"&&src.paid?src.total||0:0,refund=r2(Math.max(0,prepaid-total)),payable=r2(Math.max(0,total-prepaid));
  const got={cash:0,upi:0,card:0};Object.keys(got).forEach(k=>{const n=num((d.pay||{})[k]||0);if(!(n>=0))errors.push("Check the payment amounts.");else got[k]=r2(n)});
  const other=r2(got.upi+got.card);if(other>payable)errors.push("UPI and card add up to more than the bill.");
  const cash=r2(Math.max(0,Math.min(got.cash,payable-other))),change=r2(Math.max(0,got.cash-cash)),due=r2(Math.max(0,payable-other-cash));
  return {lines,sub,member,code,newCode,codeCut,manual,off,net,taxes,tax,amount,roundOff,gift,giftCode,oldGift,points,oldPoints,total,prepaid,refund,payable,cash,upi:got.upi,card:got.card,change,due,errors:[...new Set(errors)],msgs,user:u}}
// GST wants one unbroken series per branch and financial year (April to March): RR/26-27/0001
function billNo(branch,iso){const y=+iso.slice(0,4)-(+iso.slice(5,7)<4?1:0),k=(branch==="RR Nagar"?"RR":"NB")+"/"+String(y).slice(2)+"-"+String(y+1).slice(2);S.billSeq[k]=(S.billSeq[k]||0)+1;return k+"/"+String(S.billSeq[k]).padStart(4,"0")}
// A shop order is a sale once it is paid online or collected, on that day (in India time, not UTC).
const orderSold=o=>o.status==="collected"||(o.status!=="cancelled"&&o.pay==="online"&&o.paid),orderDay=o=>o.soldDay||localDate(new Date(o.created));
// Every sale once: the bill if there is one, otherwise the completed booking or the shop order. All analysis reads this.
function salesList(branch){const share=(total,net,l)=>net?total*l/net:0,ok=x=>!branch||x.branch===branch,L=[];
  S.bills.filter(b=>!b.void&&ok(b)).forEach(b=>{const s=srcOf(b),at=new Date(b.created);L.push({kind:"bill",id:b.id,day:b.day,min:b.srcType==="order"?null:s&&s.time!=null?s.time:at.getHours()*60,branch:b.branch,phone:b.phone,name:b.name,total:b.total,cut:b.discount,due:b.due,parts:b.lines.map(l=>({type:l.type,name:l.name,staffId:l.staffId,qty:l.qty,v:share(b.total,b.net,l.net)}))})});
  S.bookings.filter(b=>b.status==="completed"&&!billOf(b)&&ok(b)).forEach(b=>{const ps=partsOf(b),sum=ps.reduce((n,p)=>n+(p.price||0),0);L.push({kind:"booking",id:b.id,day:b.date,min:b.time,branch:b.branch,phone:clean(b.phone),name:b.name,total:b.total,cut:b.discount||0,due:0,parts:ps.map(p=>({type:"service",name:p.serviceName,staffId:p.artistId,qty:1,v:share(b.total,sum,p.price||0)}))})});
  S.orders.filter(o=>orderSold(o)&&!billOf(o)&&ok(o)).forEach(o=>{const sum=o.lines.reduce((n,l)=>n+l.qty*l.price,0);L.push({kind:"order",id:o.id,day:orderDay(o),min:null,branch:o.branch,phone:clean(o.phone),name:o.name,total:o.total,cut:o.discount||0,due:0,parts:o.lines.map(l=>({type:"product",name:l.name,staffId:"",qty:l.qty,v:share(o.total,sum,l.qty*l.price)}))})});
  return L.sort((a,b)=>a.day.localeCompare(b.day))}
const dayGap=(a,b)=>Math.round((new Date(b+"T12:00:00")-new Date(a+"T12:00:00"))/864e5);
function moveStock(lines,sign){lines.filter(l=>l.type==="product"&&l.id&&!l.src).forEach(l=>{const p=base().products.find(x=>x.id===l.id);if(p&&p.stock!=null){S.catalog.products[p.id]=Object.assign(S.catalog.products[p.id]||{},{stock:p.stock+sign*l.qty});vers++}})}

// ── Influencers: a coupon with influencerId belongs to that influencer; bookings and orders keep the id ──
const codeOwner=code=>{const c=code&&S.coupons.find(x=>x.code===code);return (c&&c.influencerId)||""};
// The commission agreed on the day the code was used stays with that sale.
const rateOf=code=>{const i=S.influencers.find(x=>x.id===codeOwner(code));return i?+i.commission||0:0};
const influencerOf=x=>{const id=x.influencerId||codeOwner(x.coupon);return id?S.influencers.find(i=>i.id===id)||null:null};
// Every booking/order made with an influencer's code between two days (by the day the code was used).
function influencerUses(branch,from,to,infId){
  const all=S.bookings.concat(S.orders,deskBills()).filter(x=>x.status!=="cancelled").sort((a,b)=>a.created.localeCompare(b.created));
  const firstRef=new Map();all.forEach(x=>{const k=clean(x.phone);if(k&&!firstRef.has(k))firstRef.set(k,x.id)});
  const row=(x,kind)=>{const inf=influencerOf(x);if(!inf||(infId&&inf.id!==infId)||(branch&&x.branch!==branch))return null;const day=localDate(new Date(x.created));if(day<from||day>to)return null;
    const bl=kind==="bill"?x:billOf(x),bill=bl?bl.sub:kind==="booking"?x.price:x.subtotal,net=bl?bl.net:bill-(x.discount||0)-(x.member||0),done=x.status==="completed"||x.status==="collected",lost=x.status==="cancelled"||x.status==="noshow";
    return {ref:x.id,kind,influencer:inf,code:x.coupon,day,at:x.created,visit:x.date||"",name:x.name,phone:clean(x.phone),email:x.email||"",branch:x.branch,what:kind==="bill"?x.lines.map(l=>l.name).join(" + "):kind==="booking"?partsOf(x).map(p=>p.serviceName).join(" + "):x.lines.map(l=>l.qty+"× "+l.name).join(", "),bill,discount:bl?r2(bl.codeCut+bl.manual):x.discount||0,net,status:x.status,done,lost,isNew:firstRef.get(clean(x.phone))===x.id,commission:done?net*(x.commissionPct==null?inf.commission||0:x.commissionPct)/100:0,demo:!!x.demo}};
  return S.bookings.map(b=>row(b,"booking")).concat(S.orders.map(o=>row(o,"order")),deskBills().map(b=>row(b,"bill"))).filter(Boolean).sort((a,b)=>b.at.localeCompare(a.at))}
// Gift cards work for 12 months, as the terms say. Spaces, dashes and small letters don't matter.
const giftOf=code=>{const k=String(code||"").toUpperCase().replace(/[^A-Z0-9]/g,"");return k?S.giftcards.find(x=>x.code.replace(/-/g,"")===k&&addDays(x.created,365)>=today())||null:null};
function giftBalance(code){const g=giftOf(code);return g?g.balance:null}
function myPoints(u){return u?u.points||0:0}
const planCovers=(p,svc)=>!!p&&(p.serviceIds&&p.serviceIds.length?p.serviceIds.includes(svc.id):p.category===svc.category);
// What a pass covers and what it really saves at this branch, worked out from today's prices.
function planInfo(p,branch){const l=(p.serviceIds||[]).map(svcById).filter(Boolean);if(!l.length)return {what:p.perks||p.sessions+" visits",save:"",services:""};
  const names=l.map(s=>s.name).join(" or "),cuts=l.map(s=>priceOf(s.id,branch)*p.sessions-p.price).sort((a,b)=>a-b),lo=cuts[0],hi=cuts[cuts.length-1];
  return {services:names,what:p.sessions+" visits for "+names+".",save:lo<=0?"":lo===hi?"You save "+rupee(lo)+".":"You save "+rupee(lo)+" to "+rupee(hi)+"."}}
function membershipFor(who,svc){
  // Only for the signed-in owner of the pass: a typed mobile number is not proof.
  const u=who&&who.userId&&S.users[who.userId];if(!svc||!u)return null;const t=today();
  return S.owned.find(m=>m.remaining>0&&m.expires>=t&&mine(u,m)&&planCovers(S.plans.find(p=>p.id===m.planId),svc))||null}
// A pass covers one service per visit: the dearest one it is valid for.
function passFor(who,ids,branch){let best=null;ids.forEach(id=>{const svc=svcById(id),m=membershipFor(who,svc),amount=svc?priceOf(id,branch):0;if(m&&(!best||amount>best.amount))best={membership:m,service:svc,amount}});return best}
// Price a basket. kind = "booking" | "order". lines are {amount}.
function quote(o){
  const sub=o.subtotal,r={sub,coupon:null,couponDiscount:0,member:0,gift:0,points:0,total:sub,msgs:[]};
  let left=sub;
  if(o.useMembership&&o.membershipId){r.member=o.memberAmount==null?sub:Math.min(sub,o.memberAmount);left=sub-r.member}
  if(left>0&&o.coupon){const c=checkCoupon(o.coupon,o.kind,left,{phone:o.phone,userId:o.userId});if(c.ok){r.coupon=c.code;r.couponDiscount=c.discount;left-=c.discount}r.msgs.push(c.msg)}
  if(left>0&&o.points>0&&o.userId&&S.users[o.userId]&&S.users[o.userId].points>=S.settings.pointsMin){const u=S.users[o.userId];const cap=Math.floor(left*S.settings.maxPointsPct/100/S.settings.pointValue);r.points=Math.max(0,Math.min(Math.floor(o.points),u.points,cap));left-=r.points*S.settings.pointValue}
  if(left>0&&o.giftCode){const g=giftOf(o.giftCode);if(g&&g.balance>0){r.gift=Math.min(g.balance,left);left-=r.gift}else r.msgs.push("Gift card not found or empty.")}
  r.total=Math.max(0,Math.round(left));return r}

// ── Messages (logged, not sent) ───────────────────────────────────────────────
function notify(channel,to,text,extra){if(!to)return;S.notifications.unshift(Object.assign({id:uid("MSG"),at:new Date().toISOString(),channel,to,text},extra||{}));S.notifications=S.notifications.slice(0,300)}
const fmtDate=iso=>new Date(iso+"T12:00:00").toLocaleDateString("en-IN",{weekday:"short",day:"numeric",month:"short"});
const fmtTime=m=>SalonData.clock(m);

// ── Public API ────────────────────────────────────────────────────────────────
const staffNames=b=>[...new Set(partsOf(b).map(p=>(base().artists.find(a=>a.id===p.artistId)||{}).name).filter(Boolean))].join(" & ");
const API={
  // —— analysis, customer cards, expenses
  insights(branch,from,to){const all=salesList(branch),inn=all.filter(s=>s.day>=from&&s.day<=to),n=dayGap(from,to)+1,pf=addDays(from,-n),pt=addDays(from,-1),prev=all.filter(s=>s.day>=pf&&s.day<=pt);
    const first={};all.forEach(s=>{if(s.phone&&!first[s.phone])first[s.phone]=s.day});
    const sum=l=>l.reduce((t,s)=>t+s.total,0),basic=(l,f)=>{const ph=[...new Set(l.map(s=>s.phone).filter(Boolean))],nw=ph.filter(p=>first[p]>=f).length;return {sales:Math.round(sum(l)),count:l.length,avg:l.length?Math.round(sum(l)/l.length):0,people:ph.length,fresh:nw,back:ph.length-nw}};
    const days={},week=[0,1,2,3,4,5,6].map(()=>({days:0,sales:0})),hours={},svc={},prd={},other={},staff={},br={},ppl={};
    for(let d=from;d<=to;d=addDays(d,1)){days[d]={sales:0,n:0};if(d<=today())week[new Date(d+"T12:00:00").getDay()].days++}
    inn.forEach(s=>{days[s.day].sales+=s.total;days[s.day].n++;week[new Date(s.day+"T12:00:00").getDay()].sales+=s.total;if(s.min!=null){const h=Math.floor(s.min/60);hours[h]=(hours[h]||0)+1}br[s.branch]=(br[s.branch]||0)+s.total;
      if(s.phone){const p=ppl[s.phone]=ppl[s.phone]||{phone:s.phone,name:s.name,n:0,rev:0};p.n++;p.rev+=s.total;p.name=s.name||p.name}
      s.parts.forEach(p=>{const to2=p.type==="product"?prd:p.type==="other"?other:svc;to2[p.name]=to2[p.name]||{n:0,rev:0};to2[p.name].n+=p.qty;to2[p.name].rev+=p.v;if(p.type==="service"){const k=p.staffId&&p.staffId!=="walk-in"?p.staffId:"";staff[k]=staff[k]||{n:0,rev:0};staff[k].n+=p.qty;staff[k].rev+=p.v}})});
    return {n,prevFrom:pf,prevTo:pt,now:basic(inn,from),prev:basic(prev,pf),hasPrev:prev.length>0,days,week,hours,svc,prd,other,staff,branches:br,top:Object.values(ppl).sort((a,b)=>b.rev-a.rev).slice(0,8),cut:Math.round(inn.reduce((t,s)=>t+s.cut,0)),due:r2(inn.reduce((t,s)=>t+s.due,0)),expenses:r2(API.expenses(branch,from,to).reduce((t,e)=>t+e.amount,0)),takings:API.takings(branch,from,to)}},
  // Came before, but not in the last `gap` days, and nothing booked ahead.
  lapsed(branch,gap){const m={},t=today();salesList(branch).forEach(s=>{if(!s.phone||s.day>t)return;const c=m[s.phone]=m[s.phone]||{phone:s.phone,n:0,rev:0};c.n++;c.rev+=s.total;c.last=s.day;c.name=s.name||c.name;c.what=s.parts.map(p=>p.name).join(" + ")});
    const ahead=new Set(S.bookings.filter(b=>b.status==="booked"&&b.date>=t).map(b=>clean(b.phone)));return Object.values(m).filter(c=>dayGap(c.last,t)>gap&&!ahead.has(c.phone)).map(c=>Object.assign(c,{ago:dayGap(c.last,t)})).sort((a,b)=>b.rev-a.rev)},
  customerCard(phone,branch){const k=clean(phone),L=salesList(branch).filter(s=>s.phone===k).reverse(),u=userByPhone(k),fav={};L.forEach(s=>s.parts.forEach(p=>{if(p.type==="service")fav[p.name]=(fav[p.name]||0)+p.qty}));const bk=S.bookings.filter(b=>clean(b.phone)===k&&(!branch||b.branch===branch));
    return {phone:k,name:(L.find(s=>s.name)||bk.find(b=>b.name)||u||{}).name||"",visits:L.length,spent:Math.round(L.reduce((n,s)=>n+s.total,0)),avg:L.length?Math.round(L.reduce((n,s)=>n+s.total,0)/L.length):0,due:r2(L.reduce((n,s)=>n+s.due,0)),fav:(Object.entries(fav).sort((a,b)=>b[1]-a[1])[0]||[""])[0],points:u?u.points:0,sales:L,next:bk.filter(b=>b.status==="booked"&&b.date>=today()).sort((a,b)=>a.date.localeCompare(b.date)),missed:bk.filter(b=>b.status==="noshow").length,info:Object.assign({note:"",bday:""},S.custInfo[k])}},
  saveCustomerInfo(phone,p){const k=clean(phone);if(k.length<10)return {ok:false,msg:"No mobile number."};if(p.bday&&!/^(0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|3[01])$/.test(p.bday))return {ok:false,msg:"Choose both the day and the month."};S.custInfo[k]={note:String(p.note||"").trim().slice(0,300),bday:p.bday||""};save();return {ok:true}},
  birthdays(branch,ahead){const t=today(),known=new Map(API.customers(branch).map(c=>[c.phone,c.name])),L=[];for(let i=0;i<=ahead;i++){const d=addDays(t,i);Object.keys(S.custInfo).forEach(k=>{if(S.custInfo[k].bday===d.slice(5)&&known.has(k))L.push({phone:k,name:known.get(k),day:d,ago:i})})}return L},
  expenses:(branch,from,to)=>S.expenses.filter(e=>(!branch||e.branch===branch)&&e.day>=from&&e.day<=to).sort((a,b)=>b.day.localeCompare(a.day)),
  addExpense(e,by){const n=r2(+e.amount);if(!(n>0))return {ok:false,msg:"Enter the amount."};if(!/^\d{4}-\d\d-\d\d$/.test(e.day||"")||e.day>today())return {ok:false,msg:"Choose today or an earlier date."};S.expenses.push({id:uid("EX"),day:e.day,branch:e.branch,cat:e.cat,note:String(e.note||"").trim(),amount:n,method:e.method,by:by||""});save();return {ok:true}},
  removeExpense(id){S.expenses=S.expenses.filter(e=>e.id!==id);save()},
  hasSampleSales:()=>S.bills.some(b=>b.demo),
  clearSampleSales(){S.bills=S.bills.filter(b=>!b.demo);S.expenses=S.expenses.filter(e=>!e.demo);save()},
  // 60 days of invented bills up to yesterday, so the charts can be shown before the salon has real ones. Numbers start with 0: nobody can be messaged.
  addSampleSales(){if(API.hasSampleSales())return;let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647,pick=l=>l[Math.floor(rnd()*l.length)],t=today(),c=base(),names=["Divya","Meera","Ravi","Kiran","Divya","Suma","Arjun","Neha","Pooja","Vikram","Lakshmi","Anil"];let no=0;
    const svcs=c.services.filter(s=>s.active!==false),prds=c.products.filter(p=>p.active!==false);
    for(let i=60;i>=1;i--){const day=addDays(t,-i),dow=new Date(day+"T12:00:00").getDay(),n=Math.round([7,2,2,3,3,5,8][dow]*(i<=30?1.15:1)*(.7+rnd()*.6));
      for(let j=0;j<n;j++){const br=rnd()<.6?BRANCHES[0]:BRANCHES[1],who=1+Math.floor(rnd()*rnd()*70),lines=[],add=l=>lines.push(Object.assign({id:"",qty:1,src:true,staffId:""},l,{net:l.price}));
        for(let k=0;k<(rnd()<.3?2:1);k++){let s=pick(svcs);if((SalonData.priceFor(s,br)||0)>3000&&rnd()<.9)s=svcs[0];const team=c.artists.filter(a=>a.active!==false&&(!a.branches||!a.branches.length||a.branches.includes(br))&&(!a.skills||!a.skills.length||a.skills.includes(s.id)));add({type:"service",name:s.name,staffId:team.length?pick(team).id:"",price:SalonData.priceFor(s,br)||0})}
        if(rnd()<.22){const p=pick(prds);add({type:"product",name:p.name,price:p.amount||0})}
        const tot=lines.reduce((x,l)=>x+l.price,0),hr=pick([10,11,11,12,14,15,16,17,17,18,18,18,19,19]),at=new Date(day+"T12:00:00");at.setHours(hr,Math.floor(rnd()*60));
        S.bills.push({id:"SAMPLE-"+String(++no).padStart(3,"0"),demo:true,srcType:"",srcId:"",branch:br,name:names[who%names.length]+" (sample "+who+")",phone:String(who).padStart(10,"0"),email:"",userId:null,created:at.toISOString(),day,by:"Sample",lines,sub:tot,member:0,coupon:"",influencerId:"",codeCut:0,newCode:false,manual:0,discount:0,net:tot,gst:null,taxes:[],tax:0,roundOff:0,amount:tot,gift:0,giftCode:"",oldGift:0,points:0,oldPoints:0,total:tot,prepaid:0,refund:0,payments:tot?[{method:pick(["upi","upi","upi","cash","cash","card"]),amount:tot,day}]:[],change:0,due:0,paid:true,status:"completed"})}
      if(i%15===5)BRANCHES.forEach((b,k)=>S.expenses.push({id:"EX-S"+i+k,demo:true,day,branch:b,cat:i%30===20?"Rent":"Stock",note:"Sample",amount:i%30===20?25000:6000,method:"upi",by:"Sample"}))}
    save()},
  // —— billing
  billCalc,billOf,
  bills:(branch,from,to)=>S.bills.filter(b=>(!branch||b.branch===branch)&&b.day>=from&&b.day<=to).sort((a,b)=>b.created.localeCompare(a.created)),
  bill:id=>S.bills.find(b=>b.id===id)||null,
  // Money received between two days, by the day it came in (a due paid later counts on that later day).
  takings(branch,from,to){const t={cash:0,upi:0,card:0,online:0};S.bills.filter(b=>!b.void&&(!branch||b.branch===branch)).forEach(b=>b.payments.forEach(p=>{if(p.day>=from&&p.day<=to)t[p.method]=r2(t[p.method]+p.amount)}));return t},
  billDraft(type,id){const x=(type==="order"?S.orders:S.bookings).find(y=>y.id===id);if(!x)return null;
    return {srcType:type,srcId:id,branch:x.branch,name:x.name,phone:x.phone,email:x.email||"",code:"",manualType:"flat",manualValue:0,giftCode:"",usePoints:false,pay:{},
      lines:type==="order"?x.lines.map(l=>({type:"product",id:l.id,name:l.name,qty:l.qty,price:l.price,src:true})):partsOf(x).map((p,i)=>({type:"service",id:p.serviceId,name:p.serviceName,staffId:p.artistId==="walk-in"?"":p.artistId,qty:1,price:p.price||0,src:true,part:i}))}},
  // Only the owner can sell below the menu price or give an extra discount. Others may charge more (long hair, extra work).
  createBill(d,by,role){
    const src=srcOf(d);if(d.srcId&&!src)return {ok:false,msg:"That booking or order was not found."};if(src&&billOf(src))return {ok:false,msg:"Already billed: "+src.billId+"."};if(src&&(src.status==="cancelled"||src.status==="noshow"))return {ok:false,msg:"This one is "+src.status+"."};
    const c=billCalc(d),phone=clean(d.phone);if(c.errors.length)return {ok:false,msg:c.errors[0]};
    if(role==="manager"){if(c.manual>0)return {ok:false,msg:"Only the owner can give an extra discount."};
      const was=src?(d.srcType==="order"?src.lines.map(l=>[l.id,l.price]):partsOf(src).map(p=>[p.serviceId,p.price||0])):[];
      for(const l of c.lines){if(!l.id||l.type==="other")continue;const p=l.type==="product"?(base().products.find(x=>x.id===l.id)||{}).amount||0:priceOf(l.id,d.branch),b=was.find(w=>w[0]===l.id),low=l.src&&b?Math.min(p,b[1]):p;if(l.price<low)return {ok:false,msg:"Only the owner can charge less than "+rupee(low)+" for "+l.name+"."}}}
    if(c.due>0&&(!String(d.name||"").trim()||phone.length<10))return {ok:false,msg:rupee(c.due)+" is still unpaid. Take the full amount, or add a name and mobile to keep it as due."};
    if(d.phone&&phone.length<10)return {ok:false,msg:"Enter a 10-digit mobile number, or leave it empty."};
    const need={};c.lines.filter(l=>l.type==="product"&&l.id&&!l.src).forEach(l=>need[l.id]=(need[l.id]||0)+l.qty);
    for(const id in need){const p=base().products.find(x=>x.id===id);if(p&&p.stock!=null&&p.stock<need[id])return {ok:false,msg:p.name+": only "+p.stock+" in stock."}}
    const day=today(),st=S.settings,id=billNo(d.branch,day),cp=c.newCode&&S.coupons.find(x=>x.code===c.code);
    const pays=[["online",c.prepaid],["cash",c.cash],["upi",c.upi],["card",c.card],["cash",-c.refund]].filter(p=>p[1]).map(p=>({method:p[0],amount:p[1],day}));
    const b={id,srcType:src?d.srcType:"",srcId:src?src.id:"",branch:d.branch,name:String(d.name||"").trim(),phone,email:d.email||"",userId:src?src.userId:c.user?c.user.id:null,created:new Date().toISOString(),day,by:by||"",
      lines:c.lines.map(l=>({type:l.type,id:l.id||"",name:l.name,staffId:l.staffId||"",qty:l.qty,price:l.price,net:l.net,src:!!l.src})),sub:c.sub,member:c.member,coupon:c.code,influencerId:codeOwner(c.code),codeCut:c.codeCut,newCode:c.newCode,manual:c.manual,discount:r2(c.codeCut+c.manual),net:c.net,
      gst:st.gstOn?{gstin:st.gstin,incl:!!st.gstIncl}:null,taxes:c.taxes,tax:c.tax,roundOff:c.roundOff,amount:c.amount,gift:c.gift,giftCode:c.giftCode,oldGift:c.oldGift,points:c.points,oldPoints:c.oldPoints,total:c.total,prepaid:c.prepaid,refund:c.refund,payments:pays,change:c.change,due:c.due,paid:!c.due,status:"completed"};
    if(b.influencerId)b.commissionPct=src&&src.commissionPct!=null&&!c.newCode?src.commissionPct:rateOf(c.code);
    moveStock(b.lines,-1);if(cp)cp.uses++;
    if(c.gift){const g=S.giftcards.find(x=>x.code===c.giftCode);g.balance=r2(g.balance-c.gift)}if(c.points)c.user.points-=c.points;
    S.bills.push(b);
    if(src){b.prev=JSON.parse(JSON.stringify({price:src.price,subtotal:src.subtotal,discount:src.discount,total:src.total,paid:src.paid,coupon:src.coupon,influencerId:src.influencerId||"",commissionPct:src.commissionPct,status:src.status,items:src.items||null,soldDay:src.soldDay}));
      src.billId=id;src.total=c.total;src.coupon=c.code;src.influencerId=b.influencerId;if(b.commissionPct!=null)src.commissionPct=b.commissionPct;src.discount=c.codeCut;unearn(src);
      if(d.srcType==="booking"){const own=c.lines.filter(l=>l.src);if(src.items)own.forEach(l=>{if(src.items[l.part])src.items[l.part].price=l.price});src.price=own.reduce((n,l)=>n+l.price*l.qty,0);if(src.status!=="completed")API.setBookingStatus(src.id,"completed");else earn(src)}
      else if(src.status!=="collected")API.setOrderStatus(src.id,"collected");else earn(src);
      src.paid=b.paid}
    else earn(b);
    if(phone)notify("whatsapp","+91"+phone,"Bill "+id+" from New Duke & Duchess, "+b.branch+": "+rupee(b.amount)+(b.due?". Due: "+rupee(b.due):". Paid")+". Thank you.",{ref:id});
    return saved({ok:true,bill:b,change:c.change})},
  payDue(id,method,amount){const b=API.bill(id);amount=r2(+amount);if(!b||b.void||!["cash","upi","card"].includes(method))return {ok:false,msg:"Not found."};if(!(amount>0)||amount>b.due)return {ok:false,msg:"Enter an amount up to "+rupee(b.due)+"."};
    b.payments.push({method,amount,day:today()});b.due=r2(b.due-amount);b.paid=!b.due;const s=srcOf(b);if(s)s.paid=b.paid;return saved({ok:true,bill:b})},
  // Puts everything back as it was before the bill. The number stays used, as a cancelled bill.
  voidBill(id,reason,by){const b=API.bill(id);if(!b||b.void)return {ok:false,msg:"Already cancelled."};if(!String(reason||"").trim())return {ok:false,msg:"Write a reason."};
    b.void={reason:String(reason).trim(),by:by||"",at:new Date().toISOString()};moveStock(b.lines,1);
    if(b.newCode){const c=S.coupons.find(x=>x.code===b.coupon);if(c&&c.uses>0)c.uses--}
    if(b.gift){const g=S.giftcards.find(x=>x.code===b.giftCode);if(g)g.balance=r2(g.balance+b.gift)}
    const s=srcOf(b),u=userByPhone(b.phone);if(b.points&&u)u.points+=b.points;
    unearn(b);
    if(s&&b.prev){unearn(s);["price","subtotal","discount","total","paid","coupon","influencerId","commissionPct","status","items","soldDay"].forEach(k=>{if(b.prev[k]===undefined||b.prev[k]===null)delete s[k];else s[k]=b.prev[k]});delete s.billId;if(s.status==="completed"||s.status==="collected")earn(s)}
    return saved({ok:true})},
  // —— influencers
  influencers:()=>S.influencers.slice(),
  influencerOf,influencerUses,
  codeInfo(code){code=String(code||"").trim().toUpperCase();const c=S.coupons.find(x=>x.code===code);return c&&c.active&&!(c.until&&c.until<today())&&!(c.max&&c.uses>=c.max)?c:null},
  saveInfluencer(v){v=Object.assign({},v);if(v.commission!=null)v.commission=Math.max(0,Math.min(100,+v.commission||0));let i=S.influencers.find(x=>x.id===v.id);
    // A new rate is for new sales only: older ones keep the rate they were made at.
    if(i&&v.commission!=null&&v.commission!==i.commission)S.bookings.concat(S.orders,S.bills).forEach(x=>{if(x.commissionPct==null&&influencerOf(x)===i)x.commissionPct=+i.commission||0});
    if(i)Object.assign(i,v);else{i=Object.assign({active:true,commission:0},v,{id:uid("IN")});S.influencers.push(i)}save();return i},
  // Stops the influencer's codes; everything already booked stays in the reports.
  setInfluencerActive(id,on){const i=S.influencers.find(x=>x.id===id);if(!i)return;i.active=on;S.coupons.filter(c=>c.influencerId===id).forEach(c=>{if(on){if(c.stopped)c.active=true;delete c.stopped}else if(c.active){c.active=false;c.stopped=true}});save()},
  trackCodeVisit(code){const c=API.codeInfo(code);if(!c)return;S.codeVisits.push({code:c.code,influencerId:c.influencerId||"",day:today()});S.codeVisits=S.codeVisits.slice(-2000);save()},
  influencerReport(branch,from,to){return S.influencers.map(inf=>{const u=influencerUses(branch,from,to,inf.id),live=u.filter(r=>!r.lost),done=u.filter(r=>r.done),sum=(l,k)=>l.reduce((n,r)=>n+r[k],0);
    return {influencer:inf,codes:S.coupons.filter(c=>c.influencerId===inf.id),clicks:S.codeVisits.filter(v=>v.influencerId===inf.id&&v.day>=from&&v.day<=to).length,uses:u.length,customers:new Set(live.map(r=>r.phone)).size,newCustomers:live.filter(r=>r.isNew).length,lost:u.length-live.length,discount:sum(live,"discount"),booked:sum(live,"net"),earned:sum(done,"net"),commission:Math.round(sum(done,"commission"))}})},
  staffNames,planInfo,
  // Names a customer may see: stand-in people are left out.
  staffPublic:b=>[...new Set(partsOf(b).map(p=>base().artists.find(a=>a.id===p.artistId)).filter(a=>a&&!SalonData.isSample(a)).map(a=>a.name))].join(" & "),
  // Guests find their visit with the reference and the mobile number they booked with.
  findBooking(ref,phone){const r=String(ref||"").toUpperCase().replace(/[^0-9]/g,""),p=SalonData.mobile(phone);return (r&&p&&S.bookings.find(b=>b.id==="BK-"+r&&clean(b.phone)===p))||null},
  BRANCHES,DEMO_OTP,rupee,clean,
  // —— catalogue
  applyCatalog:data=>applyCatalog(data),
  catalog:()=>base(),
  setServiceOverride(id,patch){const p=patch.prices||{};if([patch.amount||0].concat(Object.values(p)).some(v=>!(v>=0))||(patch.duration!=null&&!(patch.duration>=5)))return {ok:false,msg:"Prices can't be below zero, and a service takes at least 5 minutes."};S.catalog.services[id]=Object.assign(S.catalog.services[id]||{},patch);save()},
  setProductOverride(id,patch){if((patch.amount!=null&&!(patch.amount>=0))||(patch.stock!=null&&!(patch.stock>=0&&patch.stock%1===0)))return {ok:false,msg:"Price and stock can't be below zero."};S.catalog.products[id]=Object.assign(S.catalog.products[id]||{},patch);save()},
  addService(s){s.id=s.id||("svc-"+uid("x").toLowerCase());S.catalog.addedServices.push(s);save();return s},
  addProduct(p){p.id=p.id||("prd-"+uid("x").toLowerCase());S.catalog.addedProducts.push(p);save();return p},
  addArtist(a){S.staffAdded=S.staffAdded||[];a.id=a.id||("stf-"+uid("x").toLowerCase());S.staffAdded.push(a);save();return a},
  // —— content (stylist profiles, gallery photos, FAQ)
  updateArtist(id,patch){const added=(S.staffAdded||[]).find(x=>x.id===id);if(added)Object.assign(added,patch);else S.catalog.artists[id]=Object.assign(S.catalog.artists[id]||{},patch);save()},
  faq:()=>S.content.faq,
  setFaq(list){S.content.faq=list;save()},
  setPhoto(slot,url){if(url)S.content.photos[slot]=url;else delete S.content.photos[slot];return saved({ok:true})},
  photoOverrides:()=>Object.assign({},S.content.photos),
  // —— auth
  me:user,
  signIn({provider,name,email,phone,otp}){
    if(provider==="phone"){if(otp!==DEMO_OTP)return {ok:false,msg:"That code is not right. Type "+DEMO_OTP+"."};if(!SalonData.mobile(phone))return {ok:false,msg:"Please type your 10-digit mobile number."}}
    else if(!/^\S+@\S+\.\S+$/.test(email||""))return {ok:false,msg:"Please type your full email address."};
    const key=provider==="phone"?"ph:"+clean(phone):"em:"+String(email).toLowerCase();let u=S.users[key],isNew=false;
    if(!u){isNew=true;u=S.users[key]={id:key,provider,name:name||"",email:email||"",phone:clean(phone),points:0,phoneOk:provider==="phone",created:new Date().toISOString()};}
    else{if(name&&!u.name)u.name=name;if(email&&!u.email)u.email=email;if(phone&&!u.phone)u.phone=clean(phone)}
    S.session=key;return saved({ok:true,user:u,isNew})},
  signOut(){S.session=null;save()},
  // Right to erasure (DPDP): removes the account; past bookings stay for accounting but lose the link.
  deleteMe(){const u=user();if(!u)return {ok:false,msg:"Not signed in."};const B=S.bookings.filter(b=>mine(u,b)),O=S.orders.filter(o=>mine(u,o));
    if(B.some(b=>b.status==="booked"&&b.date>=today())||O.some(o=>["new","packed","ready"].includes(o.status)))return {ok:false,msg:"You have a visit or an order coming up. Cancel it first, then delete your account."};
    const L=S.bills.filter(b=>mine(u,b));if(L.some(b=>!b.void&&b.due))return {ok:false,msg:"A bill is still unpaid. Please settle it at the salon first."};
    const all=B.concat(O,L.filter(b=>!b.void)).filter(x=>x.status!=="cancelled"),old=marksOf(u.phoneOk?u.phone:"",u.id),m={came:all.length>0||old.some(x=>x.came),codes:[...new Set(all.map(x=>x.coupon).filter(Boolean).concat(...old.map(x=>x.codes)))]};
    [u.phoneOk&&u.phone,u.id].filter(Boolean).forEach(v=>S.left[mark(v)]=m);
    B.concat(O,L).forEach(x=>{x.userId=null;x.name="Deleted customer";x.phone="";x.email="";x.notes="";delete x.earnedBy});
    S.owned=S.owned.filter(m=>!mine(u,m));if(u.phoneOk){delete S.custInfo[u.phone];S.waitlist=S.waitlist.filter(w=>clean(w.phone)!==u.phone)}
    const ids=new Set(B.concat(O,L).map(x=>x.id));S.notifications=S.notifications.filter(n=>!ids.has(n.ref)&&!(u.phoneOk&&u.phone&&(clean(n.to)===u.phone||n.text.includes(u.phone)))&&!(u.email&&n.to===u.email));
    delete S.users[u.id];S.session=null;return saved({ok:true})},
  // Only the details on the form can change. A mobile number typed here is not proved, so it opens nothing.
  updateMe(p){const u=user();if(u){["name","email"].forEach(k=>{if(p[k]!=null)u[k]=String(p[k]).trim().slice(0,80)});if(p.phone!=null&&!u.phoneOk)u.phone=SalonData.mobile(p.phone);save()}return u},
  // —— settings
  settings:()=>S.settings,
  setSettings(p){const lim={cancelHours:[0,336],lateCancelMin:[0,240],pointsPerHundred:[0,100],pointValue:[.01,100],maxPointsPct:[0,100],pointsMin:[0,1e5],gstService:[0,40],gstProduct:[0,40]};let bad=false;
    Object.keys(p).forEach(k=>{if(!lim[k]){S.settings[k]=p[k];return}const n=p[k]===""?NaN:+p[k];if(n>=lim[k][0]&&n<=lim[k][1])S.settings[k]=n;else bad=true});save();return bad?{ok:false,msg:"A number was out of range, so the old one was kept."}:{ok:true}},
  // —— availability + bookings
  freeSlot:(branch,svcId,artistId,iso,t,dur,ignoreId)=>freeSlot(branch,svcId,artistId,iso,t,dur,ignoreId),
  // The same for a visit of one or more services; ids in the order they are done.
  planVisit(branch,ids,artistId,iso,t){const l=visitList(ids,artistId);return l.every(Boolean)?planVisit(branch,l,iso,t):null},
  planMove:(b,iso,t)=>planVisit(b.branch,partsOf(b).map(p=>({id:p.serviceId,dur:p.dur,artistId:p.artistId})),iso,t,b.id),
  visitParts:b=>partsOf(b),
  passFor,
  quote,
  checkCoupon,giftBalance,membershipFor,myPoints,
  // The same checks as booking, changing nothing: used before a customer is asked to pay.
  checkBooking:i=>API.createBooking(Object.assign({},i,{dry:true})),
  createBooking(i){
    if(!String(i.name||"").trim())return {ok:false,msg:"Please type your name."};
    const when0=dateProblem(i.date,i.time,i.source);if(when0)return {ok:false,msg:when0};
    const ids=[...new Set(i.serviceIds&&i.serviceIds.length?i.serviceIds:[i.serviceId])],svcs=ids.map(svcById);if(!svcs.length||!svcs.every(Boolean)||(!i.source&&svcs.some(s=>s.active===false||(s.branches&&s.branches.length&&!s.branches.includes(i.branch)))))return {ok:false,msg:"Choose a service."};if(!BRANCHES.includes(i.branch))return {ok:false,msg:"Choose a salon."};
    if(!i.source&&!SalonData.mobile(i.phone))return {ok:false,msg:"Please type a real 10-digit mobile number."};
    if(!i.source&&svcs.some(s=>s.enquire))return {ok:false,msg:"Please talk to the salon first for "+svcs.find(s=>s.enquire).name+"."};
    {const len=svcs.reduce((n,s)=>n+s.duration,0),who=x=>String(x||"").trim().toLowerCase();if(S.bookings.some(b=>b.status==="booked"&&b.date===i.date&&clean(b.phone)&&clean(b.phone)===clean(i.phone)&&who(b.name)===who(i.name)&&i.time<b.time+b.dur&&i.time+len>b.time))return {ok:false,msg:i.name+" already has a visit at that time. Pick another time, or type the other person's name."}}
    const plan=planVisit(i.branch,visitList(ids,i.artistId),i.date,i.time);if(!plan)return {ok:false,msg:"Sorry, that time was just taken. Please pick another."};
    const items=plan.map((p,k)=>Object.assign(p,{serviceName:svcs[k].name,price:priceOf(p.serviceId,i.branch)}));
    const u=i.source?userByPhone(i.phone):user(),phone=clean(i.phone),sub=items.reduce((n,p)=>n+p.price,0),names=svcs.map(s=>s.name).join(" + "),dur=items.reduce((n,p)=>n+p.dur,0);
    const pass=i.useMembership?passFor({userId:u&&u.id,phone},ids,i.branch):null,mem=pass&&pass.membership;
    const q=quote({kind:"booking",subtotal:sub,coupon:i.coupon,points:i.points||0,giftCode:i.giftCode,useMembership:!!mem,membershipId:mem&&mem.id,memberAmount:pass?pass.amount:0,phone,userId:u&&u.id});
    if(i.expect!=null&&i.expect!==q.total)return {ok:false,price:true,msg:"The price changed to "+rupee(q.total)+". Please check it and try again."};
    if(i.dry)return {ok:true,total:q.total};
    const b={id:newRef("BK",S.bookings),userId:u?u.id:null,name:String(i.name||"").trim().slice(0,80),phone,email:i.email||(u&&u.email)||"",branch:i.branch,serviceId:ids[0],serviceName:names,artistId:items[0].artistId,items,date:i.date,time:i.time,dur,price:sub,discount:q.couponDiscount,gift:q.gift,points:q.points,member:q.member,total:q.total,coupon:q.coupon||"",influencerId:codeOwner(q.coupon),commissionPct:codeOwner(q.coupon)?rateOf(q.coupon):undefined,membershipId:mem?mem.id:"",pay:i.pay||"salon",paid:!!i.paid,payRef:i.payRef||"",notes:i.notes||"",status:"booked",created:new Date().toISOString(),source:i.source||"website"};
    if(q.coupon){const c=S.coupons.find(x=>x.code===q.coupon);if(c)c.uses++}
    if(q.gift){const g=giftOf(i.giftCode);g.balance=r2(g.balance-q.gift);b.giftCode=g.code}
    if(q.points&&u)u.points-=q.points;
    if(mem)mem.remaining--;
    S.bookings.push(b);
    const team=staffNames(b),where=i.branch,when=fmtDate(b.date)+" at "+fmtTime(b.time);
    const msg="Booked: "+names+" at "+where+", "+when+(team?" with "+team:"")+". Ref "+b.id+".";
    if(b.email)notify("email",b.email,"Booking confirmation. "+msg,{ref:b.id});
    notify("whatsapp","+91"+phone,"Hi "+b.name+", "+msg+" Reply CANCEL to cancel.",{ref:b.id});
    if(b.date>today())notify("sms","+91"+phone,"Reminder (24 h before): "+names+" tomorrow "+fmtTime(b.time)+" at "+where+".",{ref:b.id,scheduled:true,at2:addDays(b.date,-1)});
    notify("staff",where+" team","New booking "+b.id+": "+names+", "+when+", "+b.name+" ("+phone+")."+(b.coupon?" Code "+b.coupon+(influencerOf(b)?" from "+influencerOf(b).name:"")+".":""),{ref:b.id});
    return saved({ok:true,booking:b})},
  myBookings(){const u=user();if(!u)return [];return S.bookings.filter(b=>mine(u,b)).sort((a,b)=>(b.date+pad(b.time)).localeCompare(a.date+pad(a.time)))},
  canChange(b){if(b.status!=="booked")return {ok:false,msg:"This booking is "+b.status+"."};const start=new Date(b.date+"T00:00:00");start.setMinutes(b.time);const hrs=(start-new Date())/36e5;
    // Booked by mistake, or booked for today: a short window to undo it online.
    if(hrs>0&&b.created&&Date.now()-new Date(b.created)<S.settings.lateCancelMin*6e4)return {ok:true};
    if(hrs<S.settings.cancelHours)return {ok:false,msg:hrs<0?"This visit has passed.":"Changes close "+S.settings.cancelHours+" hours before the visit. Please call the salon."};return {ok:true}},
  cancelBooking(id,byAdmin){const b=S.bookings.find(x=>x.id===id);if(!b)return {ok:false,msg:"Not found."};
    if(!byAdmin){const c=API.canChange(b);if(!c.ok)return c}else if(b.status!=="booked")return {ok:false,msg:"Already "+b.status+"."};if(billOf(b))return {ok:false,msg:"This visit is billed. Cancel bill "+b.billId+" first."};
    b.status="cancelled";b.cancelledAt=new Date().toISOString();
    giveBack(b);
    notify("whatsapp","+91"+b.phone,"Your booking "+b.id+" ("+fmtDate(b.date)+", "+fmtTime(b.time)+") is cancelled."+(b.refundDue?" Refund of "+rupee(b.refundDue)+" will reach you in 5–7 working days.":""),{ref:b.id});
    S.waitlist.filter(w=>!w.notified&&w.branch===b.branch&&w.date===b.date).forEach(w=>{w.notified=true;notify("whatsapp","+91"+w.phone,"Good news "+w.name+": a slot opened on "+fmtDate(b.date)+" at "+b.branch+". Book now before it goes.",{ref:w.id})});
    return saved({ok:true})},
  rescheduleBooking(id,date,time,artistId){const b=S.bookings.find(x=>x.id===id);if(!b)return {ok:false,msg:"Not found."};const c=API.canChange(b);if(!c.ok)return c;const w=dateProblem(date,time);if(w)return {ok:false,msg:w};
    const parts=partsOf(b),plan=planVisit(b.branch,parts.map(p=>({id:p.serviceId,dur:p.dur,artistId:parts.length>1?p.artistId:artistId})),date,time,b.id);if(!plan)return {ok:false,msg:"That time isn't free. Pick another."};
    b.items=plan.map((p,k)=>Object.assign({},parts[k],p));b.date=date;b.time=time;b.artistId=plan[0].artistId;b.rescheduled=(b.rescheduled||0)+1;
    notify("whatsapp","+91"+b.phone,"Rescheduled: "+(b.serviceName||b.serviceId)+" now "+fmtDate(date)+" at "+fmtTime(time)+" ("+b.branch+"). Ref "+b.id+".",{ref:b.id});return saved({ok:true,booking:b})},
  setBookingStatus(id,status){const b=S.bookings.find(x=>x.id===id);if(!b)return {ok:false,msg:"Not found."};const was=b.status;if(was===status)return {ok:true};
    if(!["booked","completed","cancelled","noshow"].includes(status))return {ok:false,msg:"Not found."};
    if(was==="cancelled")return {ok:false,msg:"This visit was cancelled. Make a new booking instead."};
    if(status==="cancelled"&&was==="booked")return API.cancelBooking(id,true);
    if(billOf(b)&&status!=="completed")return {ok:false,msg:"This visit is billed. Cancel bill "+b.billId+" first."};
    if(status==="cancelled")return {ok:false,msg:"Already "+was+"."};
    b.status=status;if(was==="completed"){unearn(b);if(b.pay!=="online")b.paid=false}
    if(status==="completed"){b.paid=true;const n=earn(b),u=saleUser(b);if(n&&u)notify("whatsapp","+91"+b.phone,"Thanks for visiting! You earned "+n+" loyalty points. Balance: "+u.points+".",{ref:b.id});
      notify("whatsapp","+91"+b.phone,"How was your visit? Rate us on the website: "+location.origin+"/#reviews",{ref:b.id})}
    return saved({ok:true})},
  addManualBooking(i){return API.createBooking(Object.assign({source:i.source||"admin"},i))},
  allBookings:()=>S.bookings.slice().sort((a,b)=>(a.date+pad(a.time)).localeCompare(b.date+pad(b.time))),
  joinWaitlist(w){const x=Object.assign({id:uid("WL"),created:new Date().toISOString()},w);S.waitlist.push(x);notify("staff",w.branch+" team","Waitlist: "+w.name+" ("+w.phone+") wants "+w.serviceName+" on "+fmtDate(w.date)+".",{ref:x.id});save();return x},
  waitlist:()=>S.waitlist.slice(),
  ics(b){const a=b.date.replace(/-/g,""),st=b.time,en=b.time+b.dur,f=m=>pad(Math.floor(m/60))+pad(m%60)+"00";
    return ["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//New Duke & Duchess//Booking//EN","BEGIN:VEVENT","UID:"+b.id+"@newdukeandduchess","DTSTAMP:"+new Date().toISOString().replace(/[-:]/g,"").slice(0,15)+"Z","DTSTART:"+a+"T"+f(st),"DTEND:"+a+"T"+f(en),"SUMMARY:"+(b.serviceName||"Salon visit")+" · New Duke & Duchess","LOCATION:New Duke & Duchess, "+b.branch+", Bengaluru","DESCRIPTION:Booking "+b.id,"BEGIN:VALARM","TRIGGER:-PT2H","ACTION:DISPLAY","DESCRIPTION:Salon visit in 2 hours","END:VALARM","END:VEVENT","END:VCALENDAR"].join("\r\n")},
  // —— staff calendars
  staff:()=>base().artists,
  staffDay:(id,dow)=>dayCfg(id,dow),
  setStaffDay(id,dow,patch){const c=staffCfg(id);c.days[dow]=Object.assign(dayCfg(id,dow),patch);save()},
  leaves:id=>((S.staff[id]&&S.staff[id].leave)||[]).slice(),
  addLeave(id,from,to,reason){staffCfg(id).leave.push({from,to:to||from,reason:reason||"Leave"});save()},
  removeLeave(id,i){staffCfg(id).leave.splice(i,1);save()},
  // —— orders
  stockOf(p){return p.stock==null?null:p.stock},
  checkOrder:i=>API.createOrder(Object.assign({},i,{dry:true})),
  createOrder(i){
    if(!String(i.name||"").trim())return {ok:false,msg:"Please type your name."};if(!SalonData.mobile(i.phone))return {ok:false,msg:"Please type a real 10-digit mobile number."};if(!BRANCHES.includes(i.branch))return {ok:false,msg:"Choose a salon."};
    const lines=[],want=new Map();let sub=0;(i.lines||[]).forEach(l=>want.set(l.id,(want.get(l.id)||0)+l.qty));
    if([...(i.lines||[])].some(l=>!(l.qty>=1&&l.qty%1===0))||[...want.values()].some(n=>n>20))return {ok:false,msg:"Check how many of each item you want (1 to 20)."};
    for(const [id,qty] of want){const l={id,qty},p=base().products.find(x=>x.id===l.id);if(!p)continue;if(p.active===false||!(p.amount>0))return {ok:false,msg:p.name+" can't be ordered online. Ask the salon."};if(p.inStock===false||(p.stock!=null&&p.stock<l.qty))return {ok:false,msg:p.name+" is out of stock or has fewer than "+l.qty+" left."};
      lines.push({id:p.id,name:p.name,qty:l.qty,price:p.amount||0});sub+=(p.amount||0)*l.qty}
    if(!lines.length)return {ok:false,msg:"Your bag is empty."};
    const u=user(),phone=clean(i.phone);
    const q=quote({kind:"order",subtotal:sub,coupon:i.coupon,points:i.points||0,giftCode:i.giftCode,phone,userId:u&&u.id});
    if(i.expect!=null&&i.expect!==q.total)return {ok:false,price:true,msg:"The price changed to "+rupee(q.total)+". Please check it and try again."};
    if(i.dry)return {ok:true,total:q.total};
    lines.forEach(l=>{const p=base().products.find(x=>x.id===l.id);if(p.stock!=null){S.catalog.products[p.id]=Object.assign(S.catalog.products[p.id]||{},{stock:p.stock-l.qty})}});
    const o={id:newRef("OR",S.orders),userId:u?u.id:null,name:String(i.name||"").trim().slice(0,80),phone,email:i.email||(u&&u.email)||"",branch:i.branch,lines,subtotal:sub,discount:q.couponDiscount,gift:q.gift,points:q.points,total:q.total,coupon:q.coupon||"",influencerId:codeOwner(q.coupon),commissionPct:codeOwner(q.coupon)?rateOf(q.coupon):undefined,pay:i.pay||"salon",paid:!!i.paid,payRef:i.payRef||"",status:"new",created:new Date().toISOString()};
    if(q.coupon){const c=S.coupons.find(x=>x.code===q.coupon);if(c)c.uses++}
    if(q.gift){const g=giftOf(i.giftCode);g.balance=r2(g.balance-q.gift);o.giftCode=g.code}
    if(q.points&&u)u.points-=q.points;
    S.orders.push(o);
    const txt="Order "+o.id+": "+lines.map(l=>l.qty+"× "+l.name).join(", ")+". Total "+rupee(o.total)+(o.paid?" (paid online)":" (pay at the salon)")+". Collect from "+o.branch+".";
    if(o.email)notify("email",o.email,"Order confirmation. "+txt,{ref:o.id});
    notify("whatsapp","+91"+phone,txt,{ref:o.id});notify("staff",o.branch+" team","New order "+o.id+" — "+o.name+" ("+phone+"). "+txt,{ref:o.id});
    return saved({ok:true,order:o})},
  myOrders(){const u=user();if(!u)return [];return S.orders.filter(o=>mine(u,o)).slice().reverse()},
  allOrders:()=>S.orders.slice().reverse(),
  setOrderStatus(id,status){const o=S.orders.find(x=>x.id===id),steps=["new","packed","ready","collected"];if(!o)return {ok:false,msg:"Not found."};const was=o.status;if(was===status)return {ok:true};
    // An order only moves forward. A cancelled or collected one is closed.
    if(was==="cancelled"||was==="collected")return {ok:false,msg:"This order is already "+was+"."};
    if(status!=="cancelled"&&steps.indexOf(status)<steps.indexOf(was))return {ok:false,msg:"This order is already "+was+"."};
    o.status=status;
    if(status==="cancelled"){giveBack(o);notify("whatsapp","+91"+o.phone,"Your order "+o.id+" is cancelled."+(o.refundDue?" Refund of "+rupee(o.refundDue)+" will reach you in 5–7 working days.":""),{ref:o.id});o.lines.forEach(l=>{const p=base().products.find(x=>x.id===l.id);if(p&&p.stock!=null)S.catalog.products[p.id]=Object.assign(S.catalog.products[p.id]||{},{stock:p.stock+l.qty})})}
    if(status==="collected"){if(!(o.pay==="online"&&o.paid))o.soldDay=today();o.paid=true;earn(o)}
    if(status==="ready")notify("whatsapp","+91"+o.phone,"Your order "+o.id+" is ready for pickup at "+o.branch+".",{ref:o.id});
    return saved({ok:true})},
  // Online payments that must go back to a customer, until the owner marks them sent.
  refunds:branch=>S.bookings.concat(S.orders).filter(x=>x.refundDue>0&&(!branch||x.branch===branch)),
  refundSent(id){const x=S.bookings.concat(S.orders).find(y=>y.id===id);if(!x||!x.refundDue)return {ok:false,msg:"Not found."};x.refunded=x.refundDue;x.refundedOn=today();delete x.refundDue;return saved({ok:true})},
  // —— pretend payment gateway (async on purpose: the real one is)
  charge(method,amount){return new Promise(res=>setTimeout(()=>res({ok:true,ref:"DEMO-"+Math.random().toString(36).slice(2,10).toUpperCase(),method,amount}),900))},
  // —— coupons
  coupons:()=>S.coupons.slice(),
  // What is wrong with a code, or "" when it can be saved.
  couponProblem(c){const code=String(c.code||"").trim().toUpperCase(),old=S.coupons.find(x=>x.code===code),v=Object.assign({min:0,max:0},old,c);
    if(!/^[A-Z0-9-]{3,20}$/.test(code))return "Use 3 to 20 letters or numbers for the code.";
    if(!(v.value>0))return "The discount must be more than 0.";if(v.type==="percent"&&v.value>100)return "A percentage can't be more than 100.";
    if(!(v.min>=0)||!(v.max>=0)||v.max%1)return "Minimum spend and maximum uses can't be below 0.";
    if(old&&old.influencerId&&c.influencerId!==undefined&&c.influencerId!==old.influencerId)return "This code belongs to "+((S.influencers.find(i=>i.id===old.influencerId)||{}).name||"an influencer")+". Make a new code instead.";return ""},
  saveCoupon(c){const bad=API.couponProblem(c);if(bad)return {ok:false,msg:bad};c.code=String(c.code).trim().toUpperCase();const i=S.coupons.findIndex(x=>x.code===c.code);if(i>=0)Object.assign(S.coupons[i],c);else S.coupons.push(Object.assign({uses:0,active:true,scope:"both",min:0,max:0,until:""},c));return saved({ok:true})},
  deleteCoupon(code){S.coupons=S.coupons.filter(x=>x.code!==code);save()},
  // —— gift cards
  giftcards:()=>S.giftcards.slice(),
  buyGiftCard({amount,buyer,recipient,message,phone,email}){amount=Math.round(+amount);if(!(amount>=100&&amount<=20000))return {ok:false,msg:"Choose an amount between ₹100 and ₹20,000."};
    if(!SalonData.mobile(phone))return {ok:false,msg:"Please type your 10-digit mobile number."};
    const code="GC-"+rnd(4)+"-"+rnd(4)+"-"+rnd(4);
    const g={code,initial:amount,balance:amount,buyer,recipient,message,created:today()};S.giftcards.push(g);
    notify("whatsapp","+91"+clean(phone||""),"Your gift card "+code+" worth "+rupee(amount)+" is ready. Share this code with "+(recipient||"your friend")+". Redeem at booking or checkout.",{ref:code});
    if(email)notify("email",email,"Gift card "+code+" · "+rupee(amount)+". "+(message||""),{ref:code});return saved({ok:true,card:g})},
  // —— memberships
  plans:()=>S.plans.slice(),
  savePlan(p){if(!(p.sessions>=1&&p.sessions%1===0)||!(p.price>0)||!(p.validDays>=1))return {ok:false,msg:"Sessions, price and days must be more than 0."};const i=S.plans.findIndex(x=>x.id===p.id);if(i>=0){if(p.category&&p.category!==S.plans[i].category)delete S.plans[i].serviceIds;Object.assign(S.plans[i],p,{sample:false})}else S.plans.push(Object.assign({id:"plan-"+uid("x").toLowerCase(),validDays:180},p));return saved({ok:true})},
  deletePlan(id){S.plans=S.plans.filter(x=>x.id!==id);save()},
  buyPlan(planId,who){const p=S.plans.find(x=>x.id===planId);if(!p)return {ok:false,msg:"Plan not found."};if(!SalonData.mobile(who.phone))return {ok:false,msg:"Please type your 10-digit mobile number."};const m={id:uid("MB"),planId,userId:who.userId||null,phone:clean(who.phone),name:who.name,remaining:p.sessions,expires:addDays(today(),p.validDays),bought:today(),price:p.price};S.owned.push(m);
    notify("whatsapp","+91"+clean(who.phone),"Welcome to "+p.name+": "+p.sessions+" sessions, valid till "+fmtDate(m.expires)+". Sign in with this number when you book, then tick “Use my pass”.",{ref:m.id});return saved({ok:true,membership:m})},
  myMemberships(){const u=user();if(!u)return [];return S.owned.filter(m=>mine(u,m))},
  allMemberships:()=>S.owned.slice(),
  // —— reviews
  reviews(branch,all){return S.reviews.filter(r=>(all||r.status==="approved")&&(!branch||r.branch===branch)).sort((a,b)=>b.date.localeCompare(a.date))},
  addReview(r){if(!(r.rating>=1&&r.rating<=5)||!String(r.text||"").trim())return {ok:false,msg:"Add a star rating and a few words."};
    const done=S.bookings.some(b=>b.status==="completed"&&clean(b.phone)===clean(r.phone)&&b.branch===r.branch);
    S.reviews.push({id:uid("RV"),branch:r.branch,name:r.name||"Guest",rating:+r.rating,text:String(r.text).trim().slice(0,500),date:today(),status:"pending",verified:done});
    notify("staff",r.branch+" team","New review awaiting approval from "+(r.name||"Guest")+" ("+r.rating+"★).");save();return {ok:true}},
  setReviewStatus(id,status){const r=S.reviews.find(x=>x.id===id);if(r){r.status=status;save()}},
  deleteReview(id){S.reviews=S.reviews.filter(x=>x.id!==id);save()},
  ratingSummary(branch){const l=API.reviews(branch).filter(r=>!r.demo);return {count:l.length,avg:l.length?l.reduce((n,r)=>n+r.rating,0)/l.length:0}},
  // —— banners
  banners(branch,all){const t=today();return S.banners.filter(b=>all||(b.active&&(!b.from||b.from<=t)&&(!b.until||b.until>=t)&&(!b.branches.length||!branch||b.branches.includes(branch)))).sort((a,b)=>a.order-b.order)},
  saveBanner(b){if(b.link&&!/^(#|https:\/\/|[a-z-]+\.html)/.test(b.link))b.link="#booking";const i=S.banners.findIndex(x=>x.id===b.id);if(i>=0)Object.assign(S.banners[i],b);else S.banners.push(Object.assign({id:uid("BN"),order:S.banners.length+1,active:true,branches:[],from:"",until:"",cta:"Learn more",link:"#booking",image:""},b));save()},
  deleteBanner(id){S.banners=S.banners.filter(x=>x.id!==id);save()},
  moveBanner(id,dir){const l=S.banners.slice().sort((a,b)=>a.order-b.order),i=l.findIndex(x=>x.id===id),j=i+dir;if(j<0||j>=l.length)return;[l[i].order,l[j].order]=[l[j].order,l[i].order];save()},
  // —— messages, customers, reports
  messages:()=>S.notifications.slice(),
  customers(branch){const m=new Map();const add=(x,kind)=>{const k=clean(x.phone);if(!k)return;let c=m.get(k);if(!c){c={phone:k,name:x.name,email:x.email||"",bookings:0,orders:0,spent:0,last:"",branches:new Set(),via:new Set()};m.set(k,c)}
      c.name=c.name||x.name;c.email=c.email||x.email||"";if(kind==="b")c.bookings++;else c.orders++;if(x.status!=="cancelled"&&(x.paid||x.status==="completed"||x.status==="collected"))c.spent+=x.total||0;const d=(x.date||x.created||"").slice(0,10);if(d>c.last)c.last=d;c.branches.add(x.branch);const inf=influencerOf(x);if(inf&&x.status!=="cancelled")c.via.add(inf.name)};
    S.bookings.filter(b=>!b.demo&&(!branch||b.branch===branch)).forEach(b=>add(b,"b"));S.orders.filter(o=>!branch||o.branch===branch).forEach(o=>add(o,"o"));deskBills().filter(b=>!branch||b.branch===branch).forEach(b=>add(b,"b"));
    Object.values(S.users).forEach(u=>{if(u.phone&&!m.has(u.phone)&&!branch)m.set(u.phone,{phone:u.phone,name:u.name,email:u.email,bookings:0,orders:0,spent:0,last:u.created.slice(0,10),branches:new Set()});const c=m.get(u.phone);if(c)c.points=u.points});
    return [...m.values()].map(c=>Object.assign(c,{branches:[...c.branches].join(" · "),via:[...(c.via||[])].join(" · ")})).sort((a,b)=>b.last.localeCompare(a.last))},
  report(branch,from,to){
    const inR=d=>d>=from&&d<=to,ok=b=>(!branch||b.branch===branch);
    const bs=S.bookings.filter(b=>ok(b)&&inR(b.date)),os=S.orders.filter(o=>ok(o)&&inR(orderDay(o)));
    // Anything billed is counted from its bill (what was really charged), the rest from the booking or order.
    let rev=bs.filter(b=>b.status==="completed"&&!billOf(b)).reduce((n,b)=>n+b.total,0),orev=os.filter(o=>orderSold(o)&&!billOf(o)).reduce((n,o)=>n+o.total,0);
    const svc={},prd={};S.bills.filter(b=>!b.void&&ok(b)&&inR(b.day)).forEach(b=>b.lines.forEach(l=>{const v=b.net?b.total*l.net/b.net:0,to=l.type==="product"?prd:svc;if(l.type==="product")orev+=v;else rev+=v;to[l.name]=to[l.name]||{n:0,rev:0};to[l.name].n+=l.qty;to[l.name].rev+=v}));rev=Math.round(rev);orev=Math.round(orev);
    bs.filter(b=>b.status!=="cancelled"&&!billOf(b)).forEach(b=>{const ps=partsOf(b);let left=b.total;ps.forEach((p,k)=>{const n=p.serviceName;svc[n]=svc[n]||{n:0,rev:0};svc[n].n++;const share=k===ps.length-1?left:b.price?Math.round(b.total*p.price/b.price):0;svc[n].rev+=share;left-=share})});
    os.filter(o=>orderSold(o)&&!billOf(o)).forEach(o=>o.lines.forEach(l=>{prd[l.name]=prd[l.name]||{n:0,rev:0};prd[l.name].n+=l.qty;prd[l.name].rev+=l.qty*l.price}));
    const days={};for(let d=from;d<=to;d=addDays(d,1))days[d]=0;bs.filter(b=>b.status!=="cancelled").forEach(b=>{days[b.date]++});
    // Stylist utilisation: booked minutes ÷ working minutes in the range
    const util=base().artists.filter(a=>a.active!==false).map(a=>{let work=0,booked=0;
      (a.branches&&a.branches.length?a.branches:BRANCHES).forEach(br=>{if(branch&&br!==branch)return;});
      for(let d=from;d<=to&&d<=addDays(from,92);d=addDays(d,1)){const dow=new Date(d+"T12:00:00").getDay(),c=dayCfg(a.id,dow);if(!c.on||onLeave(a.id,d))continue;
        const brs=(a.branches&&a.branches.length?a.branches:BRANCHES).filter(br=>!branch||br===branch);let best=0;brs.forEach(br=>{const i=SalonData.dayInfo(base(),br,d);if(i.closed)return;const o=Math.max(i.open,c.start==null?0:c.start),cl=Math.min(i.close,c.end==null?1440:c.end);best=Math.max(best,Math.max(0,cl-o-((c.bs!=null&&c.be!=null)?(c.be-c.bs):0)))});work+=best}
      S.bookings.filter(b=>ok(b)&&inR(b.date)&&busyStatus(b)).forEach(b=>partsOf(b).forEach(p=>{if(p.artistId===a.id)booked+=p.dur}));
      return {id:a.id,name:a.name,work,booked,pct:work?Math.round(booked/work*100):0}});
    return {bookings:bs.length,completed:bs.filter(b=>b.status==="completed").length,cancelled:bs.filter(b=>b.status==="cancelled").length,noshow:bs.filter(b=>b.status==="noshow").length,upcoming:bs.filter(b=>b.status==="booked").length,
      serviceRevenue:rev,orderRevenue:orev,orders:os.length,svc,prd,days,util,newCustomers:API.customers(branch).filter(c=>c.last>=from&&c.last<=to).length}},
  // —— admin access
  // Five wrong PINs lock sign-in for five minutes. The live portal needs real logins as well.
  adminLogin(pin){const w=S.pinTries||{n:0,until:0};if(Date.now()<w.until)return null;const p=String(pin).trim(),who=Object.prototype.hasOwnProperty.call(ADMIN_PINS,p)?ADMIN_PINS[p]:null;w.n=who?0:w.n+1;w.until=0;if(w.n>=5){w.n=0;w.until=Date.now()+3e5}S.pinTries=w;save();return who},
  adminWait:()=>Math.max(0,Math.ceil((((S.pinTries||{}).until||0)-Date.now())/6e4)),
  // —— housekeeping
  reset(){try{localStorage.removeItem(KEY)}catch(e){}S=norm(seed());vers++;try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}window.dispatchEvent(new Event("ndd-demo-changed"))},
  today,addDays,fmtDate,fmtTime
};
window.addEventListener("storage",e=>{if(e.key===KEY){S=load();vers++;window.dispatchEvent(new Event("ndd-demo-changed"))}});
window.NDD_API=API;
})();
