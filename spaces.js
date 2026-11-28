document.addEventListener("DOMContentLoaded", () => {
  const list = $("spacesList");
  if (!list) return;
  const search = $("spaceSearch"), type = $("spaceType"), building = $("buildingFilter"), avail = $("availabilityFilter");

  const uniq = key => Array.from(new Set(campusData.spaces.map(s => s[key])));
  building.innerHTML = `<option value="">All buildings</option>` + uniq("building").map(b => `<option>${b}</option>`).join("");
  type.innerHTML = `<option value="">All types</option>` + uniq("type").map(t => `<option>${t}</option>`).join("");

  function render(){
    const q = search.value.trim().toLowerCase();
    const rows = campusData.spaces.filter(s =>
      (!q || (s.name + " " + s.building + " " + s.type).toLowerCase().includes(q)) &&
      (!type.value || s.type === type.value) &&
      (!building.value || s.building === building.value) &&
      (!avail.value || (avail.value === "available" && s.available) || (avail.value === "busy" && !s.available))
    );
    list.innerHTML = rows.map(s => `<div class="card space-card">
      <div class="space-image">${s.type === "Lab" ? "💻" : s.type === "Study Room" ? "📚" : "🏫"}</div>
      <div>
        <div class="space-title"><h3>${s.name}</h3><span class="badge ${s.available ? "available" : "reported"}">${s.available ? "Free" : "Busy"}</span></div>
        <div class="meta"><span>📍 ${s.building} · ${s.floor}</span><span>👥 Seats ${s.capacity}</span></div>
        <p>${s.time}</p>
        <div>${s.facilities.map(f => `<span class="facility">${f}</span>`).join("")}</div>
        <div class="card-actions"><a class="btn btn-light" href="map.html">See on map</a></div>
      </div></div>`).join("") || `<div class="card"><h3>No spaces found</h3><p>Try changing the filters.</p></div>`;
  }
  [search, type, building, avail].forEach(x => x.addEventListener("input", render));
  render();
});
