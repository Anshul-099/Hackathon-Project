/* Small page scripts. Each init function runs only on its own page (body[data-page]). */

document.addEventListener("DOMContentLoaded", () => {
  const inits = {
    home: initHome, dashboard: initDashboard, events: initEvents, clubs: initClubs,
    lostfound: initLostFound, assistant: initAssistant, food: initFood,
    transport: initTransport, map: initMap, profile: initProfile
  };
  const init = inits[document.body.dataset.page];
  if (init) init();
});

function greeting(){
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
}

/* ---------- landing page ---------- */
function initHome(){
  const signedIn = !!Auth.user();
  const main = $("heroMain");
  main.textContent = signedIn ? "Open my dashboard →" : "Log in to get started →";
  main.href = signedIn ? "dashboard.html" : "login.html";
  $("stSpaces").textContent = campusData.spaces.length;
  $("stEvents").textContent = campusData.events.length;
  $("stClubs").textContent = campusData.clubs.length;
  $("stIssues").textContent = allIssues().length;
}

/* ---------- dashboard ---------- */
function initDashboard(){
  $("greeting").textContent = greeting() + ", " + Auth.firstName() + "!";

  $("upcoming").innerHTML = allEvents().filter(e => e.ts >= daysFromNow(0)).slice(0, 3).map(e =>
    `<div class="notification"><div class="dot"></div><div><b>${esc(e.name)}</b><p>${shortDate(e.ts)} · ${e.time} · ${esc(e.location)}</p></div></div>`
  ).join("");

  $("announcements").innerHTML = campusData.announcements.map(a =>
    `<div class="notification"><div>📢</div><div><b>${esc(a.title)}</b><p>${esc(a.note)}</p></div></div>`
  ).join("");

  const open = allIssues().filter(i => i.status !== "Resolved").slice(0, 3);
  $("openIssues").innerHTML = open.length ? open.map(i =>
    `<div class="notification"><div class="dot"></div><div><b>${esc(i.title)}</b><p><span class="badge ${severityClass(i.severity)}">${i.severity}</span> <span class="badge ${statusClass(i.status)}">${i.status}</span></p></div></div>`
  ).join("") : `<p>Nothing open right now.</p>`;
}

/* ---------- events ---------- */
function initEvents(){
  const list = $("eventList"), q = $("eventSearch"), cat = $("eventCat"), when = $("eventWhen");
  const cats = Array.from(new Set(campusData.events.map(e => e.category)));
  cat.innerHTML = `<option value="">All categories</option>` + cats.map(c => `<option>${c}</option>`).join("");

  function render(){
    const text = q.value.trim().toLowerCase();
    const limit = when.value ? daysFromNow(parseInt(when.value, 10)) : Infinity;
    const registered = userList("events");
    const rows = allEvents().filter(e =>
      e.ts >= daysFromNow(0) && e.ts <= limit &&
      (!cat.value || e.category === cat.value) &&
      (!text || (e.name + " " + e.organizer + " " + e.location).toLowerCase().includes(text))
    );
    list.innerHTML = rows.map(e => {
      const done = registered.indexOf(e.name) !== -1;
      return `<div class="card event-card">
        <div class="event-img">📅</div>
        <div class="event-info">
          <span class="badge review">${e.category}</span>
          <h3>${esc(e.name)}</h3>
          <p class="event-meta">📅 ${fmtDate(e.ts)} · 🕐 ${e.time}<br>📍 ${esc(e.location)}<br>👤 ${esc(e.organizer)}</p>
          <p>${esc(e.about)}</p>
          <div class="card-actions"><button class="btn ${done ? "btn-light" : "btn-primary"}" data-event="${esc(e.name)}">${done ? "Registered ✓" : "Register"}</button></div>
        </div></div>`;
    }).join("") || `<div class="card"><h3>No events match</h3><p>Try a different search or date range.</p></div>`;
  }

  list.addEventListener("click", e => {
    const b = e.target.closest("[data-event]");
    if (!b) return;
    const name = b.dataset.event;
    if (addToList("events", name)) { logActivity("📅", "Registered for " + name); showToast("You're registered for " + name); }
    else showToast("You're already registered for this one");
    render();
  });
  [q, cat, when].forEach(x => x.addEventListener("input", render));
  render();
}

function addToList(name, value){
  const l = userList(name);
  if (l.indexOf(value) !== -1) return false;
  l.unshift(value);
  setUserList(name, l);
  return true;
}

