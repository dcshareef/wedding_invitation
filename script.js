const $ = id => document.getElementById(id);
const G = INVITE.groom, B = INVITE.bride;
const start = new Date(INVITE.startISO), end = new Date(INVITE.endISO), tz = {timeZone:"Asia/Kolkata"};
const part = (d,o,t) => new Intl.DateTimeFormat("en-IN",{...o,...tz}).formatToParts(d).find(p=>p.type===t).value;
const dShort = new Intl.DateTimeFormat("en-IN",{day:"numeric",month:"long",year:"numeric",...tz}).format(start);
const hr = (d,withP) => { const t=new Intl.DateTimeFormat("en-US",{hour:"numeric",minute:"2-digit",hour12:true,...tz}).format(d).replace(":00","");
  return withP ? t : t.replace(/\s?[AP]M/,""); };
const sameP = part(start,{hour:"numeric",hour12:true},"dayPeriod") === part(end,{hour:"numeric",hour12:true},"dayPeriod");

document.title = `${G} & ${B} · ${INVITE.event}`;
$("coverNames").textContent = `${G} & ${B}`;
$("coverSub").textContent = `${INVITE.event} · ${dShort}`;
$("sealTxt").innerHTML = `${G[0]}<i>&amp;</i>${B[0]}`;
$("mono").innerHTML = `${G[0]}<i>&amp;</i>${B[0]}`;
$("eventName").textContent = INVITE.event;
$("names").textContent = `${G} & ${B}`;
$("blurb").innerHTML = INVITE.blessing.replace("{event}", INVITE.event).replace("{names}", `<b>${G} and ${B}</b>`);
$("wd").textContent = part(start,{weekday:"long"},"weekday");
$("dd").textContent = part(start,{day:"numeric"},"day");
$("my").textContent = `${part(start,{month:"long"},"month")} ${part(start,{year:"numeric"},"year")}`;
$("tm").textContent = sameP ? `${hr(start,false)} – ${hr(end,true)}` : `${hr(start,true)} – ${hr(end,true)}`;
$("place").innerHTML = `${INVITE.venue}<br>${INVITE.address}`;
$("map").href = INVITE.mapUrl;
if (!INVITE.bismillah) $("bism").hidden = true;
if (INVITE.whatsapp) { const r=$("rsvp"); r.hidden=false;
  r.href = `https://wa.me/${INVITE.whatsapp}?text=` + encodeURIComponent(`Hello, I will be attending the ${INVITE.event} of ${G} & ${B} on ${dShort}.`); }
$("credit").textContent = INVITE.musicCredit ? "♫ " + INVITE.musicCredit : "";

/* Keep the names on one line: shrink the font only if the names are too wide */
function fitNames() {
  const el = $("names");
  const base = Math.min(Math.max(window.innerWidth * 0.11, 40), 61.6);
  el.style.fontSize = base + "px";
  const max = Math.min(window.innerWidth - 56, 540);
  if (el.scrollWidth > max) el.style.fontSize = (base * max / el.scrollWidth) + "px";
}
/* Scale the whole block down if it is taller than the screen, so nothing scrolls */
function fitPage() {
  const page = $("page"), col = document.querySelector(".col");
  col.style.transform = "none";
  const cs = getComputedStyle(page);
  const avail = page.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
  const s = Math.min(1, avail / col.offsetHeight);
  col.style.transform = s < 1 ? `scale(${s})` : "none";
}
function layout() { fitNames(); fitPage(); }
layout();
if (document.fonts && document.fonts.ready) document.fonts.ready.then(layout);
window.addEventListener("resize", layout);
window.addEventListener("orientationchange", layout);

/* Sparkles: float upward */
const sk = $("spark");
for (let i = 0; i < 46; i++) {
  const e = document.createElement("div"), big = Math.random() < .18, z = big ? 3 + Math.random()*1.5 : 1.3 + Math.random()*1.8;
  e.className = "sp" + (big ? " big" : "");
  e.style.cssText = `left:${Math.random()*100}%;width:${z}px;height:${z}px;` +
    `--d:${18+Math.random()*26}s;--t:${3+Math.random()*4}s;--dx:${(Math.random()-.5)*60}px;` +
    `animation-delay:-${Math.random()*40}s,-${Math.random()*6}s`;
  sk.appendChild(e);
}

/* Music */
const bgm = $("bgm"), mute = $("mute");
if (INVITE.music) bgm.src = INVITE.music; else mute.hidden = true;
mute.addEventListener("click", () => {
  if (bgm.paused) bgm.play().then(()=>mute.classList.add("playing")).catch(()=>{});
  else { bgm.pause(); mute.classList.remove("playing"); }
});

/* Falling petals: on the cover and on the invitation page */
function makePetals(box, count) {
  const kinds = ["r","r","r","p","p","g"];
  for (let i = 0; i < count; i++) {
    const p = document.createElement("div"), s = 9 + Math.random() * 15;
    p.className = "petal " + kinds[Math.floor(Math.random() * kinds.length)];
    p.style.cssText = `left:${Math.random()*100}%;width:${s}px;height:${s*.65}px;` +
      `animation-duration:${9+Math.random()*10}s;animation-delay:-${Math.random()*18}s;` +
      `--dx:${(Math.random()-.5)*160}px;--rot:${360+Math.random()*540}deg`;
    box.appendChild(p);
  }
}
makePetals($("petals"), 28);
let petalBox = $("petals2");
if (!petalBox) {                       // works even if index.html was not updated
  petalBox = document.createElement("div");
  petalBox.className = "petals inner";
  petalBox.id = "petals2";
  $("page").prepend(petalBox);
}
makePetals(petalBox, 22);

/* Open envelope */
$("env").addEventListener("click", () => {
  $("env").classList.add("open");
  if (INVITE.music) bgm.play().then(()=>mute.classList.add("playing")).catch(()=>{});
  setTimeout(() => { $("cover").classList.add("leave"); document.body.classList.add("opened"); }, 900);
  setTimeout(() => { $("cover").classList.add("gone"); document.body.classList.remove("locked"); }, 2100);
}, {once:true});

/* Add to calendar */
$("cal").addEventListener("click", () => {
  const f = d => d.toISOString().replace(/[-:]/g,"").split(".")[0] + "Z";
  const ics = ["BEGIN:VCALENDAR","VERSION:2.0","BEGIN:VEVENT",`DTSTART:${f(start)}`,`DTEND:${f(end)}`,
    `SUMMARY:${G} & ${B} · ${INVITE.event}`,`LOCATION:${INVITE.venue}, ${INVITE.address}`,"END:VEVENT","END:VCALENDAR"].join("\r\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([ics],{type:"text/calendar"}));
  a.download = "invitation.ics"; a.click();
});
