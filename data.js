/* Sample data for the prototype.
   Dates are worked out from today's date so the demo never looks stale.
   When a real backend exists, replace campusData with API calls. */

const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

function $(id){ return document.getElementById(id); }
function daysFromNow(n){ const d = new Date(); d.setHours(0,0,0,0); d.setDate(d.getDate() + n); return d.getTime(); }
function fmtDate(ts){ const d = new Date(ts); return d.getDate() + " " + MONTHS[d.getMonth()] + " " + d.getFullYear(); }
function shortDate(ts){ const d = new Date(ts); return d.getDate() + " " + MONTHS[d.getMonth()]; }
function fmtClock(mins){
  const h = Math.floor(mins / 60), m = mins % 60;
  return ((h % 12) || 12) + ":" + String(m).padStart(2, "0") + " " + (h >= 12 ? "PM" : "AM");
}
function nowMinutes(){ const d = new Date(); return d.getHours() * 60 + d.getMinutes(); }

// Anything a user typed must go through this before it is put into innerHTML.
function esc(s){
  return String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}

// localStorage wrapper that never throws (private mode, blocked storage, etc.)
const store = {
  get(key, fallback){
    try { const v = localStorage.getItem(key); return v === null ? fallback : JSON.parse(v); }
    catch (e) { return fallback; }
  },
  set(key, value){
    try { localStorage.setItem(key, JSON.stringify(value)); return true; }
    catch (e) { return false; }
  },
  remove(key){ try { localStorage.removeItem(key); } catch (e) {} }
};