/* ---------- clubs ---------- */
function initClubs(){
  const list = $("clubList"), q = $("clubSearch"), cat = $("clubCat");
  const cats = Array.from(new Set(campusData.clubs.map(c => c.category)));
  cat.innerHTML = `<option value="">All categories</option>` + cats.map(c => `<option>${c}</option>`).join("");

  function render(){
    const text = q.value.trim().toLowerCase();
    const joined = userList("clubs");
    list.innerHTML = campusData.clubs.filter(c =>
      (!cat.value || c.category === cat.value) && (!text || (c.name + " " + c.desc).toLowerCase().includes(text))
    ).map(c => {
      const yes = joined.indexOf(c.name) !== -1;
      return `<div class="card">
        <div class="icon" style="font-size:25px">${c.icon}</div>
        <h3>${c.name}</h3><p>${c.desc}</p>
        <p class="small-note">👥 ${c.members + (yes ? 1 : 0)} members</p>
        <p class="small-note muted">Next up: ${c.next}</p>
        <button class="btn ${yes ? "btn-light" : "btn-primary"}" style="margin-top:13px" data-club="${c.name}">${yes ? "Joined ✓ (tap to leave)" : "Join club"}</button>
      </div>`;
    }).join("") || `<div class="card"><h3>No clubs found</h3><p>Try a different search.</p></div>`;
  }

  list.addEventListener("click", e => {
    const b = e.target.closest("[data-club]");
    if (!b) return;
    const name = b.dataset.club, l = userList("clubs");
    if (l.indexOf(name) === -1) { addToList("clubs", name); logActivity("👥", "Joined " + name); showToast("You joined " + name); }
    else { setUserList("clubs", l.filter(x => x !== name)); showToast("You left " + name); }
    render();
  });
  [q, cat].forEach(x => x.addEventListener("input", render));
  render();
}

/* ---------- lost & found ---------- */
function initLostFound(){
  const list = $("lfList"), q = $("lfSearch"), cat = $("lfCat"), dlg = $("lfDialog"), form = $("lfForm");
  const cats = ["Electronics","Bags","Documents","Accessories","Other"];
  cat.innerHTML = `<option value="">All categories</option>` + cats.map(c => `<option>${c}</option>`).join("");
  $("lfFormCat").innerHTML = cats.map(c => `<option>${c}</option>`).join("");
  const icons = {Electronics:"🎧", Bags:"🎒", Documents:"📄", Accessories:"👛", Other:"📦"};

  function render(){
    const text = q.value.trim().toLowerCase();
    list.innerHTML = allLostFound().filter(i =>
      (!cat.value || i.category === cat.value) && (!text || (i.item + " " + i.desc + " " + i.location).toLowerCase().includes(text))
    ).map(i => `<div class="card">
        <div class="item-img big-icon">${i.icon || icons[i.category] || "📦"}</div>
        <div class="event-info">
          <span class="badge ${i.type === "Lost" ? "lost" : "found"}">${i.type}</span>
          <h3>${esc(i.item)}</h3>
          <p class="event-meta">📍 ${esc(i.location)} · 📅 ${fmtDate(i.date)}</p>
          <p>${esc(i.desc)}</p>
          <button class="btn btn-light" data-contact="1">${i.type === "Lost" ? "I found this" : "This is mine"}</button>
        </div></div>`).join("") || `<div class="card"><h3>Nothing here yet</h3><p>Try a different search, or post the item yourself.</p></div>`;
  }

  function open(type){ form.reset(); $("lfType").value = type; $("lfTitle").textContent = type === "Lost" ? "Report a lost item" : "Report a found item"; dlg.showModal(); }
  $("btnLost").addEventListener("click", () => open("Lost"));
  $("btnFound").addEventListener("click", () => open("Found"));
  $("lfCancel").addEventListener("click", () => dlg.close());

  form.addEventListener("submit", e => {
    e.preventDefault();
    const user = Auth.user();
    const items = store.get("cc_lostfound", []);
    const entry = {
      id: "lf" + Date.now(), type: $("lfType").value, item: $("lfItem").value.trim(),
      category: $("lfFormCat").value, location: $("lfLocation").value.trim(),
      desc: $("lfDesc").value.trim() || "No extra details.", date: Date.now(), owner: user.email
    };
    items.unshift(entry);
    store.set("cc_lostfound", items);
    logActivity("🔎", "Posted a " + entry.type.toLowerCase() + " item: " + entry.item);
    dlg.close();
    showToast("Posted. Thanks for helping out.");
    render();
  });

  list.addEventListener("click", e => {
    if (e.target.closest("[data-contact]")) showToast("Messaging isn't wired up in this prototype yet");
  });
  [q, cat].forEach(x => x.addEventListener("input", render));
  render();
}

