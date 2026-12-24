/* Shared UI for every page: toast, dialogs, sign-in, pretend payment, consent banner, maps.
   Needs catalog.js and demo-api.js first. All "services" here are demo stand-ins; see demo-api.js. */
(function(){
"use strict";
const A=window.NDD_API,H=SalonData.escapeHTML;
const $=id=>document.getElementById(id);
const UI={H};

// ── Toast ───────────────────────────────────────────────────────────────────
let tt;UI.toast=function(msg){let t=$("toast");if(!t){t=document.createElement("div");t.id="toast";t.className="toast";t.setAttribute("role","status");document.body.appendChild(t)}
  t.textContent=msg;t.classList.add("show");clearTimeout(tt);tt=setTimeout(()=>t.classList.remove("show"),5200)};

// ── Dialog helper: UI.dialog(html, {wide}) → <dialog>; resolves nothing, close() removes it ──
UI.dialog=function(html,opts){opts=opts||{};const d=document.createElement("dialog");d.className="nd-dialog"+(opts.wide?" wide":"");
  d.innerHTML='<button type="button" class="nd-x" aria-label="Close">×</button><div class="nd-body">'+html+'</div>';document.body.appendChild(d);
  d.querySelector(".nd-x").addEventListener("click",()=>d.close());d.addEventListener("click",e=>{if(e.target===d&&!opts.keep)d.close()});
  d.addEventListener("close",()=>{setTimeout(()=>d.remove(),50);if(opts.onClose)opts.onClose()});d.showModal();return d};

// ── Sign-in: demo Google (name + email) or mobile OTP ───────────────────────────
UI.signIn=function(done,opts){opts=opts||{};
  const more='<details class="nd-ref"><summary>I have a friend\'s code</summary><label>Friend\'s code<input name="ref" placeholder="ND-XXXX"></label></details>';
  const d=UI.dialog('<h2>Sign in</h2><p class="nd-sub">'+H(opts.reason||"See your visits, orders, passes and points in one place. You can book without signing in.")+'</p>'+
    '<div class="nd-tabs" role="tablist"><button type="button" role="tab" aria-selected="true" data-t="p">Mobile number</button><button type="button" role="tab" aria-selected="false" data-t="g">Google</button></div>'+
    '<form class="nd-form" data-f="p"><label>Your name<input name="name" autocomplete="name" required></label><label>Mobile number<input name="phone" type="tel" inputmode="tel" autocomplete="tel" required placeholder="10-digit mobile number"></label>'+
    '<label>Code<input name="otp" inputmode="numeric" maxlength="6" required></label><p class="nd-sub">This is a preview, so no SMS is sent. Type '+A.DEMO_OTP+'.</p>'+more+'<p class="nd-err" aria-live="polite"></p><button class="nd-btn gold" type="submit">Sign in</button></form>'+
    '<form class="nd-form" data-f="g" hidden><label>Your name<input name="name" autocomplete="name" required></label><label>Google email<input name="email" type="email" autocomplete="email" required></label><p class="nd-sub">This is a preview, so Google is not contacted.</p>'+more+'<p class="nd-err" aria-live="polite"></p><button class="nd-btn gold" type="submit">Continue with Google</button></form>');
  d.querySelectorAll(".nd-tabs button").forEach(b=>b.addEventListener("click",()=>{d.querySelectorAll(".nd-tabs button").forEach(x=>x.setAttribute("aria-selected",String(x===b)));d.querySelectorAll("form").forEach(f=>f.hidden=f.dataset.f!==b.dataset.t)}));
  d.querySelectorAll("form").forEach(f=>f.addEventListener("submit",e=>{e.preventDefault();const v=Object.fromEntries(new FormData(f));
    const r=A.signIn(f.dataset.f==="g"?{provider:"google",name:v.name,email:v.email,refCode:v.ref}:{provider:"phone",name:v.name,phone:v.phone,otp:v.otp,refCode:v.ref});
    if(!r.ok){f.querySelector(".nd-err").textContent=r.msg;return}
    d.close();UI.toast(r.isNew?"Welcome, "+(r.user.name||"there")+"! You're signed in.":"Welcome back, "+(r.user.name||"")+".");if(done)done(r.user)}));
  return d};
UI.requireUser=function(reason){return new Promise(res=>{const u=A.me();if(u)return res(u);UI.signIn(res,{reason})})};

// ── Pretend payment gateway ─────────────────────────────────────────────────────
// UI.pay({amount,label}) → Promise<{ok,ref,method}|null>   (null = cancelled)
UI.pay=function(o){return new Promise(res=>{let finished=false;
  const d=UI.dialog('<h2>Pay '+A.rupee(o.amount)+'</h2><p class="nd-sub">'+H(o.label||"")+'</p><div class="nd-demo">This is a preview. No money moves.</div>'+
    '<div class="nd-tabs" role="tablist"><button type="button" aria-selected="true" data-m="upi">UPI</button><button type="button" aria-selected="false" data-m="card">Card</button><button type="button" aria-selected="false" data-m="netbanking">Net banking</button><button type="button" aria-selected="false" data-m="wallet">Wallet</button></div>'+
    '<form class="nd-form" id="payF"><div data-p="upi"><label>UPI ID<input value="demo@upi" aria-label="UPI ID"></label></div>'+
    '<div data-p="card" hidden><label>Card number<input value="4242 4242 4242 4242" inputmode="numeric"></label><div class="nd-row"><label>Expiry<input value="12/30"></label><label>CVV<input value="123" inputmode="numeric"></label></div></div>'+
    '<div data-p="netbanking" hidden><label>Bank<select><option>Demo Bank</option><option>Sample National Bank</option></select></label></div>'+
    '<div data-p="wallet" hidden><label>Wallet<select><option>Demo Wallet</option><option>Sample Pay</option></select></label></div>'+
    '<p class="nd-err" aria-live="polite"></p><button class="nd-btn gold" type="submit">Pay '+A.rupee(o.amount)+'</button></form>',{onClose:()=>{if(!finished)res(null)}});
  let m="upi";d.querySelectorAll(".nd-tabs button").forEach(b=>b.addEventListener("click",()=>{m=b.dataset.m;d.querySelectorAll(".nd-tabs button").forEach(x=>x.setAttribute("aria-selected",String(x===b)));d.querySelectorAll("[data-p]").forEach(p=>p.hidden=p.dataset.p!==m)}));
  d.querySelector("#payF").addEventListener("submit",async e=>{e.preventDefault();const btn=e.target.querySelector("button[type=submit]");btn.disabled=true;btn.textContent="Processing…";
    const r=await A.charge(m,o.amount);finished=true;d.close();res(r)})})};

// ── Consent banner (DPDP) + analytics placeholder ──────────────────────────────
// Paste a GA4 id (G-XXXXXXXXXX) here to switch analytics on after consent.
const ANALYTICS_ID="";
const CONSENT="ndd-consent";
function consentVal(){try{return localStorage.getItem(CONSENT)}catch(e){return null}}
function applyConsent(v){try{localStorage.setItem(CONSENT,v)}catch(e){}
  if(v==="yes"&&ANALYTICS_ID&&!window.__gaLoaded){window.__gaLoaded=true;const s=document.createElement("script");s.async=true;s.src="https://www.googletagmanager.com/gtag/js?id="+ANALYTICS_ID;document.head.appendChild(s);window.dataLayer=window.dataLayer||[];window.gtag=function(){dataLayer.push(arguments)};gtag("js",new Date());gtag("config",ANALYTICS_ID,{anonymize_ip:true})}}
UI.consent=function(){if(!ANALYTICS_ID)return; // nothing is counted, so there is nothing to ask
  const v=consentVal();if(v){applyConsent(v);return}
  const b=document.createElement("div");b.className="nd-consent";b.setAttribute("role","dialog");b.setAttribute("aria-label","Cookies and privacy");
  b.innerHTML='<p>May we count visits to improve the site? <a href="privacy.html">Privacy</a></p><div><button type="button" class="nd-btn" data-c="no">No thanks</button><button type="button" class="nd-btn gold" data-c="yes">Allow</button></div>';
  b.addEventListener("click",e=>{const c=e.target.closest("[data-c]");if(!c)return;applyConsent(c.dataset.c);b.remove()});
  // On the home page stay out of the way of the branch picker and the booking form: show only after a moment on another part.
  const gates=[$("branchDialog"),$("booking")].filter(Boolean);if(!gates.length||!("IntersectionObserver" in window)){document.body.appendChild(b);return}
  let timer;const inView=new Map(),io=new IntersectionObserver(es=>{es.forEach(x=>inView.set(x.target,x.isIntersecting));clearTimeout(timer);if([...inView.values()].some(Boolean))return;timer=setTimeout(()=>{io.disconnect();document.body.appendChild(b)},1200)},{rootMargin:"-120px 0px"});gates.forEach(g=>io.observe(g))};

// ── "Show map": the embed only loads when asked (faster page, no tracking until then) ──
UI.mapEmbed=function(host,address){host.innerHTML='<button type="button" class="nd-btn mapbtn">See the map</button>';
  host.querySelector("button").addEventListener("click",()=>{host.innerHTML='<iframe title="Map" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://www.google.com/maps?q='+encodeURIComponent(address)+'&output=embed"></iframe>'})};

// Resize a chosen photo and return it as a small JPEG data URL (stored in the browser in this demo).
UI.fileToDataURL=function(file,maxW,q){return new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>{const img=new Image();img.onload=()=>{const k=Math.min(1,maxW/img.width),c=document.createElement("canvas");c.width=Math.round(img.width*k);c.height=Math.round(img.height*k);c.getContext("2d").drawImage(img,0,0,c.width,c.height);res(c.toDataURL("image/jpeg",q||.8))};img.onerror=rej;img.src=r.result};r.onerror=rej;r.readAsDataURL(file)})};
// If the owner edited the FAQ in the admin, show that instead of the built-in text.
UI.renderFaq=function(){const list=A.faq();if(!list||!list.length)return;const item=q=>"<details><summary>"+H(q.q)+"</summary><p>"+H(q.a)+"</p></details>";document.querySelectorAll(".nd-faq").forEach(box=>{box.innerHTML=list.slice(0,list.length>6?4:6).map(item).join("")+(list.length>6?'<div class="nd-faq-more" hidden>'+list.slice(4).map(item).join("")+'</div><button type="button" class="nd-btn nd-morebtn" onclick="this.previousElementSibling.hidden=false;this.remove()">Show all '+list.length+" questions</button>":"")})};
UI.stars=n=>"★★★★★".slice(0,n)+"☆☆☆☆☆".slice(0,5-n);
UI.signedLabel=function(){const u=A.me();return u?(u.name||"Account").split(" ")[0]:"Sign in"};
window.NDDUI=UI;
UI.renderFaq();window.addEventListener("ndd-demo-changed",()=>{UI.renderFaq()});
// ── One honest line while this is a preview. Set PREVIEW to false on the day the salon goes live. ──
const PREVIEW=true;
if(PREVIEW&&(document.querySelector("footer"))){const n=document.createElement("p");n.className="previewnote";n.textContent="Preview for the salon. Products and passes are examples.";document.body.insertBefore(n,document.body.firstChild)}
document.addEventListener("DOMContentLoaded",UI.consent);
if(document.readyState!=="loading")UI.consent();
})();