const campusData = {
  spaces: [
    {name:"Block A — Room 101", building:"Block A", floor:"1st Floor", capacity:70, type:"Classroom", available:true, time:"Free until 11:00 AM", facilities:["Projector","Fans","Wi-Fi"]},
    {name:"Block B — Room 204", building:"Block B", floor:"2nd Floor", capacity:60, type:"Classroom", available:true, time:"Free until 12:00 PM", facilities:["Projector","AC","Wi-Fi"]},
    {name:"Computer Lab 1", building:"CSE Block", floor:"1st Floor", capacity:40, type:"Lab", available:true, time:"Free until 1:00 PM", facilities:["40 PCs","AC","Wi-Fi"]},
    {name:"Computer Lab 2", building:"CSE Block", floor:"2nd Floor", capacity:40, type:"Lab", available:false, time:"In use until 2:00 PM", facilities:["40 PCs","AC","Wi-Fi"]},
    {name:"Study Room 1", building:"Library", floor:"1st Floor", capacity:6, type:"Study Room", available:false, time:"Taken until 3:00 PM", facilities:["Wi-Fi","AC","Quiet zone"]},
    {name:"Study Room 3", building:"Library", floor:"2nd Floor", capacity:8, type:"Study Room", available:true, time:"Free until 4:00 PM", facilities:["Wi-Fi","AC","Quiet zone"]},
    {name:"Seminar Hall A", building:"Main Block", floor:"Ground Floor", capacity:180, type:"Seminar Hall", available:false, time:"In use until 3:00 PM", facilities:["Projector","Sound system","AC"]},
    {name:"Innovation Lab", building:"Innovation Block", floor:"3rd Floor", capacity:30, type:"Lab", available:true, time:"Free until 6:00 PM", facilities:["3D printer","PCs","Wi-Fi"]}
  ],

  // These three are the "already on campus" issues. Anything a user submits is added on top.
  issues: [
    {id:"CC-1042", title:"Broken light in Block C", category:"Broken Lights", severity:"High", status:"Under Review", location:"Block C", date:daysFromNow(-3), owner:"campus"},
    {id:"CC-1041", title:"Water leaking near the hostel", category:"Water Leakage", severity:"Medium", status:"Assigned", location:"Hostel Block", date:daysFromNow(-4), owner:"campus"},
    {id:"CC-1039", title:"Garbage piled up near the canteen", category:"Garbage", severity:"Low", status:"Resolved", location:"Central Cafeteria", date:daysFromNow(-5), owner:"campus"}
  ],

  events: [
    {name:"Open Mic Night", day:5, time:"6:00 PM", mins:18*60, location:"Main Ground", category:"Cultural", organizer:"Music Club", about:"Sing, play or just listen. Sign up at the door."},
    {name:"Tech Talk: AI in the Real World", day:3, time:"11:00 AM", mins:11*60, location:"Seminar Hall A", category:"Workshop", organizer:"Coding Club", about:"A guest speaker on where AI is actually being used, with time for questions at the end."},
    {name:"Hackathon 2026", day:7, time:"9:00 AM", mins:9*60, location:"CSE Block", category:"Hackathon", organizer:"Innovation Cell", about:"A full day of building. Teams of up to four, bring a laptop and an idea."},
    {name:"Startup Talk", day:9, time:"3:00 PM", mins:15*60, location:"Seminar Hall A", category:"Workshop", organizer:"Entrepreneurship Club", about:"Two student founders talk about getting a first product out and what they would do differently."},
    {name:"Campus Photo Walk", day:10, time:"4:30 PM", mins:16*60+30, location:"Main Gate", category:"Cultural", organizer:"Photography Club", about:"A relaxed walk around campus with a camera or just a phone. Beginners are welcome."},
    {name:"Cultural Fest", day:12, time:"5:00 PM", mins:17*60, location:"Main Ground", category:"Cultural", organizer:"Cultural Committee", about:"Music, dance and food stalls on the main ground. Open to every student."},
    {name:"Robotics Workshop", day:14, time:"2:00 PM", mins:14*60, location:"Innovation Lab", category:"Workshop", organizer:"Robotics Club", about:"Build a simple line-following robot. Kits are provided."},
    {name:"Inter-College Cup", day:16, time:"8:00 AM", mins:8*60, location:"Sports Ground", category:"Sports", organizer:"Sports Club", about:"Football and volleyball against visiting colleges. Come and cheer."}
  ],

  clubs: [
    {name:"Coding Club", desc:"Weekly coding practice, contests and project teams.", members:320, next:"Hackathon 2026", icon:"💻", category:"Technology"},
    {name:"Robotics Club", desc:"Build robots and compete in inter-college events.", members:180, next:"Robotics Workshop", icon:"🤖", category:"Technology"},
    {name:"Photography Club", desc:"Photo walks, editing sessions and campus exhibitions.", members:145, next:"Campus Photo Walk", icon:"📷", category:"Culture"},
    {name:"Entrepreneurship Club", desc:"Startup talks, pitch practice and idea sessions.", members:210, next:"Startup Talk", icon:"💡", category:"Business"},
    {name:"Music Club", desc:"Jam sessions, open mics and fest performances.", members:125, next:"Open Mic Night", icon:"🎵", category:"Culture"},
    {name:"Sports Club", desc:"Practice schedules and inter-college tournaments.", members:260, next:"Inter-College Cup", icon:"🏆", category:"Sports"}
  ],

  announcements: [
    {title:"The library is closed in two days for maintenance work.", note:"It reopens the next morning.", day:2},
    {title:"Fest volunteer sign-ups are open.", note:"Put your name down before the end of the week.", day:5}
  ],

  lostFound: [
    {id:"lf1", type:"Lost", item:"Black backpack", category:"Bags", location:"Block B", date:daysFromNow(-1), desc:"Black laptop backpack with a small keychain.", icon:"🎒", owner:"campus"},
    {id:"lf2", type:"Found", item:"Wireless earbuds", category:"Electronics", location:"Library", date:daysFromNow(-2), desc:"White earbuds, found near the reading area.", icon:"🎧", owner:"campus"},
    {id:"lf3", type:"Lost", item:"Black wallet", category:"Accessories", location:"Central Cafeteria", date:daysFromNow(-3), desc:"Small black wallet with a few student cards inside.", icon:"👛", owner:"campus"}
  ],

  places: [
    {icon:"🏫", name:"Academic Blocks", info:"CSE Block, Block A, Block B, Main Block"},
    {icon:"💻", name:"Computer Labs", info:"CSE Block · 1st and 2nd floor"},
    {icon:"📚", name:"Central Library", info:"Open until 10:00 PM"},
    {icon:"🔬", name:"Innovation Lab", info:"Innovation Block · 3rd floor"},
    {icon:"🏥", name:"Medical Center", info:"Main Block · ground floor, near the admin office"},
    {icon:"🍴", name:"Central Cafeteria", info:"Near the Main Ground"},
    {icon:"⚽", name:"Sports Ground", info:"Behind the hostel block"},
    {icon:"🚌", name:"Bus Terminal", info:"North Gate"}
  ],

  food: [
    {icon:"🍴", name:"Central Cafeteria", rating:4.4, price:"₹50–₹150", open:8*60, close:21*60+30, hours:"8:00 AM – 9:30 PM", items:"North Indian, South Indian, snacks, drinks"},
    {icon:"🥗", name:"North Canteen", rating:4.2, price:"₹40–₹120", open:9*60, close:20*60, hours:"9:00 AM – 8:00 PM", items:"Thali, sandwiches, Maggi, fresh juice"},
    {icon:"☕", name:"Food Court", rating:4.5, price:"₹60–₹180", open:10*60, close:22*60, hours:"10:00 AM – 10:00 PM", items:"Pizza, coffee, fast food, desserts"},
    {icon:"🧃", name:"Juice Corner", rating:4.1, price:"₹30–₹90", open:9*60, close:19*60, hours:"9:00 AM – 7:00 PM", items:"Fresh juice, shakes, smoothies"}
  ],

  // Buses leave the first stop every `every` minutes between `first` and `last`.
  routes: [
    {name:"Route 1 — Main Campus", first:7*60, last:19*60, every:20, stops:[{name:"Main Gate", off:0},{name:"CSE Block", off:7},{name:"Library", off:14},{name:"North Gate", off:21}]},
    {name:"Route 2 — Hostel Loop", first:7*60+15, last:19*60+15, every:20, stops:[{name:"Hostel Block", off:0},{name:"Sports Ground", off:7},{name:"Cafeteria", off:15},{name:"Academic Blocks", off:23}]}
  ],

  categories: ["Potholes","Garbage","Drainage Problems","Broken Lights","Fallen Trees","Water Leakage","Damaged Furniture","Broken AC/Fans","Unsafe Areas"],
  severities: ["Low","Medium","High","Critical"],
  statuses: ["Reported","Under Review","Assigned","Resolved"]
};