/* ---------- assistant ---------- */
function initAssistant(){
  addMsg("Hi " + Auth.firstName() + ". Ask me about free rooms, events, clubs, food, buses or how to report a problem.", "bot");
  const input = $("chatInput");
  $("sendBtn").addEventListener("click", send);
  input.addEventListener("keydown", e => { if (e.key === "Enter") send(); });
  document.querySelectorAll("[data-ask]").forEach(b => b.addEventListener("click", () => { input.value = b.dataset.ask; send(); }));

  function send(){
    const q = input.value.trim();
    if (!q) return;
    addMsg(q, "user");
    input.value = "";
    setTimeout(() => addMsg(answer(q), "bot"), 350);
  }
}

function addMsg(text, cls){
  const box = $("messages"), m = document.createElement("div");
  m.className = "msg " + cls;
  m.textContent = text;          // textContent, so nothing typed can run as HTML
  box.appendChild(m);
  box.scrollTop = box.scrollHeight;
}

function lcFirst(t){ return t.charAt(0).toLowerCase() + t.slice(1); }

function answer(q){
  const x = q.toLowerCase();
  const has = (...words) => words.some(w => x.includes(w));
  const free = campusData.spaces.filter(s => s.available);
  const upcoming = allEvents().filter(e => e.ts >= daysFromNow(0));

  if (/\b(hi|hello|hey)\b/.test(x)) return "Hi! What do you want to know about campus?";
  if (has("report", "broken", "fan", "leak", "complain")) return "Go to Report an Issue, pick a category and how serious it is, add the location and a short description, then submit. You'll get an ID you can track under My Reports.";
  if (has("lab")) {
    const labs = free.filter(s => s.type === "Lab");
    return labs.length ? "Free labs right now: " + labs.map(s => s.name + " (" + lcFirst(s.time) + ")").join(", ") + "." : "Every lab is busy at the moment. Check the Spaces page again in a bit.";
  }
  if (has("study", "library", "quiet")) {
    const rooms = free.filter(s => s.type === "Study Room");
    return rooms.length ? rooms.map(s => s.name + " in the library (" + s.floor.toLowerCase() + ") is " + lcFirst(s.time)).join(". ") + ". The library itself is open until 10:00 PM." : "All study rooms are taken right now. The library's open reading area is open until 10:00 PM.";
  }
  if (has("room", "class", "space", "free")) return free.length ? "Free right now: " + free.map(s => s.name).join(", ") + "." : "Nothing is free right now.";
  if (has("hackathon")) {
    const h = upcoming.find(e => e.category === "Hackathon");
    return h ? h.name + " is on " + fmtDate(h.ts) + " at " + h.time + " in the " + h.location + "." : "There's no hackathon on the calendar right now.";
  }
  if (has("event", "fest", "workshop", "happening")) {
    return upcoming.length ? "Coming up: " + upcoming.slice(0, 3).map(e => e.name + " (" + shortDate(e.ts) + ")").join(", ") + "." : "Nothing is scheduled right now.";
  }
  if (has("club")) return "There are " + campusData.clubs.length + " clubs: " + campusData.clubs.map(c => c.name).join(", ") + ". You can join from the Clubs page.";
  if (has("medical", "doctor", "hospital", "clinic")) return "The Medical Center is in the Main Block on the ground floor, near the administrative office.";
  if (has("food", "eat", "canteen", "cafeteria", "hungry", "juice")) {
    const open = campusData.food.filter(f => foodStatus(f).text !== "Closed");
    return open.length ? "Open now: " + open.map(f => f.name).join(", ") + "." : "Everything is closed right now. The Food Court usually opens at 10:00 AM.";
  }
  if (has("bus", "shuttle", "transport")) return "Buses run every 20 minutes from about 7:00 AM to 7:00 PM. The Transport page shows the next one at each stop.";
  if (has("lost", "found", "wallet", "bag")) return "Use Lost & Found to post what you lost or found, and to search for items other people have posted.";
  return "I didn't get that one. I can help with rooms, labs, events, clubs, food, buses and reporting a problem.";
}

