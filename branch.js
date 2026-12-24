/* Fills a branch landing page (rr-nagar.html / nagarabhavi.html) with live hours, prices, team and reviews.
   The page's static text already carries the SEO content; this adds what changes. */
(function(){
"use strict";
const A=NDD_API,U=NDDUI,E=SalonData.escapeHTML,$=id=>document.getElementById(id);
const br=document.body.dataset.branch,key=document.body.dataset.key;
const data=A.catalog(),clock=SalonData.clock,money=A.rupee;
const names=["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];

// Hours table (Monday first)
const days=data.hours[br]||[];
$("hours").innerHTML=days.length&&days.every(h=>h&&h.open===days[0].open&&h.close===days[0].close)?"<span>Every day</span><span>"+clock(days[0].open)+" – "+clock(days[0].close)+"</span>":[1,2,3,4,5,6,0].map(i=>{const h=days[i];return "<span>"+names[i]+"</span><span>"+(h?clock(h.open)+" – "+clock(h.close):"Closed")+"</span>"}).join("");
// Open now?
(function(){const t=A.today(),info=SalonData.dayInfo(data,br,t),d=new Date(),now=d.getHours()*60+d.getMinutes();
  $("status").textContent=!info.closed&&now>=info.open&&now<info.close?"Open now · closes "+clock(info.close):!info.closed&&now<info.open?"Opens today at "+clock(info.open):"Closed now";
  const up=data.holidays.filter(h=>h.to>=t&&h.from<=A.addDays(t,21)&&(!h.branches.length||h.branches.includes(br)));
  $("holiday").textContent=up.length?"Coming up: "+up.map(h=>(h.hours?"special hours "+clock(h.hours.open)+"–"+clock(h.hours.close):"closed")+" "+A.fmtDate(h.from)+" ("+h.reason+")").join(" · "):""})();
$("wa").href="https://wa.me/"+data.settings.whatsapp[br]+"?text="+encodeURIComponent("Hello New Duke & Duchess ("+br+"), ");

// Services with this branch's prices
const here=x=>x.active!==false&&(!x.branches||!x.branches.length||x.branches.includes(br));
const cat={Hair:"Hair",Skin:"Skin",Nails:"Nails",More:"Bridal & makeup"};
const cats=["Hair","Skin","Nails","More"].filter(c=>data.services.some(s=>here(s)&&s.category===c));
$("services").innerHTML=cats.map(c=>'<h3>'+cat[c]+'</h3>'+data.services.filter(s=>here(s)&&s.category===c).map(s=>{const p=SalonData.priceFor(s,br);return '<div class="nd-svc"><div><b>'+E(s.name)+'</b><small>'+(s.enquire?"Talk to us first":SalonData.durText(s.duration))+'</small></div><span class="p">'+(p?(s.from?"From ":"")+money(p):E(s.price||"Price on request"))+'</span><a class="nd-btn" aria-label="'+(s.enquire?"Ask about ":"Book ")+E(s.name)+'" href="index.html?branch='+key+'&svc='+E(s.id)+'#booking">'+(s.enquire?"Ask":"Book")+'</a></div>'}).join("")).join("");

// Team
const team=data.artists.filter(a=>here(a)&&!SalonData.isSample(a));$("teamSec").hidden=!team.length;
$("team").innerHTML=team.length?team.map(a=>'<div class="m">'+(a.photo?'<img src="'+E(a.photo)+'" alt="'+E(a.name)+'" loading="lazy">':'')+'<b>'+E(a.name)+'</b><br><small>'+E(a.role||"")+'</small></div>').join(""):"";

// Reviews
const rv=A.reviews(br).filter(r=>!r.demo).slice(0,6);
$("reviews").innerHTML=rv.length?rv.map(r=>'<article class="nd-rev"><div class="st" aria-label="'+r.rating+' out of 5">'+U.stars(r.rating)+'</div><p>'+E(r.text)+'</p><small>'+E(r.name)+" · "+E(A.fmtDate(r.date))+'</small></article>').join(""):"<p>Been here? Tell others how it was.</p>";

[...document.querySelectorAll(".nd-gallery img")].forEach((img,i)=>{const s=data.photos[key+"G"+(i+1)];if(s)img.src=s});
const hp=data.photos[key+"Hero"],hi=document.querySelector(".nd-hero img");if(hp&&hi)hi.src=hp;
U.mapEmbed($("mapHost"),document.querySelector(".nd-two .nd-panel p").textContent);
})();
