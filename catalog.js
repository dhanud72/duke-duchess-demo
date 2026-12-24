(function(){
// ── Owner content ──────────────────────────────────────────────────────────
// Paste the salon's Google Sheet link here once. The sheet must be shared as
// "Anyone with the link → Viewer". Leave empty to use the built-in content below.
const SHEET_URL="";

const CACHE_KEY="ndd-sheet-v1";
const TABS={services:"Services",artists:"Team",products:"Products",offers:"Offers",hours:"Hours",holidays:"Holidays",settings:"Settings"};
const BRANCH_IDS=["RR Nagar","Nagarabhavi"];
const DAYS=["sunday","monday","tuesday","wednesday","thursday","friday","saturday"];
const everyDay=(open,close)=>DAYS.map(()=>({open,close}));
// The salon's printed menu cards (December 2026). Prices: R R Nagar, then Nagarabhavi.
// The card has no minutes; those are our estimate until the salon confirms them.
// One line: id, name, kind of work (decides which chairs are used), minutes, two prices, short help text, and
// "from" = depends on hair length, "foil"/"finger" = price for one.
const MENU=[
  ["men","Haircut & beard",[
    ["haircut","Basic haircut (men)","Hair",45,349,499,""],
    ["m-adv-cut","Advanced haircut (men)","Hair",60,449,599,""],
    ["beard","Shaving or beard trim","Hair",30,99,149,""],
    ["m-wash","Hair wash","Hair",15,149,199,""]
  ]],
  ["men","Hair colour",[
    ["m-global","Full hair colour (men)","Hair",90,1499,1999,"All your hair in one colour"],
    ["m-adv-colour","Advanced hair colour (men)","Hair",120,3999,2999,""],
    ["m-foil","Highlights, one foil","Hair",30,249,299,"Price for one foil. We count the foils with you.","foil"]
  ]],
  ["men","Hair spa & head massage",[
    ["hairspa","Basic hair spa (men)","Hair",45,999,999,""],
    ["m-adv-spa","Advanced hair spa (men)","Hair",60,1999,2499,""],
    ["m-oil","Head oil massage","Hair",30,449,599,"With any oil you like"]
  ]],
  ["men","Hair treatments",[
    ["m-botox","Hair botox (men)","Hair",120,3999,3999,""],
    ["m-nano","Nanoplastia (men)","Hair",150,3999,3999,"Price depends on hair length","from"],
    ["m-hairfall","Anti-hairfall treatment","Hair",60,1999,1999,""],
    ["m-dandruff","Anti-dandruff treatment","Hair",60,1999,1999,""],
    ["m-bond","Bond repair treatment","Hair",60,2999,2999,"Repairs damaged hair"],
    ["m-perm","Hair perming","Hair",120,3999,3999,"Makes hair wavy or curly"]
  ]],
  ["women","Haircut",[
    ["w-cut","Basic haircut (women)","Hair",45,499,799,""],
    ["w-adv-cut","Advanced haircut (women)","Hair",60,999,1199,""],
    ["w-bangs","Bangs cut","Hair",30,399,499,""]
  ]],
  ["women","Threading",[
    ["t-brow","Eyebrow threading","Skin",15,69,69,""],
    ["t-upper","Upper lip threading","Skin",15,49,49,""],
    ["t-lower","Lower lip threading","Skin",15,49,49,""],
    ["t-chin","Chin threading","Skin",15,59,59,""],
    ["t-forehead","Forehead threading","Skin",15,59,59,""],
    ["t-face","Full face threading","Skin",30,499,499,""]
  ]],
  ["women","Waxing",[
    ["x-arms","Full arms waxing","Skin",30,649,799,""],
    ["x-halfarms","Half arms waxing","Skin",30,349,499,""],
    ["x-under","Underarms waxing","Skin",15,199,249,""],
    ["x-legs","Full legs waxing","Skin",45,949,1099,""],
    ["x-halflegs","Half legs waxing","Skin",30,549,699,""],
    ["x-back","Back waxing","Skin",30,499,499,""],
    ["x-front","Front waxing","Skin",30,499,499,""],
    ["x-body","Full body waxing","Skin",120,3199,3999,""],
    ["x-v","V waxing","Skin",45,2499,2499,""],
    ["x-upper","Upper lip waxing","Skin",15,69,69,""],
    ["x-lower","Lower lip waxing","Skin",15,69,69,""],
    ["x-chin","Chin waxing","Skin",15,89,89,""],
    ["x-forehead","Forehead waxing","Skin",15,89,89,""],
    ["x-side","Side locks waxing","Skin",15,149,149,""],
    ["x-face","Full face waxing","Skin",30,699,699,""]
  ]],
  ["women","Clean-up & facial",[
    ["c-kanpeki","Kanpeki clean-up","Skin",45,1299,1499,""],
    ["c-jeannot","Jeannot clean-up","Skin",45,1999,2499,""],
    ["facial","Kanpeki Pro Merge facial","Skin",60,2199,2999,"Scrub and face massage for dull, tired skin"],
    ["f-matte","Kanpeki Pro Matte facial","Skin",60,2199,2999,"Calming massage and clay mask for oily or acne-prone skin"],
    ["f-hydra","Kanpeki Pro Hydra facial","Skin",60,2199,2999,"Adds moisture to dry skin"]
  ]],
  ["women","Jeannot advanced facials",[
    ["j-city","City Shield facial","Skin",75,3799,4999,"Anti-pollution detox"],
    ["j-city-a","City Shield facial with algae mask","Skin",90,4299,5999,""],
    ["j-white","Brilliant White facial","Skin",75,3799,4999,"Instant whitening detox"],
    ["j-white-a","Brilliant White facial with algae mask","Skin",90,4299,5999,""],
    ["j-hydra","Hydra Boost facial","Skin",75,3799,4999,"Hydrating and soothing"],
    ["j-hydra-a","Hydra Boost facial with algae mask","Skin",90,4299,5999,""],
    ["j-glow","Instant Glow facial","Skin",75,3799,4999,"Vitamin C brightening"],
    ["j-glow-a","Instant Glow facial with algae mask","Skin",90,4299,5999,""],
    ["j-youth","Infinite Youth facial","Skin",75,3799,4999,"Pro-collagen firming"],
    ["j-youth-a","Infinite Youth facial with algae mask","Skin",90,4299,5999,""],
    ["j-shine","Shine Control facial","Skin",75,3799,4999,"Balancing and purifying"],
    ["j-shine-a","Shine Control facial with algae mask","Skin",90,4299,5999,""]
  ]],
  ["women","Manicure",[
    ["manicure","Basic manicure (Cafe)","Nails",45,799,1199,""],
    ["n-man-p","Premium manicure (AVL)","Nails",60,999,1699,""],
    ["n-man-l","Luxury manicure (Footlogix)","Nails",60,1499,2499,""],
    ["n-man-cut","Hands: cut and file","Nails",15,149,149,"With nail polish"]
  ]],
  ["women","Pedicure",[
    ["pedicure","Basic pedicure (Cafe)","Nails",45,999,1199,""],
    ["n-ped-p","Premium pedicure (AVL)","Nails",60,1599,1699,""],
    ["n-ped-l","Luxury pedicure (Footlogix)","Nails",60,1999,2499,""],
    ["n-ped-cut","Feet: cut and file","Nails",15,149,149,"With nail polish"]
  ]],
  ["women","Nail extensions & art",[
    ["n-acrylic","Acrylic extension","Nails",120,2499,2499,""],
    ["n-gel","Gel extension","Nails",120,2499,2499,""],
    ["n-soft","Soft gel extension","Nails",90,1999,1999,""],
    ["n-temp","Temporary extension","Nails",60,1499,1499,""],
    ["n-refill","Extension refill","Nails",90,1699,1699,""],
    ["n-polish","Gel polish","Nails",45,799,799,""],
    ["n-ombre","Ombre nails","Nails",60,999,999,""],
    ["n-french","French nails","Nails",60,999,999,""],
    ["n-chrome","Chrome nails","Nails",60,999,999,""],
    ["n-cateye","Cat eye nails","Nails",60,1199,1199,""],
    ["n-art","Nail art, one finger","Nails",15,99,99,"Price for one finger","finger"],
    ["n-off-ext","Extension removal","Nails",45,699,699,""],
    ["n-off-gel","Gel polish removal","Nails",30,399,399,""]
  ]],
  ["women","Hair colour",[
    ["w-root","Root touch-up","Hair",75,1299,1999,""],
    ["colour","Full hair colour (women)","Hair",120,4999,4999,"All your hair in one colour"],
    ["w-high","Highlights (women)","Hair",150,4499,4999,""],
    ["w-balayage","Balayage","Hair",180,5999,5999,"Soft, hand-painted colour"],
    ["w-adv-colour","Advanced hair colour (women)","Hair",180,7999,8999,""]
  ]],
  ["women","Hair spa",[
    ["w-spa","Basic hair spa (women)","Hair",60,1499,1499,""],
    ["w-spa-hydra","Hydrating hair spa","Hair",60,2499,2999,""],
    ["w-spa-colour","Colour protection hair spa","Hair",60,2599,2999,""],
    ["w-spa-repair","Repair hair spa","Hair",60,2499,2999,"Repairs and freshens tired hair"],
    ["w-spa-nourish","Nourishing hair spa","Hair",60,1999,2499,""]
  ]],
  ["women","Hair styling",[
    ["s-blast","Wash and blast dry","Hair",30,349,499,""],
    ["s-blow","Straight blow dry","Hair",45,449,599,""],
    ["s-in","Inward setting","Hair",45,499,699,"Ends curved in"],
    ["s-out","Outward setting","Hair",45,499,699,"Ends curved out"],
    ["s-iron","Sleek look (ironing)","Hair",45,699,799,""],
    ["s-tong","Tong curls","Hair",60,699,799,""]
  ]],
  ["women","Hair & scalp treatments",[
    ["w-bond","Bond treatment","Hair",60,2799,3499,"Repairs damaged hair"],
    ["w-dandruff","Dandruff control","Hair",60,2199,2499,"5 + 1 sittings"],
    ["w-hairfall","Hair fall control","Hair",60,2499,2499,"5 + 1 sittings"],
    ["w-botox","Hair botox (women)","Hair",150,6999,7999,""],
    ["w-nano","Nanoplastia (women)","Hair",180,6999,7999,""]
  ]],
  ["women","De-tan",[
    ["d-face","Face and neck de-tan","Skin",30,599,599,""],
    ["d-hand","Hands de-tan","Skin",30,599,599,""],
    ["d-leg","Legs de-tan","Skin",30,699,699,""],
    ["d-back","Back de-tan","Skin",30,599,599,""],
    ["d-front","Front de-tan","Skin",30,599,599,""]
  ]],
  ["women","Massage",[
    ["g-head","Head massage","Hair",30,449,799,""],
    ["g-foot","Foot massage","Nails",30,499,799,""]
  ]]
];
const NOTE={from:"The price can be higher for long hair. We tell you before we start.",foil:"The price is for one foil. We count the foils with you before we start.",finger:"The nail art price is for one finger."};
const menuServices=()=>MENU.flatMap(([who,group,list])=>list.map(([id,name,category,duration,rr,nb,description,flag])=>({id,name,who,group,category,duration,amount:rr,price:"₹"+rr.toLocaleString("en-IN"),prices:{"RR Nagar":rr,"Nagarabhavi":nb},description,from:!!flag,fromNote:NOTE[flag]||""})));
const defaults={
  // from:true shows "From ₹…" (the final price depends on hair length or the look).
  // enquire:true means people talk to the salon first; it can't be booked online.
  services:menuServices().concat([
    // Not on the printed cards, so customers don't see them. The owner can switch them on in Admin > Services.
    {id:"kids",name:"Kids haircut",category:"Hair",duration:30,price:"₹299",amount:299,description:"For boys and girls",active:false},
    {id:"keratin",name:"Keratin treatment",category:"Hair",duration:120,price:"₹3,999",amount:3999,from:true,description:"Makes frizzy hair smoother and easier to manage",active:false},
    {id:"skincare",name:"Skin consultation",category:"Skin",duration:30,price:"₹299",amount:299,description:"Talk about your skin before you choose a treatment",active:false},
    {id:"makeup",name:"Makeup",category:"More",duration:60,price:"₹1,999",amount:1999,description:"For parties, functions and photos",active:false},
    {id:"makeover",name:"Complete makeover",category:"More",duration:180,price:"₹4,999",amount:4999,from:true,enquire:true,description:"Tell us the look you want and we plan it with you",active:false},
    {id:"bridal",name:"Bridal grooming",category:"More",duration:120,price:"₹14,999",amount:14999,from:true,enquire:true,description:"Tell us your wedding date and we plan it with you",active:false}
  ]),
  artists:[
    {id:"sample-hair",name:"Sample Hair Artist",role:"Hair specialist",experience:"",bio:"Replace this generated portrait with a real team member.",photo:"assets/artist-hair.webp",branches:["RR Nagar","Nagarabhavi"],capabilities:menuServices().filter(s=>s.category==="Hair").map(s=>s.id)},
    {id:"sample-skin",name:"Sample Skin Artist",role:"Skin specialist",experience:"",bio:"Replace this generated portrait with a real team member.",photo:"assets/artist-skin.webp",branches:["RR Nagar"],capabilities:menuServices().filter(s=>s.category==="Skin").map(s=>s.id)},
    {id:"sample-nails",name:"Sample Nail Artist",role:"Nail specialist",experience:"",bio:"Replace this generated portrait with a real team member.",photo:"assets/artist-nails.webp",branches:["Nagarabhavi"],capabilities:menuServices().filter(s=>s.category==="Nails").map(s=>s.id)}
  ],
  products:[
    {id:"sample-shampoo",name:"Everyday Shampoo",category:"Hair care",amount:449,price:"₹449",stock:24,description:"Shampoo for everyday washing.",photo:"assets/product-shampoo.webp"},
    {id:"sample-conditioner",name:"Softness Conditioner",category:"Hair care",amount:499,price:"₹499",stock:18,description:"Conditioner to use after shampoo.",photo:"assets/product-conditioner.webp"},
    {id:"sample-skin",name:"Daily Skin Cream",category:"Skin care",amount:899,price:"₹899",stock:12,description:"Cream for daily skin care.",photo:"assets/product-skin.webp"}
  ],
  offers:[],
  // Opening hours in minutes after midnight, Sunday first. null = closed that day.
  hours:{"RR Nagar":everyDay(540,1320),"Nagarabhavi":everyDay(540,1320)},
  holidays:[],
  settings:{
    whatsapp:{"RR Nagar":"918904710353","Nagarabhavi":"918904710353"},
    phone:{"RR Nagar":"+91 89047 10353","Nagarabhavi":"+91 89047 10353"},
    slot:30,notice:60,daysAhead:60,announcement:"",announcementUntil:""
  },
  // Every photo is built from pictures/ by tool/make_photos.sh. B1–B11 are the soft section backgrounds.
  photos:{"rrHero":"assets/p-rr-hero.webp","rrHair":"assets/p-rr-hair.webp","rrSkin":"assets/p-rr-skin.webp","rrNails":"assets/p-rr-nails.webp","rrMore":"assets/p-rr-more.webp","rrG1":"assets/p-rr-g1.webp","rrG2":"assets/p-rr-g2.webp","rrG3":"assets/p-rr-g3.webp","rrG4":"assets/p-rr-g4.webp","rrG5":"assets/p-rr-g5.webp","rrB1":"assets/p-rr-b1.webp","rrB2":"assets/p-rr-b2.webp","rrB3":"assets/p-rr-b3.webp","rrB4":"assets/p-rr-b4.webp","rrB5":"assets/p-rr-b5.webp","rrB6":"assets/p-rr-b6.webp","rrB7":"assets/p-rr-b7.webp","rrB8":"assets/p-rr-b8.webp","rrB9":"assets/p-rr-b9.webp","rrB10":"assets/p-rr-b10.webp","rrB11":"assets/p-rr-b11.webp","nbHero":"assets/p-nb-hero.webp","nbHair":"assets/p-nb-hair.webp","nbSkin":"assets/p-nb-skin.webp","nbNails":"assets/p-nb-nails.webp","nbMore":"assets/p-nb-more.webp","nbG1":"assets/p-nb-g1.webp","nbG2":"assets/p-nb-g2.webp","nbG3":"assets/p-nb-g3.webp","nbG4":"assets/p-nb-g4.webp","nbG5":"assets/p-nb-g5.webp","nbB1":"assets/p-nb-b1.webp","nbB2":"assets/p-nb-b2.webp","nbB3":"assets/p-nb-b3.webp","nbB4":"assets/p-nb-b4.webp","nbB5":"assets/p-nb-b5.webp","nbB6":"assets/p-nb-b6.webp","nbB7":"assets/p-nb-b7.webp","nbB8":"assets/p-nb-b8.webp","nbB9":"assets/p-nb-b9.webp","nbB10":"assets/p-nb-b10.webp","nbB11":"assets/p-nb-b11.webp"},
  business:{
    rrAddress:"07, Krishna Garden Main Rd, near New Happy Home, Balarama Layout, Rajarajeshwari Nagar, Bengaluru 560098",
    nagarabhaviAddress:"1st Floor, Abhiman Arcade, Muddenapalya Main Rd, near Ayodhya Samrat Hotel, Srigandada Kaval, Nagarabhavi, Bengaluru 560072"
  }
};

function copy(x){return JSON.parse(JSON.stringify(x))}
function localDate(d){d=d||new Date();return new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,10)}
function escapeHTML(v){return String(v==null?"":v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function money(n){return "₹"+Number(n).toLocaleString("en-IN")}
function slug(v){return String(v||"").toLowerCase().replace(/&/g," and ").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")}
function sheetId(){const m=/\/d\/([\w-]+)/.exec(SHEET_URL);return m?m[1]:""}
function clock(min){const h=Math.floor(min/60)%24,m=min%60,ap=h<12?"AM":"PM",h12=h%12||12;return h12+(m?":"+String(m).padStart(2,"0"):"")+" "+ap}

// ── Reading the sheet ──────────────────────────────────────────────────────
function parseCSV(text){
  const rows=[];let row=[],cell="",q=false;
  for(let i=0;i<text.length;i++){const c=text[i];
    if(q){if(c==='"'){if(text[i+1]==='"'){cell+='"';i++}else q=false}else cell+=c}
    else if(c==='"')q=true;
    else if(c===","){row.push(cell);cell=""}
    else if(c==="\n"||c==="\r"){if(c==="\r"&&text[i+1]==="\n")i++;row.push(cell);rows.push(row);row=[];cell=""}
    else cell+=c}
  if(cell!==""||row.length){row.push(cell);rows.push(row)}
  return rows.filter(r=>r.some(c=>c.trim()!==""));
}
function key(h){return h.toLowerCase().replace(/\(.*?\)/g,"").replace(/[^a-z]/g,"")}
function records(text){const rows=parseCSV(text);if(!rows.length)return [];const head=rows[0].map(key);
  return rows.slice(1).map((r,i)=>{const o={_row:i+2};head.forEach((h,j)=>{if(h)o[h]=(r[j]||"").trim()});return o})}
function pick(o,...names){for(const n of names)if(o[n]!=null&&o[n]!=="")return o[n];return ""}
function yes(v,dflt){if(v==="")return dflt;return /^(y|yes|true|1|show|active|available|in ?stock)$/i.test(v.trim())}
function branchesOf(v){v=(v||"").toLowerCase();if(!v||/both|all|any/.test(v))return [];const out=[];if(/r\s*\.?\s*r|raja/.test(v))out.push("RR Nagar");if(/bhavi/.test(v))out.push("Nagarabhavi");return out}
function category(v){v=(v||"").toLowerCase();if(/hair|beard|cut|colou?r/.test(v))return "Hair";if(/skin|facial/.test(v))return "Skin";if(/nail|mani|pedi/.test(v))return "Nails";return "More"}
function photo(v){if(!v)return "";const m=/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?(?:export=\w+&)?id=)([\w-]+)/.exec(v);return m?"https://lh3.googleusercontent.com/d/"+m[1]+"=w800":v}
function validIso(y,m,d){const t=new Date(+y,+m-1,+d);return t.getFullYear()==+y&&t.getMonth()==+m-1&&t.getDate()==+d?y+"-"+String(m).padStart(2,"0")+"-"+String(d).padStart(2,"0"):null}
function isoDate(v){if(!v)return "";let m=/^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(v);if(m)return validIso(m[1],m[2],m[3]);
  m=/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{2,4})/.exec(v);if(m)return validIso(m[3].length===2?"20"+m[3]:m[3],m[2],m[1]);
  const d=new Date(v+" 12:00");return isNaN(d)?null:localDate(d)}
function amountOf(v){const n=parseFloat(String(v).replace(/[^0-9.]/g,""));return isFinite(n)&&n>0?Math.round(n):null}
function minutesOf(v){const m=/^\s*(\d{1,2})(?:[:.](\d{2}))?\s*(am|pm|a\.m\.|p\.m\.)?\s*$/i.exec(v||"");if(!m)return null;let h=+m[1];const min=+(m[2]||0),ap=(m[3]||"").toLowerCase();
  if(ap.startsWith("p")&&h<12)h+=12;if(ap.startsWith("a")&&h===12)h=0;if(h>24||min>59)return null;return h*60+min}
// "9:00 AM - 10:00 PM", "9am to 10pm", "Closed"
function rangeOf(v){if(!v||/closed|holiday|off/i.test(v))return null;const parts=v.split(/\s*(?:-|–|—|to)\s*/i);if(parts.length!==2)return undefined;const open=minutesOf(parts[0]),close=minutesOf(parts[1]);return open==null||close==null||close<=open?undefined:{open,close}}

const READ={
  services:(r,warn)=>{const name=pick(r,"name","service");if(!name)return null;const mins=parseInt(pick(r,"duration","minutes","durationmin"),10);
    const pr=pick(r,"price")||"Price on request",prices={},pa=amountOf(pick(r,"pricerrnagar","pricerajarajeshwarinagar")),pn=amountOf(pick(r,"pricenagarabhavi"));if(pa)prices["RR Nagar"]=pa;if(pn)prices["Nagarabhavi"]=pn;
    return {id:pick(r,"id")||slug(name),name,category:category(pick(r,"category")),duration:mins>0?mins:60,price:pr,amount:amountOf(pr),prices,branches:branchesOf(pick(r,"branches","branch")),active:yes(pick(r,"show","active"),true)}},
  artists:(r,warn)=>{const name=pick(r,"name");if(!name)return null;
    return {id:pick(r,"id")||slug(name),name,role:pick(r,"role"),experience:pick(r,"experience"),bio:pick(r,"about","bio"),photo:photo(pick(r,"photo","photolink")),branches:branchesOf(pick(r,"branches","branch")),servicesText:pick(r,"services","skills"),active:yes(pick(r,"show","active"),true)}},
  products:(r,warn)=>{const name=pick(r,"name","product");if(!name)return null;const raw=pick(r,"price"),amount=amountOf(raw);if(raw&&!amount)warn("Row "+r._row+": price “"+raw+"” is not a number, so it shows as “Price at salon”.");
    return {id:pick(r,"id")||slug(name),name,category:pick(r,"category"),amount,price:amount?money(amount):"Price at salon",description:pick(r,"description","details"),photo:photo(pick(r,"photo","photolink")),branches:branchesOf(pick(r,"branches","branch")),inStock:yes(pick(r,"instock","stock"),true),stock:(/^[0-9]+$/.test(pick(r,"stock"))?+pick(r,"stock"):undefined),active:yes(pick(r,"show","active"),true)}},
  offers:(r,warn)=>{const title=pick(r,"title","offer");if(!title)return null;const raw=pick(r,"validuntil","valid","until"),until=isoDate(raw);if(until===null)warn("Row "+r._row+": “"+raw+"” is not a date. Write it like 30/11/2026.");
    return {id:slug(title),title,discount:pick(r,"discount"),details:pick(r,"details","description"),validUntil:until||"",branches:branchesOf(pick(r,"branches","branch")),active:yes(pick(r,"show","active"),true)}},
  holidays:(r,warn)=>{const raw=pick(r,"date","from","start");if(!raw)return null;const from=isoDate(raw),toRaw=pick(r,"until","to","end"),to=toRaw?isoDate(toRaw):from;
    if(!from||!to){warn("Row "+r._row+": “"+(from?toRaw:raw)+"” is not a date. Write it like 30/11/2026.");return null}
    const special=pick(r,"specialhours","hours","open");let hours=null;if(special){hours=rangeOf(special);if(hours===undefined){warn("Row "+r._row+": special hours “"+special+"” not understood, so the day is treated as closed. Write it like 10:00 AM - 2:00 PM.");hours=null}}
    return {from,to:to<from?from:to,branches:branchesOf(pick(r,"branches","branch")),reason:pick(r,"reason","name","occasion")||"Holiday",hours}}
};
// Hours tab: one row per weekday, one column per branch.
function readHours(rows,warn){const out=copy(defaults.hours);rows.forEach(r=>{const day=DAYS.findIndex(d=>(pick(r,"day")||"").toLowerCase().startsWith(d.slice(0,3)));if(day<0)return;
  for(const b of BRANCH_IDS){const col=b==="RR Nagar"?pick(r,"rrnagar","rajarajeshwarinagar","rrnagarhours"):pick(r,"nagarabhavi","nagarbhavi","nagarabhavihours");if(!col)continue;const v=rangeOf(col);
    if(v===undefined)warn(DAYS[day][0].toUpperCase()+DAYS[day].slice(1)+", "+b+": “"+col+"” not understood. Write it like 9:00 AM - 10:00 PM, or Closed.");else out[b][day]=v}});return out}
// Settings tab: two columns, Setting and Value.
function readSettings(rows,warn){const s=copy(defaults.settings);rows.forEach(r=>{const name=(pick(r,"setting","name")||"").toLowerCase(),v=pick(r,"value");if(!name)return;
  const branch=/r\s*\.?\s*r|raja/.test(name)?"RR Nagar":/bhavi/.test(name)?"Nagarabhavi":null,digits=v.replace(/\D/g,"");
  if(/whatsapp/.test(name)){if(digits.length<10){warn("WhatsApp number “"+v+"” looks too short.");return}const n=digits.length===10?"91"+digits:digits;(branch?[branch]:BRANCH_IDS).forEach(b=>s.whatsapp[b]=n)}
  else if(/phone|call/.test(name)){if(digits.length<10){warn("Phone number “"+v+"” looks too short.");return}(branch?[branch]:BRANCH_IDS).forEach(b=>s.phone[b]=v)}
  else if(/slot|gap|interval/.test(name)){const n=parseInt(v,10);if(n>=10&&n<=120)s.slot=n;else warn("Booking slot “"+v+"” should be between 10 and 120 minutes.")}
  else if(/notice|before|advance/.test(name)){const n=parseInt(v,10);if(n>=0)s.notice=n}
  else if(/ahead|days/.test(name)){const n=parseInt(v,10);if(n>=1&&n<=365)s.daysAhead=n}
  else if(/announcement|notice board|banner|message/.test(name)&&/until|till|end/.test(name)){s.announcementUntil=isoDate(v)||""}
  else if(/announcement|banner|message/.test(name)){s.announcement=v}});return s}

// Team "Services" column lists service names (or ids), separated by commas.
function resolveSkills(data,report){const byId={};data.services.forEach(s=>byId[s.id.toLowerCase()]=s.id);const names=data.services.slice().sort((a,b)=>b.name.length-a.name.length);
  data.artists.forEach(a=>{if(a.servicesText==null)return;let text=","+a.servicesText.toLowerCase()+",";a.capabilities=[];
    // Match whole service names first, so names that contain commas still work.
    names.forEach(s=>{const n=s.name.toLowerCase();if(text.includes(n)){a.capabilities.push(s.id);text=text.split(n).join(",")}});
    text.split(/[,;\n]/).map(x=>x.trim()).filter(Boolean).forEach(x=>{if(byId[x])a.capabilities.push(byId[x]);else if(report)report.artists.warnings.push(a.name+": no service called “"+x+"”. Check the spelling against the Services tab.")});delete a.servicesText})}

// ── Opening hours for one branch on one date ───────────────────────────────
function dayInfo(data,branch,iso){const hol=data.holidays.find(h=>iso>=h.from&&iso<=h.to&&(!h.branches.length||h.branches.includes(branch)));
  if(hol)return hol.hours?{open:hol.hours.open,close:hol.hours.close,note:hol.reason}:{closed:true,note:hol.reason};
  const d=new Date(iso+"T12:00:00"),h=(data.hours[branch]||[])[d.getDay()];return h?{open:h.open,close:h.close}:{closed:true,note:"Weekly holiday"}}

function readCache(){try{return JSON.parse(localStorage.getItem(CACHE_KEY)||"null")}catch(e){return null}}
function load(){const data=copy(defaults),cache=readCache();if(cache&&cache.id===sheetId()&&cache.tabs)for(const k in TABS)if(cache.tabs[k]!=null)data[k]=copy(cache.tabs[k]);resolveSkills(data);return data}

// Google returns the FIRST tab when a tab name doesn't exist, so each tab is
// recognised by its own column headings instead of trusting the name.
const REQUIRED={services:["name","duration"],artists:["name","role"],products:["name","instock"],offers:["title","discount"],hours:["day"],holidays:["date","reason"],settings:["setting","value"]};
function idFrom(link){const m=/\/d\/([\w-]{20,})/.exec(link||"");return m?m[1]:/^[\w-]{30,}$/.test((link||"").trim())?link.trim():""}

// refresh() reads the connected sheet and updates what customers see.
// refresh(link,{preview:true}) reads any sheet without touching the live copy (owner page test).
async function refresh(link,opts){const preview=!!(opts&&opts.preview),id=link?idFrom(link):sheetId();if(!id)return {connected:false,badLink:!!link};
  const report={connected:true,id,at:new Date().toISOString()},tabs={},old=preview?null:readCache();
  await Promise.all(Object.entries(TABS).map(async([k,tab])=>{const r=report[k]={tab,ok:false,count:0,warnings:[]};const warn=w=>r.warnings.push(w);
    try{let res;try{res=await fetch("https://docs.google.com/spreadsheets/d/"+id+"/gviz/tq?tqx=out:csv&sheet="+encodeURIComponent(tab),{cache:"no-store"})}
      catch(e){throw new Error("Couldn’t reach the sheet. Check it is shared as “Anyone with the link → Viewer”, and that you are online.")}
      if(res.status===404)throw new Error("Google can’t find a Google Sheet at this link.");if(!res.ok)throw new Error("Couldn’t open the sheet (error "+res.status+"). Check the link and the sharing setting.");const text=await res.text();if(/<html/i.test(text.slice(0,300)))throw new Error("The sheet isn’t shared. In Google Sheets: Share → General access → Anyone with the link → Viewer.");
      const head=(parseCSV(text)[0]||[]).map(key);const missing=REQUIRED[k].filter(h=>!head.includes(h));
      if(missing.length)throw new Error("Can’t find the “"+tab+"” tab. Check the tab is named exactly “"+tab+"” and its first row still has the column names.");
      const rows=records(text);
      if(k==="hours")tabs[k]=readHours(rows,warn);else if(k==="settings")tabs[k]=readSettings(rows,warn);else tabs[k]=rows.map(row=>READ[k](row,warn)).filter(Boolean);
      r.ok=true;r.count=Array.isArray(tabs[k])?tabs[k].length:rows.length}
    catch(e){r.error=e.message||String(e);if(old&&old.id===id&&old.tabs&&old.tabs[k]!=null)tabs[k]=old.tabs[k]}}));
  resolveSkills({services:tabs.services||defaults.services,artists:copy(tabs.artists||[])},report);
  // What customers would see: sheet tabs that read cleanly, built-in content for the rest.
  const data=copy(defaults);for(const k in TABS)if(tabs[k]!=null)data[k]=copy(tabs[k]);resolveSkills(data);report.data=data;
  if(!preview){try{localStorage.setItem(CACHE_KEY,JSON.stringify({id,at:report.at,tabs}))}catch(e){}window.dispatchEvent(new Event("salon-data-changed"))}
  return report}

// Price of a service at one branch (a number), or null when it is "on request".
function priceFor(svc,branch){if(!svc)return null;const p=svc.prices&&svc.prices[branch];return p||svc.amount||null}
// Built-in stand-ins (people, products) stay marked as samples until the owner renames them.
function isSample(x){return !!x&&/^sample-/.test(x.id||"")&&defaults.artists.concat(defaults.products).some(d=>d.id===x.id&&d.name===x.name)}
// "1 hour 30 min", the same words on every page.
function durText(m){return m<60?m+" min":Math.floor(m/60)+(m<120?" hour":" hours")+(m%60?" "+m%60+" min":"")}
// An Indian mobile number as 10 digits, or "" when it can't be one (0000000000, 1234567890…).
function mobile(v){let d=String(v||"").replace(/\D/g,"");if(d.length===12&&d.startsWith("91"))d=d.slice(2);if(d.length===11&&d[0]==="0")d=d.slice(1);return /^[6-9]\d{9}$/.test(d)&&!/^(\d)\1{9}$/.test(d)?d:""}
const CAT={Hair:"Hair",Skin:"Skin",Nails:"Nails",More:"Bridal & makeup"},WHO={men:"Men",women:"Women"};
// Services in the order and groups of the menu card: [{key,who,group,list}].
function grouped(list){const out=[];list.forEach(s=>{const g=s.group||CAT[s.category]||"More",w=s.who||"",key=w+":"+g;let x=out.find(y=>y.key===key);if(!x)out.push(x={key,who:w,group:g,list:[]});x.list.push(s)});return out}
// "Basic haircut (men)" is just "Basic haircut" where the page already says Men.
// For customers: one list of topics for everyone. Men's and women's prices sit in the same topic, each under its own small heading.
const TOPIC={"Haircut":"Haircut & beard","Hair spa":"Hair spa & head massage","Hair & scalp treatments":"Hair treatments"},TOPIC_ORDER=["Haircut & beard","Hair colour","Hair spa & head massage","Hair treatments","Hair styling"];
function topics(list){const out=[];grouped(list).forEach(g=>{const name=TOPIC[g.group]||g.group;let x=out.find(y=>y.key===name);if(!x)out.push(x={key:name,group:name,list:[],parts:[]});x.list.push(...g.list);x.parts.push({who:g.who,list:g.list})});
  out.forEach(x=>x.parts.forEach(p=>{p.head=x.parts.length>1&&p.who?WHO[p.who]:""}));const at=x=>{const i=TOPIC_ORDER.indexOf(x.key);return i<0?99:i};return out.sort((a,b)=>at(a)-at(b))}
const shortName=s=>s.who?s.name.replace(/ \((men|women)\)$/,""):s.name;
// The room photo behind each kind of service, from the salon the person picked.
const PIC={"Haircut & beard":"haircut","Hair colour":"colour","Hair spa & head massage":"hairspa","Hair treatments":"treatment","Hair styling":"styling","Threading":"threading","Waxing":"waxing","Clean-up & facial":"facial","Jeannot advanced facials":"advanced","Nail extensions & art":"nails","Manicure":"manicure","Pedicure":"pedicure","De-tan":"detan","Massage":"massage"};
function topicPic(name,branch){return "--pic:url(assets/svc/"+(branch==="RR Nagar"?"rr":"nb")+"-"+(PIC[name]||"styling")+".webp)"}
// Services with a short moving clip in assets/clips (made by tool/clips.sh)
const CLIPS=["nb-haircut","nb-hairspa","nb-treatment","nb-manicure","rr-haircut","rr-colour","rr-treatment","rr-styling","rr-nails","rr-pedicure"];
function topicClip(name,branch){const c=(branch==="RR Nagar"?"rr":"nb")+"-"+(PIC[name]||"");return CLIPS.includes(c)?c:""}
window.SalonData={topicPic,topicClip,grouped,topics,shortName,WHO,isSample,durText,mobile,priceFor,load,refresh,idFrom,dayInfo,clock,escapeHTML,localDate,money,sheetUrl:SHEET_URL,tabs:TABS,defaults:copy(defaults)};
})();