/* ---------- food ---------- */
function foodStatus(f){
  const n = nowMinutes();
  if (n < f.open || n >= f.close) return {icon:"🔴", text:"Closed"};
  if (f.close - n <= 60) return {icon:"🟡", text:"Closing soon"};
  return {icon:"🟢", text:"Open"};
}
function initFood(){
  $("foodList").innerHTML = campusData.food.map(f => {
    const s = foodStatus(f);
    return `<div class="card"><h3>${f.icon} ${f.name}</h3>
      <p class="rating">⭐ ${f.rating} <span class="muted">· ${f.price}</span></p>
      <p>${s.icon} ${s.text} · ${f.hours}</p>
      <p class="muted" style="margin-top:8px">${f.items}</p></div>`;
  }).join("");
}

/* ---------- transport ---------- */
function nextBuses(route){
  const now = nowMinutes();
  return route.stops.map(s => {
    let next = null;
    for (let m = route.first + s.off; m <= route.last + s.off; m += route.every) { if (m >= now) { next = m; break; } }
    if (next === null) return {name: s.name, text: "Tomorrow " + fmtClock(route.first + s.off)};
    const wait = next - now;
    return {name: s.name, text: fmtClock(next) + (wait <= 60 ? " (in " + wait + " min)" : "")};
  });
}
function initTransport(){
  $("routeList").innerHTML = campusData.routes.map(r =>
    `<div class="card"><h3>🚌 ${r.name}</h3>
      <p class="muted">${r.stops.map(s => s.name).join(" → ")}</p>
      <table class="table"><tr><th>Stop</th><th>Next bus</th></tr>${nextBuses(r).map(b => `<tr><td>${b.name}</td><td>${b.text}</td></tr>`).join("")}</table></div>`
  ).join("");

  $("nextShuttle").addEventListener("click", () => {
    const r = campusData.routes[0], b = nextBuses(r)[0];
    showToast("Next " + r.name.split(" — ")[0] + " bus from " + b.name + ": " + b.text);
  });
}

/* ---------- map ---------- */
function initMap(){
  const list = $("placeList"), q = $("mapSearch");
  function render(){
    const text = q.value.trim().toLowerCase();
    const rows = campusData.places.filter(p => !text || (p.name + " " + p.info).toLowerCase().includes(text));
    list.innerHTML = rows.map(p => `<div class="notification"><div>${p.icon}</div><div><b>${p.name}</b><p>${p.info}</p></div></div>`).join("") || `<p>No locations match that.</p>`;
  }
  q.addEventListener("input", render);
  render();
}

/* ---------- profile ---------- */
function setSelect(sel, value){
  if (!Array.from(sel.options).some(o => o.value === value || o.text === value)) sel.add(new Option(value));
  sel.value = value;
}
function initProfile(){
  function render(){
    const u = Auth.user();
    $("pAvatar").textContent = u.name.trim().charAt(0).toUpperCase();
    $("pName").textContent = u.name;
    $("pLine").textContent = u.dept + " · " + u.year + " · ID " + u.studentId;
    document.querySelectorAll("[data-email]").forEach(el => el.textContent = u.email);
    $("pDept").textContent = u.dept;
    $("pYear").textContent = u.year;
    $("pRole").textContent = u.role === "admin" ? "Admin" : "Student";
    $("pReports").textContent = allIssues().filter(i => i.owner === u.email).length;
    $("pEvents").textContent = userList("events").length;
    $("pClubs").textContent = userList("clubs").length;
    const acts = userList("activity");
    $("pActivity").innerHTML = acts.length ? acts.map(a =>
      `<div class="notification"><div>${a.icon}</div><div><b>${esc(a.text)}</b><p>${fmtDate(a.ts)}</p></div></div>`
    ).join("") : `<p>Nothing yet. Report an issue, join a club or register for an event and it will show up here.</p>`;
  }

  const dlg = $("editDialog");
  $("editBtn").addEventListener("click", () => {
    const u = Auth.user();
    $("eName").value = u.name; $("eId").value = u.studentId;
    setSelect($("eDept"), u.dept); setSelect($("eYear"), u.year);
    dlg.showModal();
  });
  $("eCancel").addEventListener("click", () => dlg.close());
  $("editForm").addEventListener("submit", e => {
    e.preventDefault();
    const name = $("eName").value.trim().replace(/\s+/g, " "), id = $("eId").value.trim();
    if (name.length < 2 || !id) return;
    Auth.update({name: name, studentId: id, autoId: false, dept: $("eDept").value, year: $("eYear").value});
    dlg.close();
    showToast("Details saved");
    render();
    const chip = document.querySelector("#navUser .chip-name");
    if (chip) chip.textContent = Auth.firstName();
  });
  render();
}
