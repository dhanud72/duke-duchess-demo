/* Moving pictures: any element with data-clip="file" gets a short silent video over its photo.
   They always play while on screen. The small button on the salon tour stops them until the page is opened again. */
(function(){
"use strict";
if(!("IntersectionObserver" in window))return;
var pool={},still=false;
function play(v){if(still||!v.dataset.on||document.hidden)return;if(!v.src)v.src=v.dataset.src;var p=v.play();if(p)p.catch(function(){})}
function all(f){document.querySelectorAll("video.clip").forEach(f)}
var seen=new IntersectionObserver(function(l){l.forEach(function(e){var v=e.target;if(e.isIntersecting){v.dataset.on="1";play(v)}else{delete v.dataset.on;v.pause()}})},{threshold:.1});
function make(name){var v=document.createElement("video");v.className="clip";v.muted=v.loop=v.playsInline=true;v.setAttribute("muted","");v.setAttribute("playsinline","");v.preload="none";v.disablePictureInPicture=true;v.tabIndex=-1;v.setAttribute("aria-hidden","true");v.dataset.src="assets/clips/"+name+".mp4";v.addEventListener("playing",function(){v.classList.add("live")});return v}
function label(b){b.innerHTML=still?'<svg viewBox="0 0 16 16" width="16" height="16"><path d="M4 2l10 6-10 6z" fill="currentColor"/></svg>':'<svg viewBox="0 0 16 16" width="16" height="16"><path d="M3 2h3v12H3zM10 2h3v12h-3z" fill="currentColor"/></svg>';b.setAttribute("aria-label",still?"Play videos":"Pause videos")}
function scan(){document.querySelectorAll("[data-clip]").forEach(function(box){var n=box.dataset.clip;if(!n||box.querySelector("video.clip"))return;
  // A list that is drawn again gets its old video back, so the picture does not blink.
  var v=pool[n];if(!v||v.isConnected)v=pool[n]=make(n);box.insertBefore(v,box.querySelector("i,button,figcaption"));seen.unobserve(v);seen.observe(v);
  if(box.hasAttribute("data-control")&&!box.querySelector(".clipstop")){var b=document.createElement("button");b.type="button";b.className="clipstop";label(b);b.addEventListener("click",function(){still=!still;document.querySelectorAll(".clipstop").forEach(label);all(function(x){still?x.pause():play(x)})});box.appendChild(b)}})}
var due;new MutationObserver(function(){if(!due){due=true;requestAnimationFrame(function(){due=false;scan()})}}).observe(document.body,{subtree:true,childList:true});
document.addEventListener("visibilitychange",function(){all(function(v){document.hidden?v.pause():play(v)})});
// Phones in battery saver hold videos back until the first touch.
["touchend","click"].forEach(function(t){document.addEventListener(t,function(){all(function(v){if(v.paused)play(v)})},{passive:true})});
scan();
})();
