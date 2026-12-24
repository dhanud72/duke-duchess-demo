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
const pr=s=>SalonData.priceFor(s,br);
$("services").innerHTML=SalonData.topics(data.services.filter(here)).map(g=>{const low=Math.min(...g.list.map(s=>pr(s)||1e9));
  return '<details class="menugroup" style="'+SalonData.topicPic(g.key,br)+'"><summary data-clip="'+SalonData.topicClip(g.key,br)+'"><i></i><b>'+E(g.group)+'</b><span>'+(low<1e9?(g.list.length>1?"From ":"")+money(low):"")+'</span></summary>'+g.parts.map(t=>(t.head?'<h4>'+t.head+'</h4>':'')+t.list.map(s=>{const p=pr(s);return '<div class="nd-svc"><div><b>'+E(SalonData.shortName(s))+'</b><small>'+(s.enquire?"Talk to us first":SalonData.durText(s.duration))+'</small></div><span class="p">'+(p?(s.from?"From ":"")+money(p):E(s.price||"Price on request"))+'</span><a class="nd-btn" aria-label="'+(s.enquire?"Ask about ":"Book ")+E(s.name)+'" href="index.html?branch='+key+'&svc='+E(s.id)+'#booking">'+(s.enquire?"Ask":"Book")+'</a></div>'}).join("")).join("")+'</details>'}).join("");

// Team
const team=data.artists.filter(a=>here(a)&&!SalonData.isSample(a));$("teamSec").hidden=!team.length;
$("team").innerHTML=team.length?team.map(a=>'<div class="m">'+(a.photo?'<img src="'+E(a.photo)+'" alt="'+E(a.name)+'" loading="lazy">':'')+'<b>'+E(a.name)+'</b><br><small>'+E(a.role||"")+'</small></div>').join(""):"";

// Reviews
const rv=A.reviews(br).filter(r=>!r.demo).slice(0,6);$("revSec").hidden=!rv.length;
$("reviews").innerHTML=rv.length?rv.map(r=>'<article class="nd-rev"><div class="st" aria-label="'+r.rating+' out of 5">'+U.stars(r.rating)+'</div><p>'+E(r.text)+'</p><small>'+E(r.name)+" · "+E(A.fmtDate(r.date))+'</small></article>').join(""):"";

[...document.querySelectorAll(".nd-gallery img")].forEach((img,i)=>{const s=data.photos[key+"G"+(i+1)];if(s)img.src=s;if(!i&&/^assets\/p-/.test(s||"assets/p-")){const f=document.createElement("figure"),c=(key==="rr-nagar"||key==="rr"?"rr":"nb")+"-tour";f.dataset.clip=c;f.setAttribute("data-control","");img.src="assets/clips/"+c+".webp";img.replaceWith(f);f.appendChild(img)}});
const hp=data.photos[key+"Hero"],hi=document.querySelector(".nd-hero img");if(hp&&hi)hi.src=hp;
U.mapEmbed($("mapHost"),document.querySelector(".nd-two .nd-panel p").textContent);
})();