/* ---------- per-user helpers ---------- */
function userKey(){ const u = store.get("cc_user", null); return u ? u.email.toLowerCase() : "guest"; }
function userList(name){ return store.get("cc_" + name + "_" + userKey(), []); }
function setUserList(name, list){ store.set("cc_" + name + "_" + userKey(), list); }
function logActivity(icon, text){
  const list = userList("activity");
  list.unshift({icon: icon, text: text, ts: Date.now()});
  setUserList("activity", list.slice(0, 8));
}

/* ---------- issues ---------- */
function allIssues(){
  const extra = store.get("cc_issues", []);
  const status = store.get("cc_status", {});
  return extra.concat(campusData.issues).map(i => Object.assign({}, i, {status: status[i.id] || i.status}));
}
function nextIssueId(){
  const nums = allIssues().map(i => parseInt(i.id.split("-")[1], 10));
  return "CC-" + (Math.max.apply(null, nums) + 1);
}
function statusClass(s){ return {"Reported":"reported","Under Review":"review","Assigned":"assigned","Resolved":"resolved"}[s] || "review"; }
function severityClass(s){ return {"Low":"available","Medium":"review","High":"assigned","Critical":"lost"}[s] || "review"; }

/* ---------- events ---------- */
function allEvents(){
  return campusData.events.map(e => Object.assign({}, e, {ts: daysFromNow(e.day)})).sort((a, b) => a.ts - b.ts || a.mins - b.mins);
}
function allLostFound(){
  return store.get("cc_lostfound", []).concat(campusData.lostFound);
}
